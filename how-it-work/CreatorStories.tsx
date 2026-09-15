"use client";

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Ghost, Instagram, Music2 } from "lucide-react";
import { Icon } from "./Icon";
import { useSectionMotion } from "./useSectionMotion";
import ui from "./Sanziq.module.css";
import styles from "./CreatorStories.module.css";

export interface CreatorStory {
  id: string;
  name: string;
  niche: string;
  image: string;
  /** Leave empty for decorative or illustrative portraits. */
  imageAlt?: string;
  quote: string;
  badges: readonly { label: string; tone: "sage" | "rose" | "gold" }[];
  /** Verified creator account destinations. Leave empty until they are approved. */
  socials?: Partial<Record<"instagram" | "tiktok" | "snapchat", string>>;
  isExample?: boolean;
}

export interface CreatorStoriesProps {
  id?: string;
  className?: string;
  heading?: string;
  stories?: readonly CreatorStory[];
}

// Illustrative scenarios, not claims about existing customers or earnings.
export const exampleStories: readonly CreatorStory[] = [
  {
    id: "content-example", name: "The content creator", niche: "Lifestyle, content & creativity",
    image: "/images/creator-portrait.webp", isExample: true,
    quote: "Your most-requested content could become your next product. Imagine your planning process, favorite prompts, and creative routines in one beautifully branded toolkit.",
    badges: [
      { label: "A creator toolkit", tone: "sage" },
      { label: "Made in your voice", tone: "rose" },
      { label: "Yours to approve", tone: "gold" },
    ],
  },
  {
    id: "wellness-example", name: "The wellness creator", niche: "Wellness, routines & intentional living",
    image: "/images/story-portrait.webp", isExample: true,
    quote: "Those small routines your audience keeps asking about? They could become a practical guide, a thoughtful journal, or a collection of tools that helps people get started.",
    badges: [
      { label: "A practical guide", tone: "sage" },
      { label: "Built for your audience", tone: "rose" },
      { label: "Your next chapter", tone: "gold" },
    ],
  },
];

const socialPlatforms = [
  { id: "instagram", label: "Instagram", Icon: Instagram },
  { id: "tiktok", label: "TikTok", Icon: Music2 },
  { id: "snapchat", label: "Snapchat", Icon: Ghost },
] as const;

