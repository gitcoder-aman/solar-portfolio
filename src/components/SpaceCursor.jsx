import { useEffect, useRef, useState } from 'react';

const TRAIL_POOL_SIZE = 14;
const BURST_POOL_SIZE = 8;

/**
 * Premium minimal desktop space cursor ("tiny star travelling through space").
 * - Active strictly on fine-pointer desktop devices with reduced-motion off.
 * - Zero React re-renders inside the animation loop (direct transform/opacity refs).
 * - Preserves native cursor and touch controls on mobile, tablet, and reduced-motion.
 */
export default function SpaceCursor() {
  const [enabled, setEnabled] = useState(false);

  const rootRef = useRef(null);
  const starRef = useRef(null);
  const orbitRef = useRef(null);
  const rippleRef = useRef(null);
  const trailRefs = useRef([]);
  const burstRefs = useRef([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    try {
      const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

      const updateEligibility = () => {
        setEnabled(finePointer.matches && !reducedMotion.matches);
      };

      updateEligibility();
      finePointer.addEventListener?.('change', updateEligibility);
      reducedMotion.addEventListener?.('change', updateEligibility);
      return () => {
        finePointer.removeEventListener?.('change', updateEligibility);
        reducedMotion.removeEventListener?.('change', updateEligibility);
      };
    } catch {
      setEnabled(false);
      return undefined;
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('custom-cursor-active');
      return undefined;
    }

    const root = rootRef.current;
    const star = starRef.current;
    const orbit = orbitRef.current;
    const ripple = rippleRef.current;
    if (!root || !star || !orbit || !ripple) return undefined;

    document.documentElement.classList.add('custom-cursor-active');

    let rafId = null;
    let visible = false;
    let mouseX = -100;
    let mouseY = -100;
    let orbitX = -100;
    let orbitY = -100;
    let lastSpawnX = -100;
    let lastSpawnY = -100;
    let trailIdx = 0;
    let orbitAngle = 0;
    let lastTime = performance.now();

    let rippleActive = false;
    let rippleTime = 0;
    let rippleX = 0;
    let rippleY = 0;

    const trail = Array.from({ length: TRAIL_POOL_SIZE }, () => ({
      active: false,
      x: -100,
      y: -100,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0.45,
      size: 3,
      gold: false,
    }));

    const bursts = Array.from({ length: BURST_POOL_SIZE }, () => ({
      active: false,
      x: -100,
      y: -100,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0.36,
      size: 3,
    }));

    const detectMode = (target) => {
      if (!target || typeof target.closest !== 'function') return 'default';
      if (target.closest('button, [role="button"], [role="menuitem"]')) return 'button';
      if (target.closest('a')) return 'link';
      if (target.tagName === 'CANVAS' && document.body.style.cursor === 'pointer') {
        return 'planet';
      }
      if (target.closest('[data-cursor="project"], article')) return 'project';
      return 'default';
    };

    const spawnTrail = (x, y) => {
      const p = trail[trailIdx];
      trailIdx = (trailIdx + 1) % TRAIL_POOL_SIZE;
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 4;
      p.y = y + (Math.random() - 0.5) * 4;
      p.vx = (Math.random() - 0.5) * 14;
      p.vy = (Math.random() - 0.5) * 14;
      p.life = 0;
      p.maxLife = 0.34 + Math.random() * 0.24;
      p.size = 2 + Math.random() * 3.2;
      p.gold = Math.random() > 0.42;
    };

    const spawnClickBurst = (x, y) => {
      rippleActive = true;
      rippleTime = 0;
      rippleX = x;
      rippleY = y;

      for (let i = 0; i < BURST_POOL_SIZE; i++) {
        const b = bursts[i];
        const angle = (i / BURST_POOL_SIZE) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
        const speed = 42 + Math.random() * 38;
        b.active = true;
        b.x = x;
        b.y = y;
        b.vx = Math.cos(angle) * speed;
        b.vy = Math.sin(angle) * speed;
        b.life = 0;
        b.maxLife = 0.28 + Math.random() * 0.14;
        b.size = 2.2 + Math.random() * 2.2;
      }
    };

    const handlePointerMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        orbitX = mouseX;
        orbitY = mouseY;
        lastSpawnX = mouseX;
        lastSpawnY = mouseY;
        root.style.opacity = '1';
      }

      root.dataset.mode = detectMode(e.target);

      const dist = Math.hypot(mouseX - lastSpawnX, mouseY - lastSpawnY);
      if (dist > 9) {
        spawnTrail(mouseX, mouseY);
        lastSpawnX = mouseX;
        lastSpawnY = mouseY;
      }
    };

    const handlePointerDown = (e) => {
      if (e.pointerType !== 'mouse') return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      root.dataset.pressed = 'true';
      spawnClickBurst(mouseX, mouseY);
    };

    const handlePointerUp = (e) => {
      if (e.pointerType !== 'mouse') return;
      root.dataset.pressed = 'false';
    };

    const handleMouseLeave = () => {
      visible = false;
      root.style.opacity = '0';
    };

    const handleMouseEnter = () => {
      visible = true;
      root.style.opacity = '1';
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Instant zero-lag star core at exact pointer location
      star.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;

      // Smooth damped trailing orbital ring
      const lerpFactor = 1 - Math.exp(-15 * dt);
      orbitX += (mouseX - orbitX) * lerpFactor;
      orbitY += (mouseY - orbitY) * lerpFactor;
      orbitAngle = (orbitAngle + dt * 115) % 360;
      orbit.style.transform = `translate3d(${orbitX}px, ${orbitY}px, 0) translate(-50%, -50%) rotate(${orbitAngle}deg)`;

      // Keep planet hover detection reactive even if pointer rests over moving planet
      const mode = root.dataset.mode;
      if (mode === 'planet' && document.body.style.cursor !== 'pointer') {
        root.dataset.mode = 'default';
      }

      // Update particle trail pool
      for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
        const el = trailRefs.current[i];
        const p = trail[i];
        if (!el) continue;
        if (!p.active) {
          el.style.opacity = '0';
          continue;
        }
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          el.style.opacity = '0';
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const norm = 1 - p.life / p.maxLife;
        el.style.opacity = `${(norm * 0.85).toFixed(3)}`;
        el.style.backgroundColor = p.gold ? '#fcd34d' : '#f8fafc';
        el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%) scale(${(norm * (p.size / 4)).toFixed(3)})`;
      }

      // Update click expanding ring
      if (rippleActive) {
        rippleTime += dt;
        const t = rippleTime / 0.38;
        if (t >= 1) {
          rippleActive = false;
          ripple.style.opacity = '0';
        } else {
          const eased = 1 - Math.pow(1 - t, 3);
          ripple.style.opacity = `${((1 - t) * 0.8).toFixed(3)}`;
          ripple.style.transform = `translate3d(${rippleX}px, ${rippleY}px, 0) translate(-50%, -50%) scale(${(0.35 + eased * 1.45).toFixed(3)})`;
        }
      }

      // Update click burst micro-stars
      for (let i = 0; i < BURST_POOL_SIZE; i++) {
        const el = burstRefs.current[i];
        const b = bursts[i];
        if (!el) continue;
        if (!b.active) {
          el.style.opacity = '0';
          continue;
        }
        b.life += dt;
        if (b.life >= b.maxLife) {
          b.active = false;
          el.style.opacity = '0';
          continue;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= 0.92;
        b.vy *= 0.92;
        const norm = 1 - b.life / b.maxLife;
        el.style.opacity = `${norm.toFixed(3)}`;
        el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) translate(-50%, -50%) scale(${(norm * (b.size / 3.5)).toFixed(3)})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-mode="default"
      data-pressed="false"
      className="space-cursor-root"
      style={{ opacity: 0 }}
    >
      {/* Golden & white trailing particle pool */}
      {Array.from({ length: TRAIL_POOL_SIZE }).map((_, idx) => (
        <span
          key={`trail-${idx}`}
          ref={(el) => {
            trailRefs.current[idx] = el;
          }}
          className="space-cursor-trail"
        />
      ))}

      {/* Click burst radial spark pool */}
      {Array.from({ length: BURST_POOL_SIZE }).map((_, idx) => (
        <span
          key={`burst-${idx}`}
          ref={(el) => {
            burstRefs.current[idx] = el;
          }}
          className="space-cursor-burst"
        />
      ))}

      {/* Expanding ring on click */}
      <span ref={rippleRef} className="space-cursor-ripple" />

      {/* Smooth trailing orbital ring with orbiting moon speck */}
      <span ref={orbitRef} className="space-cursor-orbit">
        <span className="space-cursor-orbit-dot" />
        <span className="space-cursor-brackets" />
      </span>

      {/* Glowing central white star with soft golden aura */}
      <span ref={starRef} className="space-cursor-star" />
    </div>
  );
}
