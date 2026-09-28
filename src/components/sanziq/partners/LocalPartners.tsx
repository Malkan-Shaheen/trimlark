import { useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import './LocalPartners.css';

const partners = [
  {
    name: 'Ethan', country: 'United States', image: '/images/review2.png', width: 1024, height: 1536,
    description: 'Ethan focuses on digital product strategy and creator-led growth in the US market. He combines creative thinking with market insights to develop products audiences genuinely want to buy.',
  },
  {
    name: 'Amelia', country: 'United Kingdom', image: '/images/review1.png', width: 1025, height: 1534,
    description: 'Amelia specializes in creator branding, audience insights and product positioning. She helps ensure every product feels relevant, valuable and perfectly aligned with both the creator and their community.',
  },
  {
    name: 'Hanna', country: 'Sweden', image: '/images/review4.png', width: 1025, height: 1534,
    description: 'Founder of SANZIQ and creator strategist with first-hand experience building an audience of over 1.4 million followers. Hanna helps creators transform their knowledge and ideas into digital products that feel authentic to their brand.',
  },
  {
    name: 'Zayn', country: 'United Arab Emirates', image: '/images/review3.png', width: 1025, height: 1535,
    description: 'Zayn brings valuable knowledge of the UAE market and its fast-growing creator economy. He helps creators develop culturally relevant products with strong potential across the Middle East and beyond.',
  },
] as const;

export function LocalPartners() {
  const partnerRowRef = useRef<HTMLDivElement>(null);

  const movePartners = (direction: -1 | 1) => {
    const row = partnerRowRef.current;
    const card = row?.querySelector<HTMLElement>('.szl-partner-card');
    if (!row || !card) return;

    const gap = Number.parseFloat(window.getComputedStyle(row).columnGap) || 0;
    row.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: 'smooth' });
  };

  return (
    <section className="szl-local-partners" aria-labelledby="local-partners-title">
      <div className="szl-local-partners-inner">
        <header className="szl-local-partners-heading" data-szl-reveal>
          <h2 id="local-partners-title">Meet your<br className="szl-partner-mobile-break" /> local partner<br />at <span>SANZIQ.</span></h2>
        </header>

        <div className="szl-partner-carousel" aria-label="SANZIQ local partners">
          <div ref={partnerRowRef} className="szl-local-partners-grid">
            {partners.map((partner) => (
              <article
                className="szl-partner-card"
                key={partner.name}
              >
                <div className="szl-partner-portrait">
                  <img
                    src={partner.image}
                    width={partner.width}
                    height={partner.height}
                    alt={`${partner.name}, SANZIQ partner for ${partner.country}`}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="szl-partner-detail">
                  <p>{partner.description}</p>
                  <div className="szl-partner-meta">
                    <div>
                      <h3>{partner.name}</h3>
                      <span>{partner.country}</span>
                    </div>
                    <strong>SANZIQ</strong>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="szl-partner-controls" aria-label="Local partner controls">
            <button type="button" aria-label="Previous local partner" onClick={() => movePartners(-1)}>
              <ArrowLeft size={21} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Next local partner" onClick={() => movePartners(1)}>
              <ArrowRight size={21} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

    </section>
  );
}
