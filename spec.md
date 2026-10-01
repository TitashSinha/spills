# Product and System Specification

Date: 2026-09-30
Scope: First working version of a single-screen image discovery website.

## Product contract

The homepage starts with a random sample from a compiled image catalogue. Users type without submitting. Results update through animated photo elimination and introduction on the same canvas. Search covers the catalogue, not only the initial sample. "B" matches subject/tag prefixes; "blue" matches measured blue presence; "blue bird" combines colour with subject relevance. Hovering a photo for 750 ms opens a preview. Details and styling are defined in `design.md`.

## Chosen stack

- Next.js App Router, React, TypeScript: single application with server route handlers and a client-side interactive canvas.
- CSS variables and CSS transforms: custom visual tokens, complete-photo rotation, shadows, stacking, and responsive sizing. No component framework required.
- Motion for React: controlled entry/exit and scatter-rebalancing animation. Compose position, scale, and rotation on the complete photograph as one transform.
- PostgreSQL with Drizzle ORM: catalogue, provenance, tags, colour coverage, and ingestion status. Local development can use PostgreSQL in Docker; production uses managed PostgreSQL.
- Sharp in a separate Node.js ingestion command: thumbnails, pixel sampling, and duplicate fingerprints. Do not run ingestion inside search requests.
- Official TypeSafe JavaScript SDK: server-only Jev adapter. Verify current SDK and model availability before implementation; pin installed dependency versions and commit the lockfile.
- Vitest for search/timer logic; Playwright for browser interactions and representative visual checks.
- GitHub for version control. Vercel is the proposed application host; provisioning and deployment are separate from repository creation.

## Boundaries and data flow

Source adapters -> provenance review -> image ingestion and processing -> PostgreSQL catalogue -> retrieval -> Jev interpretation/reranking -> API response -> animated canvas.

Begin with verified public-domain/CC0 assets discovered through Openverse and their original providers. Do not equate an aggregator label with verified rights. Retain original source page, creator, licence URL, provider ID, and verification date. Only ingest/store derivatives when source terms allow it. Exclude unresolved licences. No arbitrary live web scraping. Initial catalogue goal: 500-1,000 unique assets. Deduplicate by provider ID/source URL and image hash. Start with source titles and tags; automatic vision captioning is outside the first version.

Each image record contains ID, title, tags, dimensions, thumbnail URL, preview URL, source page URL, creator, licence and licence URL, provider ID, rights verification date, colour coverage by named colour, fingerprint, and readiness state. Only ready, verified records enter search. Derivatives may initially live in local public assets for a small fixture; production stores them in object storage with a replaceable storage adapter.

## Search

Normalize case and whitespace. Immediate prefix matching uses locally available metadata. Server retrieval queries the full catalogue using tags, title text, and colour constraints. Measure colours from thumbnail pixels converted to a perceptual or hue/saturation representation; establish named-colour bands and validate them with labelled examples. Initial meaningful-presence threshold: at least 5% of sampled pixels, with stronger coverage ranked higher. This threshold is a tunable product default and must exclude near-grey pixels from blue/red/etc.

Exact known colour words use deterministic colour filtering. Jev handles ambiguous intent and scores up to 30 retrieved candidates against the query and their metadata. It cannot discover unseen visual facts from those metadata. Ask narrow typed questions and combine decisions in code. Record model identifier, latency, and usage. Cache normalized queries with catalogue/model version; do not call Jev on every raw keystroke. Use a two-second upstream timeout and fall back to deterministic retrieval on failure or low confidence. Initial confidence gate: 0.7, to be evaluated with test queries.

Responses include query, request ID, ordered image records, and whether matching used Jev or fallback. Client aborts superseded requests and rejects stale responses. Backspace may restore photos. Clearing cancels requests and restores the original layout. Render only a capped sample of results; do not promise to display every catalogue match simultaneously. Broad semantic search quality is bounded by available tags; embeddings are a later option if measured retrieval quality requires them.

## Security and operations

API keys stay on the server and out of Git. Validate query length (maximum 120 characters), cap candidates, enforce request-rate limits, and restrict image ingestion URLs to approved providers. Search must continue without Jev availability. Log failures and service timings without retaining raw user queries by default. Document required environment variable names in `.env.example`, never values.

## Verification and acceptance

- Reference appearance: irregular overlaps, whole-photo rotation, tactile shadows, central readable search field.
- Filtering enlarges and repositions surviving photos with new rotations, filling the canvas within enlargement limits; clear restores the initial composition. Stable result sets do not trigger repeated randomization.
-  Partial inputs, exact colours, combined queries, backspace, clear, zero matches, and matches outside the starting sample work.
- 749 ms hover does not open; 750 ms opens; cancellation and transfer to preview work; only one overlay opens.
- Touch and keyboard users can open/close previews, Escape works, and pinned focus is managed.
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
| C3 | Hover/click/tap/keyboard preview | Timer tests; focus, Escape, transfer, touch checks |
| C4 | Catalogue ingestion, provenance, colours, full-catalogue retrieval | Sample ingestion; duplicate and licence checks; colour fixtures |
| C5 | Real Jev integration, cache, timeout, fallback | Live API call; failure-path tests; usage and latency measurement |
| C6 | Release candidate | Build, relevant tests, accessibility/mobile checks, documentation readback |

At each completed checkpoint update `memory.md` and `decisions.md`, run its checks, commit with the checkpoint ID, push to GitHub, and verify the remote commit matches. Do not wait until the entire project is complete. Failed gates stay local until resolved. If remote/authentication fails, preserve the commit and report it as unpushed. Never force-push. Use `main` for this solo initial build unless repository policy requires branches. Tag verified checkpoints c0 through c6. Private repository created at https://github.com/TitashSinha/spills; initial checkpoint commit and local Git setup remain pending. Default repository name: `spills`; default visibility: private. Resolve owner from the authenticated GitHub account.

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




