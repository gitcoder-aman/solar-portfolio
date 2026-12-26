import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const STAR_VERTEX_SHADER = `
  attribute float aSize;
  attribute float aBrightness;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vBrightness;

  void main() {
    vColor = color;
    float twinkle = 0.86 + 0.14 * sin(uTime * 1.1 + aPhase);
    vBrightness = aBrightness * twinkle;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (260.0 / max(-mvPosition.z, 1.0)), 1.5, 16.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const STAR_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vBrightness;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float core = smoothstep(0.3, 0.0, dist);
    float halo = pow(clamp(1.0 - dist * 2.0, 0.0, 1.0), 2.0) * 0.75;
    float alpha = clamp((core + halo) * vBrightness, 0.0, 1.0);

    gl_FragColor = vec4(vColor * (1.0 + core * 0.55), alpha);
  }
`;

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967295;
  };
}

export default function StarField({ count = 5600, reducedMotion = false }) {
  const pointsRef = useRef(null);
  const materialRef = useRef(null);

  const geometry = useMemo(() => {
    const rand = seededRandom(424242);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const brightness = new Float32Array(count);
    const phases = new Float32Array(count);

    // Realistic stellar color palette
    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#dce9ff'),
      new THREE.Color('#b8d4ff'),
      new THREE.Color('#fff2dc'),
      new THREE.Color('#ffdca8'),
    ];

    for (let i = 0; i < count; i++) {
      // Mix isotropic deep-space stars with a subtle tilted galactic plane band
      const isBand = i < count * 0.35;
      const radius = 150 + rand() * 190;
      const theta = rand() * Math.PI * 2;

      let phi;
      if (isBand) {
        // Concentrated around galactic equator with Gaussian-like scatter
        const scatter = (rand() + rand() + rand() - 1.5) * 0.28;
        phi = Math.PI * 0.5 + scatter;
      } else {
        phi = Math.acos(2 * rand() - 1);
      }

      let x = radius * Math.sin(phi) * Math.cos(theta);
      let y = radius * Math.cos(phi);
      let z = radius * Math.sin(phi) * Math.sin(theta);

      if (isBand) {
        // Tilt the galactic plane by ~28 degrees for diagonal cosmic depth
        const tilt = 0.49;
        const ny = y * Math.cos(tilt) - z * Math.sin(tilt);
        const nz = y * Math.sin(tilt) + z * Math.cos(tilt);
        y = ny;
        z = nz;
      }

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const c = palette[Math.floor(rand() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      const sizeRoll = rand();
      sizes[i] =
        sizeRoll > 0.95
          ? 5.5 + rand() * 3.5
          : sizeRoll > 0.72
          ? 3.0 + rand() * 2.2
          : 1.6 + rand() * 1.4;

      brightness[i] =
        sizeRoll > 0.94 ? 0.92 + rand() * 0.08 : 0.55 + rand() * 0.42;
      phases[i] = rand() * Math.PI * 2;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geom.setAttribute('aBrightness', new THREE.BufferAttribute(brightness, 1));
    geom.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return geom;
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: {
        value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1,
      },
    }),
    []
  );

  useFrame(({ clock, gl }, delta) => {
    const dt = Math.min(delta, 0.1);
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = reducedMotion ? 0 : clock.getElapsedTime();
      materialRef.current.uniforms.uPixelRatio.value = gl.getPixelRatio();
    }
    if (pointsRef.current && !reducedMotion) {
      pointsRef.current.rotation.y += 0.0035 * dt;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={STAR_VERTEX_SHADER}
        fragmentShader={STAR_FRAGMENT_SHADER}
        uniforms={uniforms}
        vertexColors
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
