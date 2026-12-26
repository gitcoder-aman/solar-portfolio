import { ArrowLeft, FileText, Mail } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../components/BrandIcons';
import { HOME_DATA, PORTFOLIO_LINKS } from '../data/portfolioData';

export default function NotFoundPage({ onReturnHome }) {
  return (
    <main className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#02040a] px-6 py-12 text-center text-white">
      {/* Subtle deep-space radial aura */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.12)_0%,rgba(245,158,11,0.06)_36%,rgba(2,4,10,1)_75%)]" />

      <div className="relative mx-auto flex max-w-lg flex-col items-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-slate-950/75 px-4 py-1.5 backdrop-blur-md">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
          <span className="text-xs font-semibold tracking-[0.24em] text-amber-200 uppercase">
            Signal Lost &middot; Sector 404
          </span>
        </div>

        <h1 className="font-display bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-6xl font-bold tracking-tight text-transparent sm:text-8xl">
          404
        </h1>
        <h2 className="mt-3 text-xl font-semibold text-white sm:text-2xl">
          Coordinates Not Found
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
          The orbit you requested does not exist in {HOME_DATA.name}&apos;s Developer Universe.
          Return to the Solar System or jump directly to verified recruiter links below.
        </p>

        <button
          type="button"
          onClick={onReturnHome}
          className="mt-8 inline-flex min-h-[46px] items-center gap-2.5 rounded-full border border-amber-300/50 bg-amber-500/20 px-7 py-3 text-xs font-semibold tracking-[0.18em] text-amber-100 uppercase transition-all hover:scale-[1.02] hover:border-amber-300/85 hover:bg-amber-500/30 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 text-amber-300" />
          <span>Return to My Developer Universe</span>
        </button>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2 border-t border-white/10 pt-6">
          <a
            href={PORTFOLIO_LINKS.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-300/50 hover:text-white"
          >
            <FileText className="h-3.5 w-3.5 text-amber-300" />
            <span>Resume</span>
          </a>
          <a
            href={PORTFOLIO_LINKS.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-300/50 hover:text-white"
          >
            <GithubIcon className="h-3.5 w-3.5 text-slate-200" />
            <span>GitHub</span>
          </a>
          <a
            href={PORTFOLIO_LINKS.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-300/50 hover:text-white"
          >
            <LinkedinIcon className="h-3.5 w-3.5 text-sky-300" />
            <span>LinkedIn</span>
          </a>
          <a
            href={`mailto:${PORTFOLIO_LINKS.email}`}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-300/50 hover:text-white"
          >
            <Mail className="h-3.5 w-3.5 text-cyan-300" />
            <span>Email</span>
          </a>
        </div>
      </div>
    </main>
  );
}
