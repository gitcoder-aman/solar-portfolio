import { motion } from 'framer-motion';
import { Code2, FileText, GraduationCap, MapPin } from 'lucide-react';
import { GithubIcon as Github, LinkedinIcon as Linkedin } from '../components/BrandIcons';
import PageShell from '../components/fullscreen/PageShell';
import { ABOUT_DATA, EDUCATION_DATA } from '../data/portfolioData';

export default function EarthAboutPage({
  onBackToSolarSystem,
  onSelectSection,
  onOpenCredits,
}) {
  return (
    <PageShell
      planetId="earth"
      accent="#38bdf8"
      secondaryAccent="#2563eb"
      textureUrl="/textures/2k_earth_daymap.jpg"
      eyebrow="Earth · About Me & Education"
      title="ABOUT ME"
      subtitle="Software engineering foundations, academic journey, and backend craftsmanship."
      onBackToSolarSystem={onBackToSolarSystem}
      onGoHome={() => onSelectSection('sun')}
      onSelectSection={onSelectSection}
      onOpenCredits={onOpenCredits}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* About Me Story */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="flex flex-col justify-between rounded-3xl border border-sky-300/20 bg-slate-950/75 p-6 backdrop-blur-xl sm:p-8 lg:col-span-7"
        >
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 text-lg font-bold text-white shadow-[0_0_28px_rgba(56,189,248,0.4)]">
                {ABOUT_DATA.initials}
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-white">{ABOUT_DATA.name}</h2>
                <p className="text-xs font-semibold tracking-[0.2em] text-sky-300 uppercase">
                  {ABOUT_DATA.title}
                </p>
              </div>
            </div>

            <p className="mt-6 text-base leading-relaxed text-slate-200 sm:text-[17px]">
              {ABOUT_DATA.description}
            </p>

            <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-sky-300/20 bg-sky-500/10 p-4 text-xs text-sky-100 sm:text-sm">
              <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
              <span>{ABOUT_DATA.education}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-2.5">
            <a
              href={ABOUT_DATA.links.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-sky-300/50 bg-sky-500/20 px-5 py-2 text-xs font-semibold tracking-wider text-white uppercase transition-all hover:-translate-y-0.5 hover:bg-sky-500/30"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Resume</span>
            </a>
            <a
              href={ABOUT_DATA.links.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium text-slate-100 hover:border-sky-300/45 hover:bg-white/[0.12]"
            >
              <Github className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>
            <a
              href={ABOUT_DATA.links.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium text-slate-100 hover:border-sky-300/45 hover:bg-white/[0.12]"
            >
              <Linkedin className="h-3.5 w-3.5" />
              <span>LinkedIn</span>
            </a>
            <a
              href={ABOUT_DATA.links.leetcodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium text-slate-100 hover:border-sky-300/45 hover:bg-white/[0.12]"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>LeetCode</span>
            </a>
          </div>
        </motion.section>

        {/* Earth Imagery Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.14 }}
          className="relative flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-sky-300/20 bg-slate-950/70 p-8 text-center backdrop-blur-xl lg:col-span-5"
        >
          <div className="relative flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64">
            <div className="absolute inset-0 rounded-full bg-sky-400/20 blur-3xl" />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
              className="relative h-48 w-48 rounded-full bg-cover bg-center sm:h-56 sm:w-56"
              style={{
                backgroundImage: 'url(/textures/2k_earth_daymap.jpg)',
                boxShadow:
                  'inset -36px -24px 60px rgba(2,6,23,0.92), inset 16px 10px 30px rgba(96,165,250,0.45), 0 0 48px rgba(56,189,248,0.35)',
              }}
            />
          </div>
          <p className="mt-5 text-xs font-semibold tracking-[0.22em] text-sky-300 uppercase">
            Planet Earth · Home World
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            Currently pursuing MCA at University of Hyderabad
          </p>
        </motion.div>
      </div>

      {/* Animated Education Timeline */}
      <section className="mt-14">
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          className="mb-8 flex items-center gap-2.5 text-xl font-semibold text-white sm:text-2xl"
        >
          <GraduationCap className="h-6 w-6 text-sky-300" />
          <span>Education Timeline</span>
        </motion.h2>

        <div className="relative space-y-6 border-l border-sky-400/30 pl-6 sm:pl-8">
          {EDUCATION_DATA.map((edu, idx) => (
            <motion.article
              key={edu.id}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="relative rounded-3xl border border-white/[0.12] bg-slate-950/75 p-6 backdrop-blur-xl transition-colors hover:border-sky-300/40"
            >
              <span
                className="absolute -left-[31px] top-7 h-3.5 w-3.5 rounded-full ring-4 ring-[#02050d] sm:-left-[39px]"
                style={{
                  backgroundColor: edu.accent,
                  boxShadow: `0 0 14px ${edu.accent}`,
                }}
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="rounded-full px-3 py-1 text-xs font-semibold tracking-wider uppercase"
                  style={{
                    backgroundColor: `${edu.accent}22`,
                    color: edu.accent,
                    border: `1px solid ${edu.accent}55`,
                  }}
                >
                  {edu.status}
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-300">
                  {edu.duration}
                </span>
              </div>

              <h3 className="mt-4 text-lg font-semibold text-white sm:text-xl">
                {edu.degree}
              </h3>
              <p className="mt-1 text-sm font-medium text-sky-200">
                {edu.institution}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-400">
                <MapPin className="h-3.5 w-3.5 text-slate-500" />
                <span>{edu.location}</span>
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                <span className="font-medium text-white">Focus:</span> {edu.focus}
              </p>
            </motion.article>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
