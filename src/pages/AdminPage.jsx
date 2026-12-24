import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Hospital,
  Landmark,
  Ticket,
  Clock,
  CheckCircle2,
  Users,
  BarChart3,
  RefreshCw,
  Database,
  Monitor,
  Tv,
  ExternalLink,
  XCircle,
  LogOut,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import SiteHeader from '../components/SiteHeader';
import StaffAuthGate from '../components/StaffAuthGate';
import { DIVISIONS } from '../data/divisions';
import {
  formatDateTime,
  getStatusBadgeClasses,
  getStatusLabel,
} from '../utils/queueUtils';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function AdminPage({ store }) {
  const { mode, actions, isStaffAuthenticated } = store;
  const [activeDivision, setActiveDivision] = useState('hospital');
  const [showChart, setShowChart] = useState(false);
  const [notice, setNotice] = useState('');
  const [walkInServiceId, setWalkInServiceId] = useState('');
  const [issuingWalkIn, setIssuingWalkIn] = useState(false);

  const cfg = DIVISIONS[activeDivision];
  const divState = store[activeDivision];
  const tokensMap = divState?.tokens || {};
  const servicesMap = divState?.services || cfg.services;
  const countersMap = divState?.counters || cfg.counters;
  const isHospital = activeDivision === 'hospital';

  const tokens = useMemo(() => {
    const rank = { serving: 0, waiting: 1, completed: 2, cancelled: 3 };
    return Object.values(tokensMap)
      .filter(Boolean)
      .sort((a, b) => {
        const ra = rank[a.status] ?? 9;
        const rb = rank[b.status] ?? 9;
        if (ra !== rb) return ra - rb;
        return (a.createdAt || 0) - (b.createdAt || 0);
      });
  }, [tokensMap]);

  const counters = useMemo(
    () => Object.values(countersMap).sort((a, b) => Number(a.id) - Number(b.id)),
    [countersMap]
  );

  const stats = useMemo(() => {
    const total = tokens.length;
    const waiting = tokens.filter((t) => t.status === 'waiting').length;
    const serving = tokens.filter((t) => t.status === 'serving' || t.status === 'calling').length;
    const completed = tokens.filter((t) => t.status === 'completed').length;

    const waited = tokens.filter(
      (t) => typeof t.waitMinutes === 'number' && t.waitMinutes > 0
    );
    const avgWait =
      waited.length > 0
        ? Math.round(waited.reduce((sum, t) => sum + t.waitMinutes, 0) / waited.length)
        : 0;

    return { total, waiting, serving, completed, avgWait };
  }, [tokens]);

  const chartData = useMemo(() => {
    const services = Object.values(servicesMap);
    const counts = services.map(
      (s) => tokens.filter((t) => t.serviceId === s.id).length
    );
    return {
      labels: services.map((s) => s.name),
      datasets: [
        {
          label: 'Tokens',
          data: counts,
          backgroundColor: isHospital ? '#0284C7' : '#16A34A',
          borderRadius: 8,
          barPercentage: 0.6,
        },
      ],
    };
  }, [servicesMap, tokens, isHospital]);

  const flash = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3000);
  };

  if (mode === 'firebase' && !isStaffAuthenticated) {
    return <StaffAuthGate store={store} title="Admin Sign In" />;
  }

  const handleLoadDemo = async () => {
    await actions.loadDemoData(activeDivision);
    flash(
      `Loaded sample demo tokens for ${isHospital ? 'Hospital' : 'Bank'} Management.`
    );
  };

  const handleReset = async () => {
    await actions.resetDivision(activeDivision);
    flash(
      `${isHospital ? 'Hospital' : 'Bank'} queue has been reset. Next token will be ${cfg.prefix}001.`
    );
  };

  const serviceList = Object.values(servicesMap);
  const selectedWalkInId = servicesMap[walkInServiceId]
    ? walkInServiceId
    : serviceList[0]?.id || '';

  const handleIssueWalkIn = async () => {
    if (!selectedWalkInId || issuingWalkIn) return;
    setIssuingWalkIn(true);
    try {
      const res = await actions.issueToken(
        activeDivision,
        selectedWalkInId,
        'reception'
      );
      flash(
        `Walk-in token ${res.token.number} issued for ${res.service.name} (${formatDateTime(res.token.createdAt)}).`
      );
    } finally {
      setIssuingWalkIn(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f8fc] text-slate-900">
      <SiteHeader mode={mode} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Heading + Demo Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b2c71]">
              Administrator Dashboard
            </h1>
            <p className="text-sm sm:text-base text-slate-500 mt-0.5">
              Manage Hospital and Bank queues separately in real time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {mode === 'firebase' && isStaffAuthenticated && (
              <button
                type="button"
                onClick={actions.signOutStaff}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            )}
            <button
              type="button"
              onClick={handleLoadDemo}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              <Database className="h-4 w-4 text-sky-600" />
              Load Demo Data
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-bold text-rose-700 hover:bg-rose-50"
            >
              <RefreshCw className="h-4 w-4" />
              Reset Queue
            </button>
          </div>
        </div>

        {/* Two Completely Separate Management Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveDivision('hospital')}
            className={`flex items-center justify-center gap-2.5 rounded-xl px-5 py-3.5 text-base font-extrabold transition-all ${
              isHospital
                ? 'bg-sky-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-sky-50'
            }`}
          >
            <Hospital className="h-5 w-5" />
            HOSPITAL MANAGEMENT
          </button>

          <button
            type="button"
            onClick={() => setActiveDivision('bank')}
            className={`flex items-center justify-center gap-2.5 rounded-xl px-5 py-3.5 text-base font-extrabold transition-all ${
              !isHospital
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-emerald-50'
            }`}
          >
            <Landmark className="h-5 w-5" />
            BANK MANAGEMENT
          </button>
        </div>

        {notice && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-800">
            {notice}
          </div>
        )}

        {/* Active Division Name */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`h-3 w-3 rounded-full ${
                isHospital ? 'bg-sky-600' : 'bg-emerald-600'
              }`}
            />
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              {cfg.orgName}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/${activeDivision}`}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold text-white ${cfg.buttonClass}`}
            >
              <Ticket className="h-4 w-4" />
              Issue Token
            </Link>
            <Link
              to={`/counter/${activeDivision}/1`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              <Monitor className="h-4 w-4" />
              Counter 01
            </Link>
            <Link
              to={`/display/${activeDivision}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              <Tv className="h-4 w-4" />
              Display Board
            </Link>
          </div>
        </div>

        {/* 5 Simple Stat Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
              <span>{isHospital ? 'Total Hospital' : 'Total Bank'}</span>
              <Ticket className="h-4 w-4 text-slate-400" />
            </div>
            <div className="mt-2 text-3xl font-black text-slate-900 tabular-nums">
              {stats.total}
            </div>
            <div className="text-xs text-slate-500 mt-1">Tokens today</div>
          </div>

          <div className="rounded-2xl bg-white p-5 border border-amber-200 shadow-xs">
            <div className="flex items-center justify-between text-amber-700 text-xs font-bold uppercase">
              <span>Waiting</span>
              <Users className="h-4 w-4 text-amber-500" />
            </div>
            <div className="mt-2 text-3xl font-black text-amber-700 tabular-nums">
              {stats.waiting}
            </div>
            <div className="text-xs text-slate-500 mt-1">In queue now</div>
          </div>

          <div className="rounded-2xl bg-white p-5 border border-sky-200 shadow-xs">
            <div className="flex items-center justify-between text-sky-700 text-xs font-bold uppercase">
              <span>Currently Serving</span>
              <Monitor className="h-4 w-4 text-sky-500" />
            </div>
            <div className="mt-2 text-3xl font-black text-sky-700 tabular-nums">
              {stats.serving}
            </div>
            <div className="text-xs text-slate-500 mt-1">At counters</div>
          </div>

          <div className="rounded-2xl bg-white p-5 border border-emerald-200 shadow-xs">
            <div className="flex items-center justify-between text-emerald-700 text-xs font-bold uppercase">
              <span>Completed</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="mt-2 text-3xl font-black text-emerald-700 tabular-nums">
              {stats.completed}
            </div>
            <div className="text-xs text-slate-500 mt-1">Finished today</div>
          </div>

          <div className="col-span-2 lg:col-span-1 rounded-2xl bg-white p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-600 text-xs font-bold uppercase">
              <span>Avg. Wait Time</span>
              <Clock className="h-4 w-4 text-slate-400" />
            </div>
            <div className="mt-2 text-3xl font-black text-slate-900 tabular-nums">
              {stats.avgWait} <span className="text-base font-bold text-slate-500">min</span>
            </div>
            <div className="text-xs text-slate-500 mt-1">Per served token</div>
          </div>
        </section>

        {/* Simple Reception Walk-in Token Issuer (enters exact same queue) */}
        <section className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-extrabold text-slate-900">
              Reception — Issue Walk-in {isHospital ? 'Hospital' : 'Bank'} Token
            </div>
            <div className="text-xs text-slate-500">
              Adds a walk-in customer into the exact same {isHospital ? 'Hospital' : 'Bank'} queue as online tokens.
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedWalkInId}
              onChange={(e) => setWalkInServiceId(e.target.value)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
              aria-label="Select walk-in service"
            >
              {serviceList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleIssueWalkIn}
              disabled={issuingWalkIn}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-extrabold text-white disabled:opacity-60 ${cfg.buttonClass}`}
            >
              <Ticket className="h-4 w-4" />
              {issuingWalkIn ? 'Issuing...' : 'Issue Walk-in Token'}
            </button>
          </div>
        </section>

        {/* Simple Counter Quick Access */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {counters.map((c) => (
            <Link
              key={c.id}
              to={`/counter/${activeDivision}/${c.id}`}
              className="rounded-2xl bg-white p-4 border border-slate-200 hover:border-blue-400 hover:shadow-sm transition-all flex items-center justify-between gap-3"
            >
              <div>
                <div className="text-sm font-extrabold text-slate-900">{c.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Now serving:{' '}
                  <strong className="text-slate-800">
                    {c.currentTokenNumber || 'None'}
                  </strong>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
                Open
                <ExternalLink className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </section>

        {/* Simple Live Queue Table */}
        <section className="rounded-3xl bg-white border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Live {isHospital ? 'Hospital' : 'Bank'} Queue
              </h3>
              <p className="text-xs text-slate-500">
                Showing {tokens.length} token{tokens.length === 1 ? '' : 's'} today
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowChart((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              <BarChart3 className="h-4 w-4" />
              {showChart ? 'Hide Service Chart' : 'Show Service Chart (Optional)'}
            </button>
          </div>

          {/* Optional Chart.js Chart (hidden by default so dashboard stays simple) */}
          {showChart && (
            <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50">
              <div className="h-[220px] max-w-3xl mx-auto">
                <Bar
                  data={chartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: { beginAtZero: true, ticks: { stepSize: 1 } },
                      x: { grid: { display: false } },
                    },
                  }}
                />
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-6">Token Number</th>
                  <th className="py-3.5 px-4">Service</th>
                  <th className="py-3.5 px-4">Source</th>
                  <th className="py-3.5 px-4">Date &amp; Time</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Counter</th>
                  <th className="py-3.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {tokens.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-6">
                      <span
                        className={`inline-flex items-center rounded-xl px-3 py-1 text-base font-black tabular-nums ${
                          isHospital
                            ? 'bg-sky-50 text-sky-800 border border-sky-200'
                            : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {t.number}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      {t.service}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold border ${
                          t.source === 'reception'
                            ? 'bg-slate-100 text-slate-700 border-slate-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        {t.source === 'reception' ? 'Reception' : 'Online'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-600 whitespace-nowrap tabular-nums">
                      {formatDateTime(t.createdAt)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-extrabold ${getStatusBadgeClasses(
                          t.status
                        )}`}
                      >
                        {getStatusLabel(t.status)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-medium">
                      {t.counterName || '—'}
                    </td>
                    <td className="py-3.5 px-6 text-right whitespace-nowrap space-x-2">
                      <Link
                        to={`/track/${t.number}`}
                        className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                      >
                        Track
                      </Link>
                      {(t.status === 'waiting' || t.status === 'serving') && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              actions.updateTokenStatus(activeDivision, t.id, 'completed')
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Complete
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              actions.updateTokenStatus(activeDivision, t.id, 'cancelled')
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}

                {tokens.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-12 px-6 text-center">
                      <p className="text-base font-bold text-slate-700">
                        No {isHospital ? 'hospital' : 'bank'} tokens yet today.
                      </p>
                      <p className="text-sm text-slate-500 mt-1">
                        Generate your first token ({cfg.prefix}001) from the{' '}
                        <Link
                          to={`/${activeDivision}`}
                          className="font-bold text-[#0b2c71] underline"
                        >
                          {isHospital ? 'Hospital' : 'Bank'} page
                        </Link>{' '}
                        or click <strong>Load Demo Data</strong> above.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
