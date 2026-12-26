import { motion } from 'framer-motion';
import { ArrowRight, Compass } from 'lucide-react';
import PageShell from '../components/fullscreen/PageShell';
import { PORTFOLIO_NAV_ORDER, SECTION_META } from '../data/portfolioData';
import { assetUrl } from '../utils/assetUrl';

export default function WorldOverviewPage({
  planet,
  onBackToSolarSystem,
  onSelectSection,
  onOpenCredits,
}) {
  const accent = planet?.atmosphereColor || '#67e8f9';
  const secondary = planet?.id === 'venus' ? '#d97706' : '#0ea5e9';
  const textureUrl = planet?.textures?.map || null;

  return (
    <PageShell
      planetId={planet?.id}
      accent={accent}
      secondaryAccent={secondary}
      textureUrl={textureUrl}
      eyebrow={`Solar System · ${planet?.tagline || 'World'}`}
      title={(planet?.name || 'Planet').toUpperCase()}
      subtitle={planet?.description}
      onBackToSolarSystem={onBackToSolarSystem}
      onGoHome={() => onSelectSection('sun')}
      onSelectSection={onSelectSection}
      onOpenCredits={onOpenCredits}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center rounded-3xl border border-white/[0.12] bg-slate-950/75 p-8 text-center backdrop-blur-xl lg:col-span-5"
        >
          <div className="relative h-48 w-48 sm:h-56 sm:w-56">
            <div
              className="absolute inset-0 rounded-full opacity-25 blur-3xl"
              style={{ backgroundColor: accent }}
            />
            {textureUrl && (
              <motion.div
                animate={{ rotate: planet?.id === 'venus' ? -360 : 360 }}
                transition={{ duration: 100, repeat: Infinity, ease: 'linear' }}
                className="relative h-full w-full rounded-full bg-cover bg-center"
                style={{
                  backgroundImage: `url(${assetUrl(textureUrl)})`,
                  boxShadow: `inset -32px -20px 60px rgba(2,6,23,0.9), 0 0 42px ${accent}44`,
                }}
              />
            )}
          </div>
          <p className="mt-5 text-xs text-slate-400">
            Representative atmospheric map (scaled for visual exploration).
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-white/[0.12] bg-slate-950/75 p-6 backdrop-blur-xl sm:p-8 lg:col-span-7"
        >
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <Compass className="h-5 w-5" style={{ color: accent }} />
            <span>Explore Portfolio Destinations</span>
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Jump directly to any portfolio section across the solar system.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {PORTFOLIO_NAV_ORDER.map((id) => {
              const meta = SECTION_META[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectSection(id)}
                  className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left transition-all hover:border-white/25 hover:bg-white/[0.09]"
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: meta.accent,
                        boxShadow: `0 0 10px ${meta.accent}`,
                      }}
                    />
                    <span className="text-sm font-medium text-white">
                      {meta.section}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </PageShell>
  );
}
