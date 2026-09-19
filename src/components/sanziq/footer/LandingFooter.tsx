import './LandingFooter.css';

const FOOTER_LINKS = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
  { label: 'Refund Policy', href: '/refund-policy' },
  { label: 'Support', href: 'mailto:support@sanziq.com' },
  { label: 'Log In', href: '/admin/login' },
] as const;

/** A deliberately minimal footer for the SANZIQ landing page. */
export function LandingFooter() {
  return (
    <footer className="szl-footer" aria-label="SANZIQ footer">
      <div className="szl-footer-inner">
        <a className="szl-footer-logo" href="#hero-section" aria-label="SANZIQ home">
          <img src="/images/logo.png" alt="SANZIQ" />
        </a>
        <nav className="szl-footer-links" aria-label="Footer navigation">
          {FOOTER_LINKS.map((link) => (
            <a key={link.label} href={link.href}>{link.label}</a>
          ))}
        </nav>
        <p className="szl-footer-copyright">© 2026 SANZIQ</p>
        <nav className="szl-footer-socials" aria-label="Social media">
          <a href="https://instagram.com/sanziq" target="_blank" rel="noreferrer">Instagram</a>
          <a href="https://linkedin.com/company/sanziq" target="_blank" rel="noreferrer">LinkedIn</a>
        </nav>
      </div>
    </footer>
  );
}
