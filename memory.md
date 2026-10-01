# Project Memory

Updated: 2026-10-01

This is repository-local working memory, not the user's global Codex memory.

## User intent

Titash wants one aesthetic homepage of compiled reusable images, with a central search field. Typing progressively eliminates irrelevant photographs. The approved direction resembles photographs thrown on a floor: rotated, overlapping, and physically layered. A continuous 700-800 ms hover previews a photo; chosen default is 750 ms.

## Approved references and correction

- `design/homepage-scattered-reference.png`: approved visual direction, approximately 90% aligned.
- `design/homepage-reference.png`: earlier grid direction, superseded.
- `design/reference-notes.md`: image and frame must rotate together. The generated reference has inconsistencies that implementation must correct.

## Current state

C0 published to main as fb0fb364cc40c80aced670f727619354a09e45ab, verified through the GitHub plugin. C1 published to main and tagged c1 at a75d500d4d7e5f27de47edd61ba565853fa6d86f; implemented on build/c1-visual-canvas: Next.js/TypeScript, seeded responsive scatter, central input, and 48 curated source-labelled CC0 photographs. Search filtering, previews, database catalogue, and Jev are not implemented yet.

Verification: four layout tests pass; TypeScript check and production build pass. Chrome desktop 1910x901 loaded 48/48 photos; mobile 390x844 loaded 28/28 with no horizontal overflow. Evidence: design/c1-desktop.png and design/c1-mobile.png. Local production server runs at http://127.0.0.1:3000 (exec session 4046); availability depends on the process staying alive.

## Continuation

Next checkpoint C2: plan and implement deterministic filtering with elimination and animated enlargement, relocation, and randomized rotations. Keep C3 previews and C5 live Jev separate. At every checkpoint verify, commit, push, tag, and confirm the remote SHA. Git transport already authenticates using existing credentials; use the GitHub plugin for repository management/readback. No GitHub CLI authentication is required.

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
