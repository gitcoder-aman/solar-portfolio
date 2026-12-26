function ControlButton({
  onClick,
  label,
  mobileLabel,
  accent = false,
  fullWidth = false,
  children,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-medium tracking-wide transition-all duration-200 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 sm:gap-2 sm:rounded-full sm:px-3.5 sm:text-xs ${
        fullWidth ? 'w-full sm:w-auto' : ''
      } ${
        accent
          ? 'border-amber-300/40 bg-amber-500/15 text-amber-100 hover:border-amber-300/70 hover:bg-amber-500/25 hover:text-white'
          : 'border-white/10 bg-white/[0.04] text-slate-200 hover:border-amber-300/40 hover:bg-white/[0.1] hover:text-white'
      }`}
    >
      {children}
      {mobileLabel ? (
        <>
          <span className="whitespace-nowrap lg:hidden">{mobileLabel}</span>
          <span className="hidden whitespace-nowrap lg:inline">{label}</span>
        </>
      ) : (
        <span className="whitespace-nowrap">{label}</span>
      )}
    </button>
  );
}

export default function NavigationControls({
  visible,
  hasSelectedPlanet = false,
  showLabels = false,
  onToggleLabels,
  onBackToSolarSystem,
  onResetCamera,
  onFullSystemView,
  onZoomIn,
  onZoomOut,
}) {
  return (
    <aside
      aria-label="Camera navigation controls"
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 px-3 pb-4 transition-all duration-700 ease-out sm:px-6 sm:pb-6 ${
        visible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : 'translate-y-4 opacity-0 pointer-events-none'
      }`}
    >
      <div className="grid w-full max-w-md grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-slate-950/70 p-2 shadow-[0_10px_40px_rgba(0,0,0,0.55)] backdrop-blur-md sm:flex sm:w-auto sm:max-w-none sm:flex-nowrap sm:items-center sm:justify-center sm:gap-1.5 sm:rounded-full sm:px-2.5 sm:py-2 lg:gap-2 lg:px-3">
        {hasSelectedPlanet && (
          <div className="col-span-2 sm:col-span-1">
            <ControlButton
              onClick={onBackToSolarSystem}
              label="Back to Solar System"
              accent
              fullWidth
            >
              <svg
                className="h-3.5 w-3.5 text-amber-300"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m12 19-7-7 7-7" />
                <path d="M19 12H5" />
              </svg>
            </ControlButton>
          </div>
        )}

        <ControlButton onClick={onResetCamera} label="Reset Camera">
          <svg
            className="h-3.5 w-3.5 text-amber-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
        </ControlButton>

        <ControlButton
          onClick={onFullSystemView}
          label="Full Solar System View"
          mobileLabel="Full View"
        >
          <svg
            className="h-3.5 w-3.5 text-sky-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="3" />
            <ellipse cx="12" cy="12" rx="10" ry="4.5" />
          </svg>
        </ControlButton>

        <ControlButton onClick={onZoomIn} label="Zoom In">
          <svg
            className="h-3.5 w-3.5 text-slate-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
            <path d="M11 8v6" />
            <path d="M8 11h6" />
          </svg>
        </ControlButton>

        <ControlButton onClick={onZoomOut} label="Zoom Out">
          <svg
            className="h-3.5 w-3.5 text-slate-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
            <path d="M8 11h6" />
          </svg>
        </ControlButton>

        {onToggleLabels && (
          <div className="col-span-2 sm:col-span-1">
            <ControlButton
              onClick={onToggleLabels}
              label={showLabels ? 'Hide Labels' : 'Labels'}
              accent={showLabels}
              fullWidth
            >
              <svg
                className={`h-3.5 w-3.5 ${showLabels ? 'text-amber-300' : 'text-slate-300'}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
                <path d="M7 7h.01" />
              </svg>
            </ControlButton>
          </div>
        )}
      </div>

      <p className="pointer-events-none hidden text-[11px] tracking-wider text-slate-400/80 sm:block">
        Click a planet to focus &middot; Drag to rotate &middot; Right-drag to pan &middot; Scroll to zoom
      </p>
    </aside>
  );
}
