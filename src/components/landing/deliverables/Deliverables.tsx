import { useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import './Deliverables.css';

const deliverables = [
  {
    name: 'Clips', detail: 'Vertical, 15 to 60 seconds', image: '/images/deliver-clips.jpg',
    description: 'Each clip opens on the strongest line and ends before attention drops. Framed for vertical, so faces and hands stay in shot.',
  },
  {
    name: 'Captions', detail: 'Burned in or as a file', image: '/images/deliver-captions.jpg',
    description: 'Every word checked by an editor, timed to your speech and styled in your colours. Easy to follow with the sound off.',
  },
  {
    name: 'Covers', detail: 'One for every clip', image: '/images/deliver-covers.jpg',
    description: 'A clean still and a short title for each clip, so your profile grid looks planned and people can find what they came for.',
  },
  {
    name: 'Schedule', detail: 'Four weeks at a time', image: '/images/deliver-schedule.jpg',
    description: 'A simple calendar showing what goes out, where and when. Move anything you like before it is posted.',
  },
] as const;

export function Deliverables() {
  const partnerRowRef = useRef<HTMLDivElement>(null);

  const movePartners = (direction: -1 | 1) => {
    const row = partnerRowRef.current;
    const card = row?.querySelector<HTMLElement>('.szl-partner-card');
    if (!row || !card) return;

    const gap = Number.parseFloat(window.getComputedStyle(row).columnGap) || 0;
    row.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: 'smooth' });
  };

  return (
    <section className="szl-local-partners" aria-labelledby="deliverables-title">
      <div className="szl-local-partners-inner">
        <header className="szl-local-partners-heading" data-szl-reveal>
          <h2 id="deliverables-title">What you get<br className="szl-partner-mobile-break" /> with every<br />video <span>you send.</span></h2>
        </header>

        <div className="szl-partner-carousel" aria-label="What every video includes">
          <div ref={partnerRowRef} className="szl-local-partners-grid">
            {deliverables.map((item) => (
              <article
                className="szl-partner-card"
                key={item.name}
              >
                <div className="szl-partner-portrait">
                  <img
                    src={item.image}
                    width={1024}
                    height={1536}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="szl-partner-detail">
                  <p>{item.description}</p>
                  <div className="szl-partner-meta">
                    <div>
                      <h3>{item.name}</h3>
                      <span>{item.detail}</span>
                    </div>
                    <strong>Trimlark</strong>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="szl-partner-controls" aria-label="Deliverable controls">
            <button type="button" aria-label="Previous deliverable" onClick={() => movePartners(-1)}>
              <ArrowLeft size={21} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Next deliverable" onClick={() => movePartners(1)}>
              <ArrowRight size={21} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

    </section>
  );
}
