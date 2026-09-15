# SANZIQ Hero replacement

## Install in your existing project

1. Replace the existing Hero component with `Hero.tsx` (use the .tsx extension).
2. Put `Hero.css` in the same directory as `Hero.tsx`.
3. Copy `public/images/sanziq-hero-artwork.webp` into your application's existing
   `public/images/` directory. Its browser URL should be
   `/images/sanziq-hero-artwork.webp`.

Example structure (keep your actual component directory):

    src/
      types.ts                      # existing file; do not replace
      components/
        Hero.tsx
        Hero.css
    public/
      images/
        sanziq-hero-artwork.webp

Keep the existing `../types` import path unless your Hero lives somewhere else.
The component continues to use your existing React and lucide-react packages.
Do not add the old broad JSX or react/jsx-runtime declaration overrides.

## Existing usage remains valid

    <Hero onAnalyze={handleAnalyze} isLoading={isLoading} />

`onAnalyze` receives `(cleanUsername, selectedPlatform)`. It may return `void`
or a Promise. The callback's return value is not treated as analysis data.
If it does not return its in-flight Promise, continue passing the existing
`isLoading` prop while analysis is pending.

For an alternative asset path:

    <Hero
      onAnalyze={handleAnalyze}
      isLoading={isLoading}
      artworkSrc="/your-custom-path/hero-artwork.webp"
    />

The artwork is the isolated right-hand illustration from the approved visual.
It is intentionally a single raster asset, not independently editable portrait,
book-cover, badge, and handwriting layers. The headline, description, selector,
input, button, and validation/loading messages are all real React/HTML elements.
To change the text printed inside the illustrated book, replace the artwork.

## Styling and integration

- The existing site header/navigation is not included or modified.
- Existing anchor IDs are retained: `hero-section`, `hero-analyzer-box`, and
  `creator-username-input`.
- `Hero.css` is scoped with `szh-` classes and does not depend on Tailwind.
- The first CSS line loads Inter and Playfair Display from Google Fonts. Remove
  that line when your application already loads the same fonts, or replace it
  with your existing font-loading setup. System fallbacks remain available.
- Desktop top spacing defaults to 144px to suit the existing hero's header
  spacing. Adjust `--szh-top-space` (including its responsive overrides) if
  your header is already part of normal document flow.
- The image path assumes a root-hosted application; use `artworkSrc` for a
  different deployment base path.
- The CTA uses a deeper gold than the reference for readable white text.
- Keep the supplied no-cost/IP-ownership copy only if it accurately describes
  your offering.

## Behavior changes

Removed mouse parallax, floating comment cards, additional planner, benefit
row, repeated annotations, shimmer, and simulated percentage completion.
The illustration is shown as one cohesive visual from the approved mockup.

Retained Instagram as the initial selection, handle trimming, removal of one
leading @, and the onAnalyze callback arguments. Added rejection of blank,
whitespace-containing, and URL-like input; accessible error/status messages;
pending-request locking; and a recoverable callback-rejection message.

The loading indicator is indeterminate. It does not claim a completion
percentage without real backend progress.

## Checks performed

The component transpiled successfully and rendered in an isolated React 18.2
harness. Layouts at 320, 390, 430, 599, 600, 768, 1024, 1100, 1152, 1280, 1440,
and 1656 pixels were checked for horizontal overflow. Desktop and mobile
renders were visually inspected. Validation, platform selection, normalized
callback arguments, pending-request locking, callback rejection, parent-driven
loading, and reduced-motion behavior passed the isolated checks.

The harness used SVG substitutes for the lucide icons and system font fallbacks
because the project's packages and remote Google Fonts were not available.
Only the supplied component was available: a full project type-check,
application production build, integration with the real header, and live backend
analysis were not run.
