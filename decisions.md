# Decisions

Date: 2026-09-30

User requirements are accepted. Engineering values below are initial defaults, subject to review and measured validation.

| ID | Decision | Reason / status |
| --- | --- | --- |
| D01 | One homepage; search and preview stay on it | User requirement |
| D02 | Scattered photographic prints with overlaps and 3D feel | Approved visual direction |
| D03 | Transform image, border, and shadow as a unit | Explicit correction to AI reference |
| D04 | Superseded by D23: 750 ms stationary hold/keyboard preview; hover removed | Original hover requirement replaced by approved hold/drag interaction |
| D05 | Superseded by D17: rebalance position, size, and rotation during filtering | User correction on 2026-10-01 |
| D06 | Search the entire catalogue, introduce matches beyond the starting sample | Prevent random homepage sample from hiding relevant results |
| D07 | Prefix matches for incomplete inputs; deterministic pixel colour matches; Jev for semantic judgment | Separates immediate behaviour from uncertain decisions |
| D08 | Next.js + TypeScript + CSS + Motion; Sharp; TypeSafe SDK; PostgreSQL/Drizzle remains a candidate | D28 defers production provider/storage selection; local fixture development continues |
| D09 | Public-domain/CC0 first, with original-source verification | Implements strict reusable-image scope |
| D10 | Superseded in part by D27: image search requires separately evaluated image features | No model/service selected and no model training authorized |
| D11 | Private GitHub repo named spills at C0; push each verified checkpoint | User requested checkpoint publication; private is default visibility |
| D12 | Keep design, specification, current state, and decision history separate | User requested four persistent project documents |
| D13 | AI-generated mockup is a visual reference, not an asset source or exact implementation | Photos in the reference do not establish catalogue provenance |

Changes must include date, prior decision, replacement, and rationale. Do not silently change user requirements. Keep checkpoint completion and remote commit evidence in `memory.md` as coding proceeds.


## 2026-09-30: Website name approved

D14: Titash initially approved **Spill** as the website name and **spill** as the planned GitHub repository name, replacing the provisional jev-concept-website name. Domain and trademark availability are unverified. The local workspace folder remains unchanged.



## 2026-09-30: Name correction

D15: Titash corrected the website name to **Spills** and the planned repository name to **spills**. This supersedes D14's original Spill/spill naming. The local workspace folder remains unchanged.


## 2026-09-30: GitHub setup

D16: Use the GitHub plugin, as explicitly requested by Titash. Private repository TitashSinha/spills created via browser and verified through the plugin. No CLI authentication performed; repository is empty. C0 publication remains pending.



## 2026-10-01: Filtering fills the canvas

D17: Titash wants surviving photos to enlarge and move to new scattered positions with randomized rotations as filtering narrows the results. This supersedes D05 and the fixed-survivor wireframes. Animate the complete photograph together and preserve identity. Initial engineering defaults: 450 ms transition, maximum 2x base width, one layout per changed result set. Sparse results may show background once size limits are reached.



## 2026-10-01: C1 implementation

D18: C1 uses 48 curated Commons CC0 photograph fixtures (28 shown on mobile), preserving source/creator/licence metadata. Motion is installed when C2 needs it. Existing Git credentials successfully fetch/push; the GitHub plugin verifies repository state. Work is done on a checkpoint branch and fast-forwarded into main after verification. Full catalogue and filtering remain separate checkpoints.

C1 publication verified: main and c1 pointed to a75d500d4d7e5f27de47edd61ba565853fa6d86f after push. C0 tag points to fb0fb364cc40c80aced670f727619354a09e45ab. Existing native Git transport was used for file/commit publication; GitHub plugin confirmed remote commit access.

D19 (2026-10-01): Titash requested slightly faded images so the search bar pops out. Apply 86% opacity to image content; preserve the paper borders, shadows, and opaque search field.

D20 (2026-10-01): Titash replaced the search placeholder with 'What do you have in mind?'.

D21 (2026-10-01): Bring pixel-colour processing of the small fixture forward into C2 to make colour queries functional now. Use 5% coverage and HSV named-colour bands; semantic intent remains C5. Search uses the complete fixture, not only the initial visible sample. Layout seed depends on matched IDs, preserving unchanged result sets. C4 will reuse and expand this ingestion logic.

## 2026-10-01: Expanded canvas approved

Titash approved the discussed change list and hidden Ctrl gesture, then requested relevant MD updates and implementation ordering beginning with the C2 motion revision. The records below are requirements, not claims of completed code.

