# Project Memory

Updated: 2026-10-02

This is repository-local working memory, not the user's global Codex memory.

## User intent

Titash wants one aesthetic homepage of reusable images, with a central search field. The approved direction resembles photographs thrown on a floor: rotated, overlapping, and physically layered. Updated interaction: stationary 750 ms primary-button/touch hold previews; movement instead drags. Hover no longer opens a preview. See the approved expanded scope below; it is not implemented yet.

## Approved references and correction

- `design/homepage-scattered-reference.png`: approved visual direction, approximately 90% aligned.
- `design/homepage-reference.png`: earlier grid direction, superseded.
- `design/reference-notes.md`: image and frame must rotate together. The generated reference has inconsistencies that implementation must correct.

## Current state

C0 published to main as fb0fb364cc40c80aced670f727619354a09e45ab, verified through the GitHub plugin. C1 published to main and tagged c1 at a75d500d4d7e5f27de47edd61ba565853fa6d86f; implemented on build/c1-visual-canvas: Next.js/TypeScript, seeded responsive scatter, central input, and 48 curated source-labelled CC0 photographs. C2 implements live fixture search with measured colours and prefix subjects. C2-motion adds whole-photo swat exits, varied-edge arrivals, natural survivor reflow, and guarded interruption/re-entry. Previews, database catalogue, and Jev remain unimplemented.

Verification: 14 layout/search/colour/motion tests pass; TypeScript check and production build pass. C2-motion Chrome desktop 1910x860 and mobile 390x844 checks pass; 48 desktop home photos, 28 mobile home photos, 27 blue matches, and 6 blue ocean matches. No horizontal overflow or duplicate IDs. See design/c2-motion-verification.md and its desktop/mobile screenshots. Local production server runs at http://127.0.0.1:3000 (exec session 54251; use npm start to restart); availability depends on the process staying alive.

## Continuation

Next checkpoint is C3a: create its focused implementation plan, then implement stationary hold previews, upright dragging, Keep/Release, and hidden Ctrl arrangement. C2-motion is complete; its task plan is historical verification. Continue with C3b reserve/Spill Again/Undo, C4 retrieval/image-query UI, and C5 live Jev plus separate image-feature relevance. Navbar and applicable persistence/deployment decisions must be resolved before C6. At every checkpoint verify, commit, push, tag, and confirm the remote SHA; preserve existing c2 and c2-motion. Git transport already authenticates using existing credentials; use the GitHub plugin for repository management/readback. No GitHub CLI authentication is required.

## Website name

Titash approved **Spills** on 2026-09-30. Planned GitHub repository: **spills**. Repository created and verified private through the GitHub plugin; C0 and C1 published and verified. The existing local folder remains jev-concept-website.




## GitHub connection and repository

GitHub plugin installed and authenticated as TitashSinha. Created https://github.com/TitashSinha/spills in the browser because the plugin has no repository-creation tool. Plugin verified private visibility and push/admin permission. Historical setup state: repository was initially empty; C0 has since been published. CLI authentication was not performed. A portable GitHub CLI package was downloaded before the user chose the plugin.


## 2026-10-01: Wireframes

Created design/wireframes.svg and design/wireframes.md with five paired desktop/mobile states: home, filtering, results, pinned preview, and empty. Static design artifacts only; awaiting review. No checkpoint files pushed yet.


## 2026-10-01: Filtering correction

Home wireframe received positive feedback. During filtering, enlarge, reposition, and rerotate survivors to preserve a full scattered-photo canvas. Fixed positions/rotations and persistent gaps are superseded. Filtering/results SVG panels require revision; see D17 and design.md.


## 2026-10-01: Revised wireframes

Revised design/wireframes.svg filtering and results panels on desktop and mobile: surviving photos enlarge, move, and rotate to refill the canvas. Home remains unchanged. Revised layout is ready for review; no application code or GitHub publication in this step.

2026-10-01 visual refinement: photo image opacity reduced to 0.86 to emphasise the central search bar.

