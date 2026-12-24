/**
 * Shared QueueLess helper functions & gentle chime audio synthesizer
 */

export function formatTokenNumber(prefix, seq) {
  return `${prefix}${String(seq).padStart(3, '0')}`;
}

export function getDivisionFromTokenNumber(tokenStr) {
  if (!tokenStr || typeof tokenStr !== 'string') return null;
  const clean = tokenStr.trim().toUpperCase();
  if (clean.startsWith('H')) return 'hospital';
  if (clean.startsWith('B')) return 'bank';
  return null;
}

export function getWaitingTokensForDivision(tokensMap = {}, serviceId = null) {
  return Object.values(tokensMap)
    .filter(
      (t) =>
        t &&
        t.status === 'waiting' &&
        (serviceId ? t.serviceId === serviceId : true)
    )
    .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}

export function getPeopleAhead(tokensMap = {}, targetToken) {
  if (!targetToken || targetToken.status !== 'waiting') return 0;
  return Object.values(tokensMap).filter(
    (t) =>
      t &&
      t.id !== targetToken.id &&
      t.serviceId === targetToken.serviceId &&
      t.status === 'waiting' &&
      (t.createdAt || 0) < (targetToken.createdAt || 0)
  ).length;
}

/**
 * Estimated waiting time = people ahead × average service time (minutes)
 */
export function calculateEstimatedWait(peopleAhead, avgServiceTime = 5) {
  const ahead = Math.max(0, Number(peopleAhead) || 0);
  const avg = Math.max(1, Number(avgServiceTime) || 5);
  return Math.round(ahead * avg);
}

export function formatWaitMinutes(mins) {
  const m = Math.max(0, Math.round(Number(mins) || 0));
  if (m === 0) return 'Next in line';
  if (m === 1) return '1 minute';
  return `${m} minutes`;
}

export function formatDate(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateTime(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  return `${formatDate(d)}, ${formatTime(d)}`;
}

export function formatClock(date = new Date()) {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function getStatusLabel(status) {
  switch (status) {
    case 'waiting':
      return 'WAITING';
    case 'serving':
    case 'calling':
      return 'NOW SERVING';
    case 'completed':
      return 'COMPLETED';
    case 'cancelled':
    case 'skipped':
      return 'CANCELLED';
    default:
      return String(status || 'WAITING').toUpperCase();
  }
}

export function getStatusBadgeClasses(status) {
  switch (status) {
    case 'waiting':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'serving':
    case 'calling':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'completed':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'cancelled':
    case 'skipped':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

let sharedAudioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Play a gentle, pleasant chime when a new token is called or recalled.
 */
export function playGentleBeep(type = 'call') {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes =
      type === 'recall'
        ? [
            { freq: 659.25, start: 0, dur: 0.2, gain: 0.14 },
            { freq: 523.25, start: 0.22, dur: 0.22, gain: 0.14 },
            { freq: 659.25, start: 0.46, dur: 0.28, gain: 0.16 },
          ]
        : [
            { freq: 523.25, start: 0, dur: 0.22, gain: 0.14 }, // C5
            { freq: 659.25, start: 0.24, dur: 0.36, gain: 0.15 }, // E5
          ];

    notes.forEach(({ freq, start, dur, gain }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + start);
      g.gain.setValueAtTime(0.0001, now + start);
      g.gain.exponentialRampToValueAtTime(gain, now + start + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.05);
    });
  } catch {
    // Ignore autoplay errors until user interacts
  }
}
