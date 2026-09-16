**Findings**

- [P1] Browser-rendered comparison is unavailable.
  Location: How It Works section.
  Evidence: the source visual is the two user-provided Metapic reference screenshots in this conversation; no cloud or in-app browser is available in this workspace to capture the rebuilt scroll-pinned implementation.
  Impact: the desktop composition and responsive breakpoints cannot be compared visually at matching viewport dimensions.
  Fix: capture the section in a browser, compare it beside the supplied references, then refine any spacing, crop, or visual-density differences.

**Open Questions**

- The supplied `public/images/hand.png` includes the physical phone and hand. The implementation overlays the HTML phone screen only within its display area so the background and copy can animate independently.

**Implementation Checklist**

1. Open the landing page at a desktop viewport and capture the How It Works section.
2. Check the central phone crop, scroll scrub timing, and four surrounding step cards against the reference’s visual balance.
3. Repeat at mobile width and verify the stacked cards remain readable.

**Follow-up Polish**

- Replace the central image with a supplied or approved hand-held-phone asset for closer visual fidelity.

## Comparison record

- Source visual truth: two user-provided reference screenshots in the current conversation (Metapic-style centered-phone composition).
- Implementation screenshot: unavailable; browser capture is blocked in this environment.
- Target viewport: desktop landscape; exact source dimensions unavailable.
- State: initial section view.
- Full-view comparison: blocked because no browser-rendered implementation screenshot could be captured.
- Focused-region comparison: blocked for the same reason.
- Primary interactions tested: TypeScript static check only (`npm run lint` passed); browser interactions, including the GSAP ScrollTrigger sequence, could not be tested.
- Console errors checked: blocked; no browser surface available.

final result: blocked
