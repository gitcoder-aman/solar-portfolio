import { motion } from 'framer-motion';
import { ArrowRight, ExternalLink, Layers } from 'lucide-react';
import { GithubIcon as Github } from '../components/BrandIcons';
import PageShell from '../components/fullscreen/PageShell';
import { PROJECTS_DATA } from '../data/portfolioData';

export default function MarsProjectsPage({
  onBackToSolarSystem,
  onSelectSection,
  onOpenProject,
  onOpenCredits,
}) {
  return (
    <PageShell
      planetId="mars"
      accent="#fb923c"
      secondaryAccent="#dc2626"
      textureUrl="/textures/2k_mars.jpg"
      eyebrow="Mars · Engineering Builds"
      title="MY PROJECT UNIVERSE"
      subtitle="Distributed microservices, transactional backend architecture, and AI-driven SaaS platforms built with Java and Spring Boot."
      onBackToSolarSystem={onBackToSolarSystem}
      onGoHome={() => onSelectSection('sun')}
      onSelectSection={onSelectSection}
      onOpenCredits={onOpenCredits}
    >
      <div className="space-y-6">
        {PROJECTS_DATA.map((project, idx) => (
          <motion.article
            key={project.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, delay: idx * 0.08 }}
            className="group relative overflow-hidden rounded-3xl border border-white/[0.12] bg-slate-950/80 p-6 backdrop-blur-xl transition-all hover:border-orange-300/45 sm:p-8"
          >
            <div
              className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full opacity-15 blur-3xl transition-opacity group-hover:opacity-25"
              style={{ backgroundColor: project.accent }}
            />

            <div className="relative">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-slate-400 uppercase">
                  <Layers className="h-3.5 w-3.5" style={{ color: project.accent }} />
                  <span>Project 0{idx + 1}</span>
                </span>
                {project.status && (
                  <span
                    className="rounded-full px-3 py-1 text-xs font-semibold tracking-wider uppercase"
                    style={{
                      backgroundColor: `${project.accent}22`,
                      color: project.accent,
                      border: `1px solid ${project.accent}55`,
                    }}
                  >
                    {project.status}
                  </span>
                )}
              </div>

              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {project.name}
              </h2>

              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
                {project.description}
              </p>

              {/* Key Features */}
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {project.features.map((feat, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-300 sm:text-sm"
                  >
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: project.accent }}
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              {/* Tech Stack */}
              <div className="mt-6 flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-white/10 bg-slate-900/90 px-2.5 py-1 text-xs font-medium text-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* Action Row */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenProject(project)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-orange-300/50 bg-orange-500/20 px-5 py-2 text-xs font-semibold tracking-wider text-orange-100 uppercase transition-all hover:-translate-y-0.5 hover:border-orange-200 hover:bg-orange-500/30 hover:text-white"
                >
                  <span>View Project Details</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>

                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white transition-all hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/[0.12]"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>GitHub</span>
                  </a>
                )}

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-sky-300/45 bg-sky-500/15 px-4 py-2 text-xs font-medium text-sky-100 transition-all hover:-translate-y-0.5 hover:border-sky-300/80 hover:bg-sky-500/25 hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </PageShell>
  );
}
