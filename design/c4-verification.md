# C4 photo-query verification

Date: 2026-10-04. Production build at http://127.0.0.1:3001. In-app browser, default 1280 x 720 and mobile overrides.

## Automated gates

52 tests across 12 files pass; typecheck and production build pass. New assertions first failed for missing query/provider/drop helpers and missing release coordinates. Tests cover metadata/colour relatedness, generic filename rejection, source exclusion/unavailable source, mode-safe identity, provider dedup/provenance/caps/pool isolation, abort across retrieval's async boundary, image-query spill admission/kept-source exclusion, current-query Undo, final release coordinates and compact-panel bounds. Existing fixture, gesture, motion, preload and history tests remain passing.

## Browser readback

- Native mouse drag into search highlights the form before release. Release submits once, clears text, retains a source thumbnail, focuses input and excludes the source from ordinary results. Query changes add no Undo entry. The thumbnail persists when its source is no longer on the ordinary canvas.
- Punta-Tuna source `105447389`: before a spill, seven related initial candidates and no reserve. Spill Again introduces 22 related reserve records (29 ordinary photos); Undo restores the exact prior settled IDs/transforms/dimensions while retaining image mode/source.
- Normal drag crossing search then releasing below it positions the print and exposes Keep. It does not search. Ctrl drag never highlights/submits search and can be undone. Escape or a query change during a drag clears feedback and prevents a stale drop.
- Contextual Search activated through keyboard Enter works. A kept source survives both native drop into search and query-aware spills with exact saved transform/width/height. With the Punta-Tuna source kept, the spill contains 30 unique photos including 22 reserve and one source; Undo restores eight unique initial/kept photos with image mode unchanged.
- Typing blue replaces image mode with text and returns 27 initial blue matches after an undo removed admission. Remove image search clears to the current general baseline; focus returns to input. Empty searches retain controls.
- Blocked reserve URLs with cache disabled cause a real image-query preload failure. Old IDs/transforms/dimensions and Undo availability stay unchanged; retry notice appears. Artificial latency plus switching to zzzz rejects the pending spill without reserve admission. Network overrides were reset afterward.
- Injecting a missing URL into the query thumbnail in this local test triggers the real image error path: empty ordinary results, image mode and remove control retained, concise unavailable-source notice. Removing the query restores the remaining 47 valid initial photos. A clean reload reset this test mutation/failed state afterward.
- Mobile 390 x 844: native mouse pointer drop using Punta-Tuna source, image-query spill capped at 28 unique photos with 22 reserve, removable thumbnail, below-search Spill Again/Undo and no horizontal overflow. Native pointer checks here verify responsive behaviour, not physical touch input.
- Compact 390 x 320: an early two-row action design overlapped search (142 px panel ending at y154, search starting y133). A failing bounds test and single-row layout correction yield a 320 x 98 expanded panel at y12..110; search remains y133..187 and spill controls y199..239.
- Resizing 390 to 430 during a highlighted drag cancels submission, clears target state and adds no Undo step. Rapid full-motion image spill/Undo/text switches settle on 27 unique blue photos with zero reserve and no stale exiting elements. Reduced-motion image query/spill also works.
- Latest application error log readback returned no entries. Deliberately missing/blocked resource tests were separate from application exception checks.

## Evidence and limits

`c4-desktop.png`: full-motion settled image-query spill, source kept at its saved position, thumbnail/search and compact buttons. `c4-mobile.png`: 390 x 844 reduced-motion settled query spill. Both screenshots were inspected; state and motion checks used separate DOM/transform readback.

Chrome was disconnected/unavailable. The in-app browser's `Input.dispatchTouchEvent` is unsupported; its dispatch was attempted and rejected before any touch input. C4 native-touch handling therefore remains unverified; recheck using a capable browser/phone before C6. Earlier C3a/C3b touch evidence is historical and does not substitute for this feature's touch checks.

Relatedness is deterministic subject/colour matching and can include semantically different scenes sharing colours. No labelled visual/style relevance evaluation, image-feature model, live Jev call, stock API, uploads or durable persistence was added. The fixture provider's async boundary supports abort/stale rules but makes no network search request.

All viewport/media/network overrides were reset; the local test thumbnail mutation was cleared by reload. The final preview is a fresh home canvas. Publication identity is recorded in repository memory; preserve prior tags.

Implementation commit `0854a275b31099a68171be11a348ed526ff664c0` is pushed on main and verified through Git and the GitHub plugin. Fresh checkpoint tag `c4` includes these final notes; its final main/tag SHA is verified after push.
