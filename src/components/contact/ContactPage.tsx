import { useState, type FormEvent } from 'react';
import { ArrowLeft, LoaderCircle, Mail, MessageCircle, Send } from 'lucide-react';
import { LandingFooter } from '../landing/footer/LandingFooter';
import './ContactPage.css';

const SUPPORT_EMAIL = 'hello@trimlark.example';
const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER ?? '').replace(/\D/g, '');

interface ContactPageProps {
  onOpenLogin?: () => void;
}

export function ContactPage({ onOpenLogin }: ContactPageProps) {
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitStatus === 'submitting') return;

    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const details = {
      name: String(form.get('name') ?? '').trim(),
      email: String(form.get('email') ?? '').trim(),
      subject: String(form.get('subject') ?? '').trim(),
      message: String(form.get('message') ?? '').trim(),
    };

    setSubmitStatus('submitting');
    setFeedback('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(details),
      });
      const result = await response.json().catch(() => null) as { error?: string } | null;

      if (!response.ok) throw new Error(result?.error ?? 'We could not send your message. Please try again.');

      formElement.reset();
      setSubmitStatus('success');
      setFeedback('Thank you - your message has been sent. Please check your inbox for confirmation.');
    } catch (error) {
      setSubmitStatus('error');
      setFeedback(error instanceof Error ? error.message : 'We could not send your message. Please try again.');
    }
  };

  return (
    <div className="sz-contact-page">
      <header className="sz-contact-header">
        <a className="sz-contact-logo" href="/" aria-label="Trimlark home">
          <img src="/images/logo.png" width="445" height="160" alt="Trimlark" />
        </a>
        <a className="sz-contact-back" href="/">
          <ArrowLeft size={17} aria-hidden="true" />
          Back to home
        </a>
      </header>

      <main className="sz-contact-main">
        <section className="sz-contact-intro">
          <p className="sz-contact-eyebrow">Support</p>
          <h1>How can we help?</h1>
          <p>
            Tell us what you need and we’ll help you find the right next step for your footage, edits, or account.
          </p>
        </section>

        <div className="sz-contact-layout">
          <section className="sz-contact-options" aria-label="Contact options">
            <a className="sz-contact-option" href={`mailto:${SUPPORT_EMAIL}`}>
              <span className="sz-contact-option__icon"><Mail aria-hidden="true" /></span>
              <span>
                <strong>Email support</strong>
                <small>{SUPPORT_EMAIL}</small>
              </span>
            </a>
            <a
              className="sz-contact-option"
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noreferrer"
            >
              <span className="sz-contact-option__icon"><MessageCircle aria-hidden="true" /></span>
              <span>
                <strong>WhatsApp</strong>
                <small>Chat with the Trimlark team</small>
              </span>
            </a>
          </section>

          <form className="sz-contact-form" onSubmit={handleSubmit}>
            <div className="sz-contact-form__heading">
              <p>Send a message</p>
              <span>Share the details below and our support team will reply by email.</span>
            </div>

            <div className="sz-contact-form__row">
              <label>
                <span>Name</span>
                <input name="name" type="text" autoComplete="name" placeholder="Your name" minLength={2} maxLength={80} required />
              </label>
              <label>
                <span>Email</span>
                <input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required />
              </label>
            </div>

            <label>
              <span>Subject</span>
              <input name="subject" type="text" placeholder="What can we help with?" minLength={3} maxLength={120} required />
            </label>

            <label>
              <span>Message</span>
              <textarea name="message" rows={6} placeholder="Share a few details about your request…" minLength={10} maxLength={4000} required />
            </label>

            <button type="submit" disabled={submitStatus === 'submitting'} aria-busy={submitStatus === 'submitting'}>
              {submitStatus === 'submitting' ? 'Sending…' : 'Send message'}
              {submitStatus === 'submitting'
                ? <LoaderCircle className="sz-contact-form__spinner" size={17} aria-hidden="true" />
                : <Send size={17} aria-hidden="true" />}
            </button>

            <div className="sz-contact-form__feedback" aria-live="polite" aria-atomic="true">
              {feedback && <p className={`sz-contact-form__status sz-contact-form__status--${submitStatus}`}>{feedback}</p>}
            </div>
          </form>
        </div>
      </main>

      <LandingFooter onOpenLogin={onOpenLogin} />
    </div>
  );
}
