import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Maximize2, X } from 'lucide-react';
import PageShell from '../components/fullscreen/PageShell';
import { CERTIFICATIONS_DATA } from '../data/portfolioData';

function CertificateGalleryCard({ cert, idx, onPreview }) {
  const [imgFailed, setImgFailed] = useState(false);
  const canShowImage = Boolean(cert.imagePath) && !imgFailed;

  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: idx * 0.07 }}
      className="group flex flex-col overflow-hidden rounded-3xl border border-white/[0.12] bg-slate-950/80 backdrop-blur-xl transition-colors hover:border-blue-300/45"
    >
      {canShowImage ? (
        <button
          type="button"
          onClick={() => onPreview(cert)}
          aria-label={`Preview ${cert.title} certificate`}
          className="relative block h-56 w-full overflow-hidden bg-slate-900 text-left focus:outline-none sm:h-60"
        >
          <img
            src={cert.imagePath}
            alt={`${cert.title} certificate`}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-60 transition-opacity group-hover:opacity-80" />
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-950/80 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
            <Maximize2 className="h-3 w-3 text-blue-300" />
            <span>View Full Image</span>
          </span>
        </button>
      ) : (
        <div
          className="flex h-36 items-center justify-between px-6"
          style={{
            background: `linear-gradient(135deg, ${cert.accent}2a 0%, rgba(15,23,42,0.85) 100%)`,
          }}
        >
          <span
            className="flex h-14 w-14 items-center justify-center rounded-2xl text-sm font-bold text-slate-950"
            style={{ backgroundColor: cert.accent }}
          >
            {cert.orgBadge}
          </span>
          <span className="text-xs font-medium text-slate-200">{cert.issued}</span>
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wider uppercase"
              style={{
                backgroundColor: `${cert.accent}22`,
                color: cert.accent,
                border: `1px solid ${cert.accent}48`,
              }}
            >
              {cert.organization}
            </span>
            <span className="text-xs font-medium text-slate-400">{cert.issued}</span>
          </div>

          <h2 className="mt-3 text-lg font-semibold leading-snug text-white">
            {cert.title}
          </h2>
          {cert.displayName && (
            <p className="mt-1 text-xs font-semibold text-orange-300">
              {cert.displayName}
            </p>
          )}
          {cert.description && (
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              {cert.description}
            </p>
          )}

          {cert.skills?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {cert.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg border border-white/10 bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-slate-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        {(cert.credentialUrl || cert.imagePath) && (
          <div className="mt-5 flex flex-wrap gap-2.5 pt-2">
            {cert.credentialUrl && (
              <a
                href={cert.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-blue-300/45 bg-blue-500/20 px-4 py-1.5 text-xs font-semibold text-blue-100 hover:border-blue-200 hover:text-white"
              >
                <span>Credential</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {cert.imagePath && (
              <a
                href={cert.imagePath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-blue-300/50 hover:text-white"
              >
                <span>Open Original Image</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
}

export default function NeptuneCertificationsPage({
  onBackToSolarSystem,
  onSelectSection,
  onOpenCredits,
}) {
  const [previewCert, setPreviewCert] = useState(null);

  return (
    <PageShell
      planetId="neptune"
      accent="#60a5fa"
      secondaryAccent="#3730a3"
      textureUrl="/textures/2k_neptune.jpg"
      eyebrow="Neptune · Verified Credentials"
      title="MY CERTIFICATIONS"
      subtitle="Verified courses and professional credentials across Java, Spring Boot, AI, DevOps, and Android development."
      onBackToSolarSystem={onBackToSolarSystem}
      onGoHome={() => onSelectSection('sun')}
      onSelectSection={onSelectSection}
      onOpenCredits={onOpenCredits}
    >
      <div className="grid gap-6 md:grid-cols-2">
        {CERTIFICATIONS_DATA.map((cert, idx) => (
          <CertificateGalleryCard
            key={cert.id}
            cert={cert}
            idx={idx}
            onPreview={setPreviewCert}
          />
        ))}
      </div>

      <AnimatePresence>
        {previewCert && (
          <motion.div
            key="cert-modal"
            role="dialog"
            aria-modal="true"
            aria-label={previewCert.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewCert(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[92vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    {previewCert.title}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {previewCert.organization} &middot; {previewCert.issued}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewCert(null)}
                  aria-label="Close certificate preview"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-slate-200 hover:bg-white/[0.15]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="max-h-[78vh] overflow-auto bg-black p-3">
                <img
                  src={previewCert.imagePath}
                  alt={previewCert.title}
                  className="mx-auto max-h-[72vh] w-auto rounded-lg object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
