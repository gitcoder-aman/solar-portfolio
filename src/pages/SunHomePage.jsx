import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Briefcase,
  Code2,
  Cpu,
  FileText,
  FolderGit2,
  Globe,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { GithubIcon as Github, LinkedinIcon as Linkedin } from '../components/BrandIcons';
import PageShell from '../components/fullscreen/PageShell';
import { HOME_DATA, SECTION_META } from '../data/portfolioData';

const DESTINATIONS = [
  { id: 'earth', title: 'About Me & Education', planet: 'Earth', icon: Globe, desc: 'MCA @ University of Hyderabad, BCA & background.' },
  { id: 'mars', title: 'Projects', planet: 'Mars', icon: FolderGit2, desc: 'ConnectIn, AtithiStay & AI Code Gen SaaS Platform.' },
  { id: 'jupiter', title: 'Technical Skills', planet: 'Jupiter', icon: Cpu, desc: '8 categories spanning Java 21, Spring, Cloud & DSA.' },
  { id: 'saturn', title: 'Career Journey', planet: 'Saturn', icon: Briefcase, desc: 'Verified academic, certification & project timeline.' },
  { id: 'neptune', title: 'Certifications', planet: 'Neptune', icon: ShieldCheck, desc: 'Coding Shuttle, HackerRank, TCS iON & Neat Roots.' },
  { id: 'mercury', title: 'Achievements', planet: 'Mercury', icon: Award, desc: 'NIMCET AIR 1002 & 400+ DSA problems solved.' },
  { id: 'space-station', title: 'Contact', planet: 'Space Station', icon: Mail, desc: 'Email, Phone, GitHub, LinkedIn & LeetCode.' },
];

export default function SunHomePage({
  onBackToSolarSystem,
  onSelectSection,
  onOpenCredits,
}) {
  return (
    <PageShell
      planetId="sun"
      accent="#fbbf24"
      secondaryAccent="#ea580c"
      textureUrl="/textures/2k_sun.jpg"
      eyebrow="Sun · Core Command · Home"
      title={HOME_DATA.name.toUpperCase()}
      subtitle={HOME_DATA.role}
      onBackToSolarSystem={onBackToSolarSystem}
      onGoHome={() => onSelectSection('sun')}
      onSelectSection={onSelectSection}
      onOpenCredits={onOpenCredits}
    >
      {/* Hero Profile Card */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.1 }}
        className="rounded-3xl border border-amber-300/20 bg-slate-950/75 p-6 shadow-2xl backdrop-blur-xl sm:p-8"
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-200 via-amber-400 to-orange-600 text-2xl font-bold tracking-wider text-slate-950 shadow-[0_0_40px_rgba(251,191,36,0.45)] sm:h-24 sm:w-24 sm:text-3xl">
              {HOME_DATA.initials}
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.22em] text-amber-300 uppercase">
                {HOME_DATA.location}
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
                {HOME_DATA.intro}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <a
            href={HOME_DATA.links.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-amber-300/60 bg-gradient-to-r from-amber-500/30 to-orange-500/30 px-6 py-2.5 text-xs font-semibold tracking-[0.14em] text-amber-50 uppercase shadow-[0_0_24px_rgba(245,158,11,0.28)] transition-all hover:-translate-y-0.5 hover:border-amber-200 hover:shadow-[0_0_32px_rgba(245,158,11,0.42)]"
          >
            <FileText className="h-4 w-4" />
            <span>View Resume</span>
          </a>
          <a
            href={HOME_DATA.links.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 text-xs font-medium text-white transition-all hover:-translate-y-0.5 hover:border-amber-300/50 hover:bg-white/[0.12]"
          >
            <Github className="h-4 w-4" />
            <span>GitHub</span>
          </a>
          <a
            href={HOME_DATA.links.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 text-xs font-medium text-white transition-all hover:-translate-y-0.5 hover:border-amber-300/50 hover:bg-white/[0.12]"
          >
            <Linkedin className="h-4 w-4" />
            <span>LinkedIn</span>
          </a>
          <a
            href={HOME_DATA.links.leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 text-xs font-medium text-white transition-all hover:-translate-y-0.5 hover:border-amber-300/50 hover:bg-white/[0.12]"
          >
            <Code2 className="h-4 w-4" />
            <span>LeetCode</span>
          </a>
        </div>
      </motion.section>

      {/* Destination Portals */}
      <section className="mt-12">
        <h2 className="mb-5 text-xs font-semibold tracking-[0.26em] text-slate-400 uppercase">
          Explore the Universe
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DESTINATIONS.map((dest, idx) => {
            const Icon = dest.icon;
            const accent = SECTION_META[dest.id]?.accent || '#fbbf24';
            return (
              <motion.button
                key={dest.id}
                type="button"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                whileHover={{ y: -4 }}
                onClick={() => onSelectSection(dest.id)}
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-950/70 p-5 text-left backdrop-blur-md transition-colors hover:border-white/25 hover:bg-slate-900/80"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl border"
                      style={{
                        backgroundColor: `${accent}1a`,
                        borderColor: `${accent}44`,
                        color: accent,
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-semibold tracking-[0.2em] text-slate-400 uppercase">
                      {dest.planet}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-white">
                    {dest.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {dest.desc}
                  </p>
                </div>

                <span
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium"
                  style={{ color: accent }}
                >
                  <span>Enter {dest.planet}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>
    </PageShell>
  );
}
