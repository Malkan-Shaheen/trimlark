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
      <nav className="szl-footer-links" aria-label="Footer navigation">
        {FOOTER_LINKS.map((link) => (
          <a key={link.label} href={link.href}>{link.label}</a>
        ))}
      </nav>
    </footer>
  );
}
