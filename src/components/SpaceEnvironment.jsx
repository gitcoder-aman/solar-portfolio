import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import StarField from './StarField';
import SpaceEffects from './SpaceEffects';
import { createGlowSpriteTexture } from '../utils/textures';
import { loadTextureCached } from '../utils/textureLoader';

const GALAXY_SKY_VERTEX = `
  varying vec3 vWorldDir;
  void main() {
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GALAXY_SKY_FRAGMENT = `
  varying vec3 vWorldDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);

    // Tilted galactic plane matching StarField tilt (~28 deg)
    float tilt = 0.49;
    float gy = dir.y * cos(tilt) - dir.z * sin(tilt);
    float galacticBand = exp(-abs(gy) * 4.2);

    float n1 = fbm(dir * 2.6);
    float n2 = fbm(dir * 5.4 + vec3(2.1, -1.4, 3.7));

    vec3 deepSpace = vec3(0.008, 0.015, 0.036);
    vec3 darkBlue = vec3(0.025, 0.062, 0.145);
    vec3 cosmicViolet = vec3(0.065, 0.038, 0.125);
    vec3 nebulaTeal = vec3(0.018, 0.075, 0.125);

    vec3 color = mix(deepSpace, darkBlue, n1 * 0.65);
    color += darkBlue * galacticBand * (0.45 + n2 * 0.55);
    color += cosmicViolet * galacticBand * smoothstep(0.42, 0.85, n1) * 0.65;
    color += nebulaTeal * smoothstep(0.55, 0.9, n2) * 0.35;

    gl_FragColor = vec4(color, 1.0);
  }
`;

const NEBULA_CLOUDS = [
  { pos: [-125, 44, -138], scale: 185, color: '#214896', opacity: 0.16 },
  { pos: [138, -28, -112], scale: 162, color: '#452b88', opacity: 0.14 },
  { pos: [98, 62, 132], scale: 175, color: '#17527a', opacity: 0.12 },
  { pos: [-142, -46, 98], scale: 168, color: '#243c8c', opacity: 0.14 },
  { pos: [25, 92, -165], scale: 145, color: '#6b3358', opacity: 0.08 },
  { pos: [-48, -88, -145], scale: 150, color: '#184e68', opacity: 0.1 },
];

export default function SpaceEnvironment({
  starCount = 5600,
  dustCount = 380,
  reducedMotion = false,
}) {
  const { camera } = useThree();
  const backdropGroupRef = useRef(null);
  const milkyWayRef = useRef(null);
  const nebulaTexture = useMemo(() => createGlowSpriteTexture(0.0, 0.38), []);
  const [milkyWayTex, setMilkyWayTex] = useState(null);

  useEffect(() => {
    let mounted = true;
    loadTextureCached('/textures/2k_stars_milky_way.jpg', {
      isColor: true,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      anisotropy: 4,
    }).then((tex) => {
      if (mounted && tex) setMilkyWayTex(tex);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      nebulaTexture?.dispose();
    };
  }, [nebulaTexture]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    if (reducedMotion) return;
    // Subtle deep-space parallax reacting gently to camera position
    if (backdropGroupRef.current) {
      const targetX = -camera.position.x * 0.00045;
      const targetY = -camera.position.y * 0.00045;
      backdropGroupRef.current.rotation.y = THREE.MathUtils.damp(
        backdropGroupRef.current.rotation.y,
        targetX,
        2.5,
        dt
      );
      backdropGroupRef.current.rotation.x = THREE.MathUtils.damp(
        backdropGroupRef.current.rotation.x,
        targetY,
        2.5,
        dt
      );
    }
    if (milkyWayRef.current) {
      milkyWayRef.current.rotation.y += 0.0012 * dt;
    }
  });

  return (
    <group name="space-environment">
      <group ref={backdropGroupRef} name="deep-space-parallax">
        {/* Deep black & dark-blue galaxy sky dome */}
        <mesh name="galaxy-sky-dome">
          <sphereGeometry args={[360, 48, 32]} />
          <shaderMaterial
            vertexShader={GALAXY_SKY_VERTEX}
            fragmentShader={GALAXY_SKY_FRAGMENT}
            side={THREE.BackSide}
            depthWrite={false}
          />
        </mesh>

        {/* Rich real 2K Milky Way galactic band */}
        {milkyWayTex && (
          <mesh ref={milkyWayRef} rotation={[0.49, 0.25, 0.12]} name="milky-way-sphere">
            <sphereGeometry args={[340, 48, 32]} />
            <meshBasicMaterial
              map={milkyWayTex}
              color="#a4bfe8"
              transparent
              opacity={0.54}
              side={THREE.BackSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        )}

        {/* Multi-layer distant nebula clouds */}
        {NEBULA_CLOUDS.map((cloud, index) => (
          <sprite
            key={index}
            position={cloud.pos}
            scale={[cloud.scale, cloud.scale, 1]}
          >
            <spriteMaterial
              map={nebulaTexture}
              color={cloud.color}
              transparent
              opacity={cloud.opacity}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
        ))}
      </group>

      {/* Multi-size, multi-brightness starfield */}
      <StarField count={starCount} reducedMotion={reducedMotion} />

      {/* Distant spiral galaxies, cosmic dust & occasional shooting stars */}
      <SpaceEffects dustCount={dustCount} reducedMotion={reducedMotion} />

      {/* Balanced space fill so sunlit vs dark hemispheres read realistically */}
      <ambientLight intensity={0.22} color="#345088" />
      <hemisphereLight args={['#2b467a', '#070c18', 0.22]} />
    </group>
  );
}
