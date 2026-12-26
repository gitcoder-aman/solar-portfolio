import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Mail,
  Phone,
  Radio,
} from 'lucide-react';
import { GithubIcon as Github, LinkedinIcon as Linkedin } from '../components/BrandIcons';
import PageShell from '../components/fullscreen/PageShell';
import { CONTACT_DATA } from '../data/portfolioData';

function ContactCard({ icon: Icon, label, value, href, external = false, copyable = false, idx }) {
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
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.08 + idx * 0.06 }}
      whileHover={{ y: -3 }}
      className="flex flex-col justify-between gap-4 rounded-3xl border border-white/[0.12] bg-slate-950/80 p-6 backdrop-blur-xl transition-colors hover:border-cyan-300/45"
    >
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/35 bg-cyan-500/15 text-cyan-300">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-[0.22em] text-cyan-300 uppercase">
            {label}
          </p>
          <a
            href={href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="mt-1 block break-all text-sm font-medium text-white transition-colors hover:text-cyan-200 sm:text-base"
          >
            {value}
          </a>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <a
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-cyan-300/40 bg-cyan-500/15 px-4 py-1.5 text-xs font-semibold text-cyan-100 transition-colors hover:border-cyan-200 hover:bg-cyan-500/25 hover:text-white"
        >
          <span>Open {label}</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        {copyable && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-300/45 hover:text-white"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default function SpaceStationContactPage({
  onBackToSolarSystem,
  onSelectSection,
  onOpenCredits,
}) {
  const cleanPhoneHref = `tel:${CONTACT_DATA.phone.replace(/[^\d+]/g, '')}`;

  const items = [
    {
      icon: Mail,
      label: 'Email',
      value: CONTACT_DATA.email,
      href: `mailto:${CONTACT_DATA.email}`,
      copyable: true,
    },
    {
      icon: Phone,
      label: 'Phone',
      value: CONTACT_DATA.phone,
      href: cleanPhoneHref,
      copyable: true,
    },
    {
      icon: Github,
      label: 'GitHub',
      value: 'github.com/gitcoder-aman',
      href: CONTACT_DATA.githubUrl,
      external: true,
    },
    {
      icon: Linkedin,
      label: 'LinkedIn',
      value: 'linkedin.com/in/aman-kumar-4aaa631b5',
      href: CONTACT_DATA.linkedinUrl,
      external: true,
    },
    {
      icon: Code2,
      label: 'LeetCode',
      value: 'leetcode.com/u/coder-aman',
      href: CONTACT_DATA.leetcodeUrl,
      external: true,
    },
  ];

  return (
    <PageShell
      planetId="space-station"
      accent="#22d3ee"
      secondaryAccent="#0284c7"
      eyebrow="Space Station · Communications Array"
      title="LET'S CONNECT"
      subtitle={`Direct communication channels to reach ${CONTACT_DATA.name} for opportunities, collaborations, or technical discussions.`}
      onBackToSolarSystem={onBackToSolarSystem}
      onGoHome={() => onSelectSection('sun')}
      onSelectSection={onSelectSection}
      onOpenCredits={onOpenCredits}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-cyan-300/30 bg-cyan-500/10 px-4 py-2 text-xs font-medium text-cyan-100"
      >
        <Radio className="h-4 w-4 animate-pulse text-cyan-300" />
        <span>Signal online &middot; All links active &amp; verified</span>
      </motion.div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => (
          <ContactCard key={item.label} {...item} idx={idx} />
        ))}
      </div>
    </PageShell>
  );
}
