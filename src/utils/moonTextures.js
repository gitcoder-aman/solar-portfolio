import * as THREE from 'three';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967295;
  };
}

function drawCraters(ctx, w, h, rand, count, minR, maxR, darkCol, rimCol) {
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = minR + rand() * (maxR - minR);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = darkCol;
    ctx.fill();
    ctx.lineWidth = Math.max(0.6, r * 0.14);
    ctx.strokeStyle = rimCol;
    ctx.stroke();
  }
}

const moonTexCache = new Map();

/**
 * Generates high-contrast, scientifically inspired procedural canvas maps
 * for planetary moons (Io, Europa, Ganymede, Callisto, Titan, Enceladus, Rhea, Dione, Triton)
 * and a fast fallback for Earth's Moon while 2k_moon.jpg loads.
 */
export function getMoonTexture(moonId) {
  if (typeof document === 'undefined') return null;
  if (moonTexCache.has(moonId)) return moonTexCache.get(moonId);

  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(
    Array.from(moonId).reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 17)
  );

  switch (moonId) {
    case 'io': {
      // Volcanic sulfur yellows, amber patches, dark calderas
      ctx.fillStyle = '#d7b849';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 65; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 6 + rand() * 24;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const palette = [
          'rgba(225, 130, 32, 0.55)',
          'rgba(245, 224, 96, 0.5)',
          'rgba(148, 86, 28, 0.45)',
          'rgba(255, 248, 190, 0.35)',
        ];
        g.addColorStop(0, palette[Math.floor(rand() * palette.length)]);
        g.addColorStop(1, 'rgba(215, 184, 73, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      drawCraters(ctx, w, h, rand, 32, 1.5, 5.5, 'rgba(46, 26, 14, 0.85)', 'rgba(248, 185, 62, 0.45)');
      break;
    }

    case 'europa': {
      // Bright water ice crossed by reddish-brown tectonic lineae cracks
      ctx.fillStyle = '#d9d4cb';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 24; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 10 + rand() * 26;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(182, 152, 126, 0.25)');
        g.addColorStop(1, 'rgba(217, 212, 203, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      ctx.lineCap = 'round';
      for (let i = 0; i < 42; i++) {
        ctx.beginPath();
        ctx.strokeStyle =
          rand() > 0.4 ? 'rgba(142, 92, 62, 0.46)' : 'rgba(116, 86, 68, 0.35)';
        ctx.lineWidth = 0.6 + rand() * 1.4;
        const sx = rand() * w;
        const sy = rand() * h;
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(
          sx + (rand() - 0.5) * 90,
          sy + (rand() - 0.5) * 45,
          sx + (rand() - 0.5) * 160,
          sy + (rand() - 0.5) * 70
        );
        ctx.stroke();
      }
      break;
    }

    case 'ganymede': {
      // Dark ancient regions + pale grooved icy plains
      ctx.fillStyle = '#8b8378';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 36; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 12 + rand() * 34;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, rand() > 0.5 ? 'rgba(66, 60, 52, 0.65)' : 'rgba(196, 190, 178, 0.5)');
        g.addColorStop(1, 'rgba(139, 131, 120, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      drawCraters(ctx, w, h, rand, 65, 1.5, 6.5, 'rgba(64, 58, 52, 0.5)', 'rgba(215, 210, 198, 0.45)');
      break;
    }

    case 'callisto': {
      // Dark heavily cratered crust speckled with bright icy impacts
      ctx.fillStyle = '#534c46';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 30; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(38, 34, 32, 0.4)' : 'rgba(98, 90, 82, 0.32)';
        ctx.beginPath();
        ctx.arc(rand() * w, rand() * h, 8 + rand() * 26, 0, Math.PI * 2);
        ctx.fill();
      }
      drawCraters(ctx, w, h, rand, 120, 1.2, 5.2, 'rgba(40, 36, 34, 0.62)', 'rgba(198, 196, 188, 0.6)');
      break;
    }

    case 'titan': {
      // Thick golden-orange atmospheric haze bands
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#a66524');
      grad.addColorStop(0.28, '#cf8934');
      grad.addColorStop(0.55, '#dfa144');
      grad.addColorStop(0.82, '#c87f2d');
      grad.addColorStop(1, '#96561d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = `rgba(255, 212, 130, ${0.06 + rand() * 0.08})`;
        ctx.fillRect(0, rand() * h, w, 3 + rand() * 10);
      }
      break;
    }

    case 'enceladus': {
      // High-albedo bright icy moon with faint cyan-blue south polar tiger stripes
      ctx.fillStyle = '#e6eef5';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 18; i++) {
        ctx.strokeStyle = 'rgba(118, 178, 224, 0.42)';
        ctx.lineWidth = 0.8 + rand() * 1.1;
        ctx.beginPath();
        const y = h * (0.68 + rand() * 0.24);
        ctx.moveTo(rand() * w * 0.4, y);
        ctx.quadraticCurveTo(w * 0.5, y + (rand() - 0.5) * 14, w * (0.6 + rand() * 0.4), y + (rand() - 0.5) * 10);
        ctx.stroke();
      }
      drawCraters(ctx, w, h, rand, 24, 1.2, 4.0, 'rgba(176, 194, 212, 0.35)', 'rgba(255, 255, 255, 0.7)');
      break;
    }

    case 'rhea':
    case 'dione': {
      // Icy cratered gray satellites with bright fracture wisps
      ctx.fillStyle = moonId === 'rhea' ? '#b8b6b0' : '#c6c9cc';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 22; i++) {
        ctx.strokeStyle = 'rgba(242, 246, 250, 0.38)';
        ctx.lineWidth = 0.7 + rand() * 1.2;
        ctx.beginPath();
        const x = rand() * w;
        const y = rand() * h;
        ctx.moveTo(x, y);
        ctx.lineTo(x + (rand() - 0.5) * 70, y + (rand() - 0.5) * 35);
        ctx.stroke();
      }
      drawCraters(ctx, w, h, rand, 72, 1.4, 5.5, 'rgba(92, 92, 96, 0.45)', 'rgba(244, 244, 246, 0.5)');
      break;
    }

    case 'triton': {
      // Pale pinkish-beige icy crust with nitrogen frost & cantaloupe dimples
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#c8bfc2');
      g.addColorStop(0.55, '#b6a5a2');
      g.addColorStop(1, '#dfd2d0');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 55; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(130, 108, 104, 0.28)' : 'rgba(242, 232, 230, 0.3)';
        ctx.beginPath();
        ctx.arc(rand() * w, rand() * h, 4 + rand() * 14, 0, Math.PI * 2);
        ctx.fill();
      }
      drawCraters(ctx, w, h, rand, 28, 1.5, 4.5, 'rgba(84, 68, 66, 0.42)', 'rgba(240, 224, 220, 0.4)');
      break;
    }

    default: {
      // Earth's Moon fallback while 2k_moon.jpg finishes loading
      ctx.fillStyle = '#9ca1a8';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = 'rgba(72, 76, 84, 0.38)';
        ctx.beginPath();
        ctx.arc(rand() * w, rand() * h, 10 + rand() * 28, 0, Math.PI * 2);
        ctx.fill();
      }
      drawCraters(ctx, w, h, rand, 75, 1.5, 6.2, 'rgba(74, 76, 82, 0.55)', 'rgba(218, 222, 228, 0.48)');
      break;
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  moonTexCache.set(moonId, texture);
  return texture;
}
