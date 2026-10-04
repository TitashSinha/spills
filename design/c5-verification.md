# C5a verification — 2026-10-04

Scope: evaluated local image retrieval and tested Jev server boundary/fallback. **Full C5 is incomplete:** no API key was configured, no request reached the real Jev service, and real model latency/usage/confidence/relevance remain unverified. No `c5` tag is justified.

## Image evaluation

Prepared 72 normalized 512-dimensional vision vectors with `@huggingface/transformers@4.3.0`, fp32 CPU inference, `Xenova/clip-vit-base-patch32` pinned to `d15189d7028b43f1d3e65039190477f6af591c2a`. The model weight SHA-256 matched the pinned repository LFS record: `fd6e1402a588279d1723c7534d4bcba5bc0b14b47dfab0e46f8c47b8270d7d40`. Each entry binds to verified thumbnail bytes; fixture tests separately verify actual bytes. Weights remain in ignored `tmp/model-cache`, outside the application bundle. Only derived vectors and provenance are included in the client.

Eight source cases were visually labelled from a numbered contact sheet before inspecting rankings. Standalone CLIP cosine >=0.7 scored 28.75% precision at five versus C4's 42.5% on those development cases; it was rejected. A hybrid hypothesis uses 0.6 cosine + 0.25 measured-colour histogram intersection + 0.15 shared curated tag. Admit a candidate with cosine >=0.5, a shared tag, or colour intersection >=0.7; return up to 24 ranked photos, excluding the source. Four further source cases were labelled before running that hybrid's rankings. Parameters stayed fixed for those cases.

| Pool of evaluated cases | C4 baseline P@5 | Hybrid P@5 |
| --- | ---: | ---: |
| Eight development sources, initial and spill pools | 42.5% | 50.0% |
| Four additional sources, initial and spill pools | 45.0% | 55.0% |
| All twelve sources, both pools | 43.3% | 51.7% |

This is agent-labelled prototype evidence on one 72-photo catalogue, not user research, external validation or production accuracy. Each source was checked twice, across the initial-only and spill pools; these are not 24 independent source samples. C4 has no similarity ranking, so its first five follow existing manifest order. Missing slots count as non-relevant. Full results: [relevance data](c5-relevance.json). Reproduce with `npm run evaluate-features`.

Regressions: rocky-coast spill P@5 falls from 0.4 to 0; mountain cases from 1 to 0.8; clear rocky water spill from 0.4 to 0.2. The cyan-water/tower source remains 0 in both pools, influenced by its mountain tag and composition. Some lower-ranked results share broad colours rather than the desired subject. Monochrome style has only one relevant fixture, limiting P@5 to 0.2. These failures require broader curation and further relevance evaluation before deployment. Missing/mismatched source vectors use the C4 metadata/colour fallback; malformed candidate vectors cannot create records.

## Jev boundary and automated checks

Official SDK pinned to 0.6.0; fixed endpoint and `jev-1.13.0`. A typed score per permitted candidate uses metadata only, confidence >=0.75 and score >=1.5 as provisional defaults. Preserve baseline matches; enforce explicit pixel-colour constraints before scoring. No photos, source URLs or key enter model state. API key is server-only; logging and retries are disabled. No real key exists in the repository.

250 ms client debounce, 2 second server deadline even for ignored cancellation, 3 second client timeout, 100-entry/5-minute cache, 30 remote attempts/minute and two concurrent attempts per process. Requests cap query length at 120, IDs at 72 and JSON body at 16 KiB. This process-local protection is not distributed deployment protection. Failed/invalid/low-confidence/unconfigured results use deterministic search. Successful spills retain their committed IDs without waiting for another semantic request.

80 tests across 19 files pass; typecheck/build pass. `npm audit` reports zero vulnerabilities. Tests cover source identity/feature hashes, evaluation, reserve isolation, shared matching, cache bounds/expiry, colour constraints, invalid and unknown answers/model, deadline, cancellation/stale responses, SDK payload/retry policy, atomic spills and the existing canvas/gesture/history/motion behaviour. SDK tests use an injected transport and do not establish live integration.

Production HTTP checks: normal unconfigured query 200 with six baseline IDs, invalid query/unknown ID 400, foreign origin 403, oversized body 413; responses are no-store. The first browser test found a 403 for legitimate same-origin requests because Next's internal localhost URL differed from the browser's 127.0.0.1 Host. The corrected origin check has a regression test; subsequent actual browser requests return 200/fallback/unconfigured. Browser fallback took 2 ms in that check; this is local fallback latency, not Jev latency. `npm run verify-jev` correctly exits nonzero while unconfigured.

## Browser readback

In-app browser, desktop 1280 x 720 and mobile viewport 390 x 844, pointer/mouse and keyboard input. Native phone touch remains unavailable and must be rechecked before C6.

- Home: 48 unique initial photos; no reserve admission. Blue: 27; blue ocean: six before admission. Image query: source thumbnail and up to 24 ordinary related prints.
- Stationary 790 ms mouse hold opens the preview; normal moving drag highlights the search target and release starts feature-based image search without recording an arrangement.
- Keep + image-query Spill Again: 16 reserve prints appear; kept transforms, width and height stay exactly unchanged. Source kept geometry survives query mode changes. Undo restores exact IDs/transforms/dimensions and zero reserve admission for the prior snapshot.
- Mobile image search/spilling: 25 unique photos including one kept source; all visible images loaded, no horizontal overflow, search width 358 px and compact controls remain usable. After reserve admission, blue ocean returns 14 in that session.
- Blocked API retains deterministic six blue-ocean results. Rapid ocean/empty/blue edits settle at 27 unique blue photos without stranded exits. Full and reduced motion were exercised.
- After reload: clean 48-photo home, no console warnings/errors. Network/media/viewport overrides reset; preview tab retained.

Evidence: [desktop](c5-desktop.png), [mobile](c5-mobile.png). Screenshots show composition; gestures, exact Undo and motion were checked separately. Image readiness/failure/cancellation logic is covered by automated checks; this pass did not simulate every prior C4 source-error/native-touch scenario.

## Remaining C5 gate

Configure `TYPESAFE_API_KEY` in ignored `.env.local` using the [official key dashboard](https://console.typesafe.ai/keys), restart the server, run `npm run verify-jev`, and evaluate real decisions on representative queries. Record actual model, usage and latency; revisit the provisional confidence/rubric defaults. Verify real unavailable/deadline behaviour before tagging full C5. Navbar, persistence, stock-provider licensing and deployment remain separate decisions.
