import { ArrowUpRight, BarChart3, BookOpen, Check, CreditCard, FileText, LayoutTemplate, LockKeyhole, Sparkles, TrendingUp, Wallet } from 'lucide-react';
import type { BrandAssets } from '../types';
import './ProductMockups.css';

const TOPICS = [
  { name: 'Content creator tools', score: 78 },
  { name: 'Editing templates', score: 62 },
  { name: 'Coaching guides', score: 49 },
  { name: 'Monetization tips', score: 43 },
];

export function AudienceMockup({ assets }: { assets: BrandAssets }) {
  return (
    <figure className="szl-mockup szl-audience-mockup">
      <img className="szl-audience-photo" src={assets.creator} alt="" loading="lazy" width="277" height="605" />
      <div className="szl-insight-card">
        <div className="szl-mini-heading"><BarChart3 size={16} aria-hidden="true" />Audience insights</div>
        <div className="szl-topic-list">
          {TOPICS.map((topic) => (
            <div className="szl-topic" key={topic.name}>
              <div><span>{topic.name}</span><strong>{topic.score}%</strong></div>
              <span className="szl-topic-track" aria-hidden="true"><span style={{ width: `${topic.score}%` }} /></span>
            </div>
          ))}
        </div>
      </div>
      <div className="szl-opportunity-card">
        <span className="szl-tiny-icon"><TrendingUp size={21} aria-hidden="true" /></span>
        <div><span>Trending opportunity</span><strong>Creator templates</strong></div>
      </div>
      <figcaption className="szl-mockup-caption">Illustrative audience data</figcaption>
    </figure>
  );
}

export function ProductMockup({ assets }: { assets: BrandAssets }) {
  return (
    <figure className="szl-mockup szl-product-mockup">
      <p className="szl-product-note" aria-hidden="true">Your ideas.<br />Our execution.</p>
      <div className="szl-tablet" aria-hidden="true">
        <div className="szl-tablet-screen">
          <span className="szl-cover-kicker">TEMPLATES / GUIDES / RESOURCES</span>
          <span className="szl-cover-title">The Creator<br />Toolkit</span>
          <span className="szl-cover-subtitle">A little structure. A lot of possibility.</span>
          <img src={assets.workspace} alt="" loading="lazy" width="239" height="120" />
          <span className="szl-cover-author">MADE BY YOU. BUILT FOR YOUR AUDIENCE.</span>
        </div>
      </div>
      <div className="szl-phone" aria-hidden="true">
        <span className="szl-phone-notch" />
        <div className="szl-phone-brand">your studio<span>.</span></div>
        <div className="szl-phone-welcome">A little inspiration,<br /><strong>every day.</strong></div>
        {[['01', 'Dashboard'], ['02', 'Daily ideas'], ['03', 'Templates'], ['04', 'Brand content'], ['05', 'New pages']].map(([number, text]) => (
          <div className="szl-phone-item" key={number}><span>{number}</span>{text}</div>
        ))}
        <div className="szl-phone-bottom">CREATE SOMETHING GOOD</div>
      </div>
      <figcaption className="szl-mockup-caption">Example digital product</figcaption>
    </figure>
  );
}

export function CheckoutMockup({ assets }: { assets: BrandAssets }) {
  return (
    <figure className="szl-mockup szl-checkout-mockup">
      <div className="szl-checkout-card">
        <div className="szl-checkout-summary">
          <img src={assets.avatar} alt="" loading="lazy" width="282" height="306" />
          <div><strong>The Creator Toolkit</strong><span>Digital product</span></div>
          <strong className="szl-checkout-price">$29</strong>
        </div>
        <div className="szl-payment-options" aria-hidden="true">
          <span><CreditCard size={16} />Card</span>
          <span><Wallet size={16} />Digital wallet</span>
        </div>
        {/* This is an illustration, not a real payment button. */}
        <div className="szl-payment-button"><LockKeyhole size={14} aria-hidden="true" />Complete purchase</div>
        <div className="szl-checkout-footnote"><Check size={12} aria-hidden="true" />A smooth checkout. Instant delivery.</div>
      </div>
      <span className="szl-checkout-accent" aria-hidden="true"><Sparkles size={22} /></span>
      <figcaption className="szl-mockup-caption">Example checkout - no payment is processed</figcaption>
    </figure>
  );
}

const REVENUE = [
  { month: 'Jan', value: 1250 }, { month: 'Feb', value: 3750 },
  { month: 'Mar', value: 5500 }, { month: 'Apr', value: 7200 },
  { month: 'May', value: 10100 }, { month: 'Jun', value: 12480 },
];

export function GrowthMockup() {
  return (
    <figure className="szl-mockup szl-growth-mockup">
      <div className="szl-revenue-card">
        <div className="szl-revenue-label">Total revenue <span>EXAMPLE</span></div>
        <div className="szl-revenue-total">$12,480 <ArrowUpRight size={20} aria-hidden="true" /></div>
        <div className="szl-chart" role="img" aria-label="Illustrative monthly revenue: January 1,250 dollars, February 3,750, March 5,500, April 7,200, May 10,100, June 12,480. Not actual customer results.">
          {REVENUE.map(({ month, value }) => (
            <div className="szl-chart-column" key={month} aria-hidden="true">
              <div className="szl-bar-space"><span style={{ height: `${(value / 12480) * 100}%` }} /></div>
              <span>{month}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="szl-next-products">
        <div className="szl-mini-heading">Next product ideas</div>
        <div><BookOpen size={16} aria-hidden="true" /><span>Advanced guide</span></div>
        <div><LayoutTemplate size={16} aria-hidden="true" /><span>Template bundle</span></div>
        <div><FileText size={16} aria-hidden="true" /><span>Coaching program</span></div>
      </div>
      <figcaption className="szl-mockup-caption">Illustrative figures, not an earnings promise</figcaption>
    </figure>
  );
}
