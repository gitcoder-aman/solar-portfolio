import { Component, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Compass, User, X } from 'lucide-react';
import { ABOUT_DATA } from '../data/portfolioData';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { spaceAmbience } from '../utils/spaceAudio';
import { assetUrl } from '../utils/assetUrl';

const MODEL_URL = assetUrl('models/astronaut.glb');

class AstronautErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function AstronautMesh({ reducedMotion, greetingActive }) {
  const { scene } = useGLTF(MODEL_URL);
  const floatRef = useRef(null);
  const enterProgressRef = useRef(0);
  const waveTimeRef = useRef(0);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = clock.getElapsedTime();
    if (!floatRef.current) return;

    // Smooth entry scale & slide-in reveal
    enterProgressRef.current = Math.min(enterProgressRef.current + dt * 1.4, 1);
    const ease = 1 - Math.pow(1 - enterProgressRef.current, 3);
    const baseScale = 1.18 * ease;

    if (reducedMotion) {
      floatRef.current.scale.setScalar(1.18);
      floatRef.current.position.set(0, -1.16, 0);
      floatRef.current.rotation.set(0, -0.22, 0);
      return;
    }

    // Gentle welcome gesture nod & buoyant sway during greeting window
    let waveYaw = 0;
    let waveRoll = 0;
    if (greetingActive) {
      waveTimeRef.current += dt;
      const decay = Math.exp(-waveTimeRef.current * 0.45);
      waveYaw = Math.sin(waveTimeRef.current * 3.6) * 0.24 * decay;
      waveRoll = Math.sin(waveTimeRef.current * 4.4) * 0.08 * decay;
    }

    // Zero-gravity floating motion (subtle bob, roll, yaw & helmet look drift)
    floatRef.current.scale.setScalar(baseScale);
    floatRef.current.position.y = -1.18 + Math.sin(t * 1.15) * 0.11;
    floatRef.current.rotation.y = -0.24 + Math.sin(t * 0.65) * 0.26 + waveYaw;
    floatRef.current.rotation.z = Math.sin(t * 0.85) * 0.055 + waveRoll;
    floatRef.current.rotation.x = Math.cos(t * 0.72) * 0.045;
  });

  return (
    <group ref={floatRef} position={[0, -1.18, 0]}>
      <primitive object={scene} />
    </group>
  );
}

function StaticFallbackBadge({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open Aman Kumar introduction"
      className="flex h-16 w-16 items-center justify-center rounded-full border border-sky-300/40 bg-slate-950/85 text-sm font-bold text-white shadow-[0_10px_30px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-transform hover:scale-105"
    >
      AK
    </button>
  );
}

