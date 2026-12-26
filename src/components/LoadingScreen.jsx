import { useEffect, useState } from 'react';
import { subscribeTextureProgress } from '../utils/textureLoader';

export default function LoadingScreen({ visible }) {
  const [percent, setPercent] = useState(12);

  useEffect(() => {
    const unsubscribe = subscribeTextureProgress(({ progress, total }) => {
      if (total === 0) return;
      setPercent((prev) => Math.max(prev, Math.round(15 + progress * 85)));
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!visible) {
      setPercent(100);
    }
  }, [visible]);

  const statusText =
    percent >= 96
      ? 'Solar System Ready'
      : percent >= 65
      ? 'Igniting Solar Plasma & Orbits...'
      : 'Loading Planetary Textures...';

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-0 z-30 flex flex-col items-center justify-center bg-[#02040a] px-6 transition-all duration-700 ease-out ${
        visible
          ? 'opacity-100 pointer-events-auto'
          : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Subtle deep-space radial aura */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.09)_0%,rgba(15,23,42,0.24)_38%,rgba(2,4,10,1)_75%)]" />

      {/* Orbital loader */}
      <div className="relative flex h-24 w-24 items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-slate-700/60" />
        <span className="absolute inset-0 animate-spin rounded-full border-t-2 border-amber-400/90 [animation-duration:2.6s]" />
        <span className="absolute inset-3 rounded-full border border-slate-700/40" />
        <span className="absolute inset-3 animate-spin rounded-full border-b-2 border-sky-400/75 [animation-direction:reverse] [animation-duration:1.8s]" />
        <span className="h-4 w-4 rounded-full bg-gradient-to-br from-amber-200 via-amber-400 to-orange-500 shadow-[0_0_24px_rgba(251,191,36,0.85)]" />
      </div>

      <p className="relative mt-8 text-center text-sm font-medium tracking-[0.22em] text-slate-200 uppercase sm:text-base">
        Entering My Developer Universe...
      </p>

      {/* Real asset-driven animated progress bar */}
      <div className="relative mt-4 flex w-56 flex-col items-center gap-2">
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-sky-400 transition-all duration-300 ease-out"
            style={{ width: `${Math.min(percent, 100)}%` }}
          />
        </div>
        <div className="flex w-full items-center justify-between text-[10px] tracking-[0.16em] text-slate-400 uppercase">
          <span>{statusText}</span>
          <span className="tabular-nums text-amber-300/90">{Math.min(percent, 100)}%</span>
        </div>
      </div>
    </div>
  );
}
