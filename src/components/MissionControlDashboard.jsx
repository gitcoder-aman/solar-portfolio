import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Circle,
  Compass,
  Crosshair,
  ExternalLink,
  Navigation,
  Orbit,
  Radar,
  Rocket,
  X,
} from 'lucide-react';
import { PLANETS } from '../data/planets';
import { SECTION_META, SPACE_STATION_CONFIG, SUN_PORTFOLIO_TARGET } from '../data/portfolioData';
import TypewriterText from './fullscreen/TypewriterText';

const MILESTONES = [
  { id: 'init', label: 'Solar System Initialized', note: 'Interactive 3D environment online' },
  { id: 'earth', label: 'Earth Exploration', note: 'About Me & Education visited' },
  { id: 'mars', label: 'Mars Project Exploration', note: 'Projects showcase visited' },
  { id: 'jupiter', label: 'Skills Discovery', note: 'Technical Skills (Jupiter) visited' },
  { id: 'mercury', label: 'Achievement Discovery', note: 'Achievements (Mercury) visited' },
  { id: 'space-station', label: 'Contact Mission', note: 'Space Station comms visited' },
];

const ALL_TARGETS = [
  { ...SUN_PORTFOLIO_TARGET, kind: 'sun' },
  ...PLANETS.map((p) => ({ ...p, kind: 'planet' })),
  { ...SPACE_STATION_CONFIG, kind: 'station' },
];

