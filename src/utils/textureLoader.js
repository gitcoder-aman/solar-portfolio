import * as THREE from 'three';
import { assetUrl } from './assetUrl';

const loader = new THREE.TextureLoader();
const textureCache = new Map();
const progressListeners = new Set();
let totalCount = 0;
let loadedCount = 0;

function emitProgress() {
  const progress = totalCount === 0 ? 1 : Math.min(loadedCount / totalCount, 1);
  progressListeners.forEach((cb) => cb({ loaded: loadedCount, total: totalCount, progress }));
}

export function subscribeTextureProgress(cb) {
  progressListeners.add(cb);
  cb({
    loaded: loadedCount,
    total: totalCount,
    progress: totalCount === 0 ? 0 : Math.min(loadedCount / totalCount, 1),
  });
  return () => {
    progressListeners.delete(cb);
  };
}

/**
 * Loads and caches a local texture asset with proper colorSpace, filtering, and anisotropy.
 * Returns null gracefully if loading fails so callers can fall back cleanly.
 */
export function loadTextureCached(
  url,
  {
    isColor = true,
    wrapS = THREE.RepeatWrapping,
    wrapT = THREE.ClampToEdgeWrapping,
    anisotropy = 12,
  } = {}
) {
  if (!url || typeof window === 'undefined') {
    return Promise.resolve(null);
  }

  const resolvedUrl = assetUrl(url);
  const cacheKey = `${resolvedUrl}|${isColor ? 'srgb' : 'lin'}|${wrapS}|${wrapT}`;
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey);
  }

  totalCount += 1;
  emitProgress();

  const promise = new Promise((resolve) => {
    loader.load(
      resolvedUrl,
      (texture) => {
        texture.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        texture.wrapS = wrapS;
        texture.wrapT = wrapT;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.anisotropy = anisotropy;
        texture.generateMipmaps = true;
        texture.needsUpdate = true;
        loadedCount += 1;
        emitProgress();
        resolve(texture);
      },
      undefined,
      () => {
        textureCache.delete(cacheKey);
        loadedCount += 1;
        emitProgress();
        resolve(null);
      }
    );
  });

  textureCache.set(cacheKey, promise);
  return promise;
}
