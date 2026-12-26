# My Developer Universe — Interactive 3D Solar System Portfolio

An interactive 3D Solar System developer portfolio for **Aman Kumar (Java Backend Developer)** built with React, Vite, Three.js, React Three Fiber, Drei, Framer Motion, and Tailwind CSS.

## Features

- **Realistic 3D Solar System:** Central animated Sun with corona, solar flares, heat distortion, and particle ejecta, surrounded by Mercury, Venus, Earth (surface, clouds, atmosphere, and night lights), Mars, Jupiter, Saturn (ring system with shadows), Uranus, and Neptune using local 2K planetary textures.
- **Moons, Asteroid Belt & Space Effects:** 10 planetary moons, instanced rocky asteroid belt between Mars and Jupiter, shooting stars, meteors, Milky Way backdrop, and cosmic dust.
- **Travelling Astronaut & Exploration Spacecraft:** World-space 3D astronaut journey visiting Earth, the Moon, Mars, Jupiter, and Saturn, plus the *Explorer Horizon* spacecraft with camera-follow chase modes.
- **Full-Screen Portfolio Experience:** Smooth warp/approach transitions into dedicated, lazy-loaded pages for Home (Sun), About Me & Education (Earth), Projects (Mars), Technical Skills (Jupiter), Career Journey (Saturn), Certifications (Neptune), Achievements (Mercury), and Contact (Space Station) with typewriter headings.
- **Mission Control, Audio & Accessibility:** Explore menu, Mission Control HUD/console, optional local Web Audio space ambience and interaction SFX (user-controllable mute/volume), desktop custom space cursor, keyboard navigation, reduced-motion support, WebGL fallback, and 404 page.
- **Responsive Design:** Tuned for desktop, tablet, and mobile viewports with touch controls.

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS 3, Framer Motion, Lucide React
- **3D Graphics:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Deployment:** Configured for Vercel SPA routing (`vercel.json`)

## Getting Started

```bash
npm install
npm run dev
```

Build and preview production output:

```bash
npm run build
npm run preview
```

## Asset Credits

- Planetary, lunar, solar, ring, and Milky Way textures sourced from [Solar System Scope](https://www.solarsystemscope.com/textures/) (CC BY 4.0), stored locally in `public/textures/`.
- Local 3D astronaut model (`public/models/astronaut.glb`) and audio assets (`public/audio/`).
- Note: Orbital distances and planet sizes are scaled for interactive portfolio exploration rather than strict astronomical scale.
