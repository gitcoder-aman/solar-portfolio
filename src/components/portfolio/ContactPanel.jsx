import { useState } from 'react';
import { CONTACT_DATA } from '../../data/portfolioData';

function ContactRow({ label, value, href, external = false, copyable = false }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 transition-colors hover:border-cyan-300/35">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold tracking-[0.2em] text-cyan-300/90 uppercase">
          {label}
        </p>
        <a
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          className="mt-0.5 block truncate text-xs font-medium text-white transition-colors hover:text-cyan-200 sm:text-sm"
        >
          {value}
        </a>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {copyable && (
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-[10px] font-medium text-slate-200 transition-colors hover:border-cyan-300/45 hover:text-white"
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        )}
        <a
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          aria-label={`Open ${label}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-300/30 bg-cyan-500/15 text-cyan-200 transition-colors hover:border-cyan-300/65 hover:text-white"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
        </a>
      </div>
    </div>
  );
}

export default function ContactPanel() {
  const cleanPhoneHref = `tel:${CONTACT_DATA.phone.replace(/[^\d+]/g, '')}`;

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-cyan-300/20 bg-cyan-500/[0.06] p-3.5">
        <p className="text-xs leading-relaxed text-slate-200/95">
          Connect directly with <span className="font-semibold text-white">{CONTACT_DATA.name}</span> via
          email, phone, or developer profiles below.
        </p>
      </div>

      <ContactRow
        label="Email"
        value={CONTACT_DATA.email}
        href={`mailto:${CONTACT_DATA.email}`}
        copyable
      />

      <ContactRow
        label="Phone"
        value={CONTACT_DATA.phone}
        href={cleanPhoneHref}
        copyable
      />

      <ContactRow
        label="GitHub"
        value="github.com/gitcoder-aman"
        href={CONTACT_DATA.githubUrl}
        external
      />

      <ContactRow
        label="LinkedIn"
        value="linkedin.com/in/aman-kumar-4aaa631b5"
        href={CONTACT_DATA.linkedinUrl}
        external
      />

      <ContactRow
        label="LeetCode"
        value="leetcode.com/u/coder-aman"
        href={CONTACT_DATA.leetcodeUrl}
        external
      />
    </div>
  );
}
