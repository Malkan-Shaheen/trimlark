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

const MOBILE_VISUALS = {
  handSize: 100,
  handX: 38,
  handY: 118,
} as const;

export function BlueprintHero({ onOpenLogin, onAnalyze }: BlueprintHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const handAnchorRef = useRef<HTMLDivElement>(null);
  const fixedHandRef = useRef<HTMLDivElement>(null);
  const handVideoRef = useRef<HTMLVideoElement>(null);
  const handCanvasRef = useRef<HTMLCanvasElement>(null);
  const mobileHandCanvasRef = useRef<HTMLCanvasElement>(null);
  const handImageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const handAnchor = handAnchorRef.current;
    const fixedHand = fixedHandRef.current;

    if (!hero || !handAnchor || !fixedHand) return;

    let animationFrame = 0;
    let restingHandTop = 0;
    let restingHandLeft = 0;
    let restingHandWidth = 0;
    let restingHandHeight = 0;
    const mobileViewport = window.matchMedia('(max-width: 599px)');

    const setMobileHandGeometry = (targetTop: number, scale: number) => {
      const density = Math.min(window.devicePixelRatio || 1, 3);
      const snapToDevicePixel = (value: number) => Math.round(value * density) / density;
      const scaledWidth = snapToDevicePixel(restingHandWidth * scale);
      const left = snapToDevicePixel(restingHandLeft + ((restingHandWidth - scaledWidth) / 2));

      fixedHand.style.top = `${snapToDevicePixel(targetTop)}px`;
      fixedHand.style.left = `${left}px`;
      fixedHand.style.width = `${scaledWidth}px`;
      fixedHand.style.transform = 'none';
    };

    const updateHandPosition = () => {
      animationFrame = 0;

      const howItWorks = document.getElementById('how-it-works');

      if (!howItWorks) {
        fixedHand.style.position = 'fixed';
        fixedHand.style.opacity = '0.93';
        if (mobileViewport.matches && restingHandWidth) {
          setMobileHandGeometry(restingHandTop, 1);
        } else {
          fixedHand.style.transform = 'translate3d(0, 0, 0)';
        }
        return;
      }

      const sectionRect = howItWorks.getBoundingClientRect();

      if (sectionRect.bottom <= 0) {
        fixedHand.style.opacity = '0';
        return;
      }

      const viewportHeight = window.innerHeight;
      const isMobile = mobileViewport.matches;
      const handWidth = isMobile && restingHandWidth ? restingHandWidth : fixedHand.offsetWidth;
      const handHeight = isMobile && restingHandHeight ? restingHandHeight : fixedHand.offsetHeight;
      const mobileHandScale = MOBILE_VISUALS.handSize / 100;
      const settledWidthScale = isMobile
        ? (sectionRect.width * Math.min(0.92, 0.72 * mobileHandScale)) / handWidth
        : 1;
      const settledScale = Math.min(1, settledWidthScale, (sectionRect.height - 32) / handHeight);
      const settledHandHeight = handHeight * settledScale;
      const sectionSettledTop = sectionRect.height - settledHandHeight;

      if (sectionRect.top <= 0) {
        const sectionDocumentTop = sectionRect.top + window.scrollY;

        fixedHand.style.position = 'absolute';
        fixedHand.style.opacity = '1';
        if (isMobile) {
          setMobileHandGeometry(
            sectionDocumentTop + sectionSettledTop,
            settledScale,
          );
        } else {
          fixedHand.style.top = `${sectionDocumentTop + sectionSettledTop}px`;
          fixedHand.style.transform = `translate3d(0, 0, 0) scale(${settledScale})`;
        }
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
      fixedHand.style.opacity = (0.93 + (0.07 * easedProgress)).toFixed(3);
      if (isMobile) {
        setMobileHandGeometry(currentTop, currentScale);
      } else {
        fixedHand.style.top = `${restingHandTop}px`;
        fixedHand.style.transform = `translate3d(0, ${currentTop - restingHandTop}px, 0) scale(${currentScale})`;
      }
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
        const { handSize, handX, handY } = MOBILE_VISUALS;
        const activeContent = hero.querySelector<HTMLElement>('.szh-contact-panel')
          ?? hero.querySelector<HTMLElement>('.szh-analyzer')
          ?? hero.querySelector<HTMLElement>('.szh-discover');
        const contentBottom = activeContent
          ? activeContent.getBoundingClientRect().bottom - heroRect.top
          : anchorDocumentTop - heroDocumentTop;
        const handAspectRatio = 607 / 411;
        const handWidth = Math.min(hero.offsetWidth * (handSize / 100), hero.offsetWidth * 1.08);
        const handHeight = handWidth * handAspectRatio;
        const visibleHandRatio = window.innerHeight <= 650 ? 0.54 : 0.62;
        const contentGap = window.innerHeight <= 650 ? 8 : 14;
        const croppedHandTop = hero.offsetHeight - (handHeight * visibleHandRatio);
        const handLeft = heroDocumentLeft + ((hero.offsetWidth - handWidth) / 2) + handX;

        fixedHand.style.position = 'fixed';
        fixedHand.style.width = `${handWidth}px`;
        fixedHand.style.left = `${handLeft}px`;

        restingHandTop = Math.max(contentBottom + contentGap, croppedHandTop) + handY;
        restingHandLeft = handLeft;
        restingHandWidth = handWidth;
        restingHandHeight = handHeight;
        fixedHand.style.top = `${heroDocumentTop + restingHandTop}px`;
        fixedHand.style.transform = 'translate3d(0, 0, 0) scale(1)';
        fixedHand.style.clipPath = 'none';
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

    const mutationObserver = new MutationObserver(scheduleMeasurement);
    mutationObserver.observe(hero, { childList: true, subtree: true });

    window.addEventListener('scroll', schedulePositionUpdate, { passive: true });
    window.addEventListener('resize', scheduleMeasurement);
    hero.addEventListener('animationend', scheduleMeasurement);
    measure();

    return () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener('scroll', schedulePositionUpdate);
      window.removeEventListener('resize', scheduleMeasurement);
      hero.removeEventListener('animationend', scheduleMeasurement);
    };
  }, []);

  useEffect(() => {
    const video = handVideoRef.current;
    const screenCanvas = handCanvasRef.current;
    const mobileHandCanvas = mobileHandCanvasRef.current;
    const handImage = handImageRef.current;
    const screenContext = screenCanvas?.getContext('2d', { alpha: false });
    const mobileHandContext = mobileHandCanvas?.getContext('2d');

    if (!video || !screenCanvas || !mobileHandCanvas || !handImage || !screenContext || !mobileHandContext) return;

    let animationFrame = 0;
    let lastVideoTime = -1;
    let isActive = true;
    const mobileViewport = window.matchMedia('(max-width: 599px)');

    const sizeCanvases = () => {
      const bounds = screenCanvas.getBoundingClientRect();
      const density = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(bounds.width * density));
      const height = Math.max(1, Math.round(bounds.height * density));
      const dimensionsChanged = screenCanvas.width !== width || screenCanvas.height !== height;

      if (screenCanvas.width !== width) screenCanvas.width = width;
      if (screenCanvas.height !== height) screenCanvas.height = height;
      // Keep the complete mobile phone and video in one permanent bitmap.
      // The buffer never changes while scrolling, preventing detached canvas layers.
      if (mobileHandCanvas.width !== 1028) mobileHandCanvas.width = 1028;
      if (mobileHandCanvas.height !== 1518) mobileHandCanvas.height = 1518;
      if (dimensionsChanged) lastVideoTime = -1;
    };

    const drawCover = (
      context: CanvasRenderingContext2D,
      destinationX: number,
      destinationY: number,
      destinationWidth: number,
      destinationHeight: number,
    ) => {
      const scale = Math.max(destinationWidth / video.videoWidth, destinationHeight / video.videoHeight);
      const sourceWidth = destinationWidth / scale;
      const sourceHeight = destinationHeight / scale;
      const sourceX = (video.videoWidth - sourceWidth) / 2;
      const sourceY = (video.videoHeight - sourceHeight) / 2;

      context.drawImage(
        video,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        destinationX,
        destinationY,
        destinationWidth,
        destinationHeight,
      );
    };

    const addRoundedRect = (
      context: CanvasRenderingContext2D,
      x: number,
      y: number,
      width: number,
      height: number,
      radius: number,
    ) => {
      const right = x + width;
      const bottom = y + height;
      context.beginPath();
      context.moveTo(x + radius, y);
      context.lineTo(right - radius, y);
      context.quadraticCurveTo(right, y, right, y + radius);
      context.lineTo(right, bottom - radius);
      context.quadraticCurveTo(right, bottom, right - radius, bottom);
      context.lineTo(x + radius, bottom);
      context.quadraticCurveTo(x, bottom, x, bottom - radius);
      context.lineTo(x, y + radius);
      context.quadraticCurveTo(x, y, x + radius, y);
      context.closePath();
    };

    const drawMobileComposite = () => {
      if (
        !handImage.complete
        || handImage.naturalWidth === 0
        || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA
        || video.videoWidth === 0
        || video.videoHeight === 0
      ) return;

      const scaleX = mobileHandCanvas.width / 411;
      const scaleY = mobileHandCanvas.height / 607;
      const screenX = 411 * 0.185 * scaleX;
      const screenY = 607 * 0.1155 * scaleY;
      const screenWidth = 411 * 0.4625 * scaleX;
      const screenHeight = 607 * 0.707 * scaleY;
      const screenRadius = 20 * Math.min(scaleX, scaleY);

      mobileHandContext.clearRect(0, 0, mobileHandCanvas.width, mobileHandCanvas.height);
      mobileHandContext.save();
      addRoundedRect(mobileHandContext, screenX, screenY, screenWidth, screenHeight, screenRadius);
      mobileHandContext.clip();
      mobileHandContext.fillStyle = '#111';
      mobileHandContext.fillRect(screenX, screenY, screenWidth, screenHeight);
      drawCover(mobileHandContext, screenX, screenY, screenWidth, screenHeight);
      mobileHandContext.restore();
      mobileHandContext.imageSmoothingEnabled = true;
      mobileHandContext.imageSmoothingQuality = 'high';
      mobileHandContext.drawImage(handImage, 0, 0, mobileHandCanvas.width, mobileHandCanvas.height);
    };

    const drawVideoFrame = () => {
      if (
        video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
        && video.videoWidth > 0
        && video.videoHeight > 0
        && video.currentTime !== lastVideoTime
      ) {
        if (mobileViewport.matches) {
          drawMobileComposite();
        } else {
          drawCover(screenContext, 0, 0, screenCanvas.width, screenCanvas.height);
        }
        lastVideoTime = video.currentTime;
      }

      if (isActive) animationFrame = window.requestAnimationFrame(drawVideoFrame);
    };

    const startPlayback = () => {
      void video.play().catch(() => undefined);
    };

    const resizeObserver = new ResizeObserver(sizeCanvases);
    resizeObserver.observe(screenCanvas);
    video.addEventListener('loadeddata', startPlayback);
    video.addEventListener('canplay', startPlayback);
    handImage.addEventListener('load', drawMobileComposite);
    sizeCanvases();
    startPlayback();
    animationFrame = window.requestAnimationFrame(drawVideoFrame);

    return () => {
      isActive = false;
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      video.removeEventListener('loadeddata', startPlayback);
      video.removeEventListener('canplay', startPlayback);
      handImage.removeEventListener('load', drawMobileComposite);
    };
  }, []);

  return (
    <>
      <section ref={heroRef} className="szb-hero" id="hero-section" aria-labelledby="szb-title">
      <header className="szb-header">
        <a className="szb-logo" href="#hero-section" aria-label="SANZIQ home"><img src="/images/logo.png" width="445" height="160" alt="SANZIQ" /></a>
        <div className="szb-actions">
          <button className="szb-login" type="button" onClick={onOpenLogin}>Get started <ArrowRight size={18} aria-hidden="true" /></button>
        </div>
      </header>

      <div className="szb-layout">
        <div className="szb-copy">
          <div>
            <h1 id="szb-title" aria-label="Turn your audience into digital product">
              <span className="szb-title-desktop" aria-hidden="true">Turn your audience into<br /><em>digital</em> product</span>
              <span className="szb-title-mobile" aria-hidden="true">Turn your audience<br />into<br /><em>digital</em> product</span>
            </h1>
            <Hero onAnalyze={onAnalyze} />
          </div>
          <div className="szb-video-composition">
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
                  <img src={src} alt="" decoding="async" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
      <div ref={fixedHandRef} className="szb-fixed-hand" aria-hidden="true">
        <div className="szb-fixed-hand-content">
          <canvas ref={mobileHandCanvasRef} className="szb-mobile-hand-canvas" />
          <div className="szb-hand-screen-clip">
            <canvas ref={handCanvasRef} className="szb-hand-screen-canvas" />
          </div>
          <img ref={handImageRef} src="/images/hand1.png" width="411" height="607" alt="" decoding="async" />
        </div>
      </div>
      <video ref={handVideoRef} className="szb-hand-screen-source" autoPlay loop muted playsInline preload="auto" aria-hidden="true">
        <source src="/images/hand-sanziq.mov" type="video/mp4" />
        <source src="/images/hand-sanziq.mov" type="video/quicktime" />
      </video>
    </>
  );
}
