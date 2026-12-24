import { useEffect, useState, useCallback } from 'react';
import { ref, onValue, set, runTransaction } from 'firebase/database';
import {
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { db, auth, isFirebaseConfigured } from './firebase';
import {
  DIVISIONS,
  buildEmptyDivisionState,
  buildEmptyRootState,
  buildDemoDivisionState,
  getTodayKey,
} from '../data/divisions';
import {
  formatTokenNumber,
  getPeopleAhead,
  calculateEstimatedWait,
} from '../utils/queueUtils';

const STORAGE_KEY = 'queueless_simple_v2';
const CHANNEL_NAME = 'queueless_simple_sync_v2';

let broadcastChannel = null;
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
}

const localListeners = new Set();

/**
 * Ensures each division has valid structure for today.
 * If the date has rolled over, yesterday's tokens are ARCHIVED under `history/{prevDate}`
 * rather than deleted, so historical records are always preserved.
 */
function ensureFreshDivision(divId, rawDiv) {
  const today = getTodayKey();
  const base = rawDiv ? JSON.parse(JSON.stringify(rawDiv)) : null;

  if (!base || !base.services || !base.counters) {
    return buildEmptyDivisionState(divId);
  }

  const prevDate = base.meta?.date;
  if (prevDate && prevDate !== today) {
    const fresh = buildEmptyDivisionState(divId);
    const archivedHistory = { ...(base.history || {}) };
    if (base.tokens && Object.keys(base.tokens).length > 0) {
      archivedHistory[prevDate] = {
        archivedAt: Date.now(),
        tokens: base.tokens,
      };
    }
    fresh.history = archivedHistory;
    fresh.services = base.services;
    return fresh;
  }

  if (!base.tokens) base.tokens = {};
  if (!base.meta) {
    base.meta = { date: today, lastSeq: 0, lastCallEvent: null };
  } else if (!base.meta.date) {
    base.meta.date = today;
  }
  return base;
}

function ensureFreshDay(rootState) {
  return {
    hospital: ensureFreshDivision('hospital', rootState?.hospital),
    bank: ensureFreshDivision('bank', rootState?.bank),
  };
}

function readLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return ensureFreshDay(parsed);
    }
  } catch {
    // ignore storage errors
  }
  const fresh = buildEmptyRootState();
  writeLocalState(fresh, false);
  return fresh;
}

function writeLocalState(nextState, broadcast = true) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // ignore storage quota errors
  }
  localListeners.forEach((cb) => cb(nextState));
  if (broadcast && broadcastChannel) {
    broadcastChannel.postMessage({ type: 'state_update', state: nextState });
  }
}

function mutateLocal(updater) {
  const current = ensureFreshDay(readLocalState());
  const result = updater(current);
  writeLocalState(current, true);
  return result;
}

if (typeof window !== 'undefined') {
  if (broadcastChannel) {
    broadcastChannel.onmessage = (event) => {
      if (event.data?.type === 'state_update' && event.data.state) {
        localListeners.forEach((cb) => cb(event.data.state));
      }
    };
  }
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      try {
        localListeners.forEach((cb) => cb(ensureFreshDay(JSON.parse(e.newValue))));
      } catch {
        // ignore
      }
    }
  });
}

function getNextSafeSequence(divState, prefix) {
  const tokensMap = divState.tokens || {};
  let maxSeq = Number(divState.meta?.lastSeq || 0);
  Object.values(tokensMap).forEach((t) => {
    if (t && typeof t.number === 'string' && t.number.startsWith(prefix)) {
      const n = parseInt(t.number.slice(prefix.length), 10);
      if (!Number.isNaN(n) && n > maxSeq) maxSeq = n;
    }
  });
  return maxSeq + 1;
}

