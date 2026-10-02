# C3a Interaction Implementation Plan

> **For agentic workers:** Execute inline with executing-plans. No subagent dispatch is requested. The expanded design/spec was already approved by Titash; this plan implements that scope.

**Goal:** Add exclusive hold/drag gestures, uncropped modal previews, session-local Keep/Release, and the undisclosed Ctrl arrangement.

**Architecture:** Extract PhotoPrint from the canvas, preserving C2-motion. A small pointer controller arbitrates the 750 ms hold against displacement above 8 CSS px. Pure immutable canvas helpers keep ordinary arrangements separate from kept placements. Native modal dialog supplies focus containment; visible contextual actions supply keyboard equivalents.

**Tech Stack:** Existing React/TypeScript/Motion/CSS, Vitest fake timers, desktop/mobile Chrome readback. No new service, dependency, account, or persistence layer.

## Constraints and implementation choices

- Hold: primary mouse/touch contact, 750 ms; movement >8 px cancels preview and starts drag. Early release selects contextual actions only. Hover never previews. Ignore secondary pointers/buttons.
- Normal drag: upright original ratio, fit in desktop 320x240 or mobile 240x200, within source/viewport limits. Kept repositioning retains saved dimensions unless viewport fitting requires reduction. Cancel restores the previous placement.
- Ctrl mode is chosen on pointer-down for ordinary photos only; preserve live size/rotation, raise above ordinary peers, and bypass preview/Keep/image search. No visible instructions mention it.
- Keep/Release copy stays exact. Kept placements survive filtering; ordinary manual arrangements reset on query change. Kept > ordinary, search > kept, preview above all. No Spill Again/Undo/image-search controls in C3a.
- Implementation default: at most 28 kept photos, matching the smallest canvas cap, so all kept photos remain visible on mobile resize. A full-limit attempt reports a concise status. Count kept photos toward ordinary render capacity; never duplicate IDs.
- Keyboard: Enter/Space opens preview; arrow keys move the focused photo upright (Shift for larger steps). Visible Move actions expose direction buttons, so repositioning does not depend on an undisclosed shortcut.
- Query changes, resize, blur, capture loss, pointercancel, removal, and unmount cancel pending gestures/timers. A cancelled drag never commits. Preview closes on query change/removal; Escape/backdrop/Close restore focus when the trigger survives.
- Keep lasts for the session. Refresh persistence remains undecided. Preserve approved photo fading and placeholder.

## Task 1: Gesture controller and placement state

Files: src/lib/photo-gestures.ts + tests; src/lib/canvas-state.ts + tests.

Interfaces: PhotoGesture.start({pointerId,x,y,ctrlKey,kept,isPrimary,button}), move({pointerId,x,y}), end(pointerId), cancel(). Callbacks onPreview/onTap/onDragStart/onDragMove/onDrop/onCancel. Pure helpers: uprightPlacement(source, placement, viewport), fitPlacement(placement, viewport), placePhoto(state, placement, free), keepPhoto(state,id), releasePhoto(state,id), resetOrdinary(state), composePlacements(ordinary,state,viewport).

- [x] Write timer tests before implementation. Example: start -> advance 749 ms -> no preview; advance 1 ms -> one preview. Move 9 px -> drag, then advance 750 ms -> no preview. Cover early release, cancel, another pointer, Ctrl mode, kept Ctrl mode, and preview exclusivity.
- [x] Write pure state tests for upright/source ratio, viewport fitting, fixed kept dimensions, search survival, Release, no duplicates, mobile capacity, layering, and ordinary reset. Example: keep A, compose([B], state) -> A and B; resetOrdinary retains A; release A removes its override.
- [x] Run npm test against the missing modules, implement the controller/helpers, then run npm test and npm run typecheck. Use immutable records; avoid backend/storage state.

## Task 2: Photo interaction and preview

Files: new src/components/photo-print.tsx and photo-preview.tsx; modify photo-canvas.tsx and globals.css.

- [x] Extract the current whole-print Motion renderer; retain live-value exits, seeded targets, and guarded completions. Add pointer capture and direct MotionValue dragging. Query/resize cancellation restores prior props and clears capture/timer.
- [x] Connect exclusive controller callbacks: drag starts from live values; normal mode sets upright fixed size; free mode retains live geometry; drop commits once; cancellation commits nothing. Parent owns kept/manual placements and selection.
- [x] Add a focusable photo trigger, contextual Keep/Release/View/Move/dismiss actions, and visible direction controls. Keyboard movement uses the same placement rules as pointer dragging. Keep limit/canvas cap must produce an honest status.
- [x] Add one native modal dialog with image contain sizing, title/creator/source/licence, Close and backdrop/Escape cancellation. Hold preview survives pointer release. Restore trigger/search focus when available. Query/removal closes it.
- [x] Wire query/blur/removal/resize cleanup and preserve fixed kept placements above new ordinary matches. Run npm test, npm run typecheck, npm run build.

## Task 3: Browser review and checkpoint publication

Files: design/c3a-desktop.png, design/c3a-mobile.png, design/c3a-verification.md; README.md, memory.md, decisions.md, implementation-plan.md, and this checklist.

- [x] Desktop: hover stays closed; stationary hold opens; early release/movement cancels hold; preview survives release; Close/Escape/backdrop, metadata, focus trap/restoration work. Drag/drop/Keep, query survival, Release, Ctrl layering/geometry, cancelled drag, and keyboard Move work.
- [x] Mobile 390x844: primary touch hold/drag, pointercancel, source proportions, kept fitting, reachable controls, preview and search focus/keyboard resize. Verify no overflow/duplicates. Test reduced motion and rapid query edits without stale preview/drag effects. Restore emulation defaults.
- [x] Record actual results and limitations; screenshots show appearance, separate live interaction checks prove gestures. Run npm test, npm run typecheck, npm run build, git diff --check; inspect the final diff.
- [x] Commit C3a, fast-forward main, create new c3a tag, push main/tag, and compare remote hashes using Git transport and the GitHub plugin. Preserve c2/c2-motion tags. C3b is next.
