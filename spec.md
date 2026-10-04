# Product and System Specification

Date: 2026-09-30. Updated: 2026-10-04 after C5a preparation; live C5 remains pending.
Scope: First working version of a single-screen image discovery website.

## Product contract

The homepage starts with a random sample from the eligible image collection. Users type without submitting. Results update through physical swat/gather motion on the same canvas. Search covers eligible catalogue records, not just the visible sample. "B" matches subject/tag prefixes; "blue" matches measured blue presence; "blue bird" combines colour with subject relevance. A stationary 750 ms primary-button/touch hold or keyboard activation opens a preview; hover does not. Dragging allows upright arrangement and Keep. Spill Again supplies another selection without disturbing kept photos. Dragging a catalogue photo into search starts image-based discovery. Detailed gestures, layering, and copy are defined in `design.md`.

## Chosen stack

- Next.js App Router, React, TypeScript: single application with server route handlers and a client-side interactive canvas.
- CSS variables and CSS transforms: custom visual tokens, complete-photo rotation, shadows, stacking, and responsive sizing. No component framework required.
- Motion for React: controlled entry/exit and scatter-rebalancing animation. Compose position, scale, and rotation on the complete photograph as one transform.
- PostgreSQL with Drizzle ORM remains the candidate catalogue implementation. C4 first establishes a provider-neutral retrieval interface; production storage and API sourcing are deferred until deployment planning. Local fixtures remain sufficient for interaction development.
- Sharp in a separate Node.js ingestion command: thumbnails, pixel sampling, and duplicate fingerprints. Do not run ingestion inside search requests.
- Official TypeSafe JavaScript SDK: server-only Jev adapter. Verify current SDK and model availability before implementation; pin installed dependency versions and commit the lockfile.
- Vitest for search/timer logic; Playwright for browser interactions and representative visual checks.
- GitHub for version control. Vercel is the proposed application host; provisioning and deployment are separate from repository creation.

## Boundaries and data flow

Source/fixture adapters -> eligible photo records and feature processing -> provider-neutral retrieval -> optional Jev interpretation/reranking -> result batches -> animated canvas. Image queries additionally use a separate image-feature adapter.

For testing continue using verified public-domain/CC0 fixtures. Add a separate reserve of related ocean/nature photos with provenance; exclude reserve IDs from the initial display and direct text-search pool until they are introduced through Spill Again. Afterwards introduced reserve IDs are eligible for session search. Deduplicate by ID, source URL, and image hash. Do not equate an aggregator label with verified rights. Retain source page, creator, licence URL, provider ID, and verification date. Production providers, API eligibility, licence policy, hosting/storage, and the earlier 500-1,000-asset target will be reviewed closer to deployment; no stock-provider integration is authorized by this specification update.

Each image record contains ID, title, tags, dimensions, thumbnail URL, preview URL, source page URL, creator, licence and licence URL, provider ID, rights verification date, colour coverage, fingerprint, and readiness state. Test records additionally declare initial/reserve pool membership. Only eligible ready records enter search. Keep image references replaceable so production may use provider URLs and cached metadata instead of a maintained photo directory; no particular API or permanent binary store is selected yet.

## Search

Normalize case and whitespace. Immediate prefix matching uses locally available metadata. Server retrieval queries the full catalogue using tags, title text, and colour constraints. Measure colours from thumbnail pixels converted to a perceptual or hue/saturation representation; establish named-colour bands and validate them with labelled examples. Initial meaningful-presence threshold: at least 5% of sampled pixels, with stronger coverage ranked higher. This threshold is a tunable product default and must exclude near-grey pixels from blue/red/etc.

Exact known colour words use deterministic colour filtering. The C5a adapter scores up to 72 trusted fixture candidates for multi-word intent against the query and their metadata. Exact named colour tokens constrain candidates before scoring. It cannot discover unseen visual facts from those metadata. Ask narrow typed questions and combine decisions in code. Record model identifier, latency, and usage. Cache normalized queries with catalogue/model version; do not call Jev on every raw keystroke. Use a two-second upstream timeout and fall back to deterministic retrieval on failure or low confidence. C5a provisional gate: confidence >=0.75 and score >=1.5 on a 0/1/2 relevance rubric; these defaults require live query evaluation. SDK/model are pinned to 0.6.0/jev-1.13.0. Requests debounce 250 ms; cache is bounded to 100 contexts for five minutes. Remote attempt rate is 30/minute and concurrency two per process. Logging/retries are off. Full C5 remains incomplete without a real Jev call.

