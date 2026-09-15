import type { BrandAssets, CreatorStory, FooterGroup, PricingPlan } from './types';

export const DEFAULT_ASSETS: BrandAssets = {
  creator: '/images/sanziq/creator-portrait.webp',
  avatar: '/images/sanziq/creator-avatar.webp',
  workspace: '/images/sanziq/creator-workspace.webp',
};

// These reproduce the DESIGN'S sample plans. They are not verified SANZIQ prices.
export const EXAMPLE_PLANS: readonly PricingPlan[] = [
  {
    id: 'free',
    name: 'Free Forever',
    description: 'Explore your opportunities.',
    price: '$0',
    priceNote: 'No credit card required',
    features: [
      'Audience analysis',
      'Product idea recommendations',
      'Sample product outline',
    ],
    cta: 'Get Started',
    isExample: true,
  },
  {
    id: 'creator-plus',
    name: 'Creator Plus',
    description: 'Turn ideas into income.',
    price: '$30',
    cadence: '/month',
    features: [
      'Everything in Free',
      'Full product creation & design',
      'Checkout & delivery setup',
      'Ongoing strategy & support',
    ],
    cta: 'Analyze My Profile',
    featured: true,
    badge: 'Featured plan',
    isExample: true,
  },
];

// The supplied portraits are paired with illustrative product scenarios, not
// fabricated testimonials. Add approved social URLs before publishing them.
export const EXAMPLE_STORIES: readonly CreatorStory[] = [
  {
    id: 'content-creator',
    quote: 'Your most-requested content could become your next product. Imagine your planning process, favorite prompts, and creative routines in one beautifully branded toolkit.',
    name: 'The content creator',
    role: 'Example idea: a content planning toolkit',
    imageSrc: '/reviews/1.jpg',
    imageAlt: 'Creator portrait',
    isExample: true,
  },
  {
    id: 'educator',
    quote: 'Turn the questions your audience asks every week into a practical guide. Bring your knowledge, keep your voice, and give your followers a clear next step.',
    name: 'The expert educator',
    role: 'Example idea: a step-by-step digital guide',
    imageSrc: '/reviews/2.jpg',
    imageAlt: 'Creator portrait',
    isExample: true,
  },
  {
    id: 'fitness-creator',
    quote: 'Your practical routines can become a focused program that gives your audience a simple way to follow along, stay consistent, and make progress.',
    name: 'The fitness creator',
    role: 'Example idea: a guided training plan',
    imageSrc: '/reviews/3.jpg',
    imageAlt: 'Creator portrait',
    isExample: true,
  },
  {
    id: 'lifestyle-creator',
    quote: 'The recommendations and rituals your followers save could become a beautiful resource they can return to whenever they need inspiration.',
    name: 'The lifestyle creator',
    role: 'Example idea: a curated lifestyle guide',
    imageSrc: '/reviews/4.jpg',
    imageAlt: 'Creator portrait',
    isExample: true,
  },
  {
    id: 'business-creator',
    quote: 'Package the systems behind your work into useful templates and clear frameworks, so your audience can put your expertise into action.',
    name: 'The business creator',
    role: 'Example idea: a creator business toolkit',
    imageSrc: '/reviews/5.jpg',
    imageAlt: 'Creator portrait',
    isExample: true,
  },
];

export const DEFAULT_FOOTER_GROUPS: readonly FooterGroup[] = [
  {
    title: 'Product',
    links: [
      { label: 'How It Works', href: '#how-it-works' },
      { label: 'What You Get', href: '#what-you-get' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Creator Stories', href: '#creator-stories' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us' },
      { label: 'Our Mission' },
      { label: 'Careers' },
      { label: 'Contact' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Creator Guides' },
      { label: 'Help Center' },
      { label: 'Terms of Service' },
      { label: 'Privacy Policy' },
    ],
  },
];
