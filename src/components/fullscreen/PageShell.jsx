import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, Home } from 'lucide-react';
import AudioToggle from '../AudioToggle';
import ExploreMenu from '../ExploreMenu';
import TypewriterText from './TypewriterText';
import PageBackdropEffects from './PageBackdropEffects';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { assetUrl } from '../../utils/assetUrl';

/**
 * Shared full-screen layout shell for every planet-themed portfolio page.
 * Provides consistent sticky navigation, parallax ambient backdrop, and smooth transitions.
 */
export default function PageShell({
  planetId,
  accent = '#fbbf24',
  secondaryAccent = '#38bdf8',
  textureUrl = null,
  eyebrow,
  title,
  subtitle,
  onBackToSolarSystem,
  onGoHome,
  onSelectSection,
  onOpenCredits,
  backLabel = 'Return to Orbit',
  onCustomBack = null,
  children,
}) {
  const scrollRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [headingComplete, setHeadingComplete] = useState(() => reducedMotion);

  const { scrollY } = useScroll({ container: scrollRef });
  const orbY = useTransform(scrollY, [0, 600], [0, 90]);
  const orbScale = useTransform(scrollY, [0, 600], [1, 1.12]);
  const orbOpacity = useTransform(scrollY, [0, 500], [0.22, 0.08]);

  // Reset scroll & progressive reveal whenever navigating to a new page/title
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    setHeadingComplete(reducedMotion);
  }, [planetId, title, reducedMotion]);

  const handleHeadingComplete = useCallback(() => {
    setHeadingComplete(true);
  }, []);

  return (
    <motion.div
      ref={scrollRef}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="portfolio-scroll fixed inset-0 z-30 h-[100dvh] w-full overflow-y-auto overflow-x-hidden bg-[#02050d]"
    >
      {/* Ambient planet-themed backdrop (non-interactive) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 80% 55% at 15% 10%, ${accent}24 0%, transparent 60%), radial-gradient(ellipse 70% 50% at 85% 80%, ${secondaryAccent}1e 0%, transparent 62%), linear-gradient(180deg, #030712 0%, #02040a 100%)`,
          }}
        />

        {/* Subtle parallax planet texture orb */}
        <motion.div
          style={{ y: orbY, scale: orbScale, opacity: orbOpacity }}
          className="absolute -right-28 top-12 h-[340px] w-[340px] overflow-hidden rounded-full sm:h-[520px] sm:w-[520px] lg:-right-20 lg:top-10 lg:h-[620px] lg:w-[620px]"
        >
          {textureUrl ? (
            <div
              className="h-full w-full rounded-full bg-cover bg-center opacity-80"
              style={{
                backgroundImage: `url(${assetUrl(textureUrl)})`,
                boxShadow: `inset -60px -40px 120px rgba(2,4,10,0.92), inset 20px 15px 60px ${accent}55, 0 0 120px ${accent}33`,
                filter: 'saturate(1.08)',
              }}
            />
          ) : (
            <div
              className="h-full w-full rounded-full"
              style={{
                background: `radial-gradient(circle at 35% 35%, ${accent}99, ${secondaryAccent}33 55%, transparent 78%)`,
              }}
            />
          )}
        </motion.div>

        {/* Delicate floating starlight particles */}
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'radial-gradient(1px 1px at 12% 24%, #ffffff 100%, transparent), radial-gradient(1.5px 1.5px at 38% 12%, #dbeafe 100%, transparent), radial-gradient(1px 1px at 72% 18%, #fef3c7 100%, transparent), radial-gradient(1.5px 1.5px at 84% 48%, #ffffff 100%, transparent), radial-gradient(1px 1px at 22% 72%, #bae6fd 100%, transparent), radial-gradient(1px 1px at 64% 82%, #ffffff 100%, transparent), radial-gradient(1.2px 1.2px at 48% 58%, #e0f2fe 100%, transparent)',
          }}
        />

        {/* Subtle animated background particles & occasional distant meteors */}
        <PageBackdropEffects accent={accent} />
      </div>

      {/* Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-3.5 lg:px-8">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCustomBack || onBackToSolarSystem}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white transition-all hover:-translate-y-0.5 hover:border-amber-300/50 hover:bg-white/[0.12] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:px-4"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-amber-300" />
              <span className="hidden sm:inline">{backLabel}</span>
              <span className="sm:hidden">
                {onCustomBack ? 'Back' : 'Solar System'}
              </span>
            </button>

            <button
              type="button"
              onClick={onGoHome}
              aria-label="Go to Home (Sun)"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition-all hover:border-amber-300/45 hover:bg-white/[0.1] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <Home className="h-3.5 w-3.5 text-amber-300" />
              <span className="hidden md:inline">Home</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <AudioToggle visible />
            <ExploreMenu
              visible
              selectedId={planetId}
              onSelectSection={onSelectSection}
              onOpenCredits={onOpenCredits}
            />
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pb-24 sm:pt-14 lg:px-8">
        {/* Animated Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 max-w-3xl sm:mb-12"
        >
          {eyebrow && (
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/60 px-3.5 py-1 backdrop-blur-md">
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor: accent,
                  boxShadow: `0 0 10px ${accent}`,
                }}
              />
              <span
                className="text-xs font-semibold tracking-[0.24em] uppercase"
                style={{ color: accent }}
              >
                {eyebrow}
              </span>
            </div>
          )}

          <h1
            aria-label={title}
            className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            <TypewriterText
              key={`${planetId}-${title}`}
              text={title}
              delayMs={460}
              accentColor={accent}
              onComplete={handleHeadingComplete}
            />
          </h1>

          {subtitle && (
            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={
                headingComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
              }
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base lg:text-lg"
            >
              {subtitle}
            </motion.p>
          )}
        </motion.div>

        {/* Page Body (reveals smoothly after heading typing completes) */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={
            headingComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }
          }
          transition={{ duration: 0.55, delay: reducedMotion ? 0 : 0.1, ease: [0.22, 1, 0.36, 1] }}
          className={headingComplete ? 'pointer-events-auto' : 'pointer-events-none'}
        >
          {children}
        </motion.div>

        {/* Bottom Return CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8"
        >
          <button
            type="button"
            onClick={onCustomBack || onBackToSolarSystem}
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-amber-300/40 bg-amber-500/15 px-6 py-2.5 text-xs font-semibold tracking-[0.16em] text-amber-100 uppercase transition-all hover:-translate-y-0.5 hover:border-amber-300/80 hover:bg-amber-500/25 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 text-amber-300" />
            <span>{backLabel}</span>
          </button>

          {onCustomBack && (
            <button
              type="button"
              onClick={onBackToSolarSystem}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-5 py-2.5 text-xs font-medium tracking-wider text-slate-200 uppercase transition-all hover:border-white/30 hover:text-white"
            >
              <span>Return to Solar System</span>
            </button>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