The C5a route returns trusted candidate IDs, mode, reason and latency, plus model/usage for successful Jev decisions. The client resolves IDs within its permitted ready-record pool and binds results to the current query, admission and exclusions. Client aborts superseded requests and rejects stale responses. Backspace may restore photos. Clearing cancels requests and restores the latest unfiltered spill's ordinary layout while keeping kept photos fixed. Before any Spill Again action, this is the original session composition. Render a capped sample without duplicates; catalogue size must not create an unbounded DOM. Broad semantic text search remains bounded by available tags.

## Canvas interaction state

Separate photo identity/content from ordinary placements, kept placements, text/image query, preview state, admitted reserve IDs, batch seed, recent IDs, and undo history. Kept records store image ID, x/y, width/height, zero rotation, and kept-layer order; query filtering and new batches cannot overwrite them. Release removes kept status and returns the photo to query-dependent ordinary layout. It may then disappear if it does not match. Drag cancels competing layout motion for that photo; query/Spill Again cancels a pending gesture before updating the canvas. Use pointer capture with cancellation cleanup so release outside the canvas cannot leave a stuck drag or timer.

Normal hold/drag arbitration uses a 750 ms hold and initial 8 CSS px displacement threshold. Starting drag cancels preview; starting preview ends the drag candidate. Ctrl + primary-button drag selects hidden free arrangement at pointer-down, preserving ordinary size/rotation and bypassing preview, Keep, and image-search drop. Prevent the native image drag ghost/context menu during handled gestures. Provide keyboard preview, Keep/Release, and an accessible repositioning alternative; the undisclosed Ctrl gesture is only an optional shortcut.

Kept placement lasts throughout the session and stays above ordinary photos; search stays above both. Preserve aspect ratio during viewport fitting and keep controls reachable. Durable same-device persistence versus accounts/cross-device sync remains unresolved; do not silently choose an account or storage system. Initial Undo design stores at most 20 pre-action snapshots for completed drags, Keep, Release, and Spill Again. Undo restores photo IDs, placements, baseline, admitted reserve IDs, and batch/recent-ID state without another fetch or reroll. Typing and preview changes do not create history entries. Undo retains the current query; if it changed since the action, apply it to the restored eligible pool and reflow ordinary matches rather than showing unrelated saved placements. These numerical/scope defaults can be tuned at implementation.

C3a implementation defaults: up to 28 kept photos, counted toward the canvas cap so resize does not hide them. Photo arrow-key movement uses 10 CSS px (Shift 32 px); visible direction buttons use 20 px. Contextual actions avoid the search field. Session-local storage remains the current implementation; durable persistence is still undecided.

## Spill Again

Select a new capped batch for the active query from eligible initial and reserve candidates, excluding kept IDs and favouring IDs outside bounded recent history. Existing kept photos consume canvas capacity and appear exactly once. Exhausted alternatives may be reused; do not imply that each click discovers unique content forever. The button changes images and arrangement, preserving the current search. Preload the incoming batch before replacement; keep the old canvas usable on load/retrieval failure. Use revision IDs to ignore superseded batches. An empty query samples the general collection. Save an unfiltered baseline over the session's admitted pool using the new spill seed, separately from the active-query layout, so clear restores a general composition. Copy is exactly Spill Again; other actions remain Keep, Release, Undo.

C3b implementation defaults: 48 initial plus 24 separate CC0 ocean/beach/lake reserve fixtures. Deduplicate by ID, source URL and SHA-256 thumbnail bytes; measure actual decoded dimensions and pixel colours. Only successfully selected reserve IDs are admitted. Spills cap ordinary plus kept photos at 48 desktop / 28 mobile, while direct search retains the 72 / 28 render cap. Recent IDs are bounded to 144. Five-second load/decode timeout; cancellation on query, gesture, preview, mutation, Undo, blur, resize, image failure or unmount invalidates pending publication. Failure/stale completion adds no history or admission. Undo also covers completed keyboard repositioning; history is bounded to 20 snapshots. Search/selection/preview changes are excluded. Image-query UI is implemented in C4 and evaluated local features in C5a.

## Image query

