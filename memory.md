# Project Memory

Updated: 2026-10-04

This is repository-local working memory, not the user's global Codex memory.

## User intent

Titash wants one aesthetic homepage of reusable images, with a central search field. The approved direction resembles photographs thrown on a floor: rotated, overlapping, and physically layered. Updated interaction: stationary 750 ms primary-button/touch hold previews; movement instead drags. Hover no longer opens a preview. C2-motion, C3a and C3b are implemented, including visual tactile button pops without vibration or audio.

## Approved references and correction

- `design/homepage-scattered-reference.png`: approved visual direction, approximately 90% aligned.
- `design/homepage-reference.png`: earlier grid direction, superseded.
- `design/reference-notes.md`: image and frame must rotate together. The generated reference has inconsistencies that implementation must correct.

## Current state

C0/C1/C2/C2-motion/C3a and tactile feedback are published. C3b adds 24 verified CC0 ocean/beach/lake reserve fixtures to the 48 initial photos, atomic Spill Again, and 20-snapshot Undo. Initial/direct search excludes reserve until a successful spill selects it. Spills favour alternatives, preserve kept geometry, and record a separate unfiltered clear baseline. Undo retains the current query, restores admission/batch/history state, and reflows ordinary photos if the query changed. Database catalogue, image-drop search, and Jev remain unimplemented.

C3b implementation commit 8e80840e0f4f35049e6e2d621a4fafbbc717ee58 was fast-forwarded from codex/c3b-spill-undo into main, pushed, and remotely verified through Git and the GitHub plugin. Release tag c3b includes the final documentation commit; resolve its SHA from Git rather than treating the implementation SHA as the tag. Prior c2-motion/c3a/c3a-feedback remote hashes remain intact. Verify final main/tag after publishing these release notes.

Verification: 43 tests, TypeScript and production build pass. C3b browser readback covers desktop/native touch/keyboard, repeated/query spills, fixed kept photos, exact Undo chains, stale/failed loads, empty/exhausted results, all-kept mobile capacity, compact-height controls, resize and full/reduced motion. Actual-file dimensions and SHA-256 assertions pass for all 72 fixtures. Evidence: design/c3b-verification.md and desktop/mobile screenshots; earlier C3a evidence remains historical. Local production server: http://127.0.0.1:3001, exec session 13126; process availability is temporary.

All state is session-local; refresh resets kept photos, reserve admission, spills and Undo. Keep limit is 28 (engineering default); resize fits displayed kept geometry without overwriting saved dimensions. Ordinary manual arrangements reset on query edits. Spill controls sit below search on compact screens, and contextual controls avoid both regions. Canvas overflow:clip prevents focus scrolling. Default browser reduced-motion preference reports true. Viewport/media/network overrides were reset after verification; do not change OS settings.

## Continuation

Next: create the focused C4 plan for provider-neutral retrieval and image-drop search UI. C5 adds live Jev plus evaluated image features; navbar/release decisions and C6 follow. Refresh/cross-device persistence, provider/API licensing and deployment storage remain undecided. Verify/commit/push/tag every checkpoint, preserving prior published tags. Git transport authenticates; use the GitHub plugin for readback. No CLI authentication or subagent dispatch is needed.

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

Titash requested MD updates after approving the discussed list and Ctrl-drag addition. Motion item 1 was implemented on 2026-10-02. Items 2, 3 and 8 were implemented in C3a; items 4, 5 and 7 are implemented and verified in C3b. Items 6 and 9 remain future work.

1. Swat non-matches out of frame; gather arrivals from varied edges; let survivors glide/enlarge/rotate with unsynchronized timing. Rapid typing redirects current motion.
2. Stationary 750 ms mouse/touch hold previews; movement cancels it and drags. Keyboard preview, focus, Escape/backdrop, and cancellation remain required.
3. Normal drag makes photos upright at a consistent viewing size preserving source aspect ratio. Keep fixes placement/dimensions and remains draggable. Keep survives search and reshuffle above ordinary photos; search stays above both. Release restores ordinary behaviour.
4. Copy stays Keep, Release, Undo; only reshuffle is Spill Again. Replace ordinary images with query-related alternatives, leaving kept photos alone. Avoid recent IDs when possible; reuse honestly when exhausted.
5. Add bounded Undo for drag/Keep/Release/Spill Again; initial 20-snapshot history and action coverage are engineering defaults.
6. Dropping a catalogue photo into search produces a removable thumbnail query for related subject/colour/style images. Separate image-feature validation is required; Jev is not image vision. No external uploads.
7. Add related verified ocean/nature reserve fixtures, absent from the initial/direct-search pool until Spill Again introduces them.
8. Ctrl + primary-button drag secretly rearranges ordinary photos, preserving size/rotation and raising above ordinary peers. No preview, automatic Keep, image query, or public hint. Temporary placement may reset on filtering/Spill Again.
9. Navbar required but awaiting design discussion. Final action naming, refresh/cross-device persistence, production API/provider licensing, and storage remain deferred. Continue against local verified fixtures.

Documentation order: design.md and spec.md define the contract; decisions.md records superseded requirements; implementation-plan.md orders checkpoints. c2-motion-plan.md, c3a-plan.md and c3b-plan.md record implemented work; create a focused C4 plan next. c2-plan.md and existing wireframes remain historical evidence with supersession notes. Older continuation/server/fixture counts below are historical and superseded by Current state above.

## C2-motion verification / 2026-10-02

Implemented on codex/c2-motion; checkpoint tag c2-motion. Seeded rotated extents include 40 px clearance; exit geometry uses live Motion values. AnimatePresence retains identity, while cleanup invalidates stale exit completions. A callback ref prevents equivalent query edits from restarting exits. Viewport context reaches outgoing prints during resize. Initial home appears directly; later arrivals gather from edges.

Live frame readback confirmed all 21 rejected blue photos left the canvas for blue ocean, and empty-to-blue entrants came from all four edges. Restoring blue 90 ms into an exit retained all 27 unique, opaque photos and the exact settled layout. Case/whitespace edits preserve layout; clear restores all 48 original transforms and input focus. Mobile caps and resize during a transition passed. Reduced motion had no intermediate transform travel, only instant layout changes and fades. No browser errors. Browser media/viewport overrides were reset; the browser's default reduced-motion preference currently reports true, so its ordinary preview uses the short-fade path. Do not change OS settings silently.
