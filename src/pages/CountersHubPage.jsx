import React from 'react';
import { Link } from 'react-router-dom';
import { Hospital, Landmark, ArrowRight } from 'lucide-react';
import SiteHeader from '../components/SiteHeader';
import { DIVISIONS } from '../data/divisions';

export default function CountersHubPage({ store }) {
  const { hospital, bank, mode } = store;

  const hospitalCounters = Object.values(hospital?.counters || {}).sort(
    (a, b) => Number(a.id) - Number(b.id)
  );
  const bankCounters = Object.values(bank?.counters || {}).sort(
    (a, b) => Number(a.id) - Number(b.id)
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f8fc] text-slate-900">
      <SiteHeader mode={mode} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 space-y-10">
        <div className="text-center max-w-xl mx-auto">
          <h1 className="text-3xl font-extrabold text-[#0b2c71]">
            Counter Management
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Select a Hospital or Bank counter to call the next customer.
          </p>
        </div>

        {/* Hospital Counters */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white">
              <Hospital className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Hospital Counters
              </h2>
              <p className="text-xs font-semibold text-sky-700">
                {DIVISIONS.hospital.orgName}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {hospitalCounters.map((c) => (
              <Link
                key={c.id}
                to={`/counter/hospital/${c.id}`}
                className="rounded-2xl bg-white border-2 border-sky-200 hover:border-sky-500 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">{c.name}</h3>
                  <p className="mt-2 text-sm text-slate-500">Current Token</p>
                  <div className="text-3xl font-black text-sky-700 tabular-nums mt-0.5">
                    {c.currentTokenNumber || '—'}
                  </div>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-sky-700">
                  Open Counter
                  <ArrowRight className="h-4 w-4" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Bank Counters */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Bank Counters
              </h2>
              <p className="text-xs font-semibold text-emerald-700">
                {DIVISIONS.bank.orgName}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {bankCounters.map((c) => (
              <Link
                key={c.id}
                to={`/counter/bank/${c.id}`}
                className="rounded-2xl bg-white border-2 border-emerald-200 hover:border-emerald-500 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">{c.name}</h3>
                  <p className="mt-2 text-sm text-slate-500">Current Token</p>
                  <div className="text-3xl font-black text-emerald-700 tabular-nums mt-0.5">
                    {c.currentTokenNumber || '—'}
                  </div>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                  Open Counter
                  <ArrowRight className="h-4 w-4" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
