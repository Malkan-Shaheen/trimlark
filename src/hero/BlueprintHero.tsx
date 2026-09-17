import { Instagram, Menu, X, Youtube } from 'lucide-react';
import { useState } from 'react';
import { Hero } from './Hero';
import type { Platform } from '../types';
import './BlueprintHero.css';

interface BlueprintHeroProps {
  onOpenLogin: () => void;
  onAnalyze: (username: string, platform: Platform) => void | Promise<void>;
}

const socialPlatforms = [
  { id: 'snapchat', label: 'Snapchat' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'x', label: 'X' },
  { id: 'youtube', label: 'YouTube' },
] as const;

function SocialLogo({ id }: { id: (typeof socialPlatforms)[number]['id'] }) {
  if (id === 'instagram') return <Instagram aria-hidden="true" />;
  if (id === 'youtube') return <Youtube aria-hidden="true" />;
  if (id === 'snapchat') return <img src="/images/snapchat.svg" alt="" />;
  if (id === 'tiktok') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 2h-3.4v13.6a2.9 2.9 0 1 1-2.5-2.9V9.2a6.3 6.3 0 1 0 5.9 6.3V8.7a8.2 8.2 0 0 0 4.8 1.5V6.8A4.8 4.8 0 0 1 16.6 2Z" /></svg>;
  if (id === 'facebook') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.75l.41-3.12H13.5V7.89c0-.9.25-1.51 1.55-1.51h1.66V3.59c-.29-.04-1.27-.12-2.42-.12-2.4 0-4.05 1.47-4.05 4.17v2.24H7.5V13h2.74v8h3.26Z" /></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 2.25h3.37l-7.37 8.42 8.67 11.08h-6.79l-5.32-6.8-5.95 6.8H2.13l7.88-9.01L1.7 2.25h6.96l4.81 6.28 5.43-6.28Zm-1.18 17.47h1.87L7.64 4.17H5.63l12.09 15.55Z" /></svg>;
}

export function BlueprintHero({ onOpenLogin, onAnalyze }: BlueprintHeroProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <>
      <section className="szb-hero" id="hero-section" aria-labelledby="szb-title">
      <header className="szb-header">
        <a className="szb-logo" href="#hero-section" aria-label="SANZIQ home">SANZIQ<span>.</span></a>
        <div className="szb-actions">
          <a className="szb-explore" href="#creator-form-section">Explore</a>
          <div className="szb-menu-wrap">
            <button className="szb-menu" type="button" aria-label={isMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={isMenuOpen} onClick={() => setIsMenuOpen((isOpen) => !isOpen)}>
              {isMenuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
            </button>
            <nav className={`szb-menu-panel${isMenuOpen ? ' is-open' : ''}`} aria-label="Account menu" aria-hidden={!isMenuOpen}>
              <button type="button" onClick={() => { setIsMenuOpen(false); onOpenLogin(); }}>Log In</button>
              <a href="#creator-form-section" onClick={() => setIsMenuOpen(false)}>Register</a>
            </nav>
          </div>
        </div>
      </header>

      <div className="szb-layout">
        <div className="szb-copy">
          <p className="szb-kicker">BUILT FOR CREATORS</p>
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
      <section className="szb-social-marquee" aria-label="Supported social platforms">
        <div className="szb-social-marquee-track">
          {[false, true].map((duplicate) => (
            <div className="szb-social-marquee-group" aria-hidden={duplicate} key={String(duplicate)}>
              {socialPlatforms.map(({ id, label }) => (
                <div className="szb-social-marquee-item" key={id} role="img" aria-label={label}>
                  <span className="szb-social-marquee-icon"><SocialLogo id={id} /></span>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
