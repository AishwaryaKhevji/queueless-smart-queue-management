import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Volume2,
  VolumeX,
  BellRing,
  Maximize2,
  Minimize2,
  ArrowLeft,
  Hospital,
  Landmark,
} from 'lucide-react';
import { DIVISIONS } from '../data/divisions';
import {
  getWaitingTokensForDivision,
  formatClock,
  formatDate,
  playGentleBeep,
} from '../utils/queueUtils';

export default function DisplayPage({ division, store }) {
  const cfg = DIVISIONS[division];
  const divState = store[division];
  const tokensMap = divState?.tokens || {};
  const meta = divState?.meta || {};
  const isHospital = division === 'hospital';

  const [now, setNow] = useState(() => new Date());
  const [soundOn, setSoundOn] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [flashKey, setFlashKey] = useState(0);
  const lastEventTsRef = useRef(meta?.lastCallEvent?.timestamp || null);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Automatically beep gently and pulse when staff calls a new token
  useEffect(() => {
    const ts = meta?.lastCallEvent?.timestamp;
    if (!ts) return;
    if (lastEventTsRef.current !== null && ts !== lastEventTsRef.current) {
      setFlashKey((k) => k + 1);
      if (soundOn) {
        playGentleBeep(meta.lastCallEvent.type || 'call');
      }
    }
    lastEventTsRef.current = ts;
  }, [meta?.lastCallEvent?.timestamp, meta?.lastCallEvent?.type, soundOn]);

  const lastCall = meta?.lastCallEvent || null;

  // Exactly the next three waiting tokens
  const nextThree = useMemo(
    () => getWaitingTokensForDivision(tokensMap).slice(0, 3),
    [tokensMap]
  );

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
  };

  const handleTestBeep = () => {
    setSoundOn(true);
    setFlashKey((k) => k + 1);
    playGentleBeep('call');
  };

  return (
    <div
      className="min-h-screen flex flex-col text-white select-none"
      style={{
        background: isHospital
          ? 'linear-gradient(160deg, #0b2c71 0%, #07386b 55%, #052042 100%)'
          : 'linear-gradient(160deg, #0b2c71 0%, #0b4a3e 55%, #062822 100%)',
      }}
    >
      {/* Clean Display Top Bar */}
      <header className="px-6 sm:px-10 py-5 border-b border-white/15 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-md ${
              isHospital ? 'bg-sky-500' : 'bg-emerald-500'
            }`}
          >
            {isHospital ? (
              <Hospital className="h-7 w-7" />
            ) : (
              <Landmark className="h-7 w-7" />
            )}
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-blue-200">
              QUEUELESS • {cfg.queueTitle}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              {cfg.orgName}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right mr-1 leading-tight">
            <div className="text-xl sm:text-2xl font-extrabold tabular-nums">
              {formatClock(now)}
            </div>
            <div className="text-xs font-semibold text-blue-200">
              {formatDate(now)}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold border ${
              soundOn
                ? 'bg-emerald-500/20 border-emerald-300/40 text-emerald-100'
                : 'bg-white/10 border-white/20 text-blue-100'
            }`}
          >
            {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            {soundOn ? 'Beep On' : 'Muted'}
          </button>

          <button
            type="button"
            onClick={handleTestBeep}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 px-3 py-2 text-xs font-bold text-white"
          >
            <BellRing className="h-3.5 w-3.5" />
            Test Beep
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 p-2 text-white"
            aria-label="Toggle fullscreen"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>

          <Link
            to="/display"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3 py-2 text-xs font-bold text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Exit
          </Link>
        </div>
      </header>

      {/* Main NOW SERVING Display */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-10 text-center">
        <div
          key={flashKey}
          className={`w-full max-w-3xl rounded-[2.5rem] bg-white/10 backdrop-blur-xs border-2 border-white/20 p-10 sm:p-14 shadow-2xl ${
            flashKey > 0 ? 'animate-call-flash' : ''
          }`}
        >
          <div
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm sm:text-base font-extrabold uppercase tracking-widest ${
              isHospital
                ? 'bg-sky-400/25 text-sky-100 border border-sky-300/40'
                : 'bg-emerald-400/25 text-emerald-100 border border-emerald-300/40'
            }`}
          >
            <BellRing className="h-5 w-5" />
            NOW SERVING
          </div>

          {lastCall ? (
            <>
              <div className="mt-6 text-7xl sm:text-9xl font-black tracking-tight tabular-nums leading-none drop-shadow-lg">
                {lastCall.tokenNumber}
              </div>
              <div className="mt-4 text-xl sm:text-2xl font-semibold text-blue-100">
                {lastCall.serviceName}
              </div>
              <div className="mt-8 inline-flex items-center gap-3 rounded-2xl bg-white px-8 py-4 text-[#0b2c71] shadow-xl">
                <span className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Counter
                </span>
                <span className="text-2xl sm:text-3xl font-black">
                  {lastCall.counterName}
                </span>
              </div>
            </>
          ) : (
            <div className="py-12">
              <div className="text-5xl font-black text-white/40">—</div>
              <p className="mt-3 text-xl font-semibold text-blue-100/80">
                Waiting for the next token to be called
              </p>
            </div>
          )}
        </div>

        {/* Next Three Tokens */}
        <section className="mt-10 w-full max-w-3xl">
          <div className="text-sm font-extrabold uppercase tracking-widest text-blue-200 mb-4">
            Next Three Tokens
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[0, 1, 2].map((idx) => {
              const t = nextThree[idx];
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-white/10 border border-white/15 px-6 py-5"
                >
                  {t ? (
                    <>
                      <div className="text-4xl font-black tabular-nums tracking-tight">
                        {t.number}
                      </div>
                      <div className="mt-1 text-sm font-medium text-blue-100 truncate">
                        {t.service}
                      </div>
                    </>
                  ) : (
                    <div className="py-2 text-2xl font-bold text-white/30">—</div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
