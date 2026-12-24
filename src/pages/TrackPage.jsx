import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Search,
  Clock,
  Users,
  CheckCircle2,
  XCircle,
  BellRing,
  Hospital,
  Landmark,
  ArrowLeft,
} from 'lucide-react';
import SiteHeader from '../components/SiteHeader';
import { DIVISIONS } from '../data/divisions';
import {
  getPeopleAhead,
  calculateEstimatedWait,
  formatWaitMinutes,
  formatDateTime,
  getStatusLabel,
  getStatusBadgeClasses,
} from '../utils/queueUtils';

export default function TrackPage({ store }) {
  const { tokenId } = useParams();
  const navigate = useNavigate();
  const { mode, actions } = store;

  const [input, setInput] = useState(tokenId ? String(tokenId).toUpperCase() : '');
  const [notFoundError, setNotFoundError] = useState('');

  const match = useMemo(() => {
    if (!tokenId) return null;
    return actions.findToken(tokenId);
  }, [tokenId, actions]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = input.trim().toUpperCase();
    if (!cleaned) {
      setNotFoundError('Please enter your token number, like H001 or B001.');
      return;
    }
    const found = actions.findToken(cleaned);
    if (!found) {
      setNotFoundError(
        `Token "${cleaned}" was not found today. Please check the number and try again.`
      );
      navigate(`/track/${cleaned}`);
      return;
    }
    setNotFoundError('');
    navigate(`/track/${found.token.number}`);
  };

  const division = match?.division;
  const token = match?.token;
  const cfg = division ? DIVISIONS[division] : null;
  const divState = division ? store[division] : null;
  const isHospital = division === 'hospital';

  const peopleAhead = useMemo(() => {
    if (!token || !divState?.tokens) return 0;
    return getPeopleAhead(divState.tokens, token);
  }, [token, divState?.tokens]);

  const avgServiceTime = useMemo(() => {
    if (!token || !divState?.services) return 5;
    return divState.services[token.serviceId]?.avgServiceTime || 5;
  }, [token, divState?.services]);

  const estimatedWait = calculateEstimatedWait(peopleAhead, avgServiceTime);

  const isWaiting = token?.status === 'waiting';
  const isServing = token?.status === 'serving' || token?.status === 'calling';
  const isCompleted = token?.status === 'completed';
  const isCancelled = token?.status === 'cancelled' || token?.status === 'skipped';

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f8fc] text-slate-900">
      <SiteHeader mode={mode} />

      <main className="flex-1 max-w-lg w-full mx-auto px-4 py-8 sm:py-10 space-y-6">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b2c71]">
            Track Your Token
          </h1>
          <p className="mt-1 text-base text-slate-600">
            Enter your token number (e.g., <strong>H001</strong> or <strong>B001</strong>).
          </p>
        </div>

        {/* Simple Token Search Box */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white p-4 border border-slate-200 shadow-xs flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value.toUpperCase())}
              placeholder="H001 or B001"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 py-3.5 text-lg font-extrabold tracking-wide text-slate-900 uppercase focus:bg-white focus:border-blue-500 focus:outline-none"
              aria-label="Enter token number"
            />
          </div>
          <button
            type="submit"
            className="rounded-2xl bg-[#0b2c71] hover:bg-[#143d96] px-6 py-3.5 text-base font-extrabold text-white shrink-0"
          >
            TRACK
          </button>
        </form>

        {/* Not Found State */}
        {tokenId && !token && (
          <div className="rounded-3xl bg-white border border-amber-200 p-6 text-center shadow-xs">
            <p className="text-base font-bold text-amber-800">
              {notFoundError ||
                `Token "${String(tokenId).toUpperCase()}" was not found today.`}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Please double-check your ticket number or take a new token.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link
                to="/hospital"
                className="rounded-xl bg-sky-600 py-2.5 text-sm font-bold text-white"
              >
                Hospital Token
              </Link>
              <Link
                to="/bank"
                className="rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white"
              >
                Bank Token
              </Link>
            </div>
          </div>
        )}

        {/* Found Token Live Card */}
        {token && cfg && (
          <section className="space-y-4">
            {/* Highlight Banner when NOW SERVING */}
            {isServing && (
              <div className="rounded-3xl bg-sky-600 text-white p-5 shadow-lg flex items-center gap-4 animate-call-flash">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
                  <BellRing className="h-7 w-7 animate-bounce" />
                </div>
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-sky-100">
                    It is your turn!
                  </div>
                  <div className="text-xl font-black">
                    Please go to {token.counterName || 'the counter'}
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-3xl bg-white border-2 border-slate-200 p-6 sm:p-8 shadow-sm text-center">
              {/* Organization Name */}
              <div className="flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                {isHospital ? (
                  <Hospital className="h-4 w-4 text-sky-600 shrink-0" />
                ) : (
                  <Landmark className="h-4 w-4 text-emerald-600 shrink-0" />
                )}
                <span>{cfg.orgName}</span>
              </div>

              {/* Token Number */}
              <div className="mt-4 flex justify-center">
                <div
                  className={`inline-flex items-center justify-center rounded-2xl px-8 py-4 text-6xl font-black tracking-tight tabular-nums ${
                    isHospital
                      ? 'bg-sky-50 text-sky-800 border-2 border-sky-200'
                      : 'bg-emerald-50 text-emerald-800 border-2 border-emerald-200'
                  }`}
                >
                  {token.number}
                </div>
              </div>

              {/* Service Name */}
              <div className="mt-4 text-lg font-extrabold text-slate-900">
                {token.service}
              </div>

              {/* Date, Time & Source */}
              <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-500">
                <span className="tabular-nums">
                  Issued: {formatDateTime(token.createdAt)}
                </span>
                <span>•</span>
                <span>
                  {token.source === 'reception' ? 'Reception (Walk-in)' : 'Online'}
                </span>
              </div>

              {/* Status Label */}
              <div className="mt-4">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-5 py-1.5 text-sm font-extrabold ${getStatusBadgeClasses(
                    token.status
                  )}`}
                >
                  {isCompleted && <CheckCircle2 className="h-4 w-4" />}
                  {isCancelled && <XCircle className="h-4 w-4" />}
                  {isServing && <BellRing className="h-4 w-4" />}
                  {isWaiting && <Clock className="h-4 w-4" />}
                  {getStatusLabel(token.status)}
                </span>
              </div>

              {/* People Ahead + Estimated Wait */}
              {isWaiting && (
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                    <div className="flex items-center justify-center gap-1 text-xs font-bold text-slate-500 uppercase">
                      <Users className="h-4 w-4" />
                      People Ahead
                    </div>
                    <div className="mt-1 text-4xl font-black text-slate-900 tabular-nums">
                      {peopleAhead}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                    <div className="flex items-center justify-center gap-1 text-xs font-bold text-slate-500 uppercase">
                      <Clock className="h-4 w-4" />
                      Est. Wait
                    </div>
                    <div className="mt-1 text-2xl sm:text-3xl font-black text-[#0b2c71] leading-tight pt-1">
                      {formatWaitMinutes(estimatedWait)}
                    </div>
                  </div>
                </div>
              )}

              {isServing && token.counterName && (
                <div className="mt-6 rounded-2xl bg-sky-50 border border-sky-200 p-4">
                  <div className="text-xs font-bold uppercase text-sky-700">
                    Assigned Counter
                  </div>
                  <div className="text-2xl font-black text-sky-900 mt-1">
                    {token.counterName}
                  </div>
                </div>
              )}

              {isCompleted && (
                <div className="mt-6 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-center text-base font-bold text-emerald-800">
                  Thank you! Your service is completed.
                </div>
              )}

              {isCancelled && (
                <div className="mt-6 rounded-2xl bg-rose-50 border border-rose-200 p-4 text-center text-base font-bold text-rose-800">
                  This token was cancelled. You can take a new token anytime.
                </div>
              )}

              {/* Simple Actions */}
              <div
                className={`mt-6 grid gap-3 ${
                  isWaiting && (mode !== 'firebase' || store.isStaffAuthenticated)
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : 'grid-cols-1'
                }`}
              >
                {isWaiting && (mode !== 'firebase' || store.isStaffAuthenticated) && (
                  <button
                    type="button"
                    onClick={() =>
                      actions.updateTokenStatus(division, token.id, 'cancelled')
                    }
                    className="rounded-2xl border border-rose-200 bg-rose-50 hover:bg-rose-100 py-3 text-sm font-bold text-rose-700"
                  >
                    Cancel My Token
                  </button>
                )}
                <Link
                  to="/"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0b2c71] hover:bg-[#143d96] py-3 text-sm font-bold text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Home
                </Link>
              </div>
              {isWaiting && mode === 'firebase' && !store.isStaffAuthenticated && (
                <p className="mt-3 text-xs text-slate-500">
                  Need to cancel your token? Please ask reception staff.
                </p>
              )}
            </div>

            <p className="text-center text-xs text-slate-500">
              This page updates automatically. You do not need to refresh.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
