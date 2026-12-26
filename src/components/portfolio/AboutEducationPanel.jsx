import { ABOUT_DATA, EDUCATION_DATA } from '../../data/portfolioData';

export default function AboutEducationPanel() {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-sky-300/20 bg-sky-500/[0.06] p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-white">{ABOUT_DATA.name}</h3>
          <span className="rounded-full border border-sky-300/30 bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-sky-200 uppercase">
            {ABOUT_DATA.title}
          </span>
        </div>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-200/95">
          {ABOUT_DATA.description}
        </p>
      </div>

      <div className="space-y-2.5">
        <h4 className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-sky-300 uppercase">
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
            <path d="M6 12v5c3 3 9 3 12 0v-5" />
          </svg>
          <span>Education</span>
        </h4>

        {EDUCATION_DATA.map((edu) => (
          <div
            key={edu.id}
            className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:border-sky-300/30"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase"
                style={{
                  backgroundColor: `${edu.accent}22`,
                  color: edu.accent,
                  border: `1px solid ${edu.accent}55`,
                }}
              >
                {edu.status}
              </span>
              <span className="text-xs font-medium text-slate-400">
                {edu.duration}
              </span>
            </div>

            <h5 className="mt-2 text-sm font-semibold text-white">
              {edu.degree}
            </h5>
            <p className="mt-0.5 text-xs font-medium text-sky-200/90">
              {edu.institution}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">{edu.location}</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-300/90">
              <span className="font-medium text-slate-200">Focus:</span>{' '}
              {edu.focus}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
