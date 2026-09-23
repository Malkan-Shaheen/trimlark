'use client';

import './LandingSections.css';
import { DEFAULT_ASSETS, EXAMPLE_PLANS, EXAMPLE_STORIES } from './content';
// import { BenefitsStrip } from './benefits/BenefitsStrip';
import { HowItWorks } from '../../../how-it-work/HowItWorks';
import { IncomeInterlude } from './income/IncomeInterlude';
import { TrustFilm } from './trust/TrustFilm';
import { WhoWeHelp } from './who-we-help/WhoWeHelp';
import { LocalPartners } from './partners/LocalPartners';
import { FinalCta } from './final-cta/FinalCta';
// import { CreatorSignal } from './signal/CreatorSignal';
// import { ProductStrategist } from './strategist/ProductStrategist';
// import { PricingSection } from './pricing/PricingSection';
// import { CreatorStories } from '../../../how-it-work/CreatorStories';
// import type { CreatorStory as MotionCreatorStory } from '../../../how-it-work/CreatorStories';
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
  onOpenLogin,
  showFooter = true,
}: LandingSectionsProps = {}) {
  const landingRef = useLandingMotion();
  const artwork = { ...DEFAULT_ASSETS, ...assets };
  const action: AnalysisActionOptions = { analyzerId, inputId, onStartAnalysis };
  /*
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
  */

  return (
    <div ref={landingRef} className="szl-page" id="sanziq-landing-sections">
      {/* <BenefitsStrip /> */}
      <HowItWorks creatorImage={artwork.creator} stepOneImage="/images/turn1.png" stepTwoImage="/images/turn2.png" />
      <IncomeInterlude action={action} />
      <TrustFilm />
      <WhoWeHelp />
      <LocalPartners />
      <FinalCta action={action} />
      {/* <CreatorSignal /> */}
      {/* <PricingSection plans={plans} action={action} onChoosePlan={onChoosePlan} /> */}
      {/* <ProductStrategist action={action} /> */}
      {/* <CreatorStories stories={creatorStories} /> */}
      {showFooter && <LandingFooter onOpenLogin={onOpenLogin} />}
    </div>
  );
}
