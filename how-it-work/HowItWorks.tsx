"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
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
  { number: 1, image: "/images/img1.jpeg", title: "We study your audience", description: "We analyse your content, expertise, audience and existing market opportunities." },
  { number: 2, image: "/images/img5.jpg", title: "You receive tailored concepts", description: "We present digital product ideas designed specifically for your followers." },
  { number: 3, image: "/images/img3.jpeg", title: "We build everything", description: "SANZIQ handles the content, design, storefront and launch materials." },
  { number: 4, image: "/images/img4.jpeg", title: "You approve and launch", description: "Nothing goes live without your approval. We publish and you start earning directly." },
] as const;

export function HowItWorks({ id = "how-it-works", className = "", onStepAction }: HowItWorksProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleId = useId();
  const [activeStep, setActiveStep] = useState<StepNumber>(1);
  const [hoveredStep, setHoveredStep] = useState<StepNumber | null>(null);

  useEffect(() => {
    if (hoveredStep !== null) return;

    const cycle = window.setInterval(() => {
      setActiveStep((step) => (step === 4 ? 1 : (step + 1) as StepNumber));
    }, 2600);

    return () => window.clearInterval(cycle);
  }, [hoveredStep]);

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
          end: "+=1800",
          scrub: 1,
          pin: true,
          anticipatePin: 1,
        },
      });

      timeline
        .to({}, { duration: 0.24 })
        .to("[data-hiw-screen-one]", { autoAlpha: 0, scale: 1.03, duration: 0.5, ease: "none" })
        .fromTo("[data-hiw-screen-two]", { autoAlpha: 0, scale: 1.03 }, { autoAlpha: 1, scale: 1, duration: 0.58, ease: "none" }, "<0.1")
        .to(section, { "--hiw-background": "#ffffff", duration: 0.72, ease: "none" }, "<")
        .to("[data-hiw-phone]", { x: 10, rotate: 1.5, duration: 0.46, ease: "none" }, "<")
        .to("[data-hiw-intro]", { autoAlpha: 0, y: -26, duration: 0.55, ease: "none" }, "<");

      if (window.matchMedia("(max-width: 820px)").matches) {
        timeline
          .set("[data-hiw-intro]", { autoAlpha: 0 })
          .fromTo("[data-hiw-step]", { autoAlpha: 0, y: 28, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, stagger: 0.12, duration: 0.6, ease: "none" }, "<")
          .to({}, { duration: 0.45 });
      } else {
        timeline
          .set("[data-hiw-intro]", { autoAlpha: 0 })
          .fromTo("[data-hiw-step], [data-hiw-step-lines]", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.32, ease: "none" }, "<")
          .to("[data-hiw-steps], [data-hiw-step-lines]", { yPercent: -20, duration: 1.2, ease: "none" })
          .to({}, { duration: 0.05 });
      }
    }, section);

    return () => context.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id={id}
      aria-labelledby={titleId}
      className={`${ui.section} ${styles.section} ${className}`}
      onPointerMove={(event) => {
        const bounds = sectionRef.current?.getBoundingClientRect();
        if (!bounds) return;
        sectionRef.current?.style.setProperty("--hiw-pointer-x", ((event.clientX - bounds.left) / bounds.width - .5).toFixed(3));
        sectionRef.current?.style.setProperty("--hiw-pointer-y", ((event.clientY - bounds.top) / bounds.height - .5).toFixed(3));
      }}
      onPointerLeave={() => {
        sectionRef.current?.style.setProperty("--hiw-pointer-x", "0");
        sectionRef.current?.style.setProperty("--hiw-pointer-y", "0");
      }}
    >
      <div className={styles.canvas}>
        <header className={styles.intro} data-hiw-intro>
          <p className={ui.eyebrow}></p>
          <h2 id={titleId} className={ui.heading}>Your audience already knows<br />what they want.</h2>
          <p>SANZIQ turns the signals in your content into a digital product made for the people already following you.</p>
        </header>

        <div className={styles.phone} data-hiw-phone aria-hidden="true">
          <div className={styles.phoneScreen} data-hiw-screen>
            <img className={styles.phoneScreenImage} data-hiw-screen-one src="/images/hand-in1.png" alt="" />
            <img className={styles.phoneScreenImage} data-hiw-screen-two src="/images/hand-in2.png" alt="" />
          </div>
          <img src="/images/hand1.png" alt="" />
        </div>

        <svg className={styles.stepLines} data-hiw-step-lines aria-hidden="true" viewBox="0 0 1000 1500" preserveAspectRatio="none">
          <path d="M 145 265 C 235 198, 302 345, 395 288 S 548 388, 632 342 S 708 430, 765 465" />
          <path d="M 765 465 C 696 525, 648 489, 588 565 S 438 618, 374 686 S 265 709, 205 745" />
          <path d="M 205 745 C 302 806, 365 744, 455 815 S 612 844, 690 928 S 805 966, 870 1010" />
        </svg>

        <ol className={styles.steps} data-hiw-steps aria-label="The four SANZIQ steps">
          {steps.map((step) => (
            <li
              className={`${styles.step} ${styles[`step${step.number}`]} ${(hoveredStep ?? activeStep) === step.number ? styles.stepSpeechActive : ""}`}
              data-hiw-step
              key={step.number}
              onMouseEnter={() => setHoveredStep(step.number)}
              onMouseLeave={() => setHoveredStep(null)}
              onFocus={() => setHoveredStep(step.number)}
              onBlur={() => setHoveredStep(null)}
            >
              <div className={styles.stepSurface}>
                <img className={styles.stepImage} src={step.image} alt="" />
                <span className={styles.stepNumber}>0{step.number}</span>
                <div className={styles.stepContent}>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  {onStepAction && <button type="button" onClick={() => onStepAction(step.number)}>Explore step</button>}
                </div>
              </div>
              {step.number === 2 && (
                <>
                  <div className={styles.miniCards} aria-hidden="true">
                    <span className={`${styles.miniCard} ${styles.miniLogoCard}`}><img src="/images/asos.svg" alt="" /></span>
                  </div>
                  <div className={`${styles.miniCards} ${styles.miniCardsReverse}`} aria-hidden="true">
                    <span className={`${styles.miniCard} ${styles.miniLogoCard}`}><img src="/images/tiktok.svg" alt="" /></span>
                  </div>
                </>
              )}
              {step.number === 3 && (
                <>
                  <div className={styles.miniCards} aria-hidden="true">
                    <span className={`${styles.miniCard} ${styles.miniLogoCard}`}><img src="/images/adidas.svg" alt="" /></span>
                  </div>
                  <div className={`${styles.miniCards} ${styles.miniCardsReverse}`} aria-hidden="true">
                    <span className={`${styles.miniCard} ${styles.miniLogoCard}`}><img src="/images/dyson.svg" alt="" /></span>
                  </div>
                </>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
