import * as THREE from 'three';

function hash3(ix, iy, iz, seed) {
  let n = ix * 374761393 + iy * 668265263 + iz * 2147483647 + seed * 1597334677;
  n = (n ^ (n >> 13)) * 1274126177;
  n = n ^ (n >> 16);
  return (n >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function noise3(x, y, z, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const fz = smooth(z - iz);

  const c000 = hash3(ix, iy, iz, seed);
  const c100 = hash3(ix + 1, iy, iz, seed);
  const c010 = hash3(ix, iy + 1, iz, seed);
  const c110 = hash3(ix + 1, iy + 1, iz, seed);
  const c001 = hash3(ix, iy, iz + 1, seed);
  const c101 = hash3(ix + 1, iy, iz + 1, seed);
  const c011 = hash3(ix, iy + 1, iz + 1, seed);
  const c111 = hash3(ix + 1, iy + 1, iz + 1, seed);

  return lerp(
    lerp(lerp(c000, c100, fx), lerp(c010, c110, fx), fy),
    lerp(lerp(c001, c101, fx), lerp(c011, c111, fx), fy),
    fz
  );
}

export function asteroidFbm3(x, y, z, seed = 41, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise3(x * freq, y * freq, z * freq, seed + i * 29);
    norm += amp;
    amp *= 0.5;
    freq *= 2.08;
  }
  return sum / norm;
}

function ridged3(x, y, z, seed = 97, octaves = 3) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    const r = 1 - Math.abs(noise3(x * freq, y * freq, z * freq, seed + i * 43) * 2 - 1);
    sum += amp * r * r;
    norm += amp;
    amp *= 0.5;
    freq *= 2.15;
  }
  return sum / norm;
}

/**
 * Generates seamless 3D rocky regolith albedo + crater bump textures for asteroids.
 */
export function createRockyAsteroidTextures(size = 256) {
  if (typeof document === 'undefined') return { map: null, bumpMap: null };

  const width = size * 2;
  const height = size;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const aCtx = albedoCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d');

  if (!aCtx || !bCtx) return { map: null, bumpMap: null };

  const aImg = aCtx.createImageData(width, height);
  const bImg = bCtx.createImageData(width, height);
  const aData = aImg.data;
  const bData = bImg.data;

  for (let py = 0; py < height; py++) {
    const phi = ((py + 0.5) / height) * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let px = 0; px < width; px++) {
      const theta = ((px + 0.5) / width) * Math.PI * 2;
      const sx = Math.cos(theta) * sinPhi;
      const sy = cosPhi;
      const sz = Math.sin(theta) * sinPhi;

      const macro = asteroidFbm3(sx * 3.0, sy * 3.0, sz * 3.0, 17, 4);
      const craters = ridged3(sx * 8.5, sy * 8.5, sz * 8.5, 53, 4);
      const grit = asteroidFbm3(sx * 19.0, sy * 19.0, sz * 19.0, 89, 3);

      const tone = Math.max(0, Math.min(1, macro * 0.48 + (1 - craters) * 0.34 + grit * 0.18));
      const bump = Math.max(0, Math.min(1, 0.7 - craters * 0.52 + grit * 0.25));

      const idx = (py * width + px) * 4;
      aData[idx] = Math.round(lerp(68, 176, tone));
      aData[idx + 1] = Math.round(lerp(62, 162, tone));
      aData[idx + 2] = Math.round(lerp(56, 146, tone));
      aData[idx + 3] = 255;

      const bByte = Math.round(bump * 255);
      bData[idx] = bByte;
      bData[idx + 1] = bByte;
      bData[idx + 2] = bByte;
      bData[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = 4;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = 4;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Builds a high-detail irregular rocky asteroid BufferGeometry with FBM lumps & crater pits.
 */
export function createIrregularAsteroidGeometry(seed = 13, detail = 2, squash = [1, 0.82, 0.94]) {
  const geom = new THREE.IcosahedronGeometry(1, detail);
  const pos = geom.attributes.position;
  const v = new THREE.Vector3();

  // Fixed crater centers on unit sphere for authentic impact basins
  const craters = [];
  for (let c = 0; c < 6; c++) {
    const u = hash3(c, seed, 3, 211) * Math.PI * 2;
    const p = Math.acos(2 * hash3(c, seed, 7, 307) - 1);
    craters.push({
      dir: new THREE.Vector3(
        Math.sin(p) * Math.cos(u),
        Math.cos(p),
        Math.sin(p) * Math.sin(u)
      ),
      radius: 0.28 + hash3(c, seed, 11, 409) * 0.24,
      depth: 0.1 + hash3(c, seed, 19, 503) * 0.09,
    });
  }

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    const lump = asteroidFbm3(v.x * 1.9, v.y * 1.9, v.z * 1.9, seed, 4);
    const fine = asteroidFbm3(v.x * 5.2, v.y * 5.2, v.z * 5.2, seed + 101, 3);
    let r = 0.72 + lump * 0.4 + (fine - 0.5) * 0.12;

    // Carve smooth crater bowls with slightly raised ejecta rims
    for (let c = 0; c < craters.length; c++) {
      const cr = craters[c];
      const angDist = Math.acos(Math.max(-1, Math.min(1, v.dot(cr.dir))));
      if (angDist < cr.radius) {
        const t = angDist / cr.radius;
        if (t < 0.78) {
          r -= cr.depth * (1 - (t / 0.78) * (t / 0.78));
        } else {
          const rim = Math.sin(((t - 0.78) / 0.22) * Math.PI);
          r += cr.depth * 0.22 * rim;
        }
      }
    }

    pos.setXYZ(
      i,
      v.x * r * squash[0],
      v.y * r * squash[1],
      v.z * r * squash[2]
    );
  }

  geom.computeVertexNormals();
  return geom;
}
