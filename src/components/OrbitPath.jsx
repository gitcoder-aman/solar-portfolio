import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

const SEGMENTS = 192;

export default function OrbitPath({ radius, color = '#64748b', opacity = 0.24 }) {
  const geometry = useMemo(() => {
    const points = [];
    for (let i = 0; i < SEGMENTS; i++) {
      const theta = (i / SEGMENTS) * Math.PI * 2;
      points.push(
        new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius)
      );
    }
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [radius]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <lineLoop geometry={geometry}>
      <lineBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </lineLoop>
  );
}