export function useQueueStore() {
  const [data, setData] = useState(() =>
    isFirebaseConfigured ? null : readLocalState()
  );
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [firebaseError, setFirebaseError] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [hasSnapshot, setHasSnapshot] = useState(false);

  // Firebase Auth state (only relevant when Firebase is configured)
  const [authUser, setAuthUser] = useState(null);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return undefined;

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      // Automatically sign in online customers anonymously so security rules
      // can require authentication instead of making the DB publicly writable.
      if (!user) {
        signInAnonymously(auth).catch((err) => {
          console.warn('Anonymous sign-in skipped/disabled:', err.message);
        });
      }
    });

    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (isFirebaseConfigured && db) {
      const connectedRef = ref(db, '.info/connected');
      const unsubConnected = onValue(connectedRef, (snap) => {
        setIsConnected(Boolean(snap.val()));
      });

      const hospitalRef = ref(db, 'hospital');
      const bankRef = ref(db, 'bank');
      let hospitalReady = false;
      let bankReady = false;

      const updateSnapshotState = () => {
        if (hospitalReady && bankReady) {
          setHasSnapshot(true);
          setLoading(false);
        }
      };

      const unsubHospital = onValue(
        hospitalRef,
        (snapshot) => {
          const val = snapshot.val();
          const normalized = ensureFreshDivision('hospital', val);
          setData((prev) => ({
            hospital: normalized,
            bank: prev?.bank || buildEmptyDivisionState('bank'),
          }));
          setFirebaseError(null);
          hospitalReady = true;
          updateSnapshotState();
        },
        (err) => {
          console.error('Firebase Hospital RTDB error:', err);
          setFirebaseError(err.message);
          setHasSnapshot(false);
          setLoading(false);
        }
      );

      const unsubBank = onValue(
        bankRef,
        (snapshot) => {
          const val = snapshot.val();
          const normalized = ensureFreshDivision('bank', val);
          setData((prev) => ({
            hospital: prev?.hospital || buildEmptyDivisionState('hospital'),
            bank: normalized,
          }));
          setFirebaseError(null);
          bankReady = true;
          updateSnapshotState();
        },
        (err) => {
          console.error('Firebase Bank RTDB error:', err);
          setFirebaseError(err.message);
          setHasSnapshot(false);
          setLoading(false);
        }
      );

      return () => {
        unsubConnected();
        unsubHospital();
        unsubBank();
      };
    }

    const listener = (next) => setData(next);
    localListeners.add(listener);
    setData(readLocalState());
    setLoading(false);
    return () => localListeners.delete(listener);
  }, []);

  // Only claim "firebase" mode when BOTH configured AND actively connected with a verified read!
  const mode = !isFirebaseConfigured
    ? 'demo'
    : firebaseError
    ? 'error'
    : isConnected && hasSnapshot
    ? 'firebase'
    : 'connecting';

  const useFirebaseWrite = Boolean(
    isFirebaseConfigured && db && !firebaseError && isConnected
  );

  const isStaffAuthenticated = Boolean(authUser && !authUser.isAnonymous);

  const safeData = data || buildEmptyRootState();

  const runDivisionTransaction = useCallback(async (divisionId, updater) => {
    let txResult = null;
    await runTransaction(ref(db, divisionId), (currentVal) => {
      const divState = ensureFreshDivision(divisionId, currentVal);
      const root = {
        hospital:
          divisionId === 'hospital' ? divState : buildEmptyDivisionState('hospital'),
        bank: divisionId === 'bank' ? divState : buildEmptyDivisionState('bank'),
      };
      txResult = updater(root);
      return root[divisionId];
    });
    return txResult;
  }, []);

  /**
   * Automatically generate the next Hospital (H001...) or Bank (B001...) token.
   * Both 'online' and 'reception' (walk-in) tokens enter the exact same queue.
   * Uses an atomic Firebase transaction ONLY on meta/lastSeq so it is safe for
   * concurrent requests AND works cleanly with locked-down database.rules.json.
   */
  const issueToken = useCallback(
    async (divisionId, serviceId, source = 'online') => {
      const cfg = DIVISIONS[divisionId];
      if (!cfg) throw new Error('Invalid division');
      const now = Date.now();
      const today = getTodayKey();
      const normalizedSource = source === 'reception' ? 'reception' : 'online';

      const applyLocal = (root) => {
        root[divisionId] = ensureFreshDivision(divisionId, root[divisionId]);
        const divState = root[divisionId];
        const svc = divState.services[serviceId];
        if (!svc) throw new Error('Service not found');

        const seq = getNextSafeSequence(divState, cfg.prefix);
        const number = formatTokenNumber(cfg.prefix, seq);
        const id = number;

        const token = {
          id,
          number,
          division: divisionId,
          serviceId: svc.id,
          service: svc.name,
          source: normalizedSource,
          status: 'waiting',
          createdAt: now,
          calledAt: null,
          completedAt: null,
          counter: null,
          counterName: null,
          waitMinutes: null,
          recallCount: 0,
        };

        divState.tokens[id] = token;
        divState.meta = {
          ...(divState.meta || {}),
          date: today,
          lastSeq: seq,
        };

        const peopleAhead = getPeopleAhead(divState.tokens, token);
        const estimatedWait = calculateEstimatedWait(peopleAhead, svc.avgServiceTime);

        return { token, service: svc, peopleAhead, estimatedWait };
      };

      if (useFirebaseWrite) {
        const divState = safeData[divisionId] || buildEmptyDivisionState(divisionId);
        const svc = divState.services?.[serviceId] || cfg.services[serviceId];
        if (!svc) throw new Error('Service not found');

        const seqRef = ref(db, `${divisionId}/meta/lastSeq`);
        const tx = await runTransaction(seqRef, (currentSeq) => {
          return Number(currentSeq || 0) + 1;
        });

        if (!tx.committed) {
          throw new Error('Could not reserve a token number. Please try again.');
        }

        const seq = Number(tx.snapshot.val());
        const number = formatTokenNumber(cfg.prefix, seq);
        const id = number;

        const token = {
          id,
          number,
          division: divisionId,
          serviceId: svc.id,
          service: svc.name,
          source: normalizedSource,
          status: 'waiting',
          createdAt: now,
          calledAt: null,
          completedAt: null,
          counter: null,
          counterName: null,
          waitMinutes: null,
          recallCount: 0,
        };

        await set(ref(db, `${divisionId}/tokens/${id}`), token);

        const nextTokensMap = { ...(divState.tokens || {}), [id]: token };
        const peopleAhead = getPeopleAhead(nextTokensMap, token);
        const estimatedWait = calculateEstimatedWait(peopleAhead, svc.avgServiceTime);

        return { token, service: svc, peopleAhead, estimatedWait };
      }

      return mutateLocal(applyLocal);
    },
    [useFirebaseWrite, safeData]
  );

  /**
   * Call next waiting token for a specific Hospital or Bank counter (staff-only atomic transaction).
   */
  const callNext = useCallback(
    async (divisionId, counterId) => {
      const now = Date.now();
      const apply = (root) => {
        const divState = root[divisionId];
        if (!divState) return { empty: true };
        const counter = divState.counters?.[String(counterId)];
        if (!counter) return { empty: true };
        const tokensMap = divState.tokens || {};

        if (counter.currentTokenId && tokensMap[counter.currentTokenId]) {
          const prev = tokensMap[counter.currentTokenId];
          if (prev.status === 'serving' || prev.status === 'calling') {
            prev.status = 'completed';
            prev.completedAt = now;
            counter.servedToday = (counter.servedToday || 0) + 1;
          }
        }

        const nextToken = Object.values(tokensMap)
          .filter((t) => t && t.status === 'waiting')
          .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))[0];

        if (!nextToken) {
          counter.currentTokenId = null;
          counter.currentTokenNumber = null;
          return { empty: true };
        }

        const waitMinutes = Math.max(
          1,
          Math.round((now - (nextToken.createdAt || now)) / 60000)
        );
        nextToken.status = 'serving';
        nextToken.calledAt = now;
        nextToken.counter = counter.id;
        nextToken.counterName = counter.name;
        nextToken.waitMinutes = waitMinutes;

        counter.currentTokenId = nextToken.id;
        counter.currentTokenNumber = nextToken.number;

        divState.meta = {
          ...(divState.meta || {}),
          lastCallEvent: {
            tokenId: nextToken.id,
            tokenNumber: nextToken.number,
            counterId: counter.id,
            counterName: counter.name,
            serviceName: nextToken.service,
            timestamp: now,
            type: 'call',
          },
        };

        return { token: nextToken, counter };
      };

      if (useFirebaseWrite) {
        return runDivisionTransaction(divisionId, apply);
      }

      return mutateLocal(apply);
    },
    [useFirebaseWrite, runDivisionTransaction]
  );

  /**
   * Recall the currently serving token on a counter (staff-only atomic transaction).
   */
  const recallToken = useCallback(
    async (divisionId, counterId) => {
      const now = Date.now();
      const apply = (root) => {
        const divState = root[divisionId];
        const counter = divState?.counters?.[String(counterId)];
        if (!counter?.currentTokenId) return null;
        const token = divState.tokens?.[counter.currentTokenId];
        if (!token) return null;

        token.recallCount = (token.recallCount || 0) + 1;
        divState.meta = {
          ...(divState.meta || {}),
          lastCallEvent: {
            tokenId: token.id,
            tokenNumber: token.number,
            counterId: counter.id,
            counterName: counter.name,
            serviceName: token.service,
            timestamp: now,
            type: 'recall',
          },
        };
        return { token };
      };

      if (useFirebaseWrite) {
        return runDivisionTransaction(divisionId, apply);
      }

      return mutateLocal(apply);
    },
    [useFirebaseWrite, runDivisionTransaction]
  );

  /**
   * Skip / cancel the current token on a counter (staff-only atomic transaction).
   */
  const skipToken = useCallback(
    async (divisionId, counterId) => {
      const now = Date.now();
      const apply = (root) => {
        const divState = root[divisionId];
        const counter = divState?.counters?.[String(counterId)];
        if (!counter?.currentTokenId) return null;
        const token = divState.tokens?.[counter.currentTokenId];
        if (token) {
          token.status = 'cancelled';
          token.completedAt = now;
        }
        counter.currentTokenId = null;
        counter.currentTokenNumber = null;
        return { token };
      };

      if (useFirebaseWrite) {
        return runDivisionTransaction(divisionId, apply);
      }

      return mutateLocal(apply);
    },
    [useFirebaseWrite, runDivisionTransaction]
  );

  /**
   * Mark the current token on a counter as Completed (staff-only atomic transaction).
   */
  const completeToken = useCallback(
    async (divisionId, counterId) => {
      const now = Date.now();
      const apply = (root) => {
        const divState = root[divisionId];
        const counter = divState?.counters?.[String(counterId)];
        if (!counter?.currentTokenId) return null;
        const token = divState.tokens?.[counter.currentTokenId];
        if (token) {
          token.status = 'completed';
          token.completedAt = now;
          counter.servedToday = (counter.servedToday || 0) + 1;
        }
        counter.currentTokenId = null;
        counter.currentTokenNumber = null;
        return { token };
      };

      if (useFirebaseWrite) {
        return runDivisionTransaction(divisionId, apply);
      }

      return mutateLocal(apply);
    },
    [useFirebaseWrite, runDivisionTransaction]
  );

  /**
   * Complete or Cancel a specific token directly from Admin table or Track page.
   */
  const updateTokenStatus = useCallback(
    async (divisionId, tokenId, nextStatus) => {
      const now = Date.now();
      const apply = (root) => {
        const divState = root[divisionId];
        const token = divState?.tokens?.[tokenId];
        if (!token) return null;

        token.status = nextStatus;
        if (nextStatus === 'completed' || nextStatus === 'cancelled') {
          token.completedAt = now;
          if (token.counter && divState.counters?.[token.counter]?.currentTokenId === tokenId) {
            divState.counters[token.counter].currentTokenId = null;
            divState.counters[token.counter].currentTokenNumber = null;
            if (nextStatus === 'completed') {
              divState.counters[token.counter].servedToday =
                (divState.counters[token.counter].servedToday || 0) + 1;
            }
          }
        }
        return { token };
      };

      if (useFirebaseWrite) {
        return runDivisionTransaction(divisionId, apply);
      }

      return mutateLocal(apply);
    },
    [useFirebaseWrite, runDivisionTransaction]
  );

  /**
   * Load presentation demo data for one division (or both)
   */
  const loadDemoData = useCallback(
    async (divisionId = 'both') => {
      if (useFirebaseWrite) {
        if (divisionId === 'both') {
          await set(ref(db, 'hospital'), buildDemoDivisionState('hospital'));
          await set(ref(db, 'bank'), buildDemoDivisionState('bank'));
        } else {
          await set(ref(db, divisionId), buildDemoDivisionState(divisionId));
        }
        return;
      }
      mutateLocal((root) => {
        if (divisionId === 'both') {
          root.hospital = buildDemoDivisionState('hospital');
          root.bank = buildDemoDivisionState('bank');
        } else {
          root[divisionId] = buildDemoDivisionState(divisionId);
        }
      });
    },
    [useFirebaseWrite]
  );

  /**
   * Reset today's queue back to H001 / B001 while ARCHIVING existing tokens into history/.
   */
  const resetDivision = useCallback(
    async (divisionId = 'both') => {
      const resetOne = (root, divId) => {
        const existing = root[divId];
        const fresh = buildEmptyDivisionState(divId);
        const history = { ...(existing?.history || {}) };
        if (existing?.tokens && Object.keys(existing.tokens).length > 0) {
          const stamp = `${existing.meta?.date || getTodayKey()}_${Date.now()}`;
          history[stamp] = {
            archivedAt: Date.now(),
            tokens: existing.tokens,
          };
        }
        fresh.history = history;
        if (existing?.services) {
          fresh.services = existing.services;
        }
        root[divId] = fresh;
        return fresh;
      };

      if (useFirebaseWrite) {
        const targets = divisionId === 'both' ? ['hospital', 'bank'] : [divisionId];
        for (const divId of targets) {
          await runDivisionTransaction(divId, (root) => resetOne(root, divId));
        }
        return;
      }

      mutateLocal((root) => {
        if (divisionId === 'both') {
          resetOne(root, 'hospital');
          resetOne(root, 'bank');
        } else {
          resetOne(root, divisionId);
        }
      });
    },
    [useFirebaseWrite, runDivisionTransaction]
  );

  /**
   * Staff Email/Password Sign In (for protected Firebase Admin & Counter operations)
   */
  const signInStaff = useCallback(async (email, password) => {
    if (!auth) throw new Error('Firebase Auth is not configured.');
    setAuthError(null);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      return cred.user;
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  }, []);

  const signOutStaff = useCallback(async () => {
    if (!auth) return;
    await signOut(auth);
  }, []);

  /**
   * Lookup any token by ID or token number (e.g. H001, h001, B001)
   */
  const findToken = useCallback(
    (tokenQuery) => {
      if (!tokenQuery) return null;
      const clean = String(tokenQuery).trim().toUpperCase();
      if (safeData.hospital?.tokens?.[clean]) {
        return { division: 'hospital', token: safeData.hospital.tokens[clean] };
      }
      if (safeData.bank?.tokens?.[clean]) {
        return { division: 'bank', token: safeData.bank.tokens[clean] };
      }
      return null;
    },
    [safeData]
  );

  return {
    hospital: safeData.hospital,
    bank: safeData.bank,
    loading,
    mode,
    isFirebaseConfigured,
    isConnected,
    firebaseError,
    authUser,
    isStaffAuthenticated,
    authError,
    actions: {
      issueToken,
      callNext,
      recallToken,
      skipToken,
      completeToken,
      updateTokenStatus,
      loadDemoData,
      resetDivision,
      findToken,
      signInStaff,
      signOutStaff,
    },
  };
}
