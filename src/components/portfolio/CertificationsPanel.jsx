import { useState } from 'react';
import { CERTIFICATIONS_DATA } from '../../data/portfolioData';

function CertificateCard({ cert, onPreview }) {
  const [imgFailed, setImgFailed] = useState(false);
  const canShowImage = Boolean(cert.imagePath) && !imgFailed;

  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] transition-colors hover:border-blue-300/35">
      {canShowImage ? (
        <button
          type="button"
          onClick={() => onPreview(cert)}
          className="group relative block w-full overflow-hidden bg-slate-900/90 text-left focus:outline-none"
          aria-label={`Preview ${cert.title} certificate`}
        >
          <img
            src={cert.imagePath}
            alt={`${cert.title} certificate`}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-36 w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <span className="absolute bottom-2 right-2 rounded-full border border-white/20 bg-slate-950/75 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
            Click to enlarge
          </span>
        </button>
      ) : (
        <div
          className="flex h-20 items-center justify-between px-4"
          style={{
            background: `linear-gradient(135deg, ${cert.accent}24 0%, rgba(15,23,42,0.7) 100%)`,
          }}
        >
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold text-slate-950"
            style={{ backgroundColor: cert.accent }}
          >
            {cert.orgBadge}
          </span>
          <span className="text-[11px] font-medium text-slate-300">
            {cert.issued}
          </span>
        </div>
      )}

      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold leading-snug text-white">
              {cert.title}
            </h3>
            {cert.displayName && (
              <p className="mt-0.5 text-[11px] font-medium text-orange-300">
                {cert.displayName}
              </p>
            )}
            <p className="mt-1 text-xs text-slate-300">
              {cert.organization}
              {canShowImage && (
                <span className="text-slate-500"> &middot; {cert.issued}</span>
              )}
            </p>
          </div>
        </div>

        {cert.description && (
          <p className="mt-2 text-xs leading-relaxed text-slate-300/90">
            {cert.description}
          </p>
        )}

        {cert.skills && cert.skills.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {cert.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-white/10 bg-slate-900/75 px-2 py-0.5 text-[10px] font-medium text-slate-200"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        {(cert.credentialUrl || cert.imagePath) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {cert.credentialUrl && (
              <a
                href={cert.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-blue-300/40 bg-blue-500/15 px-3 py-1 text-[11px] font-medium text-blue-100 hover:border-blue-300/70 hover:text-white"
              >
                Credential
              </a>
            )}
            {cert.imagePath && (
              <a
                href={cert.imagePath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:border-blue-300/50 hover:text-white"
              >
                <span>Open Certificate Image</span>
                <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export default function CertificationsPanel() {
  const [previewCert, setPreviewCert] = useState(null);

  return (
    <div className="space-y-3.5">
      {CERTIFICATIONS_DATA.map((cert) => (
        <CertificateCard
          key={cert.id}
          cert={cert}
          onPreview={setPreviewCert}
        />
      ))}

      {previewCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewCert.title}
          onClick={() => setPreviewCert(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div>
                <h4 className="text-sm font-semibold text-white">
                  {previewCert.title}
                </h4>
                <p className="text-xs text-slate-400">
                  {previewCert.organization} &middot; {previewCert.issued}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                aria-label="Close certificate preview"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-slate-200 hover:bg-white/[0.15]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>
            <div className="max-h-[75vh] overflow-auto bg-black p-2">
              <img
                src={previewCert.imagePath}
                alt={previewCert.title}
                className="mx-auto max-h-[70vh] w-auto rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
