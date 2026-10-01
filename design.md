# Design

Date: 2026-09-30
Status: Visual direction approved; numerical values and interaction details below are initial implementation defaults.

## Experience

One homepage, one central search bar, and a full-viewport scatter of photographs. The photographs are the search results. No header, navigation, result cards, or separate results page. Background is warm ivory. Photographs are colourful and the interface is restrained.

Reference: `design/homepage-scattered-reference.png`. See `design/reference-notes.md` for the recorded AI artifact. Rotate the image, border, and shadow together; never counter-rotate image contents.

## Canvas and photographs

Use DOM elements with CSS transforms rather than WebGL. Seed a random arrangement once per page session, with varying positions, sizes, stacking orders, and rotations. Layer photographs across viewport edges with irregular overlaps. Ensure some portion of each interactive photograph remains visible. Avoid a regular grid. Use approximately 60-100 visible photos on desktop and 20-35 on mobile; caps are performance defaults, not the entire catalogue.

Initial tokens: canvas #F4F1EB; paper #FFFDF8; text #262626; muted text #737373. System sans-serif typography. Photo widths 130-260 px on desktop; rotation -24 to +24 degrees; 4 px paper border; 2 px corners. Shadows vary subtly with elevation, using a small contact shadow plus a broader soft shadow. No continuous idle animation. Keep photographs close to flat, with restrained perspective tilt.

Search field: centred in viewport, width min(440 px, viewport minus 32 px), height 60 px desktop / 52 px mobile, 18 px corners, opaque ivory, subtle shadow, 18 px text, thin search icon. Placeholder: "What do you have in mind?". It stays above photographs and remains accessible when the mobile keyboard opens.

## Search motion

Show immediate local matches while a 250 ms typing debounce triggers server interpretation. Irrelevant photos fade to zero and scale to 0.92 over 240 ms. Matching photos retain their identity but transition to new scattered positions, enlarged sizes, and newly randomized rotations to fill the canvas as the result set narrows. Generate one target layout per changed result set and animate continuously from current transforms; do not rerandomize on every render. Use a 450 ms eased transition for position, scale, and rotation. Cap enlargement at 2x the base width and the available viewport; allow some background when very few results remain rather than stretching or duplicating photographs. For matches outside the initial visible sample, introduce relevant photos into available positions with a 280 ms fade. Clearing restores the original session composition. No requirement that the number of results decreases with every letter: "blue" can produce different matches from "bl".

## Preview

After 750 ms continuous pointer hover, show a straightened, enlarged, uncropped photo in an overlay. Photo or preview pointer presence keeps it open; a 150 ms close delay allows moving into the preview. Cancel pending timers when the pointer leaves, query changes, image disappears, or component unmounts. Only one preview can exist. Search changes close it. Escape and backdrop interaction close it.

Click, tap, or keyboard activation pins the preview open. Pinned preview has a close control, traps keyboard focus, and restores focus to its trigger on close when available. Hover-only preview does not steal focus. Include source/creator/licence information in the preview, without navigating to a second application screen. Preview uses the original aspect ratio and fits the available viewport.

## Other states

Empty results: retain the search bar and show a small "No matching photos" message below it. During requests keep current photos visible; do not blank the canvas. Failed image loads remove the broken photo. Reduced-motion preference disables scale/position/rotation motion and uses short fades. Photo focus indicators and search labels must be accessible. Large catalogue size must not create an unbounded DOM.

## Next design deliverable

Wireframes for home, partial filtering, narrowed results, preview, and empty results, with desktop and mobile variants. Validate the scatter and motion in a browser prototype before treating this static reference as an exact rendering contract.


## Product name

Website name: **Spills**, approved by Titash. The homepage remains image-first with the single central search field; the name does not require adding a visible header.




Photo emphasis: image pixels use 0.86 opacity over ivory paper to make the fully opaque search bar more prominent; borders and shadows retain their depth.
