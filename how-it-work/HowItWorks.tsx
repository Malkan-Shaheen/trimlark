"use client";

import { useId, type CSSProperties } from "react";
import { DoodleArrow, Icon } from "./Icon";
import { useSectionMotion } from "./useSectionMotion";
import ui from "./Sanziq.module.css";
import styles from "./HowItWorks.module.css";

export type StepNumber = 1 | 2 | 3 | 4;
export interface HowItWorksProps {
  id?: string;
  className?: string;
  creatorImage?: string;
  stepOneImage?: string;
  stepTwoImage?: string;
  /** Optional: connect these actions to your existing modal or navigation. */
  onStepAction?: (step: StepNumber) => void;
}

const steps = [
  {
    number: 1, title: "We study your world.",
    description: "We explore your expertise, content, and audience to discover the product your followers will genuinely want.",
    action: "See the insights",
    detail: "Your strongest topics, the questions your audience keeps asking, and the problems you can help them solve become the starting point for your product.",
  },
  {
    number: 2, title: "Get a product built for you.",
    description: "From the first outline to the finishing touches, we turn your knowledge into a digital product that sounds, looks, and feels like you.",
    action: "See a sample",
    detail: "A product could be a practical guide, a reusable template collection, or a creator toolkit. Its content and format are shaped around your expertise and audience.",
  },
  {
    number: 3, title: "You approve everything.",
    description: "Review the product, suggest changes, and make sure it feels 100% you. Nothing goes live without your approval.",
    action: "Your product, your call",
    detail: "You review the direction, content, design, and final product. Give feedback before launch so the finished product represents your voice and standards.",
  },
  {
    number: 4, title: "We handle the tech.",
    description: "Checkout, digital delivery, and the behind-the-scenes setup. We take care of the moving parts so you can keep doing what you do best.",
    action: "Focus on creating",
    detail: "SANZIQ handles the product's technical setup and delivery flow. The revenue dashboard shown here is an illustrative interface, not a promise of earnings.",
  },
] as const;

function Tick({ green = false }: { green?: boolean }) {
  return <span className={`${styles.tick} ${green ? styles.greenTick : ""}`}><Icon name="check" /></span>;
}

function Portrait({ src, className = "" }: { src: string; className?: string }) {
  return (
    <div className={`${styles.polaroid} ${className}`}>
      <img src={src} alt="" width="300" height="410" loading="lazy" decoding="async" />
      <span>YOUR VOICE. YOUR WORLD.</span>
    </div>
  );
}

