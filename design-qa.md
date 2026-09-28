# Design QA - Mobile hand video compositor fix

## Comparison target

- Source visual truth: user-provided 465 x 692 mobile screenshot attached in the current conversation; the client did not expose a local filesystem path.
- Implementation screenshot: `D:\sanziq\video-canvas-final-465x692.png`.
- Viewport: 465 x 692 CSS px.
- Source and implementation pixels: 465 x 692 at the displayed 1x comparison size.
- Density normalization: identical viewport and screenshot dimensions; no resizing was needed.
- State: hero-to-Steps transition at `scrollY = 588`, with the hand entering the Steps section and playback active.

## Full-view comparison evidence

The source screenshot shows a second pale-blue rounded video rectangle extending roughly 45 px above the phone bezel. The final implementation preserves the same transition composition—black aperture at the top, social marquee, four Steps cards, centered hand, and WhatsApp control—but the moving content is visible only inside the physical phone screen.

## Focused-region comparison evidence

- The visible canvas and phone-screen clipping element have identical bounds: left `166.149px`, top `265.055px`, width `153.203px`, height `345.876px`.
- The canvas begins below the phone frame top (`208.555px`), aligned with the real screen opening; no playback layer exists in the area above the bezel.
- The native video decoder is positioned off-screen at left `-10000px`, with a 2 x 2 px box and zero opacity. It cannot be promoted over the hand artwork in the visible viewport.
- Playback remained active (`paused = false`). Two checks produced different video times and canvas pixels, confirming the visible canvas was animating rather than displaying a static fallback.

## Required fidelity surfaces

- Fonts and typography: unchanged; hero, social-marquee, and Steps typography retain their existing sizes, weights, and wrapping.
- Spacing and layout rhythm: the hand size, scroll path, card positions, aperture, marquee, and settled composition are unchanged.
- Colors and visual tokens: unchanged; the canvas reproduces the original video pixels and remains beneath the original transparent phone asset.
- Image quality and asset fidelity: the original `hand1.png` and `hand-sanziq.mov` remain the source assets. Canvas resolution follows the rendered screen size and device pixel density up to 2x.
- Copy and content: unchanged.

## Findings

- No actionable P0, P1, or P2 findings remain.
- P3: canvas playback adds a small rendering cost compared with a native visible video layer; this is an intentional trade-off to eliminate the browser compositor leak on mobile.

## Comparison history

1. Original failure
   - P1: the native video compositor escaped the clipping layer during the mobile hand transition, visibly extending above the phone bezel.
2. First attempted fix
   - The hand, frame, and native video were moved with one shared transform and stricter CSS clipping.
   - The user's follow-up screenshot proved the browser could still promote the native video separately, so the P1 remained blocked.
3. Final fix
   - Removed the native video element from the visible hand composition.
   - Kept the video as an off-screen decoder and drew its live frames to a normal canvas located inside the existing phone-screen mask.
4. Post-fix evidence
   - `D:\sanziq\video-canvas-final-465x692.png` shows the exact reported transition stage without the escaped rectangle.
   - Geometry confirms the canvas and mask bounds match exactly.
   - Pixel sampling across playback confirms the canvas animation advances.

## Browser verification

- Verified at the exact 465 x 692 viewport and reported transition state.
- Tested autoplay, looping, live canvas updates, screen clipping, hand movement, and the surrounding Steps composition.
- Browser runtime errors: none.

## Implementation checklist

- [x] Remove the native video from the visible transformed hand layer.
- [x] Preserve live autoplay and looping through an off-screen decoder.
- [x] Render live frames inside the existing phone-screen mask.
- [x] Match the exact screenshot viewport and scroll state.
- [x] Confirm no playback pixels appear above the bezel.
- [x] Confirm browser console remains clean.

## Follow-up polish

- None required for this issue.

final result: passed