export default function AstronautAvatar({
  visible,
  isCompact = false,
  onOpenAbout,
}) {
  const reducedMotion = useReducedMotion();
  const [cardOpen, setCardOpen] = useState(false);
  const [showWelcomeBubble, setShowWelcomeBubble] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);

  // Trigger welcome greeting bubble smoothly once when visitor enters the Solar System
  useEffect(() => {
    if (!visible || hasGreeted) return undefined;
    setHasGreeted(true);
    setShowWelcomeBubble(true);
    const timer = window.setTimeout(() => {
      setShowWelcomeBubble(false);
    }, 6800);
    return () => window.clearTimeout(timer);
  }, [visible, hasGreeted]);

  useEffect(() => {
    if (!cardOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setCardOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cardOpen]);

  if (!visible) return null;

  const handleAstronautClick = () => {
    spaceAmbience.playPlanetSelect();
    setShowWelcomeBubble(false);
    setCardOpen((prev) => !prev);
  };

  return (
    <div className="pointer-events-none fixed bottom-[11.25rem] right-3 z-20 flex flex-col items-end gap-2 sm:bottom-24 sm:right-5 lg:bottom-20 lg:right-6">
      {/* Interactive About Me Introduction Card */}
      <AnimatePresence>
        {cardOpen && (
          <motion.div
            key="astronaut-about-card"
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-label="Astronaut Introduction: Aman Kumar"
            className="pointer-events-auto w-[min(19.5rem,calc(100vw-1.5rem))] rounded-2xl border border-white/15 bg-slate-950/95 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.78)] backdrop-blur-xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-xs font-bold text-white shadow-[0_0_16px_rgba(56,189,248,0.45)]">
                  {ABOUT_DATA.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{ABOUT_DATA.name}</p>
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-sky-300 uppercase">
                    {ABOUT_DATA.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCardOpen(false)}
                aria-label="Close astronaut introduction"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-slate-300 hover:border-white/25 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-300">
              {ABOUT_DATA.description}
            </p>

            <div className="mt-3.5 flex flex-wrap gap-2 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => {
                  setCardOpen(false);
                  onOpenAbout?.();
                }}
                className="inline-flex flex-1 min-h-[36px] items-center justify-center gap-1.5 rounded-xl border border-sky-300/45 bg-sky-500/20 px-3 py-1.5 text-[11px] font-semibold text-sky-100 transition-colors hover:border-sky-300/75 hover:bg-sky-500/30 hover:text-white"
              >
                <User className="h-3.5 w-3.5 text-sky-300" />
                <span>About Me</span>
                <ArrowRight className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => setCardOpen(false)}
                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border border-amber-300/35 bg-amber-500/15 px-3 py-1.5 text-[11px] font-semibold text-amber-100 transition-colors hover:border-amber-300/70 hover:bg-amber-500/25 hover:text-white"
              >
                <Compass className="h-3.5 w-3.5 text-amber-300" />
                <span>Explore</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Welcome Speech Bubble */}
      <AnimatePresence>
        {showWelcomeBubble && !cardOpen && (
          <motion.div
            key="astronaut-welcome-bubble"
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto relative max-w-[230px] rounded-2xl border border-amber-300/30 bg-slate-950/90 px-3.5 py-2.5 text-left shadow-[0_12px_36px_rgba(0,0,0,0.68)] backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={() => setShowWelcomeBubble(false)}
              aria-label="Dismiss greeting"
              className="absolute right-2 top-2 text-slate-400 hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
            <p className="pr-4 text-xs font-semibold text-white">
              Hi, I&apos;m Aman Kumar.
            </p>
            <p className="mt-0.5 text-[10px] leading-snug text-amber-200/90">
              Java Backend Developer | Explorer of Technology.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop 3D Realistic Astronaut Canvas + Floating Name Badge */}
      {!isCompact ? (
        <div className="pointer-events-auto flex flex-col items-center">
          <div
            role="button"
            tabIndex={0}
            aria-label="Select Aman Kumar 3D Astronaut Avatar"
            onClick={handleAstronautClick}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleAstronautClick();
              }
            }}
            className="group relative h-[185px] w-[140px] cursor-pointer rounded-2xl transition-transform duration-300 hover:scale-[1.04] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:h-[210px] sm:w-[156px]"
          >
            {/* Soft cosmic rim aura behind suit */}
            <div className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.18)_0%,rgba(251,191,36,0.08)_45%,transparent_72%)] blur-xl transition-opacity group-hover:opacity-100" />

            <AstronautErrorBoundary
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <StaticFallbackBadge onClick={handleAstronautClick} />
                </div>
              }
            >
              <Canvas
                dpr={[1, 1.5]}
                camera={{ position: [0, 0.25, 4.15], fov: 36 }}
                gl={{ alpha: true, antialias: true, powerPreference: 'default' }}
                style={{ background: 'transparent' }}
              >
                <ambientLight intensity={1.05} color="#dbeafe" />
                {/* Warm solar key light */}
                <directionalLight position={[4, 3, 5]} intensity={2.85} color="#fff7e6" />
                {/* Cool blue Earth-shine fill on visor & suit */}
                <directionalLight position={[-4, 1.5, 3]} intensity={1.55} color="#bae6fd" />
                {/* Subtle back rim light separating white suit from deep space */}
                <pointLight position={[0, 3.2, -2.5]} intensity={3.0} color="#e0f2fe" />
                <Suspense fallback={null}>
                  <AstronautMesh
                    reducedMotion={reducedMotion}
                    greetingActive={showWelcomeBubble}
                  />
                </Suspense>
              </Canvas>
            </AstronautErrorBoundary>
          </div>

          {/* Crisp Floating Identity Name Tag (never distorts 3D model) */}
          <button
            type="button"
            onClick={handleAstronautClick}
            className="-mt-1 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/90 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-white uppercase shadow-[0_6px_22px_rgba(0,0,0,0.7)] backdrop-blur-xl transition-colors hover:border-amber-300/60 hover:text-amber-100"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
            <span>AMAN KUMAR</span>
          </button>
        </div>
      ) : (
        /* Lightweight Mobile Pill (avoids allocating a 2nd WebGL context on phones) */
        <button
          type="button"
          onClick={handleAstronautClick}
          aria-label="Open Aman Kumar introduction"
          className="pointer-events-auto inline-flex min-h-[38px] items-center gap-2 rounded-full border border-sky-300/35 bg-slate-950/90 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-white uppercase shadow-[0_10px_30px_rgba(0,0,0,0.7)] backdrop-blur-xl"
        >
          <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
          <span>AMAN KUMAR</span>
        </button>
      )}
    </div>
  );
}
