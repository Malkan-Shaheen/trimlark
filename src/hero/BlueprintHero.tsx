import { useEffect, useRef } from 'react';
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
  const heroRef = useRef<HTMLElement>(null);
  const handAnchorRef = useRef<HTMLDivElement>(null);
  const fixedHandRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const handAnchor = handAnchorRef.current;
    const fixedHand = fixedHandRef.current;

    if (!hero || !handAnchor || !fixedHand) return;

    let animationFrame = 0;
    let restingHandTop = 0;
    const mobileViewport = window.matchMedia('(max-width: 599px)');

    const updateHandPosition = () => {
      animationFrame = 0;

      if (mobileViewport.matches) {
        fixedHand.style.position = 'absolute';
        fixedHand.style.opacity = hero.getBoundingClientRect().bottom <= 0 ? '0' : '0.93';
        fixedHand.style.transform = 'translate3d(0, 0, 0)';
        return;
      }

      const howItWorks = document.getElementById('how-it-works');

      if (!howItWorks) {
        fixedHand.style.position = 'fixed';
        fixedHand.style.opacity = '0.93';
        fixedHand.style.transform = 'translate3d(0, 0, 0)';
        return;
      }

      const sectionRect = howItWorks.getBoundingClientRect();

      if (sectionRect.bottom <= 0) {
        fixedHand.style.opacity = '0';
        return;
      }

      const viewportHeight = window.innerHeight;
      const handHeight = fixedHand.offsetHeight;
      const settledScale = Math.min(1, (sectionRect.height - 32) / handHeight);
      const settledHandHeight = handHeight * settledScale;
      const sectionSettledTop = sectionRect.height - settledHandHeight;

      if (sectionRect.top <= 0) {
        const sectionDocumentTop = sectionRect.top + window.scrollY;

        fixedHand.style.position = 'absolute';
        fixedHand.style.top = `${sectionDocumentTop + sectionSettledTop}px`;
        fixedHand.style.opacity = '1';
        fixedHand.style.transform = `translate3d(0, 0, 0) scale(${settledScale})`;
        return;
      }

      const progress = Math.min(
        Math.max((viewportHeight - sectionRect.top) / viewportHeight, 0),
        1,
      );
      const easedProgress = 1 - ((1 - progress) ** 3);
      const currentTop = restingHandTop + ((sectionSettledTop - restingHandTop) * easedProgress);
      const currentScale = 1 + ((settledScale - 1) * easedProgress);

      fixedHand.style.position = 'fixed';
      fixedHand.style.top = `${restingHandTop}px`;
      fixedHand.style.opacity = (0.93 + (0.07 * easedProgress)).toFixed(3);
      fixedHand.style.transform = `translate3d(0, ${currentTop - restingHandTop}px, 0) scale(${currentScale})`;
    };

    const schedulePositionUpdate = () => {
      if (!animationFrame) animationFrame = window.requestAnimationFrame(updateHandPosition);
    };

    const measure = () => {
      const scrollY = window.scrollY;
      const heroRect = hero.getBoundingClientRect();
      const anchorRect = handAnchor.getBoundingClientRect();
      const heroDocumentTop = heroRect.top + scrollY;
      const heroDocumentLeft = heroRect.left + window.scrollX;
      const anchorDocumentTop = anchorRect.top + scrollY;

      restingHandTop = anchorDocumentTop - heroDocumentTop;
      fixedHand.style.top = `${restingHandTop}px`;
      fixedHand.style.left = `${anchorRect.left}px`;
      fixedHand.style.width = `${anchorRect.width}px`;

      if (mobileViewport.matches) {
        const isExtraSmallPhone = window.innerWidth <= 360 && window.innerHeight <= 650;

        if (isExtraSmallPhone) {
          const activeForm = hero.querySelector<HTMLElement>('.szh-contact-panel, .szh-analyzer');
          const formBottom = activeForm
            ? activeForm.getBoundingClientRect().bottom - heroRect.top
            : 0;
          const handAspectRatio = fixedHand.offsetHeight / fixedHand.offsetWidth;
          const phoneTopRatio = 0.1;
          const formGap = 12;
          const bottomGap = 6;
          const availableHandHeight = Math.max(
            0,
            (hero.offsetHeight - bottomGap - formBottom - formGap) / (1 - phoneTopRatio),
          );
          const handHeight = Math.min(fixedHand.offsetHeight, availableHandHeight);
          const handWidth = handHeight / handAspectRatio;

          fixedHand.style.width = `${handWidth}px`;
          fixedHand.style.left = `${heroDocumentLeft + ((hero.offsetWidth - handWidth) / 2)}px`;

          restingHandTop = Math.max(0, formBottom + formGap - (handHeight * phoneTopRatio));
          fixedHand.style.top = `${heroDocumentTop + restingHandTop}px`;
          fixedHand.style.clipPath = 'none';
        } else {
          const overflowBelowHero = Math.max(0, restingHandTop + fixedHand.offsetHeight - hero.offsetHeight);
          fixedHand.style.clipPath = `inset(0 0 ${overflowBelowHero}px 0)`;
        }
      } else {
        fixedHand.style.clipPath = 'none';
      }

      schedulePositionUpdate();
    };

    const scheduleMeasurement = () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = 0;
        measure();
      });
    };

    const resizeObserver = new ResizeObserver(scheduleMeasurement);
    resizeObserver.observe(hero);
    resizeObserver.observe(handAnchor);

    window.addEventListener('scroll', schedulePositionUpdate, { passive: true });
    window.addEventListener('resize', scheduleMeasurement);
    hero.addEventListener('animationend', scheduleMeasurement);
    measure();

    return () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', schedulePositionUpdate);
      window.removeEventListener('resize', scheduleMeasurement);
      hero.removeEventListener('animationend', scheduleMeasurement);
    };
  }, []);

  return (
    <>
      <section ref={heroRef} className="szb-hero" id="hero-section" aria-labelledby="szb-title">
      <header className="szb-header">
        <a className="szb-logo" href="#hero-section" aria-label="SANZIQ home"><img src="/images/logo.png" alt="SANZIQ" /></a>
        <div className="szb-actions">
          <button className="szb-login" type="button" onClick={onOpenLogin}>Get started <ArrowRight size={18} aria-hidden="true" /></button>
        </div>
      </header>

      <div className="szb-layout">
        <div className="szb-copy">
          <div>
            <h1 id="szb-title">Turn your audience into<br /><em>digital</em> product</h1>
            <Hero onAnalyze={onAnalyze} initialFormMode embedded />
          </div>
          <div className="szb-video-composition">
            {/* Background video temporarily disabled in favor of the shutter animation.
            <video
              className="szb-below-video"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              aria-hidden="true"
            >
              <source src="/images/hero-bgz.webm" type="video/webm" />
            </video>
            */}
            <div className="szb-below-video szb-shutter-container" aria-hidden="true">
              <svg viewBox="0 0 200 200" focusable="false">
                {[0, 60, 120, 180, 240, 300].map((rotation) => (
                  <g className="szb-shutter-blade" transform={`rotate(${rotation} 100 100)`} key={rotation}>
                    <path d="M 118,22 C 150,26 182,50 192,80 L 148,92 C 140,70 126,45 118,22 Z" />
                  </g>
                ))}
              </svg>
            </div>
            <div ref={handAnchorRef} className="szb-hand-anchor" aria-hidden="true" />
          </div>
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
      <div ref={fixedHandRef} className="szb-fixed-hand" aria-hidden="true">
        <div className="szb-fixed-hand-content">
          <img src="/images/hand1.png" alt="" />
          <video className="szb-hand-screen-video" autoPlay loop muted playsInline preload="metadata">
            <source src="/images/hand-sanziq.mov" type="video/mp4" />
            <source src="/images/hand-sanziq.mov" type="video/quicktime" />
          </video>
        </div>
      </div>
    </>
  );
}
