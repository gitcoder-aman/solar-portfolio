import * as THREE from 'three';

/**
 * Deterministic 3D hash returning [0, 1].
 * Operating in 3D spherical coordinates avoids equirectangular UV seams and polar pinching.
 */
function hash3(ix, iy, iz, seed) {
  let n = ix * 374761393 + iy * 668265263 + iz * 2147483647 + seed * 1597334677;
  n = (n ^ (n >> 13)) * 1274126177;
  n = n ^ (n >> 16);
  return (n >>> 0) / 4294967295;
}

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function valueNoise3D(x, y, z, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);

  const fx = smoothstep(x - ix);
  const fy = smoothstep(y - iy);
  const fz = smoothstep(z - iz);

  const c000 = hash3(ix, iy, iz, seed);
  const c100 = hash3(ix + 1, iy, iz, seed);
  const c010 = hash3(ix, iy + 1, iz, seed);
  const c110 = hash3(ix + 1, iy + 1, iz, seed);
  const c001 = hash3(ix, iy, iz + 1, seed);
  const c101 = hash3(ix + 1, iy, iz + 1, seed);
  const c011 = hash3(ix, iy + 1, iz + 1, seed);
  const c111 = hash3(ix + 1, iy + 1, iz + 1, seed);

  const x00 = lerp(c000, c100, fx);
  const x10 = lerp(c010, c110, fx);
  const x01 = lerp(c001, c101, fx);
  const x11 = lerp(c011, c111, fx);

  return lerp(lerp(x00, x10, fy), lerp(x01, x11, fy), fz);
}

function fbm3D(x, y, z, seed, octaves = 5, lacunarity = 2.05, gain = 0.5) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise3D(x * freq, y * freq, z * freq, seed + i * 31);
    norm += amp;
    amp *= gain;
    freq *= lacunarity;
  }
  return sum / norm;
}

function ridgedFbm3D(x, y, z, seed, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    const n = valueNoise3D(x * freq, y * freq, z * freq, seed + i * 47);
    const ridge = 1 - Math.abs(n * 2 - 1);
    sum += amp * ridge * ridge;
    norm += amp;
    amp *= 0.5;
    freq *= 2.1;
  }
  return sum / norm;
}

function createCanvasTexture(width, height, painter, isColor = true) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const imgData = ctx.createImageData(width, height);
  painter(imgData.data, width, height);
  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 4;
  if (isColor) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }
  texture.needsUpdate = true;
  return texture;
}

function createSphereDualTextures(width, height, pixelShader, withRoughness = false) {
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null, roughnessMap: null };
  }
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const colorCtx = colorCanvas.getContext('2d');
  if (!colorCtx) {
    return { map: null, bumpMap: null, roughnessMap: null };
  }
  const colorImg = colorCtx.createImageData(width, height);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d');
  if (!bumpCtx) {
    return { map: null, bumpMap: null, roughnessMap: null };
  }
  const bumpImg = bumpCtx.createImageData(width, height);

  let roughCanvas = null;
  let roughCtx = null;
  let roughImg = null;
  if (withRoughness) {
    roughCanvas = document.createElement('canvas');
    roughCanvas.width = width;
    roughCanvas.height = height;
    roughCtx = roughCanvas.getContext('2d');
    roughImg = roughCtx.createImageData(width, height);
  }

  const cData = colorImg.data;
  const bData = bumpImg.data;
  const rData = roughImg ? roughImg.data : null;
  const out = [0, 0, 0, 0.5, 0.7]; // r, g, b, height, roughness

  for (let py = 0; py < height; py++) {
    const v = (py + 0.5) / height;
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);
    const lat = 1 - Math.abs(cosPhi); // 1 at equator, 0 at poles

    for (let px = 0; px < width; px++) {
      const u = (px + 0.5) / width;
      const theta = u * Math.PI * 2;
      const sx = Math.cos(theta) * sinPhi;
      const sy = cosPhi;
      const sz = Math.sin(theta) * sinPhi;

      pixelShader(sx, sy, sz, lat, theta, out);

      const idx = (py * width + px) * 4;
      cData[idx] = clamp(Math.round(out[0]), 0, 255);
      cData[idx + 1] = clamp(Math.round(out[1]), 0, 255);
      cData[idx + 2] = clamp(Math.round(out[2]), 0, 255);
      cData[idx + 3] = 255;

      const bumpByte = clamp(Math.round(out[3] * 255), 0, 255);
      bData[idx] = bumpByte;
      bData[idx + 1] = bumpByte;
      bData[idx + 2] = bumpByte;
      bData[idx + 3] = 255;

      if (rData) {
        const roughByte = clamp(Math.round(out[4] * 255), 0, 255);
        rData[idx] = roughByte;
        rData[idx + 1] = roughByte;
        rData[idx + 2] = roughByte;
        rData[idx + 3] = 255;
      }
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = 4;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = 4;

  let roughnessMap = null;
  if (roughCtx) {
    roughCtx.putImageData(roughImg, 0, 0);
    roughnessMap = new THREE.CanvasTexture(roughCanvas);
    roughnessMap.wrapS = THREE.RepeatWrapping;
    roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
    roughnessMap.anisotropy = 4;
  }

  return { map, bumpMap, roughnessMap };
}

