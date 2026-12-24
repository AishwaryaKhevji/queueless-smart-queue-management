import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Megaphone,
  RotateCcw,
  SkipForward,
  CheckCircle2,
  Tv,
  Hospital,
  Landmark,
  LogOut,
} from 'lucide-react';
import SiteHeader from '../components/SiteHeader';
import StaffAuthGate from '../components/StaffAuthGate';
import { DIVISIONS } from '../data/divisions';
import {
  getWaitingTokensForDivision,
  getStatusLabel,
  getStatusBadgeClasses,
  playGentleBeep,
} from '../utils/queueUtils';

export default function CounterPage({ store }) {
  const { division, id } = useParams();
  const navigate = useNavigate();
  const validDivision = division === 'bank' ? 'bank' : 'hospital';
  const counterId = ['1', '2', '3'].includes(String(id)) ? String(id) : '1';
  const isHospital = validDivision === 'hospital';

  const cfg = DIVISIONS[validDivision];
  const divState = store[validDivision];
  const tokensMap = divState?.tokens || {};
  const countersMap = divState?.counters || cfg.counters;
  const counter = countersMap[counterId];
  const currentToken = counter?.currentTokenId
    ? tokensMap[counter.currentTokenId]
    : null;

  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  const waitingList = useMemo(
    () => getWaitingTokensForDivision(tokensMap),
    [tokensMap]
  );
  const nextWaiting = waitingList[0] || null;

  const showMsg = (text, tone = 'blue') => {
    setMessage({ text, tone });
    setTimeout(() => setMessage(null), 2800);
  };

  const handleCallNext = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await store.actions.callNext(validDivision, counterId);
      if (res?.empty) {
        showMsg('No customers are waiting in the queue.', 'amber');
      } else if (res?.token) {
        playGentleBeep('call');
        showMsg(
          `Now calling ${res.token.number} (${res.token.service}) at ${counter.name}.`,
          'blue'
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRecall = async () => {
    if (busy || !currentToken) return;
    setBusy(true);
    try {
      await store.actions.recallToken(validDivision, counterId);
      playGentleBeep('recall');
      showMsg(`Recalled token ${currentToken.number} on the display board.`, 'amber');
    } finally {
      setBusy(false);
    }
  };

  const handleSkip = async () => {
    if (busy || !currentToken) return;
    setBusy(true);
    try {
      const num = currentToken.number;
      await store.actions.skipToken(validDivision, counterId);
      showMsg(`Token ${num} was skipped (cancelled).`, 'rose');
    } finally {
      setBusy(false);
    }
  };

  const handleComplete = async () => {
    if (busy || !currentToken) return;
    setBusy(true);
    try {
      const num = currentToken.number;
      await store.actions.completeToken(validDivision, counterId);
      showMsg(`Token ${num} marked as COMPLETED.`, 'emerald');
    } finally {
      setBusy(false);
    }
  };

  if (store.mode === 'firebase' && !store.isStaffAuthenticated) {
    return <StaffAuthGate store={store} title="Counter Staff Sign In" />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f8fc] text-slate-900">
      <SiteHeader mode={store.mode} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Top Navigation Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/counters"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            All Counters
          </Link>

          <div className="flex items-center gap-2">
            {/* Switch between Counter 01, 02, 03 */}
            <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1">
              {['1', '2', '3'].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => navigate(`/counter/${validDivision}/${num}`)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors ${
                    counterId === num
                      ? isHospital
                        ? 'bg-sky-600 text-white'
                        : 'bg-emerald-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  0{num}
                </button>
              ))}
            </div>

            <Link
              to={`/display/${validDivision}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b2c71] px-4 py-2 text-sm font-bold text-white hover:bg-[#143d96]"
            >
              <Tv className="h-4 w-4" />
              Display
            </Link>

            {store.mode === 'firebase' && store.isStaffAuthenticated && (
              <button
                type="button"
                onClick={store.actions.signOutStaff}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            )}
          </div>
        </div>

        {/* Counter Header Card */}
        <section
          className={`rounded-3xl border-2 p-6 flex flex-wrap items-center justify-between gap-4 ${
            isHospital
              ? 'bg-sky-50/70 border-sky-200'
              : 'bg-emerald-50/70 border-emerald-200'
          }`}
        >
          <div className="flex items-center gap-4">
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-sm ${
                isHospital ? 'bg-sky-600' : 'bg-emerald-600'
              }`}
            >
              {isHospital ? (
                <Hospital className="h-7 w-7" />
              ) : (
                <Landmark className="h-7 w-7" />
              )}
            </div>
            <div>
              <p
                className={`text-xs font-extrabold uppercase tracking-wider ${
                  isHospital ? 'text-sky-700' : 'text-emerald-700'
                }`}
              >
                {cfg.orgName}
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {counter?.name}
              </h1>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs font-bold text-slate-500 uppercase">
              Waiting in Queue
            </div>
            <div className="text-3xl font-black text-slate-900 tabular-nums">
              {waitingList.length}
            </div>
          </div>
        </section>

        {message && (
          <div
            className={`rounded-2xl border px-4 py-3 text-sm font-bold ${
              message.tone === 'emerald'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : message.tone === 'amber'
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : message.tone === 'rose'
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-sky-50 border-sky-200 text-sky-800'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Current Token & Next Waiting Token */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Current Token */}
          <div className="rounded-3xl bg-white border border-slate-200 p-7 text-center shadow-xs">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Current Token
            </div>
            {currentToken ? (
              <>
                <div
                  className={`mt-3 text-6xl font-black tracking-tight tabular-nums ${
                    isHospital ? 'text-sky-700' : 'text-emerald-700'
                  }`}
                >
                  {currentToken.number}
                </div>
                <div className="mt-2 text-lg font-bold text-slate-800">
                  {currentToken.service}
                </div>
                <div className="mt-3">
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-extrabold ${getStatusBadgeClasses(
                      currentToken.status
                    )}`}
                  >
                    {getStatusLabel(currentToken.status)}
                  </span>
                </div>
              </>
            ) : (
              <div className="py-8">
                <div className="text-4xl font-black text-slate-300">—</div>
                <p className="mt-2 text-base font-semibold text-slate-500">
                  No token currently serving
                </p>
              </div>
            )}
          </div>

          {/* Next Waiting Token */}
          <div className="rounded-3xl bg-white border border-slate-200 p-7 text-center shadow-xs flex flex-col justify-center">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Next Waiting Token
            </div>
            {nextWaiting ? (
              <>
                <div className="mt-3 text-5xl font-black text-slate-800 tracking-tight tabular-nums">
                  {nextWaiting.number}
                </div>
                <div className="mt-2 text-base font-semibold text-slate-600">
                  {nextWaiting.service}
                </div>
                <div className="mt-3 text-xs font-bold text-amber-700">
                  {waitingList.length} total waiting
                </div>
              </>
            ) : (
              <div className="py-8">
                <div className="text-4xl font-black text-slate-300">—</div>
                <p className="mt-2 text-base font-semibold text-slate-500">
                  Queue is empty
                </p>
              </div>
            )}
          </div>
        </section>

        {/* EXACTLY 4 MAIN LARGE BUTTONS */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={handleCallNext}
            disabled={busy}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white py-6 px-4 shadow-md active:scale-[0.98] transition-all disabled:opacity-50"
          >
            <Megaphone className="h-8 w-8" />
            <span className="text-base font-extrabold tracking-wide">CALL NEXT</span>
          </button>

          <button
            type="button"
            onClick={handleRecall}
            disabled={busy || !currentToken}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white py-6 px-4 shadow-md active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RotateCcw className="h-8 w-8" />
            <span className="text-base font-extrabold tracking-wide">RECALL</span>
          </button>

          <button
            type="button"
            onClick={handleSkip}
            disabled={busy || !currentToken}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white py-6 px-4 shadow-md active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <SkipForward className="h-8 w-8" />
            <span className="text-base font-extrabold tracking-wide">SKIP</span>
          </button>

          <button
            type="button"
            onClick={handleComplete}
            disabled={busy || !currentToken}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white py-6 px-4 shadow-md active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <CheckCircle2 className="h-8 w-8" />
            <span className="text-base font-extrabold tracking-wide">COMPLETE</span>
          </button>
        </section>
      </main>
    </div>
  );
}
