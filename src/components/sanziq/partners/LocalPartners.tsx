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
  return (
    <section className="szl-local-partners" aria-labelledby="local-partners-title">
      <header className="szl-local-partners-heading" data-szl-reveal>
        <p className="szl-eyebrow">A GLOBAL CREATOR NETWORK</p>
        <h2 id="local-partners-title">Meet your local partner<br />at <span>SANZIQ.</span></h2>
        <p>Local market insight, creator-first strategy, and a partner who understands your audience.</p>
      </header>
      <div className="szl-local-partners-grid">
        {partners.map((partner) => (
          <article className="szl-partner-card" key={partner.name} tabIndex={0}>
            <img src={partner.image} alt={`${partner.name}, SANZIQ partner for ${partner.country}`} loading="lazy" />
            <div className="szl-partner-detail">
              <p>{partner.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
