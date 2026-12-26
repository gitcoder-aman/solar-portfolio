import { useState } from 'react';
import { HOME_DATA, PORTFOLIO_NAV_ORDER, SECTION_META } from '../data/portfolioData';
import HomePanel from './portfolio/HomePanel';
import AboutEducationPanel from './portfolio/AboutEducationPanel';
import ProjectsPanel from './portfolio/ProjectsPanel';
import SkillsPanel from './portfolio/SkillsPanel';
import CareerJourneyPanel from './portfolio/CareerJourneyPanel';
import AchievementsPanel from './portfolio/AchievementsPanel';
import CertificationsPanel from './portfolio/CertificationsPanel';
import ContactPanel from './portfolio/ContactPanel';

function renderFallbackSection(sectionId, onNavigate) {
  switch (sectionId) {
    case 'sun':
      return <HomePanel onNavigateSection={onNavigate} />;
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
      return <HomePanel onNavigateSection={onNavigate} />;
  }
}

/**
 * Full portfolio fallback displayed gracefully if WebGL is unsupported or context is lost.
 */
export default function WebGLFallback({ reason }) {
  const [activeId, setActiveId] = useState('sun');
  const activeMeta = SECTION_META[activeId] || SECTION_META.sun;

  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden bg-[#02040a] text-white">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="mb-6 flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-950/90 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-medium tracking-[0.24em] text-amber-300 uppercase">
              {HOME_DATA.role}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
              {HOME_DATA.name} &mdash; My Developer Universe
            </h1>
            {reason && (
              <p className="mt-1.5 text-xs text-slate-400">
                3D WebGL view unavailable ({reason}). Showing full interactive portfolio mode.
              </p>
            )}
          </div>
        </header>

        <nav
          aria-label="Portfolio sections"
          className="mb-5 flex flex-wrap gap-2"
        >
          {PORTFOLIO_NAV_ORDER.map((id) => {
            const meta = SECTION_META[id];
            const isActive = activeId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveId(id)}
                className={`min-h-[38px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-amber-300/60 bg-amber-500/20 text-white'
                    : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {meta.section}
              </button>
            );
          })}
        </nav>

        <section
          aria-label={activeMeta.section}
          className="rounded-2xl border border-white/15 bg-slate-950/90 p-5 shadow-2xl"
        >
          <h2 className="mb-4 text-xl font-semibold text-white">
            {activeMeta.section}
          </h2>
          {renderFallbackSection(activeId, setActiveId)}
        </section>
      </div>
    </div>
  );
}
