import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

function createFlareDiscTexture(inner, mid, outer) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.35, mid);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStreakTexture() {
  const w = 256;
  const h = 32;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const gx = ctx.createLinearGradient(0, 0, w, 0);
  gx.addColorStop(0, 'rgba(255, 220, 150, 0)');
  gx.addColorStop(0.35, 'rgba(255, 224, 175, 0.22)');
  gx.addColorStop(0.5, 'rgba(255, 248, 225, 0.65)');
  gx.addColorStop(0.65, 'rgba(180, 215, 255, 0.22)');
  gx.addColorStop(1, 'rgba(120, 175, 255, 0)');
  ctx.fillStyle = gx;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'destination-in';
  const gy = ctx.createLinearGradient(0, 0, 0, h);
  gy.addColorStop(0, 'rgba(0,0,0,0)');
  gy.addColorStop(0.5, 'rgba(0,0,0,1)');
  gy.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gy;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Lightweight subtle cinematic lens flare originating from the Sun.
 * Avoids heavy post-processing passes while adding authentic optical depth.
 */
export default function SolarLensFlare({ enabled = true }) {
  const { camera } = useThree();
  const groupRef = useRef(null);
  const spriteRefs = useRef([]);

  const streakTex = useMemo(() => createStreakTexture(), []);
  const warmOrbTex = useMemo(
    () => createFlareDiscTexture('rgba(255,244,200,0.45)', 'rgba(255,180,95,0.16)', 'rgba(255,140,40,0)'),
    []
  );
  const coolOrbTex = useMemo(
    () => createFlareDiscTexture('rgba(165,215,255,0.28)', 'rgba(110,165,255,0.1)', 'rgba(80,120,255,0)'),
    []
  );

  useEffect(() => {
    return () => {
      streakTex.dispose();
      warmOrbTex.dispose();
      coolOrbTex.dispose();
    };
  }, [streakTex, warmOrbTex, coolOrbTex]);

  const originRef = useRef(new THREE.Vector3(0, 0, 0));
  const projectedRef = useRef(new THREE.Vector3());
  const flareWorldRef = useRef(new THREE.Vector3());
  const ndcRef = useRef(new THREE.Vector3());

  const elements = useMemo(
    () => [
      { mult: 0.0, scale: [18, 1.45, 1], tex: 'streak', baseOpacity: 0.24 },
      { mult: -0.28, scale: [2.2, 2.2, 1], tex: 'warm', baseOpacity: 0.14 },
      { mult: -0.58, scale: [1.3, 1.3, 1], tex: 'cool', baseOpacity: 0.13 },
      { mult: -0.92, scale: [3.2, 3.2, 1], tex: 'cool', baseOpacity: 0.09 },
    ],
    []
  );

  useFrame(() => {
    if (!enabled || !groupRef.current) return;

    projectedRef.current.copy(originRef.current).project(camera);
    const { x, y, z } = projectedRef.current;

    // Hide cleanly if Sun is behind camera or off-screen
    const inFront = z > -1 && z < 1;
    const edgeDist = Math.max(Math.abs(x), Math.abs(y));
    const vis = inFront ? THREE.MathUtils.clamp((1.05 - edgeDist) * 1.4, 0, 1) : 0;

    // Subtle distance fade so extreme close-ups of the Sun aren't flooded
    const camDist = camera.position.length();
    const distFade = THREE.MathUtils.clamp((camDist - 12) / 28, 0.18, 1.0);
    const strength = vis * distFade;

    for (let i = 0; i < elements.length; i++) {
      const sprite = spriteRefs.current[i];
      if (!sprite) continue;
      const el = elements[i];

      if (strength < 0.01) {
        sprite.visible = false;
        continue;
      }

      sprite.visible = true;
      sprite.material.opacity = el.baseOpacity * strength;

      if (el.mult === 0) {
        sprite.position.set(0, 0, 0);
        sprite.scale.set(el.scale[0] * (0.65 + 0.35 * distFade), el.scale[1], 1);
      } else {
        ndcRef.current.set(x * el.mult, y * el.mult, z);
        flareWorldRef.current.copy(ndcRef.current).unproject(camera);
        // Pull ghost orb partway along ray so it always renders cleanly inside camera far plane
        const dir = flareWorldRef.current.sub(camera.position).normalize();
        sprite.position.copy(camera.position).addScaledVector(dir, 36);
        sprite.scale.set(el.scale[0], el.scale[1], 1);
      }
    }
  });

  if (!enabled) return null;

  return (
    <group ref={groupRef} name="solar-lens-flare">
      {elements.map((el, idx) => (
        <sprite
          key={idx}
          ref={(node) => {
            spriteRefs.current[idx] = node;
          }}
          renderOrder={10}
        >
          <spriteMaterial
            map={el.tex === 'streak' ? streakTex : el.tex === 'warm' ? warmOrbTex : coolOrbTex}
            transparent
            opacity={0}
            depthTest={false}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ))}
    </group>
  );
}
