# C2 Physical Motion Implementation Plan

> **For agentic workers:** Use executing-plans to implement this plan inline, task by task. No subagent dispatch is requested. Steps use checkboxes to track new work.

**Goal:** Replace C2's robotic fade/reflow with swatting photos off the table and gathering new photos from varied edges.

**Architecture:** Keep existing filtering and seeded scatter as target composition. Add pure seeded edge-motion helpers; apply their targets to whole-photo Motion elements. Redirect changed queries from live transforms, with revision-aware exit/re-entry handling rather than a queue.

**Tech Stack:** Next.js, React, TypeScript, existing Motion dependency, CSS transforms, Vitest, desktop/mobile browser readback.

## Global constraints

- Preserve photo identity, original aspect ratio, whole-image/paper/shadow transforms, measured-colour filtering, and existing enlargement/source/viewport limits.
- Stable result sets do not rerandomize. No duplicated photos, continuous idle movement, model calls, or new controls in this checkpoint.
- Non-matches travel fully beyond a nearby edge; entrants arrive from varied edges and settle across the canvas.
- Initial timing ranges: exits 220-360 ms, entry 380-620 ms, survivor 400-650 ms, bounded stagger 0-120 ms. Treat these as browser-tuned defaults.
- Rapid typing redirects current movement. Reduced motion uses short fades with no edge travel, enlargement animation, or rotation animation.
- Preserve c2 tag. Publish only verified work under c2-motion.

## Task 1: Deterministic edge motion

Files: create src/lib/photo-motion.ts and src/lib/photo-motion.test.ts; consume Placement from src/lib/scatter.ts without altering its filtering contract.

Proposed interface: MotionTarget has x, y, rotation, duration, and delay. createPhotoMotion(placement: Placement, viewport: { width: number; height: number }, seed: number) returns { enter: MotionTarget; exit: MotionTarget; settleDuration: number }. Entry/exit coordinates use the same top-left convention as Placement.

- [x] Write failing tests requiring repeatable output for identical ID/seed/viewport, finite values, varied entry edges across a multi-photo fixture, bounded durations/delays, and a wholly off-screen exit even for a rotated portrait print.
- [x] Run npm test; confirm failures target missing/helper behaviour, not setup or unrelated code.
- [x] Implement seeded photo-level variation. For full edge clearance, compute rotated half-extents from absolute sine/cosine and width/height; place the photo centre beyond the selected edge plus a small margin, then convert back to top-left coordinates. Prefer the nearest edge for swats; distribute entering edges by ID/seed. Keep exit rotation restrained and whole-object.
- [x] Run npm test and npm run typecheck; all old layout/search/colour invariants must still pass.

## Task 2: Motion lifecycle and interruption

Files: modify src/components/photo-canvas.tsx; modify src/app/globals.css only if required for clipping or reduced-motion behaviour. Keep helper tests in Task 1's test file; add lifecycle-focused tests if extracted state logic requires them.

- [x] Connect incoming initial targets, survivor settle durations, and off-edge exit targets to PhotoPrint. Initial homepage display should not replay a long entrance every render; new arrivals use the gathering entrance.
- [x] Track the currently rendered transform for outgoing targets rather than assuming the previous layout destination was reached. Preserve keyed identity and avoid resetting remaining photos to an entry transform.
- [x] Ensure a returning ID during an exit cancels/reverses that exit without a stale completion removing it. Bound stagger; do not queue intermediate query layouts. Query edits with identical result IDs preserve their layout/motion seed.
- [x] Keep exiting prints noninteractive and aria-hidden; clear continues to focus search. Reduced motion bypasses physical movement and settles layout directly with short opacity changes.
- [x] Run npm test, npm run typecheck, and npm run build. Resolve regressions before browser review.

## Task 3: Browser acceptance and publication

Files: save design/c2-motion-desktop.png and design/c2-motion-mobile.png; update README.md, memory.md, decisions.md with actual results. Static screenshots supplement, but cannot prove, motion quality.

- [x] Start the local app. Inspect desktop blue, blue ocean, unmatched query, backspace, and clear. Observe swats fully leaving frame, varied-edge arrivals, natural survivor gathering, preserved ratios, and a readable central search bar.
- [x] Type quickly across changed result sets and restore a photo mid-exit. Check no delayed disappearance, duplicate ID, snap-back, queued motion, or console error. Repeat case/whitespace-equivalent queries and confirm layout stability.
- [x] Inspect mobile at 390 x 844, resize during a transition, and test reduced motion. Verify input focus, keyboard usability, no horizontal overflow, count caps, no duplicate prints, and original composition restoration before any future Spill Again feature exists.
- [x] Tune timings within the intended tabletop feel; record observed limitations without calling targets measured performance. Save evidence and document successful checks.
- [x] Run git diff --check and inspect staged changes; commit with C2-motion in the message. Fast-forward main from the checkpoint branch, create fresh c2-motion tag, push main/tag, and verify remote hashes with Git transport plus GitHub plugin readback. Do not retag published c2.

After publication, next work is C3a. This plan does not implement reserve photos, gestures, Undo, navbar, or image-feature retrieval.
