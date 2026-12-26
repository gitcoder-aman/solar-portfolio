import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { spaceAmbience } from '../../utils/spaceAudio';

/**
 * Reusable accessible character-by-character typewriter heading component.
 * - Full text is immediately available to screen readers via .sr-only.
 * - Respects prefers-reduced-motion.
 * - Cleans up all timers safely on unmount or text change.
 */
export default function TypewriterText({
  text = '',
  delayMs = 440,
  charMs = null,
  accentColor = '#fbbf24',
  className = '',
  onComplete,
}) {
  const reducedMotion = useReducedMotion();
  const [visibleCount, setVisibleCount] = useState(() =>
    reducedMotion ? text.length : 0
  );
  const [isDone, setIsDone] = useState(() => reducedMotion || text.length === 0);
  const [showCursor, setShowCursor] = useState(() => !reducedMotion && text.length > 0);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let startTimer = null;
    let typeTimer = null;
    let hideCursorTimer = null;
    let cancelled = false;

    const cleanup = () => {
      if (startTimer) window.clearTimeout(startTimer);
      if (typeTimer) window.clearInterval(typeTimer);
      if (hideCursorTimer) window.clearTimeout(hideCursorTimer);
    };

    if (!text) {
      setVisibleCount(0);
      setIsDone(true);
      setShowCursor(false);
      onCompleteRef.current?.();
      return cleanup;
    }

    if (reducedMotion) {
      setVisibleCount(text.length);
      setIsDone(true);
      setShowCursor(false);
      onCompleteRef.current?.();
      return cleanup;
    }

    // Reset state cleanly on every text change
    setVisibleCount(0);
    setIsDone(false);
    setShowCursor(true);

    // Keep long headings snappy (~0.95s max) while short headings type naturally at 46ms/char
    const stepMs =
      charMs ?? Math.max(18, Math.min(46, Math.floor(920 / Math.max(text.length, 1))));

    startTimer = window.setTimeout(() => {
      if (cancelled) return;
      let idx = 0;

      typeTimer = window.setInterval(() => {
        if (cancelled) {
          window.clearInterval(typeTimer);
          return;
        }
        idx += 1;
        setVisibleCount(idx);
        const ch = text[idx - 1];
        if (ch && ch !== ' ') {
          spaceAmbience.playTypingTick();
        }

        if (idx >= text.length) {
          window.clearInterval(typeTimer);
          setIsDone(true);
          onCompleteRef.current?.();

          // Smoothly remove blinking cursor after completion
          hideCursorTimer = window.setTimeout(() => {
            if (!cancelled) {
              setShowCursor(false);
            }
          }, 260);
        }
      }, stepMs);
    }, delayMs);

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [text, delayMs, charMs, reducedMotion]);

  const typedText = text.slice(0, visibleCount);
  const remainingText = text.slice(visibleCount);

  return (
    <span className={className} style={{ textShadow: `0 0 24px ${accentColor}4d, 0 0 48px ${accentColor}1f` }}>
      {/* Complete heading always available immediately to screen readers */}
      <span className="sr-only">{text}</span>

      {/* Visual character-by-character typing with layout reservation to prevent jitter */}
      <span aria-hidden="true" className="relative inline">
        <span>{typedText}</span>
        {showCursor && (
          <motion.span
            initial={{ opacity: 1 }}
            animate={{ opacity: isDone ? 0 : 1 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className={`ml-0.5 inline-block h-[0.88em] w-[3px] rounded-full align-[-0.08em] sm:w-[4px] ${
              isDone ? '' : 'animate-cursor-blink'
            }`}
            style={{
              backgroundColor: accentColor,
              boxShadow: `0 0 12px ${accentColor}`,
            }}
          />
        )}
        {/* Invisible reserved suffix prevents height jumping when multi-line titles wrap */}
        {remainingText && (
          <span className="invisible select-none">{remainingText}</span>
        )}
      </span>
    </span>
  );
}