Dropping an existing catalogue photo into search changes query mode to image with that photo's ID. Show a removable thumbnail instead of text; removing it clears, and typing switches to text mode. A kept source photo retains its kept placement. Ordinary drop elsewhere cannot accidentally submit search. Hidden Ctrl dragging never submits search. Search and Spill Again must both respect the image query and reject stale responses.

Implement related-photo retrieval for subject, colour, and visual style using an image-feature adapter distinct from Jev. Evaluate the mechanism on labelled ocean/nature fixtures before selecting a model or service. Metadata/colour-only matching can be an explicitly described intermediate prototype, but does not establish true visual-similarity completion. The former blanket deferral of image features/embeddings is superseded for this feature; model choice and remote processing require a dedicated implementation plan. No arbitrary uploads or model training are in scope.

C4 implements the intermediate prototype. `SearchQuery` is text or an existing image ID; mode-safe keys distinguish text from source identity in batch/Undo state. Related candidates share meaningful tags/title words or have named-colour histogram intersection at least 0.7, excluding the source. Direct search keeps reserve isolation; spill retrieval can select new reserve. Resolve source metadata independently of current visibility and admission so Undo can retain a source query. A failed source yields empty ordinary results and a removable query with a concise notice.

The fixture provider exposes ready records, get/search and abort-aware async retrieve, with a maximum of 72 candidates and existing identity/source/byte deduplication. It is a retrieval boundary, not a deployed API. Captured pointer release coordinates within actual form bounds select image mode; crossing alone, cancellation and Ctrl-held gestures cannot submit. Contextual Search provides keyboard access. Kept-source drops do not record placement changes. Query/mode changes add no Undo entries. Mobile pointer/viewport and compact controls passed; native C4 touch is unverified because the available in-app browser cannot dispatch it. Recheck before C6.

## Deferred product decisions

Navbar is required; contents, layout, and behaviour need discussion before implementation. Final Keep/Release/Undo naming, durable persistence, deployment providers/licensing/API rules, and production storage remain separate decisions. Continue app work against local verified fixtures while they remain open. C6 must not be declared deployment-ready until its applicable provider/licensing decisions and navbar requirements are resolved.

## Security and operations

API keys stay on the server and out of Git. Validate query length (maximum 120 characters), cap candidates, enforce request-rate limits, and restrict image ingestion URLs to approved providers. Search must continue without Jev availability. Log failures and service timings without retaining raw user queries by default. Document required environment variable names in `.env.example`, never values.

## Verification and acceptance

- Reference appearance: irregular overlaps, whole-photo rotation, tactile shadows, central readable search field.
- Non-matches travel fully off-frame with a swat; incoming photos gather from varied edges; survivors settle with varied timing within enlargement limits. Stable result sets do not rerandomize. Rapid typing redirects current motion without stale exits, duplicates, or queued transitions. Clear restores the latest baseline.
- Partial inputs, exact colours, combined queries, backspace, clear, zero matches, and matches outside the starting sample work.
- Hover does not open. A stationary hold remains closed at 749 ms and opens at 750 ms. Movement above the threshold, early release, cancellation, query change, blur, and unmount prevent stale preview opening. Only one overlay exists.
- Touch and keyboard users can open/close previews; Escape/backdrop, focus restoration, drag alternatives, mobile keyboard, and gesture cleanup work.
- Normal drag produces zero rotation and source proportions; Keep freezes placement/dimensions and survives filtering/new arrivals; Release returns to ordinary rules. Search and kept-layer priorities hold after repeated reshuffles and resize.
- Ctrl + primary-button drag preserves ordinary dimensions/rotation and allows stacking without preview, Keep, or search activation. No public hints advertise the gesture.
- Reserve photos do not appear before Spill Again; batches match the active query, exclude kept IDs, avoid recent IDs where possible, and handle exhausted alternatives/failure. Undo restores the previous batch/placements without fetching again.
- Image-drop search, removable thumbnail, mode changes, image-query reshuffling, cancellation, and kept-source preservation work. Validate labelled subject/colour/style relevance; distinguish metadata-only fallback from true visual similarity.
- Stale responses cannot replace current results; Jev timeout/failure preserves deterministic search.
- Reduced motion, missing images, mobile keyboard, and viewport resizing are checked.
- Aim for local filtering within 100 ms and smooth motion on a representative device. Measure actual results; do not claim benchmarks from targets.
- Every published asset has complete provenance. Live Jev verification is required before calling integration complete; mocks alone are insufficient.

