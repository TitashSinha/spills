# Spills wireframe review

Created 2026-10-01. Artifact: wireframes.svg. This is a static layout study, not a working application. The five rows show the same homepage at different moments, each paired with a mobile layout.

1. Home: varied overlapping and rotated photographs. One central search input.
2. Filtering: pale placeholders indicate photographs partway through disappearance while survivors move, enlarge, and rotate, not a permanent disabled state.
3. Results: matching photos enlarge, move to new scattered positions, and rotate to refill the canvas. Catalogue matches outside the initial sample also join the new layout.
4. Preview: straightened uncropped photo over the current canvas, plus creator, licence and source. The sheet shows the pinned state with a close control. Desktop continuous hover opens after 750 ms; moving into the preview keeps it open. Tap/click/keyboard activation pins it. Escape/backdrop closes it.
5. Empty: keep search available and show a quiet message.

Photographic contents and borders share the same rotation. Placeholder density is illustrative; the implementation uses the agreed device-dependent caps. Preview photo aspect ratio is illustrative; real previews preserve the source ratio.

Mobile keyboard behaviour: anchor the search to the centre of the visible area above the keyboard, keep typing focused, and restore normal centring after keyboard dismissal. Close the keyboard before opening a tapped photo preview.

Home wireframe received positive feedback. Filtering/results drawings revised on 2026-10-01 to show enlargement, repositioning, and new rotations. Titash approved the revised states before C1 implementation. These are design references; see memory.md for current coding progress.
