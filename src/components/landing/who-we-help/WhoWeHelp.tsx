import { useRef, type FocusEvent, type MouseEvent, type WheelEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import './WhoWeHelp.css';

const creators = [
  { video: '/images/reel-beauty.mp4', poster: '/images/reel-beauty.jpg', label: 'Beauty creators', description: 'Full routines cut into single looks, with every product named on screen.' },
  { video: '/images/reel-craft.mp4', poster: '/images/reel-craft.jpg', label: 'Craft creators', description: 'Hours at the wheel or workbench cut down to the steps worth watching.' },
  { video: '/images/reel-dance.mp4', poster: '/images/reel-dance.jpg', label: 'Dance creators', description: 'Rehearsals and routines trimmed to the beat and framed for vertical.' },
  { video: '/images/reel-sport.mp4', poster: '/images/reel-sport.jpg', label: 'Sport creators', description: 'A full session cut to the best tries, the falls and the landing.' },
  { video: '/images/reel-music.mp4', poster: '/images/reel-music.jpg', label: 'Music creators', description: 'Practice, lessons and live sets split into single riffs and moments.' },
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
        <h2 id="who-we-help-title">Who We Edit For</h2>
        <p>If you film it long, we can cut it short.</p>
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
            <video className="szl-creator-reel-video" poster={creator.poster} muted loop playsInline preload="none">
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
