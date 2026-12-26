import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ExternalLink, Layers, Server, X } from 'lucide-react';
import { GithubIcon } from './BrandIcons';
import { PROJECTS_DATA } from '../data/portfolioData';

const MICROSERVICE_NODES = [
  'API Gateway',
  'Discovery (Eureka)',
  'User Service',
  'Connection Service',
  'Post Service',
  'Notification Service',
  'Uploader Service',
];

export default function FeaturedMissionModal({ open, onClose, onViewAllProjects }) {
  const project = PROJECTS_DATA.find((p) => p.id === 'connectin') || PROJECTS_DATA[0];
  if (!project) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="featured-mission-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          role="dialog"
          aria-modal="true"
          aria-label="Featured Project Mission: ConnectIn"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
        >
          <motion.div
            key="featured-mission-card"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="portfolio-scroll relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-sky-400/30 bg-[#050b18]/95 shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_50px_rgba(56,189,248,0.12)]"
          >
            {/* Top radiant accent bar */}
            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-sky-400 to-transparent" />

            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-sky-500/15 px-3 py-1">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)]" />
                  <span className="text-[10px] font-semibold tracking-[0.22em] text-sky-200 uppercase">
                    Featured Project Mission
                  </span>
                </div>
                <h2 className="font-display mt-3 text-xl font-bold tracking-tight text-white sm:text-2xl">
                  {project.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Featured Project Mission"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-slate-300 transition-colors hover:border-white/30 hover:bg-white/[0.12] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 px-6 py-5">
              <p className="text-sm leading-relaxed text-slate-200/95">
                {project.description}
              </p>

              {/* Microservices Architecture Overview */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-sky-300 uppercase">
                  <Layers className="h-3.5 w-3.5" />
                  <span>Distributed Microservices Architecture</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {MICROSERVICE_NODES.map((svc) => (
                    <span
                      key={svc}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/25 bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-100"
                    >
                      <Server className="h-3 w-3 text-sky-300" />
                      {svc}
                    </span>
                  ))}
                </div>
                <ul className="mt-3.5 space-y-1.5 text-xs leading-relaxed text-slate-300">
                  {project.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400/80" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Exact Resume Technology Stack */}
              <div>
                <p className="mb-2 text-[11px] font-semibold tracking-[0.18em] text-slate-400 uppercase">
                  Technology Stack
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/[0.12] bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Verified GitHub & Live Demo Actions */}
              <div className="flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-5">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/20 bg-white/[0.08] px-4 py-2 text-xs font-semibold text-white transition-all hover:border-sky-300/60 hover:bg-white/[0.14]"
                  >
                    <GithubIcon className="h-4 w-4 text-slate-200" />
                    <span>GitHub</span>
                  </a>
                )}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-sky-400/45 bg-sky-500/20 px-4 py-2 text-xs font-semibold text-sky-100 transition-all hover:border-sky-300/80 hover:bg-sky-500/30 hover:text-white"
                  >
                    <ExternalLink className="h-4 w-4 text-sky-300" />
                    <span>Live Demo</span>
                  </a>
                )}
                {onViewAllProjects && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose?.();
                      onViewAllProjects();
                    }}
                    className="ml-auto inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-amber-300/35 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-100 transition-all hover:border-amber-300/70 hover:bg-amber-500/25 hover:text-white"
                  >
                    <span>All Projects</span>
                    <ArrowRight className="h-3.5 w-3.5 text-amber-300" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
