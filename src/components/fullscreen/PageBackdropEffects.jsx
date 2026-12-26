import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967295;
  };
}

/**
 * Lightweight ambient particles & occasional background shooting stars for full-screen
 * detail pages. Non-interactive and placed strictly behind headings and cards.
 */
export default function PageBackdropEffects({ accent = '#fbbf24' }) {
  const reducedMotion = useReducedMotion();

  const motes = useMemo(() => {
    const rand = seededRandom(40219);
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: `${(rand() * 94 + 3).toFixed(1)}%`,
      top: `${(rand() * 92 + 4).toFixed(1)}%`,
      size: 1.5 + rand() * 2.2,
      duration: 9 + rand() * 9,
      delay: rand() * 6,
      driftX: (rand() - 0.5) * 34,
      driftY: -18 - rand() * 28,
      opacity: 0.16 + rand() * 0.28,
    }));
  }, []);

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden"
    >
      {/* Subtle drifting space particles */}
      {motes.map((m) => (
        <motion.span
          key={m.id}
          initial={{ x: 0, y: 0, opacity: m.opacity * 0.5 }}
          animate={{
            x: [0, m.driftX, 0],
            y: [0, m.driftY, 0],
            opacity: [m.opacity * 0.4, m.opacity, m.opacity * 0.35],
          }}
          transition={{
            duration: m.duration,
            delay: m.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute rounded-full"
          style={{
            left: m.left,
            top: m.top,
            width: `${m.size}px`,
            height: `${m.size}px`,
            backgroundColor: m.id % 4 === 0 ? accent : '#dbeafe',
          }}
        />
      ))}

      {/* Occasional subtle distant meteor streaks behind content */}
      {[
        { top: '14%', right: '-10%', delay: 2.5, repeatDelay: 11, width: 150 },
        { top: '38%', right: '-12%', delay: 8.5, repeatDelay: 14, width: 120 },
      ].map((streak, i) => (
        <motion.span
          key={i}
          initial={{ x: 0, y: 0, opacity: 0 }}
          animate={{
            x: [-20, -680],
            y: [0, 320],
            opacity: [0, 0.75, 0],
          }}
          transition={{
            duration: 1.4,
            delay: streak.delay,
            repeat: Infinity,
            repeatDelay: streak.repeatDelay,
            ease: 'easeIn',
          }}
          className="absolute h-[1.5px] -rotate-[25deg] rounded-full"
          style={{
            top: streak.top,
            right: streak.right,
            width: `${streak.width}px`,
            background: `linear-gradient(90deg, transparent 0%, ${accent}aa 75%, #ffffff 100%)`,
            boxShadow: `0 0 8px ${accent}66`,
          }}
        />
      ))}
    </div>
  );
}
