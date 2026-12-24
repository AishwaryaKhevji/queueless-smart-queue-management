import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  Users,
  Clock,
  Printer,
  CheckCircle2,
  X,
  Hospital,
  Landmark,
  Search,
} from 'lucide-react';
import SiteHeader from '../components/SiteHeader';
import ServiceIcon from '../components/ServiceIcon';
import { DIVISIONS } from '../data/divisions';
import {
  getWaitingTokensForDivision,
  calculateEstimatedWait,
  formatWaitMinutes,
  formatDateTime,
  getStatusLabel,
} from '../utils/queueUtils';

export default function DivisionKioskPage({ division, store }) {
  const cfg = DIVISIONS[division];
  const divState = store[division];
  const { mode, actions } = store;

  const [issuingId, setIssuingId] = useState(null);
  const [ticket, setTicket] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [source, setSource] = useState('online');

  const services = useMemo(() => {
    const map = divState?.services || cfg.services;
    return Object.values(map);
  }, [divState?.services, cfg.services]);

  const tokensMap = divState?.tokens || {};

  const handleSelectService = async (service) => {
    if (issuingId) return;
    setErrorMsg('');
    setIssuingId(service.id);
    try {
      const result = await actions.issueToken(division, service.id, source);
      setTicket(result);
    } catch (err) {
      setErrorMsg('Could not create your token right now. Please try again.');
      console.error(err);
    } finally {
      setIssuingId(null);
    }
  };

  const trackUrl =
    ticket && typeof window !== 'undefined'
      ? `${window.location.origin}/track/${ticket.token.number}`
      : '';

  const isHospital = division === 'hospital';

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <SiteHeader mode={mode} />

      <main className="no-print flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* Back + Division Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>

          <Link
            to={`/display/${division}`}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold border ${
              isHospital
                ? 'border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
            }`}
          >
            View {isHospital ? 'Hospital' : 'Bank'} Display
          </Link>
        </div>

        {/* Division Heading Card */}
        <section
          className={`rounded-3xl border-2 p-6 sm:p-8 mb-8 flex flex-col sm:flex-row items-start sm:items-center gap-5 ${
            isHospital
              ? 'border-sky-200 bg-sky-50/60'
              : 'border-emerald-200 bg-emerald-50/60'
          }`}
        >
          <div
            className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-white shadow-md ${
              isHospital ? 'bg-sky-600' : 'bg-emerald-600'
            }`}
          >
            {isHospital ? (
              <Hospital className="h-9 w-9" />
            ) : (
              <Landmark className="h-9 w-9" />
            )}
          </div>
          <div>
            <p
              className={`text-xs font-extrabold uppercase tracking-wider ${
                isHospital ? 'text-sky-700' : 'text-emerald-700'
              }`}
            >
              {cfg.queueTitle}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
              {cfg.orgName}
            </h1>
            <p className="mt-1 text-base text-slate-600">
              Tap a {cfg.serviceLabel.toLowerCase()} below to get your token automatically.
            </p>
          </div>
        </section>

        {errorMsg && (
          <div className="mb-6 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-700">
            {errorMsg}
          </div>
        )}

        {/* Simple Source Selector: Online Customer vs Reception Walk-in */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold text-slate-600">
            Issuing token as:
          </p>
          <div className="inline-flex rounded-2xl bg-slate-100 p-1 border border-slate-200">
            <button
              type="button"
              onClick={() => setSource('online')}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                source === 'online'
                  ? 'bg-white text-[#0b2c71] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Online Customer
            </button>
            <button
              type="button"
              onClick={() => setSource('reception')}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                source === 'reception'
                  ? 'bg-white text-[#0b2c71] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Reception (Walk-in)
            </button>
          </div>
        </div>

        {/* Services Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((svc) => {
            const waitingList = getWaitingTokensForDivision(tokensMap, svc.id);
            const peopleAhead = waitingList.length;
            const estWait = calculateEstimatedWait(peopleAhead, svc.avgServiceTime);
            const busy = issuingId === svc.id;

            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => handleSelectService(svc)}
                disabled={Boolean(issuingId)}
                className={`group flex flex-col justify-between rounded-3xl border-2 bg-white p-6 text-left shadow-sm hover:shadow-md active:scale-[0.99] transition-all disabled:opacity-70 ${cfg.borderClass}`}
              >
                <div>
                  <div
                    className="flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-sm"
                    style={{ backgroundColor: svc.color }}
                  >
                    <ServiceIcon name={svc.icon} className="h-7 w-7" />
                  </div>

                  <h2 className="mt-4 text-xl font-extrabold text-slate-900">
                    {svc.name}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-500 leading-relaxed min-h-[42px]">
                    {svc.description}
                  </p>
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-sm font-semibold text-slate-700 py-3 border-t border-slate-100">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-slate-400" />
                      {peopleAhead} ahead
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-slate-400" />
                      {formatWaitMinutes(estWait)}
                    </span>
                  </div>

                  <div
                    className={`w-full rounded-2xl py-3.5 text-center text-base font-extrabold text-white transition-colors ${cfg.buttonClass}`}
                  >
                    {busy ? 'Creating Token...' : 'GET TOKEN'}
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        {/* Simple help line */}
        <div className="mt-8 text-center">
          <Link
            to="/track"
            className="inline-flex items-center gap-2 text-base font-semibold text-[#0b2c71] hover:underline"
          >
            <Search className="h-4 w-4" />
            Already have a token? Track it here
          </Link>
        </div>
      </main>

      {/* Clean Customer Token Ticket Modal */}
      {ticket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4">
          <div
            id="printable-ticket"
            className="relative w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border-2 border-slate-200 text-center animate-slide-up"
          >
            <button
              type="button"
              onClick={() => setTicket(null)}
              className="no-print absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close ticket"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-sm font-extrabold tracking-widest text-[#0b2c71] uppercase">
              QUEUELESS
            </div>
            <div className="mt-1 text-sm font-bold text-slate-700">
              {cfg.orgName}
            </div>

            <div className="mt-5 text-xs font-bold uppercase tracking-widest text-slate-400">
              YOUR TOKEN
            </div>
            <div
              className={`mt-2 inline-flex items-center justify-center rounded-2xl px-8 py-4 text-6xl font-black tracking-tight tabular-nums ${
                isHospital
                  ? 'bg-sky-50 text-sky-800 border-2 border-sky-200'
                  : 'bg-emerald-50 text-emerald-800 border-2 border-emerald-200'
              }`}
            >
              {ticket.token.number}
            </div>

            {/* Ticket Details */}
            <div className="mt-6 space-y-2.5 text-left rounded-2xl bg-slate-50 border border-slate-200 p-4 text-base">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 font-medium">{cfg.serviceLabel}:</span>
                <strong className="text-slate-900 text-right">{ticket.service.name}</strong>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 font-medium">People Ahead:</span>
                <strong className="text-slate-900 tabular-nums">{ticket.peopleAhead}</strong>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 font-medium">Estimated Waiting Time:</span>
                <strong className="text-slate-900 tabular-nums">
                  {ticket.estimatedWait === 0
                    ? '0 minutes (Next)'
                    : `${ticket.estimatedWait} minutes`}
                </strong>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 font-medium">Issued Date &amp; Time:</span>
                <strong className="text-slate-900 text-right tabular-nums text-sm">
                  {formatDateTime(ticket.token.createdAt)}
                </strong>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 font-medium">Type:</span>
                <strong className="text-slate-900 text-right">
                  {ticket.token.source === 'reception' ? 'Reception (Walk-in)' : 'Online'}
                </strong>
              </div>
              <div className="flex justify-between items-center gap-3 pt-1 border-t border-slate-200">
                <span className="text-slate-500 font-medium">Status:</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-3 py-0.5 text-sm font-extrabold text-amber-800">
                  <CheckCircle2 className="h-4 w-4" />
                  {getStatusLabel(ticket.token.status)}
                </span>
              </div>
            </div>

            {/* QR Code */}
            <div className="mt-5 flex flex-col items-center">
              <div className="rounded-2xl bg-white p-3 border-2 border-dashed border-slate-300">
                <QRCodeSVG value={trackUrl} size={128} level="M" />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Scan with your phone camera to track your turn
              </p>
            </div>

            {/* Primary CTA: TRACK MY TOKEN */}
            <div className="no-print mt-6 space-y-2.5">
              <Link
                to={`/track/${ticket.token.number}`}
                className={`w-full inline-flex items-center justify-center rounded-2xl py-3.5 text-base font-extrabold text-white shadow-sm ${cfg.buttonClass}`}
              >
                TRACK MY TOKEN
              </Link>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Printer className="h-4 w-4" />
                  Print Ticket
                </button>
                <button
                  type="button"
                  onClick={() => setTicket(null)}
                  className="rounded-xl bg-[#0b2c71] py-2.5 text-sm font-bold text-white hover:bg-[#143d96]"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
