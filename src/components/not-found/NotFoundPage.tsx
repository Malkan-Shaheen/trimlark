import { ArrowLeft, ArrowRight } from 'lucide-react';
import { LandingFooter } from '../landing/footer/LandingFooter';
import './NotFoundPage.css';

interface NotFoundPageProps {
  onOpenLogin?: () => void;
}

export function NotFoundPage({ onOpenLogin }: NotFoundPageProps) {
  return (
    <div className="sz-not-found-page">
      <header className="sz-not-found-header">
        <a className="sz-not-found-logo" href="/" aria-label="Trimlark home">
          <img src="/images/logo.png" width="445" height="160" alt="Trimlark" />
        </a>
        <a className="sz-not-found-back" href="/">
          <ArrowLeft size={17} aria-hidden="true" />
          Back to home
        </a>
      </header>

      <main className="sz-not-found-main">
        <div className="sz-not-found-art" aria-hidden="true">
          <span>404</span>
          <svg viewBox="0 0 200 200" focusable="false">
            {[0, 60, 120, 180, 240, 300].map((rotation) => (
              <g transform={`rotate(${rotation} 100 100)`} key={rotation}>
                <path d="M 118,22 C 150,26 182,50 192,80 L 148,92 C 140,70 126,45 118,22 Z" />
              </g>
            ))}
          </svg>
        </div>

        <section className="sz-not-found-content" aria-labelledby="not-found-title">
          <p className="sz-not-found-eyebrow">Page not found</p>
          <h1 id="not-found-title">This page took a different turn.</h1>
          <p className="sz-not-found-copy">
            The page you're looking for may have moved or no longer exists. Let's get you back to Trimlark.
          </p>
          <div className="sz-not-found-actions">
            <a className="sz-not-found-primary" href="/">
              Go to homepage
              <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a className="sz-not-found-secondary" href="/contact">Contact support</a>
          </div>
        </section>
      </main>

      <LandingFooter onOpenLogin={onOpenLogin} />
    </div>
  );
}
