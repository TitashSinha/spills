# Spills wireframe review

Created 2026-10-01. Artifact: wireframes.svg. This is a static layout study, not a working application. The five rows show the same homepage at different moments, each paired with a mobile layout.

1. Home: varied overlapping and rotated photographs. One central search input.
2. Filtering: pale placeholders indicate photographs partway through disappearance while survivors move, enlarge, and rotate, not a permanent disabled state.
3. Results: matching photos enlarge, move to new scattered positions, and rotate to refill the canvas. Catalogue matches outside the initial sample also join the new layout.
4. Preview: straightened uncropped photo over the current canvas, plus creator, licence and source, with a close control. The SVG's original pinned/hover interaction is historical and superseded: stationary 750 ms mouse/touch hold or keyboard activation opens; movement starts drag; hover does not open. Escape/backdrop closes it. Keep now describes a canvas placement, not an overlay state.
5. Empty: keep search available and show a quiet message.

Photographic contents and borders share the same rotation. Placeholder density is illustrative; the implementation uses the agreed device-dependent caps. Preview photo aspect ratio is illustrative; real previews preserve the source ratio.

Mobile keyboard behaviour: anchor search in the visible area above the keyboard, keep typing focused, and restore normal centring after dismissal. When opening a held photo preview, move focus into the overlay and fit it within the available viewport.

Home wireframe received positive feedback. Filtering/results drawings revised on 2026-10-01 to show enlargement, repositioning, and new rotations. Titash approved the revised states before C1 implementation. These are design references; see memory.md for current coding progress.

Expanded interaction approval on 2026-10-01: design.md/spec.md are now authoritative for swat/gather motion, hold/drag, Keep/Release, kept layering, Spill Again, Undo, image-drop search, and hidden Ctrl arrangement. This update changes notes only; wireframes.svg has not been redrawn and does not depict the new controls. Navbar composition still requires discussion. Validate the new motion and gestures in browser prototypes; do not treat the old fade placeholders or hover labels as current requirements.
