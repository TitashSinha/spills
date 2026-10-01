# Spills

A single-screen photographic discovery canvas: scattered prints, one search field, and progressive filtering powered by Jev.

Planning: [design](design.md), [specification](spec.md), [decisions](decisions.md), [current state](memory.md).

## Checkpoints

C0 planning and repository; C1 visual canvas; C2 filtering; C3 previews; C4 catalogue; C5 live Jev; C6 release verification.

Each checkpoint is verified and published separately. No service keys belong in this repository.

## Run locally

Requires Node.js 20.9 or later. Run `npm ci`, then `npm run dev`, and open http://127.0.0.1:3000.

Validation: `npm test`, `npm run typecheck`, `npm run build`.

## Current implementation

C1 provides a responsive scattered-photo canvas and a central input. The input accepts text but does not filter yet; filtering, hover previews, and Jev are subsequent checkpoints. Forty-eight local CC0 photo fixtures carry provenance in `src/data/photos.json`; the mobile canvas samples 28 without duplication. The image, paper edge, and shadow rotate as one object.

Fixture preparation: `pwsh -File scripts/prepare-fixtures.ps1`. Wikimedia Commons file metadata is checked for CC0 and restrictions. This is a small curated fixture set, not the production catalogue. Diagrams, museum artwork, and ambiguous third-party-labelled sources are excluded from this prototype selection.

Visual evidence: `design/c1-desktop.png` and `design/c1-mobile.png`.