function InsightsVisual({ image }: { image: string }) {
  return (
    <div className={`${styles.scene} ${styles.insightsScene}`} data-sq-scene aria-hidden="true">
      <div className={styles.halo} />
      <Portrait src={image} className={`${styles.heroPortrait} ${styles.floating}`} />
      <div className={`${styles.insightsCard} ${styles.paperCard} ${styles.floating}`}>
        <div className={styles.cardTitle}><Icon name="chart" /> Audience insights</div>
        <span className={styles.sampleLabel}>SAMPLE ANALYSIS</span>
        {[
          ["Content that resonates", "92%", "92%"],
          ["Top audience interests", "87%", "87%"],
          ["Product opportunities", "6 ideas", "68%"],
        ].map(([label, value, width]) => (
          <div className={styles.insight} key={label}>
            <div><span>{label}</span><strong>{value}</strong></div>
            <span className={styles.track}><i style={{ "--fill": width } as CSSProperties} /></span>
          </div>
        ))}
      </div>
      <span className={`${styles.sparkStamp} ${styles.floating}`}><Icon name="sparkles" width="34" height="34" /></span>
      <DoodleArrow className={styles.insightArrow} />
      <svg className={styles.pinkScribble} viewBox="0 0 70 58" fill="none">
        <path d="m8 43 45-32-24 35 29-22-15 24" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function ProductVisual({ image }: { image: string }) {
  return (
    <div className={`${styles.scene} ${styles.productScene}`} data-sq-scene aria-hidden="true">
      <div className={styles.halo} />
      <Portrait src={image} className={`${styles.smallPortrait} ${styles.floating}`} />
      <div className={`${styles.planBook} ${styles.floating}`}>
        <span className={styles.bookKicker}>A LITTLE STRUCTURE. A LOT OF YOU.</span>
        <h4>The<br />Creator<br /><em>Plan</em></h4>
        <div className={styles.bookOrbit}><Icon name="sparkles" width="28" height="28" /></div>
        <span className={styles.bookFooter}>MADE WITH SANZIQ</span>
      </div>
      <div className={`${styles.checklistCard} ${styles.paperCard} ${styles.floating}`}>
        <div className={styles.cardTitle}>The Creator Plan</div>
        {["Outline", "Content & design", "Pricing strategy", "Launch plan"].map((item) => (
          <div className={styles.checklistItem} key={item}><Tick /><span>{item}</span></div>
        ))}
      </div>
      <div className={`${styles.audienceBadge} ${styles.paperCard} ${styles.floating}`}>
        <span>Built for <strong>your</strong> audience</span>
        <div className={styles.audienceBottom}>
          <span className={styles.avatars}>
            <img src={image} alt="" loading="lazy" width="26" height="26" />
            <span>Y</span><span>A</span><span>+YOU</span>
          </span>
          <Icon name="heart" width="17" height="17" />
        </div>
      </div>
    </div>
  );
}

function ApprovalVisual() {
  return (
    <div className={`${styles.scene} ${styles.approvalScene}`} data-sq-scene aria-hidden="true">
      <div className={styles.halo} />
      <div className={`${styles.toolkitBook} ${styles.floating}`}>
        <span className={styles.bookKicker}>YOUR NEXT CHAPTER STARTS HERE</span>
        <h4>The Creator<br /><em>Toolkit</em></h4>
        <span className={styles.toolkitRule} />
        <span className={styles.bookFooter}>PLAN &nbsp; / &nbsp; CREATE &nbsp; / &nbsp; GROW</span>
      </div>
      <div className={`${styles.approvalCard} ${styles.paperCard} ${styles.floating}`}>
        <div className={styles.cardTitle}>Product preview <span className={styles.approvalDot} /></div>
        {["Content", "Design", "Pricing", "Everything looks great!"].map((item) => (
          <div className={styles.checklistItem} key={item}><Tick green /><span>{item}</span></div>
        ))}
      </div>
      <div className={`${styles.stickyNote} ${styles.floating}`}>
        <span className={styles.tape} />Approved!<br />Let&rsquo;s launch.
      </div>
      <span className={styles.approvalSpark}><Icon name="sparkles" width="44" height="44" /></span>
    </div>
  );
}

function RevenueVisual() {
  const bars = [18, 29, 42, 56, 73, 94];
  return (
    <div className={`${styles.scene} ${styles.revenueScene}`} data-sq-scene aria-hidden="true">
      <div className={styles.halo} />
      <div className={`${styles.revenueCard} ${styles.paperCard} ${styles.floating}`}>
        <div className={styles.revenueTop}><span>Total revenue</span><span>DEMO DATA</span></div>
        <div className={styles.revenueAmount}>$12,480<span><Icon name="chart" width="19" height="19" /></span></div>
        <div className={styles.chart}>
          {bars.map((height, index) => (
            <div className={styles.chartColumn} key={height}>
              <div className={styles.barSlot}><i style={{ height: `${height}%`, "--bar-delay": `${index * 85}ms` } as CSSProperties} /></div>
              <span>{["JAN", "FEB", "MAR", "APR", "MAY", "JUN"][index]}</span>
            </div>
          ))}
        </div>
        <span className={styles.chartCaption}>An illustrative look at your product dashboard</span>
      </div>
      <div className={`${styles.restBadge} ${styles.paperCard} ${styles.floating}`}>
        <span className={styles.smallSpark}><Icon name="sparkles" /></span>
        <span>You create.<br /><strong>We handle the rest.</strong></span>
      </div>
      <DoodleArrow className={styles.revenueArrow} />
    </div>
  );
}

export function HowItWorks({
  id = "how-it-works", className = "", creatorImage = "/images/creator-portrait.webp", stepOneImage, stepTwoImage, onStepAction,
}: HowItWorksProps) {
  const ref = useSectionMotion();
  const titleId = useId();
  const visuals = [
    <InsightsVisual image={stepOneImage ?? creatorImage} />,
    <ProductVisual image={stepTwoImage ?? creatorImage} />,
    <ApprovalVisual />,
    <RevenueVisual />,
  ];

  return (
    <section ref={ref} id={id} aria-labelledby={titleId} className={`${ui.section} ${styles.section} ${className}`}>
      <div className={ui.container}>
        <header className={styles.header} data-sq-reveal>
          <p className={ui.eyebrow}>How it works</p>
          <h2 id={titleId} className={ui.heading}>
            From idea to income,<br />without the <span className={styles.underlined}>overwhelm.
              <svg viewBox="0 0 330 18" preserveAspectRatio="none" aria-hidden="true"><path d="M4 11Q164-3 325 9M29 16Q179 7 304 14" /></svg>
            </span>
          </h2>
          <p className={ui.subtitle}>Your expertise. Our behind-the-scenes magic. Something your audience will love.</p>
          <div className={`${ui.handwritten} ${styles.leftNote}`} aria-hidden="true">Your expertise<br />matters.<DoodleArrow /></div>
          <div className={`${ui.handwritten} ${styles.rightNote}`} aria-hidden="true">Less guesswork.<br />More freedom.</div>
        </header>

        <ol className={styles.steps}>
          {steps.map((step, index) => (
            <li className={styles.step} key={step.number}>
              <div className={`${styles.copy} ${styles.stepCopyReveal}`} data-sq-reveal>
                <span className={styles.stepNumber} aria-hidden="true">0{step.number}<span /></span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
                {onStepAction ? (
                  <button className={styles.action} type="button" onClick={() => onStepAction(step.number)}>
                    {step.action}<Icon name="arrow" width="18" height="18" />
                  </button>
                ) : (
                  <details className={styles.details}>
                    <summary className={styles.action}>{step.action}<Icon name="arrow" width="18" height="18" /></summary>
                    <p>{step.detail}</p>
                  </details>
                )}
              </div>
              <div className={`${styles.visual} ${styles.stepVisualReveal}`} data-sq-reveal>{visuals[index]}</div>
            </li>
          ))}
        </ol>
        <div className={styles.endNote} data-sq-reveal><Icon name="sparkles" /><span>You bring the spark. We help it become something.</span></div>
      </div>
    </section>
  );
}
