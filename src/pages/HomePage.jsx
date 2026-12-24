import React from 'react';
import { Link } from 'react-router-dom';
import {
  Hospital,
  Landmark,
  ArrowRight,
  MousePointerClick,
  ListChecks,
  Ticket,
  Clock,
  BellRing,
} from 'lucide-react';
import SiteHeader from '../components/SiteHeader';
import { DIVISIONS } from '../data/divisions';

const STEPS = [
  {
    num: 1,
    text: 'Select Hospital or Bank.',
    icon: MousePointerClick,
    color: 'bg-sky-50 text-sky-700',
  },
  {
    num: 2,
    text: 'Choose your service.',
    icon: ListChecks,
    color: 'bg-blue-50 text-blue-700',
  },
  {
    num: 3,
    text: 'Get your token.',
    icon: Ticket,
    color: 'bg-emerald-50 text-emerald-700',
  },
  {
    num: 4,
    text: 'Check your waiting status.',
    icon: Clock,
    color: 'bg-teal-50 text-teal-700',
  },
  {
    num: 5,
    text: 'Visit the counter when your turn arrives.',
    icon: BellRing,
    color: 'bg-sky-50 text-sky-700',
  },
];

export default function HomePage({ store }) {
  const { hospital, bank, mode } = store;

  const hospitalWaiting = Object.values(hospital?.tokens || {}).filter(
    (t) => t?.status === 'waiting'
  ).length;
  const bankWaiting = Object.values(bank?.tokens || {}).filter(
    (t) => t?.status === 'waiting'
  ).length;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <SiteHeader mode={mode} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        {/* Simple Hero */}
        <section className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 border border-sky-200 px-4 py-1.5 text-sm font-semibold text-sky-800 mb-4">
            Simple • Fast • Paperless
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0b2c71]">
            QUEUELESS
          </h1>
          <p className="mt-2 text-lg sm:text-xl font-semibold text-slate-700">
            Smart Queue Management System
          </p>
          <p className="mt-3 text-base sm:text-lg text-slate-500">
            &ldquo;Save Time. Skip the Physical Queue.&rdquo;
          </p>
        </section>

        {/* ONLY TWO MAIN DIVISIONS */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-5xl mx-auto">
          {/* DIVISION 1: HOSPITAL */}
          <div className="flex flex-col justify-between rounded-3xl border-2 border-sky-200 bg-gradient-to-b from-sky-50/70 to-white p-7 sm:p-9 shadow-sm hover:shadow-lg hover:border-sky-400 transition-all">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-md">
                  <Hospital className="h-9 w-9" />
                </div>
                <span className="rounded-full bg-white border border-sky-200 px-3 py-1 text-xs font-bold text-sky-700">
                  {hospitalWaiting} waiting
                </span>
              </div>

              <div className="mt-6 text-sm font-extrabold tracking-wider text-sky-700 uppercase">
                {DIVISIONS.hospital.label}
              </div>
              <h2 className="mt-1 text-2xl sm:text-[1.7rem] font-extrabold text-slate-900 leading-tight">
                {DIVISIONS.hospital.orgName}
              </h2>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                {DIVISIONS.hospital.shortDesc}
              </p>

              <p className="mt-4 text-sm font-medium text-sky-800 bg-sky-50 rounded-xl px-3.5 py-2 inline-block">
                Token Example: <strong>H001, H002, H003</strong>
              </p>
            </div>

            <Link
              to="/hospital"
              className="mt-8 w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 px-6 py-4 text-lg font-extrabold text-white shadow-md transition-colors"
            >
              {DIVISIONS.hospital.enterButton}
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>

          {/* DIVISION 2: BANK */}
          <div className="flex flex-col justify-between rounded-3xl border-2 border-emerald-200 bg-gradient-to-b from-emerald-50/70 to-white p-7 sm:p-9 shadow-sm hover:shadow-lg hover:border-emerald-400 transition-all">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md">
                  <Landmark className="h-9 w-9" />
                </div>
                <span className="rounded-full bg-white border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                  {bankWaiting} waiting
                </span>
              </div>

              <div className="mt-6 text-sm font-extrabold tracking-wider text-emerald-700 uppercase">
                {DIVISIONS.bank.label}
              </div>
              <h2 className="mt-1 text-2xl sm:text-[1.7rem] font-extrabold text-slate-900 leading-tight">
                {DIVISIONS.bank.orgName}
              </h2>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                {DIVISIONS.bank.shortDesc}
              </p>

              <p className="mt-4 text-sm font-medium text-emerald-800 bg-emerald-50 rounded-xl px-3.5 py-2 inline-block">
                Token Example: <strong>B001, B002, B003</strong>
              </p>
            </div>

            <Link
              to="/bank"
              className="mt-8 w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 px-6 py-4 text-lg font-extrabold text-white shadow-md transition-colors"
            >
              {DIVISIONS.bank.enterButton}
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="mt-14 max-w-5xl mx-auto rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-8">
          <h2 className="text-xl sm:text-2xl font-extrabold text-center text-[#0b2c71]">
            How It Works
          </h2>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="rounded-2xl bg-white border border-slate-200/80 p-4 flex flex-col items-center text-center"
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${step.color}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="mt-3 text-xs font-extrabold text-slate-400 uppercase">
                    Step {step.num}
                  </span>
                  <p className="mt-1 text-sm font-semibold text-slate-800 leading-snug">
                    {step.text}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {mode === 'demo' && (
          <p className="mt-8 text-center text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 max-w-2xl mx-auto">
            <strong>Demo Mode:</strong> Firebase credentials are not added yet, so queues are synced live across tabs on this device. Add your Firebase keys in <code>.env</code> for multi-device cloud sync.
          </p>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-5 text-center text-sm text-slate-500">
        QueueLess – Smart Queue Management System • Separate Hospital &amp; Bank Queues
      </footer>
    </div>
  );
}
