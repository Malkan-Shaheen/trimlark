import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnalyzeAction } from '../shared/AnalyzeAction';
import type { AnalysisActionOptions } from '../types';
import './FinalCta.css';

interface FinalCtaProps {
  action: AnalysisActionOptions;
}

export function FinalCta({ action }: FinalCtaProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const section = sectionRef.current;
      if (!section) return;
      const travel = Math.max(section.offsetHeight - window.innerHeight, 1);
      const next = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / travel));
      setProgress((current) => Math.abs(current - next) > .005 ? next : current);
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => { window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); if (frame) window.cancelAnimationFrame(frame); };
  }, []);

  const panelStyle = {
    width: `${100 - progress * 8}%`,
    transform: `translateY(${-progress * 9}vh)`,
    borderBottomLeftRadius: `${progress * 32}px`,
    borderBottomRightRadius: `${progress * 32}px`,
  } as CSSProperties;

  return (
    <section ref={sectionRef} className="szl-final-cta" aria-labelledby="final-cta-title">
      <div className="szl-final-cta-panel" style={panelStyle}>
        <div className="szl-final-cta-inner">
          <p className="szl-eyebrow">YOUR NEXT MOVE</p>
          <h2 id="final-cta-title">Ready to build what your audience is already asking for?</h2>
          <p>Start with a quick profile analysis and discover the digital product opportunities inside your content.</p>
          <AnalyzeAction {...action} className="szl-final-cta-button">Analyze My Profile</AnalyzeAction>
        </div>
      </div>
    </section>
  );
}
