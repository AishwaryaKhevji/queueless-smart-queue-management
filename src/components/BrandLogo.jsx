import React from 'react';

export default function BrandLogo({ compact = false, dark = true }) {
  return (
    <div className="flex items-center gap-3 select-none">
      {/* Queue silhouette mark matching the dark-blue sidebar header */}
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
          dark ? 'bg-white/15 ring-1 ring-white/20' : 'bg-[#0b2c71] text-white'
        }`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          className="h-7 w-7 text-white"
          aria-hidden="true"
        >
          {/* Left person */}
          <circle cx="9.5" cy="11.5" r="3" fill="currentColor" opacity="0.85" />
          <path
            d="M4.5 24c0-3.1 2.2-5.5 5-5.5s5 2.4 5 5.5v3h-10v-3Z"
            fill="currentColor"
            opacity="0.85"
          />
          {/* Right person */}
          <circle cx="26.5" cy="11.5" r="3" fill="currentColor" opacity="0.85" />
          <path
            d="M21.5 24c0-3.1 2.2-5.5 5-5.5s5 2.4 5 5.5v3h-10v-3Z"
            fill="currentColor"
            opacity="0.85"
          />
          {/* Center lead person */}
          <circle cx="18" cy="9.5" r="3.6" fill="currentColor" />
          <path
            d="M12.2 22.8c0-3.6 2.6-6.3 5.8-6.3s5.8 2.7 5.8 6.3v4.2H12.2v-4.2Z"
            fill="currentColor"
          />
          {/* Queue flow dot accent */}
          <circle cx="18" cy="29.5" r="1.4" fill="#60A5FA" />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0 leading-tight">
          <div
            className={`text-lg font-extrabold tracking-tight ${
              dark ? 'text-white' : 'text-slate-900'
            }`}
          >
            QueueLess
          </div>
          <div
            className={`text-[11px] font-medium leading-tight ${
              dark ? 'text-blue-200/85' : 'text-slate-500'
            }`}
          >
            Smart Queue Management System
          </div>
        </div>
      )}
    </div>
  );
}
