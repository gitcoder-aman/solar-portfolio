import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { SUN_CONFIG } from '../data/planets';
import { SUN_PORTFOLIO_TARGET } from '../data/portfolioData';
import { createGlowSpriteTexture, createSunTexture } from '../utils/textures';
import { loadTextureCached } from '../utils/textureLoader';
import SolarEffects from './SolarEffects';

const NOISE_GLSL = `
  float hash31(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float vnoise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
          mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
          mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float sfbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * vnoise(p);
      p *= 2.07;
      a *= 0.5;
    }
    return v;
  }
`;

// ---------------------------------------------------------------------------
// Turbulent Animated Photosphere (2K real map + 3D plasma convection warp)
// ---------------------------------------------------------------------------
const PHOTOSPHERE_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalDir;

  void main() {
    vUv = uv;
    vLocalDir = normalize(position);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const PHOTOSPHERE_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalDir;

  ${NOISE_GLSL}

  void main() {
    vec3 dir = normalize(vLocalDir);

    // Slow 3D turbulent convection warp
    float warpA = sfbm(dir * 3.8 + vec3(uTime * 0.09, -uTime * 0.06, uTime * 0.05));
    float warpB = sfbm(dir * 7.6 + vec3(-uTime * 0.14, uTime * 0.11, -uTime * 0.08));
    vec2 uvWarp = vec2((warpA - 0.5) * 0.032, (warpB - 0.5) * 0.022);

    vec2 driftA = vec2(uTime * 0.008, uTime * 0.002) + uvWarp;
    vec2 driftB = vec2(-uTime * 0.005, -uTime * 0.003) - uvWarp * 0.7;

    vec3 texA = texture2D(uMap, vUv + driftA).rgb;
    vec3 texB = texture2D(uMap, vUv + driftB + vec2(0.37, 0.19)).rgb;
    vec3 baseSurface = mix(texA, texB, 0.42);

    // Bright yellow/white incandescent active plasma regions (solar faculae)
    float luminance = dot(baseSurface, vec3(0.299, 0.587, 0.114));
    float energy = clamp(luminance * 0.8 + warpB * 0.42 - 0.15, 0.0, 1.0);
    float hotSpots = smoothstep(0.66, 0.96, energy);

    vec3 deepOrange = vec3(0.95, 0.28, 0.04);
    vec3 solarAmber = vec3(1.0, 0.62, 0.12);
    vec3 hotYellow = vec3(1.0, 0.9, 0.44);
    vec3 incandescentWhite = vec3(1.0, 0.98, 0.9);

    vec3 plasmaRamp = mix(deepOrange, solarAmber, smoothstep(0.1, 0.45, energy));
    plasmaRamp = mix(plasmaRamp, hotYellow, smoothstep(0.45, 0.78, energy));
    plasmaRamp = mix(plasmaRamp, incandescentWhite, hotSpots);

    // Combine real 2K granulation detail with energetic plasma colors
    vec3 surface = mix(baseSurface * 1.32, plasmaRamp * 1.24, 0.45);

    // Physically inspired solar limb darkening with hot chromospheric edge
    float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float limb = pow(ndotv, 0.4);
    vec3 finalColor = surface * (0.76 + 0.34 * limb);
    finalColor += vec3(1.0, 0.46, 0.08) * (1.0 - limb) * 0.52;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

// ---------------------------------------------------------------------------
// Irregular Animated Multi-Layer Corona Shader (NO uniform ring edges)
// ---------------------------------------------------------------------------
const CORONA_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalDir;

  void main() {
    vLocalDir = normalize(position);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const CORONA_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uPower;
  uniform float uStrength;
  uniform float uNoiseScale;
  uniform float uNoiseAmp;
  uniform vec3 uInnerColor;
  uniform vec3 uOuterColor;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalDir;

  ${NOISE_GLSL}

  void main() {
    vec3 dir = normalize(vLocalDir);
    // On BackSide sphere: -dot(N, V) is 1.0 behind the Sun and 0.0 at the outer sphere edge!
    // This creates a seamless, feather-soft radial corona fading cleanly to zero in space.
    float radial = clamp(-dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);

    // Irregular animated plasma plumes & coronal streamers radiating outward
    float plumeA = sfbm(dir * uNoiseScale + vec3(uTime * 0.22, -uTime * 0.14, uTime * 0.18));
    float plumeB = sfbm(dir * (uNoiseScale * 2.2) + vec3(-uTime * 0.34, uTime * 0.22, -uTime * 0.18));
    float streamer = 1.0 - uNoiseAmp * 0.5 + (plumeA * 0.65 + plumeB * 0.35) * uNoiseAmp;

    float falloff = pow(radial, uPower) * smoothstep(0.0, 0.28, radial) * streamer;
    float intensity = clamp(falloff * uStrength, 0.0, 1.0);
    vec3 color = mix(uOuterColor, uInnerColor, pow(radial, 1.25) * (0.72 + 0.28 * plumeA));

    gl_FragColor = vec4(color, intensity);
  }
`;

export default function Sun({
  interactive = true,
  isSelected = false,
  hideLabelWhenSelected = false,
  reducedMotion = false,
  shadowMapSize = 1024,
  isCompact = false,
  onSelect,
}) {
  const groupRef = useRef(null);
  const meshRef = useRef(null);
  const photoMatRef = useRef(null);
  const chromoMatRef = useRef(null);
  const midCoronaMatRef = useRef(null);
  const outerCoronaMatRef = useRef(null);
  const haloRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const fallbackTexture = useMemo(() => createSunTexture(), []);
  const [sunTexture, setSunTexture] = useState(fallbackTexture);
  const haloTexture = useMemo(() => createGlowSpriteTexture(0.0, 0.28), []);

  useEffect(() => {
    let mounted = true;
    loadTextureCached(SUN_CONFIG.textureUrl, {
      isColor: true,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.RepeatWrapping,
      anisotropy: 8,
    }).then((tex) => {
      if (mounted && tex) {
        setSunTexture(tex);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      fallbackTexture?.dispose();
      haloTexture?.dispose();
    };
  }, [fallbackTexture, haloTexture]);

  const photosphereUniforms = useMemo(
    () => ({
      uMap: { value: sunTexture },
      uTime: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    if (photoMatRef.current) {
      photoMatRef.current.uniforms.uMap.value = sunTexture;
    }
  }, [sunTexture]);

  const chromoUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 2.4 },
      uStrength: { value: 0.95 },
      uNoiseScale: { value: 6.2 },
      uNoiseAmp: { value: 0.7 },
      uInnerColor: { value: new THREE.Color('#fff1be') },
      uOuterColor: { value: new THREE.Color('#ff6a14') },
    }),
    []
  );

  const midCoronaUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 3.4 },
      uStrength: { value: 0.85 },
      uNoiseScale: { value: 3.6 },
      uNoiseAmp: { value: 1.05 },
      uInnerColor: { value: new THREE.Color('#ffbd52') },
      uOuterColor: { value: new THREE.Color('#e0460b') },
    }),
    []
  );

  const outerCoronaUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 4.2 },
      uStrength: { value: 0.45 },
      uNoiseScale: { value: 2.4 },
      uNoiseAmp: { value: 0.95 },
      uInnerColor: { value: new THREE.Color('#ff9d36') },
      uOuterColor: { value: new THREE.Color('#b82c05') },
    }),
    []
  );

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const elapsed = clock.getElapsedTime();
    const animTime = reducedMotion ? 0 : elapsed;

    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y += SUN_CONFIG.rotationSpeed * dt;
    }

    if (photoMatRef.current) photoMatRef.current.uniforms.uTime.value = animTime;
    if (chromoMatRef.current) chromoMatRef.current.uniforms.uTime.value = animTime;
    if (midCoronaMatRef.current) midCoronaMatRef.current.uniforms.uTime.value = animTime;
    if (outerCoronaMatRef.current) outerCoronaMatRef.current.uniforms.uTime.value = animTime;

    if (groupRef.current) {
      const targetScale = interactive ? (isSelected ? 1.04 : hovered ? 1.03 : 1.0) : 1.0;
      const next = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 8.0, dt);
      groupRef.current.scale.setScalar(next);
    }

    if (haloRef.current) {
      const boost = interactive && (hovered || isSelected) ? 0.3 : 0;
      const pulse = reducedMotion ? 0 : Math.sin(elapsed * 1.15) * 0.14;
      const scale = SUN_CONFIG.radius * (3.75 + boost + pulse);
      haloRef.current.scale.set(scale, scale, 1);
      haloRef.current.material.opacity =
        0.3 +
        (interactive && (hovered || isSelected) ? 0.08 : 0) +
        (reducedMotion ? 0 : Math.sin(elapsed * 1.35) * 0.03);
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
    onSelect?.(SUN_PORTFOLIO_TARGET);
  };

  const showLabel = interactive && (isSelected ? !hideLabelWhenSelected : hovered);

  return (
    <group name="sun-group">
      {/* Main solar point light illuminating all planets cleanly */}
      <pointLight
        color="#fff2da"
        intensity={6.4}
        distance={0}
        decay={0.22}
        castShadow
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-camera-near={1}
        shadow-camera-far={70}
        shadow-bias={-0.002}
        shadow-normalBias={0.16}
      />

      {/* Localized warm solar bounce affecting only closest inner planets */}
      <pointLight
        color="#ff9c38"
        intensity={2.2}
        distance={21}
        decay={1.5}
      />

      {showLabel && (
        <Html
          position={[0, SUN_CONFIG.radius + 1.45, 0]}
          center
          zIndexRange={[5, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="pointer-events-none flex items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-300/35 bg-slate-950/85 px-3 py-1 text-[11px] font-medium tracking-[0.14em] text-amber-100 uppercase shadow-[0_4px_20px_rgba(0,0,0,0.65)] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            <span>Sun</span>
            <span className="text-slate-400">&middot;</span>
            <span className="text-amber-300">Home</span>
          </div>
        </Html>
      )}

      <group ref={groupRef}>
        {/* Animated Turbulent Photosphere */}
        <mesh
          ref={meshRef}
          name="sun-photosphere"
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
        >
          <sphereGeometry args={[SUN_CONFIG.radius, 64, 64]} />
          <shaderMaterial
            ref={photoMatRef}
            vertexShader={PHOTOSPHERE_VERTEX_SHADER}
            fragmentShader={PHOTOSPHERE_FRAGMENT_SHADER}
            uniforms={photosphereUniforms}
          />
        </mesh>

        {/* Corona Layer 1: Inner fiery chromosphere */}
        <mesh name="sun-chromosphere">
          <sphereGeometry args={[SUN_CONFIG.radius * 1.18, 48, 48]} />
          <shaderMaterial
            ref={chromoMatRef}
            vertexShader={CORONA_VERTEX_SHADER}
            fragmentShader={CORONA_FRAGMENT_SHADER}
            uniforms={chromoUniforms}
            transparent
            depthWrite={false}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Corona Layer 2: Irregular animated coronal streamers */}
        <mesh name="sun-corona-mid">
          <sphereGeometry args={[SUN_CONFIG.radius * 1.55, 48, 48]} />
          <shaderMaterial
            ref={midCoronaMatRef}
            vertexShader={CORONA_VERTEX_SHADER}
            fragmentShader={CORONA_FRAGMENT_SHADER}
            uniforms={midCoronaUniforms}
            transparent
            depthWrite={false}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Corona Layer 3: Soft fading outer corona glow */}
        <mesh name="sun-corona-outer">
          <sphereGeometry args={[SUN_CONFIG.radius * 2.15, 40, 32]} />
          <shaderMaterial
            ref={outerCoronaMatRef}
            vertexShader={CORONA_VERTEX_SHADER}
            fragmentShader={CORONA_FRAGMENT_SHADER}
            uniforms={outerCoronaUniforms}
            transparent
            depthWrite={false}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Curved magnetic solar flare arcs, heat waves & solar wind ejecta */}
        <SolarEffects reducedMotion={reducedMotion} isCompact={isCompact} />
      </group>

      {/* Subtle soft atmospheric solar bloom halo */}
      <sprite ref={haloRef} scale={[SUN_CONFIG.radius * 3.75, SUN_CONFIG.radius * 3.75, 1]}>
        <spriteMaterial
          map={haloTexture}
          color="#ffaa3d"
          transparent
          opacity={0.3}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      {/* Whisper-soft wide ambient solar scatter veil */}
      <sprite scale={[SUN_CONFIG.radius * 6.4, SUN_CONFIG.radius * 6.4, 1]}>
        <spriteMaterial
          map={haloTexture}
          color="#ff8c24"
          transparent
          opacity={0.09}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
    </group>
  );
}
