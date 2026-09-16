import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import './VisualHero.css';

type HelmetFragment = {
  id: string;
  path: string;
  duration: string;
  delay: string;
  direction: 'from-left' | 'from-right' | 'from-top' | 'from-bottom';
};

// A deterministic collection of small, torn helmet reveals. Different durations
// and offsets keep their combinations from repeating as one visible pattern.
const extraHelmetFragments: HelmetFragment[] = Array.from({ length: 23 }, (_, index) => {
  // Five separated columns keep each fragment's reveal zone distinct.
  const column = index % 5;
  const row = Math.floor(index / 5);
  const wobble = (seed: number, range: number) => Math.sin((index + 1) * seed) * range;
  const centerX = 330 + column * 235 + wobble(1.91, 24);
  const centerY = 130 + row * 130 + wobble(2.47, 18);
  const width = 160 + wobble(3.31, 25);
  const height = 88 + wobble(4.63, 14);
  const left = centerX - width / 2;
  const right = centerX + width / 2;
  const top = centerY - height / 2;
  const bottom = centerY + height / 2;

  return {
    id: `szv-helmet-fragment-${index}`,
    path: `M${left.toFixed(1)} ${(top + wobble(5.11, 15)).toFixed(1)} C${(left + width * .18).toFixed(1)} ${(top + wobble(6.17, 24)).toFixed(1)} ${(left + width * .52).toFixed(1)} ${(top + wobble(7.19, 26)).toFixed(1)} ${(right - width * .05).toFixed(1)} ${(top + wobble(8.23, 13)).toFixed(1)} C${(right + wobble(9.29, 13)).toFixed(1)} ${(top + height * .3).toFixed(1)} ${(right - width * .1).toFixed(1)} ${(bottom - wobble(10.31, 16)).toFixed(1)} ${(right - width * .27).toFixed(1)} ${(bottom + wobble(11.37, 14)).toFixed(1)} C${(centerX + wobble(12.41, 27)).toFixed(1)} ${(bottom - wobble(13.43, 21)).toFixed(1)} ${(left + width * .28).toFixed(1)} ${(bottom + wobble(14.47, 17)).toFixed(1)} ${(left - wobble(15.53, 14)).toFixed(1)} ${(bottom - height * .22).toFixed(1)} C${(left + wobble(16.61, 12)).toFixed(1)} ${(centerY + wobble(17.67, 20)).toFixed(1)} ${(left + width * .04).toFixed(1)} ${(top + height * .31).toFixed(1)} ${left.toFixed(1)} ${(top + wobble(18.71, 15)).toFixed(1)}Z`,
    duration: `${(4.7 + ((index * 37) % 261) / 100).toFixed(2)}s`,
    delay: `-${((index * 71) % 617 / 100).toFixed(2)}s`,
    direction: (['from-left', 'from-right', 'from-top', 'from-bottom'] as const)[index % 4],
  };
});

interface VisualHeroProps {
  onOpenLogin: () => void;
}

