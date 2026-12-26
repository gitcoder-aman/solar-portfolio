import { ACHIEVEMENTS_DATA } from '../../data/portfolioData';

export default function AchievementsPanel() {
  return (
    <div className="space-y-3.5">
      {ACHIEVEMENTS_DATA.map((item) => (
        <div
          key={item.id}
          className="relative overflow-hidden rounded-2xl border border-white/[0.12] bg-white/[0.04] p-4"
        >
          <div
            className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-20 blur-2xl"
            style={{ backgroundColor: item.accent }}
          />
          <div className="relative">
            <span
              className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase"
              style={{
                backgroundColor: `${item.accent}22`,
                color: item.accent,
                border: `1px solid ${item.accent}55`,
              }}
            >
              {item.category}
            </span>

            <div className="mt-3 flex items-baseline gap-2.5">
              <span
                className="text-3xl font-bold tracking-tight"
                style={{ color: item.accent }}
              >
                {item.stat}
              </span>
              <span className="text-xs font-medium text-slate-400">
                {item.statSub}
              </span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-200/95 sm:text-sm">
              {item.title}
            </p>

            {item.linkUrl && (
              <a
                href={item.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-yellow-300/40 bg-yellow-500/15 px-3 py-1.5 text-xs font-medium text-yellow-100 transition-colors hover:border-yellow-300/75 hover:bg-yellow-500/25 hover:text-white"
              >
                <span>{item.linkLabel || 'View Profile'}</span>
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
