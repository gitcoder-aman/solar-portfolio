import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SUN_CONFIG } from '../data/planets';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967295;
  };
}

// ---------------------------------------------------------------------------
// 1. Curved Solar Flare / Magnetic Prominence Loop Shader
// ---------------------------------------------------------------------------
const FLARE_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FLARE_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uLife;
  uniform float uSeed;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    // Plasma flowing from footpoint -> apex -> footpoint along vUv.x
    float flowA = noise(vec2(vUv.x * 7.0 - uTime * 1.15 + uSeed, vUv.y * 5.0));
    float flowB = noise(vec2(vUv.x * 14.0 + uTime * 0.72 - uSeed, vUv.y * 9.0 + uTime * 0.35));
    float plasma = flowA * 0.6 + flowB * 0.4;

    // Fade gently at both footpoints and peak along the energetic arch
    float archMask = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);

    // Hot filament core facing camera, fiery orange outer rim
    float core = pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 1.5);
    float heat = clamp(core * 0.65 + plasma * 0.55, 0.0, 1.0);

    vec3 deepRed = vec3(0.92, 0.2, 0.03);
    vec3 brightOrange = vec3(1.0, 0.52, 0.08);
    vec3 solarYellow = vec3(1.0, 0.88, 0.36);
    vec3 plasmaWhite = vec3(1.0, 0.98, 0.9);

    vec3 col = mix(deepRed, brightOrange, smoothstep(0.15, 0.45, heat));
    col = mix(col, solarYellow, smoothstep(0.45, 0.74, heat));
    col = mix(col, plasmaWhite, smoothstep(0.76, 0.98, heat));

    float alpha = archMask * (0.28 + 0.72 * plasma) * (0.35 + 0.65 * core) * uLife;
    gl_FragColor = vec4(col * (1.15 + heat * 0.55), clamp(alpha, 0.0, 0.92));
  }
