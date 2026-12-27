'use client';

import type { MouseEvent, ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import type { AnalysisActionOptions } from '../types';

interface Props extends AnalysisActionOptions {
  children?: ReactNode;
  className?: string;
}

export function AnalyzeAction({
  analyzerId = 'hero-analyzer-box',
  inputId = 'creator-username-input',
  onStartAnalysis,
  children = 'Analyze My Profile',
  className = '',
}: Props) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // Retain native new-tab / modifier-key behavior.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    if (onStartAnalysis) {
      event.preventDefault();
      onStartAnalysis();
      return;
    }

    const analyzer = document.getElementById(analyzerId);
    if (!analyzer) {
      // The hero starts in its introductory state and creates the form only
      // after a CTA is chosen. Ask it to reveal the form, then focus it there.
      event.preventDefault();
      window.dispatchEvent(new Event('trimlark:open-profile-form'));
      return;
    }

    event.preventDefault();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    analyzer.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    document.getElementById(inputId)?.focus({ preventScroll: true });
  };

  return (
    <a
      className={`szl-button ${className}`.trim()}
      href={`#${analyzerId}`}
      onClick={handleClick}
    >
      <span>{children}</span>
      <ArrowRight size={17} aria-hidden="true" />
    </a>
  );
}
