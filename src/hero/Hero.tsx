import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  Ghost,
  Instagram,
  LoaderCircle,
  PartyPopper,
  Sparkles,
  X,
  Youtube,
} from 'lucide-react';
import type { Platform } from '../types';
import './Hero.css';

interface HeroProps {
  onAnalyze: (username: string, platform: Platform) => void | Promise<void>;
  isLoading?: boolean;
  artworkSrc?: string;
}

type HeroStep = 'profile' | 'contact';

const DEFAULT_ARTWORK = '/images/sanziq-hero-artwork.webp';

const PLATFORMS: ReadonlyArray<{ id: Platform; label: string }> = [
  { id: 'instagram', label: 'Instagram' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'snapchat', label: 'Snapchat' },
];

function PlatformIcon({ platform }: { platform: Platform }) {
  switch (platform) {
    case 'instagram':
      return <Instagram size={18} strokeWidth={1.8} />;
    case 'youtube':
      return <Youtube size={19} strokeWidth={2} />;
    case 'snapchat':
      return <Ghost size={18} strokeWidth={1.7} />;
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

export const Hero = ({
  onAnalyze,
  isLoading = false,
  artworkSrc = DEFAULT_ARTWORK,
}: HeroProps) => {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>('instagram');
  const [username, setUsername] = useState('');
  const [inputError, setInputError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState<HeroStep>('profile');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [contactError, setContactError] = useState('');
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const submitLock = useRef(false);
  const busy = isLoading || isSubmitting;

  const showError = (message: string) => {
    setInputError(message);
    inputRef.current?.focus();
  };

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

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!phone.trim() || !email.trim()) {
      setContactError('Enter both your phone number and email address.');
      return;
    }
    setContactError('');
    setIsSuccessModalOpen(true);
  };

  const closeSuccessModal = () => {
    setIsSuccessModalOpen(false);
    setStep('profile');
    setUsername('');
    setPhone('');
    setEmail('');
  };

  useEffect(() => {
    if (!isSuccessModalOpen) return;

    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeSuccessModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSuccessModalOpen]);

  return (
    <section id="hero-section" className="szh-hero" aria-labelledby="szh-title">
      <div className="szh-inner">
        <div className="szh-layout">
          <div className="szh-content">
            <div className="szh-eyebrow">
              <Sparkles size={15} aria-hidden="true" />
              <span>Built for creators</span>
            </div>

            <h1 id="szh-title" className="szh-title">
              <span>More than views.</span>
              <span className="szh-title-accent">Your own product.</span>
            </h1>

            <p className="szh-description">
              We turn your expertise into a digital product built for your audience.
              {' '}You approve every step. We handle the rest.
            </p>

            {step === 'profile' && (
              <div id="hero-analyzer-box" className="szh-analyzer">
                <form onSubmit={handleSubmit} noValidate>
                <fieldset className="szh-platforms" disabled={busy}>
                  <legend className="szh-sr-only">Choose your platform</legend>
                  {PLATFORMS.map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      className="szh-platform"
                      aria-pressed={selectedPlatform === id}
                      onClick={() => setSelectedPlatform(id)}
                    >
                      <span className={`szh-platform-icon szh-platform-icon--${id}`} aria-hidden="true">
                        <PlatformIcon platform={id} />
                      </span>
                      <span>{label}</span>
                    </button>
                  ))}
                </fieldset>

                <div className="szh-input-row">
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
                  <button type="submit" className="szh-submit" disabled={busy} aria-busy={busy}>
                    <span>{busy ? 'Analyzing profile...' : 'Analyze My Profile'}</span>
                    {busy ? (
                      <LoaderCircle size={18} className="szh-spinner" aria-hidden="true" />
                    ) : (
                      <ArrowRight size={18} aria-hidden="true" />
                    )}
                  </button>
                </div>

                {inputError && <p id="szh-error" className="szh-error" role="alert">{inputError}</p>}
                <p className="szh-status" role="status" aria-live="polite" aria-atomic="true">
                  {busy ? 'Your profile analysis is in progress. Please wait.' : ''}
                </p>
                </form>
              </div>
            )}

            {step === 'contact' && (
              <div id="hero-analyzer-box" className="szh-contact-panel">
                <p className="szh-contact-kicker">Your profile analysis is underway.</p>
                <h2 className="szh-contact-title">Send results to:</h2>
                <form onSubmit={handleContactSubmit} className="szh-contact-form" noValidate>
                  <label className="szh-field">
                    <span>Phone number</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(event) => {
                        setPhone(event.target.value);
                        if (contactError) setContactError('');
                      }}
                      placeholder="Your phone number"
                      autoComplete="tel"
                      required
                    />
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
                  {contactError && <p className="szh-error" role="alert">{contactError}</p>}
                  <button type="submit" className="szh-submit">
                    <span>Send My Results</span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </form>
              </div>
            )}

          </div>

          <figure className="szh-visual">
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
          </figure>
        </div>
      </div>

      {isSuccessModalOpen && (
        <div className="szh-success-backdrop" onMouseDown={closeSuccessModal}>
          <div className="szh-success-modal" role="dialog" aria-modal="true" aria-labelledby="szh-success-title" onMouseDown={(event) => event.stopPropagation()}>
            <span className="szh-party-piece szh-party-piece--one" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--two" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--three" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--four" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--five" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--six" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--seven" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--eight" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--nine" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--ten" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--eleven" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--twelve" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--thirteen" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--fourteen" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--fifteen" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--sixteen" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--seventeen" aria-hidden="true" />
            <span className="szh-party-piece szh-party-piece--eighteen" aria-hidden="true" />
            <button ref={closeButtonRef} type="button" className="szh-success-close" onClick={closeSuccessModal} aria-label="Close success message">
              <X size={20} aria-hidden="true" />
            </button>
            <div className="szh-success-icon-wrap" aria-hidden="true">
              <Sparkles className="szh-success-sparkle szh-success-sparkle--left" size={25} />
              <div className="szh-success-seal"><Check size={48} strokeWidth={3} /></div>
              <Sparkles className="szh-success-sparkle szh-success-sparkle--right" size={22} />
            </div>
            <PartyPopper className="szh-success-party-icon" size={24} aria-hidden="true" />
            <h2 id="szh-success-title">Thank you! We’re reviewing your profile.</h2>
            <p>Our team will study your content, expertise, audience and market to develop a selection of digital products tailored specifically to you. We’ll contact you directly and present the customized concepts once they’re ready.</p>
            <button type="button" className="szh-success-done" onClick={closeSuccessModal}>Awesome, got it</button>
          </div>
        </div>
      )}
    </section>
  );
};
