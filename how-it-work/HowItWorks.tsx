"use client";

import { useEffect, useRef, useState } from "react";
import ui from "./Section.module.css";
import styles from "./HowItWorks.module.css";

export type StepNumber = 1 | 2 | 3 | 4;
export interface HowItWorksProps {
  id?: string;
  className?: string;
  onStepAction?: (step: StepNumber) => void;
}

const steps = [
  { number: 1, image: "/images/step-1.jpg", title: "You send one video", description: "A podcast, a tutorial, a stream or a vlog. Share the link and we take it from there." },
  { number: 2, image: "/images/step-2.jpg", title: "We find the moments", description: "Our editors mark the stories, jokes and tips that work without the full episode." },
  { number: 3, image: "/images/step-3.jpg", title: "We cut and caption", description: "Trimlark handles the framing, pacing, captions and covers for each platform." },
  { number: 4, image: "/images/step-4.jpg", title: "You approve and post", description: "Nothing goes live without your approval. Post the clips yourself or let us schedule them." },
] as const;

export function HowItWorks({ id = "how-it-works", className = "", onStepAction }: HowItWorksProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStep, setActiveStep] = useState<StepNumber>(1);
  const [hoveredStep, setHoveredStep] = useState<StepNumber | null>(null);

  useEffect(() => {
    if (hoveredStep !== null) return;

    const cycle = window.setInterval(() => {
      setActiveStep((step) => (step === 4 ? 1 : (step + 1) as StepNumber));
    }, 2600);

    return () => window.clearInterval(cycle);
  }, [hoveredStep]);

  return (
    <section
      ref={sectionRef}
      id={id}
      aria-label="How it works"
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
        <svg className={styles.stepLines} data-hiw-step-lines aria-hidden="true" viewBox="0 0 1000 1000" preserveAspectRatio="none">
          <path d="M 214 107 C 365 75, 635 310, 786 237" />
          <path d="M 786 275 C 640 365, 360 535, 174 589" />
          <path d="M 174 627 C 365 540, 710 790, 976 730" />
        </svg>

        <ol className={styles.steps} data-hiw-steps aria-label="The four Trimlark steps">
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
                    <span className={`${styles.miniCard} ${styles.miniLogoCard}`}><img src="/images/instagram.svg" alt="" /></span>
                  </div>
                  <div className={`${styles.miniCards} ${styles.miniCardsReverse}`} aria-hidden="true">
                    <span className={`${styles.miniCard} ${styles.miniLogoCard}`}><img src="/images/tiktok.svg" alt="" /></span>
                  </div>
                </>
              )}
              {step.number === 3 && (
                <>
                  <div className={styles.miniCards} aria-hidden="true">
                    <span className={`${styles.miniCard} ${styles.miniLogoCard}`}><img src="/images/youtube.svg" alt="" /></span>
                  </div>
                  <div className={`${styles.miniCards} ${styles.miniCardsReverse}`} aria-hidden="true">
                    <span className={`${styles.miniCard} ${styles.miniLogoCard}`}><img src="/images/snap.svg" alt="" /></span>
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
