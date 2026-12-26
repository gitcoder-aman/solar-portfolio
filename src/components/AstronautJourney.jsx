import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, Html } from '@react-three/drei';
import * as THREE from 'three';
import { createGlowSpriteTexture } from '../utils/textures';
import { spaceAmbience } from '../utils/spaceAudio';
import { assetUrl } from '../utils/assetUrl';

const MODEL_URL = assetUrl('models/astronaut.glb');
const TRAIL_COUNT = 44;

export const ASTRONAUT_EXPLORER_TARGET = {
  id: 'astronaut',
  name: 'Astronaut Explorer',
  kind: 'astronaut',
  radius: 1.2,
};

// Continuous real world-space planet-to-planet journey (44 seconds full loop)
const STAGES = [
  { id: 'earth', label: 'Departing Earth', duration: 4.5 },
  { id: 'moon', label: 'Passing the Moon', duration: 5.5 },
  { id: 'mars', label: 'Orbiting Mars', duration: 9.0 },
  { id: 'jupiter', label: 'Jupiter Atmosphere Flyby', duration: 8.5 },
  { id: 'saturn', label: 'Saturn Ring Passage', duration: 9.0 },
  { id: 'deep', label: 'Deep Space Return', duration: 7.5 },
];
const TOTAL_DURATION = STAGES.reduce((acc, s) => acc + s.duration, 0);

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function getStageAt(ct) {
  let acc = 0;
  for (let i = 0; i < STAGES.length; i++) {
    const s = STAGES[i];
    if (ct < acc + s.duration) {
      return { stage: s, localT: (ct - acc) / s.duration };
    }
    acc += s.duration;
  }
  return { stage: STAGES[0], localT: 0 };
}

function readWorldPos(ref, id, fallback, out) {
  const live = ref?.current?.[id];
  if (live) return out.copy(live);
  return out.set(fallback[0], fallback[1], fallback[2]);
}

/**
 * Real 3D planet-to-planet space explorer using LIVE world-space coordinates from the scene:
 * Earth -> Moon -> Mars (circles around) -> Jupiter (atmosphere flyby) -> Saturn (ring region) -> Deep Space -> Earth.
 * Frame-rate independent (delta time), faces real direction of travel, and supports smooth Follow Astronaut camera mode.
 */