- D22: Replace C2's fade/shrink-dominant synchronized transitions with physical swat exits, varied-edge gathering entrances, and gliding survivor reflow. Retain stable result-set seeds, source/viewport enlargement caps, responsive cancellation, and reduced-motion fades. This supersedes the old 240 ms exit/280 ms entry/450 ms uniform-motion contract; tuning ranges in design.md are initial defaults.
- D23: Replace D04's hover preview with 750 ms stationary primary-button/touch hold; movement cancels preview and starts drag. Keyboard activation remains available. Preview opens as a closable focused overlay, distinct from Keep; hover transfer and click-to-pin language are obsolete. Initial movement threshold: 8 CSS px.
- D24: Normal drag straightens the whole photo and fits its original proportions into a consistent viewing box. Keep freezes that upright placement and dimensions, while permitting repositioning. Kept photos survive queries and Spill Again above ordinary arrivals; search stays above kept photos. Release returns a photo to ordinary query/layout rules. Durable persistence remains undecided; session survival is required.
- D25: Copy remains Keep, Release, Undo. Reshuffle copy is exactly Spill Again, and does not name Undo. Later naming changes are deferred. Spill Again changes unkept photo selection as well as layout for the active query, avoiding recent IDs when alternatives exist. Kept IDs are excluded from replacement and duplication.
- D26: Add Undo. Initial implementation scope: completed drags, Keep, Release, and Spill Again, with up to 20 session snapshots; restore actual batch/placement state without rerolling or refetching. Typing and preview changes are excluded from history. Scope/bound are engineering defaults, not a separately specified user number.
- D27: Add drag-to-search for catalogue photos: thumbnail query input, related subject/colour/style retrieval, removal/typing mode switches, and image-query Spill Again. True visual similarity needs a separate evaluated image-feature adapter; Jev remains a metadata decision model. This partially supersedes D10. Existing-photo input is in scope; arbitrary uploads, model training, and a specific vision provider are not approved.
- D28: Develop against verified local fixtures with a separate related ocean/nature reserve introduced only through Spill Again. Initial/direct typing must not silently admit reserve IDs before that action. Deployment API/licensing/provider rules and storage selection are deferred for a later discussion; stock content is not approved just by crediting its provider. This refines D06's full-catalogue search to the eligible/admitted pool during the test phase and removes production sourcing/storage as a prerequisite to interaction work.
- D29: A navbar is required, superseding the earlier no-navigation rule. Its contents, layout, and behaviour are not yet designed; discuss before implementation and resolve the release scope before C6.
- D30: Add undisclosed Ctrl + primary-button drag for ordinary homepage photos. Preserve current rotation and dimensions, raise above ordinary peers, and allow free stacking/clearing space. Bypass preview, Keep, and search drops; no public UI hint. Temporary arrangements may be reset by filtering/Spill Again. Kept-photo repositioning uses normal drag.
- D31: Execute C2-motion first, then C3a (hold/drag/Keep/Release/hidden arrangement), C3b (reserve/Spill Again/Undo), C4 (retrieval boundary/image query UI), C5 (live Jev/separate evaluated image features), navbar/release decisions, and C6. Keep published c2 intact; use new revision/subcheckpoint tags and verify every publication. Existing wireframes are appearance references; interaction notes are superseded by the updated design/spec.

## C2-motion implementation / 2026-10-02

- D32: Implement D22's physical motion with seeded ID/composition variation, nearest-edge swats, four-edge gathering, and 40 px rotated print/shadow clearance. Retain the proposed duration ranges: exits 220-360 ms, arrivals 380-620 ms, survivors 400-650 ms; entrant stagger stays within 120 ms. These are tuning defaults, not performance measurements. Exits accelerate gently; entrances/survivors decelerate without bounce. Initial home appears directly. Live Motion values redirect interruptions; presence cleanup rejects stale completions, and a current callback ref avoids restarting unchanged exits. Reduced motion bypasses transform animation and uses short fades. Desktop/mobile/frame readback and 14 tests passed; see design/c2-motion-verification.md. Keep original c2 intact and publish this revision as c2-motion. C3a is next; gestures and new controls are not part of this revision.

## C3a implementation / 2026-10-02

- D33: Implement exclusive 750 ms hold / >8 px drag arbitration, primary input capture, and cancellation on query, resize, blur, capture loss and removal/unmount. Normal drag uses upright source proportions and fixed viewing size; Ctrl ordinary drag retains live geometry and bypasses preview/Keep. C2 physical filtering remains intact. Native modal preview contains focus, restores its trigger/search, and shows provenance. No public Ctrl hint.
- D34: Keep is session-local, stored separately from ordinary query layouts. Implementation default: max 28 kept photos, matching the smallest canvas cap; they consume render capacity, appear exactly once above ordinary photos/below search, and remain visible on mobile resize. Temporary viewport fitting does not replace saved dimensions. Release returns to ordinary rules. This limit is an engineering choice, not a user-specified number; durability remains undecided.
- D35: Add contextual Keep/Release/View/Move/dismiss controls with direction buttons that avoid the central search. Photo arrows move 10 px (Shift 32 px); direction buttons move 20 px. Enter/Space/assistive activation previews. Use canvas overflow:clip so focus cannot programmatically scroll the scatter/search. 30 tests, build/typecheck and desktop/touch/keyboard checks passed; see design/c3a-verification.md. Publish c3a; C3b reserve/Spill Again/Undo is next.

