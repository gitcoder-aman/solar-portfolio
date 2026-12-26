import { Suspense, useEffect, useRef } from 'react';
import { PLANETS } from '../data/planets';
import { SPACE_STATION_CONFIG } from '../data/portfolioData';
import SpaceEnvironment from './SpaceEnvironment';
import Sun from './Sun';
import OrbitPath from './OrbitPath';
import Planet from './Planet';
import AsteroidBelt from './AsteroidBelt';
import FloatingAsteroids from './FloatingAsteroids';
import Meteors from './Meteors';
import SpaceStation from './SpaceStation';
import Spacecraft from './Spacecraft';
import SolarLensFlare from './SolarLensFlare';
import CameraController from './CameraController';
import AstronautJourney from './AstronautJourney';

export default function SolarSystem({
  experiencePhase = 'exploring',
  cameraCommand = null,
  selectedPlanet = null,
  isPanelOpen = false,
  showPersistentLabels = false,
  reducedMotion = false,
  deviceProfile = null,
  onSelectPlanet,
  onAstronautStageChange,
  onReady,
}) {
  const planetPositionsRef = useRef({});
  const labelRegistryRef = useRef({});
  const isCompact = deviceProfile?.isMobile ?? false;
  const starCount = deviceProfile?.starCount ?? (isCompact ? 3200 : 5600);
  const dustCount = deviceProfile?.dustCount ?? (isCompact ? 180 : 380);
  const asteroidCount = deviceProfile?.asteroidCount ?? (isCompact ? 240 : 420);
  const shadowMapSize = deviceProfile?.shadowMapSize ?? (isCompact ? 512 : 1024);
  const sphereSegments = deviceProfile?.sphereSegments ?? (isCompact ? 36 : 48);

  useEffect(() => {
    if (!onReady) return;
    let rafId = requestAnimationFrame(() => {
      rafId = requestAnimationFrame(() => {
        onReady();
      });
    });
    return () => cancelAnimationFrame(rafId);
  }, [onReady]);

  return (
    <>
      <SpaceEnvironment
        starCount={starCount}
        dustCount={dustCount}
        reducedMotion={reducedMotion}
      />
      <group name="solar-system-root">
        <Sun
          interactive={experiencePhase === 'exploring'}
          isSelected={selectedPlanet?.id === 'sun'}
          hideLabelWhenSelected={isPanelOpen}
          reducedMotion={reducedMotion}
          shadowMapSize={shadowMapSize}
          isCompact={isCompact}
          onSelect={onSelectPlanet}
        />

        {PLANETS.map((planet) => (
          <group
            key={planet.id}
            rotation={[planet.inclinationX, 0, planet.inclinationZ]}
            name={`orbit-plane-${planet.id}`}
          >
            <OrbitPath radius={planet.orbitRadius} color={planet.orbitColor} />
            <Planet
              planet={planet}
              interactive={experiencePhase === 'exploring'}
              isSelected={selectedPlanet?.id === planet.id}
              hideLabelWhenSelected={isPanelOpen}
              showPersistentLabels={showPersistentLabels}
              reducedMotion={reducedMotion}
              isCompact={isCompact}
              sphereSegments={sphereSegments}
              onSelect={onSelectPlanet}
              planetPositionsRef={planetPositionsRef}
              labelRegistryRef={labelRegistryRef}
            />
          </group>
        ))}

        {/* Instanced Asteroid Belt between Mars and Jupiter */}
        <AsteroidBelt count={asteroidCount} reducedMotion={reducedMotion} />

        {/* Individual floating cratered space rocks in distant space */}
        <FloatingAsteroids
          count={isCompact ? 6 : 12}
          reducedMotion={reducedMotion}
        />

        {/* Realistic meteors (Ulka Pind) with fire/smoke trails & occasional showers */}
        <Meteors reducedMotion={reducedMotion} isCompact={isCompact} />

        {/* Deep-space exploration vessel & distant relay satellite */}
        <Spacecraft
          interactive={experiencePhase === 'exploring'}
          isSelected={selectedPlanet?.id === 'spacecraft'}
          approachTarget={selectedPlanet && selectedPlanet.id !== 'spacecraft' ? selectedPlanet : null}
          reducedMotion={reducedMotion}
          isCompact={isCompact}
          planetPositionsRef={planetPositionsRef}
          onSelect={onSelectPlanet}
        />

        {/* Subtle cinematic optical lens flare originating from the Sun */}
        <SolarLensFlare enabled={!isCompact} />

        {/* Continuous real 3D planet-to-planet astronaut exploration journey */}
        <Suspense fallback={null}>
          <AstronautJourney
            planetPositionsRef={planetPositionsRef}
            interactive={experiencePhase === 'exploring'}
            isSelected={selectedPlanet?.id === 'astronaut'}
            reducedMotion={reducedMotion}
            isCompact={isCompact}
            onSelect={onSelectPlanet}
            onStageChange={onAstronautStageChange}
          />
        </Suspense>

        {/* Orbiting Space Station – Contact */}
        <group
          rotation={[
            SPACE_STATION_CONFIG.inclinationX,
            0,
            SPACE_STATION_CONFIG.inclinationZ,
          ]}
          name="orbit-plane-space-station"
        >
          <OrbitPath
            radius={SPACE_STATION_CONFIG.orbitRadius}
            color={SPACE_STATION_CONFIG.orbitColor}
            opacity={0.2}
          />
          <SpaceStation
            interactive={experiencePhase === 'exploring'}
            isSelected={selectedPlanet?.id === SPACE_STATION_CONFIG.id}
            hideLabelWhenSelected={isPanelOpen}
            showPersistentLabels={showPersistentLabels}
            reducedMotion={reducedMotion}
            onSelect={onSelectPlanet}
            planetPositionsRef={planetPositionsRef}
          />
        </group>
      </group>
      <CameraController
        experiencePhase={experiencePhase}
        cameraCommand={cameraCommand}
        selectedPlanet={selectedPlanet}
        planetPositionsRef={planetPositionsRef}
      />
    </>
  );
}
