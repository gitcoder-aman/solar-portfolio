import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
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

/**
 * Individual detailed cratered asteroids drifting slowly in distant space
 * well clear of planets, camera overview framing, and UI corners.
 */
export default function FloatingAsteroids({ count = 12, reducedMotion = false }) {
  const rockRefs = useRef([]);

  const textures = useMemo(() => createRockyAsteroidTextures(256), []);
  const geometries = useMemo(
    () => [
      createIrregularAsteroidGeometry(131, 2, [1.14, 0.8, 0.9]),
      createIrregularAsteroidGeometry(257, 2, [0.84, 0.72, 1.2]),
      createIrregularAsteroidGeometry(389, 2, [0.98, 0.94, 0.76]),
    ],
    []
  );

  useEffect(() => {
    return () => {
      textures.map?.dispose();
      textures.bumpMap?.dispose();
      geometries.forEach((g) => g.dispose());
    };
  }, [textures, geometries]);

  const rocks = useMemo(() => {
    const rand = seededRandom(61234);
    return Array.from({ length: count }, (_, idx) => {
      const orbitR = 49 + rand() * 28;
      const angle = (idx / count) * Math.PI * 2 + (rand() - 0.5) * 0.45;
      const y = (rand() - 0.5) * 26;
      return {
        id: idx,
        geomIndex: idx % geometries.length,
        orbitR,
        initialAngle: angle,
        orbitSpeed: (0.008 + rand() * 0.012) * (rand() > 0.25 ? 1 : -1),
        baseY: y,
        bobAmp: 0.6 + rand() * 1.1,
        bobFreq: 0.14 + rand() * 0.2,
        scale: 0.24 + rand() * 0.34,
        rotSpeed: [
          (rand() - 0.5) * 0.28,
          (rand() - 0.5) * 0.32,
          (rand() - 0.5) * 0.22,
        ],
        tint: ['#9f958a', '#857b70', '#706964', '#b0a394'][idx % 4],
      };
    });
  }, [count, geometries.length]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.1);
    const t = state.clock.getElapsedTime();

    for (let i = 0; i < rocks.length; i++) {
      const mesh = rockRefs.current[i];
      if (!mesh) continue;
      const r = rocks[i];
      const a = r.initialAngle + t * r.orbitSpeed;
      mesh.position.set(
        Math.cos(a) * r.orbitR,
        r.baseY + Math.sin(t * r.bobFreq + r.id) * r.bobAmp,
        Math.sin(a) * r.orbitR
      );
      mesh.rotation.x += r.rotSpeed[0] * dt;
      mesh.rotation.y += r.rotSpeed[1] * dt;
      mesh.rotation.z += r.rotSpeed[2] * dt;
    }
  });

  return (
    <group name="floating-space-rocks">
      {rocks.map((rock, idx) => (
        <mesh
          key={rock.id}
          ref={(el) => {
            rockRefs.current[idx] = el;
          }}
          geometry={geometries[rock.geomIndex]}
          position={[
            Math.cos(rock.initialAngle) * rock.orbitR,
            rock.baseY,
            Math.sin(rock.initialAngle) * rock.orbitR,
          ]}
          scale={rock.scale}
        >
          <meshStandardMaterial
            map={textures.map}
            bumpMap={textures.bumpMap}
            bumpScale={0.08}
            color={rock.tint}
            roughness={0.94}
            metalness={0.06}
          />
        </mesh>
      ))}
    </group>
  );
}
