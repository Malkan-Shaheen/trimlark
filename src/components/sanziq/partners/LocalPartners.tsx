import { useCallback, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import './LocalPartners.css';

const partners = [
  {
    name: 'Ethan', country: 'United States', code: 'US', image: '/images/review2.png',
    description: 'Ethan focuses on digital product strategy and creator-led growth in the US market. He combines creative thinking with market insights to develop products audiences genuinely want to buy.',
  },
  {
    name: 'Amelia', country: 'United Kingdom', code: 'UK', image: '/images/review1.png',
    description: 'Amelia specializes in creator branding, audience insights and product positioning. She helps ensure every product feels relevant, valuable and perfectly aligned with both the creator and their community.',
  },
  {
    name: 'Hanna', country: 'Sweden', code: 'SE', image: '/images/review4.png',
    description: 'Founder of SANZIQ and creator strategist with first-hand experience building an audience of over 1.4 million followers. Hanna helps creators transform their knowledge and ideas into digital products that feel authentic to their brand.',
  },
  {
    name: 'Zayn', country: 'United Arab Emirates', code: 'UAE', image: '/images/review3.png',
    description: 'Zayn brings valuable knowledge of the UAE market and its fast-growing creator economy. He helps creators develop culturally relevant products with strong potential across the Middle East and beyond.',
  },
] as const;

export function LocalPartners() {
  const [currentIndex, setCurrentIndex] = useState(1);

  const showPrevious = useCallback(() => {
    setCurrentIndex((index) => (index - 1 + partners.length) % partners.length);
  }, []);

  const showNext = useCallback(() => {
    setCurrentIndex((index) => (index + 1) % partners.length);
  }, []);

  const visiblePartners = useMemo(() => {
    const previousIndex = (currentIndex - 1 + partners.length) % partners.length;
    const nextIndex = (currentIndex + 1) % partners.length;
    return [
      { partner: partners[previousIndex], position: 'previous' },
      { partner: partners[currentIndex], position: 'current' },
      { partner: partners[nextIndex], position: 'next' },
    ] as const;
  }, [currentIndex]);

  return (
    <section className="szl-local-partners" aria-labelledby="local-partners-title">
      <div className="szl-local-partners-inner">
        <header className="szl-local-partners-heading" data-szl-reveal>
          <h2 id="local-partners-title">Meet your local partner<br />at <span>SANZIQ.</span></h2>
        </header>

        <div className="szl-partner-carousel" role="region" aria-roledescription="carousel" aria-label="SANZIQ local partners">
          <div className="szl-local-partners-grid" aria-live="polite">
            {visiblePartners.map(({ partner, position }) => (
              <article
                className={`szl-partner-card szl-partner-card--${position}`}
                key={`${position}-${partner.name}`}
                aria-current={position === 'current' ? 'true' : undefined}
              >
                <div className="szl-partner-portrait">
                  <img src={partner.image} alt={`${partner.name}, SANZIQ partner for ${partner.country}`} loading={position === 'current' ? 'eager' : 'lazy'} />
                  <span className="szl-partner-code" aria-hidden="true">{partner.code}</span>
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
        </div>

        <div className="szl-partner-mobile-footer">
          <div className="szl-partner-dots" aria-hidden="true">
            {partners.map((partner, index) => <span className={index === currentIndex ? 'is-active' : ''} key={partner.name} />)}
          </div>
          <div className="szl-partner-controls" aria-label="Choose a local partner">
            <button type="button" onClick={showPrevious} aria-label="Previous partner"><ArrowLeft size={19} /></button>
            <button type="button" onClick={showNext} aria-label="Next partner"><ArrowRight size={19} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
