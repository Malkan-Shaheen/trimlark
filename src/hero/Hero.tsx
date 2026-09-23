import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  ChevronDown,
  Check,
  Instagram,
  LoaderCircle,
  X,
  Youtube,
} from 'lucide-react';
import type { Platform } from '../types';
import './Hero.css';

interface HeroProps {
  onAnalyze: (username: string, platform: Platform) => void | Promise<void>;
  isLoading?: boolean;
  artworkSrc?: string;
  initialFormMode?: boolean;
  animateOnEnter?: boolean;
  embedded?: boolean;
}

type HeroStep = 'profile' | 'contact';
type SocialBrand = Platform | 'facebook' | 'x';

const DEFAULT_ARTWORK = '/images/sanziq-hero-artwork.webp';

const PLATFORMS: ReadonlyArray<{ id: Platform; label: string }> = [
  { id: 'instagram', label: 'Instagram' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'snapchat', label: 'Snapchat' },
];

const SOCIAL_BANNER_ITEMS: ReadonlyArray<{ id: SocialBrand; label: string }> = [
  { id: 'instagram', label: 'Instagram' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'snapchat', label: 'Snapchat' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'x', label: 'X' },
  { id: 'youtube', label: 'YouTube' },
];

const COUNTRY_CODES = [
  { code: '+92', short: 'PK', label: 'Pakistan' },
  { code: '+1', short: 'US', label: 'United States / Canada' },
  { code: '+44', short: 'GB', label: 'United Kingdom' },
  { code: '+91', short: 'IN', label: 'India' },
  { code: '+971', short: 'AE', label: 'United Arab Emirates' },
  { code: '+966', short: 'SA', label: 'Saudi Arabia' },
  { code: '+61', short: 'AU', label: 'Australia' },
] as const;

function PlatformIcon({ platform }: { platform: Platform }) {
  switch (platform) {
    case 'instagram':
      return <Instagram size={18} strokeWidth={1.8} />;
    case 'youtube':
      return <Youtube size={19} strokeWidth={2} />;
    case 'snapchat':
      return <img src="/images/snap.svg" width="18" height="18" alt="" />;
    case 'tiktok':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M16.6 2h-3.4v13.6a2.9 2.9 0 1 1-2.5-2.9V9.2a6.3 6.3 0 1 0 5.9 6.3V8.7a8.2 8.2 0 0 0 4.8 1.5V6.8A4.8 4.8 0 0 1 16.6 2Z" />
        </svg>
      );
    default:
      return null;
  }
}

function SocialBannerIcon({ brand }: { brand: SocialBrand }) {
  if (brand === 'facebook') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.75l.41-3.12H13.5V7.89c0-.9.25-1.51 1.55-1.51h1.66V3.59c-.29-.04-1.27-.12-2.42-.12-2.4 0-4.05 1.47-4.05 4.17v2.24H7.5V13h2.74v8h3.26Z" /></svg>;
  }
  if (brand === 'x') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 2.25h3.37l-7.37 8.42 8.67 11.08h-6.79l-5.32-6.8-5.95 6.8H2.13l7.88-9.01L1.7 2.25h6.96l4.81 6.28 5.43-6.28Zm-1.18 17.47h1.87L7.64 4.17H5.63l12.09 15.55Z" /></svg>;
  }
  return <PlatformIcon platform={brand} />;
}

