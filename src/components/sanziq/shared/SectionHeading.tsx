import type { ReactNode } from 'react';

interface Props {
  id: string;
  eyebrow: string;
  children: ReactNode;
  description?: string;
}

export function SectionHeading({ id, eyebrow, children, description }: Props) {
  return (
    <header className="szl-section-heading">
      <p className="szl-eyebrow">{eyebrow}</p>
      <h2 id={id} className="szl-heading">{children}</h2>
      {description && <p className="szl-section-description">{description}</p>}
    </header>
  );
}
