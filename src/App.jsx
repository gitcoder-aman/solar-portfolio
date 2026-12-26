import { Component, Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import SolarSystem from './components/SolarSystem';
import LoadingScreen from './components/LoadingScreen';
import WelcomeOverlay from './components/WelcomeOverlay';
import NavigationControls from './components/NavigationControls';
import ExploreMenu from './components/ExploreMenu';
import AudioToggle from './components/AudioToggle';
import WebGLFallback from './components/WebGLFallback';
import CreditsModal from './components/CreditsModal';
import MissionControlHUD from './components/MissionControlHUD';
import MissionControlDashboard from './components/MissionControlDashboard';
import FeaturedMissionModal from './components/FeaturedMissionModal';
import SpaceCursor from './components/SpaceCursor';
import WarpTransition from './components/fullscreen/WarpTransition';
import NotFoundPage from './pages/NotFoundPage';

const AstronautAvatar = lazy(() => import('./components/AstronautAvatar'));

function isUnknownRoute() {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname || '/';
  const rawBase = import.meta.env.BASE_URL || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const trimmedBase = base.replace(/\/+$/, '');
  const validPaths = new Set(['/', '/index.html', base, `${base}index.html`]);
  if (trimmedBase) validPaths.add(trimmedBase);
  return !validPaths.has(p);
}
import FullScreenRouter from './components/fullscreen/FullScreenRouter';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useDeviceProfile } from './hooks/useDeviceProfile';
import { isWebGLAvailable } from './utils/webgl';
import { spaceAmbience } from './utils/spaceAudio';
import { PLANETS } from './data/planets';
import { SPACE_STATION_CONFIG, SUN_PORTFOLIO_TARGET } from './data/portfolioData';
import { SPACECRAFT_TARGET } from './components/Spacecraft';
import { ASTRONAUT_EXPLORER_TARGET } from './components/AstronautJourney';

function resolveCelestialTarget(id) {
  if (id === 'sun') return SUN_PORTFOLIO_TARGET;
  if (id === 'space-station') return SPACE_STATION_CONFIG;
  if (id === 'spacecraft') return SPACECRAFT_TARGET;
  if (id === 'astronaut') return ASTRONAUT_EXPLORER_TARGET;
  return PLANETS.find((p) => p.id === id) || null;
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Unable to initialize 3D WebGL scene.',
    };
  }

  render() {
    if (this.state.hasError) {
      return <WebGLFallback reason={this.state.message} />;
    }
    return this.props.children;
  }
}

