import { ArrowRight } from 'lucide-react';
import { Hero } from './Hero';
import type { Platform } from '../types';
import './BlueprintHero.css';

interface BlueprintHeroProps {
  onOpenLogin: () => void;
  onAnalyze: (username: string, platform: Platform) => void | Promise<void>;
}

const socialLogos = [
  '/images/logo1.png',
  '/images/logo2.png',
  '/images/logo3.png',
  '/images/logo4.png',
  '/images/logo5.png',
  '/images/logo6.png',
] as const;

export function BlueprintHero({ onOpenLogin, onAnalyze }: BlueprintHeroProps) {
  return (
    <>
      <section className="szb-hero" id="hero-section" aria-labelledby="szb-title">
      <header className="szb-header">
        <a className="szb-logo" href="#hero-section" aria-label="SANZIQ home"><img src="/images/logo.png" alt="SANZIQ" /></a>
        <div className="szb-actions">
          <button className="szb-login" type="button" onClick={onOpenLogin}>Log in <ArrowRight size={18} aria-hidden="true" /></button>
        </div>
      </header>

      <div className="szb-layout">
        <div className="szb-copy">
          <h1 id="szb-title">Turn your<br />audience into<br /><em>digital</em><br />products.</h1>
          <Hero onAnalyze={onAnalyze} initialFormMode embedded />
        </div>

        <div className="szb-video-stage" aria-hidden="true">
          <video className="szb-hero-video" autoPlay loop muted playsInline preload="metadata">
            <source src="/images/hero-gold.mp4" type="video/mp4" />
          </video>
        </div>
      </div>
      </section>
      <section className="szb-social-marquee" aria-label="Social platforms">
        <div className="szb-social-marquee-track">
          {[false, true].map((duplicate) => (
            <div className="szb-social-marquee-group" aria-hidden={duplicate} key={String(duplicate)}>
              {socialLogos.map((src, index) => (
                <div className="szb-social-marquee-item" key={src} role="img" aria-label={`Social platform ${index + 1}`}>
                  <img src={src} alt="" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
