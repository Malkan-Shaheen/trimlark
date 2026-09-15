'use client';

import { useId, useState } from 'react';
import { ArrowLeft, ArrowRight, Quote, Star } from 'lucide-react';
import { SectionHeading } from '../shared/SectionHeading';
import type { CreatorStory } from '../types';
import './CreatorStories.css';

export function CreatorStories({ stories, fallbackAvatar }: { stories: readonly CreatorStory[]; fallbackAvatar: string }) {
  const [index, setIndex] = useState(0);
  const cardId = useId();
  if (stories.length === 0) return null;

  const activeIndex = Math.min(index, stories.length - 1);
  const story = stories[activeIndex];
  const hasExamples = stories.some((item) => item.isExample);
  const photoSrc = story.imageSrc ?? (story.isExample ? fallbackAvatar : undefined);
  const move = (direction: number) => setIndex((current) => (Math.min(current, stories.length - 1) + direction + stories.length) % stories.length);

  return (
    <section id="creator-stories" className="szl-stories szl-container" aria-labelledby="szl-stories-heading">
      <SectionHeading id="szl-stories-heading" eyebrow="Creator stories">
        {hasExamples ? 'Your expertise. Your next chapter.' : 'Real creators. Real results.'}
      </SectionHeading>
      {hasExamples && <p className="szl-example-note">Illustrative creator use cases, not customer testimonials.</p>}
      <div className="szl-carousel" role="region" aria-roledescription="carousel" aria-label="Creator stories">
        {stories.length > 1 && <button className="szl-story-arrow szl-story-arrow--prev" type="button" onClick={() => move(-1)} aria-label="Previous creator story" aria-controls={cardId}><ArrowLeft size={20} aria-hidden="true" /></button>}
        <div className="szl-story-card" id={cardId} aria-live="polite" aria-atomic="true">
          <div className="szl-story-portrait">{photoSrc ? <img className="szl-story-photo" src={photoSrc} alt={story.imageAlt ?? (story.isExample ? 'Illustrative creator portrait' : story.name)} loading="lazy" width="282" height="306" /> : <div className="szl-story-initials" aria-hidden="true">{story.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('')}</div>}</div>
          <div className="szl-story-body">
            <Quote className="szl-quote-mark" size={26} strokeWidth={1.3} aria-hidden="true" />
            {story.isExample ? <p className="szl-story-quote">{story.quote}</p> : <blockquote className="szl-story-quote">{story.quote}</blockquote>}
            <div className="szl-story-person">
              <div><strong>{story.name}</strong><span>{story.role}</span></div>
              {!story.isExample && story.rating && <span className="szl-story-rating" role="img" aria-label={`${story.rating} out of 5 stars`}>{Array.from({ length: story.rating }, (_, star) => <Star size={14} key={star} fill="currentColor" aria-hidden="true" />)}</span>}
              {story.isExample && <span className="szl-story-example">Example</span>}
            </div>
          </div>
        </div>
        {stories.length > 1 && <button className="szl-story-arrow szl-story-arrow--next" type="button" onClick={() => move(1)} aria-label="Next creator story" aria-controls={cardId}><ArrowRight size={20} aria-hidden="true" /></button>}
      </div>
      {stories.length > 1 && <div className="szl-story-dots" aria-label="Choose a creator story">{stories.map((item, dotIndex) => <button type="button" className="szl-story-dot" key={item.id} onClick={() => setIndex(dotIndex)} aria-label={`Show story ${dotIndex + 1}: ${item.name}`} aria-current={activeIndex === dotIndex ? 'true' : undefined} aria-controls={cardId}><span /></button>)}</div>}
    </section>
  );
}