export default function MissionControlDashboard({
  open,
  onClose,
  selectedPlanet = null,
  viewMode = 'solar',
  isCompact = false,
  visitedMilestones = {},
  onFocus3D,
  onOpenPage,
  onFollowSpacecraft,
  onReturnOverview,
}) {
  const modeLabel =
    viewMode === 'orbit'
      ? selectedPlanet?.id === 'spacecraft'
        ? '3D Spacecraft Chase'
        : '3D Planet Orbit'
      : viewMode === 'page'
      ? 'Portfolio Detail View'
      : 'Solar System Overview';

  const completedCount = MILESTONES.filter(
    (m) => m.id === 'init' || Boolean(visitedMilestones[m.id])
  ).length;

  const canExploreSelected =
    selectedPlanet && selectedPlanet.id !== 'spacecraft';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="mission-dashboard-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          role="dialog"
          aria-modal="true"
          aria-label="Interactive Space Mission Control Dashboard"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md sm:p-5"
        >
          <motion.div
            key="mission-dashboard-panel"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="portfolio-scroll relative max-h-[90dvh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-cyan-400/25 bg-[#040915]/95 shadow-[0_24px_80px_rgba(0,0,0,0.88),0_0_50px_rgba(34,211,238,0.08)]"
          >
            {/* Scanning top accent bar */}
            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-cyan-400 to-amber-400/80" />

            {/* Dashboard Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.9)]" />
                  <span className="text-[10px] font-semibold tracking-[0.26em] text-cyan-300 uppercase">
                    Interactive Space Mission Control
                  </span>
                  <span className="rounded-full border border-white/[0.12] bg-white/[0.05] px-2 py-0.5 text-[10px] text-slate-400">
                    {completedCount}/{MILESTONES.length} milestones
                  </span>
                </div>
                <h2 className="font-display mt-1.5 text-lg font-bold tracking-tight text-white sm:text-2xl">
                  <TypewriterText
                    key="mc-dashboard-title"
                    text="COMMAND CONSOLE"
                    delayMs={80}
                    charMs={28}
                    accentColor="#22d3ee"
                  />
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Mission Control Dashboard"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-slate-300 transition-colors hover:border-cyan-300/50 hover:bg-white/[0.12] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-12">
              {/* Left Column: Live State Status + Radar + Spaceship Controls */}
              <div className="space-y-4 lg:col-span-5">
                {/* Real-state Solar System Status Card */}
                <div className="rounded-2xl border border-white/[0.12] bg-white/[0.03] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-amber-300 uppercase">
                      <Radar className="h-3.5 w-3.5" />
                      <span>System Status</span>
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase">Live App State</span>
                  </div>

                  {/* Subtle animated radar sweep */}
                  <div className="mb-3.5 flex items-center gap-4 rounded-xl border border-cyan-400/15 bg-slate-950/70 p-3">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-cyan-400/30 bg-cyan-950/30">
                      <span className="absolute inset-2 rounded-full border border-cyan-400/20" />
                      <span className="absolute inset-5 rounded-full border border-cyan-400/25" />
                      <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24]" />
                      <span
                        className="absolute inset-0 animate-spin rounded-full [animation-duration:4s]"
                        style={{
                          background:
                            'conic-gradient(from 0deg, rgba(34,211,238,0.38) 0deg, rgba(34,211,238,0) 75deg)',
                        }}
                      />
                    </div>
                    <div className="min-w-0 text-xs">
                      <p className="font-semibold text-white">
                        {selectedPlanet ? selectedPlanet.name : 'Solar System Overview'}
                      </p>
                      <p className="mt-0.5 text-[11px] text-cyan-200/85">{modeLabel}</p>
                      <p className="mt-1 text-[10px] text-slate-400">
                        8 planets &middot; 10 moons &middot; Sun &amp; Station
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl border border-white/10 bg-slate-950/60 p-2.5">
                      <dt className="text-[10px] tracking-wider text-slate-400 uppercase">Planets</dt>
                      <dd className="mt-0.5 font-semibold text-white">8 Available</dd>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-950/60 p-2.5">
                      <dt className="text-[10px] tracking-wider text-slate-400 uppercase">Spacecraft</dt>
                      <dd className="mt-0.5 font-semibold text-sky-300">
                        {selectedPlanet?.id === 'spacecraft' && viewMode === 'orbit'
                          ? 'Camera Locked'
                          : 'Cruising Orbit'}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-950/60 p-2.5">
                      <dt className="text-[10px] tracking-wider text-slate-400 uppercase">Astronaut</dt>
                      <dd className="mt-0.5 font-semibold text-emerald-300">
                        {isCompact ? 'Mobile Pill' : '3D Ready'}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-950/60 p-2.5">
                      <dt className="text-[10px] tracking-wider text-slate-400 uppercase">Mode</dt>
                      <dd className="mt-0.5 truncate font-semibold text-amber-200">
                        {viewMode === 'page' ? 'Detail Page' : viewMode === 'orbit' ? '3D Orbit' : 'Overview'}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Spaceship & Camera Controls */}
                <div className="rounded-2xl border border-white/[0.12] bg-white/[0.03] p-4">
                  <p className="mb-3 flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-cyan-300 uppercase">
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Spaceship &amp; Camera Controls</span>
                  </p>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose?.();
                        onFollowSpacecraft?.();
                      }}
                      className="flex min-h-[40px] w-full items-center justify-between rounded-xl border border-sky-400/35 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-100 transition-colors hover:border-sky-300/70 hover:bg-sky-500/25 hover:text-white"
                    >
                      <span className="flex items-center gap-2">
                        <Rocket className="h-3.5 w-3.5 text-sky-300" />
                        <span>Follow Spaceship</span>
                      </span>
                      <span className="text-[10px] tracking-wider text-sky-300/85 uppercase">3D Chase</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onClose?.();
                        onReturnOverview?.();
                      }}
                      className="flex min-h-[40px] w-full items-center justify-between rounded-xl border border-amber-300/35 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-100 transition-colors hover:border-amber-300/70 hover:bg-amber-500/25 hover:text-white"
                    >
                      <span className="flex items-center gap-2">
                        <Orbit className="h-3.5 w-3.5 text-amber-300" />
                        <span>Return to Overview</span>
                      </span>
                      <span className="text-[10px] tracking-wider text-amber-300/85 uppercase">Solar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const target = canExploreSelected
                          ? selectedPlanet
                          : PLANETS.find((p) => p.id === 'earth');
                        onClose?.();
                        if (target) onOpenPage?.(target.id);
                      }}
                      className="flex min-h-[40px] w-full items-center justify-between rounded-xl border border-white/[0.12] bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-white/30 hover:bg-white/[0.12] hover:text-white"
                    >
                      <span className="flex items-center gap-2">
                        <Compass className="h-3.5 w-3.5 text-cyan-300" />
                        <span>
                          {canExploreSelected
                            ? `Explore ${selectedPlanet.name}`
                            : 'Explore Selected Planet (Earth)'}
                        </span>
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                    </button>
                  </div>
                </div>

                {/* Portfolio Exploration Mission Log */}
                <div className="rounded-2xl border border-white/[0.12] bg-white/[0.03] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[10px] font-semibold tracking-[0.2em] text-amber-300 uppercase">
                      Exploration Log
                    </span>
                    <span className="text-[10px] text-slate-500">Portfolio Milestones</span>
                  </div>
                  <ol className="space-y-2">
                    {MILESTONES.map((m) => {
                      const done = m.id === 'init' || Boolean(visitedMilestones[m.id]);
                      return (
                        <li
                          key={m.id}
                          className={`flex items-start gap-2.5 rounded-xl border px-3 py-2 text-xs transition-colors ${
                            done
                              ? 'border-emerald-400/25 bg-emerald-500/[0.08] text-white'
                              : 'border-white/10 bg-slate-950/50 text-slate-400'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          ) : (
                            <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-600" />
                          )}
                          <div className="min-w-0">
                            <p className="font-medium leading-tight">{m.label}</p>
                            <p className="mt-0.5 text-[10px] text-slate-400">{m.note}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>

              {/* Right Column: Planet Navigation Menu */}
              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-white/[0.12] bg-white/[0.03] p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold tracking-[0.2em] text-cyan-300 uppercase">
                      Planet Navigation Menu
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Focus camera in 3D or open portfolio page
                    </span>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    {ALL_TARGETS.map((body) => {
                      const meta = SECTION_META[body.id];
                      const active = selectedPlanet?.id === body.id;
                      const accent = meta?.accent || body.orbitColor || '#fbbf24';
                      return (
                        <div
                          key={body.id}
                          className={`flex flex-col justify-between gap-2.5 rounded-2xl border p-3.5 transition-colors ${
                            active
                              ? 'border-amber-300/50 bg-amber-500/[0.08]'
                              : 'border-white/10 bg-slate-950/65 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span
                                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                                  style={{ backgroundColor: accent, boxShadow: `0 0 8px ${accent}` }}
                                />
                                <p className="truncate text-sm font-semibold text-white">
                                  {body.name}
                                </p>
                              </div>
                              <p className="mt-1 truncate text-[11px] text-slate-400">
                                {meta?.section || body.tagline}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onClose?.();
                                onFocus3D?.(body);
                              }}
                              className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:border-cyan-300/50 hover:bg-cyan-500/15 hover:text-white"
                            >
                              <Crosshair className="h-3 w-3 text-cyan-300" />
                              <span>Focus 3D</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onClose?.();
                                onOpenPage?.(body.id);
                              }}
                              className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-300/30 bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-100 transition-colors hover:border-amber-300/65 hover:bg-amber-500/25 hover:text-white"
                            >
                              <ExternalLink className="h-3 w-3 text-amber-300" />
                              <span>Open Page</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
