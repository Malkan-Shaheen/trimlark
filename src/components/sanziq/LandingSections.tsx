'use client';

import './LandingSections.css';
import { DEFAULT_ASSETS, DEFAULT_FOOTER_GROUPS, EXAMPLE_PLANS, EXAMPLE_STORIES } from './content';
import { BenefitsStrip } from './benefits/BenefitsStrip';
import { HowItWorks } from './how-it-works/HowItWorks';
import { ProductStrategist } from './strategist/ProductStrategist';
import { PricingSection } from './pricing/PricingSection';
import { CreatorStories } from './stories/CreatorStories';
import { LandingFooter } from './footer/LandingFooter';
import type { AnalysisActionOptions, LandingSectionsProps } from './types';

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
  const artwork = { ...DEFAULT_ASSETS, ...assets };
  const action: AnalysisActionOptions = { analyzerId, inputId, onStartAnalysis };

  return (
    <div className="szl-page" id="sanziq-landing-sections">
      <BenefitsStrip />
      <HowItWorks assets={artwork} />
      <ProductStrategist action={action} />
      <PricingSection plans={plans} action={action} onChoosePlan={onChoosePlan} />
      <CreatorStories stories={stories} fallbackAvatar={artwork.avatar} />
      {showFooter && <LandingFooter groups={footerGroups} socialLinks={socialLinks} onSubscribe={onSubscribe} copyrightYear={copyrightYear} />}
    </div>
  );
}
