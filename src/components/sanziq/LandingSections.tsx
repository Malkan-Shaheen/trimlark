'use client';

import './LandingSections.css';
import { DEFAULT_ASSETS, DEFAULT_FOOTER_GROUPS, EXAMPLE_PLANS, EXAMPLE_STORIES } from './content';
// import { BenefitsStrip } from './benefits/BenefitsStrip';
import { HowItWorks } from '../../../how-it-work/HowItWorks';
import { CreatorSignal } from './signal/CreatorSignal';
import { ProductStrategist } from './strategist/ProductStrategist';
import { PricingSection } from './pricing/PricingSection';
import { CreatorStories } from '../../../how-it-work/CreatorStories';
import type { CreatorStory as MotionCreatorStory } from '../../../how-it-work/CreatorStories';
import { LandingFooter } from './footer/LandingFooter';
import type { AnalysisActionOptions, LandingSectionsProps } from './types';
import { useLandingMotion } from './shared/useLandingMotion';

/** Render once, immediately AFTER your existing Hero. Does not replace the hero. */
export function LandingSections({
  assets,
  plans = EXAMPLE_PLANS,
  stories = EXAMPLE_STORIES,
  analyzerId = 'hero-analyzer-box',
  inputId = 'creator-username-input',
  onStartAnalysis,
  onChoosePlan,
  onSubscribe,
  footerGroups = DEFAULT_FOOTER_GROUPS,
  socialLinks = [],
  showFooter = true,
  copyrightYear = 2026,
}: LandingSectionsProps = {}) {
  const landingRef = useLandingMotion();
  const artwork = { ...DEFAULT_ASSETS, ...assets };
  const action: AnalysisActionOptions = { analyzerId, inputId, onStartAnalysis };
  const creatorStories: readonly MotionCreatorStory[] = stories.map((story) => ({
    id: story.id,
    name: story.name,
    niche: story.role,
    image: story.imageSrc ?? artwork.avatar,
    imageAlt: story.imageAlt,
    quote: story.quote,
    isExample: story.isExample,
    socials: story.socials,
    badges: [
      { label: 'Made in your voice', tone: 'sage' },
      { label: 'Built for your audience', tone: 'rose' },
      { label: 'Yours to approve', tone: 'gold' },
    ],
  }));

  return (
    <div ref={landingRef} className="szl-page" id="sanziq-landing-sections">
      {/* <BenefitsStrip /> */}
      <HowItWorks creatorImage={artwork.creator} stepOneImage="/images/step1a.jpg" stepTwoImage="/images/step2.jpg" />
      <CreatorSignal />
      <PricingSection plans={plans} action={action} onChoosePlan={onChoosePlan} />
      <ProductStrategist action={action} />
      <CreatorStories stories={creatorStories} />
      {showFooter && <LandingFooter groups={footerGroups} socialLinks={socialLinks} onSubscribe={onSubscribe} copyrightYear={copyrightYear} />}
    </div>
  );
}
