import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SECTION_META } from '../../data/portfolioData';
import { getApproachProfile } from '../../data/approachProfiles';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const STREAK_ANGLES = Array.from({ length: 14 }, (_, i) => i * (360 / 14) + (i % 2) * 7);

export default function WarpTransition({ active, target }) {
  const reducedMotion = useReducedMotion();
  const [stageIdx, setStageIdx] = useState(0);

  const meta = target ? SECTION_META[target.id] : null;
  const profile = target ? getApproachProfile(target.id) : null;
  const accent = profile?.accent || meta?.accent || '#fbbf24';

  useEffect(() => {
    if (!active || !target) {
      setStageIdx(0);
      return undefined;
    }
    setStageIdx(0);
    if (reducedMotion) return undefined;
    const t1 = window.setTimeout(() => setStageIdx(1), 320);
    const t2 = window.setTimeout(() => setStageIdx(2), 680);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [active, target, reducedMotion]);

  const isAtmospheric = profile?.mode === 'atmospheric-approach';
  const isDocking = profile?.mode === 'docking-approach';
  const isSurface = profile?.mode === 'surface-landing';

  return (
    <AnimatePresence>
      {active && target && (
        <motion.div
          key={`warp-${target.id}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.16 : 0.35, ease: 'easeInOut' }}
          className="pointer-events-none fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Planet-tinted radial atmospheric rush */}
          <motion.div
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{ opacity: [0, 0.78, 0.96], scale: [0.72, 1.08, 1.32] }}
            transition={{ duration: reducedMotion ? 0.2 : 1.05, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at center, ${profile?.veil || `${accent}33`} 0%, rgba(2,4,10,0.72) 45%, rgba(2,4,10,0.97) 85%)`,
            }}
          />

          {/* Gas & Ice Giants: soft translucent horizontal cloud-veil bands (atmospheric approach) */}
          {!reducedMotion && isAtmospheric && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {[22, 46, 70].map((topPct, i) => (
                <motion.div
                  key={topPct}
                  initial={{ x: i % 2 === 0 ? '-45%' : '45%', opacity: 0 }}
                  animate={{ x: '0%', opacity: [0, 0.34, 0] }}
                  transition={{ duration: 1.05, delay: i * 0.08, ease: 'easeOut' }}
                  className="absolute inset-x-0 h-24 blur-2xl"
                  style={{
                    top: `${topPct}%`,
                    background: `linear-gradient(90deg, transparent 0%, ${accent}55 50%, transparent 100%)`,
                  }}
                />
              ))}
            </div>
          )}

          {/* Solid Worlds: subtle radial speed streaks & descent reticle */}
          {!reducedMotion && isSurface && (
            <>
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                {STREAK_ANGLES.map((deg, idx) => (
                  <motion.span
                    key={deg}
                    initial={{ opacity: 0, scaleX: 0.2 }}
                    animate={{ opacity: [0, 0.48, 0], scaleX: [0.2, 1.25, 1.85] }}
                    transition={{
                      duration: 0.85,
                      delay: (idx % 3) * 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="absolute h-px w-[38vmax] origin-left"
                    style={{
                      transform: `rotate(${deg}deg) translateX(6vmax)`,
                      background: `linear-gradient(90deg, transparent 0%, ${accent}aa 55%, rgba(255,255,255,0.55) 100%)`,
                    }}
                  />
                ))}
              </div>
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: [0.6, 1.15, 1.4], opacity: [0, 0.65, 0] }}
                transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
                className="absolute h-44 w-44 rounded-full border border-dashed"
                style={{ borderColor: `${accent}88` }}
              />
            </>
          )}

          {/* Space Station: sleek cyan docking alignment frame */}
          {!reducedMotion && isDocking && (
            <motion.div
              initial={{ scale: 1.45, opacity: 0 }}
              animate={{ scale: 0.92, opacity: [0, 0.85, 0] }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              className="absolute h-48 w-48 rounded-2xl border"
              style={{ borderColor: `${accent}99`, boxShadow: `inset 0 0 32px ${accent}22` }}
            />
          )}

          {/* Expanding cinematic orbital approach rings */}
          {!reducedMotion && (
            <>
              <motion.div
                initial={{ scale: 0.22, opacity: 0.9 }}
                animate={{ scale: 3.1, opacity: 0 }}
                transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
                className="absolute h-56 w-56 rounded-full border"
                style={{ borderColor: `${accent}88` }}
              />
              <motion.div
                initial={{ scale: 0.38, opacity: 0.65 }}
                animate={{ scale: 2.3, opacity: 0 }}
                transition={{ duration: 0.92, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="absolute h-56 w-56 rounded-full border border-white/25"
              />
            </>
          )}

          {/* Mission Notification & Approach Caption */}
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-w-md flex-col items-center px-6 text-center"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/75 px-3.5 py-1 backdrop-blur-md">
              <span
                className="h-1.5 w-1.5 animate-pulse rounded-full"
                style={{ backgroundColor: accent, boxShadow: `0 0 8px ${accent}` }}
              />
              <span
                className="text-[10px] font-semibold tracking-[0.22em] uppercase"
                style={{ color: accent }}
              >
                {profile?.badge || `Approaching ${target.name}`}
              </span>
            </div>

            <p className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {target.name}
            </p>
            <p className="mt-1.5 text-xs font-medium tracking-wider text-slate-300 uppercase sm:text-sm">
              {meta?.section || profile?.note}
            </p>

            {/* Staggered mission stage readout */}
            <div className="mt-5 flex w-56 flex-col items-center gap-2">
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: '10%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: reducedMotion ? 0.18 : 1.0, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: accent }}
                />
              </div>
              <span className="text-[10px] tracking-[0.18em] text-slate-400 uppercase">
                {profile?.stages?.[stageIdx] || 'Approaching destination'}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
