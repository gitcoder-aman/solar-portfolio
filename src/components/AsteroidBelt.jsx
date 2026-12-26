import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createIrregularAsteroidGeometry,
  createRockyAsteroidTextures,
} from '../utils/asteroidTextures';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967295;
  };
}

function populateAsteroidInstances(mesh, count, seed, minR, maxR) {
  if (!mesh) return;
  const rand = seededRandom(seed);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  const palette = [
    '#a3988c',
    '#877d73',
    '#6d6763',
    '#b5a696',
    '#5e5955',
    '#918477',
  ];

  for (let i = 0; i < count; i++) {
    // Non-uniform clustered orbital distribution (avoids artificial even spacing)
    let angle = rand() * Math.PI * 2;
    if (rand() < 0.42) {
      // Subtle gravitational resonance clumps
      const clusterCenter = Math.floor(rand() * 5) * ((Math.PI * 2) / 5);
      angle = clusterCenter + (rand() + rand() - 1) * 0.72;
    }

    // Gaussian-weighted radial density between Mars (18.4) and Jupiter (25.0)
    const radialBlend = (rand() + rand()) * 0.5;
    const radius = minR + radialBlend * (maxR - minR) + (rand() - 0.5) * 0.55;
    const y = (rand() + rand() + rand() - 1.5) * 0.72;

    dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    dummy.rotation.set(
      rand() * Math.PI * 2,
      rand() * Math.PI * 2,
      rand() * Math.PI * 2
    );

    const sizeRoll = rand();
    const baseScale =
      sizeRoll > 0.96
        ? 0.13 + rand() * 0.06
        : sizeRoll > 0.72
        ? 0.068 + rand() * 0.045
        : 0.032 + rand() * 0.032;

    dummy.scale.set(
      baseScale * (0.72 + rand() * 0.6),
      baseScale * (0.6 + rand() * 0.55),
      baseScale * (0.72 + rand() * 0.6)
    );
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);

    color.set(palette[Math.floor(rand() * palette.length)]);
    color.multiplyScalar(0.82 + rand() * 0.34);
    mesh.setColorAt(i, color);
  }

  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) {
    mesh.instanceColor.needsUpdate = true;
  }
}

/**
 * Dual-archetype instanced Asteroid Belt between Mars (18.4) and Jupiter (25.0)
 * using irregular cratered rocky geometries and seamless regolith textures.
 */
export default function AsteroidBelt({ count = 480, reducedMotion = false }) {
  const innerBeltRef = useRef(null);
  const outerBeltRef = useRef(null);

  const countA = Math.ceil(count * 0.52);
  const countB = Math.max(0, count - countA);

  const geomA = useMemo(
    () => createIrregularAsteroidGeometry(19, 1, [1.08, 0.78, 0.92]),
    []
  );
  const geomB = useMemo(
    () => createIrregularAsteroidGeometry(73, 1, [0.85, 0.72, 1.18]),
    []
  );
  const textures = useMemo(() => createRockyAsteroidTextures(256), []);

  useEffect(() => {
    return () => {
      geomA.dispose();
      geomB.dispose();
      textures.map?.dispose();
      textures.bumpMap?.dispose();
    };
  }, [geomA, geomB, textures]);

  useLayoutEffect(() => {
    populateAsteroidInstances(innerBeltRef.current, countA, 99103, 19.8, 22.8);
    populateAsteroidInstances(outerBeltRef.current, countB, 44219, 21.0, 23.9);
  }, [countA, countB]);

  useFrame((_state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.1);
    if (innerBeltRef.current) {
      innerBeltRef.current.rotation.y += 0.024 * dt;
    }
    if (outerBeltRef.current) {
      outerBeltRef.current.rotation.y += 0.016 * dt;
    }
  });

  return (
    <group name="asteroid-belt-group">
      <instancedMesh
        ref={innerBeltRef}
        args={[geomA, undefined, countA]}
        name="asteroid-belt-inner"
        frustumCulled={false}
      >
        <meshStandardMaterial
          map={textures.map}
          bumpMap={textures.bumpMap}
          bumpScale={0.04}
          color="#d8d0c6"
          roughness={0.94}
          metalness={0.06}
        />
      </instancedMesh>

      {countB > 0 && (
        <instancedMesh
          ref={outerBeltRef}
          args={[geomB, undefined, countB]}
          name="asteroid-belt-outer"
          frustumCulled={false}
        >
          <meshStandardMaterial
            map={textures.map}
            bumpMap={textures.bumpMap}
            bumpScale={0.045}
            color="#c7beb4"
            roughness={0.95}
            metalness={0.05}
          />
        </instancedMesh>
      )}
    </group>
  );
}
