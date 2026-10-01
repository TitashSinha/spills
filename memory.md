# Project Memory

Updated: 2026-09-30

This is repository-local working memory, not the user's global Codex memory.

## User intent

Titash wants one aesthetic homepage of compiled reusable images, with a central search field. Typing progressively eliminates irrelevant photographs. The approved direction resembles photographs thrown on a floor: rotated, overlapping, and physically layered. A continuous 700-800 ms hover previews a photo; chosen default is 750 ms.

## Approved references and correction

- `design/homepage-scattered-reference.png`: approved visual direction, approximately 90% aligned.
- `design/homepage-reference.png`: earlier grid direction, superseded.
- `design/reference-notes.md`: image and frame must rotate together. The generated reference has inconsistencies that implementation must correct.

## Current state

Created `design.md`, `spec.md`, `memory.md`, and `decisions.md`. No application code, live image catalogue, exists yet. A private GitHub repository now exists at https://github.com/TitashSinha/spills. Workspace initially contained only the design folder. GitHub CLI was not found on PATH during this session. GitHub plugin authentication verified as TitashSinha. Spec defaults are documented and await user review before implementation.

## Continuation

Read `design.md` for appearance and interactions, `spec.md` for architecture and acceptance gates, and `decisions.md` for choices and changes. Next: review these documents, create state wireframes, then prepare a coding plan and start C0. At each coding checkpoint verify, update these records, commit, push, and verify GitHub's commit. Report actual verified states without calling mock integrations live or local commits pushed.


## Website name

Titash approved **Spills** on 2026-09-30. Planned GitHub repository: **spills**. Repository created and verified private through the GitHub plugin; initial commit is pending C0. The existing local folder remains jev-concept-website.




## GitHub connection and repository

GitHub plugin installed and authenticated as TitashSinha. Created https://github.com/TitashSinha/spills in the browser because the plugin has no repository-creation tool. Plugin verified private visibility and push/admin permission. Repository is empty; no files or checkpoint commits have been pushed. CLI authentication was not performed. A portable GitHub CLI package was downloaded before the user chose the plugin.


## 2026-10-01: Wireframes

Created design/wireframes.svg and design/wireframes.md with five paired desktop/mobile states: home, filtering, results, pinned preview, and empty. Static design artifacts only; awaiting review. No checkpoint files pushed yet.


## 2026-10-01: Filtering correction

Home wireframe received positive feedback. During filtering, enlarge, reposition, and rerotate survivors to preserve a full scattered-photo canvas. Fixed positions/rotations and persistent gaps are superseded. Filtering/results SVG panels require revision; see D17 and design.md.


## 2026-10-01: Revised wireframes

Revised design/wireframes.svg filtering and results panels on desktop and mobile: surviving photos enlarge, move, and rotate to refill the canvas. Home remains unchanged. Revised layout is ready for review; no application code or GitHub publication in this step.

