import { useRef, type FocusEvent, type MouseEvent, type WheelEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import './WhoWeHelp.css';

const creators = [
  { video: '/images/v3.mp4', label: 'Beauty creators', description: 'Turn your signature routines into products your community can use every day.' },
  { video: '/images/v5.mp4', label: 'Wellness creators', description: 'Package the systems and rituals your audience already comes to you for.' },
  { video: '/images/v4a.mp4', label: 'Style creators', description: 'Create an offer that turns your point of view into a lasting resource.' },
  { video: '/images/v2.mp4', label: 'Food creators', description: 'Give your followers a practical way to bring your best ideas into their kitchens.' },
  { video: '/images/v1.mp4', label: 'Education creators', description: 'Build guides, templates and tools that help your audience make real progress.' },
] as const;

const startVideo = (event: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>) => {
  const video = event.currentTarget.querySelector('video');
  void video?.play().catch(() => undefined);
};

const stopVideo = (event: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>) => {
  const video = event.currentTarget.querySelector('video');
  if (!video) return;
  video.pause();
  video.currentTime = 0;
};

export function WhoWeHelp() {
  const reelRowRef = useRef<HTMLDivElement>(null);

  const moveReels = (direction: -1 | 1) => {
    const row = reelRowRef.current;
    const card = row?.querySelector<HTMLElement>('.szl-creator-reel');
    if (!row || !card) return;

    const gap = Number.parseFloat(window.getComputedStyle(row).columnGap) || 0;
    row.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: 'smooth' });
  };

  const scrollReels = (event: WheelEvent<HTMLDivElement>) => {
    const row = reelRowRef.current;
    if (!row || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

    const maxScrollLeft = row.scrollWidth - row.clientWidth;
    const nextScrollLeft = Math.max(0, Math.min(maxScrollLeft, row.scrollLeft + event.deltaY));

    // Keep normal page scrolling available once the reel reaches either end.
    if (nextScrollLeft === row.scrollLeft) return;
    event.preventDefault();
    row.scrollTo({ left: nextScrollLeft, behavior: 'smooth' });
  };

  return (
    <section className="szl-who-we-help" aria-labelledby="who-we-help-title">
      <header className="szl-who-we-help-heading" data-szl-reveal>
        <p className="szl-eyebrow"></p>
        <h2 id="who-we-help-title">Who We Help</h2>
        <p>From your everyday content to the product your audience comes back for.</p>
      </header>
      <div ref={reelRowRef} className="szl-who-we-help-row" aria-label="Creator categories" onWheel={scrollReels}>
        {creators.map((creator) => (
          <article
            className="szl-creator-reel"
            key={creator.video}
            tabIndex={0}
            onMouseEnter={startVideo}
            onMouseLeave={stopVideo}
            onFocus={startVideo}
            onBlur={stopVideo}
          >
            <video className="szl-creator-reel-video" muted loop playsInline preload="none">
              <source src={creator.video} type="video/mp4" />
            </video>
            <div className="szl-creator-reel-label">{creator.label}</div>
            <div className="szl-creator-reel-detail">
              <h3>{creator.label}</h3>
              <p>{creator.description}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="szl-who-we-help-controls" aria-label="Creator category controls">
        <button type="button" aria-label="Previous creator category" onClick={() => moveReels(-1)}>
          <ArrowLeft size={21} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Next creator category" onClick={() => moveReels(1)}>
          <ArrowRight size={21} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
