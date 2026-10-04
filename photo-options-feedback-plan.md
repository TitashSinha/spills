# Photo options feedback implementation plan

> Execute inline with executing-plans. Titash approved visual pop only on 2026-10-04.

**Goal:** Give the contextual photo options a tactile visual arrival.

**Architecture:** CSS keyframes on the existing options panel; key its React element by selected photo ID so switching photos restarts the entrance. Keep the same selection, drag, positioning, and focus logic.

**Tech stack:** Existing React and CSS; no dependencies.

- [x] In src/app/globals.css, animate opacity, a 6 px lift, and scale 0.94 -> 1.015 -> 1 over 240 ms, with a brief stronger shadow. Add a 100 ms button press response at scale 0.96.
- [x] In src/components/photo-canvas.tsx, key the existing options panel by selected.id. Keep/Move updates for the same photo do not remount the panel.
- [x] Respect the existing reduced-motion rule: panel appears directly. No vibration, audio, or changes to photo choreography.
- [x] Verify actual desktop mouse and mobile touch drops, accessible controls, reduced-motion computed styles, and screenshot dimensions. Run existing tests, typecheck, build, and diff checks.

Verification: 30 tests, TypeScript, and production build passed. Native desktop drop and 390x844 touch drop produced photo-options-pop at 0.24s; keyframes matched the intended lift/scale/shadow. Keep remained usable; reduced motion reported animation:none and opacity:1. Mobile options remained within the viewport. Temporary viewport/media overrides were reset. Screenshots show settled appearance, not animation timing.

Evidence: [desktop](design/photo-options-feedback-desktop.png), [mobile](design/photo-options-feedback-mobile.png).