## GitHub checkpoints

| Checkpoint | Deliverable | Gate before push |
| --- | --- | --- |
| C0 | Documents, Git setup, GitHub repository, ignore rules | Review docs; check staged files for secrets; verify remote |
| C1 | Static responsive scatter and central search using verified fixtures | Production build; desktop/mobile visual readback; rotation correction |
| C2 | Deterministic filtering, elimination, restoration | Search tests; stale-response checks; browser readback |
| C2-motion | Revise published C2 into physical swat/gather motion | Motion geometry, interrupted typing, stable layouts, desktop/mobile/reduced-motion readback |
| C3a | Hold preview, upright drag, Keep/Release, kept layering, hidden Ctrl arrangement | Timer/gesture tests; source ratio; query survival; focus, touch, pointer cancellation and resize |
| C3b | Reserve fixtures, Spill Again, bounded Undo | Pool isolation, batch diversity/exhaustion, kept preservation, snapshot restoration, browser readback |
| C4 | Provider-neutral fixture/catalogue retrieval and image-query UI | Provenance/duplicate/colour checks; drop arbitration; text/image mode; stale response handling |
| C5a | Evaluated local image features and tested Jev boundary/fallback | Frozen labelled comparison; feature hashes; tests/build; responsive readback; no live claim |
| C5 | Real Jev integration plus separate evaluated image-feature retrieval | Live Jev call; timeout/fallback/cache; labelled image relevance and honest fallback behaviour |
| Pre-C6 | Discuss and implement navbar; resolve deployment/persistence decisions applicable to release | Approved navbar design; explicit persistence contract; provider eligibility/licensing if deploying |
| C6 | Release candidate with approved expanded interactions | Build, relevant tests, accessibility/mobile/gesture checks, current documentation readback |

At each completed checkpoint update `memory.md` and `decisions.md`, run its checks, commit with the checkpoint ID, push to GitHub, and verify the remote commit matches. Do not wait until the entire project is complete. Failed gates stay local until resolved. If remote/authentication fails, preserve the commit and report it as unpushed. Never force-push or move an existing published checkpoint tag. Preserve c0/c1/c2; publish revisions/subcheckpoints with new tags c2-motion, c3a, c3b, then c4/c5/c6. Work on a checkpoint branch and fast-forward main after verification. Private repository: https://github.com/TitashSinha/spills. C0-C2, C2-motion, C3a, C3b and the C4 prototype are published; release identities are tracked in memory.md. C5a implements the evaluated fixture matcher and adapter preparation; full C5 live evidence is next. C4/C5a native touch needs rechecking before C6; the remaining expanded scope is approved for future checkpoints.

## Official references

- https://docs.typesafe.ai/introduction
- https://docs.typesafe.ai/cookbooks/rerank_typesafe.md
- https://docs.typesafe.ai/sdk/javascript.md
- https://nextjs.org/docs
- https://motion.dev/docs/react
- https://sharp.pixelplumbing.com/
- https://docs.openverse.org/api/


## Product identity

Website: **Spills**. GitHub repository: **spills**. Name approved by Titash on 2026-09-30; domain availability has not been verified.

## C5a actual image-feature scope

Precompute normalized 512-value CLIP vision vectors from verified thumbnail bytes using @huggingface/transformers@4.3.0, fp32 CPU, pinned Xenova/clip-vit-base-patch32 revision and checked weight SHA-256. No weights, model inference or external image processing enter the website. Hybrid score: 0.6 cosine + 0.25 pixel-colour intersection + 0.15 shared curated tag. Include a candidate with cosine >=0.5, a shared tag, or colour intersection >=0.7; return the best 24. Exclude the source, preserve reserve isolation and use identical candidates in image-query Spill Again. Missing/mismatched source features fall back to C4. Committed query batches render from their saved eligible IDs, so a later API response cannot blank a completed semantic spill.

The frozen small comparison improved aggregate P@5 but regressed rocky coast, mountains and clear rocky water, and failed the cyan-water/tower example. Lower ranks may share colours more than subject. See design/c5-verification.md for per-case results, methodology and remaining live/release gates. This does not complete general subject/style relevance or full C5.
