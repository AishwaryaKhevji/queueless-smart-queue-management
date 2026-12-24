import React from 'react';
import { Link } from 'react-router-dom';
import { Hospital, Landmark, Tv, ArrowRight } from 'lucide-react';
import SiteHeader from '../components/SiteHeader';
import { DIVISIONS } from '../data/divisions';

export default function DisplayHubPage({ store }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f5f8fc] text-slate-900">
      <SiteHeader mode={store.mode} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0b2c71] text-white mb-4">
            <Tv className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-extrabold text-[#0b2c71]">
            Public Display Boards
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Choose which full-screen TV board to open. Hospital and Bank boards are separate.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Link
            to="/display/hospital"
            className="rounded-3xl bg-white border-2 border-sky-200 hover:border-sky-500 p-8 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-600 text-white">
                <Hospital className="h-7 w-7" />
              </div>
              <h2 className="mt-5 text-xl font-extrabold text-slate-900">
                Hospital Display Board
              </h2>
              <p className="mt-1 text-sm font-semibold text-sky-700">
                {DIVISIONS.hospital.orgName}
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-2 text-base font-extrabold text-sky-700">
              Open Hospital Display
              <ArrowRight className="h-5 w-5" />
            </div>
          </Link>

          <Link
            to="/display/bank"
            className="rounded-3xl bg-white border-2 border-emerald-200 hover:border-emerald-500 p-8 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                <Landmark className="h-7 w-7" />
              </div>
              <h2 className="mt-5 text-xl font-extrabold text-slate-900">
                Bank Display Board
              </h2>
              <p className="mt-1 text-sm font-semibold text-emerald-700">
                {DIVISIONS.bank.orgName}
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-2 text-base font-extrabold text-emerald-700">
              Open Bank Display
              <ArrowRight className="h-5 w-5" />
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}