/** Visual-only hero stage. Content and CTAs will be layered in next. */
export function VisualHero({ onOpenLogin }: VisualHeroProps) {
  const sceneRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    let frameId = 0;
    const updateProgress = () => {
      const scene = sceneRef.current;
      if (!scene) return;
      const rect = scene.getBoundingClientRect();
      const travel = Math.max(scene.offsetHeight - window.innerHeight, 1);
      const nextProgress = Math.min(Math.max(-rect.top / travel, 0), 1);
      setScrollProgress((current) => Math.abs(current - nextProgress) < .005 ? current : nextProgress);
    };
    const onScroll = () => {
      window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section className="szv-scroll-scene" ref={sceneRef} aria-label="SANZIQ visual introduction">
      <div className="szv-scroll-backdrop" aria-hidden="true">
        <svg className="szv-backdrop-waves" viewBox="0 0 1920 1080" preserveAspectRatio="none">
          <g>
            <path d="M-80 175C190 78 165 520 395 400S553 19 726 202s193 406 443 202 263-155 382 18 147 109 440-29" />
            <path d="M-70 572c245-125 292 153 503 37s101-338 317-265 189 246 425 149 244-130 427 45 222 25 380-69" />
            <path d="M-90 851c162-179 365-18 416 119s229 66 302-95 205-230 356-61 252 296 489 142 260-118 389-12 186 86 357 2" />
            <path d="M225-58c5 208 126 185 205 57s173-80 235 45 223 156 337-11 214-105 271 40 195 193 372 56 229-54 333 54" />
          </g>
        </svg>
        <div className="szv-scroll-row szv-scroll-row--left">
          <span>TURN YOUR CONTENT INTO INCOME</span><span>YOUR AUDIENCE IS WAITING</span><span>TURN YOUR CONTENT INTO INCOME</span><span>YOUR AUDIENCE IS WAITING</span>
        </div>
        <div className="szv-scroll-row szv-scroll-row--right">
          <span>BUILT FOR CREATOR POSSIBILITY</span><span>MAKE WHAT THEY WANT</span><span>BUILT FOR CREATOR POSSIBILITY</span><span>MAKE WHAT THEY WANT</span>
        </div>
      </div>
      <div className="szv-hero-shell" style={{ '--hero-progress': scrollProgress } as CSSProperties}>
    <section className="szv-hero" id="hero-section">
      <header className="szv-header">
        <a className="szv-logo" href="#hero-section" aria-label="SANZIQ home">SANZIQ<span>.</span></a>
        <div className="szv-actions">
          <a className="szv-explore" href="#creator-form-section">Explore</a>
          <div className="szv-menu-wrap">
            <button className="szv-menu" type="button" aria-label={isMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={isMenuOpen} onClick={() => setIsMenuOpen((isOpen) => !isOpen)}>
              {isMenuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
            <nav className={`szv-menu-panel${isMenuOpen ? ' is-open' : ''}`} aria-label="Account menu" aria-hidden={!isMenuOpen}>
              <button type="button" onClick={() => { setIsMenuOpen(false); onOpenLogin(); }}>Log In</button>
              <a href="#creator-form-section" onClick={() => setIsMenuOpen(false)}>Register</a>
            </nav>
          </div>
        </div>
      </header>

      <svg className="szv-waves" viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden="true">
        <g>
          <path d="M-80 175C190 78 165 520 395 400S553 19 726 202s193 406 443 202 263-155 382 18 147 109 440-29" />
          <path d="M-70 572c245-125 292 153 503 37s101-338 317-265 189 246 425 149 244-130 427 45 222 25 380-69" />
          <path d="M-90 851c162-179 365-18 416 119s229 66 302-95 205-230 356-61 252 296 489 142 260-118 389-12 186 86 357 2" />
          <path d="M225-58c5 208 126 185 205 57s173-80 235 45 223 156 337-11 214-105 271 40 195 193 372 56 229-54 333 54" />
        </g>
      </svg>

      <div className="szv-orbs" aria-hidden="true">
        <span className="szv-orb szv-orb--one" />
        <span className="szv-orb szv-orb--two" />
        <span className="szv-orb szv-orb--three" />
        <span className="szv-orb szv-orb--four" />
        <span className="szv-orb szv-orb--five" />
        <span className="szv-orb szv-orb--six" />
      </div>

      <div className="szv-portraits" aria-hidden="true">
        <img className="szv-portrait szv-portrait--base" src="/images/hero0a.png" alt="" />
        <svg className="szv-helmet-morph" viewBox="0 0 1600 900" preserveAspectRatio="none">
          <defs>
            <clipPath id="szv-helmet-wave-one" clipPathUnits="userSpaceOnUse">
              <path d="M249 166C363 93 446 209 566 157S757 105 858 171 1040 208 1164 137 1252 134 1331 183L1254 271C1142 239 1069 303 947 281S778 220 681 281 486 326 396 264 295 290 222 258Z">
                <animate attributeName="d" dur="2.9s" repeatCount="indefinite" values="M249 166C363 93 446 209 566 157S757 105 858 171 1040 208 1164 137 1252 134 1331 183L1254 271C1142 239 1069 303 947 281S778 220 681 281 486 326 396 264 295 290 222 258Z;M214 191C337 112 455 232 580 166S750 125 871 187 1056 223 1177 156 1268 157 1354 209L1231 289C1114 254 1042 324 931 300S762 237 668 302 463 344 376 281 271 315 195 279Z;M249 166C363 93 446 209 566 157S757 105 858 171 1040 208 1164 137 1252 134 1331 183L1254 271C1142 239 1069 303 947 281S778 220 681 281 486 326 396 264 295 290 222 258Z" />
              </path>
            </clipPath>
            <clipPath id="szv-helmet-wave-two" clipPathUnits="userSpaceOnUse">
              <path d="M191 323C299 265 384 337 493 310S671 271 771 335 970 384 1082 321 1240 300 1387 351L1308 449C1204 416 1130 470 1013 454S827 396 725 453 526 492 422 436 266 459 173 424Z">
                <animate attributeName="d" dur="3.15s" repeatCount="indefinite" values="M191 323C299 265 384 337 493 310S671 271 771 335 970 384 1082 321 1240 300 1387 351L1308 449C1204 416 1130 470 1013 454S827 396 725 453 526 492 422 436 266 459 173 424Z;M166 347C291 282 395 361 507 329S681 294 787 354 982 405 1098 340 1250 326 1412 376L1284 468C1173 433 1112 491 997 473S821 413 711 472 512 514 405 456 241 484 148 448Z;M191 323C299 265 384 337 493 310S671 271 771 335 970 384 1082 321 1240 300 1387 351L1308 449C1204 416 1130 470 1013 454S827 396 725 453 526 492 422 436 266 459 173 424Z" />
              </path>
            </clipPath>
            <clipPath id="szv-helmet-wave-three" clipPathUnits="userSpaceOnUse">
              <path d="M202 515C311 450 408 536 513 501S692 460 792 526 978 568 1087 510 1252 490 1379 548L1290 642C1183 607 1113 661 994 645S811 587 708 645 513 683 410 629 276 650 181 615Z">
                <animate attributeName="d" dur="2.7s" repeatCount="indefinite" values="M202 515C311 450 408 536 513 501S692 460 792 526 978 568 1087 510 1252 490 1379 548L1290 642C1183 607 1113 661 994 645S811 587 708 645 513 683 410 629 276 650 181 615Z;M172 544C298 468 416 559 530 517S700 482 810 545 990 592 1102 531 1268 518 1400 574L1269 663C1152 626 1097 682 981 663S805 605 693 665 499 705 393 647 249 678 151 637Z;M202 515C311 450 408 536 513 501S692 460 792 526 978 568 1087 510 1252 490 1379 548L1290 642C1183 607 1113 661 994 645S811 587 708 645 513 683 410 629 276 650 181 615Z" />
              </path>
            </clipPath>
            <clipPath id="szv-helmet-corner-top-left" clipPathUnits="userSpaceOnUse">
              <path d="M215 117C309 91 379 156 474 131S651 77 747 118L683 188C610 169 545 227 470 212S343 177 276 218 190 181 215 117Z">
                <animate attributeName="d" dur="2.8s" repeatCount="indefinite" values="M215 117C309 91 379 156 474 131S651 77 747 118L683 188C610 169 545 227 470 212S343 177 276 218 190 181 215 117Z;M190 138C293 99 376 176 482 145S658 96 765 141L693 209C620 184 550 246 466 229S337 194 263 236 168 202 190 138Z;M215 117C309 91 379 156 474 131S651 77 747 118L683 188C610 169 545 227 470 212S343 177 276 218 190 181 215 117Z" />
              </path>
            </clipPath>
            <clipPath id="szv-helmet-corner-top-right" clipPathUnits="userSpaceOnUse">
              <path d="M860 116C959 73 1022 150 1112 123S1280 87 1400 139L1332 207C1246 176 1184 240 1097 218S976 167 901 215 822 163 860 116Z">
                <animate attributeName="d" dur="3.2s" repeatCount="indefinite" values="M860 116C959 73 1022 150 1112 123S1280 87 1400 139L1332 207C1246 176 1184 240 1097 218S976 167 901 215 822 163 860 116Z;M838 139C940 93 1018 175 1122 140S1294 104 1422 161L1347 228C1255 192 1194 259 1092 234S972 185 886 232 801 190 838 139Z;M860 116C959 73 1022 150 1112 123S1280 87 1400 139L1332 207C1246 176 1184 240 1097 218S976 167 901 215 822 163 860 116Z" />
              </path>
            </clipPath>
            <clipPath id="szv-helmet-corner-bottom-left" clipPathUnits="userSpaceOnUse">
              <path d="M213 459C304 414 393 485 482 456S657 416 754 467L684 543C602 513 543 573 454 557S336 516 260 561 175 511 213 459Z">
                <animate attributeName="d" dur="3.5s" repeatCount="indefinite" values="M213 459C304 414 393 485 482 456S657 416 754 467L684 543C602 513 543 573 454 557S336 516 260 561 175 511 213 459Z;M183 484C291 430 400 511 497 476S666 444 775 501L695 575C607 540 539 604 447 584S323 544 239 590 144 539 183 484Z;M213 459C304 414 393 485 482 456S657 416 754 467L684 543C602 513 543 573 454 557S336 516 260 561 175 511 213 459Z" />
              </path>
            </clipPath>
            <clipPath id="szv-helmet-corner-bottom-right" clipPathUnits="userSpaceOnUse">
              <path d="M850 454C958 409 1032 487 1123 456S1290 422 1410 476L1334 556C1245 520 1183 584 1090 565S969 517 889 568 808 508 850 454Z">
                <animate attributeName="d" dur="2.6s" repeatCount="indefinite" values="M850 454C958 409 1032 487 1123 456S1290 422 1410 476L1334 556C1245 520 1183 584 1090 565S969 517 889 568 808 508 850 454Z;M824 482C939 425 1037 514 1136 476S1305 452 1432 512L1350 591C1253 550 1193 619 1087 596S965 547 876 599 780 537 824 482Z;M850 454C958 409 1032 487 1123 456S1290 422 1410 476L1334 556C1245 520 1183 584 1090 565S969 517 889 568 808 508 850 454Z" />
              </path>
            </clipPath>
            {extraHelmetFragments.map((fragment) => (
              <clipPath id={fragment.id} key={fragment.id} clipPathUnits="userSpaceOnUse">
                <path d={fragment.path} />
              </clipPath>
            ))}
          </defs>
          <image className="szv-helmet-layer szv-helmet-layer--one" href="/images/hero1a.png" x="0" y="0" width="1600" height="900" preserveAspectRatio="none" clipPath="url(#szv-helmet-wave-one)" />
          <image className="szv-helmet-layer szv-helmet-layer--two" href="/images/hero1a.png" x="0" y="0" width="1600" height="900" preserveAspectRatio="none" clipPath="url(#szv-helmet-wave-two)" />
          <image className="szv-helmet-layer szv-helmet-layer--three" href="/images/hero1a.png" x="0" y="0" width="1600" height="900" preserveAspectRatio="none" clipPath="url(#szv-helmet-wave-three)" />
          <image className="szv-helmet-layer szv-helmet-layer--four" href="/images/hero1a.png" x="0" y="0" width="1600" height="900" preserveAspectRatio="none" clipPath="url(#szv-helmet-corner-top-left)" />
          <image className="szv-helmet-layer szv-helmet-layer--five" href="/images/hero1a.png" x="0" y="0" width="1600" height="900" preserveAspectRatio="none" clipPath="url(#szv-helmet-corner-top-right)" />
          <image className="szv-helmet-layer szv-helmet-layer--six" href="/images/hero1a.png" x="0" y="0" width="1600" height="900" preserveAspectRatio="none" clipPath="url(#szv-helmet-corner-bottom-left)" />
          <image className="szv-helmet-layer szv-helmet-layer--seven" href="/images/hero1a.png" x="0" y="0" width="1600" height="900" preserveAspectRatio="none" clipPath="url(#szv-helmet-corner-bottom-right)" />
          {extraHelmetFragments.map((fragment) => (
            <g clipPath={`url(#${fragment.id})`} key={`${fragment.id}-image`}>
              <image
                className={`szv-helmet-layer szv-helmet-layer--random szv-helmet-layer--${fragment.direction}`}
                href="/images/hero1a.png"
                height="900"
                preserveAspectRatio="none"
                style={{ '--fragment-duration': fragment.duration, '--fragment-delay': fragment.delay } as CSSProperties}
                width="1600"
                x="0"
                y="0"
              />
            </g>
          ))}
        </svg>
      </div>

      <svg className="szv-ribbons" viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-92 422C125 315 276 464 454 396s209-217 382-171c174 46 215 187 404 142s246-174 377-105c131 68 204 77 423-19v233c-173 58-299 54-411 12-151-57-211 48-392 96-181 49-281-80-428-55s-212 177-384 151c-155-24-295-45-477 48Z" />
        <path d="M-43 640c180-72 281 23 397-41 119-65 144-192 306-156 169 38 191 182 344 133 153-48 235-176 394-104 158 71 225 168 358 90 132-77 193-89 464-15v167c-199 21-316 39-435-30-130-75-206 9-351 44-156 38-260-78-408-48-159 33-177 166-347 126-146-35-245-77-422-10Z" />
        <path d="M-52 319c138 7 202-61 330-29 113 27 188 124 297 93 127-36 144-154 288-131 171 26 205 123 346 88 117-28 192-128 302-101 124 30 184 142 427 89v77c-190 57-298 51-422 15-122-35-176 59-314 86-150 29-253-71-387-63-131 8-176 120-308 96-157-30-191-116-333-79-103 27-169 39-286 22Z" />
      </svg>

    </section>
      </div>
    </section>
  );
}
