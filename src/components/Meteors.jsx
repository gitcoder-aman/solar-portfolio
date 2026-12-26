import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createIrregularAsteroidGeometry,
  createRockyAsteroidTextures,
} from '../utils/asteroidTextures';
import { createGlowSpriteTexture } from '../utils/textures';
import { spaceAmbience } from '../utils/spaceAudio';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967295;
  };
}

const TAIL_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TAIL_FRAGMENT = `
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    // vUv.x: 0 = distant tail end, 1 = fiery head
    float len = pow(vUv.x, 1.85);
    float coreWidth = 1.0 - abs(vUv.y - 0.5) * 2.0;
    float edge = pow(max(coreWidth, 0.0), 1.6);
    float hotCore = pow(max(coreWidth, 0.0), 4.0) * pow(vUv.x, 2.5);

    vec3 outerOrange = vec3(1.0, 0.38, 0.06);
    vec3 midGold = vec3(1.0, 0.78, 0.24);
    vec3 hotWhite = vec3(1.0, 0.98, 0.92);

    vec3 col = mix(outerOrange, midGold, smoothstep(0.25, 0.78, vUv.x));
    col = mix(col, hotWhite, clamp(hotCore * 1.4, 0.0, 1.0));

    float alpha = (edge * len * 0.85 + hotCore * 0.65) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

const SPARK_VERTEX = `
  attribute float aSize;
  attribute float aLife;
  uniform float uPixelRatio;
  varying float vLife;

  void main() {
    vLife = aLife;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (135.0 / max(-mvPos.z, 1.0)), 0.0, 18.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SPARK_FRAGMENT = `
  varying float vLife;
  void main() {
    if (vLife <= 0.01) discard;
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = pow(clamp(1.0 - dist * 2.0, 0.0, 1.0), 2.0);
    vec3 col = mix(vec3(1.0, 0.34, 0.05), vec3(1.0, 0.94, 0.68), vLife);
    gl_FragColor = vec4(col, glow * vLife * 0.9);
  }
`;

const SMOKE_VERTEX = `
  attribute float aSize;
  attribute float aLife;
  uniform float uPixelRatio;
  varying float vLife;

  void main() {
    vLife = aLife;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    // Smoke expands softly as it fades
    float expand = 1.0 + (1.0 - aLife) * 1.65;
    gl_PointSize = clamp(aSize * expand * uPixelRatio * (145.0 / max(-mvPos.z, 1.0)), 0.0, 30.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SMOKE_FRAGMENT = `
  varying float vLife;
  void main() {
    if (vLife <= 0.01) discard;
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float puff = pow(clamp(1.0 - dist * 2.0, 0.0, 1.0), 1.8);
    vec3 ash = mix(vec3(0.32, 0.34, 0.38), vec3(0.76, 0.52, 0.34), vLife * 0.55);
    gl_FragColor = vec4(ash, puff * vLife * 0.24);
  }
`;

const FIREBALL_COUNT = 3;
const SPARKS_PER_METEOR = 24;
const SMOKE_PER_METEOR = 18;

function launchMeteor(m, rand, isShower = false, showerDir = null, showerAnchor = null) {
  if (isShower && showerDir && showerAnchor) {
    m.start.set(
      showerAnchor.x + (rand() - 0.5) * 34,
      showerAnchor.y + (rand() - 0.5) * 18,
      showerAnchor.z + (rand() - 0.5) * 28
    );
    m.dir
      .copy(showerDir)
      .add(new THREE.Vector3((rand() - 0.5) * 0.08, (rand() - 0.5) * 0.06, (rand() - 0.5) * 0.08))
      .normalize();
    m.speed = 32 + rand() * 14;
    m.duration = 2.0 + rand() * 0.9;
    m.brightness = 0.85 + rand() * 0.3;
  } else {
    const theta = rand() * Math.PI * 2;
    const dist = 52 + rand() * 24;
    const y = 12 + rand() * 22;
    m.start.set(Math.cos(theta) * dist, y, Math.sin(theta) * dist);

    // Aim dramatically across the mid-sky above the solar system
    const target = new THREE.Vector3(
      -Math.cos(theta) * (35 + rand() * 20) + (rand() - 0.5) * 26,
      -8 + (rand() - 0.5) * 12,
      -Math.sin(theta) * (35 + rand() * 20) + (rand() - 0.5) * 26
    );
    m.dir.copy(target).sub(m.start).normalize();
    m.speed = 26 + rand() * 12;
    m.duration = 2.4 + rand() * 0.9;
    m.brightness = 0.9 + rand() * 0.25;
  }

  m.elapsed = 0;
  m.active = true;
  m.emitAccum = 0;
  m.sparkCursor = 0;
  m.smokeCursor = 0;
}

/**
 * Realistic meteors (Ulka Pind) with tumbling molten rocky cores, fiery orange/yellow/white
 * luminous tails, spark particle trails, gradually fading smoke puffs, and occasional
 * short-lived cinematic meteor showers.
 */
export default function Meteors({ reducedMotion = false, isCompact = false }) {
  const fireballRefs = useRef([]);
  const coreRefs = useRef([]);
  const tailMatRefs = useRef([]);
  const comaRefs = useRef([]);
  const sparkMatRef = useRef(null);
  const smokeMatRef = useRef(null);

  const rockGeom = useMemo(
    () => createIrregularAsteroidGeometry(419, 1, [1.15, 0.8, 0.92]),
    []
  );
  const rockTextures = useMemo(() => createRockyAsteroidTextures(128), []);
  const comaTexture = useMemo(() => createGlowSpriteTexture(0.0, 0.22), []);

  const totalSparks = FIREBALL_COUNT * SPARKS_PER_METEOR;
  const totalSmoke = FIREBALL_COUNT * SMOKE_PER_METEOR;

  const sparkGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(totalSparks * 3), 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(totalSparks), 1));
    g.setAttribute('aLife', new THREE.BufferAttribute(new Float32Array(totalSparks), 1));
    return g;
  }, [totalSparks]);

  const smokeGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(totalSmoke * 3), 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(totalSmoke), 1));
    g.setAttribute('aLife', new THREE.BufferAttribute(new Float32Array(totalSmoke), 1));
    return g;
  }, [totalSmoke]);

  useEffect(() => {
    return () => {
      rockGeom.dispose();
      rockTextures.map?.dispose();
      rockTextures.bumpMap?.dispose();
      comaTexture?.dispose();
      sparkGeom.dispose();
      smokeGeom.dispose();
    };
  }, [rockGeom, rockTextures, comaTexture, sparkGeom, smokeGeom]);

  const tailUniformsList = useMemo(
    () => Array.from({ length: FIREBALL_COUNT }, () => ({ uOpacity: { value: 0 } })),
    []
  );

  const particleUniforms = useMemo(
    () => ({
      uPixelRatio: {
        value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1,
      },
    }),
    []
  );

  const simRef = useRef(null);
  if (!simRef.current) {
    const rand = seededRandom(202612);
    simRef.current = {
      rand,
      showerCooldown: 14.0, // Initial short shower around 14s so visitors witness it naturally
      meteors: Array.from({ length: FIREBALL_COUNT }, (_, idx) => ({
        start: new THREE.Vector3(),
        dir: new THREE.Vector3(1, 0, 0),
        pos: new THREE.Vector3(0, 999, 0),
        speed: 30,
        duration: 2.5,
        elapsed: 0,
        cooldown: idx === 0 ? 1.8 : 7.5 + idx * 5.2,
        active: false,
        brightness: 1.0,
        emitAccum: 0,
        sparkCursor: 0,
        smokeCursor: 0,
      })),
      sparkVel: new Float32Array(totalSparks * 3),
      smokeVel: new Float32Array(totalSmoke * 3),
      showerDir: new THREE.Vector3(-0.82, -0.34, -0.45).normalize(),
      showerAnchor: new THREE.Vector3(46, 26, 24),
    };
  }

  const tempAxis = useMemo(() => new THREE.Vector3(1, 0, 0), []);
  const tempQuat = useMemo(() => new THREE.Quaternion(), []);

  useFrame(({ gl }, delta) => {
    const dt = Math.min(delta, 0.1);
    const sim = simRef.current;
    const pixelRatio = gl.getPixelRatio();

    if (sparkMatRef.current) sparkMatRef.current.uniforms.uPixelRatio.value = pixelRatio;
    if (smokeMatRef.current) smokeMatRef.current.uniforms.uPixelRatio.value = pixelRatio;

    const sparkPos = sparkGeom.attributes.position.array;
    const sparkSize = sparkGeom.attributes.aSize.array;
    const sparkLife = sparkGeom.attributes.aLife.array;

    const smokePos = smokeGeom.attributes.position.array;
    const smokeSize = smokeGeom.attributes.aSize.array;
    const smokeLife = smokeGeom.attributes.aLife.array;

    if (reducedMotion) {
      for (let i = 0; i < FIREBALL_COUNT; i++) {
        if (tailMatRefs.current[i]) tailMatRefs.current[i].uniforms.uOpacity.value = 0;
        if (fireballRefs.current[i]) fireballRefs.current[i].visible = false;
      }
      return;
    }

    // Occasional cinematic meteor shower scheduler (every 34–50s after first event)
    if (!isCompact) {
      sim.showerCooldown -= dt;
      if (sim.showerCooldown <= 0) {
        const theta = sim.rand() * Math.PI * 2;
        sim.showerAnchor.set(Math.cos(theta) * 52, 22 + sim.rand() * 14, Math.sin(theta) * 44);
        sim.showerDir
          .set(-Math.cos(theta) * 0.86, -0.38 - sim.rand() * 0.16, -Math.sin(theta) * 0.72)
          .normalize();
        sim.meteors.forEach((m, idx) => {
          launchMeteor(m, sim.rand, true, sim.showerDir, sim.showerAnchor);
          // Stagger entries gently inside the short shower
          m.elapsed = -idx * 0.55;
        });
        sim.showerCooldown = 34 + sim.rand() * 16;
      }
    }

    // Update each meteor fireball
    for (let i = 0; i < sim.meteors.length; i++) {
      const m = sim.meteors[i];
      const group = fireballRefs.current[i];
      const core = coreRefs.current[i];
      const tailMat = tailMatRefs.current[i];
      const coma = comaRefs.current[i];
      if (!group || !tailMat) continue;

      if (!m.active) {
        m.cooldown -= dt;
        group.visible = false;
        tailMat.uniforms.uOpacity.value = 0;
        if (m.cooldown <= 0 && (!isCompact || i === 0)) {
          launchMeteor(m, sim.rand, false);
          if (i === 0) spaceAmbience.playMeteorPass();
        }
        continue;
      }

      m.elapsed += dt;
      if (m.elapsed < 0) {
        group.visible = false;
        continue;
      }

      const t = m.elapsed / m.duration;
      if (t >= 1) {
        m.active = false;
        m.cooldown = 9.0 + sim.rand() * 11.0;
        group.visible = false;
        tailMat.uniforms.uOpacity.value = 0;
        continue;
      }

      group.visible = true;
      m.pos.copy(m.start).addScaledVector(m.dir, m.speed * m.elapsed);
      group.position.copy(m.pos);
      tempQuat.setFromUnitVectors(tempAxis, m.dir);
      group.quaternion.copy(tempQuat);

      if (core) {
        core.rotation.x += 4.5 * dt;
        core.rotation.y += 6.2 * dt;
      }

      const fade = Math.sin(t * Math.PI);
      const opacity = Math.min(1, fade * 1.15) * m.brightness;
      tailMat.uniforms.uOpacity.value = opacity;

      if (coma) {
        const s = 1.65 + Math.sin(m.elapsed * 22) * 0.16;
        coma.scale.set(s, s, 1);
        coma.material.opacity = opacity * 0.88;
      }

      // Emit fire sparks & fading smoke puffs along the meteor's wake
      m.emitAccum += dt;
      if (m.emitAccum >= 0.032) {
        m.emitAccum = 0;

        // Fire spark
        const si = i * SPARKS_PER_METEOR + (m.sparkCursor % SPARKS_PER_METEOR);
        m.sparkCursor += 1;
        sparkPos[si * 3] = m.pos.x + (sim.rand() - 0.5) * 0.3;
        sparkPos[si * 3 + 1] = m.pos.y + (sim.rand() - 0.5) * 0.3;
        sparkPos[si * 3 + 2] = m.pos.z + (sim.rand() - 0.5) * 0.3;
        sim.sparkVel[si * 3] = -m.dir.x * 2.5 + (sim.rand() - 0.5) * 2.2;
        sim.sparkVel[si * 3 + 1] = -m.dir.y * 2.5 + (sim.rand() - 0.5) * 2.2;
        sim.sparkVel[si * 3 + 2] = -m.dir.z * 2.5 + (sim.rand() - 0.5) * 2.2;
        sparkSize[si] = 2.6 + sim.rand() * 3.4;
        sparkLife[si] = 0.88 + sim.rand() * 0.12;

        // Smoke puff
        const mi = i * SMOKE_PER_METEOR + (m.smokeCursor % SMOKE_PER_METEOR);
        m.smokeCursor += 1;
        smokePos[mi * 3] = m.pos.x - m.dir.x * 0.7;
        smokePos[mi * 3 + 1] = m.pos.y - m.dir.y * 0.7;
        smokePos[mi * 3 + 2] = m.pos.z - m.dir.z * 0.7;
        sim.smokeVel[mi * 3] = (sim.rand() - 0.5) * 0.75;
        sim.smokeVel[mi * 3 + 1] = (sim.rand() - 0.5) * 0.75;
        sim.smokeVel[mi * 3 + 2] = (sim.rand() - 0.5) * 0.75;
        smokeSize[mi] = 5.5 + sim.rand() * 3.5;
        smokeLife[mi] = 0.92;
      }
    }

    // Step spark particles
    for (let i = 0; i < totalSparks; i++) {
      if (sparkLife[i] <= 0) continue;
      sparkLife[i] = Math.max(0, sparkLife[i] - dt * 1.45);
      sparkPos[i * 3] += sim.sparkVel[i * 3] * dt;
      sparkPos[i * 3 + 1] += sim.sparkVel[i * 3 + 1] * dt;
      sparkPos[i * 3 + 2] += sim.sparkVel[i * 3 + 2] * dt;
    }

    // Step smoke particles (fade slower for authentic lingering ash wake)
    for (let i = 0; i < totalSmoke; i++) {
      if (smokeLife[i] <= 0) continue;
      smokeLife[i] = Math.max(0, smokeLife[i] - dt * 0.58);
      smokePos[i * 3] += sim.smokeVel[i * 3] * dt;
      smokePos[i * 3 + 1] += sim.smokeVel[i * 3 + 1] * dt;
      smokePos[i * 3 + 2] += sim.smokeVel[i * 3 + 2] * dt;
    }

    sparkGeom.attributes.position.needsUpdate = true;
    sparkGeom.attributes.aSize.needsUpdate = true;
    sparkGeom.attributes.aLife.needsUpdate = true;

    smokeGeom.attributes.position.needsUpdate = true;
    smokeGeom.attributes.aSize.needsUpdate = true;
    smokeGeom.attributes.aLife.needsUpdate = true;
  });

  return (
    <group name="meteors-ulka-pind">
      {tailUniformsList.map((uniforms, idx) => (
        <group
          key={idx}
          ref={(el) => {
            fireballRefs.current[idx] = el;
          }}
          visible={false}
        >
          {/* Tumbling molten rocky core */}
          <mesh
            ref={(el) => {
              coreRefs.current[idx] = el;
            }}
            geometry={rockGeom}
            scale={0.22}
          >
            <meshStandardMaterial
              map={rockTextures.map}
              bumpMap={rockTextures.bumpMap}
              bumpScale={0.05}
              color="#7a5a44"
              emissive="#ff7b14"
              emissiveIntensity={2.8}
              roughness={0.85}
            />
          </mesh>

          {/* Bright white-yellow-orange plasma coma head */}
          <sprite
            ref={(el) => {
              comaRefs.current[idx] = el;
            }}
            scale={[1.7, 1.7, 1]}
          >
            <spriteMaterial
              map={comaTexture}
              color="#ffe299"
              transparent
              opacity={0.85}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>

          {/* Long luminous tapered fire tail extending behind the core */}
          <mesh position={[-6.4, 0, 0]}>
            <planeGeometry args={[12.8, 0.72]} />
            <shaderMaterial
              ref={(el) => {
                tailMatRefs.current[idx] = el;
              }}
              vertexShader={TAIL_VERTEX}
              fragmentShader={TAIL_FRAGMENT}
              uniforms={uniforms}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      ))}

      {/* Pooled fire spark trail */}
      <points geometry={sparkGeom} frustumCulled={false}>
        <shaderMaterial
          ref={sparkMatRef}
          vertexShader={SPARK_VERTEX}
          fragmentShader={SPARK_FRAGMENT}
          uniforms={particleUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Pooled fading smoke wake */}
      <points geometry={smokeGeom} frustumCulled={false}>
        <shaderMaterial
          ref={smokeMatRef}
          vertexShader={SMOKE_VERTEX}
          fragmentShader={SMOKE_FRAGMENT}
          uniforms={particleUniforms}
          transparent
          depthWrite={false}
        />
      </points>
    </group>
  );
}
