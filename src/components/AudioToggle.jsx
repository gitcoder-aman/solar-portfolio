import { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { spaceAmbience } from '../utils/spaceAudio';

export default function AudioToggle({ visible }) {
  const [audio, setAudio] = useState(() => spaceAmbience.getState());
  const [panelOpen, setPanelOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const unsubscribe = spaceAmbience.subscribe(setAudio);
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!panelOpen) return undefined;
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setPanelOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setPanelOpen(false);
    };
    window.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [panelOpen]);

  if (!visible || !audio.supported) return null;

  const handleToggleMaster = async () => {
    await spaceAmbience.toggle();
  };

  return (
    <div ref={wrapRef} className="pointer-events-auto relative flex items-center gap-1">
      {/* Main 1-click Mute / Unmute Button */}
      <button
        type="button"
        onClick={handleToggleMaster}
        aria-label={audio.enabled ? 'Mute space audio' : 'Unmute space audio'}
        aria-pressed={audio.enabled}
        title={audio.enabled ? 'Mute space audio' : 'Enable space audio'}
        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium tracking-wider uppercase shadow-[0_8px_28px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all hover:-translate-y-0.5 sm:min-h-[38px] sm:px-3 sm:text-xs ${
          audio.enabled
            ? 'border-sky-300/45 bg-sky-500/20 text-sky-100 hover:border-sky-300/75 hover:bg-sky-500/30'
            : 'border-white/15 bg-slate-950/65 text-slate-300 hover:border-white/30 hover:bg-slate-900/80 hover:text-white'
        }`}
      >
        {audio.enabled ? (
          <Volume2 className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
        ) : (
          <VolumeX className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">{audio.enabled ? 'Sound On' : 'Sound Off'}</span>
      </button>

      {/* Compact Audio Control Panel Trigger */}
      <button
        type="button"
        onClick={() => setPanelOpen((prev) => !prev)}
        aria-label="Open audio control panel"
        aria-expanded={panelOpen}
        title="Audio settings"
        className={`inline-flex h-[36px] w-[36px] items-center justify-center rounded-full border shadow-[0_8px_28px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all sm:h-[38px] sm:w-[38px] ${
          panelOpen
            ? 'border-amber-300/50 bg-amber-500/20 text-amber-200'
            : 'border-white/15 bg-slate-950/65 text-slate-300 hover:border-white/30 hover:text-white'
        }`}
      >
        <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {/* Futuristic Audio Control Panel Popover */}
      {panelOpen && (
        <div
          role="dialog"
          aria-label="Space Audio Control Panel"
          className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-64 rounded-2xl border border-white/15 bg-slate-950/95 p-4 shadow-[0_20px_55px_rgba(0,0,0,0.78)] backdrop-blur-xl"
        >
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  audio.enabled
                    ? 'animate-pulse bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)]'
                    : 'bg-slate-600'
                }`}
              />
              <span className="text-[10px] font-semibold tracking-[0.2em] text-slate-200 uppercase">
                Audio Control
              </span>
            </div>
            <span className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">
              {audio.enabled ? 'Active' : 'Muted'}
            </span>
          </div>

          {/* Master Mute/Unmute Toggle */}
          <button
            type="button"
            onClick={handleToggleMaster}
            className={`mb-3.5 flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              audio.enabled
                ? 'border-sky-300/40 bg-sky-500/15 text-sky-100 hover:bg-sky-500/25'
                : 'border-white/[0.12] bg-white/[0.05] text-slate-200 hover:border-amber-300/40 hover:text-white'
            }`}
          >
            <span>{audio.enabled ? 'Mute All Audio' : 'Enable Space Audio'}</span>
            {audio.enabled ? (
              <Volume2 className="h-3.5 w-3.5 text-sky-300" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-slate-400" />
            )}
          </button>

          {/* Master Volume Slider */}
          <div className="mb-3.5">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <label htmlFor="space-audio-volume" className="font-medium text-slate-300">
                Master Volume
              </label>
              <span className="tabular-nums text-amber-300">
                {Math.round(audio.volume * 100)}%
              </span>
            </div>
            <input
              id="space-audio-volume"
              type="range"
              min="0"
              max="100"
              value={Math.round(audio.volume * 100)}
              onChange={(e) => spaceAmbience.setVolume(Number(e.target.value) / 100)}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-amber-400"
            />
          </div>

          {/* Background Ambience Toggle */}
          <div className="space-y-2 border-t border-white/10 pt-3">
            <label className="flex cursor-pointer items-center justify-between gap-2 text-xs text-slate-200">
              <span>Background Ambience</span>
              <input
                type="checkbox"
                checked={audio.ambienceEnabled}
                onChange={(e) => spaceAmbience.setAmbienceEnabled(e.target.checked)}
                className="h-4 w-4 rounded border-white/25 bg-slate-900 accent-sky-400"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-2 text-xs text-slate-200">
              <span>Sound Effects</span>
              <input
                type="checkbox"
                checked={audio.sfxEnabled}
                onChange={(e) => spaceAmbience.setSfxEnabled(e.target.checked)}
                className="h-4 w-4 rounded border-white/25 bg-slate-900 accent-amber-400"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
