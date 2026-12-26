import { CAREER_JOURNEY_DATA } from '../../data/portfolioData';

export default function CareerJourneyPanel() {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-amber-200/20 bg-amber-500/[0.06] px-3.5 py-2.5 text-[11px] leading-relaxed text-amber-100/90">
        Academic, certification, achievement, and project milestones compiled
        from verified resume information.
      </div>

      <ol className="relative space-y-3 border-l border-white/15 pl-4">
        {CAREER_JOURNEY_DATA.map((item) => (
          <li key={item.id} className="relative">
            <span
              className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-slate-950"
              style={{
                backgroundColor: item.accent,
                boxShadow: `0 0 10px ${item.accent}99`,
              }}
            />
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="text-[10px] font-semibold tracking-wider uppercase"
                  style={{ color: item.accent }}
                >
                  {item.type}
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  {item.period}
                </span>
              </div>
              <h3 className="mt-1 text-sm font-semibold text-white">
                {item.title}
              </h3>
              <p className="mt-0.5 text-[11px] font-medium text-slate-300">
                {item.organization}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-300/90">
                {item.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
