# Project Memory

Updated: 2026-10-04

This is repository-local working memory, not the user's global Codex memory.

## User intent

Titash wants one aesthetic homepage of reusable images, with a central search field. The approved direction resembles photographs thrown on a floor: rotated, overlapping, and physically layered. Updated interaction: stationary 750 ms primary-button/touch hold previews; movement instead drags. Hover no longer opens a preview. C2-motion through C4 are implemented, including visual tactile button pops without vibration or audio and photo-drop search.

## Approved references and correction

- `design/homepage-scattered-reference.png`: approved visual direction, approximately 90% aligned.
- `design/homepage-reference.png`: earlier grid direction, superseded.
- `design/reference-notes.md`: image and frame must rotate together. The generated reference has inconsistencies that implementation must correct.

## Current state

C5a adds evaluated local CLIP/colour/tag image ranking and a tested server-only Jev decision/fallback route. 80 tests, typecheck/build and desktop/mobile pointer/keyboard checks pass; npm audit is clean. Image query and Spill Again use the same matcher, capped at 24 ordinary matches, with reserve admission and exact Undo preserved. Aggregate small-set P@5 is 51.7% versus 43.3% C4; four additional cases are 55% versus 45%. See design/c5-verification.md for regressions and non-production scope. Jev SDK/model are pinned but no key/live call is configured; full C5 remains incomplete and has no c5 tag. C5a release identity is the fresh c5a tag.

C4 history below is superseded for image matching by C5a; its prior published tags remain immutable. c4-notes is verified at 4439dc7ca7301ac5dd258a4da989ae0b2895561c. The C5a preview is http://127.0.0.1:3001, exec session 24537, in-app browser 2/tab 1. It was reset to the clean 48-photo home with network/media/viewport overrides cleared. No native phone touch verification was possible. No global Codex memories were edited.


C0/C1/C2/C2-motion/C3a/C3b and tactile feedback are published. C4 is implemented, verified and its implementation is published with a provider-neutral fixture boundary, typed text/image queries, normal release-to-search, removable source thumbnail, contextual keyboard Search and query-aware Spill Again/Undo. Relatedness is shared meaningful subjects or named-colour histogram overlap >=0.7; source excluded from ordinary matches. It remains a metadata/colour prototype. Database catalogue, evaluated visual/style similarity and live Jev remain unimplemented.

C4 implementation commit 0854a275b31099a68171be11a348ed526ff664c0 was fast-forwarded from codex/c4-image-search to main, pushed and verified through Git and the GitHub plugin. Immutable c4 tag points to release notes commit 017ccb7df87325807b726f903e1153cbce360774. A documentation-only follow-up corrects the specification's old continuation line to C5; publish it as c4-notes without moving c4. Verify final main/c4-notes and the preserved c4 SHA after push. Prior c2-motion/c3a/c3a-feedback/c3b remote hashes remain intact.

C3b main/tag were remotely verified at 5adb9ce7b22017aaba2740e6eb5940e4588cfa31 through Git and the GitHub plugin. Its implementation commit is 8e80840e0f4f35049e6e2d621a4fafbbc717ee58. Preserve all published tags.

Verification: 52 tests, TypeScript and production build pass. C4 browser readback covers native mouse/keyboard, drop highlighting/release/crossing/Ctrl/cancel, kept-source invariance, image-query spills/exact Undo, source absence/error recovery, text mode/clear, failed and stale loads, resize and full/reduced motion. 390 x 844 mobile and 390 x 320 compact pointer/viewport checks pass. Chrome was unavailable; in-app browser native touch dispatch is unsupported, so C4 native touch remains unverified and must be rechecked before C6. Evidence: design/c4-verification.md and desktop/mobile screenshots. The 72 verified fixture dimensions/fingerprints remain covered by tests. Local production server: http://127.0.0.1:3001, exec session 17373; process availability is temporary.

All state is session-local; refresh resets kept photos, reserve admission, spills, query and Undo. Keep limit is 28 (engineering default); resize fits displayed kept geometry without overwriting saved dimensions. Ordinary manual arrangements reset on query/mode edits. Initial/direct search still excludes unadmitted reserve; successful spills may admit it. Query/preview changes do not enter Undo. Kept photo drops into search do not commit changed geometry. Spill controls sit below search on compact screens; the wider single-row action panel avoids them. Canvas overflow:clip prevents focus scrolling. In-app preview tab 1/browser 2 was reloaded to clean home; viewport/media/network overrides and the injected missing-thumbnail test mutation were reset. Do not change OS settings.

