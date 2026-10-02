# C2-motion verification

Date: 2026-10-02. Production build on codex/c2-motion. Local fixture catalogue only; no backend/model requests.

- Automated: 14 tests pass (including seeded geometry, four-edge entry diversity, timing bounds, and nearest-edge clearance for rotated portraits). TypeScript and Next.js production build pass.
- Desktop: 48 home photos; blue returns 27, all enlarged; blue ocean returns 6. Live requestAnimationFrame DOM readback confirmed all 21 rejected blue photos travelled fully off-canvas. Empty-to-blue arrivals were observed at all four edges and settled across the canvas. Timings vary by ID; the whole print rotates together.
- Interruption: blue -> empty -> blue with a 90 ms interruption restored all 27 unique, opaque photos, their exact settled layout, and no delayed removal. A subsequent empty -> blue -> blue ocean -> blue sequence also settled correctly. Equivalent empty-query edits during exits completed without restarting the swats. No queue of obsolete layouts.
- Stability/access: case/whitespace equivalents retain transforms and dimensions. Clear restores all 48 original placements and focuses input. Escape clears. Exiting prints are aria-hidden with pointer events disabled.
- Mobile: 390x844 blue shows 27 unique prints without horizontal overflow. All settled widths/heights satisfy viewport enlargement limits. Resize to 430x844 during a transition settled to 6 ocean matches without duplicates or overflow. Escape returns the 28-photo home composition.
- Reduced motion: tested with explicit media emulation and reload. Positions settle directly; frame readback showed no intermediate transform travel after query commit, and outgoing transforms remain fixed during the short fade. No browser errors. Media and viewport overrides were reset afterwards.

Evidence: [desktop](c2-motion-desktop.png), [mobile](c2-motion-mobile.png). Desktop final viewport was 1910x860. The screenshots document composition; frame readback was used to verify movement. Chrome needed its preview tab brought to the foreground to avoid background frame throttling. The browser's default reduced-motion preference reports true; the default preview therefore uses fades. No OS preference was changed.

Limitations: this is a browser review of the 48-photo prototype, not a performance benchmark or deployed catalogue evaluation. Subjective timing can be refined after Titash reviews the live full-motion version. Hold/drag/Keep/Release, Spill Again/Undo, image queries, and navbar remain future checkpoints.