export default function App() {
  const webglSupported = useMemo(() => isWebGLAvailable(), []);
  const [contextLost, setContextLost] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [minLoadElapsed, setMinLoadElapsed] = useState(false);
  const [experiencePhase, setExperiencePhase] = useState('loading'); // 'loading' | 'welcome' | 'exploring'
  const [cameraCommand, setCameraCommand] = useState(null);
  const [selectedPlanet, setSelectedPlanet] = useState(null);
  const [viewMode, setViewMode] = useState('solar'); // 'solar' | 'transitioning' | 'page'
  const [activeProject, setActiveProject] = useState(null);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [featuredMissionOpen, setFeaturedMissionOpen] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [visitedMilestones, setVisitedMilestones] = useState({ init: true });
  const [showLabels, setShowLabels] = useState(false);
  const [astronautStage, setAstronautStage] = useState('Departing Earth');
  const [notFound, setNotFound] = useState(() => isUnknownRoute());
  const [tabVisible, setTabVisible] = useState(true);

  const commandCounterRef = useRef(0);
  const contextCleanupRef = useRef(null);
  const transitionTimerRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const deviceProfile = useDeviceProfile();

  const clearTransitionTimer = useCallback(() => {
    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTransitionTimer();
      if (contextCleanupRef.current) {
        contextCleanupRef.current();
        contextCleanupRef.current = null;
      }
    };
  }, [clearTransitionTimer]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMinLoadElapsed(true);
    }, 450);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (sceneReady && minLoadElapsed && experiencePhase === 'loading') {
      setExperiencePhase('welcome');
    }
  }, [sceneReady, minLoadElapsed, experiencePhase]);

  const openPlanetExperience = useCallback(
    (target) => {
      if (!target) return;
      clearTransitionTimer();
      setActiveProject(null);
      setSelectedPlanet(target);
      setVisitedMilestones((prev) =>
        prev[target.id] ? prev : { ...prev, [target.id]: true }
      );
      spaceAmbience.playSelectChime();

      // Spacecraft or Astronaut selection enters live 3D chase/follow orbit (no resume overlay)
      if (
        target.kind === 'spacecraft' ||
        target.id === 'spacecraft' ||
        target.kind === 'astronaut' ||
        target.id === 'astronaut'
      ) {
        setViewMode('orbit');
        return;
      }

      // If already inside a full-screen page, crossfade directly to the new section
      if (viewMode === 'page') {
        spaceAmbience.playPageTransition();
        setViewMode('page');
        return;
      }

      // From the 3D Solar System: zoom camera toward planet + cinematic landing/atmospheric sequence
      spaceAmbience.playPageTransition();
      setViewMode('transitioning');
      const delay = reducedMotion ? 220 : 1080;
      transitionTimerRef.current = window.setTimeout(() => {
        setViewMode('page');
        transitionTimerRef.current = null;
      }, delay);
    },
    [clearTransitionTimer, reducedMotion, viewMode]
  );

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleStartExploring = useCallback(() => {
    spaceAmbience.playSelectChime();
    setExperiencePhase('exploring');
  }, []);

  const handleSelectPlanet = useCallback(
    (planet) => {
      openPlanetExperience(planet);
    },
    [openPlanetExperience]
  );

  const handleNavigateSection = useCallback(
    (targetId) => {
      const target = resolveCelestialTarget(targetId);
      openPlanetExperience(target);
    },
    [openPlanetExperience]
  );

  const handleFocusBody3D = useCallback(
    (body) => {
      if (!body) return;
      clearTransitionTimer();
      setActiveProject(null);
      setSelectedPlanet(body);
      setVisitedMilestones((prev) =>
        prev[body.id] ? prev : { ...prev, [body.id]: true }
      );
      setViewMode('orbit');
      spaceAmbience.playSelectChime();
    },
    [clearTransitionTimer]
  );

  const handleBackToSolarSystem = useCallback(() => {
    clearTransitionTimer();
    setActiveProject(null);
    setViewMode('solar');
    setSelectedPlanet(null);
    spaceAmbience.playReturnWhoosh();
  }, [clearTransitionTimer]);

  const handleOpenProject = useCallback((project) => {
    setActiveProject(project);
  }, []);

  const handleBackToProjects = useCallback(() => {
    setActiveProject(null);
  }, []);

  const dispatchCameraCommand = useCallback(
    (type) => {
      if (type === 'overview' || type === 'full') {
        clearTransitionTimer();
        setActiveProject(null);
        setViewMode('solar');
        setSelectedPlanet(null);
      }
      commandCounterRef.current += 1;
      setCameraCommand({ id: commandCounterRef.current, type });
    },
    [clearTransitionTimer]
  );

  useEffect(() => {
    const isFollowingShip =
      experiencePhase === 'exploring' &&
      viewMode === 'orbit' &&
      selectedPlanet?.id === 'spacecraft';
    spaceAmbience.setEngineActive(isFollowingShip);
  }, [experiencePhase, viewMode, selectedPlanet]);

  useEffect(() => {
    const onVisibility = () => {
      setTabVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const onPopState = () => setNotFound(isUnknownRoute());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    spaceAmbience.bootstrapDefaultOn();
    const handleDelegatedClick = (e) => {
      if (e.target?.closest?.('button')) {
        spaceAmbience.playButtonClick();
      }
    };
    window.addEventListener('click', handleDelegatedClick, { passive: true });
    return () => {
      window.removeEventListener('click', handleDelegatedClick);
      spaceAmbience.removeUnlockListeners();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key !== 'Escape' || experiencePhase !== 'exploring') return;
      if (dashboardOpen) {
        setDashboardOpen(false);
      } else if (featuredMissionOpen) {
        setFeaturedMissionOpen(false);
      } else if (creditsOpen) {
        setCreditsOpen(false);
      } else if (activeProject) {
        setActiveProject(null);
      } else if (viewMode !== 'solar') {
        handleBackToSolarSystem();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [experiencePhase, dashboardOpen, featuredMissionOpen, creditsOpen, activeProject, viewMode, handleBackToSolarSystem]);

  if (notFound) {
    return (
      <NotFoundPage
        onReturnHome={() => {
          window.history.replaceState({}, '', import.meta.env.BASE_URL || '/');
          setNotFound(false);
        }}
      />
    );
  }

  if (!webglSupported || contextLost) {
    return (
      <WebGLFallback
        reason={
          contextLost
            ? 'WebGL graphics context was lost'
            : 'WebGL not supported on this device'
        }
      />
    );
  }

  const showSolarHUD =
    experiencePhase === 'exploring' && (viewMode === 'solar' || viewMode === 'orbit');

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden overflow-x-hidden bg-[#02040a]">
      {/* Persistent 3D Solar System Canvas (never unmounted when entering pages) */}
      <SceneErrorBoundary>
        <Canvas
          frameloop={tabVisible ? 'always' : 'demand'}
          shadows
          dpr={deviceProfile.dpr}
          style={{ touchAction: 'none' }}
          camera={{ position: [-54, 68, 134], fov: 46, near: 0.1, far: 900 }}
          gl={{
            antialias: !deviceProfile.isLowPower,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleContextLost = (e) => {
              e.preventDefault();
              setContextLost(true);
            };
            canvas.addEventListener('webglcontextlost', handleContextLost, false);
            contextCleanupRef.current = () => {
              canvas.removeEventListener('webglcontextlost', handleContextLost, false);
            };
          }}
        >
          <color attach="background" args={['#02040a']} />
          <Suspense fallback={null}>
            <SolarSystem
              experiencePhase={experiencePhase}
              cameraCommand={cameraCommand}
              selectedPlanet={selectedPlanet}
              isPanelOpen={viewMode !== 'solar'}
              showPersistentLabels={showLabels}
              reducedMotion={reducedMotion}
              deviceProfile={deviceProfile}
              onSelectPlanet={handleSelectPlanet}
              onAstronautStageChange={setAstronautStage}
              onReady={handleSceneReady}
            />
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>

      {/* Solar System Top Header (hidden while dedicated full-screen page header is shown) */}
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-[25] flex items-center justify-between gap-2 px-3.5 py-3 transition-opacity duration-500 sm:px-8 sm:py-5 ${
          experiencePhase === 'loading' || viewMode === 'page'
            ? 'opacity-0 pointer-events-none'
            : 'opacity-100'
        }`}
      >
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)]" />
          <div className="min-w-0 leading-tight">
            <h1 className="whitespace-nowrap text-[10px] font-medium tracking-[0.06em] text-slate-200/95 uppercase sm:text-sm sm:tracking-[0.22em]">
              My Developer Universe
            </h1>
            <p className="hidden whitespace-nowrap text-[10px] tracking-[0.14em] text-sky-300/85 uppercase sm:block">
              Aman Kumar &middot; Java Backend Developer
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <AudioToggle visible={experiencePhase !== 'loading' && viewMode !== 'page'} />
          <ExploreMenu
            visible={showSolarHUD}
            selectedId={selectedPlanet?.id || null}
            onSelectSection={handleNavigateSection}
            onOpenCredits={() => setCreditsOpen(true)}
          />
        </div>
      </header>

      <LoadingScreen visible={experiencePhase === 'loading'} />

      <WelcomeOverlay
        visible={experiencePhase === 'welcome'}
        onStartExploring={handleStartExploring}
      />

      {/* Live 3D Spacecraft / Planet Orbit Mode Status Pill */}
      {experiencePhase === 'exploring' && viewMode === 'orbit' && selectedPlanet && (
        <div className="pointer-events-none fixed inset-x-0 top-16 z-20 flex justify-center px-4 sm:top-20">
          <div className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-sky-300/40 bg-slate-950/85 px-4 py-2 text-xs text-sky-100 shadow-[0_10px_35px_rgba(0,0,0,0.65)] backdrop-blur-xl">
            <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.9)]" />
            <span className="font-medium tracking-wide uppercase">
              {selectedPlanet.id === 'astronaut'
                ? `Astronaut · ${astronautStage}`
                : selectedPlanet.id === 'spacecraft'
                ? `Following ${selectedPlanet.name}`
                : `Orbiting ${selectedPlanet.name}`}
            </span>
            <span className="hidden text-slate-400 sm:inline">
              &middot; Drag to orbit &middot; Scroll to zoom
            </span>
          </div>
        </div>
      )}

      <MissionControlHUD
        visible={showSolarHUD}
        activeId={selectedPlanet?.id || (viewMode === 'solar' ? 'overview' : null)}
        showLabels={showLabels}
        onSelectOverview={() => dispatchCameraCommand('overview')}
        onSelectPlanetExplorer={() => setShowLabels((prev) => !prev)}
        onNavigateSection={handleNavigateSection}
        onOpenFeaturedMission={() => setFeaturedMissionOpen(true)}
        onOpenDashboard={() => setDashboardOpen(true)}
      />

      <NavigationControls
        visible={showSolarHUD}
        hasSelectedPlanet={viewMode === 'orbit'}
        showLabels={showLabels}
        onToggleLabels={() => setShowLabels((prev) => !prev)}
        onBackToSolarSystem={handleBackToSolarSystem}
        onResetCamera={() => dispatchCameraCommand('overview')}
        onFullSystemView={() => dispatchCameraCommand('full')}
        onZoomIn={() => dispatchCameraCommand('zoomIn')}
        onZoomOut={() => dispatchCameraCommand('zoomOut')}
      />

      {/* Cinematic zoom/warp transition overlay */}
      <WarpTransition active={viewMode === 'transitioning'} target={selectedPlanet} />

      {/* Dedicated Full-Screen Animated Portfolio Pages */}
      <FullScreenRouter
        activePlanet={selectedPlanet}
        activeProject={activeProject}
        visible={experiencePhase === 'exploring' && viewMode === 'page'}
        onBackToSolarSystem={handleBackToSolarSystem}
        onSelectSection={handleNavigateSection}
        onOpenProject={handleOpenProject}
        onBackToProjects={handleBackToProjects}
        onOpenCredits={() => setCreditsOpen(true)}
      />

      <MissionControlDashboard
        open={dashboardOpen}
        onClose={() => setDashboardOpen(false)}
        selectedPlanet={selectedPlanet}
        viewMode={viewMode}
        isCompact={deviceProfile.isMobile}
        visitedMilestones={visitedMilestones}
        onFocus3D={handleFocusBody3D}
        onOpenPage={handleNavigateSection}
        onFollowSpacecraft={() => handleNavigateSection('spacecraft')}
        onReturnOverview={() => dispatchCameraCommand('overview')}
      />

      <FeaturedMissionModal
        open={featuredMissionOpen}
        onClose={() => setFeaturedMissionOpen(false)}
        onViewAllProjects={() => handleNavigateSection('mars')}
      />

      <CreditsModal open={creditsOpen} onClose={() => setCreditsOpen(false)} />

      {/* Lazy-loaded personal 3D Astronaut Avatar (desktop GLB + mobile pill) */}
      <Suspense fallback={null}>
        <AstronautAvatar
          visible={experiencePhase === 'exploring' && viewMode === 'solar'}
          isCompact={deviceProfile.isMobile}
          onOpenAbout={() => handleNavigateSection('earth')}
        />
      </Suspense>

      <SpaceCursor />
    </main>
  );
}
