# Orbital Portrait

Animated React/Next.js portrait effect for a transparent PNG. It samples the PNG's real alpha outline for moving edge particles and layers animated SVG orbits around the subject.

## Install

Copy `OrbitalPortrait.tsx` and `OrbitalPortrait.module.css` into your components folder. No package is required.

Place your transparent image in `public`, for example:

```text
public/person.png
```

Then use:

```tsx
import OrbitalPortrait from "@/components/OrbitalPortrait";

export default function Hero() {
  return (
    <section style={{ background: "#f8f5ee", overflow: "hidden" }}>
      <OrbitalPortrait
        src="/person.png"
        alt="Creator portrait"
        particleColor="#b8ff19"
      />
    </section>
  );
}
```

## Important

- The portrait must be a real transparent PNG/WebP with alpha transparency.
- Keep the image on the same domain. Canvas alpha sampling cannot read a cross-origin image unless that server supplies correct CORS headers.
- The component is responsive and limits device-pixel ratio for performance.
- Change the component's width through a wrapper or `className`.
- Motion automatically reduces for users who request reduced motion.

## Tuning

- Edge particle quantity: change `560` in `OrbitalPortrait.tsx`.
- Maximum particle distance from the silhouette: change `28` in the draw loop.
- Orbit shapes: edit `PATHS`.
- Orbit durations: edit `duration` inside the SVG particle maps.
