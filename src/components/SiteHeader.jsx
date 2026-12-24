import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { formatDate, formatTime } from '../utils/queueUtils';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/hospital', label: 'Hospital' },
  { to: '/bank', label: 'Bank' },
  { to: '/track', label: 'Track Token' },
  { to: '/counters', label: 'Counters' },
  { to: '/display', label: 'Display' },
  { to: '/admin', label: 'Admin' },
];

export default function SiteHeader({ mode = 'demo' }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const isActive = (to) => {
    if (to === '/') return pathname === '/';
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#0b2c71] text-white shadow-md no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0 focus:outline-none">
          <BrandLogo dark />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                isActive(item.to)
                  ? 'bg-white/20 text-white'
                  : 'text-blue-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {/* Live Date & Time */}
          <div className="hidden md:flex flex-col items-end leading-tight text-right pr-1">
            <span className="text-[11px] font-semibold text-blue-100 whitespace-nowrap">
              {formatDate(now)}
            </span>
            <span className="text-xs font-extrabold text-white tabular-nums whitespace-nowrap">
              {formatTime(now)}
            </span>
          </div>

          {/* Clear Verified Live vs Demo Badge */}
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border whitespace-nowrap ${
              mode === 'firebase'
                ? 'bg-emerald-500/20 text-emerald-100 border-emerald-400/40'
                : mode === 'connecting'
                ? 'bg-sky-400/20 text-sky-100 border-sky-300/40'
                : mode === 'error'
                ? 'bg-rose-500/25 text-rose-100 border-rose-400/40'
                : 'bg-amber-400/20 text-amber-100 border-amber-300/40'
            }`}
            title={
              mode === 'firebase'
                ? 'Connected and verified with Firebase Realtime Database'
                : mode === 'connecting'
                ? 'Connecting to Firebase Realtime Database...'
                : mode === 'error'
                ? 'Firebase connection failed — check .env.local and database rules'
                : 'Running in Demo Mode (local live sync across browser tabs)'
            }
          >
            <span
              className={`h-2 w-2 rounded-full ${
                mode === 'firebase'
                  ? 'bg-emerald-400'
                  : mode === 'connecting'
                  ? 'bg-sky-300 animate-pulse'
                  : mode === 'error'
                  ? 'bg-rose-400'
                  : 'bg-amber-300'
              }`}
            />
            {mode === 'firebase'
              ? 'Firebase Live'
              : mode === 'connecting'
              ? 'Connecting...'
              : mode === 'error'
              ? 'Firebase Error'
              : 'Demo Mode'}
          </span>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden rounded-xl p-2 text-white hover:bg-white/10"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Nav */}
      {open && (
        <div className="lg:hidden border-t border-white/10 bg-[#08225a] px-4 py-3 space-y-1">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={`block rounded-xl px-4 py-2.5 text-base font-semibold ${
                isActive(item.to)
                  ? 'bg-white/20 text-white'
                  : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
