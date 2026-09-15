import { ArrowUpRight, ChartNoAxesCombined, Compass, Lightbulb, ScanLine, Sparkles } from 'lucide-react';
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
        <div className="szl-strategist-copy" data-szl-reveal>
          <p className="szl-eyebrow">Meet SANZIQ AI <span>✦</span></p>
          <h2 id="szl-strategist-heading">Less guesswork.<br /><em>More you.</em></h2>
          <p className="szl-strategist-description">Your personal product strategist turns the signals in your content into a product people are already waiting for.</p>
          <ul className="szl-capabilities" aria-label="Strategy tools">
            {CAPABILITIES.map(({ icon: Icon, text }, index) => <li key={text}><span>{String(index + 1).padStart(2, '0')}</span><Icon size={14} aria-hidden="true" />{text}</li>)}
          </ul>
          <AnalyzeAction {...action} sparkle />
        </div>

        <div className="szl-strategist-art" data-szl-reveal aria-hidden="true">
          <div className="szl-studio-label"><i /> LIVE CREATOR INTELLIGENCE</div>
          <div className="szl-studio-photo"><video src="/images/fb.mp4" autoPlay muted loop playsInline aria-label="Creator product preview" /><span>YOUR EXPERTISE.<br />YOUR PRODUCT.</span></div>
          <div className="szl-studio-sticker">made for<br /><strong>your world</strong><Sparkles /></div>
          <div className="szl-studio-board">
            <div className="szl-studio-head"><span>SANZIQ <b>AI</b></span><span>01 / PRODUCT MAP</span></div>
            <div className="szl-studio-main">
              <div className="szl-studio-word">IDEA<span>→</span></div>
              <div className="szl-studio-card szl-studio-card-a"><small>AUDIENCE SIGNAL</small><strong>“How do you<br />plan your content?”</strong><div><i /><i /><i /><i /><i /></div></div>
              <div className="szl-studio-card szl-studio-card-b"><small>YOUR PRODUCT</small><strong>The Creator<br />Playbook</strong><ArrowUpRight /></div>
            </div>
            <div className="szl-studio-foot"><span>Signal → concept → launch</span><span>100% your voice</span></div>
          </div>
          <div className="szl-studio-arrow">your next<br />chapter ↘</div>
        </div>
      </div>
    </section>
  );
}
