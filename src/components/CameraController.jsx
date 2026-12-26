import { useCallback, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  DEFAULT_TARGET,
  MAX_PAN_RADIUS,
  SUN_SAFE_MIN_DISTANCE,
  UNIVERSE_MAX_DISTANCE,
  computeCinematicIntroDrift,
  computeCinematicIntroStart,
  computeFullSystemView,
  computePlanetFocusOffset,
  computeResponsiveOverview,
} from '../utils/cameraPresets';

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function CameraController({
  experiencePhase = 'exploring',
  cameraCommand = null,
  selectedPlanet = null,
  planetPositionsRef = null,
}) {
  const controlsRef = useRef(null);
  const hasInitializedIntroRef = useRef(false);
  const prevPhaseRef = useRef(experiencePhase);
  const prevSelectedIdRef = useRef(null);
  const lastCommandIdRef = useRef(null);
  const hasInteractedRef = useRef(false);

  const transitionRef = useRef({
    active: false,
    fromPos: new THREE.Vector3(),
    toPos: new THREE.Vector3(),
    fromTarget: new THREE.Vector3(),
    toTarget: new THREE.Vector3(),
    trackPlanetId: null,
    focusOffset: new THREE.Vector3(),
    elapsed: 0,
    duration: 1.2,
  });

  const trackingRef = useRef({
    planetId: null,
    hasLastPos: false,
    lastPos: new THREE.Vector3(),
    minDistance: SUN_SAFE_MIN_DISTANCE,
    maxDistance: UNIVERSE_MAX_DISTANCE,
  });

  const tempTargetRef = useRef(new THREE.Vector3());
  const tempPosRef = useRef(new THREE.Vector3());
  const tempOffsetRef = useRef(new THREE.Vector3());
  const tempDeltaRef = useRef(new THREE.Vector3());

  const { camera, size, gl } = useThree();

  const getAspect = useCallback(
    () => size.width / Math.max(size.height, 1),
    [size.width, size.height]
  );

  const getPlanetPosition = useCallback(
    (planet) => {
      if (planet.kind === 'sun' || planet.id === 'sun') {
        return tempPosRef.current.set(0, 0, 0);
      }
      const live = planetPositionsRef?.current?.[planet.id];
      if (live) return live;
      return tempPosRef.current.set(
        Math.cos(planet.initialAngle) * planet.orbitRadius,
        0,
        Math.sin(planet.initialAngle) * planet.orbitRadius
      );
    },
    [planetPositionsRef]
  );

  const startTransition = useCallback(
    (nextPosition, nextTarget, duration = 1.2, focusMeta = null) => {
      const tr = transitionRef.current;
      const controls = controlsRef.current;

      tr.fromPos.copy(camera.position);
      tr.toPos.set(nextPosition[0], nextPosition[1], nextPosition[2]);

      if (controls) {
        tr.fromTarget.copy(controls.target);
        controls.enabled = false;
      } else {
        tr.fromTarget.set(0, 0, 0);
      }

      tr.toTarget.set(nextTarget[0], nextTarget[1], nextTarget[2]);
      tr.trackPlanetId = focusMeta ? focusMeta.planetId : null;
      if (focusMeta) {
        tr.focusOffset.set(
          focusMeta.offset[0],
          focusMeta.offset[1],
          focusMeta.offset[2]
        );
      }
      tr.elapsed = 0;
      tr.duration = duration;
      tr.active = true;
    },
    [camera]
  );

  // Initialize camera position on mount and keep FOV responsive on resize
  useEffect(() => {
    const aspect = getAspect();
    const overview = computeResponsiveOverview(aspect);

    if ('fov' in camera) {
      camera.fov = overview.fov;
      camera.updateProjectionMatrix();
    }

    if (!hasInitializedIntroRef.current) {
      hasInitializedIntroRef.current = true;
      if (experiencePhase === 'exploring') {
        camera.position.set(...overview.position);
      } else {
        const introStart = computeCinematicIntroStart(aspect);
        camera.position.set(...introStart.position);
      }
      camera.lookAt(0, 0, 0);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      }
    } else if (
      experiencePhase === 'exploring' &&
      !selectedPlanet &&
      !hasInteractedRef.current &&
      !transitionRef.current.active
    ) {
      camera.position.set(...overview.position);
      camera.lookAt(0, 0, 0);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      }
    }
  }, [camera, experiencePhase, selectedPlanet, getAspect]);

  // Transition cleanly into the solar system overview when Start Exploring is clicked
  useEffect(() => {
    const prev = prevPhaseRef.current;
    prevPhaseRef.current = experiencePhase;

    if (prev !== 'exploring' && experiencePhase === 'exploring') {
      hasInteractedRef.current = false;
      const overview = computeResponsiveOverview(getAspect());
      startTransition(overview.position, overview.target, 1.85);
    } else if (controlsRef.current && experiencePhase !== 'exploring') {
      controlsRef.current.enabled = false;
    }
  }, [experiencePhase, getAspect, startTransition]);

  // Handle planet selection focus & returning smoothly to solar system overview
  useEffect(() => {
    const prevId = prevSelectedIdRef.current;
    const nextId = selectedPlanet ? selectedPlanet.id : null;
    prevSelectedIdRef.current = nextId;

    if (experiencePhase !== 'exploring') return;

    if (selectedPlanet && nextId !== prevId) {
      hasInteractedRef.current = true;
      const livePos = getPlanetPosition(selectedPlanet);
      const { offset, minDistance, maxDistance } = computePlanetFocusOffset(
        selectedPlanet,
        livePos,
        getAspect()
      );

      trackingRef.current.planetId =
        selectedPlanet.kind === 'sun' || selectedPlanet.id === 'sun'
          ? null
          : selectedPlanet.id;
      trackingRef.current.hasLastPos = false;
      trackingRef.current.minDistance = minDistance;
      trackingRef.current.maxDistance = maxDistance;

      if (controlsRef.current) {
        controlsRef.current.minDistance = minDistance;
        controlsRef.current.maxDistance = maxDistance;
      }

      const focusMeta =
        selectedPlanet.kind === 'sun' || selectedPlanet.id === 'sun'
          ? null
          : { planetId: selectedPlanet.id, offset };

      startTransition(
        [livePos.x + offset[0], livePos.y + offset[1], livePos.z + offset[2]],
        [livePos.x, livePos.y, livePos.z],
        1.35,
        focusMeta
      );
    } else if (!selectedPlanet && prevId !== null) {
      trackingRef.current.planetId = null;
      trackingRef.current.hasLastPos = false;
      trackingRef.current.minDistance = SUN_SAFE_MIN_DISTANCE;
      trackingRef.current.maxDistance = UNIVERSE_MAX_DISTANCE;

      if (controlsRef.current) {
        controlsRef.current.minDistance = SUN_SAFE_MIN_DISTANCE;
        controlsRef.current.maxDistance = UNIVERSE_MAX_DISTANCE;
      }

      hasInteractedRef.current = false;
      const overview = computeResponsiveOverview(getAspect());
      startTransition(overview.position, overview.target, 1.3);
    }
  }, [selectedPlanet, experiencePhase, getAspect, getPlanetPosition, startTransition]);

  // Handle reusable navigation UI commands (Reset, Full View, Zoom In, Zoom Out)
  useEffect(() => {
    if (!cameraCommand || cameraCommand.id === lastCommandIdRef.current) return;
    lastCommandIdRef.current = cameraCommand.id;

    const aspect = getAspect();
    const controls = controlsRef.current;
    const tr = transitionRef.current;

    if (cameraCommand.type === 'overview') {
      trackingRef.current.planetId = null;
      trackingRef.current.hasLastPos = false;
      trackingRef.current.minDistance = SUN_SAFE_MIN_DISTANCE;
      trackingRef.current.maxDistance = UNIVERSE_MAX_DISTANCE;
      if (controls) {
        controls.minDistance = SUN_SAFE_MIN_DISTANCE;
        controls.maxDistance = UNIVERSE_MAX_DISTANCE;
      }
      hasInteractedRef.current = false;
      const overview = computeResponsiveOverview(aspect);
      startTransition(overview.position, overview.target, 1.2);
      return;
    }

    if (cameraCommand.type === 'full') {
      trackingRef.current.planetId = null;
      trackingRef.current.hasLastPos = false;
      trackingRef.current.minDistance = SUN_SAFE_MIN_DISTANCE;
      trackingRef.current.maxDistance = UNIVERSE_MAX_DISTANCE;
      if (controls) {
        controls.minDistance = SUN_SAFE_MIN_DISTANCE;
        controls.maxDistance = UNIVERSE_MAX_DISTANCE;
      }
      hasInteractedRef.current = true;
      const fullView = computeFullSystemView(aspect);
      startTransition(fullView.position, fullView.target, 1.2);
      return;
    }

    if (cameraCommand.type === 'zoomIn' || cameraCommand.type === 'zoomOut') {
      hasInteractedRef.current = true;
      const minD = trackingRef.current.minDistance;
      const maxD = trackingRef.current.maxDistance;
      const factor = cameraCommand.type === 'zoomIn' ? 0.72 : 1.38;

      if (selectedPlanet && tr.active && tr.trackPlanetId === selectedPlanet.id) {
        const curLen = Math.max(tr.focusOffset.length(), 0.001);
        const nextLen = THREE.MathUtils.clamp(curLen * factor, minD, maxD);
        tr.focusOffset.normalize().multiplyScalar(nextLen);
        return;
      }

      const basePos = tr.active ? tr.toPos : camera.position;
      const baseTarget = tr.active
        ? tr.toTarget
        : controls
        ? controls.target
        : tempTargetRef.current.set(0, 0, 0);

      const offset = tempOffsetRef.current.copy(basePos).sub(baseTarget);
      const currentDist = Math.max(offset.length(), 0.001);
      const nextDist = THREE.MathUtils.clamp(currentDist * factor, minD, maxD);

      offset.normalize().multiplyScalar(nextDist);
      const nextFocusMeta =
        selectedPlanet && trackingRef.current.planetId === selectedPlanet.id
          ? { planetId: selectedPlanet.id, offset: [offset.x, offset.y, offset.z] }
          : null;

      offset.add(baseTarget);
      startTransition(
        [offset.x, offset.y, offset.z],
        [baseTarget.x, baseTarget.y, baseTarget.z],
        0.55,
        nextFocusMeta
      );
    }
  }, [camera, cameraCommand, selectedPlanet, getAspect, startTransition]);

  // Allow direct user pointer/wheel input to interrupt preset transitions cleanly
  useEffect(() => {
    const domElement = gl.domElement;
    const cancelTransitionOnUserInput = () => {
      if (experiencePhase !== 'exploring') return;
      if (transitionRef.current.active) {
        transitionRef.current.active = false;
        transitionRef.current.trackPlanetId = null;
        if (controlsRef.current) {
          controlsRef.current.enabled = true;
          controlsRef.current.update();
        }
      }
      hasInteractedRef.current = true;
    };

    domElement.addEventListener('pointerdown', cancelTransitionOnUserInput);
    domElement.addEventListener('wheel', cancelTransitionOnUserInput, { passive: true });
    return () => {
      domElement.removeEventListener('pointerdown', cancelTransitionOnUserInput);
      domElement.removeEventListener('wheel', cancelTransitionOnUserInput);
    };
  }, [gl.domElement, experiencePhase]);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.1);
    const controls = controlsRef.current;
    const tr = transitionRef.current;

    // 1. Slow cinematic intro drift while Loading / Welcome overlay is displayed
    if (experiencePhase !== 'exploring') {
      const driftGoal = computeCinematicIntroDrift(getAspect());
      camera.position.x = THREE.MathUtils.damp(camera.position.x, driftGoal.position[0], 0.35, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, driftGoal.position[1], 0.35, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, driftGoal.position[2], 0.35, dt);
      camera.lookAt(0, 0, 0);
      if (controls) {
        controls.target.set(0, 0, 0);
      }
      return;
    }

    // 2. Smooth cubic interpolation for active camera transitions (including moving planet focus)
    if (tr.active) {
      tr.elapsed += dt;
      const rawT = Math.min(tr.elapsed / tr.duration, 1);
      const eased = easeInOutCubic(rawT);

      if (tr.trackPlanetId && planetPositionsRef?.current?.[tr.trackPlanetId]) {
        const liveTarget = planetPositionsRef.current[tr.trackPlanetId];
        tr.toTarget.copy(liveTarget);
        tr.toPos.copy(liveTarget).add(tr.focusOffset);
      }

      camera.position.lerpVectors(tr.fromPos, tr.toPos, eased);
      tempTargetRef.current.lerpVectors(tr.fromTarget, tr.toTarget, eased);

      if (controls) {
        controls.target.copy(tempTargetRef.current);
      }
      camera.lookAt(tempTargetRef.current);

      if (rawT >= 1) {
        tr.active = false;
        camera.position.copy(tr.toPos);
        if (tr.trackPlanetId && planetPositionsRef?.current?.[tr.trackPlanetId]) {
          trackingRef.current.lastPos.copy(planetPositionsRef.current[tr.trackPlanetId]);
          trackingRef.current.hasLastPos = true;
        }
        tr.trackPlanetId = null;
        if (controls) {
          controls.target.copy(tr.toTarget);
          controls.enabled = true;
          controls.update();
        }
      }
      return;
    }

    // 3. Rigidly follow orbiting planet while preserving full OrbitControls freedom around it
    if (
      trackingRef.current.planetId &&
      planetPositionsRef?.current?.[trackingRef.current.planetId] &&
      controls
    ) {
      const currentPlanetPos = planetPositionsRef.current[trackingRef.current.planetId];
      if (trackingRef.current.hasLastPos) {
        tempDeltaRef.current.copy(currentPlanetPos).sub(trackingRef.current.lastPos);
        camera.position.add(tempDeltaRef.current);
        controls.target.add(tempDeltaRef.current);
      }
      trackingRef.current.lastPos.copy(currentPlanetPos);
      trackingRef.current.hasLastPos = true;
    }

    // 4. Controlled panning & Sun boundary enforcement while OrbitControls are active
    if (controls) {
      if (!controls.enabled) {
        controls.enabled = true;
      }

      if (!trackingRef.current.planetId && controls.target.length() > MAX_PAN_RADIUS) {
        controls.target.setLength(MAX_PAN_RADIUS);
      }

      // Prevent camera from entering the Sun
      const distToSun = camera.position.length();
      if (distToSun < 5.2) {
        camera.position.setLength(5.2);
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={experiencePhase === 'exploring'}
      target={DEFAULT_TARGET}
      enableDamping
      dampingFactor={0.05}
      enableZoom
      zoomSpeed={0.85}
      enableRotate
      rotateSpeed={0.65}
      enablePan
      panSpeed={0.55}
      screenSpacePanning
      minDistance={SUN_SAFE_MIN_DISTANCE}
      maxDistance={UNIVERSE_MAX_DISTANCE}
      minPolarAngle={Math.PI * 0.08}
      maxPolarAngle={Math.PI * 0.92}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      onStart={() => {
        hasInteractedRef.current = true;
      }}
    />
  );
}
