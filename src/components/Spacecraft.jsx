import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { spaceAmbience } from '../utils/spaceAudio';
import { createGlowSpriteTexture } from '../utils/textures';

const TRAIL_COUNT = 32;

export const SPACECRAFT_TARGET = {
  id: 'spacecraft',
  name: 'Explorer Horizon',
  kind: 'spacecraft',
  radius: 1.1,
};

export default function Spacecraft({
  interactive = true,
  isSelected = false,
  approachTarget = null,
  reducedMotion = false,
  isCompact = false,
  planetPositionsRef = null,
  onSelect = null,
}) {
  const shipRef = useRef(null);
  const exhaustLeftRef = useRef(null);
  const exhaustRightRef = useRef(null);
  const reticleRef = useRef(null);
  const strobeMatRef = useRef(null);
  const trailRef = useRef(null);
  const relayRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  // Sweeping non-obstructive 3D trajectory weaving around inner/mid/outer solar system
  const curve = useMemo(() => {
    const pts = [
      new THREE.Vector3(-21, 5.2, 16),
      new THREE.Vector3(-9, 8.6, 22),
      new THREE.Vector3(11, 6.4, 20),
      new THREE.Vector3(24, 3.8, 7),
      new THREE.Vector3(29, 7.2, -13),
      new THREE.Vector3(16, 10.2, -26),
      new THREE.Vector3(-6, 7.8, -24),
      new THREE.Vector3(-26, 4.6, -15),
      new THREE.Vector3(-31, 6.8, 2),
    ];
    return new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.5);
  }, []);

  const trailGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL_COUNT * 3), 3));
    return g;
  }, []);

  const trailTex = useMemo(() => createGlowSpriteTexture(0.0, 0.2), []);

  useEffect(() => {
    return () => {
      trailGeo.dispose();
      trailTex?.dispose();
    };
  }, [trailGeo, trailTex]);

  const progressRef = useRef(0.14);
  const posRef = useRef(new THREE.Vector3());
  const aheadRef = useRef(new THREE.Vector3());
  const trailPosRef = useRef(new THREE.Vector3());
  const upRef = useRef(new THREE.Vector3(0, 1, 0));
  const lookMatRef = useRef(new THREE.Matrix4());
  const targetQuatRef = useRef(new THREE.Quaternion());
  const relayAngleRef = useRef(1.9);
  const transferRef = useRef({
    targetId: null,
    progress: 0,
    startPos: new THREE.Vector3(),
    ctrlPos: new THREE.Vector3(),
    goalPos: new THREE.Vector3(),
    tempA: new THREE.Vector3(),
    tempB: new THREE.Vector3(),
  });

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const elapsed = clock.getElapsedTime();
    const speed = reducedMotion ? 0.002 : 0.016;
    progressRef.current = (progressRef.current + dt * speed) % 1;

    // Default cruise trajectory point
    curve.getPointAt(progressRef.current, posRef.current);
    curve.getPointAt((progressRef.current + 0.006) % 1, aheadRef.current);

    // Smooth curved transfer arc toward selected planet when approaching/orbiting
    const activeTargetId =
      approachTarget && approachTarget.id !== 'spacecraft' ? approachTarget.id : null;
    const tf = transferRef.current;

    if (activeTargetId && !reducedMotion && planetPositionsRef?.current) {
      const liveTarget =
        activeTargetId === 'sun'
          ? tf.tempA.set(0, 0, 0)
          : planetPositionsRef.current[activeTargetId];

      if (liveTarget) {
        if (tf.targetId !== activeTargetId) {
          tf.targetId = activeTargetId;
          tf.progress = 0;
          if (shipRef.current) {
            tf.startPos.copy(shipRef.current.position);
          } else {
            tf.startPos.copy(posRef.current);
          }
        }
        tf.progress = Math.min(tf.progress + dt * 0.92, 1);
        const eased = 1 - Math.pow(1 - tf.progress, 3);

        // Safe standoff distance outside planet surface, Saturn rings, & moons
        const safeR =
          activeTargetId === 'sun'
            ? 8.8
            : activeTargetId === 'saturn'
            ? 5.8
            : Math.max((approachTarget.radius || 0.8) * 3.2, 2.8);
        const dir = tf.tempB.copy(tf.startPos).sub(liveTarget);
        if (dir.lengthSq() < 0.01) dir.set(1, 0.35, 1);
        dir.normalize();
        tf.goalPos.copy(liveTarget).addScaledVector(dir, safeR);
        tf.goalPos.y += 1.1;

        // Arc control point lifts smoothly above ecliptic plane to avoid collisions
        tf.ctrlPos.lerpVectors(tf.startPos, tf.goalPos, 0.5);
        tf.ctrlPos.y += Math.max(4.5, tf.startPos.distanceTo(tf.goalPos) * 0.2);

        // Quadratic Bezier evaluation
        const inv = 1 - eased;
        posRef.current.set(
          inv * inv * tf.startPos.x + 2 * inv * eased * tf.ctrlPos.x + eased * eased * tf.goalPos.x,
          inv * inv * tf.startPos.y + 2 * inv * eased * tf.ctrlPos.y + eased * eased * tf.goalPos.y,
          inv * inv * tf.startPos.z + 2 * inv * eased * tf.ctrlPos.z + eased * eased * tf.goalPos.z
        );

        // Look-ahead along Bezier curve (or gently orbit once arrived)
        const nextT = Math.min(eased + 0.03, 1);
        const nextInv = 1 - nextT;
        if (tf.progress < 0.98) {
          aheadRef.current.set(
            nextInv * nextInv * tf.startPos.x + 2 * nextInv * nextT * tf.ctrlPos.x + nextT * nextT * tf.goalPos.x,
            nextInv * nextInv * tf.startPos.y + 2 * nextInv * nextT * tf.ctrlPos.y + nextT * nextT * tf.goalPos.y,
            nextInv * nextInv * tf.startPos.z + 2 * nextInv * nextT * tf.ctrlPos.z + nextT * nextT * tf.goalPos.z
          );
        } else {
          aheadRef.current.copy(liveTarget);
        }
      }
    } else if (tf.targetId) {
      // Smoothly return back to cruise track
      tf.targetId = null;
      tf.progress = 0;
    }

    if (shipRef.current) {
      shipRef.current.position.copy(posRef.current);
      // Orient +Z nose smoothly along the curve tangent with slight graceful bank
      lookMatRef.current.lookAt(aheadRef.current, posRef.current, upRef.current);
      targetQuatRef.current.setFromRotationMatrix(lookMatRef.current);
      shipRef.current.quaternion.slerp(targetQuatRef.current, Math.min(dt * 4, 1));

      if (planetPositionsRef) {
        if (!planetPositionsRef.current.spacecraft) {
          planetPositionsRef.current.spacecraft = new THREE.Vector3();
        }
        planetPositionsRef.current.spacecraft.copy(posRef.current);
      }
    }

    if (reticleRef.current) {
      // Hover-only reticle so close-up chase view stays clean and cinematic
      const targetOpacity = interactive && hovered && !isSelected ? 0.52 : 0;
      reticleRef.current.material.opacity = THREE.MathUtils.damp(
        reticleRef.current.material.opacity,
        targetOpacity,
        8.0,
        dt
      );
      reticleRef.current.rotation.z += dt * 0.45;
    }

    // Animated ion thruster plasma flicker (flares stronger during transfer burn)
    const burnBoost = tf.targetId && tf.progress < 0.95 ? 1.48 : 1.0;
    const flicker = reducedMotion
      ? 1
      : (0.85 + Math.sin(elapsed * 26) * 0.16 + Math.cos(elapsed * 17) * 0.08) * burnBoost;
    if (exhaustLeftRef.current) {
      exhaustLeftRef.current.scale.set(1, flicker, 1);
    }
    if (exhaustRightRef.current) {
      exhaustRightRef.current.scale.set(1, flicker * 0.96, 1);
    }

    // Blinking anti-collision navigation strobe
    if (strobeMatRef.current) {
      const pulse = Math.pow(Math.max(0, Math.sin(elapsed * 4.5)), 6);
      strobeMatRef.current.emissiveIntensity = 0.6 + pulse * 2.8;
    }

    // Update glowing ion wake trail along curve behind spacecraft
    if (trailRef.current) {
      const arr = trailGeo.attributes.position.array;
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const backT = (progressRef.current - i * 0.0028 + 1) % 1;
        curve.getPointAt(backT, trailPosRef.current);
        arr[i * 3] = trailPosRef.current.x;
        arr[i * 3 + 1] = trailPosRef.current.y;
        arr[i * 3 + 2] = trailPosRef.current.z;
      }
      trailGeo.attributes.position.needsUpdate = true;
    }

    // Occasional distant relay satellite drifting quietly on tilted outer track
    if (relayRef.current) {
      relayAngleRef.current += dt * (reducedMotion ? 0.02 : 0.12);
      const a = relayAngleRef.current;
      relayRef.current.position.set(
        Math.cos(a) * 36.5,
        Math.sin(a * 1.4) * 5.5 + 3.2,
        Math.sin(a) * 36.5
      );
      relayRef.current.rotation.y += dt * 0.6;
      relayRef.current.rotation.z = Math.sin(elapsed * 0.7) * 0.18;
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
    onSelect?.(SPACECRAFT_TARGET);
  };

  return (
    <group name="spacecraft-system">
      {/* Subtle glowing round ion wake trail */}
      {!isCompact && (
        <points ref={trailRef} geometry={trailGeo} frustumCulled={false}>
          <pointsMaterial
            map={trailTex}
            color="#60c5ff"
            size={0.34}
            sizeAttenuation
            transparent
            opacity={0.58}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      )}

      {/* Detailed 3D Deep-Space Exploration Vessel */}
      <group ref={shipRef} scale={0.86} name="exploration-spacecraft">
        {/* Generous click hit target */}
        <mesh
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
          name="spacecraft-hit"
        >
          <sphereGeometry args={[1.55, 14, 14]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* Subtle targeting reticle ring on hover / follow */}
        <mesh ref={reticleRef} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.18, 1.24, 48]} />
          <meshBasicMaterial
            color={isSelected ? '#fbbf24' : '#38bdf8'}
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {interactive && hovered && !isSelected && (
          <Html position={[0, 1.15, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
            <div className="pointer-events-none flex items-center gap-1.5 whitespace-nowrap rounded-full border border-sky-300/45 bg-slate-950/90 px-3 py-1 text-[11px] font-medium tracking-[0.14em] text-sky-100 uppercase shadow-[0_4px_20px_rgba(0,0,0,0.65)] backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
              <span>Explorer Horizon</span>
              <span className="text-slate-500">&middot;</span>
              <span className="text-sky-300">Follow</span>
            </div>
          </Html>
        )}

        {/* Main sleek aerodynamic fuselage */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.19, 0.96, 8, 16]} />
          <meshStandardMaterial color="#d2dbe6" metalness={0.74} roughness={0.26} />
        </mesh>

        {/* Twin forward telemetry sensor booms */}
        {[-0.09, 0.09].map((x) => (
          <mesh key={x} position={[x, -0.04, 0.72]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.012, 0.018, 0.36, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
          </mesh>
        ))}

        {/* Forward dark heat-shield nose cone */}
        <mesh position={[0, 0, 0.68]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.16, 0.34, 14]} />
          <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.32} />
        </mesh>

        {/* Illuminated cockpit canopy visor */}
        <mesh position={[0, 0.14, 0.32]} scale={[0.9, 0.55, 1.4]}>
          <sphereGeometry args={[0.14, 12, 10]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={1.15}
            metalness={0.9}
            roughness={0.12}
          />
        </mesh>

        {/* Swept radiator / stabilizer wings */}
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[side * 0.44, -0.02, -0.14]} rotation={[0, side * 0.28, side * -0.08]}>
              <boxGeometry args={[0.66, 0.032, 0.34]} />
              <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.32} />
            </mesh>
            {/* Accent solar strip */}
            <mesh position={[side * 0.52, 0.0, -0.16]} rotation={[0, side * 0.28, side * -0.08]}>
              <boxGeometry args={[0.38, 0.038, 0.18]} />
              <meshStandardMaterial
                color="#1d4ed8"
                emissive="#0ea5e9"
                emissiveIntensity={0.45}
                metalness={0.6}
                roughness={0.22}
              />
            </mesh>
            {/* Twin ion thruster nacelles */}
            <mesh position={[side * 0.26, -0.02, -0.58]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.085, 0.11, 0.42, 12]} />
              <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.28} />
            </mesh>
            {/* Wingtip aviation nav lights (port red / starboard green) */}
            <mesh position={[side * 0.76, -0.01, -0.22]}>
              <sphereGeometry args={[0.03, 8, 8]} />
              <meshBasicMaterial color={side < 0 ? '#f87171' : '#34d399'} />
            </mesh>
            {/* Glowing ion core ring */}
            <mesh position={[side * 0.26, -0.02, -0.8]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.068, 0.068, 0.04, 12]} />
              <meshBasicMaterial color="#e0f2fe" />
            </mesh>
            {/* Animated dual-layer cyan-white plasma exhaust cone */}
            <group
              ref={side < 0 ? exhaustLeftRef : exhaustRightRef}
              position={[side * 0.26, -0.02, -1.16]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <mesh>
                <coneGeometry args={[0.088, 0.78, 10]} />
                <meshBasicMaterial
                  color="#38bdf8"
                  transparent
                  opacity={0.74}
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                />
              </mesh>
              <mesh position={[0, -0.14, 0]}>
                <coneGeometry args={[0.045, 0.44, 8]} />
                <meshBasicMaterial
                  color="#e0f2fe"
                  transparent
                  opacity={0.9}
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                />
              </mesh>
            </group>
          </group>
        ))}

        {/* Dorsal vertical fin */}
        <mesh position={[0, 0.24, -0.36]} rotation={[-0.38, 0, 0]}>
          <boxGeometry args={[0.03, 0.28, 0.34]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.76} roughness={0.3} />
        </mesh>

        {/* High-gain comms dish */}
        <mesh position={[0, 0.24, 0.02]} rotation={[0.45, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.02, 0.07, 14]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.68} roughness={0.26} />
        </mesh>

        {/* Blinking amber navigation strobe */}
        <mesh position={[0, 0.4, -0.46]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshStandardMaterial
            ref={strobeMatRef}
            color="#fde68a"
            emissive="#fbbf24"
            emissiveIntensity={1.6}
          />
        </mesh>

        {/* Subtle local engine light illuminating rear hull */}
        {!isCompact && (
          <pointLight position={[0, 0, -1.1]} color="#38bdf8" intensity={1.8} distance={4.5} decay={2} />
        )}
      </group>

      {/* Quiet distant relay satellite for living orbital motion */}
      <group ref={relayRef} scale={0.55} name="relay-satellite">
        <mesh>
          <boxGeometry args={[0.26, 0.26, 0.32]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh position={[-0.55, 0, 0]}>
          <boxGeometry args={[0.72, 0.025, 0.28]} />
          <meshStandardMaterial color="#1e40af" emissive="#0369a1" emissiveIntensity={0.4} metalness={0.6} roughness={0.25} />
        </mesh>
        <mesh position={[0.55, 0, 0]}>
          <boxGeometry args={[0.72, 0.025, 0.28]} />
          <meshStandardMaterial color="#1e40af" emissive="#0369a1" emissiveIntensity={0.4} metalness={0.6} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <sphereGeometry args={[0.055, 8, 8]} />
          <meshBasicMaterial color="#67e8f9" />
        </mesh>
      </group>
    </group>
  );
}
