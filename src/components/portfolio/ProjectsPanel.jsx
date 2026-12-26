import { PROJECTS_DATA } from '../../data/portfolioData';

export default function ProjectsPanel() {
  return (
    <div className="space-y-3.5">
      {PROJECTS_DATA.map((project) => (
        <article
          key={project.id}
          className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:border-orange-300/35"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-sm font-semibold leading-snug text-white sm:text-[15px]">
              {project.name}
            </h3>
            {project.status && (
              <span
                className="shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase"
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

          <p className="mt-2 text-xs leading-relaxed text-slate-200/95 sm:text-[13px]">
            {project.description}
          </p>

          <ul className="mt-2.5 space-y-1.5">
            {project.features.map((feat, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs leading-relaxed text-slate-300/90"
              >
                <span
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: project.accent }}
                />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-white/10 bg-slate-900/80 px-2 py-0.5 text-[10px] font-medium text-slate-200"
              >
                {tech}
              </span>
            ))}
          </div>

          {(project.githubUrl || project.liveUrl) && (
            <div className="mt-3.5 flex flex-wrap gap-2">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-orange-300/50 hover:bg-white/[0.12]"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                  <span>GitHub</span>
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-sky-300/40 bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-100 transition-colors hover:border-sky-300/75 hover:bg-sky-500/25 hover:text-white"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                  <span>Live Demo</span>
                </a>
              )}
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
