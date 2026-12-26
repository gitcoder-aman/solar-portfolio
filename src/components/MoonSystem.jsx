import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PLANET_MOONS } from '../data/moons';
import { getMoonTexture } from '../utils/moonTextures';
import { loadTextureCached } from '../utils/textureLoader';

const TITAN_ATMO_VERTEX = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const TITAN_ATMO_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float rim = clamp(1.0 + dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    gl_FragColor = vec4(uColor, pow(rim, 2.8) * uIntensity);
  }
`;

function MoonBody({ moon, sharedGeo, reducedMotion, showOrbit, planetPositionsRef }) {
  const pivotRef = useRef(null);
  const meshRef = useRef(null);
  const angleRef = useRef(moon.initialAngle);
  const worldPosRef = useRef(new THREE.Vector3());
  const fallbackTex = useMemo(() => getMoonTexture(moon.id), [moon.id]);
  const [realTex, setRealTex] = useState(null);

  useEffect(() => {
    if (!moon.textureUrl) return undefined;
    let mounted = true;
    loadTextureCached(moon.textureUrl, { isColor: true, anisotropy: 4 }).then((tex) => {
      if (mounted && tex) setRealTex(tex);
    });
    return () => {
      mounted = false;
    };
  }, [moon.textureUrl]);

  const atmoUniforms = useMemo(() => {
    if (!moon.atmosphereColor) return null;
    return {
      uColor: { value: new THREE.Color(moon.atmosphereColor) },
      uIntensity: { value: moon.atmosphereIntensity ?? 0.45 },
    };
  }, [moon.atmosphereColor, moon.atmosphereIntensity]);

  const orbitGeo = useMemo(() => {
    const segs = 64;
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * moon.orbitRadius, 0, Math.sin(a) * moon.orbitRadius));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [moon.orbitRadius]);

  useEffect(() => {
    return () => {
      orbitGeo.dispose();
    };
  }, [orbitGeo]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const motionScale = reducedMotion ? 0.12 : 1.0;
    angleRef.current += moon.orbitSpeed * dt * motionScale;

    if (pivotRef.current) {
      const a = angleRef.current;
      pivotRef.current.position.set(
        Math.cos(a) * moon.orbitRadius,
        0,
        Math.sin(a) * moon.orbitRadius
      );
      if (moon.id === 'moon' && planetPositionsRef?.current) {
        pivotRef.current.getWorldPosition(worldPosRef.current);
        if (!planetPositionsRef.current.moon) {
          planetPositionsRef.current.moon = new THREE.Vector3();
        }
        planetPositionsRef.current.moon.copy(worldPosRef.current);
      }
    }

    if (meshRef.current) {
      meshRef.current.rotation.y += moon.rotationSpeed * dt * motionScale;
    }
  });

  const tex = realTex || fallbackTex;

  return (
    <group rotation={[moon.inclinationX, 0, moon.inclinationZ]} name={`moon-orbit-${moon.id}`}>
      {showOrbit && (
        <line geometry={orbitGeo}>
          <lineBasicMaterial
            color="#94a3b8"
            transparent
            opacity={0.14}
            depthWrite={false}
          />
        </line>
      )}
      <group
        ref={pivotRef}
        position={[
          Math.cos(moon.initialAngle) * moon.orbitRadius,
          0,
          Math.sin(moon.initialAngle) * moon.orbitRadius,
        ]}
        name={`moon-${moon.id}`}
      >
        <mesh ref={meshRef} geometry={sharedGeo} scale={moon.radius}>
          <meshStandardMaterial
            map={tex}
            bumpMap={tex}
            bumpScale={moon.id === 'titan' ? 0.004 : 0.018}
            roughness={moon.roughness ?? 0.85}
            metalness={0.02}
          />
        </mesh>

        {atmoUniforms && (
          <mesh geometry={sharedGeo} scale={moon.radius * 1.12}>
            <shaderMaterial
              vertexShader={TITAN_ATMO_VERTEX}
              fragmentShader={TITAN_ATMO_FRAGMENT}
              uniforms={atmoUniforms}
              transparent
              depthWrite={false}
              side={THREE.BackSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}

export default function MoonSystem({
  planetId,
  reducedMotion = false,
  isCompact = false,
  planetPositionsRef = null,
}) {
  const moons = PLANET_MOONS[planetId];
  const sharedGeo = useMemo(
    () => new THREE.SphereGeometry(1, isCompact ? 16 : 22, isCompact ? 14 : 18),
    [isCompact]
  );

  useEffect(() => {
    return () => {
      sharedGeo.dispose();
    };
  }, [sharedGeo]);

  if (!moons || moons.length === 0) return null;

  return (
    <group name={`moon-system-${planetId}`}>
      {moons.map((moon) => (
        <MoonBody
          key={moon.id}
          moon={moon}
          sharedGeo={sharedGeo}
          reducedMotion={reducedMotion}
          showOrbit={!isCompact}
          planetPositionsRef={planetPositionsRef}
        />
      ))}
    </group>
  );
}
