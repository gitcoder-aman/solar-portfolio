import { useEffect, useState } from 'react';

function readProfile() {
  if (typeof window === 'undefined') {
    return {
      width: 1280,
      height: 800,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
      isLowPower: false,
      dpr: [1, 2],
      starCount: 5600,
      dustCount: 380,
      asteroidCount: 420,
      shadowMapSize: 1024,
      sphereSegments: 48,
    };
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const isMobile = width < 640;
  const isTablet = width >= 640 && width < 1024;
  const isDesktop = width >= 1024;

  const cores = navigator.hardwareConcurrency || 8;
  const memory = navigator.deviceMemory || 8;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const isLowPower = saveData || cores <= 4 || memory <= 4;

  const dpr = isMobile || isLowPower ? [1, 1.5] : [1, 2];

  const starCount =
    isMobile && isLowPower
      ? 2200
      : isMobile
      ? 3200
      : isTablet
      ? 4400
      : isLowPower
      ? 4200
      : 5600;

  const dustCount =
    isMobile && isLowPower ? 120 : isMobile ? 180 : isTablet ? 260 : 380;

  const asteroidCount =
    isMobile && isLowPower ? 160 : isMobile ? 240 : isTablet ? 320 : 420;

  const shadowMapSize = isMobile || isLowPower ? 512 : 1024;
  const sphereSegments = isMobile ? 36 : 48;

  return {
    width,
    height,
    isMobile,
    isTablet,
    isDesktop,
    isLowPower,
    dpr,
    starCount,
    dustCount,
    asteroidCount,
    shadowMapSize,
    sphereSegments,
  };
}

export function useDeviceProfile() {
  const [profile, setProfile] = useState(readProfile);

  useEffect(() => {
    let rafId = null;
    const handleResize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const next = readProfile();
        setProfile((prev) => {
          if (
            prev.isMobile === next.isMobile &&
            prev.isTablet === next.isTablet &&
            prev.isLowPower === next.isLowPower
          ) {
            return prev;
          }
          return next;
        });
      });
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return profile;
}
