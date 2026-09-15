'use client';

import { useId, useRef, useState } from 'react';
import { ArrowRight, Check, LoaderCircle, Sparkles, Star } from 'lucide-react';
import { AnalyzeAction } from '../shared/AnalyzeAction';
import type { AnalysisActionOptions, PricingPlan } from '../types';
import './PricingSection.css';

interface Props {
  plans: readonly PricingPlan[];
  action: AnalysisActionOptions;
  onChoosePlan?: (planId: string) => void | Promise<void>;
}

export function PricingSection({ plans, action, onChoosePlan }: Props) {
  const [pendingPlan, setPendingPlan] = useState<string | null>(null);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const errorId = useId();

  if (plans.length === 0) return null;
  const hasExamplePlans = plans.some((plan) => plan.isExample);

  const choosePlan = async (id: string) => {
    if (!onChoosePlan || lock.current) return;
    lock.current = true;
    setPendingPlan(id);
    setError('');
    try {
      await onChoosePlan(id);
    } catch {
      setError('We could not open this plan. Please try again.');
    } finally {
      lock.current = false;
      setPendingPlan(null);
    }
  };

  return (
    <section id="pricing" className="szl-pricing" aria-labelledby="szl-pricing-heading">
      <div className="szl-container">
        <header className="szl-pricing-intro" data-szl-reveal>
          <p className="szl-eyebrow"><Sparkles size={14} aria-hidden="true" /> A clear way to grow</p>
          <h2 id="szl-pricing-heading">Start where you are.<br /><em>Build what’s next.</em></h2>
          <p>Choose the level of support that fits your creator journey. Your voice and your product stay at the center.</p>
        </header>

        <div className={`szl-pricing-grid${plans.length === 1 ? ' szl-pricing-grid--single' : ''}`}>
          {plans.map((plan, index) => (
            <article className={`szl-price-card szl-price-card--${index + 1}${plan.featured ? ' szl-price-card--featured' : ''}`} data-szl-reveal key={plan.id}>
              {plan.featured && <div className="szl-plan-stamp"><Star size={13} fill="currentColor" aria-hidden="true" /> Most loved</div>}
              <div className="szl-plan-topline"><span>0{index + 1}</span><span>{plan.featured ? 'THE FULL BUILD' : 'START EXPLORING'}</span></div>
              <div className="szl-plan-header"><h3>{plan.name}</h3><p>{plan.description}</p></div>
              <div className="szl-plan-price"><strong>{plan.price}</strong>{plan.cadence && <span>{plan.cadence}</span>}{plan.priceNote && <small>{plan.priceNote}</small>}</div>
              <div className="szl-plan-rule" />
              <p className="szl-includes">What’s included</p>
              <ul className="szl-plan-features">
                {plan.features.map((feature) => <li key={feature}><Check size={15} strokeWidth={2.5} aria-hidden="true" /><span>{feature}</span></li>)}
              </ul>
              <div className="szl-plan-bottom">
                {onChoosePlan ? (
                  <button type="button" className={`szl-button${plan.featured ? '' : ' szl-button--secondary'}`} onClick={() => void choosePlan(plan.id)} disabled={pendingPlan !== null} aria-busy={pendingPlan === plan.id} aria-describedby={error ? errorId : undefined}>
                    <span>{pendingPlan === plan.id ? 'Opening plan...' : plan.cta}</span>
                    {pendingPlan === plan.id ? <LoaderCircle className="szl-spinner" size={17} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
                  </button>
                ) : <AnalyzeAction {...action} secondary={!plan.featured}>{plan.cta}</AnalyzeAction>}
              </div>
            </article>
          ))}
        </div>
        {hasExamplePlans && <p className="szl-example-note">Pricing shown is currently an example. Confirm your final offer before publishing.</p>}
        <div className="szl-plan-feedback" aria-live="polite" aria-atomic="true">
          {pendingPlan && <p className="szl-sr-only">Opening selected plan.</p>}
          {error && <p id={errorId} className="szl-form-error" role="alert">{error}</p>}
        </div>
      </div>
    </section>
  );
}
