import { motion } from 'framer-motion';
import { Calendar, Sparkles } from 'lucide-react';
import PageShell from '../components/fullscreen/PageShell';
import { CAREER_JOURNEY_DATA } from '../data/portfolioData';

export default function SaturnJourneyPage({
  onBackToSolarSystem,
  onSelectSection,
  onOpenCredits,
}) {
  return (
    <PageShell
      planetId="saturn"
      accent="#e2cb98"
      secondaryAccent="#b5945c"
      textureUrl="/textures/2k_saturn.jpg"
      eyebrow="Saturn · Milestones"
      title="MY CAREER JOURNEY"
      subtitle="A transparent chronicle of verified education, national exam milestones, technical certifications, and independent engineering builds."
      onBackToSolarSystem={onBackToSolarSystem}
      onGoHome={() => onSelectSection('sun')}
      onSelectSection={onSelectSection}
      onOpenCredits={onOpenCredits}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mb-10 flex items-start gap-3 rounded-2xl border border-amber-200/25 bg-amber-500/[0.08] p-4 text-xs leading-relaxed text-amber-100/90 sm:text-sm"
      >
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
        <span>
          Compiled strictly from verified resume facts — academic programs,
          certifications, achievements, and engineering projects, with no
          fabricated employment history.
        </span>
      </motion.div>

      <ol className="relative space-y-6 border-l border-amber-200/30 pl-6 sm:pl-10">
        {CAREER_JOURNEY_DATA.map((item, idx) => (
          <motion.li
            key={item.id}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: idx * 0.06 }}
            className="relative"
          >
            <span
              className="absolute -left-[31px] top-7 h-3.5 w-3.5 rounded-full ring-4 ring-[#02050d] sm:-left-[47px]"
              style={{
                backgroundColor: item.accent,
                boxShadow: `0 0 14px ${item.accent}`,
              }}
            />

            <div className="rounded-3xl border border-white/[0.12] bg-slate-950/80 p-6 backdrop-blur-xl transition-colors hover:border-amber-200/40 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="rounded-full px-3 py-1 text-xs font-semibold tracking-wider uppercase"
                  style={{
                    color: item.accent,
                    backgroundColor: `${item.accent}1f`,
                    border: `1px solid ${item.accent}50`,
                  }}
                >
                  {item.type}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-300">
                  <Calendar className="h-3 w-3 text-slate-400" />
                  <span>{item.period}</span>
                </span>
              </div>

              <h2 className="mt-4 text-lg font-semibold text-white sm:text-xl">
                {item.title}
              </h2>
              <p className="mt-1 text-xs font-medium text-amber-200/90 sm:text-sm">
                {item.organization}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {item.detail}
              </p>
            </div>
          </motion.li>
        ))}
      </ol>
    </PageShell>
  );
}
