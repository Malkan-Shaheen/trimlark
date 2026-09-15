'use client';

import type { MouseEvent, ReactNode } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { AnalysisActionOptions } from '../types';

interface Props extends AnalysisActionOptions {
  children?: ReactNode;
  secondary?: boolean;
  sparkle?: boolean;
  className?: string;
}

export function AnalyzeAction({
  analyzerId = 'hero-analyzer-box',
  inputId = 'creator-username-input',
  onStartAnalysis,
  children = 'Analyze My Profile',
  secondary = false,
  sparkle = false,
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
    if (!analyzer) return; // Keep the ordinary anchor fallback.

    event.preventDefault();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    analyzer.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    document.getElementById(inputId)?.focus({ preventScroll: true });
  };

  return (
    <a
      className={`szl-button${secondary ? ' szl-button--secondary' : ''} ${className}`.trim()}
      href={`#${analyzerId}`}
      onClick={handleClick}
    >
      {sparkle && <Sparkles size={16} aria-hidden="true" />}
      <span>{children}</span>
      {!secondary && <ArrowRight size={17} aria-hidden="true" />}
    </a>
  );
}
