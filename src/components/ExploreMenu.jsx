import { useEffect, useRef, useState } from 'react';
import { PORTFOLIO_NAV_ORDER, SECTION_META } from '../data/portfolioData';
import { PLANETS } from '../data/planets';
import { SPACE_STATION_CONFIG, SUN_PORTFOLIO_TARGET } from '../data/portfolioData';

function getDisplayName(id) {
  if (id === 'sun') return SUN_PORTFOLIO_TARGET.name;
  if (id === 'space-station') return SPACE_STATION_CONFIG.name;
  return PLANETS.find((p) => p.id === id)?.name || id;
}

export default function ExploreMenu({
  visible,
  selectedId,
  onSelectSection,
  onOpenCredits,
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('pointerdown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  if (!visible) return null;

  return (
    <div ref={menuRef} className="pointer-events-auto relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/65 px-3 py-1.5 text-xs font-medium tracking-wider text-slate-100 uppercase shadow-[0_8px_28px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all hover:border-amber-300/45 hover:bg-slate-900/80 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:min-h-[40px] sm:gap-2 sm:px-4 sm:text-[13px]"
      >
        <svg className="h-4 w-4 text-amber-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
        <span>Explore</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2.5 w-[min(19.5rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-white/15 bg-slate-950/95 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.78)] backdrop-blur-xl"
        >
          <div className="space-y-0.5">
            {PORTFOLIO_NAV_ORDER.map((id) => {
              const meta = SECTION_META[id];
              const active = selectedId === id;
              return (
                <button
                  key={id}
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    onSelectSection(id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                    active
                      ? 'bg-white/[0.14] text-white'
                      : 'text-slate-100 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: meta.accent,
                        boxShadow: `0 0 9px ${meta.accent}bb`,
                      }}
                    />
                    <span className="text-sm font-medium sm:text-[15px]">{meta.section}</span>
                  </span>
                  <span className="text-xs font-medium tracking-wide text-slate-300 uppercase">
                    {getDisplayName(id)}
                  </span>
                </button>
              );
            })}
          </div>

          {onOpenCredits && (
            <div className="mt-2 border-t border-white/10 pt-2">
              <div className="mb-1.5 flex gap-1.5 px-1">
                {['venus', 'uranus'].map((id) => {
                  const meta = SECTION_META[id];
                  const active = selectedId === id;
                  return (
                    <button
                      key={id}
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        onSelectSection(id);
                        setOpen(false);
                      }}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium tracking-wider uppercase transition-colors ${
                        active
                          ? 'bg-white/[0.14] text-white'
                          : 'text-slate-200 hover:bg-white/[0.08] hover:text-white'
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: meta.accent }}
                      />
                      <span>{getDisplayName(id)}</span>
                    </button>
                  );
                })}
              </div>
              <button
                role="menuitem"
                type="button"
                onClick={() => {
                  onSelectSection('astronaut');
                  setOpen(false);
                }}
                className={`mb-1 flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  selectedId === 'astronaut'
                    ? 'bg-amber-500/25 text-amber-100'
                    : 'text-amber-200 hover:bg-amber-500/15 hover:text-amber-100'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                  <span>Follow Astronaut</span>
                </span>
                <span className="text-xs tracking-wide text-amber-300/90 uppercase">
                  Journey
                </span>
              </button>
              <button
                role="menuitem"
                type="button"
                onClick={() => {
                  onSelectSection('spacecraft');
                  setOpen(false);
                }}
                className={`mb-1 flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  selectedId === 'spacecraft'
                    ? 'bg-sky-500/25 text-sky-100'
                    : 'text-sky-200 hover:bg-sky-500/15 hover:text-sky-100'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.85)]" />
                  <span>Follow Spacecraft</span>
                </span>
                <span className="text-xs tracking-wide text-sky-300/90 uppercase">
                  3D Chase
                </span>
              </button>
              <button
                role="menuitem"
                type="button"
                onClick={() => {
                  onOpenCredits();
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.08] hover:text-amber-200"
              >
                <span>Credits &amp; Sources</span>
                <span className="text-xs tracking-wide text-slate-400 uppercase">
                  CC BY 4.0
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
