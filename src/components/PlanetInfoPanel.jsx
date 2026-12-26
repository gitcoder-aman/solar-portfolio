import { SECTION_META } from '../data/portfolioData';
import HomePanel from './portfolio/HomePanel';
import AboutEducationPanel from './portfolio/AboutEducationPanel';
import ProjectsPanel from './portfolio/ProjectsPanel';
import SkillsPanel from './portfolio/SkillsPanel';
import CareerJourneyPanel from './portfolio/CareerJourneyPanel';
import AchievementsPanel from './portfolio/AchievementsPanel';
import CertificationsPanel from './portfolio/CertificationsPanel';
import ContactPanel from './portfolio/ContactPanel';

function renderSectionContent(planet, onNavigateSection) {
  switch (planet.id) {
    case 'sun':
      return <HomePanel onNavigateSection={onNavigateSection} />;
    case 'earth':
      return <AboutEducationPanel />;
    case 'mars':
      return <ProjectsPanel />;
    case 'jupiter':
      return <SkillsPanel />;
    case 'saturn':
      return <CareerJourneyPanel />;
    case 'neptune':
      return <CertificationsPanel />;
    case 'mercury':
      return <AchievementsPanel />;
    case 'space-station':
      return <ContactPanel />;
    default:
      return (
        <div className="space-y-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-sm leading-relaxed text-slate-200/95">
              {planet.description}
            </p>
          </div>
          {onNavigateSection && (
            <div className="pt-1">
              <p className="mb-2 text-[10px] font-medium tracking-[0.2em] text-slate-400 uppercase">
                Portfolio Destinations
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'sun', label: 'Sun · Home' },
                  { id: 'earth', label: 'Earth · About' },
                  { id: 'mars', label: 'Mars · Projects' },
                  { id: 'jupiter', label: 'Jupiter · Skills' },
                  { id: 'saturn', label: 'Saturn · Journey' },
                  { id: 'neptune', label: 'Neptune · Certs' },
                  { id: 'mercury', label: 'Mercury · Achievements' },
                  { id: 'space-station', label: 'Station · Contact' },
                ].map((dest) => (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => onNavigateSection(dest.id)}
                    className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:border-amber-300/45 hover:bg-amber-500/15 hover:text-white"
                  >
                    {dest.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      );
  }
}

export default function PlanetInfoPanel({
  planet,
  visible,
  onClose,
  onBackToSolarSystem,
  onNavigateSection,
}) {
  const meta = planet ? SECTION_META[planet.id] : null;
  const accent = meta?.accent || '#fbbf24';
  const isRichSection =
    planet &&
    ['mars', 'jupiter', 'saturn', 'neptune', 'earth', 'sun'].includes(planet.id);

  return (
    <section
      aria-label={meta ? `${planet.name} – ${meta.section}` : 'Planet information'}
      aria-hidden={!visible || !planet}
      className={`fixed z-20 transition-all duration-500 ease-out inset-x-3 top-16 sm:inset-x-auto sm:right-5 sm:top-20 ${
        isRichSection
          ? 'sm:w-[24rem] md:w-[26rem] lg:w-[29rem] xl:w-[30rem]'
          : 'sm:w-[23rem] md:w-[25rem] lg:w-[26rem]'
      } ${
        visible && planet
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : '-translate-y-3 opacity-0 pointer-events-none sm:translate-y-0 sm:translate-x-6'
      }`}
    >
      {planet && (
        <div
          className="relative flex max-h-[calc(100dvh-16.5rem)] flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-950/90 shadow-[0_20px_60px_rgba(0,0,0,0.72)] backdrop-blur-xl sm:max-h-[calc(100dvh-13rem)] lg:max-h-[calc(100dvh-11.5rem)]"
          style={{
            boxShadow: `0 20px 60px rgba(0,0,0,0.72), 0 0 0 1px ${accent}28`,
          }}
        >
          {/* Subtle top accent highlight bar */}
          <div
            className="h-[2px] w-full shrink-0"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${accent} 50%, transparent 100%)`,
            }}
          />

          {/* Sticky Panel Header */}
          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5 sm:py-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: accent,
                    boxShadow: `0 0 8px ${accent}`,
                  }}
                />
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-[0.18em] uppercase ${
                    meta?.badgeClass || 'border-amber-300/35 bg-amber-500/15 text-amber-200'
                  }`}
                >
                  {meta?.section || planet.tagline}
                </span>
              </div>
              <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                {planet.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Planet Details"
              title="Close Planet Details"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-slate-300 transition-colors hover:border-white/25 hover:bg-white/[0.12] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>

          {/* Scrollable Section Body */}
          <div
            key={planet.id}
            className="portfolio-scroll animate-panel-in flex-1 overflow-y-auto px-4 py-3.5 sm:px-5 sm:py-4"
          >
            {renderSectionContent(planet, onNavigateSection)}
          </div>

          {/* Sticky Footer Actions */}
          <div className="flex shrink-0 items-center gap-2 border-t border-white/10 bg-slate-950/60 px-4 py-3 sm:px-5">
            <button
              type="button"
              onClick={onBackToSolarSystem}
              className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-2 rounded-xl border border-amber-300/35 bg-amber-500/15 px-3.5 py-2 text-xs font-medium tracking-wide text-amber-100 transition-all hover:border-amber-300/65 hover:bg-amber-500/25 hover:text-white active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m12 19-7-7 7-7" />
                <path d="M19 12H5" />
              </svg>
              <span>Back to Solar System</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-300 transition-all hover:border-white/25 hover:bg-white/[0.1] hover:text-white active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
