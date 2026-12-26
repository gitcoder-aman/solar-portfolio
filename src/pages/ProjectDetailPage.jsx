import { motion } from 'framer-motion';
import { CheckCircle2, Cpu, ExternalLink } from 'lucide-react';
import { GithubIcon as Github } from '../components/BrandIcons';
import PageShell from '../components/fullscreen/PageShell';

export default function ProjectDetailPage({
  project,
  onBackToProjects,
  onBackToSolarSystem,
  onSelectSection,
  onOpenCredits,
}) {
  if (!project) return null;

  return (
    <PageShell
      planetId="mars"
      accent={project.accent || '#fb923c'}
      secondaryAccent="#ea580c"
      textureUrl="/textures/2k_mars.jpg"
      eyebrow={`Mars · Project Details${project.status ? ` · ${project.status}` : ''}`}
      title={project.name}
      subtitle={project.description}
      backLabel="Back to Projects"
      onCustomBack={onBackToProjects}
      onBackToSolarSystem={onBackToSolarSystem}
      onGoHome={() => onSelectSection('sun')}
      onSelectSection={onSelectSection}
      onOpenCredits={onOpenCredits}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Architecture & Features */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="rounded-3xl border border-white/[0.12] bg-slate-950/80 p-6 backdrop-blur-xl sm:p-8 lg:col-span-8"
        >
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white sm:text-xl">
            <CheckCircle2 className="h-5 w-5" style={{ color: project.accent }} />
            <span>Architecture &amp; Key Features</span>
          </h2>

          <ul className="mt-5 space-y-3">
            {project.features.map((feat, idx) => (
              <motion.li
                key={idx}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.12 + idx * 0.05 }}
                className="flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 text-sm leading-relaxed text-slate-200"
              >
                <span
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: project.accent,
                    boxShadow: `0 0 8px ${project.accent}`,
                  }}
                />
                <span>{feat}</span>
              </motion.li>
            ))}
          </ul>
        </motion.section>

        {/* Tech Stack & Links */}
        <motion.aside
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.14 }}
          className="space-y-5 lg:col-span-4"
        >
          <div className="rounded-3xl border border-white/[0.12] bg-slate-950/80 p-6 backdrop-blur-xl">
            <h3 className="flex items-center gap-2 text-sm font-semibold tracking-wider text-white uppercase">
              <Cpu className="h-4 w-4" style={{ color: project.accent }} />
              <span>Technologies Used</span>
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-xl border px-3 py-1.5 text-xs font-medium text-white"
                  style={{
                    backgroundColor: `${project.accent}18`,
                    borderColor: `${project.accent}44`,
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/[0.12] bg-slate-950/80 p-6 backdrop-blur-xl">
            <h3 className="text-sm font-semibold tracking-wider text-white uppercase">
              Project Links
            </h3>
            <div className="mt-4 flex flex-col gap-3">
              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white transition-all hover:border-orange-300/60 hover:bg-white/[0.12]"
                >
                  <Github className="h-4 w-4" />
                  <span>View Source on GitHub</span>
                </a>
              ) : (
                <p className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-slate-400">
                  GitHub repository link not yet published ({project.status || 'In Development'}).
                </p>
              )}

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-sky-300/45 bg-sky-500/20 px-4 py-2.5 text-xs font-semibold text-sky-100 transition-all hover:border-sky-300/80 hover:bg-sky-500/30 hover:text-white"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Open Live Demo</span>
                </a>
              )}
            </div>
          </div>
        </motion.aside>
      </div>
    </PageShell>
  );
}
