export interface BrandAssets {
  creator: string;
  avatar: string;
  workspace: string;
}

export interface AnalysisActionOptions {
  /** Must match the ID on your EXISTING hero analyzer. */
  analyzerId?: string;
  /** Must match the ID on your EXISTING hero handle input. */
  inputId?: string;
  /** Optional alternative, e.g. opening your existing analysis modal. */
  onStartAnalysis?: () => void;
}

export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: string;
  cadence?: string;
  priceNote?: string;
  features: readonly string[];
  cta: string;
  featured?: boolean;
  badge?: string;
  /** Keep true for mockup data. Remove only after confirming your real offer. */
  isExample?: boolean;
}

export interface CreatorStory {
  id: string;
  quote: string;
  name: string;
  role: string;
  imageSrc?: string;
  imageAlt?: string;
  /** Only populate a rating for a genuine, approved customer review. */
  rating?: 1 | 2 | 3 | 4 | 5;
  /** Add verified profile URLs when a creator approves their story for publication. */
  socials?: Partial<Record<'instagram' | 'tiktok' | 'snapchat', string>>;
  isExample?: boolean;
}

export interface FooterLink {
  label: string;
  /** Omit until the actual destination exists; no broken '#' placeholders. */
  href?: string;
}

export interface FooterGroup {
  title: string;
  links: readonly FooterLink[];
}

export interface SocialLink {
  platform: 'instagram' | 'tiktok' | 'youtube' | 'linkedin' | 'x';
  href: string;
}

export interface LandingSectionsProps extends AnalysisActionOptions {
  assets?: Partial<BrandAssets>;
  plans?: readonly PricingPlan[];
  stories?: readonly CreatorStory[];
  /** If omitted, plan CTAs return to the existing hero analyzer. */
  onChoosePlan?: (planId: string) => void | Promise<void>;
  /** Real integration required. Without this, newsletter signup stays disabled. */
  onSubscribe?: (email: string) => Promise<void>;
  footerGroups?: readonly FooterGroup[];
  socialLinks?: readonly SocialLink[];
  onOpenLogin?: () => void;
  showFooter?: boolean;
  copyrightYear?: number;
}