export default function AstronautJourney({
  planetPositionsRef = null,
  interactive = true,
  isSelected = false,
  reducedMotion = false,
  isCompact = false,
  onSelect = null,
  onStageChange = null,
}) {
  const { scene } = useGLTF(MODEL_URL);

  const explorerRef = useRef(null);
  const thrustLeftRef = useRef(null);
  const thrustRightRef = useRef(null);
  const trailPointsRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const cycleTimeRef = useRef(0.5);
  const lastStageIdRef = useRef('');
  const trailIdxRef = useRef(0);
  const trailSpawnTimerRef = useRef(0);
  const initializedRef = useRef(false);

  // Clone model cleanly so journey transform/material stays independent of corner avatar
  const explorerScene = useMemo(() => {
    const cloned = scene.clone(true);
    cloned.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        const mat = obj.material.clone();
        if (mat.isMeshStandardMaterial) {
          mat.roughness = 0.44;
          mat.metalness = 0.18;
          // Subtle soft self-lit readability when passing behind shadowed sides
          mat.emissive = new THREE.Color('#0f1f38');
          mat.emissiveIntensity = 0.25;
          mat.needsUpdate = true;
        }
        obj.material = mat;
      }
    });
    return cloned;
  }, [scene]);

  const glowTex = useMemo(() => createGlowSpriteTexture(0.0, 0.22), []);
  const trailCount = isCompact ? 22 : TRAIL_COUNT;

  const trailGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(trailCount * 3), 3));
    return g;
  }, [trailCount]);

  useEffect(() => {
    return () => {
      glowTex?.dispose();
      trailGeom.dispose();
    };
  }, [glowTex, trailGeom]);

  const trailPoolRef = useRef(null);
  if (!trailPoolRef.current || trailPoolRef.current.length !== trailCount) {
    trailPoolRef.current = Array.from({ length: trailCount }, () => ({
      pos: new THREE.Vector3(9999, 9999, 9999),
      life: 0,
      maxLife: 2.2,
    }));
  }

  // Reusable scratch objects (zero allocations per frame)
  const sc = useRef({
    earth: new THREE.Vector3(),
    moon: new THREE.Vector3(),
    mars: new THREE.Vector3(),
    jupiter: new THREE.Vector3(),
    saturn: new THREE.Vector3(),
    deep: new THREE.Vector3(),
    fromPt: new THREE.Vector3(),
    toPt: new THREE.Vector3(),
    ctrlPt: new THREE.Vector3(),
    desired: new THREE.Vector3(),
    prevPos: new THREE.Vector3(),
    vel: new THREE.Vector3(),
    up: new THREE.Vector3(0, 1, 0),
    lookMat: new THREE.Matrix4(),
    targetQuat: new THREE.Quaternion(),
    pitchQuat: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI * 0.38),
    standQuat: new THREE.Quaternion(),
  });

  const evalQuadBezier = (out, p0, p1, p2, t) => {
    const inv = 1 - t;
    out.set(
      inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
      inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y,
      inv * inv * p0.z + 2 * inv * t * p1.z + t * t * p2.z
    );
    return out;
  };

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const elapsed = clock.getElapsedTime();
    const s = sc.current;
    const ship = explorerRef.current;
    if (!ship) return;

    if (!reducedMotion) {
      cycleTimeRef.current = (cycleTimeRef.current + dt) % TOTAL_DURATION;
    }

    const { stage, localT } = getStageAt(cycleTimeRef.current);
    if (stage.id !== lastStageIdRef.current) {
      lastStageIdRef.current = stage.id;
      onStageChange?.(stage.label);
    }

    // Read ACTUAL live world-space planet coordinates every frame
    readWorldPos(planetPositionsRef, 'earth', [14.4 * Math.cos(3.85), 0, 14.4 * Math.sin(3.85)], s.earth);
    readWorldPos(planetPositionsRef, 'moon', [s.earth.x + 1.48, 0.15, s.earth.z + 0.5], s.moon);
    readWorldPos(planetPositionsRef, 'mars', [18.4 * Math.cos(5.3), 0, 18.4 * Math.sin(5.3)], s.mars);
    readWorldPos(planetPositionsRef, 'jupiter', [25.0 * Math.cos(0.15), 0, 25.0 * Math.sin(0.15)], s.jupiter);
    readWorldPos(planetPositionsRef, 'saturn', [32.8 * Math.cos(4.15), 0, 32.8 * Math.sin(4.15)], s.saturn);

    // Deep space waypoint beyond Saturn arching toward Earth's orbit
    s.deep.set(
      (s.saturn.x + s.earth.x) * 0.55 - 12,
      11.5,
      (s.saturn.z + s.earth.z) * 0.55 + 16
    );

    let thrustLevel = 1.0;
    let targetScale = 1.06;
    let flyingHeadFirst = true;

    if (stage.id === 'earth') {
      // 1. Depart from Earth's sunlit rim heading toward the Moon
      const t = easeInOutCubic(localT);
      s.fromPt.set(s.earth.x + 1.15, s.earth.y + 0.55, s.earth.z + 0.8);
      s.toPt.set(s.moon.x + 0.65, s.moon.y + 0.45, s.moon.z + 0.55);
      s.ctrlPt.lerpVectors(s.fromPt, s.toPt, 0.5);
      s.ctrlPt.y += 1.6;
      evalQuadBezier(s.desired, s.fromPt, s.ctrlPt, s.toPt, t);
      targetScale = THREE.MathUtils.lerp(0.86, 0.94, t);
      thrustLevel = 0.75 + t * 0.65;
    } else if (stage.id === 'moon') {
      // 2. Pass close by the Moon and accelerate out toward Mars
      const t = easeInOutCubic(localT);
      s.fromPt.set(s.moon.x + 0.65, s.moon.y + 0.45, s.moon.z + 0.55);
      s.toPt.set(s.mars.x + 1.5, s.mars.y + 0.35, s.mars.z);
      s.ctrlPt.lerpVectors(s.fromPt, s.toPt, 0.5);
      s.ctrlPt.y += 4.2;
      evalQuadBezier(s.desired, s.fromPt, s.ctrlPt, s.toPt, t);
      targetScale = THREE.MathUtils.lerp(0.94, 1.08, t);
      thrustLevel = 1.25 + Math.sin(elapsed * 22) * 0.18;
    } else if (stage.id === 'mars') {
      // 3. Approach Mars and physically circle 1.35 orbits around Mars
      if (localT < 0.25) {
        const p = easeInOutCubic(localT / 0.25);
        s.fromPt.set(s.mars.x + 1.5, s.mars.y + 0.35, s.mars.z);
        s.toPt.set(s.mars.x + 1.48, s.mars.y + 0.28, s.mars.z);
        s.desired.lerpVectors(s.fromPt, s.toPt, p);
        flyingHeadFirst = true;
      } else {
        const p = (localT - 0.25) / 0.75;
        const a = p * Math.PI * 2.5;
        const r = 1.52;
        s.desired.set(
          s.mars.x + Math.cos(a) * r,
          s.mars.y + 0.28 + Math.sin(a * 2) * 0.25,
          s.mars.z + Math.sin(a) * r
        );
        flyingHeadFirst = false;
      }
      targetScale = 0.88;
      thrustLevel = 0.75 + Math.sin(elapsed * 18) * 0.15;
    } else if (stage.id === 'jupiter') {
      // 4. Travel to Jupiter and fly right past its turbulent cloud atmosphere
      if (localT < 0.58) {
        const t = easeInOutCubic(localT / 0.58);
        const startA = Math.PI * 2.5;
        s.fromPt.set(
          s.mars.x + Math.cos(startA) * 1.52,
          s.mars.y + 0.28,
          s.mars.z + Math.sin(startA) * 1.52
        );
        s.toPt.set(s.jupiter.x + 2.85, s.jupiter.y + 0.9, s.jupiter.z + 1.6);
        s.ctrlPt.lerpVectors(s.fromPt, s.toPt, 0.5);
        s.ctrlPt.y += 5.4;
        evalQuadBezier(s.desired, s.fromPt, s.ctrlPt, s.toPt, t);
        thrustLevel = 1.45;
      } else {
        const p = (localT - 0.58) / 0.42;
        const a = p * Math.PI * 1.15;
        const r = 2.85;
        s.desired.set(
          s.jupiter.x + Math.cos(a) * r,
          s.jupiter.y + 0.9 - p * 0.55,
          s.jupiter.z + Math.sin(a) * r
        );
        thrustLevel = 1.05;
      }
      targetScale = 1.12;
    } else if (stage.id === 'saturn') {
      // 5. Travel to Saturn and thread gracefully through the ring region
      const endJupA = Math.PI * 1.15;
      if (localT < 0.55) {
        const t = easeInOutCubic(localT / 0.55);
        s.fromPt.set(
          s.jupiter.x + Math.cos(endJupA) * 2.85,
          s.jupiter.y + 0.35,
          s.jupiter.z + Math.sin(endJupA) * 2.85
        );
        s.toPt.set(s.saturn.x + 3.1, s.saturn.y + 0.65, s.saturn.z + 2.2);
        s.ctrlPt.lerpVectors(s.fromPt, s.toPt, 0.5);
        s.ctrlPt.y += 6.2;
        evalQuadBezier(s.desired, s.fromPt, s.ctrlPt, s.toPt, t);
        thrustLevel = 1.5;
      } else {
        const p = (localT - 0.55) / 0.45;
        const a = p * Math.PI * 1.25;
        const r = 3.05; // Right across Saturn's golden ring plane!
        s.desired.set(
          s.saturn.x + Math.cos(a) * r,
          s.saturn.y + 0.65 + Math.sin(p * Math.PI) * 0.55,
          s.saturn.z + Math.sin(a) * r
        );
        thrustLevel = 0.95;
      }
      targetScale = 1.12;
    } else {
      // 6. Sweep out through deep space and arc seamlessly back to Earth
      const t = easeInOutCubic(localT);
      const endSatA = Math.PI * 1.25;
      s.fromPt.set(
        s.saturn.x + Math.cos(endSatA) * 3.05,
        s.saturn.y + 0.65,
        s.saturn.z + Math.sin(endSatA) * 3.05
      );
      s.toPt.set(s.earth.x + 1.15, s.earth.y + 0.55, s.earth.z + 0.8);
      evalQuadBezier(s.desired, s.fromPt, s.deep, s.toPt, t);
      targetScale = THREE.MathUtils.lerp(1.12, 0.86, t);
      thrustLevel = 1.38;
    }

    // Initialize position cleanly on frame 1 so there is zero jump
    if (!initializedRef.current) {
      initializedRef.current = true;
      ship.position.copy(s.desired);
      s.prevPos.copy(s.desired);
    } else {
      s.prevPos.copy(ship.position);
      // Smooth physical interpolation in 3D world space (never teleports!)
      const followRate = Math.min(dt * 4.5, 1);
      ship.position.lerp(s.desired, followRate);
    }

    // Compute TRUE world-space travel velocity & orient astronaut along its flight direction
    s.vel.copy(ship.position).sub(s.prevPos);
    if (s.vel.lengthSq() > 0.000004) {
      const lookTarget = s.toPt.copy(ship.position).addScaledVector(s.vel, 10);
      s.lookMat.lookAt(lookTarget, ship.position, s.up);
      s.targetQuat.setFromRotationMatrix(s.lookMat);
      if (flyingHeadFirst) {
        // Lean forward into the flight vector like an EVA thruster glide
        s.targetQuat.multiply(s.pitchQuat);
      } else {
        // Gentle upright orbital inspection roll around Mars
        s.standQuat.setFromAxisAngle(s.up, Math.sin(elapsed * 0.9) * 0.15);
        s.targetQuat.multiply(s.standQuat);
      }
      ship.quaternion.slerp(s.targetQuat, Math.min(dt * 5.0, 1));
    }

    // Scale gently for visibility across the huge Solar System scale
    const nextScale = THREE.MathUtils.lerp(ship.scale.x, targetScale, Math.min(dt * 3.5, 1));
    ship.scale.setScalar(nextScale);

    // Jetpack flame animation
    const flicker = 0.82 + Math.sin(elapsed * 26) * 0.2;
    [thrustLeftRef.current, thrustRightRef.current].forEach((mesh) => {
      if (!mesh) return;
      mesh.visible = !reducedMotion;
      mesh.scale.set(0.95, thrustLevel * flicker, 0.95);
    });

    // Update glowing dotted world-space flight path trail
    if (!reducedMotion) {
      trailSpawnTimerRef.current += dt;
      if (trailSpawnTimerRef.current > 0.075) {
        trailSpawnTimerRef.current = 0;
        const pool = trailPoolRef.current;
        const p = pool[trailIdxRef.current];
        trailIdxRef.current = (trailIdxRef.current + 1) % pool.length;
        p.pos.copy(ship.position);
        p.life = 1.0;
        p.maxLife = 2.6;
      }

      const arr = trailGeom.attributes.position.array;
      const pool = trailPoolRef.current;
      for (let i = 0; i < pool.length; i++) {
        const p = pool[i];
        if (p.life > 0) {
          p.life = Math.max(0, p.life - dt / p.maxLife);
          arr[i * 3] = p.pos.x;
          arr[i * 3 + 1] = p.pos.y;
          arr[i * 3 + 2] = p.pos.z;
        } else {
          arr[i * 3] = 9999;
          arr[i * 3 + 1] = 9999;
          arr[i * 3 + 2] = 9999;
        }
      }
      trailGeom.attributes.position.needsUpdate = true;
    }

    // Export ACTUAL live world-space astronaut position for camera-follow mode
    if (planetPositionsRef?.current) {
      if (!planetPositionsRef.current.astronaut) {
        planetPositionsRef.current.astronaut = new THREE.Vector3();
      }
      planetPositionsRef.current.astronaut.copy(ship.position);
    }
  });

  const handlePointerOver = (e) => {
    if (!interactive || e.pointerType === 'touch') return;
    e.stopPropagation();
    setHovered(true);
    spaceAmbience.playHoverTick();
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e) => {
    if (e.pointerType === 'touch') return;
    e.stopPropagation();
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  const handleClick = (e) => {
    if (!interactive || e.delta > 6) return;
    e.stopPropagation();
    onSelect?.(ASTRONAUT_EXPLORER_TARGET);
  };

  return (
    <group name="astronaut-space-journey">
      {/* Bright glowing world-space travel wake trail */}
      <points ref={trailPointsRef} geometry={trailGeom} frustumCulled={false} raycast={() => null}>
        <pointsMaterial
          map={glowTex}
          color="#7dd3fc"
          size={0.58}
          sizeAttenuation
          transparent
          opacity={0.72}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Travelling Original Astronaut Explorer */}
      <group ref={explorerRef} scale={1.06} name="astronaut-explorer">
        {/* Clickable hit target for optional Follow Astronaut camera mode */}
        <mesh
          position={[0, 1.0, 0]}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
          name="astronaut-explorer-hit"
        >
          <sphereGeometry args={[1.65, 14, 14]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {interactive && hovered && !isSelected && (
          <Html position={[0, 2.55, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
            <div className="pointer-events-none flex items-center gap-1.5 whitespace-nowrap rounded-full border border-sky-300/45 bg-slate-950/90 px-3 py-1 text-[11px] font-medium tracking-[0.14em] text-sky-100 uppercase shadow-[0_4px_20px_rgba(0,0,0,0.65)] backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span>Astronaut</span>
              <span className="text-slate-500">&middot;</span>
              <span className="text-sky-300">Follow Journey</span>
            </div>
          </Html>
        )}

        {/* Dedicated soft suit fill light so astronaut stays readable anywhere in space */}
        {!isCompact && (
          <pointLight position={[0, 1.2, 1.5]} color="#e0f2fe" intensity={2.6} distance={6.5} decay={1.6} />
        )}

        <primitive object={explorerScene} />

        {/* Twin realistic white-blue jetpack thrust plumes */}
        {[-0.14, 0.14].map((xPos, idx) => (
          <mesh
            key={xPos}
            ref={idx === 0 ? thrustLeftRef : thrustRightRef}
            position={[xPos, 0.88, -0.34]}
            rotation={[Math.PI, 0, 0]}
            raycast={() => null}
          >
            <coneGeometry args={[0.085, 0.72, 10]} />
            <meshBasicMaterial
              color="#7dd3fc"
              transparent
              opacity={0.86}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
