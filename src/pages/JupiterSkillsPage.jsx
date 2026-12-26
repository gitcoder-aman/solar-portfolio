import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Cloud,
  Code2,
  Database,
  Layout,
  Network,
  Server,
  Wrench,
} from 'lucide-react';
import PageShell from '../components/fullscreen/PageShell';
import { SKILLS_DATA } from '../data/portfolioData';

const CATEGORY_ICONS = {
  'Programming Languages': Code2,
  Frontend: Layout,
  Backend: Server,
  Databases: Database,
  'Cloud and DevOps': Cloud,
  'Distributed Systems': Network,
  Tools: Wrench,
  'Computer Science Fundamentals': BookOpen,
};

export default function JupiterSkillsPage({
  onBackToSolarSystem,
  onSelectSection,
  onOpenCredits,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const visibleGroups =
    selectedCategory === 'All'
      ? SKILLS_DATA
      : SKILLS_DATA.filter((g) => g.category === selectedCategory);

  return (
    <PageShell
      planetId="jupiter"
      accent="#facc15"
      secondaryAccent="#c28e5c"
      textureUrl="/textures/2k_jupiter.jpg"
      eyebrow="Jupiter · Capabilities"
      title="TECHNICAL SKILLS"
      subtitle="Core languages, backend frameworks, databases, distributed systems, cloud tooling, and computer science fundamentals."
      onBackToSolarSystem={onBackToSolarSystem}
      onGoHome={() => onSelectSection('sun')}
      onSelectSection={onSelectSection}
      onOpenCredits={onOpenCredits}
    >
      {/* Interactive Category Filter Tabs */}
      <div className="mb-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('All')}
          className={`min-h-[38px] rounded-full border px-4 py-1.5 text-xs font-semibold tracking-wider uppercase transition-all ${
            selectedCategory === 'All'
              ? 'border-yellow-300/65 bg-yellow-500/20 text-white shadow-[0_0_18px_rgba(250,204,21,0.2)]'
              : 'border-white/[0.12] bg-slate-950/60 text-slate-300 hover:border-white/30 hover:text-white'
          }`}
        >
          All Categories ({SKILLS_DATA.length})
        </button>

        {SKILLS_DATA.map((group) => {
          const active = selectedCategory === group.category;
          return (
            <button
              key={group.category}
              type="button"
              onClick={() => setSelectedCategory(group.category)}
              className={`min-h-[38px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                active
                  ? 'text-white shadow-lg'
                  : 'border-white/[0.12] bg-slate-950/60 text-slate-300 hover:border-white/30 hover:text-white'
              }`}
              style={
                active
                  ? {
                      borderColor: `${group.accent}99`,
                      backgroundColor: `${group.accent}28`,
                    }
                  : undefined
              }
            >
              {group.category}
            </button>
          );
        })}
      </div>

      {/* Animated Skill Category Bento Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-2">
        {visibleGroups.map((group, idx) => {
          const Icon = CATEGORY_ICONS[group.category] || Code2;
          return (
            <motion.section
              key={group.category}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: idx * 0.04 }}
              className="rounded-3xl border border-white/[0.12] bg-slate-950/80 p-6 backdrop-blur-xl transition-colors hover:border-white/25"
            >
              <div className="flex items-center gap-3.5">
                <motion.span
                  whileHover={{ rotate: 8, scale: 1.08 }}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border"
                  style={{
                    backgroundColor: `${group.accent}1f`,
                    borderColor: `${group.accent}55`,
                    color: group.accent,
                  }}
                >
                  <Icon className="h-5 w-5" />
                </motion.span>
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    {group.category}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {group.items.length} {group.items.length === 1 ? 'skill' : 'skills'}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                {group.items.map((skill) => (
                  <motion.span
                    key={skill}
                    whileHover={{ y: -2, scale: 1.03 }}
                    className="rounded-xl border px-3.5 py-2 text-xs font-medium text-white sm:text-sm"
                    style={{
                      backgroundColor: `${group.accent}18`,
                      borderColor: `${group.accent}48`,
                    }}
                  >
                    {skill}
                  </motion.span>
                ))}
              </div>
            </motion.section>
          );
        })}
      </div>
    </PageShell>
  );
}