export function createSunTexture() {
  return createCanvasTexture(512, 256, (data, width, height) => {
    for (let py = 0; py < height; py++) {
      const phi = ((py + 0.5) / height) * Math.PI;
      const sinPhi = Math.sin(phi);
      const cosPhi = Math.cos(phi);

      for (let px = 0; px < width; px++) {
        const theta = ((px + 0.5) / width) * Math.PI * 2;
        const sx = Math.cos(theta) * sinPhi;
        const sy = cosPhi;
        const sz = Math.sin(theta) * sinPhi;

        const base = fbm3D(sx * 4.5, sy * 4.5, sz * 4.5, 11, 5);
        const granules = fbm3D(sx * 16.0, sy * 16.0, sz * 16.0, 29, 3);
        const filaments = ridgedFbm3D(sx * 6.5, sy * 6.5, sz * 6.5, 73, 4);
        const sunspotMask = fbm3D(sx * 3.2, sy * 3.2, sz * 3.2, 101, 3);

        let heat = base * 0.5 + granules * 0.3 + filaments * 0.28;
        if (sunspotMask < 0.32) {
          const spotDepth = (0.32 - sunspotMask) / 0.32;
          heat -= spotDepth * 0.48;
        }
        heat = clamp(heat, 0.05, 1.0);

        const idx = (py * width + px) * 4;
        data[idx] = clamp(Math.round(lerp(235, 255, Math.pow(heat, 0.45))), 0, 255);
        data[idx + 1] = clamp(Math.round(lerp(122, 244, Math.pow(heat, 0.9))), 0, 255);
        data[idx + 2] = clamp(Math.round(lerp(18, 175, Math.pow(heat, 1.9))), 0, 255);
        data[idx + 3] = 255;
      }
    }
  });
}

