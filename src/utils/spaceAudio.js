/**
 * Phase 12 Cinematic Space Sound Design Engine.
 * - Uses local royalty-free assets stored in /public/audio/*.wav.
 * - Never autoplays before explicit user interaction.
 * - Smooth fade-in/out gain ramps, cooldown throttling, and graceful fallbacks.
 * - Full control over master mute, volume, ambience, SFX, and spaceship engine hum.
 */

import { assetUrl } from './assetUrl';

const AUDIO_FILES = {
  ambience: assetUrl('audio/deep-space-ambience.wav'),
  engine: assetUrl('audio/spaceship-engine.wav'),
  planetSelect: assetUrl('audio/planet-select.wav'),
  transition: assetUrl('audio/page-transition-whoosh.wav'),
  buttonClick: assetUrl('audio/button-click.wav'),
  meteorPass: assetUrl('audio/meteor-pass.wav'),
  typingTick: assetUrl('audio/typing-tick.wav'),
};

const COOLDOWNS_MS = {
  planetSelect: 220,
  transition: 420,
  buttonClick: 75,
  meteorPass: 7500,
  typingTick: 72,
  hoverTick: 95,
};

class SpaceAmbienceEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambienceGain = null;
    this.engineGain = null;
    this.sfxGain = null;

    this.ambienceSource = null;
    this.engineSource = null;
    this.buffers = new Map();
    this.loadingPromises = new Map();
    this.lastPlayed = new Map();
    this.listeners = new Set();

    this.isActive = true; // default sound ON
    this.userMuted = false; // tracks explicit user mute so auto-unlock respects it
    this.unlockBound = false;
    this.volume = 0.8; // 80% default master volume
    this.ambienceEnabled = true;
    this.sfxEnabled = true;
    this.engineDesired = false;

    this.isSupported =
      typeof window !== 'undefined' &&
      Boolean(window.AudioContext || window.webkitAudioContext);
  }

  getState() {
    return {
      enabled: this.isActive,
      volume: this.volume,
      ambienceEnabled: this.ambienceEnabled,
      sfxEnabled: this.sfxEnabled,
      supported: this.isSupported,
    };
  }

  subscribe(cb) {
    this.listeners.add(cb);
    cb(this.getState());
    return () => {
      this.listeners.delete(cb);
    };
  }

  emit() {
    const snap = this.getState();
    this.listeners.forEach((cb) => cb(snap));
  }

  init() {
    if (this.ctx || !this.isSupported) return Boolean(this.ctx);

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.connect(ctx.destination);

      const ambienceGain = ctx.createGain();
      ambienceGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      ambienceGain.connect(masterGain);

      const engineGain = ctx.createGain();
      engineGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      engineGain.connect(masterGain);

      const sfxGain = ctx.createGain();
      sfxGain.gain.setValueAtTime(0.72, ctx.currentTime);
      sfxGain.connect(masterGain);

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.ambienceGain = ambienceGain;
      this.engineGain = engineGain;
      this.sfxGain = sfxGain;
      return true;
    } catch {
      this.isSupported = false;
      this.emit();
      return false;
    }
  }

  async loadBuffer(key) {
    if (!this.ctx || this.buffers.has(key)) return this.buffers.get(key) || null;
    if (this.loadingPromises.has(key)) return this.loadingPromises.get(key);

    const url = AUDIO_FILES[key];
    if (!url) return null;

    const promise = fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => (buf && this.ctx ? this.ctx.decodeAudioData(buf) : null))
      .then((decoded) => {
        if (decoded) this.buffers.set(key, decoded);
        return decoded;
      })
      .catch(() => null)
      .finally(() => {
        this.loadingPromises.delete(key);
      });

    this.loadingPromises.set(key, promise);
    return promise;
  }

  preloadEssentials() {
    // Preload short cues lazily after first user enable
    ['planetSelect', 'transition', 'buttonClick', 'typingTick', 'meteorPass'].forEach((k) => {
      this.loadBuffer(k);
    });
  }

  async startAmbienceLoop() {
    if (!this.ctx || !this.ambienceGain || this.ambienceSource) return;
    const buffer = await this.loadBuffer('ambience');
    if (!buffer || !this.isActive || !this.ambienceEnabled || this.ambienceSource) return;

    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.connect(this.ambienceGain);
      src.start();
      this.ambienceSource = src;
      this.syncGains(0.95);
    } catch {
      this.ambienceSource = null;
    }
  }

  async startEngineLoop() {
    if (!this.ctx || !this.engineGain || this.engineSource) return;
    const buffer = await this.loadBuffer('engine');
    if (!buffer || !this.isActive || !this.engineDesired || this.engineSource) return;

    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.connect(this.engineGain);
      src.start();
      this.engineSource = src;
      this.syncGains(0.6);
    } catch {
      this.engineSource = null;
    }
  }

  syncGains(fadeSeconds = 0.25) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const targetMaster = this.isActive ? Math.max(0.0001, this.volume * 0.55) : 0.0001;
    const targetAmbience = this.isActive && this.ambienceEnabled ? 0.42 : 0.0001;
    const targetEngine = this.isActive && this.ambienceEnabled && this.engineDesired ? 0.26 : 0.0001;
    const targetSfx = this.isActive && this.sfxEnabled ? 0.78 : 0.0001;

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.linearRampToValueAtTime(targetMaster, now + fadeSeconds);

    this.ambienceGain.gain.cancelScheduledValues(now);
    this.ambienceGain.gain.setValueAtTime(Math.max(this.ambienceGain.gain.value, 0.0001), now);
    this.ambienceGain.gain.linearRampToValueAtTime(targetAmbience, now + fadeSeconds);

    this.engineGain.gain.cancelScheduledValues(now);
    this.engineGain.gain.setValueAtTime(Math.max(this.engineGain.gain.value, 0.0001), now);
    this.engineGain.gain.linearRampToValueAtTime(targetEngine, now + fadeSeconds);

    this.sfxGain.gain.cancelScheduledValues(now);
    this.sfxGain.gain.setValueAtTime(Math.max(this.sfxGain.gain.value, 0.0001), now);
    this.sfxGain.gain.linearRampToValueAtTime(targetSfx, now + 0.08);
  }

  /**
   * Attempts to start default Sound On at 80%. If the browser blocks autoplay
   * until a user gesture, unlocks cleanly on the first pointerdown/keydown
   * (unless the user explicitly muted first).
   */
  bootstrapDefaultOn() {
    if (!this.isSupported || this.userMuted) return;
    this.isActive = true;
    this.emit();

    const tryResume = () => {
      if (this.userMuted || !this.isActive) return;
      if (!this.init()) return;
      this.ctx
        .resume()
        .then(() => {
          if (this.userMuted || !this.isActive) return;
          if (this.ctx.state === 'running') {
            this.syncGains(0.75);
            this.preloadEssentials();
            if (this.ambienceEnabled) this.startAmbienceLoop();
            if (this.engineDesired && this.ambienceEnabled) this.startEngineLoop();
            this.removeUnlockListeners();
            this.emit();
          }
        })
        .catch(() => {
          // Wait quietly for next user gesture
        });
    };

    if (!this.unlockBound && typeof window !== 'undefined') {
      this.unlockBound = true;
      this._onFirstGesture = () => tryResume();
      window.addEventListener('pointerdown', this._onFirstGesture, { passive: true });
      window.addEventListener('keydown', this._onFirstGesture, { passive: true });
    }

    tryResume();
  }

  removeUnlockListeners() {
    if (this.unlockBound && typeof window !== 'undefined' && this._onFirstGesture) {
      window.removeEventListener('pointerdown', this._onFirstGesture);
      window.removeEventListener('keydown', this._onFirstGesture);
      this.unlockBound = false;
      this._onFirstGesture = null;
    }
  }

  async enable() {
    if (!this.isSupported || !this.init()) return false;
    try {
      this.userMuted = false;
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      this.isActive = true;
      this.syncGains(0.8);
      this.preloadEssentials();
      if (this.ambienceEnabled) this.startAmbienceLoop();
      if (this.engineDesired && this.ambienceEnabled) this.startEngineLoop();
      this.removeUnlockListeners();
      this.emit();
      return true;
    } catch {
      this.isActive = false;
      this.emit();
      return false;
    }
  }

  disable() {
    this.isActive = false;
    this.userMuted = true;
    this.removeUnlockListeners();
    if (this.ctx && this.masterGain) {
      this.syncGains(0.42);
    }
    this.emit();
    return false;
  }

  async toggle() {
    return this.isActive ? this.disable() : this.enable();
  }

  setVolume(nextVol) {
    this.volume = Math.max(0, Math.min(1, Number(nextVol) || 0));
    this.syncGains(0.12);
    this.emit();
  }

  setAmbienceEnabled(enabled) {
    this.ambienceEnabled = Boolean(enabled);
    if (this.isActive && this.ambienceEnabled) {
      this.startAmbienceLoop();
      if (this.engineDesired) this.startEngineLoop();
    }
    this.syncGains(0.45);
    this.emit();
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = Boolean(enabled);
    this.syncGains(0.1);
    this.emit();
  }

  setEngineActive(active) {
    this.engineDesired = Boolean(active);
    if (this.isActive && this.ambienceEnabled && this.engineDesired) {
      this.startEngineLoop();
    }
    this.syncGains(0.55);
  }

  canPlay(key) {
    if (!this.isActive || !this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') {
      return false;
    }
    const now = performance.now();
    const last = this.lastPlayed.get(key) || 0;
    const cooldown = COOLDOWNS_MS[key] ?? 120;
    if (now - last < cooldown) return false;
    this.lastPlayed.set(key, now);
    return true;
  }

  async playBufferSfx(key, gainValue = 0.65, fallbackFn = null) {
    if (!this.canPlay(key)) return;
    const buffer = this.buffers.get(key) || (await this.loadBuffer(key));
    if (!this.isActive || !this.sfxEnabled || !this.ctx || !this.sfxGain) return;

    if (buffer) {
      try {
        const src = this.ctx.createBufferSource();
        const g = this.ctx.createGain();
        src.buffer = buffer;
        g.gain.setValueAtTime(gainValue, this.ctx.currentTime);
        src.connect(g);
        g.connect(this.sfxGain);
        src.start();
        return;
      } catch {
        // fall through to synthesized tone
      }
    }

    if (fallbackFn) fallbackFn();
  }

  playTone(freq, endFreq, duration = 0.14, peakGain = 0.04, type = 'sine') {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // ignore transient audio errors
    }
  }

  playPlanetSelect() {
    this.playBufferSfx('planetSelect', 0.55, () => {
      this.playTone(392, 523.25, 0.24, 0.05, 'sine');
    });
  }

  playPageTransition() {
    this.playBufferSfx('transition', 0.42, () => {
      this.playTone(220, 110, 0.3, 0.035, 'triangle');
    });
  }

  playButtonClick() {
    this.playBufferSfx('buttonClick', 0.32, () => {
      this.playTone(760, 520, 0.06, 0.025, 'sine');
    });
  }

  playMeteorPass() {
    this.playBufferSfx('meteorPass', 0.28);
  }

  playTypingTick() {
    this.playBufferSfx('typingTick', 0.12);
  }

  // Backward-compatible aliases used across Phases 9–11
  playHoverTick() {
    if (!this.canPlay('hoverTick')) return;
    this.playTone(540, 620, 0.07, 0.018, 'sine');
  }

  playSelectChime() {
    this.playPlanetSelect();
  }

  playReturnWhoosh() {
    this.playPageTransition();
  }

  dispose() {
    try {
      [this.ambienceSource, this.engineSource].forEach((src) => {
        if (src) {
          try {
            src.stop();
            src.disconnect();
          } catch {
            // already stopped
          }
        }
      });
      if (this.ctx) this.ctx.close();
    } catch {
      // ignore cleanup errors
    } finally {
      this.ctx = null;
      this.masterGain = null;
      this.ambienceGain = null;
      this.engineGain = null;
      this.sfxGain = null;
      this.ambienceSource = null;
      this.engineSource = null;
      this.isActive = false;
      this.emit();
    }
  }
}

export const spaceAmbience = new SpaceAmbienceEngine();
