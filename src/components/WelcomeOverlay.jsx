import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import TypewriterText from './fullscreen/TypewriterText';
import { useReducedMotion } from '../hooks/useReducedMotion';

export default function WelcomeOverlay({ visible, onStartExploring }) {
  const reducedMotion = useReducedMotion();
  const [headingDone, setHeadingDone] = useState(() => reducedMotion);
  const [subtitleDone, setSubtitleDone] = useState(() => reducedMotion);

  useEffect(() => {
    if (!visible) return;
    if (reducedMotion) {
      setHeadingDone(true);
      setSubtitleDone(true);
    } else {
      setHeadingDone(false);
      setSubtitleDone(false);
    }
  }, [visible, reducedMotion]);

  const handleHeadingComplete = useCallback(() => {
    setHeadingDone(true);
  }, []);

  const handleSubtitleComplete = useCallback(() => {
    setSubtitleDone(true);
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        onStartExploring?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, onStartExploring]);

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-0 z-20 flex items-center justify-center px-5 py-10 transition-all duration-700 ease-out sm:px-8 ${
        visible
          ? 'pointer-events-auto scale-100 opacity-100'
          : 'pointer-events-none scale-[0.98] opacity-0'
      }`}
    >
      {/* Subtle deep-space scrim ensuring legibility while showcasing the live galaxy */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(2,4,10,0.6)_0%,rgba(2,4,10,0.28)_55%,rgba(2,4,10,0.72)_100%)]" />

      {/* Always-accessible Skip Intro button */}
      {visible && (
        <button
          type="button"
          onClick={onStartExploring}
          aria-label="Skip Intro"
          className="fixed bottom-6 right-5 z-30 inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/65 px-4 py-1.5 text-[11px] font-medium tracking-[0.18em] text-slate-200 uppercase backdrop-blur-md transition-all hover:border-amber-300/60 hover:bg-slate-900/85 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:bottom-8 sm:right-8"
        >
          <span>Skip Intro</span>
          <svg
            className="h-3.5 w-3.5 text-amber-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m6 17 5-5-5-5" />
            <path d="m13 17 5-5-5-5" />
          </svg>
        </button>
      )}

      <div className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-slate-950/60 px-4 py-1.5 backdrop-blur-md">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
          <span className="text-[10px] font-semibold tracking-[0.26em] text-amber-200/95 uppercase sm:text-xs">
            Interactive 3D Portfolio &middot; Mission Control
          </span>
        </div>

        <h2
          aria-label="WELCOME TO MY DEVELOPER UNIVERSE"
          className="font-display bg-gradient-to-b from-white via-slate-100 to-slate-300 bg-clip-text text-3xl font-bold tracking-tight text-transparent drop-shadow-[0_4px_26px_rgba(0,0,0,0.85)] sm:text-5xl md:text-6xl"
        >
          {visible ? (
            <TypewriterText
              key="welcome-heading"
              text="WELCOME TO MY DEVELOPER UNIVERSE"
              delayMs={260}
              speedMs={34}
              accentColor="#fbbf24"
              onComplete={handleHeadingComplete}
            />
          ) : (
            'WELCOME TO MY DEVELOPER UNIVERSE'
          )}
        </h2>

        <p
          aria-label="I'm Aman Kumar — Java Backend Developer."
          className="mt-4 min-h-[1.75rem] max-w-xl text-sm font-medium tracking-wide text-amber-100/95 drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)] sm:mt-5 sm:text-lg md:text-xl"
        >
          {visible && headingDone ? (
            <TypewriterText
              key="welcome-subtitle"
              text="I'm Aman Kumar — Java Backend Developer."
              delayMs={90}
              speedMs={26}
              accentColor="#38bdf8"
              onComplete={handleSubtitleComplete}
            />
          ) : null}
        </p>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
          animate={
            subtitleDone
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 14, scale: 0.96 }
          }
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className={subtitleDone ? 'pointer-events-auto' : 'pointer-events-none'}
        >
          <button
            type="button"
            onClick={onStartExploring}
            disabled={!visible}
            className="group relative mt-8 inline-flex min-h-[50px] items-center justify-center gap-3 overflow-hidden rounded-full border border-amber-300/55 bg-gradient-to-r from-amber-500/25 via-orange-500/25 to-amber-500/25 px-8 py-3.5 text-xs font-semibold tracking-[0.22em] text-white uppercase shadow-[0_0_36px_rgba(245,158,11,0.34)] backdrop-blur-md transition-all duration-300 hover:scale-[1.03] hover:border-amber-300/90 hover:bg-amber-500/35 hover:shadow-[0_0_46px_rgba(245,158,11,0.52)] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:mt-10 sm:px-10 sm:text-sm"
          >
            <span>EXPLORE MY UNIVERSE</span>
            <svg
              className="h-4 w-4 text-amber-300 transition-transform duration-300 group-hover:translate-x-1"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        </motion.div>
      </div>
    </div>
  );
}