- D36 / 2026-10-04: Titash requested tactile feedback when photo options appear and clarified visual pop only. Use a soft 240 ms lift/scale/shadow entrance, keyed to selected photo identity, and subtle button press feedback. Reduced motion skips the entrance. No vibration or audio. See photo-options-feedback-plan.md for verification.

- D37 / 2026-10-04: Extend the feedback to individual Keep/Release, View, and Move buttons: 200 ms pop with 35/65/95 ms stagger and a transient shadow. Use backwards fill so arrival does not override the pressed transform afterward. Reduced motion disables the stagger. Native drop/press and production build verified.

## C3b implementation / 2026-10-04

- D38: Implement D25/D28 with 24 separate CC0 ocean/beach/lake reserve photographs and the 48 initial fixtures. Deduplicate IDs, source URLs and SHA-256 thumbnail bytes. Admit reserve only after successful selection and image readiness. Cap spills at 48 desktop / 28 mobile including kept photos; bound recent IDs to 144. Prefer unseen alternatives before reusing current photos, and report exhaustion honestly. Keep a separate unfiltered clear baseline. These are fixture-stage defaults; provider/API sourcing remains deferred.
- D39: Implement D26 with 20 immutable pre-action session snapshots covering completed normal/Ctrl drags, keyboard repositioning, Keep, Release and successful spills. Restore placements, seed, baseline, admitted IDs and recent state without refetch/reroll. Keep the current query and reflow ordinary photos over the restored eligible pool if it changed. Query/preview/selection/failure/cancelled events add no history. Five-second preload/decode timeout and revision cancellation preserve canvas/admission/history on failure or supersession. Refresh resets all state.
- D40: Read actual decoded dimensions and orientation from local files rather than relying on source thumbnail metadata, preserving source proportions during drag/Keep. Compact Spill Again/Undo controls sit below search, and photo actions avoid both control regions. Keyboard focus returns to Spill Again after loading when the button lost focus to the document, without stealing focus from another control. Preserve D36/D37's visual tactile feedback. 43 tests, typecheck/build and desktop/mobile/full/reduced-motion checks passed; see design/c3b-verification.md. C4 image-query UI is next; C3b does not establish semantic image similarity or Jev integration.

## C4 implementation / 2026-10-04

- D41: Implement D27's photo-query UI against verified local fixtures: normal release inside actual search bounds submits an existing source ID; crossing/outside/cancel/Ctrl cannot submit. Keep a removable source thumbnail, switch to text on typing, clear on remove/Escape, and preserve kept-source geometry. Add contextual Search for keyboard access. Source identity remains available even when absent from ordinary results. Query/mode switches do not enter Undo; mode-safe query keys preserve active text/photo queries through spill snapshots.
- D42: Implement a provider-neutral ready-record/get/search/abort-aware-retrieve interface with eligibility, source/ID/byte deduplication and 72-candidate bound. C4 relatedness uses shared meaningful subjects or named-colour histogram intersection >=0.7; source excluded from ordinary matches. This is a metadata/colour prototype, not evaluated visual/style similarity. C5 remains responsible for that evaluation and live Jev. No provider, uploads, model or database selection is introduced.
- D43: Extend the contextual controls to one 320 px row, capped at viewport minus 24 px. Browser verification rejected a second Search row because its expanded Move panel overlapped search at 390 x 320; the single-row panel fits above it. Keep the approved button pops and visual-only tactile feedback. 52 tests, build/typecheck, native mouse/keyboard and full/reduced-motion responsive checks pass. Chrome was unavailable and in-app native touch dispatch is unsupported; mobile pointer/viewport evidence is verified, while C4 native touch remains a pre-C6 check. See design/c4-verification.md.

## C5a implementation / 2026-10-04

- D44: Use offline local CLIP features (pinned ONNX revision and weight hash) with measured colours and curated tags. Reject standalone cosine >=0.7 after it underperformed C4. Select the documented hybrid after an eight-source development comparison and four further source cases; keep all labels/results, regressions and scope limits. Return at most 24 ordinary image matches. No weights in the website, uploads, training or external image processing. C4 fallback remains for absent/changed source features.
- D45: Pin TypeSafe SDK 0.6.0 and jev-1.13.0. Server owns at most 72 fixture candidates; exact named colours remain hard constraints. Typed 0/1/2 scoring may expand multi-word searches only with confidence >=0.75 and score >=1.5, retaining baseline matches. These are provisional live-unvalidated defaults. Use 250 ms debounce, two-second server deadline, no retries/logs, bounded five-minute cache and process-local rate/concurrency limits. Preserve ready records, reserve admission, preloading, cancellation and exact Undo. Saved query batches render independently of another API decision.
- D46: Ship the independently verified preparation as C5a, preserving every prior tag. Full C5 is incomplete and must not be tagged: no local Jev key or real API evidence exists. 80 tests, typecheck/build, zero audit vulnerabilities and desktop/mobile pointer/keyboard checks pass. Native phone touch, live Jev relevance/usage/latency/failure evidence, navbar, persistence and deployment/provider decisions remain open. See design/c5-verification.md.
