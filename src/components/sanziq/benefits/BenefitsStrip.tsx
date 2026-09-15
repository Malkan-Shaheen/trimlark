import { ChartNoAxesCombined, Heart, Settings2 } from 'lucide-react';
import './BenefitsStrip.css';

const BENEFITS = [
  {
    icon: ChartNoAxesCombined,
    title: 'Audience-led ideas',
    text: 'We analyze your audience to find real product opportunities.',
  },
  {
    icon: Settings2,
    title: 'Product creation handled',
    text: 'We do the heavy lifting - from strategy to delivery.',
  },
  {
    icon: Heart,
    title: 'You keep 100% of your brand',
    text: 'Your voice, your audience, your product.',
  },
];

export function BenefitsStrip() {
  return (
    <section id="what-you-get" className="szl-benefits" aria-labelledby="szl-benefits-heading">
      <h2 id="szl-benefits-heading" className="szl-sr-only">What you get with SANZIQ</h2>
      <div className="szl-container szl-benefits-grid">
        {BENEFITS.map(({ icon: Icon, title, text }) => (
          <article className="szl-benefit" data-szl-reveal key={title}>
            <span className="szl-benefit-icon"><Icon size={25} strokeWidth={1.8} aria-hidden="true" /></span>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