## Continuation

Next: configure TYPESAFE_API_KEY locally in ignored .env.local, restart the server, and run npm run verify-jev. Never request or print the key in chat. The SDK boundary, feature preparation and small relevance comparison are implemented under c5-plan.md. Full C5 still needs real Jev model/usage/latency, live query relevance and real failure/deadline evidence; do not tag c5 or advance to C6 based on mocks/fallback. Recheck C4 native mobile touch when a capable browser is available. Navbar/release decisions and C6 follow. Refresh/cross-device persistence, provider/API licensing and deployment storage remain undecided. Verify/commit/push/tag every checkpoint, preserving prior published tags. Git transport authenticates; use the GitHub plugin for readback. No CLI authentication or subagent dispatch is needed.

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

Titash requested MD updates after approving the discussed list and Ctrl-drag addition. Motion item 1 was implemented on 2026-10-02. Items 2, 3 and 8 were implemented in C3a; items 4, 5 and 7 in C3b. Item 6's UI and metadata/colour prototype are implemented in C4; evaluated visual features remain C5. Item 9 remains future work.

1. Swat non-matches out of frame; gather arrivals from varied edges; let survivors glide/enlarge/rotate with unsynchronized timing. Rapid typing redirects current motion.
2. Stationary 750 ms mouse/touch hold previews; movement cancels it and drags. Keyboard preview, focus, Escape/backdrop, and cancellation remain required.
3. Normal drag makes photos upright at a consistent viewing size preserving source aspect ratio. Keep fixes placement/dimensions and remains draggable. Keep survives search and reshuffle above ordinary photos; search stays above both. Release restores ordinary behaviour.
4. Copy stays Keep, Release, Undo; only reshuffle is Spill Again. Replace ordinary images with query-related alternatives, leaving kept photos alone. Avoid recent IDs when possible; reuse honestly when exhausted.
5. Add bounded Undo for drag/Keep/Release/Spill Again; initial 20-snapshot history and action coverage are engineering defaults.
6. Dropping a catalogue photo into search produces a removable thumbnail query for related subject/colour/style images. Separate image-feature validation is required; Jev is not image vision. No external uploads.
7. Add related verified ocean/nature reserve fixtures, absent from the initial/direct-search pool until Spill Again introduces them.
8. Ctrl + primary-button drag secretly rearranges ordinary photos, preserving size/rotation and raising above ordinary peers. No preview, automatic Keep, image query, or public hint. Temporary placement may reset on filtering/Spill Again.
9. Navbar required but awaiting design discussion. Final action naming, refresh/cross-device persistence, production API/provider licensing, and storage remain deferred. Continue against local verified fixtures.

Documentation order: design.md and spec.md define the contract; decisions.md records superseded requirements; implementation-plan.md orders checkpoints. c2-motion-plan.md, c3a-plan.md, c3b-plan.md and c4-plan.md record implemented work; create a focused C5 plan next. c2-plan.md and existing wireframes remain historical evidence with supersession notes. Older continuation/server/fixture counts below are historical and superseded by Current state above.

## C2-motion verification / 2026-10-02

Implemented on codex/c2-motion; checkpoint tag c2-motion. Seeded rotated extents include 40 px clearance; exit geometry uses live Motion values. AnimatePresence retains identity, while cleanup invalidates stale exit completions. A callback ref prevents equivalent query edits from restarting exits. Viewport context reaches outgoing prints during resize. Initial home appears directly; later arrivals gather from edges.

Live frame readback confirmed all 21 rejected blue photos left the canvas for blue ocean, and empty-to-blue entrants came from all four edges. Restoring blue 90 ms into an exit retained all 27 unique, opaque photos and the exact settled layout. Case/whitespace edits preserve layout; clear restores all 48 original transforms and input focus. Mobile caps and resize during a transition passed. Reduced motion had no intermediate transform travel, only instant layout changes and fades. No browser errors. Browser media/viewport overrides were reset; the browser's default reduced-motion preference currently reports true, so its ordinary preview uses the short-fade path. Do not change OS settings silently.
