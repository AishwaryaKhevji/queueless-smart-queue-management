import React, { useState } from 'react';
import { Lock, LogIn, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import SiteHeader from './SiteHeader';

export default function StaffAuthGate({ store, title = 'Staff Sign In' }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (!email.trim() || !password) {
      setLocalError('Please enter both your staff email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await store.actions.signInStaff(email.trim(), password);
    } catch (err) {
      setLocalError(
        err?.message || 'Sign-in failed. Please check your email and password.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f8fc] text-slate-900">
      <SiteHeader mode={store.mode} />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl bg-white border-2 border-slate-200 p-7 sm:p-8 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0b2c71] text-white shadow-sm">
            <Lock className="h-7 w-7" />
          </div>

          <h1 className="mt-4 text-center text-2xl font-extrabold text-[#0b2c71]">
            {title}
          </h1>
          <p className="mt-1.5 text-center text-sm text-slate-600">
            Firebase Live Mode protects Admin and Counter actions. Sign in with your staff email and password.
          </p>

          {(localError || store.authError) && (
            <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-700">
              {localError || store.authError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="staff-email"
                className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1"
              >
                Staff Email
              </label>
              <input
                id="staff-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@queueless.example"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:bg-white focus:border-blue-500 focus:outline-none"
                autoComplete="username"
              />
            </div>

            <div>
              <label
                htmlFor="staff-password"
                className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1"
              >
                Password
              </label>
              <input
                id="staff-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:bg-white focus:border-blue-500 focus:outline-none"
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0b2c71] hover:bg-[#143d96] py-3 text-sm font-extrabold text-white disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing In...' : 'SIGN IN'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#0b2c71]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
