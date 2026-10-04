# Design

Date: 2026-09-30. Updated: 2026-10-04.
Status: Expanded interactions approved by Titash; C2-motion, C3a, C3b and C4 are implemented and verified within their documented scope. C5 will evaluate image features and integrate Jev. Numerical values below are engineering defaults.

## Experience

One homepage, one central search bar, and a full-viewport scatter of photographs. The photographs are the search results and can be arranged and kept on the same canvas. No separate results page. Background is warm ivory. Photographs are colourful and the interface is restrained. A navbar is required, but its contents and placement await a separate discussion; the earlier prohibition on navigation is superseded.

Reference: `design/homepage-scattered-reference.png`. See `design/reference-notes.md` for the recorded AI artifact. Rotate the image, border, and shadow together; never counter-rotate image contents.

## Canvas and photographs

Use DOM elements with CSS transforms rather than WebGL. Seed a random arrangement once per page session, with varying positions, sizes, stacking orders, and rotations. Layer photographs across viewport edges with irregular overlaps. Ensure some portion of each interactive photograph remains visible. Avoid a regular grid. Use approximately 60-100 visible photos on desktop and 20-35 on mobile; caps are performance defaults, not the entire catalogue.

Initial tokens: canvas #F4F1EB; paper #FFFDF8; text #262626; muted text #737373. System sans-serif typography. Photo widths 130-260 px on desktop; rotation -24 to +24 degrees; 4 px paper border; 2 px corners. Shadows vary subtly with elevation, using a small contact shadow plus a broader soft shadow. No continuous idle animation. Keep photographs close to flat, with restrained perspective tilt.

Search field: centred in viewport, width min(440 px, viewport minus 32 px), height 60 px desktop / 52 px mobile, 18 px corners, opaque ivory, subtle shadow, 18 px text, thin search icon. Placeholder: "What do you have in mind?". It stays above photographs and remains accessible when the mobile keyboard opens.

## Search motion

Show immediate local matches; a future 250 ms typing debounce triggers server interpretation. Replace C2's synchronized fade/shrink with a physical tabletop gesture: non-matches are swatted toward nearby viewport edges with a brief sweep, rotation, and momentum. Travel fully beyond the frame; fading may finish an exit but must not be the primary gesture. New matches slide inward from different edges with small staggered delays and decelerate into distributed scattered positions, not one central pile. Survivors glide, enlarge, and rotate as if being gathered by hand. Avoid identical timing, continuous wobble, and exaggerated bounce.

Initial tuning ranges: exits 220-360 ms, incoming slides 380-620 ms, survivor settling 400-650 ms, per-photo stagger 0-120 ms. Seed variations by photo and layout revision so they do not change every render. Generate one target composition per changed result set. Rapid typing redirects from current transforms without queuing old animations; returning photos must not be removed by an earlier exit. Reduced motion uses short fades without edge travel or rotation.

Preserve photo identity and transform image, border, and shadow together. Cap enlargement at 2x base width, source resolution, and available viewport. Sparse results may show background rather than stretch or duplicate photos. Clearing restores the session composition; after Spill Again, restore the latest unfiltered spill. Kept photos are excluded from all filtering/reflow motion. No requirement that results decrease with every letter: "blue" can differ from "bl".

## Preview

Hold a photo stationary for 750 ms with the primary mouse button or touch contact to open a straightened, enlarged, uncropped overlay. Hover alone does not open it. Movement beyond an initial 8 CSS px threshold cancels the timer and starts dragging; early release does not preview. Cancel on pointer cancellation, query change, photo removal, window blur, or unmount. Keyboard activation also opens the preview.

Only one preview exists. It remains open after releasing the hold, with a close control, managed focus, and focus restoration to its trigger when available. Escape and backdrop interaction close it; search changes close it. Include creator, source, and licence information without a second application screen. The preview is an overlay, distinct from a kept canvas photo; do not call its open state a pin. Preserve the source aspect ratio and fit the viewport.

## Dragging, Keep, and Release

Normal dragging straightens the complete photo to zero rotation and gives it a consistent viewing size while preserving its original landscape, portrait, or square proportions. Do not crop, stretch, or force all photos to the same aspect ratio. Initial sizing default: fit within a 320 x 240 CSS px box on desktop or 240 x 200 on mobile, reduced only to fit the viewport or source resolution. Fix those dimensions for the drag and subsequent Keep.

Dropping on the canvas positions the photo and exposes Keep. Keep fixes its position, dimensions, and upright orientation; it remains draggable for repositioning. It survives query changes and Spill Again even if it does not match the query. Release returns it to the ordinary collection and normal layout rules. Show a subtle kept indicator and contextual controls without covering the photo unnecessarily. Layer order: ordinary photos, kept photos, search controls, preview overlay. A dragged ordinary photo rises above ordinary peers but not kept photos or search. A kept photo being dragged rises above other kept photos. Resize fits/repositions kept photos into the available viewport while retaining their saved proportions; it must not make them unreachable.

Keep is guaranteed within the current session. Survival across refreshes and cross-device synchronization are not decided; do not promise durable persistence or add accounts yet.

C3a defaults: up to 28 kept photos, matching the smallest canvas cap; they consume canvas capacity and remain visible after mobile resize. Contextual View/Move controls and direction buttons avoid the central search. Enter/Space opens previews; arrows reposition with original proportions. The limit and movement increments are engineering defaults, while refresh persistence remains undecided.

