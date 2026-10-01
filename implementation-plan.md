# Spills C0–C1 Implementation Plan

Date: 2026-10-01. Approved input: design.md, spec.md, revised wireframes.

Goal: publish planning and build the responsive photographic scatter. Architecture: a Next.js page renders a client canvas from a provenance-bearing fixture manifest; a pure layout function assigns deterministic seeded position, rotation, size, and layer. Full catalogue and Jev arrive in later checkpoints.

Stack: Next.js App Router, TypeScript, CSS variables/transforms; Vitest for layout invariants and browser readback for presentation. Install and lock current packages. Motion is deferred until C2 actually needs transitions.

## C0 — Publish planning

- [x] Create README.md and .gitignore. Review the four project documents and revised wireframes for consistency.
- [x] Publish these documents and design references to private TitashSinha/spills using native Git transport with existing credentials; verify through the GitHub plugin the resulting remote commit.
- [x] Initialize local Git, configure origin, and work on build/c1-visual-canvas rather than overwriting unrelated work.

## C1 — Visual canvas

Files: package.json, package-lock.json, tsconfig.json, next-env.d.ts, src/app/layout.tsx, src/app/page.tsx, src/app/globals.css, src/components/photo-canvas.tsx, src/lib/scatter.ts, src/lib/scatter.test.ts, src/data/photos.json, public/photos/*, scripts/prepare-fixtures.ps1.

- [x] Install Next.js/React/TypeScript/Vitest dependencies. Add dev/build/typecheck/test scripts.
- [x] Prepare a small fixture set from Wikimedia Commons file metadata whose explicit licence is CC0, with source URLs, creator, dimensions, verification date, and local thumbnails. Reject other or restricted records. Do not claim a 500-image catalogue.
- [x] Write tests that require identical inputs/seed to preserve a layout, different seeds to change it, unique photo IDs, finite viewport-relative transforms, mobile count limits, and rotations within bounds. Run before scatter implementation and confirm failure.
- [x] Implement createScatter(photos, width, height, seed), producing id, x, y, width, height, rotation, and zIndex. Use jittered coverage cells to avoid giant holes while retaining irregular overlapping placement. Never duplicate an asset to meet a target count.
- [x] Render each photo as one transformed print with border and shadow. Add ResizeObserver, one session seed, a fixed centred search input, image failure handling, accessible labels, and reduced-motion CSS. Search is intentionally inactive at this visual checkpoint; do not fake backend results.
- [x] Run npm test, npm run typecheck, npm run build. Start the local server and inspect desktop and mobile in the browser; verify image loading, actual rotation of image contents, legibility, viewport coverage, and resize behaviour.
- [x] Save visual evidence. Update README/memory/decisions with actual results and limitations. Commit and publish C1 through GitHub; verify the remote commit and file content.

## Remaining checkpoints

C2 adds real deterministic filtering plus animated enlargement, movement, and rotation. C3 adds 750 ms hover previews and accessible pinned preview. C4 expands catalogue ingestion, storage, and pixel colour analysis. C5 adds live Jev with cache/timeout/fallback. C6 validates release readiness. Each needs its own detailed task plan before implementation and its spec-defined publication gate.
