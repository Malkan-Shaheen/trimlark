'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Instagram, Linkedin, LoaderCircle, Youtube } from 'lucide-react';
import type { FooterGroup, SocialLink } from '../types';
import { FooterShader } from './FooterShader';
import './LandingFooter.css';

interface Props {
  groups: readonly FooterGroup[];
  socialLinks: readonly SocialLink[];
  onSubscribe?: (email: string) => Promise<void>;
  copyrightYear: number;
}

function SocialIcon({ platform }: { platform: SocialLink['platform'] }) {
  switch (platform) {
    case 'instagram': return <Instagram size={17} aria-hidden="true" />;
    case 'youtube': return <Youtube size={18} aria-hidden="true" />;
    case 'linkedin': return <Linkedin size={17} aria-hidden="true" />;
    case 'tiktok': return <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 2h-3.4v13.6a2.9 2.9 0 1 1-2.5-2.9V9.2a6.3 6.3 0 1 0 5.9 6.3V8.7a8.2 8.2 0 0 0 4.8 1.5V6.8A4.8 4.8 0 0 1 16.6 2Z" /></svg>;
    case 'x': return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m4 3 16 18h-5L3 3h5l13 18M20 3 4 21" /></svg>;
  }
}

export function LandingFooter({ groups, socialLinks, onSubscribe, copyrightYear }: Props) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'pending' | 'success' | 'error'>('idle');
  const lock = useRef(false);
  const fieldId = useId();
  const hintId = `${fieldId}-hint`;
  const statusId = `${fieldId}-status`;

  const subscribe = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!onSubscribe || lock.current) return;
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    lock.current = true;
    setState('pending');
    try {
      // The parent MUST reject this promise if the actual subscription fails.
      await onSubscribe(email.trim());
      setEmail('');
      setState('success');
    } catch {
      setState('error');
    } finally {
      lock.current = false;
    }
  };

  return (
    <footer className="szl-footer" aria-label="SANZIQ footer">
      <FooterShader />
      <div className="szl-container">
        <div className="szl-footer-top" data-szl-reveal>
          <div className="szl-footer-brand" data-szl-reveal>
            <span className="szl-wordmark">SANZIQ<span>.</span></span>
            <p>Turn your expertise<br />into what&apos;s next.</p>
            {socialLinks.length > 0 && <div className="szl-social-links">{socialLinks.map((link) => <a key={link.platform} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`SANZIQ on ${link.platform === 'x' ? 'X' : link.platform}`}><SocialIcon platform={link.platform} /></a>)}</div>}
          </div>
          <nav className="szl-footer-navigation" data-szl-reveal aria-label="Footer navigation">
            {groups.map((group) => <div className="szl-footer-group" key={group.title}>
              <h2>{group.title}</h2>
              <ul>{group.links.map((link) => <li key={link.label}>{link.href ? <a href={link.href}>{link.label}</a> : <span>{link.label}</span>}</li>)}</ul>
            </div>)}
          </nav>
          <div className="szl-newsletter" data-szl-reveal>
            <h2>Join our newsletter</h2>
            <form onSubmit={(event) => void subscribe(event)}>
              <label className="szl-sr-only" htmlFor={fieldId}>Your email address</label>
              <div className="szl-newsletter-input">
                <input id={fieldId} name="email" type="email" autoComplete="email" value={email} placeholder="Enter your email" onChange={(event) => { setEmail(event.target.value); if (state !== 'pending') setState('idle'); }} required disabled={!onSubscribe} readOnly={state === 'pending'} aria-describedby={`${hintId} ${statusId}`} />
                <button type="submit" disabled={!onSubscribe || state === 'pending'} aria-label="Subscribe to the newsletter" aria-busy={state === 'pending'}>{state === 'pending' ? <LoaderCircle className="szl-spinner" size={16} aria-hidden="true" /> : state === 'success' ? <Check size={17} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}</button>
              </div>
              <p id={hintId} className="szl-newsletter-hint">{onSubscribe ? 'Get creator tips, product ideas, and growth strategies straight to your inbox.' : 'Newsletter signups are opening soon.'}</p>
              <p id={statusId} className={`szl-newsletter-status${state === 'error' ? ' szl-newsletter-status--error' : ''}`} role="status" aria-live="polite">{state === 'pending' ? 'Subscribing...' : state === 'success' ? "You're subscribed. Thanks for joining us!" : state === 'error' ? "We couldn't subscribe you. Please try again." : ''}</p>
            </form>
          </div>
        </div>
        <div className="szl-footer-bottom"><p>&copy; {copyrightYear} SANZIQ. All rights reserved.</p><p>Built for creators, by people who get it.</p></div>
      </div>
    </footer>
  );
}
