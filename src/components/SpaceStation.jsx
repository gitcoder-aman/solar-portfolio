import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { SPACE_STATION_CONFIG } from '../data/portfolioData';

export default function SpaceStation({
  interactive = true,
  isSelected = false,
  hideLabelWhenSelected = false,
  showPersistentLabels = false,
  reducedMotion = false,
  onSelect,
  planetPositionsRef,
}) {
  const bodyGroupRef = useRef(null);
  const scaleGroupRef = useRef(null);
  const stationSpinRef = useRef(null);
  const ringRef = useRef(null);
  const beaconMatRef = useRef(null);
  const selectionRingRef = useRef(null);
  const angleRef = useRef(SPACE_STATION_CONFIG.initialAngle);
  const worldPosRef = useRef(new THREE.Vector3());

  const [hovered, setHovered] = useState(false);

  const initialPos = useMemo(
    () => [
      Math.cos(SPACE_STATION_CONFIG.initialAngle) * SPACE_STATION_CONFIG.orbitRadius,
      0,
      Math.sin(SPACE_STATION_CONFIG.initialAngle) * SPACE_STATION_CONFIG.orbitRadius,
    ],
    []
  );

  useEffect(() => {
    if (!interactive && hovered) {
      setHovered(false);
    }
  }, [interactive, hovered]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const motionScale = reducedMotion ? 0.12 : 1.0;
    const elapsed = state.clock.getElapsedTime();
    angleRef.current += SPACE_STATION_CONFIG.orbitSpeed * dt * motionScale;

    if (bodyGroupRef.current) {
      const a = angleRef.current;
      bodyGroupRef.current.position.set(
        Math.cos(a) * SPACE_STATION_CONFIG.orbitRadius,
        0,
        Math.sin(a) * SPACE_STATION_CONFIG.orbitRadius
      );

      if (planetPositionsRef) {
        bodyGroupRef.current.getWorldPosition(worldPosRef.current);
        if (!planetPositionsRef.current[SPACE_STATION_CONFIG.id]) {
          planetPositionsRef.current[SPACE_STATION_CONFIG.id] = new THREE.Vector3();
        }
        planetPositionsRef.current[SPACE_STATION_CONFIG.id].copy(worldPosRef.current);
      }
    }

    if (stationSpinRef.current && !reducedMotion) {
      stationSpinRef.current.rotation.y += SPACE_STATION_CONFIG.rotationSpeed * dt;
    }

    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z -= 0.75 * dt;
    }

    if (beaconMatRef.current) {
      const blink = 0.55 + 0.45 * Math.sin(elapsed * 4.2);
      beaconMatRef.current.emissiveIntensity = 1.2 + blink * 1.4;
    }

    if (scaleGroupRef.current) {
      const targetScale = interactive ? (isSelected ? 1.18 : hovered ? 1.14 : 1.0) : 1.0;
      const next = THREE.MathUtils.damp(scaleGroupRef.current.scale.x, targetScale, 8.5, dt);
      scaleGroupRef.current.scale.setScalar(next);
    }

    if (selectionRingRef.current) {
      const targetOpacity = isSelected ? 0.55 : hovered && interactive ? 0.38 : 0.0;
      selectionRingRef.current.material.opacity = THREE.MathUtils.damp(
        selectionRingRef.current.material.opacity,
        targetOpacity,
        9.0,
        dt
      );
      selectionRingRef.current.rotation.z += 0.4 * dt;
    }
  });

  const handlePointerOver = (e) => {
    if (!interactive || e.pointerType === 'touch') return;
    e.stopPropagation();
    setHovered(true);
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
    onSelect?.(SPACE_STATION_CONFIG);
  };

  const showLabel =
    interactive &&
    (isSelected ? !hideLabelWhenSelected : hovered || (showPersistentLabels && !hideLabelWhenSelected));

  return (
    <group ref={bodyGroupRef} position={initialPos} name="space-station">
      {/* Generous invisible hit target */}
      <mesh
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
        name="space-station-hit"
      >
        <sphereGeometry args={[1.65, 16, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Subtle targeting reticle ring */}
      <mesh ref={selectionRingRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.45, 1.5, 48]} />
        <meshBasicMaterial
          color="#22d3ee"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Hover label */}
      {showLabel && (
        <Html
          position={[0, 1.35, 0]}
          center
          zIndexRange={[5, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="pointer-events-none flex items-center gap-1.5 whitespace-nowrap rounded-full border border-cyan-300/35 bg-slate-950/85 px-3 py-1 text-[11px] font-medium tracking-[0.14em] text-cyan-100 uppercase shadow-[0_4px_20px_rgba(0,0,0,0.65)] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            <span>Space Station</span>
            <span className="text-slate-400">&middot;</span>
            <span className="text-cyan-300">Contact</span>
          </div>
        </Html>
      )}

      {/* 3D Orbital Space Station Model */}
      <group ref={scaleGroupRef}>
        <group
          ref={stationSpinRef}
          rotation={[0.2, 0, 0.15]}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
        >
          {/* Central pressurized cylindrical core */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.14, 0.14, 1.45, 20]} />
            <meshStandardMaterial color="#d8e0eb" metalness={0.72} roughness={0.3} />
          </mesh>

          {/* Docking node sphere */}
          <mesh>
            <sphereGeometry args={[0.22, 20, 20]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.68} roughness={0.28} />
          </mesh>

          {/* Command mast & blinking cyan beacon */}
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.04, 0.06, 0.45, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshStandardMaterial
              ref={beaconMatRef}
              color="#67e8f9"
              emissive="#22d3ee"
              emissiveIntensity={2.0}
              roughness={0.2}
            />
          </mesh>

          {/* Rotating micro-habitat ring */}
          <group ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <torusGeometry args={[0.56, 0.065, 14, 48]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.32} />
            </mesh>
            {/* Glowing inner viewport band */}
            <mesh>
              <torusGeometry args={[0.5, 0.015, 8, 48]} />
              <meshStandardMaterial
                color="#38bdf8"
                emissive="#0ea5e9"
                emissiveIntensity={1.6}
                roughness={0.2}
              />
            </mesh>
            {/* Ring spokes */}
            <mesh>
              <boxGeometry args={[1.08, 0.04, 0.04]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.3} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <boxGeometry args={[1.08, 0.04, 0.04]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.3} />
            </mesh>
          </group>

          {/* Solar panel support boom */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <boxGeometry args={[0.04, 2.35, 0.04]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.82} roughness={0.32} />
          </mesh>

          {/* Port & starboard solar array wings */}
          {[-0.95, 0.95].map((xPos) => (
            <group key={xPos} position={[xPos, 0, 0]}>
              <mesh position={[0, 0.3, 0]}>
                <boxGeometry args={[0.38, 0.56, 0.025]} />
                <meshStandardMaterial
                  color="#1d4ed8"
                  emissive="#0c4a6e"
                  emissiveIntensity={0.45}
                  metalness={0.6}
                  roughness={0.25}
                />
              </mesh>
              <mesh position={[0, -0.3, 0]}>
                <boxGeometry args={[0.38, 0.56, 0.025]} />
                <meshStandardMaterial
                  color="#1d4ed8"
                  emissive="#0c4a6e"
                  emissiveIntensity={0.45}
                  metalness={0.6}
                  roughness={0.25}
                />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}
