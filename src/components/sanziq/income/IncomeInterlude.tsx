import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnalyzeAction } from '../shared/AnalyzeAction';
import type { AnalysisActionOptions } from '../types';
import './IncomeInterlude.css';

interface IncomeInterludeProps {
  action: AnalysisActionOptions;
}

/** A quiet dark transition from the process to the creator's outcome. */
export function IncomeInterlude({ action }: IncomeInterludeProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const updateProgress = () => {
      frame = 0;
      const section = sectionRef.current;
      if (!section) return;
      const travel = Math.max(section.offsetHeight - window.innerHeight, 1);
      const next = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / travel));
      setProgress((current) => Math.abs(current - next) > 0.005 ? next : current);
    };
    const scheduleUpdate = () => { if (!frame) frame = window.requestAnimationFrame(updateProgress); };
    updateProgress();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const activeLine = (threshold: number) => progress >= threshold;
  const sequenceStyle = { '--szl-income-progress': progress } as CSSProperties;

  return (
    <section ref={sectionRef} className="szl-income-interlude" aria-labelledby="income-interlude-title">
      <div className="szl-income-sticky" style={sequenceStyle}>
        <div className="szl-income-veil" aria-hidden="true" />
        <div className="szl-income-glow szl-income-glow--one" aria-hidden="true" />
        <div className="szl-income-glow szl-income-glow--two" aria-hidden="true" />
        <div className="szl-income-inner">
          <p className={`szl-income-kicker${activeLine(.08) ? ' is-active' : ''}`}></p>
          <h2 id="income-interlude-title" className="szl-income-title">
            <span className={`szl-income-line${activeLine(.18) ? ' is-active' : ''}`}>
              Turn your <span className={`szl-income-image szl-income-image--one${activeLine(.33) ? ' is-space' : ''}${activeLine(.41) ? ' is-inserted' : ''}`}><img src="/images/turn1.png" width="882" height="500" alt="Creator planning content" loading="lazy" decoding="async" /></span> content into
            </span>
            <span className={`szl-income-line${activeLine(.45) ? ' is-active' : ''}`}>
              income , in just one <span className={`szl-income-image szl-income-image--two${activeLine(.60) ? ' is-space' : ''}${activeLine(.68) ? ' is-inserted' : ''}`}><img src="/images/turn2.png" width="881" height="495" alt="Digital product planning" loading="lazy" decoding="async" /></span>
            </span>
            <span className={`szl-income-line${activeLine(.72) ? ' is-active' : ''}`}>simple step.</span>
          </h2>
          <div className={`szl-income-action${activeLine(.86) ? ' is-active' : ''}`}>
            <AnalyzeAction {...action} className="szl-income-button">Find the product your audience is waiting for.</AnalyzeAction>
          </div>
        </div>
      </div>
    </section>
  );
}