export function createPlanetTextures(planetId) {
  switch (planetId) {
    case 'mercury':
      return createSphereDualTextures(384, 192, (sx, sy, sz, _lat, _t, out) => {
        const macro = fbm3D(sx * 3.2, sy * 3.2, sz * 3.2, 101, 4);
        const craters = ridgedFbm3D(sx * 10.5, sy * 10.5, sz * 10.5, 211, 4);
        const fine = fbm3D(sx * 22, sy * 22, sz * 22, 307, 3);
        const tone = macro * 0.45 + (1 - craters) * 0.35 + fine * 0.2;

        out[0] = lerp(96, 178, tone);
        out[1] = lerp(91, 169, tone);
        out[2] = lerp(86, 158, tone);
        out[3] = clamp(0.65 - craters * 0.45 + fine * 0.2, 0, 1);
      });

    case 'venus':
      return createSphereDualTextures(384, 192, (sx, sy, sz, _lat, _t, out) => {
        const warp = fbm3D(sx * 2.5, sy * 4.5, sz * 2.5, 401, 4) * 0.65;
        const bands = Math.sin((sy * 5.2 + warp) * Math.PI) * 0.5 + 0.5;
        const swirls = fbm3D(sx * 5.0 + warp, sy * 8.0, sz * 5.0 - warp, 419, 4);
        const blend = bands * 0.48 + swirls * 0.52;

        out[0] = lerp(176, 240, blend);
        out[1] = lerp(132, 206, blend);
        out[2] = lerp(74, 146, blend);
        out[3] = blend * 0.5 + 0.25;
      });

    case 'earth': {
      const dual = createSphereDualTextures(
        512,
        256,
        (sx, sy, sz, _lat, _t, out) => {
          const cont = fbm3D(sx * 2.4, sy * 2.4, sz * 2.4, 503, 5);
          const detail = fbm3D(sx * 8.0, sy * 8.0, sz * 8.0, 521, 4);
          const ridge = ridgedFbm3D(sx * 7.5, sy * 7.5, sz * 7.5, 547, 3);
          const elevation = cont * 0.72 + detail * 0.28;
          const absLat = Math.abs(sy);

          const iceThreshold = 0.84 - detail * 0.08;
          if (absLat > iceThreshold) {
            out[0] = 236;
            out[1] = 243;
            out[2] = 249;
            out[3] = 0.62;
            out[4] = 0.75;
            return;
          }

          if (elevation < 0.515) {
            // Deep ocean to continental shelf
            const depth = clamp(elevation / 0.515, 0, 1);
            const shallow = Math.pow(depth, 5.0);
            out[0] = lerp(9, 38, shallow);
            out[1] = lerp(34, 118, shallow);
            out[2] = lerp(88, 176, shallow);
            out[3] = 0.15;
            out[4] = 0.22; // Glossy ocean
          } else {
            // Land biomes
            const landH = clamp((elevation - 0.515) / 0.485, 0, 1);
            const aridity = fbm3D(sx * 4.2 + 2, sy * 4.2, sz * 4.2, 577, 3);
            const desertBelt = Math.max(0, 1 - Math.abs(absLat - 0.34) * 3.8) * aridity;

            let r = lerp(42, 88, landH);
            let g = lerp(104, 128, landH);
            let b = lerp(44, 62, landH);

            // Arid ochre regions
            r = lerp(r, 186, clamp(desertBelt * 1.4, 0, 0.85));
            g = lerp(g, 160, clamp(desertBelt * 1.4, 0, 0.85));
            b = lerp(b, 112, clamp(desertBelt * 1.4, 0, 0.85));

            // Mountain peaks
            if (landH > 0.42 || ridge > 0.66) {
              const rock = clamp((landH - 0.35) * 1.6 + (ridge - 0.6) * 0.8, 0, 1);
              r = lerp(r, 148, rock);
              g = lerp(g, 144, rock);
              b = lerp(b, 138, rock);
            }

            out[0] = r;
            out[1] = g;
            out[2] = b;
            out[3] = clamp(0.35 + landH * 0.45 + ridge * 0.2, 0.3, 1);
            out[4] = 0.88; // Matte land
          }
        },
        true
      );

      const cloudMap = createCanvasTexture(512, 256, (data, width, height) => {
        for (let py = 0; py < height; py++) {
          const phi = ((py + 0.5) / height) * Math.PI;
          const sinPhi = Math.sin(phi);
          const cosPhi = Math.cos(phi);
          for (let px = 0; px < width; px++) {
            const theta = ((px + 0.5) / width) * Math.PI * 2;
            const sx = Math.cos(theta) * sinPhi;
            const sy = cosPhi;
            const sz = Math.sin(theta) * sinPhi;

            const swirl = fbm3D(sx * 3.0, sy * 3.0, sz * 3.0, 613, 4);
            const wisp = fbm3D(sx * 7.5 + swirl, sy * 9.0, sz * 7.5 - swirl, 631, 4);
            const density = clamp((wisp - 0.49) * 3.6, 0, 1);

            const idx = (py * width + px) * 4;
            data[idx] = 246;
            data[idx + 1] = 250;
            data[idx + 2] = 255;
            data[idx + 3] = Math.round(density * 210);
          }
        }
      });

      return { ...dual, cloudMap };
    }

    case 'mars':
      return createSphereDualTextures(384, 192, (sx, sy, sz, _lat, _t, out) => {
        const regions = fbm3D(sx * 2.8, sy * 2.8, sz * 2.8, 701, 4);
        const craters = ridgedFbm3D(sx * 11.0, sy * 11.0, sz * 11.0, 719, 4);
        const dust = fbm3D(sx * 16.0, sy * 16.0, sz * 16.0, 733, 3);
        const absLat = Math.abs(sy);

        if (absLat > 0.9 - dust * 0.05) {
          out[0] = 232;
          out[1] = 226;
          out[2] = 222;
          out[3] = 0.72;
          return;
        }

        const darkBasalt = clamp((regions - 0.35) * 1.8, 0, 1);
        out[0] = lerp(118, 208, darkBasalt) + (dust - 0.5) * 26;
        out[1] = lerp(56, 108, darkBasalt) + (dust - 0.5) * 18;
        out[2] = lerp(38, 66, darkBasalt) + (dust - 0.5) * 12;
        out[3] = clamp(0.55 - craters * 0.3 + dust * 0.25, 0, 1);
      });

    case 'jupiter':
      return createSphereDualTextures(512, 256, (sx, sy, sz, _lat, theta, out) => {
        const turb = fbm3D(sx * 4.5, sy * 10.0, sz * 4.5, 809, 5) * 0.26;
        const fineTurb = fbm3D(sx * 12.0, sy * 22.0, sz * 12.0, 827, 4) * 0.08;
        const bandCoord = sy * 10.5 + turb + fineTurb;
        const zone = Math.sin(bandCoord * Math.PI);
        const subBand = Math.cos(bandCoord * Math.PI * 2.4 + turb * 4.0) * 0.5 + 0.5;

        // Palette blending creamy zones and russet belts
        const t = clamp(zone * 0.5 + 0.5, 0, 1);
        let r = lerp(164, 232, t);
        let g = lerp(116, 208, t);
        let b = lerp(82, 174, t);

        // Subtle warm ochre & slate accents
        r = lerp(r, 198, subBand * 0.24);
        g = lerp(g, 148, subBand * 0.24);
        b = lerp(b, 104, subBand * 0.24);

        // Great Red Spot around southern tropical latitude
        const dLat = (sy + 0.34) / 0.14;
        let dLon = theta - 2.3;
        if (dLon > Math.PI) dLon -= Math.PI * 2;
        if (dLon < -Math.PI) dLon += Math.PI * 2;
        dLon /= 0.34;
        const spotDist = Math.sqrt(dLat * dLat + dLon * dLon);
        if (spotDist < 1.0) {
          const spotFactor = smoothstep(1 - spotDist);
          const swirl = fbm3D(sx * 18, sy * 18, sz * 18, 853, 3);
          r = lerp(r, 206 + swirl * 24, spotFactor * 0.88);
          g = lerp(g, 92 + swirl * 18, spotFactor * 0.88);
          b = lerp(b, 64 + swirl * 12, spotFactor * 0.88);
        }

        // Polar darkening
        const pole = clamp((Math.abs(sy) - 0.72) / 0.28, 0, 1);
        r = lerp(r, 128, pole * 0.45);
        g = lerp(g, 118, pole * 0.45);
        b = lerp(b, 108, pole * 0.45);

        out[0] = r;
        out[1] = g;
        out[2] = b;
        out[3] = 0.4 + t * 0.25;
      });

    case 'saturn':
      return createSphereDualTextures(512, 256, (sx, sy, sz, _lat, _t, out) => {
        const turb = fbm3D(sx * 3.8, sy * 9.0, sz * 3.8, 907, 4) * 0.12;
        const band = Math.sin((sy * 12.0 + turb) * Math.PI) * 0.5 + 0.5;
        const subtle = Math.cos((sy * 24.0 - turb * 2.0) * Math.PI) * 0.5 + 0.5;
        const mix = band * 0.7 + subtle * 0.3;

        let r = lerp(194, 236, mix);
        let g = lerp(172, 214, mix);
        let b = lerp(132, 168, mix);

        const pole = clamp((Math.abs(sy) - 0.74) / 0.26, 0, 1);
        r = lerp(r, 146, pole * 0.45);
        g = lerp(g, 148, pole * 0.45);
        b = lerp(b, 134, pole * 0.45);

        out[0] = r;
        out[1] = g;
        out[2] = b;
        out[3] = 0.45 + mix * 0.15;
      });

    case 'uranus':
      return createSphereDualTextures(384, 192, (sx, sy, sz, _lat, _t, out) => {
        const haze = fbm3D(sx * 3.0, sy * 7.0, sz * 3.0, 1009, 3) * 0.1;
        const band = Math.sin((sy * 6.5 + haze) * Math.PI) * 0.5 + 0.5;
        out[0] = lerp(136, 178, band);
        out[1] = lerp(206, 232, band);
        out[2] = lerp(216, 236, band);
        out[3] = 0.45 + band * 0.1;
      });

    case 'neptune':
      return createSphereDualTextures(384, 192, (sx, sy, sz, _lat, theta, out) => {
        const turb = fbm3D(sx * 4.0, sy * 9.0, sz * 4.0, 1103, 4) * 0.16;
        const band = Math.sin((sy * 9.0 + turb) * Math.PI) * 0.5 + 0.5;
        const cirrus = fbm3D(sx * 10.0, sy * 22.0, sz * 10.0, 1129, 3);

        let r = lerp(38, 72, band);
        let g = lerp(74, 128, band);
        let b = lerp(176, 228, band);

        // High-altitude bright methane streaks
        if (cirrus > 0.67) {
          const streak = clamp((cirrus - 0.67) * 4.2, 0, 0.65);
          r = lerp(r, 196, streak);
          g = lerp(g, 222, streak);
          b = lerp(b, 252, streak);
        }

        // Great Dark Spot
        const dLat = (sy + 0.25) / 0.12;
        let dLon = theta - 3.6;
        if (dLon > Math.PI) dLon -= Math.PI * 2;
        if (dLon < -Math.PI) dLon += Math.PI * 2;
        dLon /= 0.25;
        const spotDist = Math.sqrt(dLat * dLat + dLon * dLon);
        if (spotDist < 1.0) {
          const spot = smoothstep(1 - spotDist);
          r = lerp(r, 24, spot * 0.7);
          g = lerp(g, 48, spot * 0.7);
          b = lerp(b, 134, spot * 0.7);
        }

        out[0] = r;
        out[1] = g;
        out[2] = b;
        out[3] = 0.42 + band * 0.18;
      });

    default:
      return createSphereDualTextures(256, 128, (_sx, _sy, _sz, _l, _t, out) => {
        out[0] = 180;
        out[1] = 180;
        out[2] = 180;
        out[3] = 0.5;
      });
  }
}

