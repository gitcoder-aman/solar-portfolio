import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967295;
  };
}

function createSpiralGalaxyTexture(coreHex, armHex) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Soft galactic halo
  const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx);
  halo.addColorStop(0, coreHex);
  halo.addColorStop(0.2, armHex);
  halo.addColorStop(0.6, 'rgba(30, 58, 138, 0.08)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  // Subtle logarithmic spiral arms
  const rand = seededRandom(5512);
  ctx.save();
  ctx.translate(cx, cy);
  for (let arm = 0; arm < 2; arm++) {
    const baseAngle = arm * Math.PI;
    for (let i = 0; i < 160; i++) {
      const t = i / 160;
      const r = 6 + t * (cx - 18);
      const angle = baseAngle + t * 3.8 + (rand() - 0.5) * 0.45;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r * 0.52;
      const dotR = (1 - t * 0.65) * (1.2 + rand() * 3.2);
      ctx.fillStyle =
        t < 0.28
          ? `rgba(255, 244, 214, ${(1 - t) * 0.22})`
          : `rgba(147, 197, 253, ${(1 - t) * 0.14})`;
      ctx.beginPath();
      ctx.arc(x, y, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

const DUST_VERTEX_SHADER = `
  attribute float aSize;
  attribute float aAlpha;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.22 + position.x * 0.15) * 0.45;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (140.0 / max(-mvPosition.z, 1.0)), 1.0, 5.5);
    vAlpha = aAlpha * (0.78 + 0.22 * sin(uTime * 0.8 + position.z * 0.2));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const DUST_FRAGMENT_SHADER = `
  varying float vAlpha;
  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = pow(clamp(1.0 - dist * 2.0, 0.0, 1.0), 2.2);
    gl_FragColor = vec4(0.72, 0.82, 1.0, glow * vAlpha);
  }
`;

const METEOR_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const METEOR_FRAGMENT_SHADER = `
  uniform float uOpacity;
  uniform vec3 uHeadColor;
  uniform vec3 uTailColor;
  varying vec2 vUv;

  void main() {
    // Taper along length (vUv.x: 0 = tail, 1 = bright head)
    float lengthFade = pow(vUv.x, 2.2);
    float widthFade = 1.0 - abs(vUv.y - 0.5) * 2.0;
    widthFade = pow(max(widthFade, 0.0), 1.8);
    vec3 color = mix(uTailColor, uHeadColor, pow(vUv.x, 3.0));
    float alpha = lengthFade * widthFade * uOpacity;
    gl_FragColor = vec4(color, alpha);
  }
`;

const METEOR_COUNT = 5;

function resetMeteorState(m, rand, initialDelay = false) {
  const theta = rand() * Math.PI * 2;
  const radius = 82 + rand() * 58;
  const height = (rand() - 0.15) * 58;

  m.start.set(Math.cos(theta) * radius, height + 24, Math.sin(theta) * radius);
  m.dir
    .set(-Math.sin(theta) * 0.8 + (rand() - 0.5) * 0.45, -0.58 - rand() * 0.3, Math.cos(theta) * 0.8 + (rand() - 0.5) * 0.45)
    .normalize();
  m.speed = 46 + rand() * 28;
  m.duration = 0.85 + rand() * 0.55;
  m.elapsed = 0;
  m.cooldown = initialDelay ? 0.6 + rand() * 4.5 : 2.8 + rand() * 6.5;
  m.active = false;
}

export default function SpaceEffects({ dustCount = 380, reducedMotion = false }) {
  const dustMatRef = useRef(null);
  const dustGroupRef = useRef(null);
  const meteorRefs = useRef([]);
  const meteorMatRefs = useRef([]);

  const galaxyA = useMemo(
    () =>
      createSpiralGalaxyTexture(
        'rgba(255, 240, 210, 0.52)',
        'rgba(110, 155, 245, 0.22)'
      ),
    []
  );
  const galaxyB = useMemo(
    () =>
      createSpiralGalaxyTexture(
        'rgba(232, 224, 255, 0.42)',
        'rgba(147, 112, 219, 0.2)'
      ),
    []
  );

  const dustGeometry = useMemo(() => {
    const rand = seededRandom(77331);
    const positions = new Float32Array(dustCount * 3);
    const sizes = new Float32Array(dustCount);
    const alphas = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      const r = 8 + rand() * 58;
      const angle = rand() * Math.PI * 2;
      const y = (rand() + rand() - 1) * 11;
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * r;
      sizes[i] = 1.4 + rand() * 2.2;
      alphas[i] = 0.16 + rand() * 0.22;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geom.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    return geom;
  }, [dustCount]);

  useEffect(() => {
    return () => {
      galaxyA?.dispose();
      galaxyB?.dispose();
      dustGeometry.dispose();
    };
  }, [galaxyA, galaxyB, dustGeometry]);

  const dustUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: {
        value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1,
      },
    }),
    []
  );

  const meteorUniforms = useMemo(
    () =>
      Array.from({ length: METEOR_COUNT }, () => ({
        uOpacity: { value: 0 },
        uHeadColor: { value: new THREE.Color('#fff7e0') },
        uTailColor: { value: new THREE.Color('#60a5fa') },
      })),
    []
  );

  const meteorStatesRef = useRef(null);
  if (!meteorStatesRef.current) {
    const rand = seededRandom(314159);
    meteorStatesRef.current = Array.from({ length: METEOR_COUNT }, (_, idx) => {
      const m = {
        start: new THREE.Vector3(),
        dir: new THREE.Vector3(),
        speed: 55,
        duration: 1.1,
        elapsed: 0,
        cooldown: idx * 1.4,
        active: false,
        rand,
      };
      resetMeteorState(m, rand, true);
      // Fire one meteor fairly soon so visitors experience it early
      if (idx === 0) m.cooldown = 0.9;
      return m;
    });
  }

  const tempAxis = useMemo(() => new THREE.Vector3(1, 0, 0), []);
  const tempQuat = useMemo(() => new THREE.Quaternion(), []);

  useFrame(({ clock, gl }, delta) => {
    const dt = Math.min(delta, 0.1);

    if (dustMatRef.current) {
      dustMatRef.current.uniforms.uTime.value = reducedMotion ? 0 : clock.getElapsedTime();
      dustMatRef.current.uniforms.uPixelRatio.value = gl.getPixelRatio();
    }

    if (dustGroupRef.current && !reducedMotion) {
      dustGroupRef.current.rotation.y += 0.008 * dt;
    }

    const states = meteorStatesRef.current;
    for (let i = 0; i < states.length; i++) {
      const m = states[i];
      const mesh = meteorRefs.current[i];
      const shaderMat = meteorMatRefs.current[i];
      if (!mesh || !shaderMat) continue;

      if (reducedMotion) {
        shaderMat.uniforms.uOpacity.value = 0;
        continue;
      }

      if (!m.active) {
        m.cooldown -= dt;
        shaderMat.uniforms.uOpacity.value = 0;
        if (m.cooldown <= 0) {
          m.active = true;
          m.elapsed = 0;
        }
        continue;
      }

      m.elapsed += dt;
      const t = m.elapsed / m.duration;
      if (t >= 1) {
        resetMeteorState(m, m.rand, false);
        shaderMat.uniforms.uOpacity.value = 0;
        continue;
      }

      const travel = m.speed * m.elapsed;
      mesh.position.copy(m.start).addScaledVector(m.dir, travel);
      tempQuat.setFromUnitVectors(tempAxis, m.dir);
      mesh.quaternion.copy(tempQuat);

      // Smooth fade in and out
      const fade = Math.sin(t * Math.PI);
      shaderMat.uniforms.uOpacity.value = fade * 0.9;
    }
  });

  return (
    <group name="space-effects">
      {/* Distant subtle spiral galaxies */}
      <sprite position={[-195, 78, -210]} scale={[88, 54, 1]}>
        <spriteMaterial
          map={galaxyA}
          transparent
          opacity={0.48}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
      <sprite position={[215, -62, -175]} scale={[76, 48, 1]}>
        <spriteMaterial
          map={galaxyB}
          transparent
          opacity={0.42}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
      <sprite position={[14, 128, -238]} scale={[58, 34, 1]}>
        <spriteMaterial
          map={galaxyA}
          color="#fcd9a8"
          transparent
          opacity={0.34}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      {/* Subtle floating cosmic dust motes */}
      <points ref={dustGroupRef} geometry={dustGeometry} frustumCulled={false}>
        <shaderMaterial
          ref={dustMatRef}
          vertexShader={DUST_VERTEX_SHADER}
          fragmentShader={DUST_FRAGMENT_SHADER}
          uniforms={dustUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Shooting stars / occasional meteor trails */}
      {meteorUniforms.map((uniforms, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            meteorRefs.current[idx] = el;
          }}
          frustumCulled={false}
        >
          <planeGeometry args={[12.5, 0.34]} />
          <shaderMaterial
            ref={(el) => {
              meteorMatRefs.current[idx] = el;
            }}
            vertexShader={METEOR_VERTEX_SHADER}
            fragmentShader={METEOR_FRAGMENT_SHADER}
            uniforms={uniforms}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
}
