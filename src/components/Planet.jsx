import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { createPlanetTextures, createSaturnRingTexture } from '../utils/textures';
import { loadTextureCached } from '../utils/textureLoader';
import { SECTION_META } from '../data/portfolioData';
import { spaceAmbience } from '../utils/spaceAudio';
import MoonSystem from './MoonSystem';

const ATMOSPHERE_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 mvPosition = viewMatrix * worldPos;
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const ATMOSPHERE_FRAGMENT_SHADER = `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;

  void main() {
    float rim = clamp(1.0 + dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    // Boost atmospheric scattering gently on the sunlit limb
    vec3 sunDir = normalize(-vWorldPos);
    float sunFactor = smoothstep(-0.45, 0.75, dot(normalize(vWorldNormal), sunDir));
    float alpha = pow(rim, 4.2) * uIntensity * (0.4 + 0.8 * sunFactor);
    gl_FragColor = vec4(uColor, alpha);
  }
`;

const HIGHLIGHT_FRAGMENT_SHADER = `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float rim = clamp(1.0 + dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float alpha = pow(rim, 3.4) * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

// Earth night-side city lights (visible ONLY on the hemisphere facing away from the Sun)
const NIGHT_LIGHTS_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const NIGHT_LIGHTS_FRAGMENT_SHADER = `
  uniform sampler2D uNightMap;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 sunDir = normalize(-vWorldPos);
    float ndl = dot(normalize(vWorldNormal), sunDir);
    float nightMask = smoothstep(0.14, -0.26, ndl);
    vec3 lights = texture2D(uNightMap, vUv).rgb;
    float lum = dot(lights, vec3(0.299, 0.587, 0.114));
    vec3 warmCity = lights * vec3(1.25, 0.96, 0.65) * 1.45;
    gl_FragColor = vec4(warmCity * nightMask, nightMask * smoothstep(0.05, 0.35, lum));
  }
`;

// Earth cloud shadows cast onto sunlit surface directly beneath the cloud deck
const CLOUD_SHADOW_FRAGMENT_SHADER = `
  uniform sampler2D uCloudMap;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 sunDir = normalize(-vWorldPos);
    float ndl = dot(normalize(vWorldNormal), sunDir);
    if (ndl <= 0.02) discard;
    // Slight parallax UV offset simulating sun angle shadow cast from upper cloud deck
    vec2 shadowUv = vUv + vec2(0.0045, -0.0022);
    float cloudDensity = texture2D(uCloudMap, shadowUv).r;
    float shadowAlpha = smoothstep(0.25, 0.85, cloudDensity) * 0.36 * smoothstep(0.02, 0.35, ndl);
    gl_FragColor = vec4(0.01, 0.02, 0.05, shadowAlpha);
  }
`;

// Saturn ring shader with real alpha gaps + exact analytical planet shadow on rings
const SATURN_RING_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SATURN_RING_FRAGMENT_SHADER = `
  uniform sampler2D uRingMap;
  uniform vec3 uPlanetPos;
  uniform float uPlanetRadius;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec4 tex = texture2D(uRingMap, vec2(vUv.x, 0.5));
    if (tex.a < 0.015) discard;

    // Analytical ray-sphere shadow cast by Saturn onto its rings
    vec3 toSun = normalize(-vWorldPos);
    vec3 oc = vWorldPos - uPlanetPos;
    float tClosest = dot(-oc, toSun);
    float shadow = 1.0;

    if (tClosest > 0.0) {
      vec3 closestPt = vWorldPos + toSun * tClosest;
      float distToCenter = length(closestPt - uPlanetPos);
      // Soft penumbra edge
      shadow = smoothstep(uPlanetRadius * 0.96, uPlanetRadius * 1.05, distToCenter);
    }

    // Subtle icy particle brightness + deep realistic umbra shadow (with proper color space output)
    vec3 litColor = tex.rgb * (0.14 + 1.38 * shadow);
    gl_FragColor = vec4(litColor, tex.a * 0.96);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// Analytical ring shadow overlay cast ONTO Saturn's sunlit globe
