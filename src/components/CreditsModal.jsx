export default function CreditsModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Credits and Texture Sources"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-slate-950/95 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.22em] text-amber-300/90 uppercase">
              Attribution &amp; Scientific Note
            </p>
            <h2 className="mt-0.5 text-lg font-semibold text-white">
              Credits &amp; Texture Sources
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close credits dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-slate-300 transition-colors hover:border-white/25 hover:bg-white/[0.12] hover:text-white"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-4 px-5 py-4 text-xs leading-relaxed text-slate-300 sm:text-sm">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Planetary Texture Maps
            </h3>
            <ul className="mt-2 space-y-2 text-xs text-slate-300">
              <li>
                <a
                  href="https://www.solarsystemscope.com/textures/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
                >
                  Solar System Scope Texture Collection
                </a>{' '}
                (Sun, Mercury, Venus, Earth day/night/clouds/normal/specular, Moon, Mars,
                Jupiter, Saturn &amp; rings, Uranus, Neptune, Milky Way) — licensed
                under{' '}
                <a
                  href="https://creativecommons.org/licenses/by/4.0/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-300 hover:text-amber-200"
                >
                  Creative Commons Attribution 4.0 (CC BY 4.0)
                </a>
                .
              </li>
              <li>
                <a
                  href="https://github.com/google/model-viewer"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
                >
                  Google model-viewer Astronaut.glb
                </a>{' '}
                — NASA-inspired 3D spacesuit avatar (optimized locally), licensed
                under CC BY 4.0.
              </li>
              <li>
                <a
                  href="https://space.jpl.nasa.gov/tmaps/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
                >
                  NASA / JPL Planetary Texture Maps
                </a>{' '}
                — astronomical reference maps and spacecraft mission imagery
                inspiration.
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-amber-300/20 bg-amber-500/[0.06] p-3.5 text-xs text-amber-100/90">
            <strong className="font-semibold text-amber-200">
              Scientific Accuracy Note:
            </strong>{' '}
            Planetary textures are representative equirectangular maps based on
            astronomical observations (including reconstructed atmospheric cloud
            layers for Venus, Jupiter, Saturn, Uranus, and Neptune rather than
            single direct photographs). Planet sizes, orbital distances, and
            orbital speeds are intentionally scaled for visual clarity and
            portfolio navigation rather than true astronomical scale.
          </div>
        </div>

        <div className="flex justify-end border-t border-white/10 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] rounded-xl border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs font-medium text-white transition-colors hover:border-amber-300/50 hover:bg-white/[0.12]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
