'use client';

import './LandingSections.css';
import { HowItWorks } from '../../../how-it-work/HowItWorks';
import { IncomeInterlude } from './income/IncomeInterlude';
import { TrustFilm } from './trust/TrustFilm';
import { WhoWeHelp } from './who-we-help/WhoWeHelp';
import { Deliverables } from './deliverables/Deliverables';
import { FinalCta } from './final-cta/FinalCta';
import { LandingFooter } from './footer/LandingFooter';
import type { AnalysisActionOptions, LandingSectionsProps } from './types';
import { useLandingMotion } from './shared/useLandingMotion';

export function LandingSections({
  analyzerId = 'hero-analyzer-box',
  inputId = 'creator-username-input',
  onStartAnalysis,
  onOpenLogin,
  showFooter = true,
}: LandingSectionsProps = {}) {
  const landingRef = useLandingMotion();
  const action: AnalysisActionOptions = { analyzerId, inputId, onStartAnalysis };

  return (
    <div ref={landingRef} className="szl-page" id="trimlark-landing-sections">
      <HowItWorks />
      <IncomeInterlude action={action} />
      <TrustFilm />
      <WhoWeHelp />
      <Deliverables />
      <FinalCta action={action} />
      {showFooter && <LandingFooter onOpenLogin={onOpenLogin} />}
    </div>
  );
}
