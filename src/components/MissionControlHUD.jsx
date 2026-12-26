import { useState } from 'react';
import {
  Briefcase,
  Code2,
  Compass,
  FileText,
  Globe,
  Mail,
  Orbit,
  Phone,
  Radar,
  Rocket,
  Sparkles,
  User,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './BrandIcons';
import { PORTFOLIO_LINKS } from '../data/portfolioData';

const NAV_ITEMS = [
  { id: 'overview', label: 'Solar System Overview', short: 'Overview', icon: Orbit, accent: '#fbbf24' },
  { id: 'planet-explorer', label: 'Planet Explorer', short: 'Explorer', icon: Compass, accent: '#38bdf8' },
  { id: 'mars', label: 'Projects', short: 'Projects', icon: Rocket, accent: '#fb923c' },
  { id: 'jupiter', label: 'Technical Skills', short: 'Skills', icon: Code2, accent: '#f59e0b' },
  { id: 'earth', label: 'About Me', short: 'About Me', icon: User, accent: '#60a5fa' },
  { id: 'space-station', label: 'Contact', short: 'Contact', icon: Mail, accent: '#22d3ee' },
];

export default function MissionControlHUD({
  visible,
  activeId = 'overview',
  showLabels = false,
  onSelectOverview,
  onSelectPlanetExplorer,
  onNavigateSection,
  onOpenFeaturedMission,
  onOpenDashboard,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!visible) return null;

  const handleAction = (id) => {
    setMobileOpen(false);
    if (id === 'overview') {
      onSelectOverview?.();
    } else if (id === 'planet-explorer') {
      onSelectPlanetExplorer?.();
    } else {
      onNavigateSection?.(id);
    }
  };

  return (
    <nav
      aria-label="Mission Control Navigation"
      className="pointer-events-none fixed left-3 top-16 z-20 sm:left-5 sm:top-20 lg:left-6 lg:top-1/2 lg:-translate-y-1/2"
    >
      {/* Mobile / Tablet Compact Toggle Pill */}
      <div className="pointer-events-auto lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="inline-flex min-h-[36px] items-center gap-2 rounded-full border border-white/15 bg-slate-950/75 px-3 py-1.5 text-[11px] font-medium tracking-[0.14em] text-slate-100 uppercase shadow-[0_8px_28px_rgba(0,0,0,0.55)] backdrop-blur-xl transition-all hover:border-amber-300/45"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
          <span>Mission</span>
        </button>

        {mobileOpen && (
          <div className="mt-2 w-60 rounded-2xl border border-white/15 bg-slate-950/[0.92] p-2 shadow-[0_20px_50px_rgba(0,0,0,0.75)] backdrop-blur-xl">
            <div className="mb-1.5 flex items-center justify-between px-2.5 pt-1">
              <span className="text-[10px] font-semibold tracking-[0.22em] text-amber-300/90 uppercase">
                Mission Control
              </span>
              <Globe className="h-3.5 w-3.5 text-slate-400" />
            </div>
            <div className="space-y-0.5">
              {NAV_ITEMS.map(({ id, label, icon: Icon, accent }) => {
                const isActive =
                  activeId === id || (id === 'planet-explorer' && showLabels);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleAction(id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-white/[0.12] text-white'
                        : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-2 space-y-1.5 border-t border-white/10 pt-2">
              {onOpenDashboard && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenDashboard();
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-100 transition-colors hover:border-cyan-300/65 hover:bg-cyan-500/25"
                >
                  <span className="flex items-center gap-2">
                    <Radar className="h-3.5 w-3.5 text-cyan-300" />
                    <span>Command Console</span>
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenFeaturedMission?.();
                }}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-sky-400/35 bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-100 transition-colors hover:border-sky-300/65 hover:bg-sky-500/25"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-sky-300" />
                  <span>ConnectIn Mission</span>
                </span>
                <Briefcase className="h-3 w-3 text-sky-300/80" />
              </button>
            </div>
            <div className="mt-2 border-t border-white/10 pt-2">
              <p className="mb-1.5 px-1 text-[9px] font-semibold tracking-[0.2em] text-slate-400 uppercase">
                Quick Recruiter Links
              </p>
              <div className="grid grid-cols-3 gap-1">
                <a
                  href={PORTFOLIO_LINKS.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Download Resume"
                  className="flex flex-col items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] py-1.5 text-[10px] text-amber-200 hover:border-amber-300/50"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span className="mt-0.5">Resume</span>
                </a>
                <a
                  href={PORTFOLIO_LINKS.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="flex flex-col items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] py-1.5 text-[10px] text-slate-200 hover:border-white/30"
                >
                  <GithubIcon className="h-3.5 w-3.5" />
                  <span className="mt-0.5">GitHub</span>
                </a>
                <a
                  href={PORTFOLIO_LINKS.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="flex flex-col items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] py-1.5 text-[10px] text-sky-200 hover:border-sky-300/50"
                >
                  <LinkedinIcon className="h-3.5 w-3.5" />
                  <span className="mt-0.5">LinkedIn</span>
                </a>
              </div>
              <div className="mt-1 grid grid-cols-3 gap-1">
                <a
                  href={PORTFOLIO_LINKS.leetcodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LeetCode"
                  className="flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] py-1 text-[10px] text-amber-200/90 hover:border-amber-300/40"
                >
                  LeetCode
                </a>
                <a
                  href={`mailto:${PORTFOLIO_LINKS.email}`}
                  aria-label="Email Aman Kumar"
                  className="flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] py-1 text-[10px] text-cyan-200 hover:border-cyan-300/40"
                >
                  <Mail className="h-3 w-3" />
                </a>
                <a
                  href={`tel:${PORTFOLIO_LINKS.phone}`}
                  aria-label="Call Aman Kumar"
                  className="flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] py-1 text-[10px] text-emerald-200 hover:border-emerald-300/40"
                >
                  <Phone className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Desktop Sleek Side Mission Control Dock */}
      <div className="pointer-events-auto hidden w-52 flex-col gap-1 rounded-2xl border border-white/[0.12] bg-slate-950/65 p-2 shadow-[0_14px_45px_rgba(0,0,0,0.6)] backdrop-blur-xl lg:flex">
        <div className="flex items-center justify-between border-b border-white/10 px-2.5 pb-2 pt-1">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
            <span className="text-[10px] font-semibold tracking-[0.22em] text-amber-200/90 uppercase">
              Mission Control
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-0.5 py-0.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon, accent }) => {
            const isActive =
              activeId === id || (id === 'planet-explorer' && showLabels);
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleAction(id)}
                className={`group relative flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[11px] font-medium tracking-wide transition-all duration-200 ${
                  isActive
                    ? 'bg-white/[0.12] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]'
                    : 'text-slate-300/90 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute left-0 h-4 w-[2px] rounded-full"
                    style={{ backgroundColor: accent, boxShadow: `0 0 8px ${accent}` }}
                  />
                )}
                <Icon
                  className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:scale-110"
                  style={{ color: accent }}
                />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-1.5 border-t border-white/10 pt-1.5">
          {onOpenDashboard && (
            <button
              type="button"
              onClick={() => onOpenDashboard()}
              className="group flex w-full items-center justify-between gap-2 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3 py-2 text-left transition-all hover:border-cyan-300/65 hover:bg-cyan-500/20"
            >
              <span className="text-[11px] font-semibold tracking-wide text-cyan-100">
                Command Console
              </span>
              <Radar className="h-3.5 w-3.5 shrink-0 text-cyan-300 transition-transform duration-300 group-hover:rotate-45" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenFeaturedMission?.()}
            className="group flex w-full items-center justify-between gap-2 rounded-xl border border-sky-400/35 bg-gradient-to-r from-sky-500/20 to-indigo-500/15 px-3 py-2 text-left transition-all hover:border-sky-300/70 hover:from-sky-500/30 hover:to-indigo-500/25"
          >
            <div className="min-w-0">
              <p className="text-[9px] font-semibold tracking-[0.2em] text-sky-300 uppercase">
                Featured Mission
              </p>
              <p className="truncate text-xs font-semibold text-white">
                ConnectIn
              </p>
            </div>
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-sky-300 transition-transform duration-200 group-hover:rotate-12" />
          </button>
        </div>

        {/* One-Click Recruiter Access Links (accessible without 3D navigation) */}
        <div className="mt-0.5 border-t border-white/10 px-1 pt-2">
          <a
            href={PORTFOLIO_LINKS.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-1.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-300/35 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-amber-100 transition-colors hover:border-amber-300/70 hover:bg-amber-500/25 hover:text-white"
          >
            <FileText className="h-3.5 w-3.5 text-amber-300" />
            <span>Resume</span>
          </a>
          <div className="grid grid-cols-5 gap-1">
            <a
              href={PORTFOLIO_LINKS.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="GitHub"
              aria-label="GitHub profile"
              className="flex h-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-200 transition-colors hover:border-white/30 hover:text-white"
            >
              <GithubIcon className="h-3.5 w-3.5" />
            </a>
            <a
              href={PORTFOLIO_LINKS.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="LinkedIn"
              aria-label="LinkedIn profile"
              className="flex h-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-sky-300 transition-colors hover:border-sky-300/50 hover:text-sky-100"
            >
              <LinkedinIcon className="h-3.5 w-3.5" />
            </a>
            <a
              href={PORTFOLIO_LINKS.leetcodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="LeetCode"
              aria-label="LeetCode profile"
              className="flex h-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[10px] font-bold text-amber-300 transition-colors hover:border-amber-300/50 hover:text-amber-100"
            >
              LC
            </a>
            <a
              href={`mailto:${PORTFOLIO_LINKS.email}`}
              title={PORTFOLIO_LINKS.email}
              aria-label="Email Aman Kumar"
              className="flex h-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-cyan-300 transition-colors hover:border-cyan-300/50 hover:text-cyan-100"
            >
              <Mail className="h-3.5 w-3.5" />
            </a>
            <a
              href={`tel:${PORTFOLIO_LINKS.phone}`}
              title={PORTFOLIO_LINKS.phone}
              aria-label="Call Aman Kumar"
              className="flex h-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-emerald-300 transition-colors hover:border-emerald-300/50 hover:text-emerald-100"
            >
              <Phone className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}
