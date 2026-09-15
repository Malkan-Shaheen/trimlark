import type { BrandAssets } from '../types';
import { SectionHeading } from '../shared/SectionHeading';
import { AudienceMockup, CheckoutMockup, GrowthMockup, ProductMockup } from './ProductMockups';
import './HowItWorks.css';

const STEPS = [
  { id: 'discover', number: '01', title: 'Discover your best product opportunities.', text: 'We analyze your content, audience, and niche to identify what your followers are most likely to buy - backed by real data, not guesswork.' },
  { id: 'create', number: '02', title: 'Get a beautiful product, built for you.', text: 'We create a high-quality digital product - from content and design to branding - tailored to your voice and audience goals.' },
  { id: 'deliver', number: '03', title: "We handle the tech, so you don't have to.", text: 'We set up secure checkout, automatic delivery, and a smooth customer experience - so you can focus on creating.' },
  { id: 'grow', number: '04', title: 'Grow and expand your product line.', text: 'Get ongoing insights and recommendations to launch new products, bundles, and offers based on what your audience loves.' },
];

export function HowItWorks({ assets }: { assets: BrandAssets }) {
  const visuals = [
    <AudienceMockup assets={assets} />,
    <ProductMockup assets={assets} />,
    <CheckoutMockup assets={assets} />,
    <GrowthMockup />,
  ];

  return (
    <section id="how-it-works" className="szl-how-it-works szl-container" aria-labelledby="szl-how-heading">
      <SectionHeading
        id="szl-how-heading"
        eyebrow="How it works"
        description="From idea to income, SANZIQ gives you the tools, strategy, and support to turn your audience into a digital product."
      >
        Everything you need to launch<br className="szl-desktop-break" /> a creator product.
      </SectionHeading>
      <div className="szl-steps">
        {STEPS.map((step, index) => (
          <article className={`szl-step${index % 2 === 1 ? ' szl-step--reverse' : ''}`} key={step.id} aria-labelledby={`szl-step-${step.id}`}>
            <div className="szl-step-copy">
              <span className="szl-step-number">{step.number}</span>
              <h3 id={`szl-step-${step.id}`}>{step.title}</h3>
              <p>{step.text}</p>
            </div>
            <div className="szl-step-visual">{visuals[index]}</div>
          </article>
        ))}
      </div>
    </section>
  );
}
