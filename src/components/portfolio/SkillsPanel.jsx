import { SKILLS_DATA } from '../../data/portfolioData';

export default function SkillsPanel() {
  return (
    <div className="space-y-3">
      {SKILLS_DATA.map((group) => (
        <div
          key={group.category}
          className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5"
        >
          <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-white uppercase">
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: group.accent,
                boxShadow: `0 0 8px ${group.accent}aa`,
              }}
            />
            <span>{group.category}</span>
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {group.items.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border px-2.5 py-1 text-xs font-medium text-slate-100"
                style={{
                  backgroundColor: `${group.accent}18`,
                  borderColor: `${group.accent}42`,
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