## Spill Again and Undo

Put Spill Again beside the search field. It replaces unkept photos with another selection matching the current text or image query; an empty query samples the general collection. Change the selection as well as its layout, avoid recently shown IDs where alternatives exist, and never duplicate a photo or replace a kept photo. If alternatives are exhausted, reuse available photos honestly. Record the latest unfiltered spill as the clear-search baseline. Undo reverses canvas actions; initial scope is completed drag, Keep, Release, and Spill Again, using bounded session history. Query typing and opening/closing a preview are not undo steps. Exact copy remains Keep, Release, Undo, and Spill Again; naming refinements are deferred.

C3b implementation: compact 40 px Spill Again/Undo controls sit beside search from 1000 px viewport width and below it on narrower screens. Contextual photo actions avoid both regions. Preload retains the old wall, with one concise status message; successful spills use existing gather/swat motion. Disabled/loading and focus states remain visible. Desktop spills contain up to 48 photos, mobile 28, including kept photos; direct searches can show up to 72 on desktop. Undo holds 20 session snapshots and retains the current query. Image-query behaviour remains C4 work.

Preserve the approved visual tactile feedback: photo options lift with a 240 ms pop, and individual Keep/Release, View and Move buttons pop over 200 ms with short staggered arrivals. Buttons depress subtly when pressed. Reduced motion skips these entrances; no vibration or sound is used.

## Search using a photo

Normal drag onto the search bar highlights a drop target; release there starts image search instead of Keep. Merely crossing the bar must not trigger it. Display the selected photo as a removable thumbnail in the bar, replacing the text query. Retrieve related photos by subject, colour, and visual style. Removing the thumbnail clears image search; entering a text query switches back to text search. Kept source photos remain kept. Relevance requires a separate image-feature mechanism; Jev is not image vision. Restrict the first interaction to existing catalogue photos; arbitrary uploads are outside this change.

C4 uses a soft ivory highlight and outline while the release point is within the actual form. Image mode displays a 44 x 40 px uncropped thumbnail, `Find related photos`, and a remove control. Typing restores text mode and the approved text-search placeholder. Contextual Search is the keyboard equivalent. The action panel is now a single 320 px row capped at viewport minus 24 px, retaining Keep/Release, View and Move pops; this avoids a second row overlapping search on compact-height mobile. Cancelled or Ctrl-held gestures clear feedback without submitting. Image queries currently match metadata and measured colours; visual style relevance remains unevaluated until C5.

## Hidden free arrangement

Ctrl + primary-button drag moves ordinary photos freely with their current size and scattered rotation. Bring the moved photo above ordinary peers to support overlap and clearing space. It does not preview, automatically Keep, or trigger image search, including when released over the search bar. No visible button, tooltip, or onboarding hint advertises it. The arrangement is temporary: filtering or Spill Again may replace it. Keep is the explicit way to preserve a placement. Ctrl mode is desktop-only; kept photos continue to use their normal repositioning behaviour.

## Other states

Empty results: retain the search bar and show a small "No matching photos" message below it. During requests keep current photos visible; do not blank the canvas. Failed image loads remove the broken photo. Reduced-motion preference disables scale/position/rotation motion and uses short fades. Photo focus indicators and search labels must be accessible. Large catalogue size must not create an unbounded DOM.

## Next design deliverable

The existing wireframes remain an appearance reference; their old hover/fade interaction notes are superseded by this document. C2-motion, drag/hold, kept layering, Spill Again/Undo and image-search UI have browser evidence under design/. C4 mobile evidence uses pointer input at mobile dimensions; native touch must be rechecked when a capable browser is available. Navbar design remains a separate discussion.


## Product name

Website name: **Spills**, approved by Titash. The homepage remains image-first with the single central search field; the name does not require adding a visible header.




Photo emphasis: image pixels use 0.86 opacity over ivory paper to make the fully opaque search bar more prominent; borders and shadows retain their depth.
# Photo options feedback / 2026-10-04

Contextual options arrive with a soft 240 ms pop: 6 px lift, scale 0.94 -> 1.015 -> 1, fading in with a brief shadow lift. Buttons press to scale 0.96 over 100 ms. Reopening or switching photos restarts the entrance; updates within the same panel do not. Reduced motion shows the panel directly. Titash explicitly chose visual feedback only.

Keep/Release, View, and Move each pop over 200 ms with delays of 35, 65, and 95 ms. Their scale moves from 0.9 through 1.04 to 1 with a small lift and temporary shadow. The animation releases its transform after arrival so press feedback remains available. Reduced motion skips these entrances too.

## C5a search behaviour / 2026-10-04

Image queries use evaluated local feature/colour/tag ranking with at most 24 ordinary prints. Kept photos remain above them; the elastic scatter continues enlarging and distributing survivors. The thumbnail, tactile actions, drag/hold timing, text placeholder and one-screen layout stay as approved. Multi-word text searches apply the deterministic result immediately and debounce the optional Jev decision; stale/error/unconfigured results cannot blank the canvas. A successfully spilled semantic batch remains visible from its saved eligible IDs. Desktop/mobile pointer evidence is in design/c5-verification.md; actual native phone touch and live Jev remain pending.
