import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnalyzeAction } from '../shared/AnalyzeAction';
import type { AnalysisActionOptions } from '../types';
import './IncomeInterlude.css';

interface IncomeInterludeProps {
  action: AnalysisActionOptions;
}

/** A quiet dark transition from the process to the finished clips. */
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
              Turn your <span className={`szl-income-image szl-income-image--one${activeLine(.33) ? ' is-space' : ''}${activeLine(.41) ? ' is-inserted' : ''}`}><img src="/images/footage-1.jpg" width="882" height="500" alt="Editor working at a computer" loading="lazy" decoding="async" /></span> footage into
            </span>
            <span className={`szl-income-line${activeLine(.45) ? ' is-active' : ''}`}>
              clips, from just one <span className={`szl-income-image szl-income-image--two${activeLine(.60) ? ' is-space' : ''}${activeLine(.68) ? ' is-inserted' : ''}`}><img src="/images/footage-2.jpg" width="882" height="500" alt="Dancers performing to camera" loading="lazy" decoding="async" /></span>
            </span>
            <span className={`szl-income-line${activeLine(.72) ? ' is-active' : ''}`}>simple upload.</span>
          </h2>
          <div className={`szl-income-action${activeLine(.86) ? ' is-active' : ''}`}>
            <AnalyzeAction {...action} className="szl-income-button">See which moments we would clip.</AnalyzeAction>
          </div>
        </div>
      </div>
    </section>
  );
}