const SATURN_PLANET_SHADOW_VERTEX = `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SATURN_PLANET_SHADOW_FRAGMENT = `
  uniform sampler2D uRingMap;
  uniform vec3 uPlanetPos;
  uniform vec3 uRingNormal;
  uniform float uInnerRadius;
  uniform float uOuterRadius;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec3 sunDir = normalize(-vWorldPos);
    float ndl = dot(normalize(vWorldNormal), sunDir);
    if (ndl <= 0.0) discard;

    float denom = dot(sunDir, uRingNormal);
    if (abs(denom) < 0.001) discard;

    float t = dot(uPlanetPos - vWorldPos, uRingNormal) / denom;
    if (t <= 0.0) discard;

    vec3 hitPos = vWorldPos + sunDir * t;
    float r = length(hitPos - uPlanetPos);
    if (r < uInnerRadius || r > uOuterRadius) discard;

    float u = (r - uInnerRadius) / (uOuterRadius - uInnerRadius);
    float ringAlpha = texture2D(uRingMap, vec2(u, 0.5)).a;
    float shadowOpacity = ringAlpha * 0.58 * smoothstep(0.0, 0.16, ndl);
    gl_FragColor = vec4(0.02, 0.02, 0.04, shadowOpacity);
  }
`;

function createRadialRingGeometry(innerRadius, outerRadius, segments = 128) {
  const geometry = new THREE.RingGeometry(innerRadius, outerRadius, segments, 1);
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  const v3 = new THREE.Vector3();
  const span = outerRadius - innerRadius;

  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const radialDist = Math.sqrt(v3.x * v3.x + v3.y * v3.y);
    const u = (radialDist - innerRadius) / span;
    const angle = (Math.atan2(v3.y, v3.x) + Math.PI) / (Math.PI * 2);
    uv.setXY(i, u, angle);
  }
  uv.needsUpdate = true;
  return geometry;
}

export default function Planet({
  planet,
  interactive = true,
  isSelected = false,
  hideLabelWhenSelected = false,
  showPersistentLabels = false,
  reducedMotion = false,
  isCompact = false,
  sphereSegments = 48,
  onSelect,
  planetPositionsRef,
  labelRegistryRef,
}) {
  const bodyGroupRef = useRef(null);
  const labelDomRef = useRef(null);
  const labelProjRef = useRef(new THREE.Vector3());
  const scaleGroupRef = useRef(null);
  const tiltGroupRef = useRef(null);
  const surfaceRef = useRef(null);
  const cloudsRef = useRef(null);
  const cloudShadowRef = useRef(null);
  const cloudShadowMatRef = useRef(null);
  const ringMeshRef = useRef(null);
  const ringMatRef = useRef(null);
  const saturnShadowMatRef = useRef(null);
  const nightMatRef = useRef(null);
  const highlightMaterialRef = useRef(null);
  const selectionRingRef = useRef(null);

  const angleRef = useRef(planet.initialAngle);
  const worldPosRef = useRef(new THREE.Vector3());
  const ringNormalRef = useRef(new THREE.Vector3(0, 1, 0));
  const ringQuatRef = useRef(new THREE.Quaternion());
  const upAxisRef = useRef(new THREE.Vector3(0, 1, 0));

  const [hovered, setHovered] = useState(false);

  // Instant procedural fallback while high-res 2K textures load
  const fallbackTextures = useMemo(() => createPlanetTextures(planet.id), [planet.id]);
  const fallbackRingTexture = useMemo(
    () => (planet.hasRings ? createSaturnRingTexture() : null),
    [planet.hasRings]
  );

  const [loadedTextures, setLoadedTextures] = useState({});

  useEffect(() => {
    let mounted = true;
    const cfg = planet.textures;
    if (!cfg) return undefined;

    if (cfg.map) {
      loadTextureCached(cfg.map, { isColor: true }).then((tex) => {
        if (mounted && tex) setLoadedTextures((prev) => ({ ...prev, map: tex }));
      });
    }
    if (cfg.bumpMap) {
      loadTextureCached(cfg.bumpMap, { isColor: false }).then((tex) => {
        if (mounted && tex) setLoadedTextures((prev) => ({ ...prev, bumpMap: tex }));
      });
    }
    if (cfg.normalMap) {
      loadTextureCached(cfg.normalMap, { isColor: false }).then((tex) => {
        if (mounted && tex) setLoadedTextures((prev) => ({ ...prev, normalMap: tex }));
      });
    }
    if (cfg.roughnessMap) {
      loadTextureCached(cfg.roughnessMap, { isColor: false }).then((tex) => {
        if (mounted && tex) setLoadedTextures((prev) => ({ ...prev, roughnessMap: tex }));
      });
    }
    if (cfg.cloudMap) {
      loadTextureCached(cfg.cloudMap, { isColor: true }).then((tex) => {
        if (mounted && tex) setLoadedTextures((prev) => ({ ...prev, cloudMap: tex }));
      });
    }
    if (cfg.nightMap) {
      loadTextureCached(cfg.nightMap, { isColor: true }).then((tex) => {
        if (mounted && tex) setLoadedTextures((prev) => ({ ...prev, nightMap: tex }));
      });
    }
    if (cfg.ringMap) {
      loadTextureCached(cfg.ringMap, {
        isColor: true,
        wrapS: THREE.ClampToEdgeWrapping,
        wrapT: THREE.ClampToEdgeWrapping,
        anisotropy: 8,
      }).then((tex) => {
        if (mounted && tex) setLoadedTextures((prev) => ({ ...prev, ringMap: tex }));
      });
    }

    return () => {
      mounted = false;
    };
  }, [planet.textures]);

  const ringGeometry = useMemo(() => {
    if (!planet.hasRings) return null;
    return createRadialRingGeometry(
      planet.ringInnerRadius,
      planet.ringOuterRadius,
      128
    );
  }, [planet.hasRings, planet.ringInnerRadius, planet.ringOuterRadius]);

  useEffect(() => {
    return () => {
      fallbackTextures?.map?.dispose();
      fallbackTextures?.bumpMap?.dispose();
      fallbackTextures?.roughnessMap?.dispose();
      fallbackTextures?.cloudMap?.dispose();
      fallbackRingTexture?.dispose();
      ringGeometry?.dispose();
    };
  }, [fallbackTextures, fallbackRingTexture, ringGeometry]);

  const surfaceMap = loadedTextures.map || fallbackTextures?.map || null;
  const surfaceBump = loadedTextures.normalMap
    ? null
    : loadedTextures.bumpMap || fallbackTextures?.bumpMap || null;
  const surfaceNormal = loadedTextures.normalMap || null;
  const surfaceRoughness = loadedTextures.roughnessMap || fallbackTextures?.roughnessMap || null;
  const cloudMap = loadedTextures.cloudMap || fallbackTextures?.cloudMap || null;
  const nightMap = loadedTextures.nightMap || null;
  const ringMap = loadedTextures.ringMap || fallbackRingTexture || null;

  const normalScaleVec = useMemo(
    () => new THREE.Vector2(planet.normalScale ?? 0.85, planet.normalScale ?? 0.85),
    [planet.normalScale]
  );

  const atmosphereUniforms = useMemo(() => {
    if (!planet.atmosphereColor) return null;
    return {
      uColor: { value: new THREE.Color(planet.atmosphereColor) },
      uIntensity: { value: planet.atmosphereIntensity ?? 0.3 },
    };
  }, [planet.atmosphereColor, planet.atmosphereIntensity]);

  const highlightUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(planet.atmosphereColor || '#fbbf24') },
      uOpacity: { value: 0 },
    }),
    [planet.atmosphereColor]
  );

  const nightUniforms = useMemo(
    () => ({
      uNightMap: { value: nightMap },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const cloudShadowUniforms = useMemo(
    () => ({
      uCloudMap: { value: cloudMap },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    if (nightMatRef.current) {
      nightMatRef.current.uniforms.uNightMap.value = nightMap;
    }
  }, [nightMap]);

  useEffect(() => {
    if (cloudShadowMatRef.current) {
      cloudShadowMatRef.current.uniforms.uCloudMap.value = cloudMap;
    }
  }, [cloudMap]);

  const saturnRingUniforms = useMemo(
    () => ({
      uRingMap: { value: ringMap },
      uPlanetPos: { value: new THREE.Vector3() },
      uPlanetRadius: { value: planet.radius },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [planet.radius]
  );

  const saturnShadowUniforms = useMemo(
    () => ({
      uRingMap: { value: ringMap },
      uPlanetPos: { value: new THREE.Vector3() },
      uRingNormal: { value: new THREE.Vector3(0, 1, 0) },
      uInnerRadius: { value: planet.ringInnerRadius ?? 2.0 },
      uOuterRadius: { value: planet.ringOuterRadius ?? 3.7 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [planet.ringInnerRadius, planet.ringOuterRadius]
  );

  useEffect(() => {
    if (ringMatRef.current) {
      ringMatRef.current.uniforms.uRingMap.value = ringMap;
    }
    if (saturnShadowMatRef.current) {
      saturnShadowMatRef.current.uniforms.uRingMap.value = ringMap;
    }
  }, [ringMap]);

  const initialPos = useMemo(
    () => [
      Math.cos(planet.initialAngle) * planet.orbitRadius,
      0,
      Math.sin(planet.initialAngle) * planet.orbitRadius,
    ],
    [planet.initialAngle, planet.orbitRadius]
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
    angleRef.current += planet.orbitSpeed * dt * motionScale;

    if (bodyGroupRef.current) {
      const a = angleRef.current;
      bodyGroupRef.current.position.set(
        Math.cos(a) * planet.orbitRadius,
        0,
        Math.sin(a) * planet.orbitRadius
      );

      bodyGroupRef.current.getWorldPosition(worldPosRef.current);
      if (planetPositionsRef) {
        if (!planetPositionsRef.current[planet.id]) {
          planetPositionsRef.current[planet.id] = new THREE.Vector3();
        }
        planetPositionsRef.current[planet.id].copy(worldPosRef.current);
      }
    }

    if (tiltGroupRef.current && !reducedMotion) {
      tiltGroupRef.current.rotation.z =
        planet.axialTilt + Math.sin(elapsed * 0.2 + planet.initialAngle) * 0.015;
    }

    if (surfaceRef.current) {
      surfaceRef.current.rotation.y += planet.rotationSpeed * dt * motionScale;
    }

    if (cloudsRef.current) {
      const speedMult = planet.cloudSpeedMultiplier ?? 1.2;
      cloudsRef.current.rotation.y += planet.rotationSpeed * speedMult * dt * motionScale;
      if (cloudShadowRef.current) {
        cloudShadowRef.current.rotation.y = cloudsRef.current.rotation.y;
      }
    }

    if (ringMeshRef.current && !reducedMotion) {
      ringMeshRef.current.rotation.z += 0.03 * dt;
    }

    // Keep Saturn's analytical ring-shadow & planet-shadow uniforms synced live
    if (planet.hasRings) {
      if (ringMatRef.current) {
        ringMatRef.current.uniforms.uPlanetPos.value.copy(worldPosRef.current);
        ringMatRef.current.uniforms.uPlanetRadius.value =
          planet.radius * (scaleGroupRef.current ? scaleGroupRef.current.scale.x : 1);
      }
      if (saturnShadowMatRef.current && tiltGroupRef.current) {
        tiltGroupRef.current.getWorldQuaternion(ringQuatRef.current);
        ringNormalRef.current.copy(upAxisRef.current).applyQuaternion(ringQuatRef.current).normalize();
        saturnShadowMatRef.current.uniforms.uPlanetPos.value.copy(worldPosRef.current);
        saturnShadowMatRef.current.uniforms.uRingNormal.value.copy(ringNormalRef.current);
        const s = scaleGroupRef.current ? scaleGroupRef.current.scale.x : 1;
        saturnShadowMatRef.current.uniforms.uInnerRadius.value = planet.ringInnerRadius * s;
        saturnShadowMatRef.current.uniforms.uOuterRadius.value = planet.ringOuterRadius * s;
      }
    }

    // Smooth hover & selection scale animation
    if (scaleGroupRef.current) {
      const targetScale = interactive ? (isSelected ? 1.12 : hovered ? 1.09 : 1.0) : 1.0;
      const nextScale = THREE.MathUtils.damp(
        scaleGroupRef.current.scale.x,
        targetScale,
        8.5,
        dt
      );
      scaleGroupRef.current.scale.setScalar(nextScale);
    }

    // Smooth highlight glow intensity (hover only so close-ups stay photorealistic)
    if (highlightMaterialRef.current) {
      const targetOpacity = interactive && hovered && !isSelected ? 0.36 : 0.0;
      highlightMaterialRef.current.uniforms.uOpacity.value = THREE.MathUtils.damp(
        highlightMaterialRef.current.uniforms.uOpacity.value,
        targetOpacity,
        8.0,
        dt
      );
    }

    // Smooth selection reticle ring (hover only so focused close-ups aren't crossed by a hoop)
    if (selectionRingRef.current) {
      const targetRingOpacity = interactive && hovered && !isSelected ? 0.36 : 0.0;
      selectionRingRef.current.material.opacity = THREE.MathUtils.damp(
        selectionRingRef.current.material.opacity,
        targetRingOpacity,
        9.0,
        dt
      );
      selectionRingRef.current.scale.setScalar(1.0);
      selectionRingRef.current.rotation.z += 0.22 * dt;
    }

    // Smart screen-space label overlap suppression (zero React re-renders)
    if (labelRegistryRef && bodyGroupRef.current) {
      const labelH = (planet.hasRings ? planet.radius * 1.65 : planet.radius * 1.55) + 0.35;
      labelProjRef.current.set(worldPosRef.current.x, worldPosRef.current.y + labelH, worldPosRef.current.z);
      labelProjRef.current.project(state.camera);
      const sx = (labelProjRef.current.x * 0.5 + 0.5) * state.size.width;
      const sy = (-labelProjRef.current.y * 0.5 + 0.5) * state.size.height;
      const inFront = labelProjRef.current.z > -1 && labelProjRef.current.z < 1;
      const priority = isSelected
        ? 100
        : hovered
        ? 90
        : Math.round(planet.radius * 10 + planet.orbitRadius * 0.4);

      const activeLabel =
        interactive &&
        (isSelected ? !hideLabelWhenSelected : hovered || (showPersistentLabels && !hideLabelWhenSelected));

      labelRegistryRef.current[planet.id] = {
        x: sx,
        y: sy,
        active: activeLabel && inFront,
        priority,
      };

      if (labelDomRef.current) {
        let occluded = false;
        if (activeLabel && inFront && !isSelected && !hovered) {
          const all = labelRegistryRef.current;
          for (const otherId in all) {
            if (otherId === planet.id) continue;
            const o = all[otherId];
            if (!o || !o.active) continue;
            if (
              (o.priority > priority || (o.priority === priority && otherId < planet.id)) &&
              Math.abs(o.x - sx) < 122 &&
              Math.abs(o.y - sy) < 28
            ) {
              occluded = true;
              break;
            }
          }
        }
        const offEdge = sx < 38 || sx > state.size.width - 38 || sy < 48 || sy > state.size.height - 64;
        labelDomRef.current.style.opacity = !inFront || occluded || offEdge ? '0' : '1';
      }
    }
  });

  const hitRadius = isCompact
    ? Math.max(planet.radius * 1.9, 1.25)
    : Math.max(planet.radius * 1.65, 0.95);
  const reticleInner = planet.hasRings ? planet.ringOuterRadius * 1.08 : planet.radius * 1.42;
  const reticleOuter = reticleInner + (planet.hasRings ? 0.04 : Math.max(planet.radius * 0.03, 0.02));
  const labelHeight = (planet.hasRings ? planet.radius * 1.65 : planet.radius * 1.55) + 0.35;
  const showLabel =
    interactive &&
    (isSelected ? !hideLabelWhenSelected : hovered || (showPersistentLabels && !hideLabelWhenSelected));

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
    onSelect?.(planet);
  };

  return (
    <group ref={bodyGroupRef} position={initialPos} name={`planet-${planet.id}`}>
      {/* Generous invisible hit sphere */}
      <mesh
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
        name={`planet-hit-${planet.id}`}
      >
        <sphereGeometry args={[hitRadius, 18, 18]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Subtle selection/hover reticle ring */}
      <mesh
        ref={selectionRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        name={`planet-reticle-${planet.id}`}
      >
        <ringGeometry args={[reticleInner, reticleOuter, 64]} />
        <meshBasicMaterial
          color={isSelected ? '#fbbf24' : '#7dd3fc'}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Hover / Selected label */}
      {showLabel && (
        <Html
          position={[0, labelHeight, 0]}
          center
          zIndexRange={[5, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div
            ref={labelDomRef}
            className={`pointer-events-none flex items-center gap-1.5 whitespace-nowrap rounded-full border bg-slate-950/85 px-3 py-1 text-[11px] font-medium tracking-[0.14em] text-white uppercase shadow-[0_4px_20px_rgba(0,0,0,0.65)] backdrop-blur-md transition-opacity duration-200 ${
              isSelected
                ? 'border-amber-300/65 shadow-[0_0_20px_rgba(251,191,36,0.3)]'
                : 'border-white/20'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                SECTION_META[planet.id]?.dotClass || (isSelected ? 'bg-amber-400' : 'bg-sky-300')
              }`}
            />
            <span>{planet.name}</span>
            {SECTION_META[planet.id]?.shortLabel &&
              SECTION_META[planet.id].shortLabel.toLowerCase() !== planet.name.toLowerCase() && (
                <>
                  <span className="text-slate-500">&middot;</span>
                  <span className="text-slate-300">{SECTION_META[planet.id].shortLabel}</span>
                </>
              )}
          </div>
        </Html>
      )}

      {/* Smoothly scaled visual planet group */}
      <group ref={scaleGroupRef}>
        <group ref={tiltGroupRef} rotation={[0, 0, planet.axialTilt]}>
          {/* Layer 1: Planet Surface with real 2K PBR texture maps */}
          <mesh
            ref={surfaceRef}
            onPointerOver={handlePointerOver}
            onPointerOut={handlePointerOut}
            onClick={handleClick}
          >
            <sphereGeometry args={[planet.radius, sphereSegments, sphereSegments]} />
            <meshStandardMaterial
              map={surfaceMap}
              normalMap={surfaceNormal}
              normalScale={normalScaleVec}
              bumpMap={surfaceBump}
              bumpScale={planet.bumpScale}
              roughnessMap={surfaceRoughness}
              roughness={surfaceRoughness ? 1.0 : planet.roughness}
              metalness={planet.metalness}
              emissive={planet.emissiveTint || '#000000'}
              emissiveIntensity={planet.emissiveIntensity ?? 0}
              color={surfaceMap ? '#ffffff' : planet.orbitColor}
            />
          </mesh>

          {/* Layer 2 (Earth): Night-side city lights masked strictly to dark hemisphere */}
          {planet.hasNightLights && nightMap && (
            <mesh>
              <sphereGeometry args={[planet.radius * 1.003, sphereSegments, sphereSegments]} />
              <shaderMaterial
                ref={nightMatRef}
                vertexShader={NIGHT_LIGHTS_VERTEX_SHADER}
                fragmentShader={NIGHT_LIGHTS_FRAGMENT_SHADER}
                uniforms={nightUniforms}
                transparent
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          )}

          {/* Layer 2 (Saturn): Smooth analytical ring shadow cast onto Saturn's sunlit globe */}
          {planet.hasRings && ringMap && (
            <mesh>
              <sphereGeometry args={[planet.radius * 1.004, sphereSegments, sphereSegments]} />
              <shaderMaterial
                ref={saturnShadowMatRef}
                vertexShader={SATURN_PLANET_SHADOW_VERTEX}
                fragmentShader={SATURN_PLANET_SHADOW_FRAGMENT}
                uniforms={saturnShadowUniforms}
                transparent
                depthWrite={false}
              />
            </mesh>
          )}

          {/* Layer 2 (Earth): Soft cloud shadows projected onto sunlit continents & oceans */}
          {planet.id === 'earth' && cloudMap && (
            <mesh ref={cloudShadowRef}>
              <sphereGeometry args={[planet.radius * 1.005, sphereSegments, sphereSegments]} />
              <shaderMaterial
                ref={cloudShadowMatRef}
                vertexShader={NIGHT_LIGHTS_VERTEX_SHADER}
                fragmentShader={CLOUD_SHADOW_FRAGMENT_SHADER}
                uniforms={cloudShadowUniforms}
                transparent
                depthWrite={false}
              />
            </mesh>
          )}

          {/* Layer 3 (Earth & Venus): Independently rotating cloud deck */}
          {planet.hasClouds && cloudMap && (
            <mesh ref={cloudsRef}>
              <sphereGeometry args={[planet.radius * 1.016, sphereSegments, sphereSegments]} />
              <meshStandardMaterial
                map={cloudMap}
                alphaMap={planet.id === 'earth' ? cloudMap : null}
                transparent
                opacity={planet.cloudOpacity ?? 0.8}
                depthWrite={false}
                roughness={0.92}
                metalness={0}
              />
            </mesh>
          )}

          {/* Layer 4: Sun-aware atmospheric Fresnel scattering rim */}
          {atmosphereUniforms && (
            <mesh>
              <sphereGeometry args={[planet.radius * 1.042, 40, 40]} />
              <shaderMaterial
                vertexShader={ATMOSPHERE_VERTEX_SHADER}
                fragmentShader={ATMOSPHERE_FRAGMENT_SHADER}
                uniforms={atmosphereUniforms}
                transparent
                depthWrite={false}
                side={THREE.BackSide}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          )}

          {/* Subtle hover/selection glow rim */}
          <mesh>
            <sphereGeometry args={[planet.radius * 1.08, 32, 32]} />
            <shaderMaterial
              ref={highlightMaterialRef}
              vertexShader={ATMOSPHERE_VERTEX_SHADER}
              fragmentShader={HIGHLIGHT_FRAGMENT_SHADER}
              uniforms={highlightUniforms}
              transparent
              depthWrite={false}
              side={THREE.BackSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* Saturn's realistic alpha-transparent ring system with analytical planet shadow */}
          {planet.hasRings && ringGeometry && ringMap && (
            <mesh
              ref={ringMeshRef}
              geometry={ringGeometry}
              rotation={[-Math.PI / 2, 0, 0]}
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
              onClick={handleClick}
            >
              <shaderMaterial
                ref={ringMatRef}
                vertexShader={SATURN_RING_VERTEX_SHADER}
                fragmentShader={SATURN_RING_FRAGMENT_SHADER}
                uniforms={saturnRingUniforms}
                transparent
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}
        </group>
      </group>

      {/* Natural planetary satellites (Moon, Galilean moons, Saturn moons, Triton) */}
      <MoonSystem
        planetId={planet.id}
        reducedMotion={reducedMotion}
        isCompact={isCompact}
        planetPositionsRef={planetPositionsRef}
      />
    </group>
  );
}
