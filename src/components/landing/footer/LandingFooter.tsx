import { Instagram } from 'lucide-react';
import './LandingFooter.css';

const FOOTER_LINKS = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
  { label: 'Refund Policy', href: '/refund-policy' },
  { label: 'Support', href: '/contact' },
] as const;

interface LandingFooterProps {
  onOpenLogin?: () => void;
}

/** A deliberately minimal footer for the Trimlark landing page. */
export function LandingFooter({ onOpenLogin }: LandingFooterProps) {
  return (
    <footer className="szl-footer" aria-label="Trimlark footer">
      <div className="szl-footer-inner">
        <a className="szl-footer-logo" href="/" aria-label="Trimlark home">
          <img src="/images/logo.png" width="445" height="160" alt="Trimlark" loading="lazy" decoding="async" />
        </a>
        <nav className="szl-footer-links" aria-label="Footer navigation">
          {FOOTER_LINKS.map((link) => (
            <a key={link.label} href={link.href}>{link.label}</a>
          ))}
          <button type="button" onClick={onOpenLogin}>Log In</button>
        </nav>
        <p className="szl-footer-copyright">© 2026 Trimlark. Concept project.</p>
        <nav className="szl-footer-socials" aria-label="Social media">
          <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Trimlark on Instagram" title="Instagram">
            <Instagram size={19} strokeWidth={1.9} aria-hidden="true" />
          </a>
          <a href="https://www.tiktok.com/" target="_blank" rel="noreferrer" aria-label="Trimlark on TikTok" title="TikTok">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M16.6 2h-3.4v13.6a2.9 2.9 0 1 1-2.5-2.9V9.2a6.3 6.3 0 1 0 5.9 6.3V8.7a8.2 8.2 0 0 0 4.8 1.5V6.8A4.8 4.8 0 0 1 16.6 2Z" />
            </svg>
          </a>
        </nav>
      </div>
    </footer>
  );
}