2026-10-01: Search placeholder is now 'What do you have in mind?'.

## C2 verification / 2026-10-01

Live browser: blue returns 27; blue ocean returns 6; empty query zzzz leaves zero photos. Clear restores all 48 desktop photos with their original transforms and input focus. Case/whitespace equivalent query does not change layout. Mobile blue shows 27 with no horizontal overflow. Reduced-motion mode returns seven ocean matches and remains usable; emulation reset afterwards. No browser console errors. C2 colour processing uses Sharp and native Node 24 TypeScript imports. No async search or Jev calls exist yet.

C2 published: commit f904fa7bb32122f1e428d177cf271d876cad509d on main, tagged c2. Remote main/tag hashes match; GitHub plugin readback verified. The planned next checkpoint was C3 previews; the approved expanded scope below now requires C2-motion first.

## Approved expanded scope / 2026-10-01

Titash requested MD updates after approving the discussed list and Ctrl-drag addition. This section records that approval; motion item 1 was subsequently implemented and tested on 2026-10-02. Items 2-9 remain future work.

1. Swat non-matches out of frame; gather arrivals from varied edges; let survivors glide/enlarge/rotate with unsynchronized timing. Rapid typing redirects current motion.
2. Stationary 750 ms mouse/touch hold previews; movement cancels it and drags. Keyboard preview, focus, Escape/backdrop, and cancellation remain required.
3. Normal drag makes photos upright at a consistent viewing size preserving source aspect ratio. Keep fixes placement/dimensions and remains draggable. Keep survives search and reshuffle above ordinary photos; search stays above both. Release restores ordinary behaviour.
4. Copy stays Keep, Release, Undo; only reshuffle is Spill Again. Replace ordinary images with query-related alternatives, leaving kept photos alone. Avoid recent IDs when possible; reuse honestly when exhausted.
5. Add bounded Undo for drag/Keep/Release/Spill Again; initial 20-snapshot history and action coverage are engineering defaults.
6. Dropping a catalogue photo into search produces a removable thumbnail query for related subject/colour/style images. Separate image-feature validation is required; Jev is not image vision. No external uploads.
7. Add related verified ocean/nature reserve fixtures, absent from the initial/direct-search pool until Spill Again introduces them.
8. Ctrl + primary-button drag secretly rearranges ordinary photos, preserving size/rotation and raising above ordinary peers. No preview, automatic Keep, image query, or public hint. Temporary placement may reset on filtering/Spill Again.
9. Navbar required but awaiting design discussion. Final action naming, refresh/cross-device persistence, production API/provider licensing, and storage remain deferred. Continue against local verified fixtures.

Documentation order: design.md and spec.md define the contract; decisions.md records superseded requirements; implementation-plan.md orders all checkpoints; c2-motion-plan.md records completed motion work. Create a new C3a task plan before the next implementation. c2-plan.md and existing wireframes remain historical evidence with supersession notes.

## C2-motion verification / 2026-10-02

Implemented on codex/c2-motion; checkpoint tag c2-motion. Seeded rotated extents include 40 px clearance; exit geometry uses live Motion values. AnimatePresence retains identity, while cleanup invalidates stale exit completions. A callback ref prevents equivalent query edits from restarting exits. Viewport context reaches outgoing prints during resize. Initial home appears directly; later arrivals gather from edges.

Live frame readback confirmed all 21 rejected blue photos left the canvas for blue ocean, and empty-to-blue entrants came from all four edges. Restoring blue 90 ms into an exit retained all 27 unique, opaque photos and the exact settled layout. Case/whitespace edits preserve layout; clear restores all 48 original transforms and input focus. Mobile caps and resize during a transition passed. Reduced motion had no intermediate transform travel, only instant layout changes and fades. No browser errors. Browser media/viewport overrides were reset; the browser's default reduced-motion preference currently reports true, so its ordinary preview uses the short-fade path. Do not change OS settings silently.
