export const SUN_SAFE_MIN_DISTANCE = 8.5;
export const UNIVERSE_MAX_DISTANCE = 230;
export const MAX_PAN_RADIUS = 48;
export const DEFAULT_TARGET = [0, 0, 0];

/**
 * Default 3/4 overview of the solar system (used after Start Exploring & Reset Camera).
 */
export function computeResponsiveOverview(aspect) {
  if (aspect >= 1.5) {
    return {
      fov: 46,
      position: [0, 42, 77],
      target: [0, 0, 0],
    };
  }

  if (aspect >= 1.15) {
    // 4:3 / 1024x768 desktop & landscape tablet framing with extra side margin
    return {
      fov: 48,
      position: [0, 48, 86],
      target: [0, 0, 0],
    };
  }

  const clampedAspect = Math.max(aspect, 0.42);
  const t = (1.15 - clampedAspect) / (1.15 - 0.42);
  const fov = 48 + t * 14; // up to 62 deg on narrow mobile (360x800, 390x844)
  const distanceScale = 1 + t * 1.06; // guarantees outer orbits fit cleanly at 360x800

  return {
    fov,
    position: [0, 44 * distanceScale * 1.12, 78 * distanceScale * 0.94],
    target: [0, 0, 0],
  };
}

/**
 * Elevated panoramic framing showing all 8 orbits cleanly ("Full Solar System View").
 */
export function computeFullSystemView(aspect) {
  if (aspect >= 1.5) {
    return {
      fov: 46,
      position: [0, 72, 54],
      target: [0, 0, 0],
    };
  }

  if (aspect >= 1.15) {
    return {
      fov: 48,
      position: [0, 78, 60],
      target: [0, 0, 0],
    };
  }

  const clampedAspect = Math.max(aspect, 0.42);
  const t = (1.15 - clampedAspect) / (1.15 - 0.42);
  const fov = 48 + t * 14;
  const distanceScale = 1 + t * 1.04;

  return {
    fov,
    position: [0, 82 * distanceScale, 58 * distanceScale],
    target: [0, 0, 0],
  };
}

/**
 * Initial dramatic wide-angle position while the loading / welcome phase begins.
 */
export function computeCinematicIntroStart(aspect) {
  const scale = aspect >= 1.15 ? 1 : 1.35;
  return {
    position: [-68 * scale, 78 * scale, 162 * scale],
    target: [0, 0, 0],
  };
}

/**
 * Destination for the slow cinematic camera drift behind the Welcome overlay.
 */
export function computeCinematicIntroDrift(aspect) {
  const scale = aspect >= 1.15 ? 1 : 1.45;
  return {
    position: [-18 * scale, 48 * scale, 96 * scale],
    target: [0, 0, 0],
  };
}

/**
 * Computes ideal camera offset & zoom limits when focusing on a celestial body
 * (Sun, orbiting planet, or Space Station).
 */
export function computePlanetFocusOffset(planet, planetPos, aspect) {
  if (planet.kind === 'sun' || planet.id === 'sun') {
    const mobileScale = aspect < 1.0 ? 1.25 : 1.0;
    return {
      offset: [0, 4.5 * mobileScale, 13.8 * mobileScale],
      minDistance: SUN_SAFE_MIN_DISTANCE,
      maxDistance: 85,
    };
  }

  if (planet.kind === 'astronaut' || planet.id === 'astronaut') {
    const mobileScale = aspect < 1.0 ? 1.3 : 1.0;
    return {
      offset: [4.6 * mobileScale, 2.3 * mobileScale, 5.4 * mobileScale],
      minDistance: 2.2,
      maxDistance: 45,
    };
  }

  if (planet.kind === 'spacecraft' || planet.id === 'spacecraft') {
    const mobileScale = aspect < 1.0 ? 1.35 : 1.0;
    return {
      offset: [3.2 * mobileScale, 1.8 * mobileScale, 4.4 * mobileScale],
      minDistance: 2.5,
      maxDistance: 32,
    };
  }

  const baseRadius =
    planet.kind === 'station'
      ? 4.9
      : planet.hasRings
      ? planet.ringOuterRadius * 2.4
      : Math.max(planet.radius * 3.85, 1.9);
  const mobileScale = aspect < 1.0 ? 1.42 : 1.0;
  const distance = baseRadius * mobileScale;

  // Direction FROM planet TOWARD the Sun so the planet's sunlit face is illuminated
  const dirLen = Math.hypot(planetPos.x, planetPos.z) || 1;
  const nx = -planetPos.x / dirLen;
  const nz = -planetPos.z / dirLen;
  const angle = 0.68; // ~39 deg offset for dramatic three-quarter terminator shading
  const rx = nx * Math.cos(angle) - nz * Math.sin(angle);
  const rz = nx * Math.sin(angle) + nz * Math.cos(angle);
  const ry = planet.kind === 'station' ? 0.38 : 0.34;

  const norm = Math.hypot(rx, ry, rz) || 1;
  return {
    offset: [(rx / norm) * distance, (ry / norm) * distance, (rz / norm) * distance],
    minDistance:
      planet.kind === 'station'
        ? 2.4
        : planet.hasRings
        ? planet.ringOuterRadius * 1.2
        : Math.max(planet.radius * 1.85, 1.15),
    maxDistance: Math.max(distance * 3.5, 28),
  };
}
