# C3a verification

Date: 2026-10-02. Production build on codex/c3a-interactions, using the 48 local CC0 fixtures.

- Automated: 30 tests pass; TypeScript and production build pass. Fake timers verify 749/750 ms hold timing, movement above 8 px, early release, cancellation, secondary input, and Ctrl arbitration. State tests verify ratios, source/viewport limits, kept survival, Release, layering, capacity/deduplication, and reachable controls.
- Desktop: hover and early release never preview. Stationary hold opens and remains open after release; movement starts upright drag and cancels the timer. Pointer capture, capture-loss cancellation, blur restoration, and query cancellation were checked with native mouse events. Keyboard Enter and visible View open previews; Close/Escape/backdrop and explicit Tab wrapping/focus restoration work. Preview shows uncropped image, title, creator, Source and CC0 links.
- Keep: desktop normal drag fits 320x240 at source proportions; drop exposes Keep without automatically keeping. Kept dimensions/position survived zzzz unchanged. Move changed position while retaining size. Release under an unrelated query removed the photo and restored search focus. Kept photos appear once, above ordinary photos and below search.
- Hidden Ctrl drag: no hold preview; exact live width/height/rotation preserved; changed position and raised ordinary layer. Its drop exposes no Keep/gesture hint. Cancellation restores the preceding arrangement; query changes reset ordinary manual arrangements.
- Mobile: 390x844 Chrome with native touch events. Hold/release preview, upright drag within 240x200, touchcancel restoration, Keep, viewport fitting and resize cancellation pass. Maximum 28 unique photos, no horizontal overflow. A 390x320 compact-height simulation verified reachable direction controls, centred search, and preview; this is not evidence from a physical device keyboard.
- Motion: full-motion blue -> zzzz -> blue retained the kept placement and ended with 27 unique photos/no exiting residue. Reduced motion retained hold/drag/keyboard operation with direct upright placement. Browser media/viewport overrides and temporary debug instrumentation were reset. Default browser reduced-motion preference reports true.
- No application-origin console errors. An installed Chrome extension emitted unrelated context-invalidated errors during earlier inspection; these were separated from app errors.

Evidence: [desktop canvas](c3a-desktop.png), [desktop preview](c3a-preview-desktop.png), [mobile preview](c3a-mobile.png), [mobile canvas/actions](c3a-mobile-canvas.png). Screenshots show appearance; live pointer/keyboard and DOM readback verify behaviour.

Defaults: at most 28 kept photos so mobile resize cannot hide them; session-local state resets on refresh. Durable persistence is undecided. Spill Again/reserve/Undo, image queries, Jev and navbar remain future work. overflow:clip prevents focus from scrolling the canvas.
