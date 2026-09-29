import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  CircleAlert,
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
}

type HeroStep = 'profile' | 'contact';

const PLATFORMS: ReadonlyArray<{ id: Platform; label: string }> = [
  { id: 'instagram', label: 'Instagram' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'snapchat', label: 'Snapchat' },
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BLOCKED_LEAD_EMAILS_KEY = 'sanziq-blocked-lead-emails';
const LEGACY_ACTIVE_LEAD_EMAILS_KEY = 'sanziq-active-lead-emails';

const readBlockedLeadEmails = () => {
  try {
    const current: unknown = JSON.parse(window.localStorage.getItem(BLOCKED_LEAD_EMAILS_KEY) ?? '[]');
    const legacy: unknown = JSON.parse(window.localStorage.getItem(LEGACY_ACTIVE_LEAD_EMAILS_KEY) ?? '[]');
    return [...new Set([...(Array.isArray(current) ? current : []), ...(Array.isArray(legacy) ? legacy : [])]
      .filter((value): value is string => typeof value === 'string')
      .map((value) => value.trim().toLowerCase()))];
  } catch { return []; }
};

const hasTemporaryBlockedLeadEmail = (email: string) => readBlockedLeadEmails().includes(email.trim().toLowerCase());

const rememberBlockedLeadEmail = (email: string) => {
  const emails = new Set(readBlockedLeadEmails());
  emails.add(email.trim().toLowerCase());
  window.localStorage.setItem(BLOCKED_LEAD_EMAILS_KEY, JSON.stringify([...emails]));
};

function getPhoneFormatError(phone: string, countryCode: string) {
  const trimmedPhone = phone.trim();
  if (!trimmedPhone) return '';
  if (!/^[\d\s()-]+$/.test(trimmedPhone)) {
    return 'Phone number can only contain digits, spaces, parentheses, or hyphens.';
  }

  const localDigits = trimmedPhone.replace(/\D/g, '');
  const totalDigits = countryCode.replace(/\D/g, '').length + localDigits.length;
  if (localDigits.length < 6) return 'Phone number is too short.';
  if (localDigits.length > 14 || totalDigits > 15) return 'Phone number is too long.';
  return '';
}

function getEmailFormatError(email: string) {
  const trimmedEmail = email.trim();
  if (!trimmedEmail) return '';
  if (trimmedEmail.length > 254 || !EMAIL_PATTERN.test(trimmedEmail)) {
    return 'Enter a valid email address, such as name@example.com.';
  }
  return '';
}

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

export const Hero = ({ onAnalyze }: HeroProps) => {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>('instagram');
  const [username, setUsername] = useState('');
  const [inputError, setInputError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDiscoveryMode, setIsDiscoveryMode] = useState(true);
  const [step, setStep] = useState<HeroStep>('profile');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+92');
  const [isCountryPickerOpen, setIsCountryPickerOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(() => window.matchMedia('(max-width: 599px)').matches);
  const [countryMenuPosition, setCountryMenuPosition] = useState<{ top: number; left: number; width: number; maxHeight: number } | null>(null);
  const [email, setEmail] = useState('');
  const [hasEditedPhone, setHasEditedPhone] = useState(false);
  const [hasEditedEmail, setHasEditedEmail] = useState(false);
  const [contactError, setContactError] = useState('');
  const [contactToastId, setContactToastId] = useState(0);
  const [isContactToastExiting, setIsContactToastExiting] = useState(false);
  const [isSendingResults, setIsSendingResults] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const analyzerRef = useRef<HTMLDivElement>(null);
  const submitLock = useRef(false);
  const countryPickerRef = useRef<HTMLDivElement>(null);
  const countryTriggerRef = useRef<HTMLButtonElement>(null);
  const countryMenuRef = useRef<HTMLDivElement>(null);
  const contactToastExitTimerRef = useRef<number | null>(null);
  const contactToastRemoveTimerRef = useRef<number | null>(null);
  const busy = isSubmitting;
  const phoneFormatError = hasEditedPhone ? getPhoneFormatError(phone, countryCode) : '';
  const emailFormatError = hasEditedEmail ? getEmailFormatError(email) : '';

  const showError = (message: string) => {
    setInputError(message);
    inputRef.current?.focus();
  };

  const showContactError = (message: string) => {
    setIsContactToastExiting(false);
    setContactError(message);
    setContactToastId((currentId) => currentId + 1);
  };

  const dismissContactError = () => {
    if (!contactError || isContactToastExiting) return;
    if (contactToastExitTimerRef.current) window.clearTimeout(contactToastExitTimerRef.current);
    if (contactToastRemoveTimerRef.current) window.clearTimeout(contactToastRemoveTimerRef.current);
    setIsContactToastExiting(true);
    contactToastRemoveTimerRef.current = window.setTimeout(() => setContactError(''), 300);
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
    setHasEditedPhone(true);
    setHasEditedEmail(true);
    if (!phone.trim() || !email.trim()) {
      showContactError('Enter both your phone number and email address.');
      return;
    }
    const phoneError = getPhoneFormatError(phone, countryCode);
    const emailError = getEmailFormatError(email);
    if (phoneError || emailError) {
      showContactError(phoneError || emailError);
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (hasTemporaryBlockedLeadEmail(normalizedEmail)) {
      showContactError('You recently sent a request. Please wait until we contact you. This may take 2–4 working days.');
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
          email: normalizedEmail,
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
      rememberBlockedLeadEmail(normalizedEmail);
      setIsSuccessModalOpen(true);
    } catch (error) {
      console.error('[SANZIQ lead] Submission failed', error);
      showContactError(error instanceof Error ? error.message : 'We could not send your details. Please try again.');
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
    setHasEditedPhone(false);
    setHasEditedEmail(false);
    setContactError('');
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
    if (!contactError) return;
    setIsContactToastExiting(false);
    contactToastExitTimerRef.current = window.setTimeout(() => setIsContactToastExiting(true), 4700);
    contactToastRemoveTimerRef.current = window.setTimeout(() => setContactError(''), 5000);
    return () => {
      if (contactToastExitTimerRef.current) window.clearTimeout(contactToastExitTimerRef.current);
      if (contactToastRemoveTimerRef.current) window.clearTimeout(contactToastRemoveTimerRef.current);
    };
  }, [contactError, contactToastId]);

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

  const selectedCountry = COUNTRY_CODES.find((country) => country.code === countryCode) ?? COUNTRY_CODES[0];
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
    <section id="creator-form-section" className={`szh-hero szh-hero--embedded${isDiscoveryMode ? ' szh-hero--form-mode' : ''}${step === 'contact' ? ' szh-hero--contact-step' : ''}`} aria-label="Creator profile analysis form">
      <div className="szh-inner">
        <div className="szh-layout">
          <div className="szh-content">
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
                  <button type="submit" className="szh-submit szh-submit--pill" disabled={busy || !username.trim()} aria-busy={busy}>
                    <span className="szh-submit-label--desktop">{busy ? 'Analyzing profile...' : 'Analyze My Profile'}</span>
                    <span className="szh-submit-label--mobile">{busy ? 'Analyzing...' : 'Analyze'}</span>
                    <span className="szh-submit-pill" aria-hidden="true">
                      {busy ? (
                        <LoaderCircle size={16} className="szh-spinner" />
                      ) : (
                        <img src="/images/send.png" width="16" height="16" alt="" />
                      )}
                    </span>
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
                    <label className={`szh-field${phoneFormatError ? ' szh-field--invalid' : ''}`}>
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
                          }}
                          placeholder="300 123 4567"
                          autoComplete="tel-national"
                          inputMode="tel"
                          maxLength={24}
                          required
                          aria-invalid={Boolean(phoneFormatError)}
                          aria-describedby={phoneFormatError && contactError ? 'szh-contact-toast-message' : undefined}
                        />
                      </div>
                      <small>Choose your country code, then enter your number.</small>
                    </label>
                    <label className={`szh-field${emailFormatError ? ' szh-field--invalid' : ''}`}>
                      <span>Email</span>
                      <input
                        type="email"
                          value={email}
                          onChange={(event) => {
                            setEmail(event.target.value);
                          }}
                          placeholder="you@example.com"
                          autoComplete="email"
                          maxLength={254}
                          required
                          aria-invalid={Boolean(emailFormatError)}
                          aria-describedby={emailFormatError && contactError ? 'szh-contact-toast-message' : undefined}
                        />
                    </label>
                    <button type="submit" className="szh-submit szh-submit--pill" disabled={isSendingResults} aria-busy={isSendingResults}>
                      <span>{isSendingResults ? 'Sending...' : 'Send'}</span>
                      <span className="szh-submit-pill" aria-hidden="true">
                        {isSendingResults ? (
                          <LoaderCircle size={16} className="szh-spinner" />
                        ) : (
                          <img src="/images/send.png" width="16" height="16" alt="" />
                        )}
                      </span>
                    </button>
                  </div>
                  <p className="szh-contact-note">Enter your phone and email, and we’ll send your tailored product ideas directly to you.</p>
                </form>
              </div>
            )}

          </div>

        </div>
      </div>

      {contactError && createPortal(
        <div className={`szh-error-toast${isContactToastExiting ? ' szh-error-toast--exiting' : ''}`} role="alert" aria-live="assertive" aria-atomic="true" key={contactToastId}>
          <span className="szh-error-toast__icon" aria-hidden="true">
            <CircleAlert size={20} strokeWidth={2.2} />
          </span>
          <div className="szh-error-toast__content">
            <strong>Check your details</strong>
            <p id="szh-contact-toast-message">{contactError}</p>
          </div>
          <button type="button" className="szh-error-toast__close" aria-label="Dismiss error" onClick={dismissContactError}>
            <X size={16} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      , document.body)}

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
