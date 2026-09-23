import type { FormEvent } from 'react';
import { ArrowLeft, Mail, MessageCircle, Send } from 'lucide-react';
import { LandingFooter } from '../sanziq/footer/LandingFooter';
import './ContactPage.css';

const SUPPORT_EMAIL = 'support@sanziq.com';
const WHATSAPP_NUMBER = '46708636563';

interface ContactPageProps {
  onOpenLogin?: () => void;
}

export function ContactPage({ onOpenLogin }: ContactPageProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') ?? '').trim();
    const email = String(form.get('email') ?? '').trim();
    const subject = String(form.get('subject') ?? '').trim();
    const message = String(form.get('message') ?? '').trim();
    const body = [`Name: ${name}`, `Email: ${email}`, '', message].join('\n');

    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="sz-contact-page">
      <header className="sz-contact-header">
        <a className="sz-contact-logo" href="/" aria-label="SANZIQ home">
          <img src="/images/logo.png" alt="SANZIQ" />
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
            Tell us what you need and we’ll help you find the right next step for your profile, project, or account.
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
                <small>Chat with the SANZIQ team</small>
              </span>
            </a>
          </section>

          <form className="sz-contact-form" onSubmit={handleSubmit}>
            <div className="sz-contact-form__heading">
              <p>Send a message</p>
              <span>Your email app will open with the details ready to send.</span>
            </div>

            <div className="sz-contact-form__row">
              <label>
                <span>Name</span>
                <input name="name" type="text" autoComplete="name" placeholder="Your name" required />
              </label>
              <label>
                <span>Email</span>
                <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
              </label>
            </div>

            <label>
              <span>Subject</span>
              <input name="subject" type="text" placeholder="What can we help with?" required />
            </label>

            <label>
              <span>Message</span>
              <textarea name="message" rows={6} placeholder="Share a few details about your request…" required />
            </label>

            <button type="submit">
              Send message
              <Send size={17} aria-hidden="true" />
            </button>
          </form>
        </div>
      </main>

      <LandingFooter onOpenLogin={onOpenLogin} />
    </div>
  );
}
