# C3b verification

Date: 2026-10-04. Production build served at http://127.0.0.1:3001.

## Automated checks

- 43 tests across 10 files pass, including batch isolation/admission, relevance, kept exclusion, diversity/exhaustion/caps, immutable 20-entry history, query retention, failure/abort/timeout cleanup, and stale loader rejection.
- TypeScript check and production build pass.
- All 72 manifest records match actual decoded file dimensions/orientation and SHA-256 thumbnail bytes. The catalogue contains 48 initial plus 24 reserve photographs, with CC0/source/creator/verification metadata and measured colour coverage. ID/source/hash deduplication leaves 72 unique records.
- New helper tests first failed before implementation. Actual-file assertions also caught source thumbnail metadata differing from downloaded file dimensions; manifests now use file measurements.

## Browser readback

- Initial desktop canvas: 48 unique photos, no reserve, Undo disabled. Before admission, Kitaimaizumi returns no photos; Spill Again admits its two matching reserve photos. Clear restores a 48-photo general baseline over the admitted pool.
- Changing to blue and undoing that spill retains blue, removes reserve admission, and restores 27 initial matches. Successful spills preserve the current query.
- Desktop normal drag then Keep: repeated general spills produce 48 unique photos, bring in the reserve, and change selection while kept position/dimensions stay identical. Two successive Undo operations restore the exact earlier settled IDs/transforms/dimensions.
- Visible Move, arrow-key movement and undisclosed Ctrl drag can each be undone. Ctrl drag retains ordinary size/rotation and exposes no special UI hint. Release followed by another query and Undo restores the kept record while retaining that query.
- Blocking reserve URLs with cache disabled fails preload: prior IDs/transforms/dimensions remain unchanged, no admission/history is added, and a concise retry message appears.
- Artificial network latency followed by a new query rejects late completion. Resize also cancels pending admission. Old photos stay visible while loading; no stale batch is committed.
- Empty searches retain controls and show a concise notice. An exhausted single-photo search reuses its match without duplicates; clear still restores the general baseline. A mobile canvas with all 28 photos kept reports that a photo must be released and leaves it intact.
- At 390 x 844, native touch drag/Keep then blue Spill Again shows 28 unique photos with 18 reserve and fixed kept geometry. Undo retains blue/kept state and removes reserve admission. Controls fit without horizontal overflow.
- At 390 x 320, search, Spill Again/Undo and expanded Move directions remain in bounds without overlap. This is a compact viewport simulation, not a physical-device keyboard certification.
- Keyboard Enter activates Spill Again. Focus returns to its button after readiness; Undo returns focus to search. Latest desktop blue spill has 45 unique photos including 18 reserve and one kept unrelated photo.
- Full-motion rapid spill/Undo/query changes settle without duplicate or stale exiting photos. Reduced motion remains usable. Exact geometry comparisons were made only after transforms and dimensions stopped changing across frames; an earlier in-flight readback was discarded.
- Browser viewport, media and network overrides were reset, followed by a clean home reload. System reduced-motion settings were not changed.

## Visual evidence and limits

- `c3b-desktop.png`: blue query, full-motion settled composition, one kept photo, Spill Again/Undo beside search.
- `c3b-mobile.png`: 390 x 844 blue query, settled reserve spill, compact controls below search.

Screenshots were inspected; motion and state invariance were checked separately through browser readback. Tactile option/button pops remain visual only. Deduplication hashes exact thumbnail bytes; it does not detect perceptually similar images. Relatedness remains metadata/pixel-colour matching. No production provider, arbitrary upload, durable persistence, image-feature model or live Jev call was added. Mobile checks use browser touch/viewport emulation, not a physical phone. C4 is next.

## Publication

Implementation commit `8e80840e0f4f35049e6e2d621a4fafbbc717ee58` was fast-forwarded to main, pushed, and verified through Git and the GitHub plugin. Fresh tag `c3b` includes these final release notes; its final main/tag SHA is checked after push. Existing published tags remain intact.