/**
 * Generates radial ring texture for Saturn with C, B, Cassini Division, A, and F rings.
 */
export function createSaturnRingTexture() {
  const width = 1024;
  const height = 32;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  for (let px = 0; px < width; px++) {
    const r = px / (width - 1); // 0 = inner edge, 1 = outer edge

    let alpha = 0;
    let cr = 212;
    let cg = 194;
    let cb = 160;

    // Fine concentric ripple pattern
    const ripple =
      Math.sin(r * 190) * 0.12 +
      Math.sin(r * 430) * 0.08 +
      Math.cos(r * 95) * 0.1;

    if (r < 0.08) {
      // Inner C ring fade-in
      alpha = smoothstep(r / 0.08) * 0.22;
      cr = 160;
      cg = 148;
      cb = 128;
    } else if (r < 0.24) {
      // C Ring (dusky translucent)
      alpha = 0.25 + ripple * 0.15;
      cr = 168;
      cg = 154;
      cb = 132;
    } else if (r < 0.56) {
      // B Ring (bright, dense)
      const bProgress = (r - 0.24) / 0.32;
      alpha = 0.78 + Math.sin(bProgress * Math.PI) * 0.16 + ripple * 0.12;
      cr = 232 + ripple * 18;
      cg = 214 + ripple * 16;
      cb = 178 + ripple * 14;
    } else if (r < 0.635) {
      // Cassini Division (dark gap)
      alpha = 0.04;
      cr = 110;
      cg = 100;
      cb = 88;
    } else if (r < 0.89) {
      // A Ring
      const encke = Math.abs(r - 0.825) < 0.01 ? 0.12 : 1.0;
      alpha = (0.56 + ripple * 0.12) * encke;
      cr = 214 + ripple * 14;
      cg = 198 + ripple * 12;
      cb = 168 + ripple * 10;
    } else if (r < 0.93) {
      // Roche Division
      alpha = 0.03;
    } else if (r < 0.965) {
      // F Ring (thin outer strand)
      const fDist = 1 - Math.abs(r - 0.948) / 0.018;
      alpha = Math.max(0, fDist) * 0.48;
      cr = 224;
      cg = 210;
      cb = 184;
    } else {
      alpha = 0;
    }

    const finalAlpha = clamp(Math.round(alpha * 255), 0, 255);
    const rr = clamp(Math.round(cr), 0, 255);
    const gg = clamp(Math.round(cg), 0, 255);
    const bb = clamp(Math.round(cb), 0, 255);

    for (let py = 0; py < height; py++) {
      const idx = (py * width + px) * 4;
      data[idx] = rr;
      data[idx + 1] = gg;
      data[idx + 2] = bb;
      data[idx + 3] = finalAlpha;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Soft radial sprite texture for glowing stars and subtle nebula layers.
 */
export function createGlowSpriteTexture(innerStop = 0.0, midStop = 0.35) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;

  const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
  grad.addColorStop(innerStop, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(midStop, 'rgba(255, 255, 255, 0.45)');
  grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.08)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
