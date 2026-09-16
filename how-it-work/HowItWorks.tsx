"use client";

import { useId, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ui from "./Sanziq.module.css";
import styles from "./HowItWorks.module.css";

gsap.registerPlugin(ScrollTrigger);

export type StepNumber = 1 | 2 | 3 | 4;
export interface HowItWorksProps {
  id?: string;
  className?: string;
  creatorImage?: string;
  stepOneImage?: string;
  stepTwoImage?: string;
  onStepAction?: (step: StepNumber) => void;
}

const steps = [
  { number: 1, title: "We study your audience", description: "We analyse your content, expertise, audience and existing market opportunities." },
  { number: 2, title: "You receive tailored concepts", description: "We present digital product ideas designed specifically for your followers." },
  { number: 3, title: "We build everything", description: "SANZIQ handles the content, design, storefront and launch materials." },
  { number: 4, title: "You approve and launch", description: "Nothing goes live without your approval. We publish and you start earning directly." },
] as const;

export function HowItWorks({ id = "how-it-works", className = "", onStepAction }: HowItWorksProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const context = gsap.context(() => {
      const entrance = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 85%",
          end: "top top",
          scrub: 1,
        },
      });

      entrance
        .fromTo("[data-hiw-intro]", { autoAlpha: 0, x: -110 }, { autoAlpha: 1, x: 0, duration: 1, ease: "none" })
        .fromTo("[data-hiw-phone]", { yPercent: 95, rotate: -4 }, { yPercent: 0, rotate: 0, duration: 1, ease: "none" }, "<");

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=2200",
          scrub: 1,
          pin: true,
          anticipatePin: 1,
        },
      });

      timeline
        .to({}, { duration: 0.24 })
        .to("[data-hiw-logo]", { autoAlpha: 0, scale: 0.94, duration: 0.34, ease: "none" })
        .to("[data-hiw-screen]", { backgroundColor: "#29404e", duration: 0.72, ease: "none" }, "<")
        .to(section, { "--hiw-background": "#fbf7f1", duration: 0.72, ease: "none" }, "<")
        .to("[data-hiw-phone]", { x: 10, rotate: 1.5, duration: 0.46, ease: "none" }, "<")
        .fromTo("[data-hiw-message]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.56, ease: "none" }, "<0.22")
        .to("[data-hiw-intro]", { autoAlpha: 0, y: -26, duration: 0.5, ease: "none" }, "<0.08")
        .fromTo("[data-hiw-step]", { autoAlpha: 0, y: 28, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, stagger: 0.12, duration: 0.6, ease: "none" }, "<")
        .to({}, { duration: 0.45 });
    }, section);

    return () => context.revert();
  }, []);

  return (
    <section ref={sectionRef} id={id} aria-labelledby={titleId} className={`${ui.section} ${styles.section} ${className}`}>
      <div className={styles.canvas}>
        <header className={styles.intro} data-hiw-intro>
          <p className={ui.eyebrow}>How it works</p>
          <h2 id={titleId} className={ui.heading}>Your audience already knows<br />what they want.</h2>
          <p>SANZIQ turns the signals in your content into a digital product made for the people already following you.</p>
        </header>

        <div className={styles.phone} data-hiw-phone aria-hidden="true">
          <div className={styles.phoneScreen} data-hiw-screen>
            <div className={styles.phoneLogo} data-hiw-logo>
              <strong>SANZIQ</strong>
              <span>Your next product starts here.</span>
            </div>
            <p className={styles.phoneMessage} data-hiw-message>Your expertise.<br /><em>Turned into products.</em></p>
          </div>
          <img src="/images/hand.png" alt="" />
        </div>

        <ol className={styles.steps} aria-label="The four SANZIQ steps">
          {steps.map((step) => (
            <li className={`${styles.step} ${styles[`step${step.number}`]}`} data-hiw-step key={step.number}>
              <span>0{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
              {onStepAction && <button type="button" onClick={() => onStepAction(step.number)}>Explore step</button>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
