import { useEffect, useRef } from 'react';

/** Reveals Trimlark landing elements once when they enter the viewport. */
export function useLandingMotion() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || !('IntersectionObserver' in window)) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const elements = Array.from(root.querySelectorAll<HTMLElement>('[data-szl-reveal]')) as HTMLElement[];
    const revealAll = () => elements.forEach((element) => { element.dataset.szlRevealed = 'true'; });
    if (reducedMotion.matches) { revealAll(); return; }

    elements.forEach((element) => { element.dataset.szlRevealed = 'false'; });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        (entry.target as HTMLElement).dataset.szlRevealed = 'true';
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -42px' });
    elements.forEach((element) => observer.observe(element));

    const onPreferenceChange = () => { if (reducedMotion.matches) revealAll(); };
    reducedMotion.addEventListener('change', onPreferenceChange);
    return () => { observer.disconnect(); reducedMotion.removeEventListener('change', onPreferenceChange); };
  }, []);

  return ref;
}
