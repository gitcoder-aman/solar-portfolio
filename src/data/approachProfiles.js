/**
 * Scientifically accurate approach transition profiles per celestial body.
 * Gas giants and ice giants strictly use atmospheric approaches (no solid surface landing).
 */
export const APPROACH_PROFILES = {
  mercury: {
    mode: 'surface-landing',
    badge: 'Surface Descent · Regolith',
    note: 'Solid cratered terrestrial surface',
    stages: ['Plotting transfer trajectory', 'Deceleration burn', 'Final descent corridor'],
    accent: '#94a3b8',
    veil: 'rgba(148, 163, 184, 0.22)',
  },
  venus: {
    mode: 'atmospheric-approach',
    badge: 'Atmospheric Approach · Cloud Deck',
    note: 'Dense sulfuric cloud envelope (no surface landing)',
    stages: ['Plotting transfer trajectory', 'Cloud-top approach', 'Atmospheric skim'],
    accent: '#f5c678',
    veil: 'rgba(245, 198, 120, 0.26)',
  },
  earth: {
    mode: 'surface-landing',
    badge: 'Orbital Entry · Blue Atmosphere',
    note: 'Entering nitrogen-oxygen atmosphere',
    stages: ['Plotting transfer trajectory', 'Low orbital entry', 'Atmospheric arrival'],
    accent: '#38bdf8',
    veil: 'rgba(56, 189, 248, 0.26)',
  },
  mars: {
    mode: 'surface-landing',
    badge: 'Surface Descent · Iron Oxide Basin',
    note: 'Solid rocky terrain entry',
    stages: ['Plotting transfer trajectory', 'Dust-entry corridor', 'Final descent vector'],
    accent: '#fb923c',
    veil: 'rgba(251, 146, 60, 0.28)',
  },
  jupiter: {
    mode: 'atmospheric-approach',
    badge: 'Atmospheric Approach · Cloud Bands',
    note: 'Gas giant — upper cloud-band flyby only',
    stages: ['Plotting transfer trajectory', 'Avoiding Galilean moons', 'Upper cloud-band approach'],
    accent: '#f59e0b',
    veil: 'rgba(245, 158, 11, 0.24)',
  },
  saturn: {
    mode: 'atmospheric-approach',
    badge: 'Atmospheric Approach · Ring Plane',
    note: 'Gas giant — ring-plane skim & cloud approach',
    stages: ['Plotting transfer trajectory', 'Clearing outer ring plane', 'Cloud-top approach'],
    accent: '#e8d08e',
    veil: 'rgba(232, 208, 142, 0.24)',
  },
  uranus: {
    mode: 'atmospheric-approach',
    badge: 'Atmospheric Approach · Methane Haze',
    note: 'Ice giant — upper methane haze approach',
    stages: ['Plotting transfer trajectory', 'Tilted axial alignment', 'Ice-haze approach'],
    accent: '#67e8f9',
    veil: 'rgba(103, 232, 249, 0.24)',
  },
  neptune: {
    mode: 'atmospheric-approach',
    badge: 'Atmospheric Approach · Azure Winds',
    note: 'Ice giant — high-wind cloud-top approach',
    stages: ['Plotting transfer trajectory', 'Clearing Triton orbit', 'Azure storm-band approach'],
    accent: '#60a5fa',
    veil: 'rgba(96, 165, 250, 0.26)',
  },
  sun: {
    mode: 'solar-flyby',
    badge: 'Solar Flyby · Corona Perimeter',
    note: 'Star — safe perimeter observation orbit only',
    stages: ['Plotting solar transfer', 'Shielding check', 'Corona perimeter lock'],
    accent: '#fbbf24',
    veil: 'rgba(251, 191, 36, 0.28)',
  },
  'space-station': {
    mode: 'docking-approach',
    badge: 'Docking Approach · Airlock Vector',
    note: 'Orbital communications hub docking',
    stages: ['Plotting rendezvous', 'Matching orbital velocity', 'Airlock docking alignment'],
    accent: '#22d3ee',
    veil: 'rgba(34, 211, 238, 0.24)',
  },
};

export function getApproachProfile(targetId) {
  return (
    APPROACH_PROFILES[targetId] || {
      mode: 'atmospheric-approach',
      badge: 'Orbital Approach',
      note: 'Entering planetary vicinity',
      stages: ['Plotting transfer', 'Approach vector', 'Arrival'],
      accent: '#fbbf24',
      veil: 'rgba(251, 191, 36, 0.22)',
    }
  );
}