export const Hero = ({
  onAnalyze,
  isLoading = false,
  artworkSrc = DEFAULT_ARTWORK,
  initialFormMode = false,
  animateOnEnter = false,
  embedded = false,
}: HeroProps) => {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>('instagram');
  const [username, setUsername] = useState('');
  const [inputError, setInputError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDiscoveryMode, setIsDiscoveryMode] = useState(initialFormMode);
  const [step, setStep] = useState<HeroStep>('profile');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+92');
  const [isCountryPickerOpen, setIsCountryPickerOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(() => window.matchMedia('(max-width: 599px)').matches);
  const [countryMenuPosition, setCountryMenuPosition] = useState<{ top: number; left: number; width: number; maxHeight: number } | null>(null);
  const [email, setEmail] = useState('');
  const [contactError, setContactError] = useState('');
  const [isSendingResults, setIsSendingResults] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const analyzerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const submitLock = useRef(false);
  const [hasEnteredView, setHasEnteredView] = useState(!animateOnEnter);
  const countryPickerRef = useRef<HTMLDivElement>(null);
  const countryTriggerRef = useRef<HTMLButtonElement>(null);
  const countryMenuRef = useRef<HTMLDivElement>(null);
  const busy = isLoading || isSubmitting;

  const showError = (message: string) => {
    setInputError(message);
    inputRef.current?.focus();
  };

  const openProfileForm = () => {
    setStep('profile');
    setIsDiscoveryMode(true);
    window.requestAnimationFrame(() => {
      document.getElementById('hero-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => inputRef.current?.focus(), 350);
    });
  };

  useEffect(() => {
    const handleOpenProfileForm = () => openProfileForm();
    window.addEventListener('sanziq:open-profile-form', handleOpenProfileForm);
    return () => window.removeEventListener('sanziq:open-profile-form', handleOpenProfileForm);
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || submitLock.current) return;

    const cleanUsername = username.trim().replace(/^@/, '');
    if (!cleanUsername) {
      showError('Please enter your creator handle.');
      return;
    }
    if (/\s/.test(cleanUsername) || /[:/\\?#]/.test(cleanUsername)) {
      showError('Enter your handle without spaces, not a profile URL.');
      return;
    }

    setInputError('');
    submitLock.current = true;
    setIsSubmitting(true);
    try {
      await onAnalyze(cleanUsername, selectedPlatform);
      setStep('contact');
    } catch {
      setInputError('We could not start the analysis. Please try again.');
    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  };

  const handleContactSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const phoneDigits = phone.replace(/\D/g, '');
    const fullPhoneLength = countryCode.replace(/\D/g, '').length + phoneDigits.length;
    if (!phone.trim() || !email.trim()) {
      setContactError('Enter both your phone number and email address.');
      return;
    }
    if (!/^[\d\s()-]+$/.test(phone) || phoneDigits.length < 6 || phoneDigits.length > 14 || fullPhoneLength > 15) {
      setContactError('Enter a valid phone number with 6–15 digits, including the country code.');
      return;
    }
    setContactError('');
    setIsSendingResults(true);
    try {
      const endpoint = '/api/creator-lead';
      console.info('[SANZIQ lead] Submitting creator request', { endpoint, platform: selectedPlatform });
      const result = await fetch('/api/creator-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim().replace(/^@/, ''),
          platform: selectedPlatform,
          email: email.trim(),
          phone: `${countryCode}${phoneDigits}`,
        }),
      });
      const rawBody = await result.text();
      let body: { error?: string } | null = null;
      try { body = rawBody ? JSON.parse(rawBody) as { error?: string } : null; }
      catch { /* The response was not JSON; its preview is logged below. */ }
      console.info('[SANZIQ lead] API response', {
        endpoint,
        status: result.status,
        statusText: result.statusText,
        ok: result.ok,
        body: body ?? rawBody.slice(0, 300),
      });
      if (!result.ok) throw new Error(body?.error ?? 'We could not send your details. Please try again.');
      setIsSuccessModalOpen(true);
    } catch (error) {
      console.error('[SANZIQ lead] Submission failed', error);
      setContactError(error instanceof Error ? error.message : 'We could not send your details. Please try again.');
    } finally {
      setIsSendingResults(false);
    }
  };

  const closeSuccessModal = () => {
    setIsSuccessModalOpen(false);
    setIsDiscoveryMode(false);
    setStep('profile');
    setUsername('');
    setPhone('');
    setEmail('');
  };

  useEffect(() => {
    if (!isSuccessModalOpen) return;

    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeSuccessModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSuccessModalOpen]);

  useEffect(() => {
    if (!isCountryPickerOpen) return;
    const closeOnOutsidePress = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!countryPickerRef.current?.contains(target) && !countryMenuRef.current?.contains(target)) {
        setIsCountryPickerOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setIsCountryPickerOpen(false); };
    window.addEventListener('mousedown', closeOnOutsidePress);
    window.addEventListener('keydown', closeOnEscape);
    return () => { window.removeEventListener('mousedown', closeOnOutsidePress); window.removeEventListener('keydown', closeOnEscape); };
  }, [isCountryPickerOpen]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 599px)');
    const updateViewport = () => setIsMobileViewport(media.matches);
    updateViewport();
    media.addEventListener('change', updateViewport);
    return () => media.removeEventListener('change', updateViewport);
  }, []);

  useEffect(() => {
    if (!isCountryPickerOpen || !isMobileViewport) return;

    const updateMenuPosition = () => {
      const trigger = countryTriggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const edgeGap = 12;
      const width = Math.min(310, window.innerWidth - (edgeGap * 2));
      const left = Math.min(Math.max(edgeGap, rect.left), window.innerWidth - width - edgeGap);
      const top = rect.bottom + 8;
      const maxHeight = Math.max(140, window.innerHeight - top - edgeGap);
      setCountryMenuPosition({ top, left, width, maxHeight });
    };

    updateMenuPosition();
    window.addEventListener('resize', updateMenuPosition);
    window.addEventListener('scroll', updateMenuPosition, true);
    return () => {
      window.removeEventListener('resize', updateMenuPosition);
      window.removeEventListener('scroll', updateMenuPosition, true);
    };
  }, [isCountryPickerOpen, isMobileViewport]);

  useEffect(() => {
    if (!animateOnEnter || !heroRef.current) return;
    let frameId = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      frameId = window.requestAnimationFrame(() => setHasEnteredView(true));
      observer.disconnect();
    }, { threshold: 0.45 });
    observer.observe(heroRef.current);
    return () => {
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, [animateOnEnter]);

  const selectedCountry = COUNTRY_CODES.find((country) => country.code === countryCode) ?? COUNTRY_CODES[0];
  const hasContactDetails = Boolean(phone.trim() && email.trim());
  const countryMenu = (
    <div
      ref={countryMenuRef}
      className={isMobileViewport ? 'szh-country-menu szh-country-menu--portal' : 'szh-country-menu'}
      role="listbox"
      aria-label="Country calling code"
      style={isMobileViewport && countryMenuPosition ? countryMenuPosition : undefined}
    >
      {COUNTRY_CODES.map((country) => (
        <button
          type="button"
          role="option"
          aria-selected={country.code === countryCode}
          className={country.code === countryCode ? 'szh-country-option szh-country-option--selected' : 'szh-country-option'}
          key={country.code}
          onClick={() => {
            setCountryCode(country.code);
            setIsCountryPickerOpen(false);
            if (contactError) setContactError('');
          }}
        >
          <span className="szh-country-flag">{country.short}</span>
          <span>{country.label}</span>
          <strong>{country.code}</strong>
        </button>
      ))}
    </div>
  );

  return (
    <section ref={heroRef} id="creator-form-section" className={`szh-hero${embedded ? ' szh-hero--embedded' : ''}${isDiscoveryMode ? ' szh-hero--form-mode' : ''}${step === 'contact' ? ' szh-hero--contact-step' : ''}${animateOnEnter ? ' szh-hero--scroll-reveal' : ''}${hasEnteredView ? ' szh-hero--revealed' : ''}`} aria-labelledby={embedded ? undefined : 'szh-title'} aria-label={embedded ? 'Creator profile analysis form' : undefined}>
      <div className="szh-inner">
        <div className="szh-layout">
          <div className="szh-content">
            {!embedded && <>
              <div className="szh-eyebrow">
                <span>Built for creators</span>
              </div>

              <h1 id="szh-title" className="szh-title">
                <span>Turn your audience into</span>
                <span className="szh-title-accent">a digital product.</span>
              </h1>
            </>}

            <p className="szh-description">
              SANZIQ studies your expertise, content and audience, then develops a digital product your followers will genuinely want. You approve everything. We handle the rest.
            </p>

            <button type="button" className="szh-discover" onClick={openProfileForm}>
              <span>Discover My Product</span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>

            {isDiscoveryMode && step === 'profile' && (
              <div ref={analyzerRef} id="hero-analyzer-box" className="szh-analyzer">
                <form onSubmit={handleSubmit} noValidate>
                <div className="szh-input-row">
                  <fieldset className="szh-platforms" disabled={busy}>
                    <legend className="szh-sr-only">Choose your platform</legend>
                    {PLATFORMS.map(({ id, label }) => (
                      <button
                        key={id}
                        type="button"
                        className={`szh-platform-choice szh-platform-choice--${id}`}
                        aria-label={label}
                        aria-pressed={selectedPlatform === id}
                        title={label}
                        onClick={() => setSelectedPlatform(id)}
                      >
                        <span className="szh-platform-icon" aria-hidden="true"><PlatformIcon platform={id} /></span>
                      </button>
                    ))}
                  </fieldset>
                  <label htmlFor="creator-username-input" className="szh-sr-only">
                    Your {PLATFORMS.find((item) => item.id === selectedPlatform)?.label} handle
                  </label>
                  <div className={`szh-input-wrap${inputError ? ' szh-input-wrap--error' : ''}`}>
                    <input
                      ref={inputRef}
                      id="creator-username-input"
                      name="creatorHandle"
                      type="text"
                      value={username}
                      onChange={(event) => {
                        setUsername(event.target.value);
                        if (inputError) setInputError('');
                      }}
                      placeholder="@yourusername"
                      autoComplete="off"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      readOnly={busy}
                      required
                      aria-invalid={Boolean(inputError)}
                      aria-describedby={inputError ? 'szh-error' : undefined}
                    />
                  </div>
                  <button type="submit" className="szh-submit" disabled={busy || !username.trim()} aria-busy={busy}>
                    <span>{busy ? 'Analyzing profile...' : 'Analyze My Profile'}</span>
                    {busy ? (
                      <LoaderCircle size={18} className="szh-spinner" aria-hidden="true" />
                    ) : (
                      <ArrowRight size={18} aria-hidden="true" />
                    )}
                  </button>
                </div>

                {inputError && <p id="szh-error" className="szh-error" role="alert">{inputError}</p>}
                </form>
              </div>
            )}

            {isDiscoveryMode && step === 'contact' && (
              <div id="hero-analyzer-box" className="szh-contact-panel">
                <form onSubmit={handleContactSubmit} className="szh-contact-form" noValidate>
                  <div className="szh-contact-row">
                    <label className="szh-field">
                      <span>Phone number</span>
                      <div className="szh-phone-input">
                        <div className="szh-country-picker" ref={countryPickerRef}>
                          <button
                            ref={countryTriggerRef}
                            type="button"
                            className="szh-country-trigger"
                            aria-label={`${selectedCountry.label}, ${selectedCountry.code}. Change country calling code`}
                            aria-haspopup="listbox"
                            aria-expanded={isCountryPickerOpen}
                            onClick={() => setIsCountryPickerOpen((isOpen) => !isOpen)}
                          >
                            <span className="szh-country-flag">{selectedCountry.short}</span>
                            <ChevronDown size={15} aria-hidden="true" />
                          </button>
                          {isCountryPickerOpen && (
                            isMobileViewport
                              ? countryMenuPosition && createPortal(countryMenu, document.body)
                              : countryMenu
                          )}
                        </div>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(event) => {
                            setPhone(event.target.value);
                            if (contactError) setContactError('');
                          }}
                          placeholder="300 123 4567"
                          autoComplete="tel-national"
                          inputMode="tel"
                          required
                        />
                      </div>
                      <small>Choose your country code, then enter your number.</small>
                    </label>
                    <label className="szh-field">
                      <span>Email</span>
                      <input
                        type="email"
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          if (contactError) setContactError('');
                        }}
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                      />
                    </label>
                    <button type="submit" className="szh-submit" disabled={isSendingResults || !hasContactDetails} aria-busy={isSendingResults}>
                      <span>{isSendingResults ? 'Sending...' : 'Send'}</span>
                      {isSendingResults ? <LoaderCircle size={18} className="szh-spinner" aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}
                    </button>
                  </div>
                  <p className="szh-contact-note">Enter your phone and email, and we’ll send your tailored product ideas directly to you.</p>
                  {contactError && <p className="szh-error" role="alert">{contactError}</p>}
                </form>
              </div>
            )}

          </div>

          {!embedded && <figure className="szh-visual">
            <img
              className="szh-artwork"
              src={artworkSrc}
              alt="Creator portrait beside an example Content Playbook digital guide."
              width={776}
              height={800}
              loading="eager"
              decoding="async"
            />
            <figcaption className="szh-sr-only">
              Illustrative product concept, not a customer result.
            </figcaption>
          </figure>}
        </div>
      </div>

      {!embedded && <div className="szh-social-banner" aria-label="Creator platforms">
        <div className="szh-social-track">
          {[false, true].map((isDuplicate) => (
            <div className="szh-social-group" aria-hidden={isDuplicate} key={String(isDuplicate)}>
              {SOCIAL_BANNER_ITEMS.map(({ id, label }) => (
                <div className={`szh-social-item szh-social-item--${id}`} key={id} role="img" aria-label={label} title={label}>
                  <span className="szh-social-icon"><SocialBannerIcon brand={id} /></span>
                  <span className="szh-social-name">{label}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>}

      {isSuccessModalOpen && createPortal(
        <div className="szh-success-backdrop" onMouseDown={closeSuccessModal}>
          <div className="szh-success-modal" role="dialog" aria-modal="true" aria-labelledby="szh-success-title" aria-describedby="szh-success-description" onMouseDown={(event) => event.stopPropagation()}>
            <button type="button" className="szh-success-close" aria-label="Close confirmation" onClick={closeSuccessModal}>
              <X size={18} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <div className="szh-success-icon-wrap" aria-hidden="true">
              <div className="szh-success-seal"><Check size={32} strokeWidth={2.6} /></div>
            </div>
            <span className="szh-success-eyebrow">Request received</span>
            <h2 id="szh-success-title">Thank you! We’re reviewing your profile.</h2>
            <p id="szh-success-description">Our team will review your content, audience and market opportunities. We’ll contact you with tailored digital product concepts as soon as they’re ready.</p>
            <button type="button" className="szh-success-done" onClick={closeSuccessModal} autoFocus>
              <span>Awesome, got it</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
      , document.body)}
    </section>
  );
};
