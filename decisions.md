# Decisions

Date: 2026-09-30

User requirements are accepted. Engineering values below are initial defaults, subject to review and measured validation.

| ID | Decision | Reason / status |
| --- | --- | --- |
| D01 | One homepage; search and preview stay on it | User requirement |
| D02 | Scattered photographic prints with overlaps and 3D feel | Approved visual direction |
| D03 | Transform image, border, and shadow as a unit | Explicit correction to AI reference |
| D04 | 750 ms hover preview; tap/click/keyboard can pin it | User requested 700-800 ms; accessible default |
| D05 | Superseded by D17: rebalance position, size, and rotation during filtering | User correction on 2026-10-01 |
| D06 | Search the entire catalogue, introduce matches beyond the starting sample | Prevent random homepage sample from hiding relevant results |
| D07 | Prefix matches for incomplete inputs; deterministic pixel colour matches; Jev for semantic judgment | Separates immediate behaviour from uncertain decisions |
| D08 | Next.js + TypeScript + CSS + Motion; PostgreSQL/Drizzle; Sharp; TypeSafe SDK | One language, server-held keys, simple image processing, no WebGL dependency |
| D09 | Public-domain/CC0 first, with original-source verification | Implements strict reusable-image scope |
| D10 | No embeddings or automated vision captions in first version | Validate metadata retrieval before expanding infrastructure |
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
