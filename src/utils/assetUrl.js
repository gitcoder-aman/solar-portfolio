const RAW_BASE = import.meta.env.BASE_URL || '/';
const NORMALIZED_BASE = RAW_BASE.endsWith('/') ? RAW_BASE : `${RAW_BASE}/`;

/**
 * Resolves a public/ asset path against Vite's configured base URL so local
 * textures, models, and audio work on both root deployments (/) and subpaths
 * like GitHub Pages (/solar-portfolio/).
 */
export function assetUrl(path) {
  if (!path) return path;
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  if (NORMALIZED_BASE !== '/' && path.startsWith(NORMALIZED_BASE)) {
    return path;
  }
  const clean = path.replace(/^\/+/, '');
  return `${NORMALIZED_BASE}${clean}`;
}
