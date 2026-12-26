import { motion } from 'framer-motion';
import { Award, Code2, ExternalLink } from 'lucide-react';
import PageShell from '../components/fullscreen/PageShell';
import { ACHIEVEMENTS_DATA } from '../data/portfolioData';

export default function MercuryAchievementsPage({
  onBackToSolarSystem,
  onSelectSection,
  onOpenCredits,
}) {
  return (
    <PageShell
      planetId="mercury"
      accent="#c084fc"
      secondaryAccent="#94a3b8"
      textureUrl="/textures/2k_mercury.jpg"
      eyebrow="Mercury · Milestones"
      title="MY ACHIEVEMENTS"
      subtitle="Competitive national examination ranking and consistent problem-solving across Data Structures and Algorithms."
      onBackToSolarSystem={onBackToSolarSystem}
      onGoHome={() => onSelectSection('sun')}
      onSelectSection={onSelectSection}
      onOpenCredits={onOpenCredits}
    >
      <div className="grid gap-6 md:grid-cols-2">
        {ACHIEVEMENTS_DATA.map((item, idx) => {
          const Icon = idx === 0 ? Award : Code2;
          return (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 26, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, delay: idx * 0.12 }}
              whileHover={{ y: -5 }}
              className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/15 bg-slate-950/80 p-8 backdrop-blur-xl"
            >
              <div
                className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full opacity-25 blur-3xl"
                style={{ backgroundColor: item.accent }}
              />

              <div className="relative">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="rounded-full px-3 py-1 text-xs font-semibold tracking-[0.2em] uppercase"
                    style={{
                      backgroundColor: `${item.accent}22`,
                      color: item.accent,
                      border: `1px solid ${item.accent}55`,
                    }}
                  >
                    {item.category}
                  </span>
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-2xl border"
                    style={{
                      backgroundColor: `${item.accent}1f`,
                      borderColor: `${item.accent}44`,
                      color: item.accent,
                    }}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                </div>

                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.2 + idx * 0.1 }}
                  className="mt-8"
                >
                  <p
                    className="text-5xl font-bold tracking-tight sm:text-6xl"
                    style={{ color: item.accent }}
                  >
                    {item.stat}
                  </p>
                  <p className="mt-2 text-sm font-medium text-slate-300">
                    {item.statSub}
                  </p>
                </motion.div>

                <p className="mt-5 text-sm leading-relaxed text-slate-200 sm:text-base">
                  {item.title}
                </p>
              </div>

              {item.linkUrl && (
                <div className="relative mt-8">
                  <a
                    href={item.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-yellow-300/50 bg-yellow-500/20 px-6 py-2.5 text-xs font-semibold tracking-wider text-yellow-100 uppercase transition-all hover:border-yellow-200 hover:bg-yellow-500/30 hover:text-white"
                  >
                    <span>{item.linkLabel || 'View Profile'}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </motion.article>
          );
        })}
      </div>
    </PageShell>
  );
}
