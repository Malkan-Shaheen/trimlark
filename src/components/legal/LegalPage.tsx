import { ArrowLeft } from 'lucide-react';
import { LandingFooter } from '../sanziq/footer/LandingFooter';
import './LegalPage.css';

export type LegalPageKind = 'privacy' | 'terms' | 'refund-policy';

interface LegalSection {
  heading: string;
  paragraphs: readonly string[];
}

interface LegalPageContent {
  eyebrow: string;
  title: string;
  intro: string;
  sections: readonly LegalSection[];
}

const LEGAL_CONTENT: Record<LegalPageKind, LegalPageContent> = {
  privacy: {
    eyebrow: 'Your information',
    title: 'Privacy Policy',
    intro: 'This page explains what information SANZIQ may collect and how it may be handled when you use our website or request a profile analysis.',
    sections: [
      {
        heading: 'Information we collect',
        paragraphs: [
          'We may collect the details you submit through our forms, including your name, social profile, phone number, email address, and the content of your request.',
          'Basic technical information, such as browser type and pages visited, may also be collected to help us maintain and improve the website.',
        ],
      },
      {
        heading: 'How we use information',
        paragraphs: [
          'We use submitted information to respond to requests, prepare tailored product ideas, provide support, and improve our services. We do not sell personal information.',
        ],
      },
      {
        heading: 'Storage and sharing',
        paragraphs: [
          'Information may be processed by trusted service providers that help us operate the website and send communications. We retain information only for as long as reasonably necessary for these purposes.',
        ],
      },
      {
        heading: 'Your choices',
        paragraphs: [
          'You may ask to access, correct, or delete your personal information by contacting support@sanziq.com. We will respond in accordance with applicable requirements.',
        ],
      },
    ],
  },
  terms: {
    eyebrow: 'Using SANZIQ',
    title: 'Terms of Service',
    intro: 'These terms provide a simple overview of the rules that apply when you visit SANZIQ or use our services.',
    sections: [
      {
        heading: 'Acceptance of terms',
        paragraphs: [
          'By accessing this website or submitting a request, you agree to use the service lawfully and in accordance with these terms.',
        ],
      },
      {
        heading: 'Our services',
        paragraphs: [
          'SANZIQ helps creators explore and develop digital product ideas. Any examples, estimates, recommendations, or projected outcomes are illustrative and are not guarantees of results.',
        ],
      },
      {
        heading: 'Your responsibilities',
        paragraphs: [
          'You are responsible for providing accurate information and for ensuring that content you share does not infringe the rights of others. You may not misuse, disrupt, or attempt to gain unauthorized access to the service.',
        ],
      },
      {
        heading: 'Intellectual property',
        paragraphs: [
          'SANZIQ retains ownership of its website, branding, and original materials. Ownership and usage rights for any paid deliverables will be described in the relevant proposal or agreement.',
        ],
      },
      {
        heading: 'Changes and contact',
        paragraphs: [
          'We may update these terms as the service evolves. Questions about these terms can be sent to support@sanziq.com.',
        ],
      },
    ],
  },
  'refund-policy': {
    eyebrow: 'Purchases and cancellations',
    title: 'Refund Policy',
    intro: 'This page outlines the general approach to cancellations and refunds for SANZIQ services and digital deliverables.',
    sections: [
      {
        heading: 'Before work begins',
        paragraphs: [
          'If you cancel before work has started, you may request a full refund unless the relevant proposal or agreement states otherwise.',
        ],
      },
      {
        heading: 'Work in progress',
        paragraphs: [
          'Once work has begun, any refund will take into account the work already completed and costs already incurred. Custom strategy, research, and digital work that has been delivered may be non-refundable.',
        ],
      },
      {
        heading: 'How to request a refund',
        paragraphs: [
          'Email support@sanziq.com with your name, purchase details, and reason for the request. Eligible refunds will be returned to the original payment method within a reasonable processing period.',
        ],
      },
      {
        heading: 'Project-specific terms',
        paragraphs: [
          'If a signed proposal or service agreement contains different cancellation or refund terms, those project-specific terms will apply.',
        ],
      },
    ],
  },
};

interface LegalPageProps {
  kind: LegalPageKind;
  onOpenLogin?: () => void;
}

export function LegalPage({ kind, onOpenLogin }: LegalPageProps) {
  const content = LEGAL_CONTENT[kind];
  const sections = content.sections.map((section, index) => ({
    ...section,
    id: `section-${index + 1}-${section.heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`,
  }));

  return (
    <div className="sz-legal-page">
      <header className="sz-legal-header">
        <a className="sz-legal-logo" href="/" aria-label="SANZIQ home">
          <img src="/images/logo.png" width="445" height="160" alt="SANZIQ" />
        </a>
        <a className="sz-legal-back" href="/">
          <ArrowLeft size={17} aria-hidden="true" />
          Back to home
        </a>
      </header>

      <main className="sz-legal-main">
        <section className="sz-legal-hero">
          <p className="sz-legal-eyebrow">{content.eyebrow}</p>
          <h1>{content.title}</h1>
          <p className="sz-legal-intro">{content.intro}</p>
          <div className="sz-legal-meta">
            <span>Last updated September 22, 2026</span>
          </div>
        </section>

        <div className="sz-legal-body">
          <aside className="sz-legal-toc" aria-label={`${content.title} contents`}>
            <p>Contents</p>
            <ol>
              {sections.map((section, index) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>
                    <span>{index + 1}.</span>
                    {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </aside>

          <article className="sz-legal-content">
            {sections.map((section, index) => (
              <section id={section.id} key={section.id}>
                <h2><span>{index + 1}.</span> {section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </section>
            ))}
          </article>
        </div>
      </main>

      <LandingFooter onOpenLogin={onOpenLogin} />
    </div>
  );
}