`;

// ---------------------------------------------------------------------------
// 2. Localized Solar Heat-Wave Shimmer Distortion Shell
// ---------------------------------------------------------------------------
const HEAT_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalDir;

  void main() {
    vLocalDir = normalize(position);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const HEAT_FRAGMENT_SHADER = `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalDir;

  float hhash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float hnoise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hhash(i + vec3(0,0,0)), hhash(i + vec3(1,0,0)), f.x),
          mix(hhash(i + vec3(0,1,0)), hhash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hhash(i + vec3(0,0,1)), hhash(i + vec3(1,0,1)), f.x),
          mix(hhash(i + vec3(0,1,1)), hhash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    // BackSide radial falloff: 1.0 behind the Sun's limb, smoothly 0.0 at outer edge
    float radial = clamp(-dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float envelope = pow(radial, 2.3) * smoothstep(0.0, 0.35, radial);

    // Pole-free 3D animated thermal distortion waves rising outward
    vec3 p = normalize(vLocalDir);
    float n1 = hnoise(p * 5.5 - vec3(uTime * 0.38, -uTime * 0.24, uTime * 0.29));
    float n2 = hnoise(p * 10.5 + vec3(-uTime * 0.55, uTime * 0.41, -uTime * 0.33));
    float ripple = sin(radial * 20.0 + (n1 - 0.5) * 4.5 + uTime * 2.1) * 0.5 + 0.5;
    float shimmer = mix(n1 * 0.65 + n2 * 0.35, ripple, 0.45);
    shimmer = pow(clamp(shimmer, 0.0, 1.0), 1.9);

    vec3 heatColor = mix(vec3(1.0, 0.42, 0.06), vec3(1.0, 0.85, 0.44), shimmer);
    float alpha = envelope * shimmer * 0.26;
    gl_FragColor = vec4(heatColor, alpha);
  }
`;

// ---------------------------------------------------------------------------
// 3. Curved Solar Wind / Plasma Particle Ejection Shader
// ---------------------------------------------------------------------------
const EJECTA_VERTEX_SHADER = `
  attribute float aSize;
  attribute float aLife;
  attribute float aHeat;
  uniform float uPixelRatio;
  varying float vLife;
  varying float vHeat;

  void main() {
    vLife = aLife;
    vHeat = aHeat;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (150.0 / max(-mvPos.z, 1.0)), 1.0, 14.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const EJECTA_FRAGMENT_SHADER = `
  varying float vLife;
  varying float vHeat;

  void main() {
    if (vLife <= 0.01) discard;
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = pow(clamp(1.0 - dist * 2.0, 0.0, 1.0), 2.3);

    vec3 ember = vec3(1.0, 0.36, 0.05);
    vec3 gold = vec3(1.0, 0.78, 0.26);
    vec3 hotWhite = vec3(1.0, 0.97, 0.86);

    vec3 col = mix(ember, gold, smoothstep(0.0, 0.6, vHeat));
    col = mix(col, hotWhite, smoothstep(0.65, 1.0, vHeat));

    float alpha = glow * vLife * 0.82;
    gl_FragColor = vec4(col, alpha);
  }
`;

function buildFlareLoopGeometry(sunRadius, seed, spanAngle, archHeight, tubeRadius) {
  const rand = seededRandom(seed);
  // Pick a random direction near solar active latitudes (-55° to +55°)
  const lon = rand() * Math.PI * 2;
  const lat = (rand() - 0.5) * 1.65;
  const normal = new THREE.Vector3(
    Math.cos(lat) * Math.cos(lon),
    Math.sin(lat),
    Math.cos(lat) * Math.sin(lon)
  ).normalize();

  // Tangent perpendicular to surface normal
  const refUp = Math.abs(normal.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const tangent = new THREE.Vector3().crossVectors(normal, refUp).normalize();
  const bitangent = new THREE.Vector3().crossVectors(normal, tangent).normalize();

  const twist = rand() * Math.PI * 2;
  const dir = tangent
    .clone()
    .multiplyScalar(Math.cos(twist))
    .addScaledVector(bitangent, Math.sin(twist))
    .normalize();

  const points = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = (t - 0.5) * spanAngle;
    const baseDir = normal
      .clone()
      .multiplyScalar(Math.cos(angle))
      .addScaledVector(dir, Math.sin(angle))
      .normalize();

    // Smooth parabolic magnetic arch rising above photosphere
    const arch = Math.sin(t * Math.PI);
    const height = archHeight * Math.pow(arch, 0.85);
    const r = sunRadius * 0.96 + height;
    // Slight helical lean for authentic plasma loop silhouette
    const lean = Math.sin(t * Math.PI * 2) * 0.14;
    const pt = baseDir.multiplyScalar(r).addScaledVector(bitangent, lean);
    points.push(pt);
  }

  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, 36, tubeRadius, 8, false);
}

function respawnSolarParticle(p, rand, sunRadius, initial = false) {
  const lon = rand() * Math.PI * 2;
  const lat = (rand() - 0.5) * 1.8;
  p.dir.set(
    Math.cos(lat) * Math.cos(lon),
    Math.sin(lat),
    Math.cos(lat) * Math.sin(lon)
  ).normalize();
  // Tangential curve vector (Parker-spiral swirl)
  p.tangent.set(-p.dir.z, (rand() - 0.5) * 0.25, p.dir.x).normalize();
  p.maxAge = 2.6 + rand() * 3.0;
  p.age = initial ? rand() * p.maxAge : 0;
  p.speed = 1.45 + rand() * 1.65;
  p.swirl = (0.35 + rand() * 0.45) * (rand() > 0.2 ? 1 : -1);
  p.size = 1.8 + rand() * 2.8;
  p.startR = sunRadius * 1.01;
}

export default function SolarEffects({ reducedMotion = false, isCompact = false }) {
  const flareMatRefs = useRef([]);
  const heatMatRef = useRef(null);
  const ejectaMatRef = useRef(null);

  const flareCount = isCompact ? 4 : 6;
  const particleCount = isCompact ? 72 : 140;

  // Build reusable magnetic prominence loop geometries
  const flares = useMemo(() => {
    const rand = seededRandom(304171);
    return Array.from({ length: flareCount }, (_, idx) => {
      const span = 0.36 + rand() * 0.32;
      const height = 0.85 + rand() * 1.15;
      const tubeR = 0.065 + rand() * 0.055;
      return {
        id: idx,
        seed: rand() * 100,
        geometry: buildFlareLoopGeometry(SUN_CONFIG.radius, 1000 + idx * 37, span, height, tubeR),
        uniforms: {
          uTime: { value: 0 },
          uLife: { value: idx < 2 ? 0.78 : 0 },
          uSeed: { value: rand() * 50 },
        },
        duration: 5.5 + rand() * 4.2,
        cooldown: idx < 2 ? 0 : 1.8 + idx * 1.4,
      };
    });
  }, [flareCount]);

  // Pooled solar particle ejection buffer
  const ejectaGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(particleCount * 3), 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(particleCount), 1));
    g.setAttribute('aLife', new THREE.BufferAttribute(new Float32Array(particleCount), 1));
    g.setAttribute('aHeat', new THREE.BufferAttribute(new Float32Array(particleCount), 1));
    return g;
  }, [particleCount]);

  useEffect(() => {
    return () => {
      flares.forEach((f) => f.geometry.dispose());
      ejectaGeom.dispose();
    };
  }, [flares, ejectaGeom]);

  const heatUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const ejectaUniforms = useMemo(
    () => ({
      uPixelRatio: {
        value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1,
      },
    }),
    []
  );

  // Runtime mutable state (zero GC allocations inside useFrame)
  const runtimeRef = useRef(null);
  if (!runtimeRef.current || runtimeRef.current.particles.length !== particleCount) {
    const rand = seededRandom(88991);
    runtimeRef.current = {
      rand,
      flareStates: flares.map((f, idx) => ({
        active: idx < 2,
        elapsed: idx < 2 ? f.duration * 0.35 : 0,
        cooldown: f.cooldown,
        duration: f.duration,
      })),
      particles: Array.from({ length: particleCount }, () => {
        const p = {
          dir: new THREE.Vector3(),
          tangent: new THREE.Vector3(),
          age: 0,
          maxAge: 4,
          speed: 2,
          swirl: 0.4,
          size: 2.5,
          startR: SUN_CONFIG.radius,
        };
        respawnSolarParticle(p, rand, SUN_CONFIG.radius, true);
        return p;
      }),
    };
  }

  useFrame(({ clock, gl }, delta) => {
    const dt = Math.min(delta, 0.1);
    const elapsed = clock.getElapsedTime();
    const rt = runtimeRef.current;

    // 1. Heat wave shimmer distortion shell
    if (heatMatRef.current) {
      heatMatRef.current.uniforms.uTime.value = reducedMotion ? 0 : elapsed;
    }

    // 2. Solar flares (magnetic prominence arcs)
    for (let i = 0; i < flares.length; i++) {
      const mat = flareMatRefs.current[i];
      const st = rt.flareStates[i];
      if (!mat || !st) continue;

      mat.uniforms.uTime.value = reducedMotion ? 0 : elapsed;

      if (reducedMotion) {
        mat.uniforms.uLife.value = i < 2 ? 0.6 : 0;
        continue;
      }

      if (!st.active) {
        st.cooldown -= dt;
        mat.uniforms.uLife.value = 0;
        if (st.cooldown <= 0) {
          st.active = true;
          st.elapsed = 0;
          st.duration = 5.0 + rt.rand() * 4.5;
        }
        continue;
      }

      st.elapsed += dt;
      const t = st.elapsed / st.duration;
      if (t >= 1) {
        st.active = false;
        st.cooldown = 2.5 + rt.rand() * 6.0;
        mat.uniforms.uLife.value = 0;
        continue;
      }

      // Smooth fade-in and gradual plasma fade-out
      const lifeCurve = Math.sin(t * Math.PI);
      mat.uniforms.uLife.value = Math.pow(lifeCurve, 0.72);
    }

    // 3. Curved solar wind / plasma particle ejection
    if (ejectaMatRef.current) {
      ejectaMatRef.current.uniforms.uPixelRatio.value = gl.getPixelRatio();
    }

    const posArr = ejectaGeom.attributes.position.array;
    const sizeArr = ejectaGeom.attributes.aSize.array;
    const lifeArr = ejectaGeom.attributes.aLife.array;
    const heatArr = ejectaGeom.attributes.aHeat.array;

    for (let i = 0; i < rt.particles.length; i++) {
      const p = rt.particles[i];
      if (!reducedMotion) {
        p.age += dt;
        if (p.age >= p.maxAge) {
          respawnSolarParticle(p, rt.rand, SUN_CONFIG.radius, false);
        }
      }

      const norm = Math.min(p.age / p.maxAge, 1);
      const r = p.startR + p.speed * p.age;
      // Gentle tangential deflection produces curved Parker-spiral solar streams
      const curveOffset = Math.pow(p.age, 1.35) * p.swirl * 0.45;

      posArr[i * 3] = p.dir.x * r + p.tangent.x * curveOffset;
      posArr[i * 3 + 1] = p.dir.y * r + p.tangent.y * curveOffset;
      posArr[i * 3 + 2] = p.dir.z * r + p.tangent.z * curveOffset;

      sizeArr[i] = p.size * (1.0 - norm * 0.45);
      // Smooth fade-in near photosphere, gradual fade-out into deep space
      lifeArr[i] = Math.sin(norm * Math.PI) * (1.0 - norm * 0.3);
      heatArr[i] = 1.0 - norm;
    }

    ejectaGeom.attributes.position.needsUpdate = true;
    ejectaGeom.attributes.aSize.needsUpdate = true;
    ejectaGeom.attributes.aLife.needsUpdate = true;
    ejectaGeom.attributes.aHeat.needsUpdate = true;
  });

  return (
    <group name="solar-effects-group">
      {/* Animated curved magnetic solar flare loops */}
      {flares.map((f, idx) => (
        <mesh key={f.id} geometry={f.geometry}>
          <shaderMaterial
            ref={(el) => {
              flareMatRefs.current[idx] = el;
            }}
            vertexShader={FLARE_VERTEX_SHADER}
            fragmentShader={FLARE_FRAGMENT_SHADER}
            uniforms={f.uniforms}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      {/* Localized radial solar heat-wave shimmer distortion shell */}
      <mesh name="solar-heat-waves">
        <sphereGeometry args={[SUN_CONFIG.radius * 1.48, 48, 36]} />
        <shaderMaterial
          ref={heatMatRef}
          vertexShader={HEAT_VERTEX_SHADER}
          fragmentShader={HEAT_FRAGMENT_SHADER}
          uniforms={heatUniforms}
          transparent
          depthWrite={false}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Curved solar particle ejection streams */}
      <points geometry={ejectaGeom} frustumCulled={false}>
        <shaderMaterial
          ref={ejectaMatRef}
          vertexShader={EJECTA_VERTEX_SHADER}
          fragmentShader={EJECTA_FRAGMENT_SHADER}
          uniforms={ejectaUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