export function CreatorStories({
  id = "creator-stories", className = "", heading = "Real creators. Real possibilities.",
  stories = exampleStories,
}: CreatorStoriesProps) {
  const ref = useSectionMotion(stories.length);
  const titleId = useId();
  const stageId = useId();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const start = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const count = stories.length;
  const active = count ? index % count : 0;
  const hasExamples = stories.some((story) => story.isExample);

  const goTo = (next: number, movement: number) => {
    if (count < 2) return;
    setDirection(movement);
    setIndex((next + count) % count);
  };

  const handleKey = (event: KeyboardEvent<HTMLElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || count < 2) return;
    if (event.key === "ArrowRight") { event.preventDefault(); goTo(active + 1, 1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); goTo(active - 1, -1); }
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    // Mouse users can still select the text; touch/pen users can swipe.
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    start.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const point = start.current;
    start.current = null;
    if (!point || point.pointerId !== event.pointerId) return;
    const dx = event.clientX - point.x;
    const dy = event.clientY - point.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      goTo(active + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  if (count === 0) return null;
  const previous = stories[(active - 1 + count) % count];
  const next = stories[(active + 1) % count];

  return (
    <section ref={ref} id={id} className={`${ui.section} ${styles.section} ${className}`}
      aria-labelledby={titleId} aria-roledescription="carousel" onKeyDown={handleKey}>
      <div className={ui.container}>
        <header className={styles.header} data-sq-reveal>
          <p className={ui.eyebrow}>Creator stories</p>
          <h2 className={ui.heading} id={titleId}>{heading}</h2>
          <p className={ui.subtitle}>
            {hasExamples ? "Illustrative creator stories, not customer testimonials." : "Different voices. Different expertise. A product that's entirely their own."}
          </p>
        </header>

        {count > 1 && (
          <div className={styles.controls}>
            <span className={styles.counter}><b>{String(active + 1).padStart(2, "0")}</b><span />{String(count).padStart(2, "0")}</span>
            <button type="button" className={styles.arrow} aria-label="Previous creator story" aria-controls={stageId} onClick={() => goTo(active - 1, -1)}>
              <Icon name="arrow" className={styles.arrowLeft} />
            </button>
            <button type="button" className={styles.arrow} aria-label="Next creator story" aria-controls={stageId} onClick={() => goTo(active + 1, 1)}>
              <Icon name="arrow" />
            </button>
          </div>
        )}

        <div className={styles.carousel} data-sq-reveal>
          {count > 1 && <>
            <div className={`${styles.ghost} ${styles.ghostLeft}`} aria-hidden="true"><img src={previous.image} alt="" width="220" height="240" loading="lazy" /></div>
            <div className={`${styles.ghost} ${styles.ghostRight}`} aria-hidden="true"><img src={next.image} alt="" width="220" height="240" loading="lazy" /></div>
          </>}
          <div id={stageId} className={styles.stage} style={{ "--enter-from": `${direction * 26}px` } as CSSProperties}
            onPointerDown={onPointerDown} onPointerUp={onPointerUp}
            onPointerCancel={() => { start.current = null; }}
            onLostPointerCapture={() => { start.current = null; }}>
            {stories.map((story, slideIndex) => (
              <article className={`${styles.card} ${slideIndex === active ? styles.active : ""}`}
                key={story.id} role="group" aria-roledescription="slide"
                aria-label={`${story.name}, ${slideIndex + 1} of ${count}`} aria-hidden={slideIndex !== active}>
                <div className={styles.portraitFrame}>
                  <img src={story.image} alt={story.imageAlt ?? ""} width="320" height="410" loading="lazy" decoding="async" draggable="false" />
                  <span className={styles.portraitCaption}><Icon name="sparkles" width="12" height="12" />Made of possibility.</span>
                </div>
                <div className={styles.storyBody}>
                  <div className={styles.quoteTop}>
                    <Icon name="quote" width="24" height="24" />
                    {story.isExample && <span className={styles.exampleLabel}>EXAMPLE SCENARIO</span>}
                  </div>
                  {story.isExample ? <p className={styles.quote}>{story.quote}</p> : <blockquote className={styles.quote}>{story.quote}</blockquote>}
                  <div className={styles.person}><h3>{story.name}</h3><p>{story.niche}</p></div>
                  <div className={styles.socials} aria-label={`${story.name}'s social accounts`}>
                    {socialPlatforms.map(({ id: platform, label, Icon: SocialIcon }) => {
                      const href = story.socials?.[platform];
                      return href ? (
                        <a key={platform} className={styles.socialLink} href={href} target="_blank" rel="noreferrer" aria-label={`Visit ${story.name} on ${label}`}>
                          <SocialIcon aria-hidden="true" />
                        </a>
                      ) : (
                        <span key={platform} className={`${styles.socialLink} ${styles.socialPending}`} title={`${label} account link coming soon`} aria-label={`${label} account link coming soon`}>
                          <SocialIcon aria-hidden="true" />
                        </span>
                      );
                    })}
                  </div>
                </div>
                <div className={styles.badges}>
                  {story.badges.map((badge, badgeIndex) => (
                    <span key={badge.label} className={`${styles.badge} ${styles[badge.tone]}`}>
                      <Icon name={badgeIndex === 0 ? "box" : badgeIndex === 1 ? "heart" : "sparkles"} width="14" height="14" />{badge.label}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
          <svg className={styles.starDoodle} width="51" height="62" viewBox="0 0 51 62" fill="none" aria-hidden="true">
            <path d="m18 3 4 17 18-8-13 16 19 6-21 3 3 19-12-16L4 52l7-22L2 21l16 2V3Z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {count > 1 && (
          <div className={styles.dots} role="group" aria-label="Choose a creator story">
            {stories.map((story, dot) => <button type="button" key={story.id}
              className={`${styles.dot} ${dot === active ? styles.dotActive : ""}`}
              aria-label={`Show ${story.name}`} aria-current={dot === active ? "true" : undefined}
              aria-controls={stageId} onClick={() => goTo(dot, dot > active ? 1 : -1)}><span /></button>)}
          </div>
        )}
        <p className={ui.srOnly} role="status" aria-live="polite" aria-atomic="true">{stories[active].name}. {active + 1} of {count}.</p>
      </div>
    </section>
  );
}
