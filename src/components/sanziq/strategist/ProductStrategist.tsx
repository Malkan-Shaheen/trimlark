import { ChartNoAxesCombined, Compass, Lightbulb, ScanLine } from 'lucide-react';
import { AnalyzeAction } from '../shared/AnalyzeAction';
import type { AnalysisActionOptions } from '../types';
import './ProductStrategist.css';

const CAPABILITIES = [
  { icon: ScanLine, text: 'Audience signals' },
  { icon: Lightbulb, text: 'Product ideas' },
  { icon: Compass, text: 'Launch roadmap' },
  { icon: ChartNoAxesCombined, text: 'Offer positioning' },
];

export function ProductStrategist({ action }: { action: AnalysisActionOptions }) {
  return (
    <section id="sanziq-ai" className="szl-strategist-wrap szl-container" aria-labelledby="szl-strategist-heading">
      <div className="szl-strategist">
        <div className="szl-strategist-copy">
          <p className="szl-eyebrow">Meet SANZIQ AI</p>
          <h2 id="szl-strategist-heading">Your product strategist.</h2>
          <p className="szl-strategist-description">Get personalized insights, product ideas, and a clear path to launch - powered by AI and built for creators.</p>
          <ul className="szl-capabilities" aria-label="Strategy tools">
            {CAPABILITIES.map(({ icon: Icon, text }) => (
              <li key={text}><Icon size={14} aria-hidden="true" /><span>{text}</span></li>
            ))}
          </ul>
          <AnalyzeAction {...action} sparkle />
        </div>
        <div className="szl-strategist-art" aria-hidden="true">
          <div className="szl-art-caption">Smarter ideas.<br />Bigger possibilities.</div>
          <div className="szl-plant"><i /><i /><i /><i /><span /></div>
          <div className="szl-laptop">
            <div className="szl-laptop-lid"><span>SANZIQ<span>.</span></span></div>
            <div className="szl-laptop-base" />
          </div>
        </div>
      </div>
    </section>
  );
}
