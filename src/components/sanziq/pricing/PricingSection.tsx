'use client';

import { useId, useRef, useState } from 'react';
import { ArrowRight, Check, LoaderCircle } from 'lucide-react';
import { AnalyzeAction } from '../shared/AnalyzeAction';
import { SectionHeading } from '../shared/SectionHeading';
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
    <section id="pricing" className="szl-pricing szl-container" aria-labelledby="szl-pricing-heading">
      <SectionHeading id="szl-pricing-heading" eyebrow="Pricing" description="Everything you need to turn your expertise into a digital product.">
        Simple, transparent pricing.
      </SectionHeading>
      {hasExamplePlans && <p className="szl-example-note">Example pricing from the design - confirm your plans before publishing.</p>}
      <div className={`szl-pricing-grid${plans.length === 1 ? ' szl-pricing-grid--single' : ''}`}>
        {plans.map((plan) => (
          <article className={`szl-price-card${plan.featured ? ' szl-price-card--featured' : ''}`} key={plan.id}>
            {plan.badge && <span className="szl-plan-badge">{plan.badge}</span>}
            <div className="szl-plan-header">
              <h3>{plan.name}</h3>
              <p>{plan.description}</p>
            </div>
            <ul className="szl-plan-features">
              {plan.features.map((feature) => <li key={feature}><span><Check size={13} strokeWidth={2.6} aria-hidden="true" /></span>{feature}</li>)}
            </ul>
            <div className="szl-plan-bottom">
              <div className="szl-plan-price"><strong>{plan.price}</strong>{plan.cadence && <span>{plan.cadence}</span>}{plan.priceNote && <small>{plan.priceNote}</small>}</div>
              {onChoosePlan ? (
                <button type="button" className={`szl-button${plan.featured ? '' : ' szl-button--secondary'}`} onClick={() => void choosePlan(plan.id)} disabled={pendingPlan !== null} aria-busy={pendingPlan === plan.id} aria-describedby={error ? errorId : undefined}>
                  <span>{pendingPlan === plan.id ? 'Opening plan...' : plan.cta}</span>
                  {pendingPlan === plan.id ? <LoaderCircle className="szl-spinner" size={17} aria-hidden="true" /> : plan.featured && <ArrowRight size={17} aria-hidden="true" />}
                </button>
              ) : <AnalyzeAction {...action} secondary={!plan.featured}>{plan.cta}</AnalyzeAction>}
            </div>
          </article>
        ))}
      </div>
      <div className="szl-plan-feedback" aria-live="polite" aria-atomic="true">
        {pendingPlan && <p className="szl-sr-only">Opening selected plan.</p>}
        {error && <p id={errorId} className="szl-form-error" role="alert">{error}</p>}
      </div>
    </section>
  );
}
