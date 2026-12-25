# Full map of Waterloo and Kitchener

## Summary

The pause screen shows one map of Waterloo and Kitchener. The player drags it, zooms smoothly from both cities down to one building and its paths, and reads the names that belong at each scale. It opens on the campus view the game has today, with the same ten numbered destinations, dropped pin and time-and-weather panel. Ten Kitchener places join them in a second list. Land that has not been built yet is drawn quietly under a hatch, using the same coverage data that decides where the player can walk, so the map grows as the world does. The screen gives later items one camera, one projection and one layer list, so search, transit, waypoints and floor plans need no map of their own.

## References

Web pages were consulted on 24 December 2026. The hospital names and GTA V controls come from search summaries of the linked pages, and the copyright link is given for the credit only. The other pages were read directly. The OpenStreetMap figures come from Overpass queries made the same day. Positions are converted to game metres as [east, south] with the formula in [elevation.mjs](../../tools/elevation.mjs): east = (longitude + 80.542) × 80920 and south = (43.47 − latitude) × 111110.

- [Current map code](../../src/hud.ts), repository commit f70c840. Take the opening frame, colours, ten places, pin flow and pin placement search. `mapProjection` is centred at 95.76 east and 30.51 south and is 2949 m wide.
- [City of Waterloo boundary](https://www.openstreetmap.org/relation/2062154) and [City of Kitchener boundary](https://www.openstreetmap.org/relation/2062153), OpenStreetMap. Take the extents. Waterloo spans −6805 to 6035 east and −6802 to 4193 south. Kitchener spans −2546 to 13237 east and −4092 to 12903 south.
- [Ion rapid transit](https://en.wikipedia.org/wiki/Ion_rapid_transit), Wikipedia, undated live page. Take the 19 stations between Conestoga and Fairway, the one-way pairs, and the fact that the Cambridge extension is not built.
- [Find a neighbourhood](https://www.waterloo.ca/en/neighbourhoods/find-a-neighbourhood.aspx), City of Waterloo, undated. Take the current association names. Beechwood, Northdale, University Downs and Uptown also exist as OpenStreetMap place names.
- [Neighbourhood associations](https://www.kitchener.ca/neighbourhoodassociations), City of Kitchener, undated, with entries marked new for 2026. Take the 25 names listed under Coverage.
- [Our New Name, Our Shared Future](https://www.wrhn.ca/news-stories/our-new-name-our-shared-future), Waterloo Regional Health Network, about the merger of 1 April 2025. Grand River Hospital is now WRHN @ Midtown and St. Mary's General Hospital is now WRHN @ Queen's Blvd.
- [GTA V controls guide](https://www.bisecthosting.com/blog/gta-v-controls-guide-pc-playstation-xbox-keyboard-mouse-gamepad), BisectHosting, undated, and [how to set a waypoint](https://howtovideogame.com/gta-5-set-waypoint/), undated. Take the behaviour: the map is part of the pause screen, a drag pans, the wheel or Page Up and Page Down zoom, and one click sets a point. These pages give no timings, so every motion value below is chosen.
- [Zoom levels](https://wiki.openstreetmap.org/wiki/Zoom_levels), OpenStreetMap Wiki, edited 11 December 2026. Take the idea that metres per pixel decides which features appear: about 38 for a town, 2.4 for a street and 0.6 for single buildings.
- [OpenStreetMap copyright](https://www.openstreetmap.org/copyright). Keep the visible credit "© OpenStreetMap contributors".
- [UI framework](ui-framework.md) and its [map binding](../../src/things/ui-framework/map.ts). Take focus, Tab order, Back, inert handling and tokens.
- [Map icon set](map-icon-set.md), [world streaming](world-streaming.md) and [performance budget](performance-budget.md). Take mark placement, page coverage and the frame limits.

## Player experience

The player presses M on campus. The world stops and the familiar map appears, centred on the university, with the gold arrow showing where they stand. They roll the wheel over the Davis Centre and the map grows around that spot. The building outline sharpens, DC settles in its middle, and the paths around it gain their names.

They roll the other way. Buildings thin out, then side streets. The Conestoga Parkway curves through the picture, the ION line runs from Conestoga to Fairway, and the Grand River appears down the east side. A faint dashed line separates the cities. Most of the land carries a soft hatch marked "Not built yet", with the finished part clear inside its gold edge.

They open the Kitchener list and choose the Aud. The map glides there and names it. If that area is built, Travel is offered. If not, the card says so. One press of M returns them to exactly the pose they left.

## Behaviour and numbers

### Camera

The camera holds a centre in game metres and a span, which is the width of the square chart in metres. North is always up and one metre has the same length on both axes. For chart side C in CSS pixels, metres per pixel is mpp = span ÷ C. A world point draws at x = C × (0.5 + (east − centreEast) ÷ span) and y = C × (0.5 + (south − centreSouth) ÷ span). The inverse of the same formula places pins.

| Value | Number | Reason |
|---|---:|---|
| Opening span and centre | 2949 m at 95.76, 30.51 | Today's `mapProjection`, so the opening view and existing pin tests keep their positions |
| Largest span | 22000 m at 3216, 3050.5 | The joint extent is 20042 by 19705 m. This leaves 979 m each side and 1147.5 m above and below |
| Smallest span | 120 m | Chosen so a 2 m path is 12.9 px wide on a 774 px chart |
| Destination span | 1200 m | Chosen to show a building and the streets around it |

If the player stands more than 1300 m east, west, north or south of the opening centre, open with the same 2949 m span centred on the player instead. The limit is chosen to keep the arrow at least 174 m from the chart edge. Every opening uses this rule. The last camera is not saved, because a player who opens the map usually wants to know where they are.

The view rectangle always stays inside the 22000 m square around 3216, 3050.5. Clamp each centre axis to that square's edge plus or minus half a span. At 22000 m only one centre is possible. At 2949 m the centre can range from −6309.5 to 12741.5 east, so every point of both cities can still be shown. At 120 m the range is −7724 to 14156.

### Zoom

- Convert wheel deltas to pixels first. One line counts as 16 px and one page as C px. Each 100 px changes the span by a factor of the square root of 2, and one event may change it by at most a factor of 2. Both are chosen: a full journey is log2(22000 ÷ 120) = 7.52 doublings, or 15.04 ordinary wheel notches, and one fast trackpad event cannot cross the map. A zero or non-finite delta does nothing. A trackpad pinch arrives as a wheel event with `ctrlKey`. Treat it the same way, in a non-passive listener that prevents the browser's own page zoom.
- The world point under the pointer stays under it. With pointer fractions u and v measured from the chart's top left, take the anchor from the current view, then set centre = anchor − (u − 0.5, v − 0.5) × new span. Clamping has priority over the anchor at the map's edge.
- Input changes a target span. The displayed span approaches it in log scale with a time constant of 80 ms, chosen to look continuous without lagging behind the hand. It covers 95 percent of the change in 240 ms. Snap when the ratio is within 0.1 percent. Recompute the centre from the anchor each frame.
- Plus and Page Up zoom in, minus and Page Down zoom out. The key codes are `Equal`, `NumpadAdd`, `Minus`, `NumpadSubtract`, `PageUp` and `PageDown`. They zoom about the keyboard cursor when it is visible and otherwise about the centre. A tap of up to 250 ms changes the span by the square root of 2. After 250 ms, holding changes it by a factor of 4 per second. From end to end that takes 0.25 + (7.52 − 0.5) ÷ 2 = 3.76 s. Release stops the target at once.
- A pinch multiplies the span by the old finger distance over the new one and keeps the midpoint fixed. Use a distance of at least 24 px in the division, chosen so two nearly touching fingers cannot cause a jump. When one finger lifts, the remaining finger pans from its present position.

### Pan, press and release

- A press on empty map has captured nothing until the pointer has moved more than 6 px, chosen as a normal hand tremor allowance. At exactly 6 px it is still a press. Beyond that it is a drag and the map follows one to one, starting from the current position without a 6 px jump.
- Releasing without a drag drops a pin through the existing `Hud.dropPin`. Releasing after a drag never does. When a drag starts, call the `invalidate` that `bindMap` already receives. The framework then discards the click that follows, with no pin and no `commit` event.
- On release, take the velocity over the last 80 ms. If it exceeds 100 px/s, continue with speed v × exp(−t ÷ 0.25 s), which travels at most v × 0.25 px. Cap v at 4000 px/s, so the longest glide is 1000 px. At 100 px/s or less stop immediately. These values are chosen for a short glide that a new press can catch.
- A new press, wheel step, key or destination cancels any glide or flight from its current position.
- Arrow keys on the focused chart keep today's 1 px cursor step, or 10 px with Shift. After 250 ms held, the cursor moves at 240 px/s, or 720 px/s with Shift, chosen to cross a 774 px chart in about 3.2 or 1.1 s. When the cursor reaches 10 percent from an edge it stops there and the map moves instead. Home returns to the opening view and centres the cursor. Enter or Space drops a pin at the cursor.

One full press reads as follows. Press at 0 ms, move to 7 px at 50 ms and the drag starts. Release at 300 ms and a glide may start. Pointer cancellation at any time ends the drag with no glide and no pin. Escape during a drag cancels the drag and closes the map once.

### Controls on the chart

Add a `#mapTools` group inside `#overlay` but outside `#chart`, because `Hud.pins` and `Hud.orientPin` treat every button in `#chart` as a numbered place. Position it from the chart's rectangle as one row along the bottom edge, right aligned. It holds Zoom in, Zoom out, My position and Both cities. Each target is 44 by 44 px, which is the UI framework's touch size, with 4 px gaps, chosen to match the current list gap. The row is 4 × 44 + 3 × 4 = 188 px wide, so it fits the 196.4 px chart. There the lowest numbered button, at 0.661 of the chart's height, ends near 141 px before `pins` separates neighbours, and the row starts at 152 px. A stack in the corner would cover that button. Zoom buttons behave like the keys, and the click that ends a hold adds no second step. Hide the row while the weather panel is open. My position flies to the player at 1200 m and Both cities flies to 22000 m. Zoom in is disabled at 120 m and Zoom out at 22000 m.

A flight lasts 450 ms, chosen as brief but traceable. With s = t² × (3 − 2t), interpolate the centre linearly and the span in log scale. If the distance is greater than the larger span, raise the middle span so both ends are visible: multiply the log-interpolated span by 1 + b × 4t(1 − t), where b = max(0, 1.2 × distance ÷ the span halfway through − 1), and limit the result to 22000 m. When reduced motion is selected, flights, zoom easing and glides become immediate changes.

The scale bar shows the largest of 1, 2 or 5 times a power of ten metres that fits 100 px. On a 774 px chart this gives 200 m at opening as it does today, 10 m at the smallest span and 2 km at the largest. A chart between 530 and 589 px opens with 500 m instead of today's 200 m, and one below 295 px with 1 km instead of 500 m. Use kilometres from 1000 m. The current message `map.page.scale` prints metres only, so add a kilometre message in both languages. The stylesheet hides `#scale` in portrait layouts and that stays.

### What appears at each scale

Opacity rises linearly between the two mpp values, so nothing appears in one step. "All" means at every scale.

| Feature | Starts | Full | Drawn width |
|---|---:|---:|---|
| Grand River, lakes, city line, ION, motorway and trunk roads | All | All | True width, at least 1.5 px, or 2.5 px for motorways |
| Primary and secondary roads | All | All | True width, at least 1.25 px |
| Tertiary roads | 90 | 70 | True width, at least 1 px |
| Residential and unclassified roads | 14 | 11 | True width, at least 0.75 px |
| Service roads, parking aisles, paths, cycleways, streams, other rail | 12 | 9.5 | True width, at least 0.6 px |
| Steps, fences, hedges, retaining walls, approaches and driveways | 2 | 1.4 | True width, at least 0.6 px |

These bands are chosen from the wiki's scale guide and today's view. The stylesheets make the chart 323.7 px on a 390 × 844 phone and 196.4 px at 320 × 480, the smallest size the tests use. Before reading this table or the building rule, multiply mpp by min(1, C ÷ 320). This detail mpp keeps a tiny chart from opening without its buildings and paths. At opening it is 3.81 on a 774 px chart, 9.11 on the 323.7 px chart and 9.22 on any chart of 320 px or less, so service roads and paths are complete on all of them. At 22000 m the values are 28.4, 68.0 and 68.75, so tertiary roads remain complete.

Today's chart also draws steps, approaches and driveways at opening. Removing them there is a chosen change that makes the wide view calmer. It leaves out fences, hedges and retaining walls, as well as blocks marked `lifted` except M4. Keep the `lifted` rule.

Parks, woods, water and buildings fade by their size on screen. For area A in square metres and detail mpp, a = A ÷ mpp² and opacity = clamp((a − 1.5) ÷ 1.5, 0, 1). A shape under 1.5 square pixels is absent and one of 3 is complete. At opening on a 774 px chart a building starts at 22 m² and is complete at 44 m². Both cities are 28.4 mpp, where only buildings above 1212 m² would start, so hide buildings completely above 14 mpp, with an extra linear fade from 11 to 14. A zero-area or invalid ring is skipped and counted by the data check.

Draw in this order: land, parks and woods, water, parking, buildings, minor roads and paths, major roads, rail, ION, the unbuilt hatch, city line, built edge, player layers, labels, marks and arrow. Roads that cross at different heights follow the layer number in the map data, with lower layers first.

### Names

Build candidates in this order and accept each one that keeps 4 px from every accepted label and mark. The gap is chosen to keep outlines apart.

| Priority | Label | Shown at mpp | Size and form |
|---:|---|---|---|
| 1 | Player, selected pin and destination marks | All | Marks, never dropped for a label |
| 2 | Waterloo and Kitchener | 9 and above | 20 px capitals |
| 3 | Highway shields 7/8, 8, 85 and 401 | 1 and above | 12 px in a plain rounded box |
| 4 | Building codes | 7 and below | 13 px bold |
| 5 | ION stations | 20 and below | 12 px beside a 7 px dot |
| 6 | Neighbourhoods | 2 to 24 | 14 px spaced capitals |
| 7 | Grand River, lakes and parks | 24 and below | 12 px italic |
| 8 | Conestoga Parkway and major streets | 16 and below | 12 px along the line |
| 9 | Residential streets | 3 and below | 11 px along the line |
| 10 | Building names | 1.6 and below | 12 px, up to three lines |
| 11 | Named paths and service roads | 1 and below | 11 px along the line |

Sizes and ranges are chosen and multiply by the player's text size setting. Within a priority put larger features first, then lower ID, so every machine makes the same choice. An area label must fit the visible part of its area plus 25 percent on each side, except codes, which may stand at up to four offsets of 20 px north, south, east or west when a mark covers the middle. A line label needs a run 16 px longer than its text with no turn above 30 degrees between letters. It repeats after 400 px and reads left to right.

A shown label remains until it leaves its mpp range by 10 percent, leaves the chart or loses a collision. Fade in and out over 120 ms. Recalculate after the camera has moved 48 px or the mpp has changed by 8 percent, and once when it stops. Between calculations, labels move with their world points. Show no more than 160 labels, chosen to give each about 61 × 61 px on a 774 px chart.

Codes come from the [building registry](campus-building-registry.md) through `localLabel`, then the block reference. The campus file stores Engineering 7 as `PSE`, and `localLabel` must turn it into E7. MC, DC, SLC and E7 therefore appear, and PSE never does. Several outlines with the same code get one label on the largest. Proper names are not translated. "Not built yet", buttons and scales are.

### Destinations and pins

Keep the ten current places in the `places` array, their order, digits, rows and one-press travel. Do not append to that array, because `src/districts.ts` pairs it with a ten-entry radius table. Show their ten numbered chart buttons up to a span of 4500 m and fade them out by 5000 m. Above that, one disc marked "UW", drawn on the canvas like A to J, replaces them and a press on it flies to the opening view. Give a faded or off-chart number button `visibility: hidden` and `inert`, not `display: none`. `Hud.pins` needs the first button's width, and the icon map skips only buttons that are not visible. Make `orientPin` skip hidden buttons too.

Put two tabs, Waterloo and Kitchener, in the heading above the list. Waterloo is selected on every opening. The Kitchener tab replaces the current list with these ten rows, marked A to J on the map.

| Mark | Place | East, south | OSM feature |
|---|---|---:|---|
| A | Kitchener City Hall | 4005.69, 2038.34 | way/138175760 |
| B | The Aud (Kitchener Memorial Auditorium) | 6069.58, 2529.27 | way/67791260 |
| C | WRHN @ Midtown (formerly Grand River Hospital) | 2392.74, 1523.98 | relation/18980846 |
| D | WRHN @ Queen's Blvd. (formerly St. Mary's) | 3283.94, 3496.33 | relation/14195069 |
| E | Fairview Park Mall | 8335.37, 5040.26 | way/68282457 |
| F | Kitchener Market | 4734.14, 2440.85 | way/132240782 |
| G | Victoria Park | 3577, 2620 | way/154791390 |
| H | Kitchener GO and Via station | 3955, 1597 | node/7002769042 |
| I | Chicopee | 9784.20, 4011.78 | way/68309088 |
| J | Huron Natural Area | 4968, 8204 | relation/17915363 |

A to E are the places the item names. F to J are chosen to spread the list across downtown, the river side and the south of Kitchener. The points are feature centres and only locate the mark. The [landmark register](landmark-register.md) already holds records for these places, such as `kitchener-city-hall`, `kitchener-memorial-auditorium`, `fairview-park-mall` and `kitchener-market`. Store the record ID in `places.json` and read it with `get(id)`. Do not use `bySource`, which also returns shops inside the building. Many main entrances there are marked `inferred: true`. Use only an entrance without that flag as the travel point, and otherwise the feature centre.

Draw A to J on a canvas layer as 22 px discs with a 22 px press radius for touch. Marks A and H are 444 m apart, so on every chart they overlap above 444 ÷ 22 = 20.2 mpp. Show the earlier letter until the centres are 22 px apart. The list always reaches all ten.

Choosing a Kitchener row or disc flies to it. The card shows its name. If the point is not built, show "Not built yet" and no Travel button, and ask for no landing. All ten points lie outside `insideWorld` today. If it is built, ask the existing `Hud.preview` and `Hud.mark` for a landing. If a landing returns, show Travel. If none returns, use the existing blocked message, `map.pin.blocked`. Travel from this card uses the existing `teleport(-1, destination)`. `dropPin` takes chart pixels and names the landing itself, so move its query, generation check and card into one shared method that accepts a world point and an optional name. Digits do nothing while the Kitchener list is open.

A dropped pin keeps world coordinates, not a percentage. Today `dropPin` stores only percentages, so store the landing too. Reproject it on every camera frame. Hide its head when its point leaves the chart, keep its card, and show it again when the point returns. Dropping another pin replaces it.

### Built and unbuilt land

A point is built when `insideWorld(east, south)` is true and its 256 m [streaming page](world-streaming.md) is covered. Both are needed. The campus data covers 141 pages, and a 16 m sample found every `insideWorld` point on one of them, so today the result equals `insideWorld`. But 37 covered pages lie wholly outside it and 40 cross it. They are survey margin where the player cannot travel, so coverage alone would mark unreachable land as built. Use the same function for the hatch, the edge and the "Not built yet" message. Never keep a separate drawn shape.

The running game cannot read coverage today. The `covered` flag exists only inside each page file, `WorldStreaming.page()` returns only live pages near the player, `start.json` has no page list, and `campus.tiles` is empty at runtime. Milestone 4 makes `tools/things/world-streaming/pack.mjs` write the sorted list of covered keys into `start.json`, and adds a `covered(key)` reader to the `world-streaming` service. Until then `built()` uses `insideWorld` alone, which gives the same answer.

Over unbuilt land draw the normal map at 55 percent strength against the land colour and add 1 px diagonal lines every 8 px at 14 percent white. The values are chosen so streets stay readable while the difference survives without colour. The hatch is fixed to the world during a drag and keeps its screen spacing after a zoom. Draw the edge in gold at 1.5 px with 47 percent opacity, matching today's `#ffcf3677` outline. Join touching pages and remove their shared edges. A legend line reads "Hatched: not built yet" whenever unbuilt land is in view. `insideWorld` also limits today's landing search, streaming and pin messages. The item that opens a new area must extend it together with the page coverage. Trace the edge from `built()` instead of the fixed `outline` in `hud.ts`, so a new area then appears without editing this item. The world version is read once when the game loads, so it appears at the next load, not at the next opening.

### Drawing budget

The game loop does not help here. While the map is open `paused` is true, so `frame()` in `src/main.ts` skips `update`, `render` and every feature's `update`, and `hud.map` runs only on opening, resize and weather panel changes. This feature therefore runs its own `requestAnimationFrame` loop. Start it on the first input, flight, fade or finished plate, and stop it when nothing is moving or the map closes.

Draw the opening frame synchronously inside `Hud.map`, from the existing 4096 px atlas and on the 2D context of `#full`. `tests/play.mjs` reads lake pixels from that context straight after opening, so never hand `#full` to a worker. While open its backing size stays the chart width times the pixel ratio, as the map checks require.

Draw the settled picture off the main thread as a square plate 1.5 times the chart's side, so a pan of a quarter chart needs no new work. Request the target camera, not the passing one. Request again when the view leaves the plate or its scale ratio leaves 0.8 to 1.25. Allow one job in progress and one newest waiting job. Under it keep one 2048 px plate of both cities, which covers any gap at 10.7 m per pixel.

Limit the device pixel ratio to 2 as today and a plate to 3072 px per side. If 1.5 times the chart exceeds 3072 device pixels, reduce the extra margin and keep the sharpness. A 1238 px chart at ratio 2 is 2476 px, so its margin factor is 1.24. If the chart itself exceeds 3072 device pixels, split the plate into two or four pieces and draw them one after another, never at reduced sharpness. For the test layouts, two plates cost at most 2 × 3072² × 4 bytes = 72 MiB, the two-city plate 16 MiB and the visible chart at most 2476² × 4 bytes = 23.4 MiB. The total of 111.4 MiB is below the chosen 128 MiB limit. These figures leave out the existing radar atlas. On closing, release all but the two-city plate and shrink the visible canvas to one pixel. The next opening redraws it. The 600 ms drawing time and the 4 and 12 ms main-thread limits are chosen from the 20 ms desktop frame ceiling and need measurement.

At the densest scale only shapes that pass the size rule enter the drawing list. Group them by style and 64 opacity levels, so 30,000 buildings in two colours need at most 128 fill operations instead of 30,000. The levels are 0.0159 apart, which keeps them within the 0.02 opacity tolerance of check 8. When a new plate replaces an old one, cross-fade them over 120 ms, chosen to match the label fade.

## States and edge cases

| State | Result |
|---|---|
| Map closed | No map drawing, worker job, timer or listener other than the open command |
| Opening | Draw the campus map within the first presented frame, then add two-city data when ready |
| Moving | Transform the last drawing and labels each frame. Accept input throughout |
| Settled | Show an exact drawing for the camera within 600 ms |
| Weather panel open | Freeze the chart camera, make it inert and ignore zoom keys. Portrait layouts hide the chart, so its size is zero until the panel closes |
| Travel pending | Freeze the camera. `mapEvent('travel')` makes the overlay inert |
| Travel refused, because the landing is no longer clear | Keep the camera. The pin clears and the card reads "Landing no longer clear" with no Travel button. Focus goes to `clearPin`, as today |
| Travel throws an error | Keep the camera and card. The notice reads "Travel unavailable. Try again." and focus goes to `resume`, as today |
| Closed during work | Cancel jobs. Results from an older opening are discarded |

- If a city page fails, keep the campus map and other pages. Mark the missing area with plain land and one line, "Part of the map could not load", with Retry. Retry requests only failed pages. Never cover missing data with the unbuilt hatch.
- If the drawing worker is missing or fails, draw the same commands on the main thread in pieces of at most 4 ms, chosen to leave most of a frame free. Report the failure once. Appearance does not change.
- On resize, rotation, device pixel ratio or text size change, keep the centre and span, cancel an active drag and redraw. A zero-sized chart waits for its next size.
- In a room, on an upper floor, in a vehicle or on a train, show the world position and heading. If the player is outside the 22000 m square, place the arrow at the nearest edge and disable My position.
- If activity permission refuses to open or close the map, leave the current state unchanged. Damage, arrest or a scripted event cannot move a frozen player, so existing pause ownership remains.
- Losing the window, pointer capture or focus releases every held key and finger and ends all motion with no pin.
- A late landing answer applies only to its pin generation and map opening. A stale answer changes nothing.
- An error thrown from this feature's `setup` would stop every feature and the game's start. Catch its own failures there: a missing `places.json`, worker or map page. Report once, leave today's map drawing and handlers in place, and return a service whose `focus` answers `closed`.
- The game can stop or restart only all features together, with `walk.things.stop()` and `walk.things.restart()`. On stop, `ctx.onCleanup` restores the previous HUD drawing and handlers. On restart, install one new set. No camera, pin, tab or label state is saved. Old saves need no migration.

## Interfaces

Put runtime code in `src/things/full-map-screen/`, tools and tests in `tools/things/full-map-screen/`, and the ten-place file in `public/assets/things/full-map-screen/places.json`. Export a Thing with ID `full-map-screen` and add it to the feature catalogue. The feature host has no optional dependencies: `ctx.get` throws for an ID not listed in `requires`, and a listed ID missing from the catalogue stops the start. Milestone 1 requires `ui-framework`, `world-streaming`, `map-icon-set`, `campus-building-registry` and `localized-text-system`, which all exist. Milestone 2 adds `city-map-data` once that item is accepted, and milestone 4 adds `landmark-register`. Release every hook through `ctx.onCleanup`.

With `?qa`, set `hud.fullMap`, which tests reach as `walk.hud.fullMap`, the way the UI framework sets `hud.ui`. Milestone 1 gives it `view()`, `settled()`, `features()`, `counts()` for listeners, jobs and surface bytes, and `fail(kind, key)` for the worker and pages. Milestone 3 adds `labels()`. Milestone 4 adds `coverage(keys, inside)`, which replaces both inputs of `built()`. Milestone 5 adds `reference(view)`, the direct drawing for check 18. Clean-up removes it, and it does not exist in a normal session.

### Service

- `view()` returns `{east, south, span, side, revision}`. `project(east, south)` returns chart pixels and `unproject(x, y)` returns metres.
- `focus({east, south, span?}, owner)` flies there and resolves to `arrived`, `cancelled` or `closed`. The default span is 1200 m. Reject non-finite values and clamp the rest.
- `built(east, south)` returns the one built answer.
- `layer(owner, definition)` returns a remover. A definition has a unique ID, an order of `ground`, `route` or `mark`, `draw(context, view)`, optional `labels(view)` with a priority, optional `hit(x, y)`, and `changed()` to request a redraw. Draw equal orders by owner then ID. Reject an unknown order or a duplicate ID with an error. An error thrown while drawing removes only that layer and reports its owner. A slow layer still delays the frame, so time each `draw` and `labels` call and report any above 2 ms, a chosen limit.
- `select(point, label, owner)` uses the one pin and card. `subscribe(callback)` reports open, view settled, select and close.

### Map data

`city-map-data` has no spec yet, so this item needs the following from it and may not assume more. `mapData.manifest()` gives a version, bounds and page list. `mapData.page(key, detail, signal)` gives clipped shapes in game metres. Detail is `far`, `mid` or `near`. Every record has a stable ID, kind, class, name, city, layer, width where relevant, points and area where relevant. Kinds must include roads, paths, buildings with codes, parks, woods, water, rail, ION track, stations, neighbourhood label points and the city line. Neighbouring pages repeat the same ID for a crossing feature so that names are drawn once.

Keep all reading in one adapter, `source.ts`. If the finished item uses other names, change only that file. Until it is available the adapter turns the campus map sheets into the same records. The running game does not load `campus.json`. It loads packed sheets, and `WorldStreaming.vectors(key, 'map', signal)` returns the map shapes of one 512 m sheet. There are 64, with keys from −4 to 3 on each axis. The blocks given to `Hud` are drawn into the atlas once and then dropped, and `hud.data.blocks` keeps only named, visited, shop or tall blocks. Blocks without a name have no ID in the sheets, so use the sheet key and row number for them. Load the sheets after the first frame, a few at a time, because their time and memory have not been measured. This supports the first milestone and the failure state. It does not count as two-city coverage. Milestones 2 and later need the accepted `city-map-data` item. Do not make a second private city extract.

### Existing code

- In `src/hud.ts` make `mapProjection` a getter over the live camera, with the same `east`, `south`, `width` and `radarWidth` fields. `dropPin`, `pins`, the scale and the arrow use the constants `mapWidth` and `mapShift` today, so change each to the camera. Reset the camera inside `Hud.map` when it opens, before drawing. Add the camera revision to the cached map frame key. On every camera change, redraw through one new Hud method that also calls the private `mapDraw`, because the icon set moves its marks only from that call. `bindMapDraw` has one slot, which the icon set holds, and `ui-framework` owns `hud.mapEvent`, so listen for opening and closing with the UI service's `subscribe`. Keep every other public member. Keep the 4096 px atlas for the radar until `minimap-radar` replaces it.
- In `src/things/ui-framework/map.ts` add one optional map key handler before the repeat filter, installed by a new method of the `Ui` service that also hands over `invalidate`. It receives down, repeat and up events for zoom, held arrows and Home, and for digits while Kitchener is open. Return handled or unhandled. Tab, Escape, M, child pages and pending travel stay in the framework. The framework does not pass key releases to the map today, so its window `keyup` listener in `src/things/ui-framework/thing.ts` must send them, even after focus moves. It ignores keys pressed with Control, Alt or Meta, and that stays.
- Add pointer handlers to `#full` and keep `full.onclick` as a callable property that runs `dropPin`. `tests/pin-clearance-browser.mjs` calls it directly with only `clientX` and `clientY`. The page already sets `touch-action: none` on `body`, but not on `#full`, so set it there. Leave the lists scrollable.
- In `src/things/map-icon-set/views.ts` `chart()` already reads `hud.mapProjection` on each call. Its exclusion boxes come from page elements, so add `#mapTools` to its selector and pass in boxes for the A to J and UW discs, which are drawn on the canvas. Its arrow size follows the span without a change. Keep its limit of eight marks. They fill space left by this item's marks.
- `src/main.ts` keeps ownership of `toggle`, pause, exposure preview, sound pause, `travel` and failure recovery. It gains no new behaviour. `src/map-settings.ts`, the weather nodes and `ui.mapSubview` stay as they are.
- Keep IDs `overlay`, `resume`, `travel`, `chart`, `full`, `pin`, `pinTravel`, `depart`, `clearPin`, `conditions`, `weather`, `scale` and `credit`, and all `data-place` values. The Kitchener rows use `data-destination` in a section outside `nav`. The opening therefore still has exactly 20 matches for `nav button,#chart button`.

Rerun `tests/short-map-browser.mjs`, `tests/pin-clearance-browser.mjs`, `tests/play.mjs`, `tests/conditions.mjs`, `tests/recovery-play.mjs`, `tests/plaza-shortcut.mjs`, `tests/plaza-shortcut-browser.mjs`, `tests/map-icon-set.test.mjs` and `tests/ui-framework.test.mjs`. Also run `tools/things/ui-framework/map-check.mjs` and `tools/things/map-icon-set/map-check.mjs`. No numbered button or pin position in them changes, because the opening projection is identical. The icon map check builds its own list of obstacles, so add `#mapTools` there and accept any mark that moves out from under the row. The UI map check creates a synthetic click without pointer events. It must still drop a pin, so accept a click that has no preceding drag. `tests/recovery-play.mjs` and the two plaza shortcut tests touch the map only through the list or not at all, and stay as a guard.

### Items that use this one

| Item | Connection |
|---|---|
| `pause-menu` | Mounts the existing map as its Map tab and keeps frozen time |
| `map-search-and-layers` | Uses `focus`, `select` and layer visibility. It owns search, filters and the full legend |
| `transit-map-overlay` | Adds a route layer for buses and live vehicles. The fixed ION track and stations stay here |
| `waypoints-and-gps-route` | Reads the selected point and adds a route layer |
| `fast-travel-sky-switch`, `fast-travel-landing-rules` | Keep the current travel call and landing answer |
| `room-and-building-finder` | Calls `focus` and `select` |
| `indoor-floor-maps` | Adds a child page for a building at 300 m or less, chosen because one campus building then fills much of the chart |
| `job-taxi-rideshare-driver`, `hobby-geocaching`, `collections-log` | Add mark layers |
| `minimap-radar`, `phone-maps-app` | Read the same map data and keep their own cameras |

## Coverage

Cover every record that `city-map-data` publishes inside the two city boundaries, with a 1147.5 m margin above and below and 979 m at the sides for context. On 24 December 2026 OpenStreetMap held 9,060 road ways from motorway to residential, 15,374 service ways, 33,871 path ways, 121,916 buildings, 676 parks, reserves and golf courses and 491 water features in the two city areas. Use these as an order-of-magnitude check, not fixed counts.

The ION line has these 19 stations from north to south: Conestoga, Northfield, Research and Technology, University of Waterloo, Laurier–Waterloo Park, Waterloo Public Square (northbound), Willis Way (southbound), Allen, Grand River Hospital, Central Station, Kitchener City Hall (northbound), Victoria Park (southbound), Frederick (northbound), Queen (southbound), Kitchener Market, Borden, Mill, Block Line and Fairway. Draw both tracks where the pairs separate. Do not draw the Cambridge extension.

Name these roads as signed: Conestoga Parkway with shields 7/8 and 85, Highway 8 and Highway 401. The parkway name follows the parts tagged Conestoga Parkway, and the plain Highway 7/8 part keeps that name.

Waterloo neighbourhoods are Beechwood, Clair Hills, Eastbridge, Lakeshore North, Lakeshore South, Laurelwood, Lincoln Heights, MacGregor Albert, Mary Allen, Northdale, Rummelhardt, University Downs, Uptown, Vista Hills and Westvale. Kitchener neighbourhoods are Alpine, Auditorium, Breithaupt Park, Bridgeport, Cedar Hill, Central Frederick, Centreville-Chicopee, Cherry Park, Country Hills, Doon Pioneer Park, Downtown, Eastwood, Green Belt, Highland-Stirling, Huron, King East, Midtown, Mill-Courtland, North Six, Olde Berlin Towne, Stanley Park, Victoria Hills, Victoria Park, Westmount and Williamsburg. That is 15 and 25, or 40 names. Their label points come from `city-map-data`. A missing point fails the coverage tool and is never guessed.

## Art direction

This is a map drawn for this game, in the dark green style it already has. It should look calm and precise at every scale. Do not copy the look of GTA V, Google Maps or a transit agency's printed map. No Blender asset is needed.

Use the approved colours in `drawMap` in [hud.ts](../../src/hud.ts): ink `#1c2928`, grass `#31443a`, woods `#385041`, pitches `#374e41`, parking `#2b3938`, water `#3c6c78`, roads `#818880`, service roads `#56635f`, rail `#808682`, enterable buildings `#97a29b` and other buildings `#657672`. Add land outside mapped areas in `#22302e`, motorways in `#b9a984`, ION in `#6cb7dc` and the city line in `#d9e2d8` at 35 percent, 1.5 px wide with an 8 px dash and 6 px gap. These additions are chosen to stay apart from the gold `#ffcf36`, which is kept for the player, selection and built edge. Labels are off-white `#f6f4eb` with a 3 px ink outline. Water names use `#b5d6de`.

Use the existing Inter font for labels and Barlow Condensed for the heading. Highway shields are simple numbered boxes, not copies of the Ontario crown sign. Compare the finished work with the current campus chart at opening and the approved [map icon set](map-icon-set.md) marks. The campus chart must look like the same map with better names.

## Milestones

```json
[
  {
    "title": "Zoom and pan the campus map",
    "goal": "Replace the fixed pause chart with the live camera and settled drawing from campus data. Deliver pointer, touch, keyboard and button controls, the live projection, pins that hold their world point, and every existing destination and weather control."
  },
  {
    "title": "Show both cities on one map",
    "goal": "Connect the accepted city map data through one adapter. Draw roads, highways, river, parks, buildings, paths, rail, the full ION line and the city line, with continuous fades from both cities to street level and recovery from missing pages."
  },
  {
    "title": "Name streets, buildings and neighbourhoods",
    "goal": "Place stable labels for cities, neighbourhoods, highways, stations, streets, water, parks, building names and campus codes without overlap, in both languages and at every text size."
  },
  {
    "title": "Add Kitchener places and mark built land",
    "goal": "Add the Kitchener list and marks, connect them to the existing landing check, write the covered page list into the packed world and read it through world streaming, and draw unbuilt land and its edge from coverage and the walkable limit so a newly opened area changes the map without a code edit here."
  },
  {
    "title": "Open the map to other features and finish coverage",
    "goal": "Provide focus, selection and layers for later items, check every published record in both cities, pass the frame and memory limits on desktop and phone layouts, and leave all existing map tests passing."
  }
]
```

## Acceptance checks

No check has been run, because nothing in this item is built. The setups were traced through the code only. Run them on Ralph, an Apple silicon Mac mini. The frame limits in check 19 name their own devices.

Checks with a drag, wheel, pinch, held key, timing or page fault are Playwright browser tests in `tools/things/full-map-screen/`, started the way `tests/short-map-browser.mjs` starts: open the page with `?qa`, wait for `body.ready`, and read `walk.hud.fullMap`. Send touches with two fingers through Chrome's `Input.dispatchTouchEvent`. The [capture harness](capture-harness.md) cannot run these checks. It has no pointer move, no sideways wheel and no plus, minus, Page Up, Page Down or Home key, it always uses pixel ratio 1, and it replaces `performance.now` and `setTimeout`. Use it for the desktop still pictures of the opening view. Take the other saved views as page screenshots in the browser test.

The desktop page is 1280 × 900 at device pixel ratio 1 and the phone layout is 390 × 844 at 2 with touch. Read the real chart side C and use it in the formulas. Example pixel results below use C = 774. The phone's C is 323.7. Unless a check says otherwise, open the map from the game's own start on Arts Quad, 57.8 east and 58.1 south at yaw 1.438 and pitch 0.084. Its numbered button is place 1. A capture case uses that pose, `when` set to `2026-10-13T10:00:00-04:00`, `sky` Clear and `seed` 41, and registers a `full-map-screen/settled` wait. The normal player view is the open pause map seen by that player. Wait for `settled()`, never a count of frames. Times in browser tests come from the page's own `performance.now`.

1. Milestone 1: open with M on the desktop page. Require centre 95.76, 30.51 and span 2949. Require the ten numbered buttons, 20 matches for `nav button,#chart button`, the credit and a 200 m scale. Save the normal player view. Compare each number button with a build of commit f70c840 at the same size. Every centre must be within 1 px. Repeat at 320 × 480 and require buildings, service roads and paths at full opacity, and no overlap between `#mapTools` and a numbered button.
2. Milestone 1: put the pointer at 0.75, 0.5 of the chart and send one wheel event of −100 px. The anchor is 95.76 + 0.25 × 2949 = 833.01 east. The settled span must be 2949 ÷ 1.41421 = 2085.26 m and the centre 833.01 − 0.25 × 2085.26 = 311.70 east, within 0.1 m. In every frame the anchor stays within 0.5 px. At 240 ms after input at least 95 percent of the log change is complete. Send ten more events and require 120 m. Send 16 outward events of 100 px and require 22000 m, centre 3216, 3050.5 and disabled Zoom out.
3. Milestone 1: from a fresh opening press at the middle, drag 200 px right, hold still for 100 ms and release. The centre must move 200 × 2949 ÷ C m west, or 762.02 m to −666.26 for C = 774, within one CSS pixel, with no pin or glide. Repeat with a total move of 6 px and require one pin and no pan. Repeat with 7 px and require a pan and no pin. Release at a measured 1000 px/s and require a glide of 250 px within 10 percent, cancelled within one frame by a new press.
4. Milestone 1: drop a pin at 0.81, 0.644 of the opening chart. It must query 95.76 + 0.31 × 2949 = 1009.95 east and 30.51 + 0.144 × 2949 = 455.17 south within 0.1 m. Zoom to 600 m and out to 22000 m. Record the query by wrapping `walk.hud.mark`, as the pin clearance test does. The tip must follow the returned landing, which can be some metres from the query, within 1 px when visible. Travel must receive that same landing.
5. Milestone 1 edge case: on the phone layout pinch from 100 to 200 px apart. Require span ÷ 2 and a fixed midpoint within 1 px. Lift one finger and move the other 40 px. Require a 40 px pan with no initial jump. Rotate during another drag and require the drag to end, the centre and span to survive, and no pin. Open the weather panel, which hides the chart in portrait, and send wheel, plus and pinch input over the page. Require no camera change and normal weather controls. Close it and require the same centre and span. Repeat the panel part on the desktop page, where the chart stays visible.
6. Milestone 1: hold minus for 1.25 s from 120 m. Allowing one frame of time error, require a target of 120 × 2^0.5 × 2^2 = 678.8 m within 5 percent and no change after release. With the map open, hold M through repeats and require one close and no reopening. Close during a drag and during a drawing job. Reopen after 100 ms and require no late drawing, pan or pin from the first opening.
7. Milestone 2: open Both cities and save the wide view. Require the Waterloo and Kitchener boundaries wholly inside, the Grand River, Conestoga Parkway, Highway 8, Highway 401 and one continuous ION route. Conestoga station at 1008, −3149 must draw at 309.3, 168.9 px and Fairway at 8103, 5298 at 558.9, 466.1 px for C = 774, within 1.5 px. Read all 19 station IDs.
8. Milestone 2: zoom at City Hall, 4005.69 east and 2038.34 south, from 22000 to 120 m at a steady 2 doublings per second. Save settled views at 22000, 9000, 2949, 1200, 300 and 120 m. Feature opacity must match the table within 0.02, and the largest change between consecutive 60 Hz frames must be at most 0.2. A 120 ms plate cross-fade changes by 0.139 per frame. No frame may be blank, and roads must stay continuous within 1 px across page edges.
9. Milestone 2 edge case: with `fail()`, fail one near page at Victoria Park, then all city pages. Require the campus and remaining pages to stay visible, the failure line and no unbuilt hatch in place of missing data. Restore the pages and press Retry. Only failed pages are requested. Disable the worker and require the same settled image, with each main-thread piece at most 4 ms.
10. Milestone 3: centre on 0, −260 at 900 m. Save the normal player view. MC, DC, SLC and E7 must each appear once, in or beside their own outline, and PSE must not appear. Compare all visible text boxes and marks and require a gap of at least 4 px.
11. Milestone 3: save wide views at 12000 m centred on 0, −1000 and on 6000, 5000. Then visit each of the 40 neighbourhood points at 4000 m. All 40 names must be drawn in at least one view and use the spelling under Coverage. Name King Street at 1200 m near City Hall and one path at 300 m. Every street label must match the ID of the line below it.
12. Milestone 3 edge case: repeat check 10 in French and at 200 percent text on both layouts. Buttons and scale text must translate, proper names must not, and no text may overlap or be clipped. Pan by 1 px back and forth 60 times and require zero labels to appear or vanish.
13. Milestone 4: open Kitchener. Require ten rows with the names in the table. Choose each and wait for arrival. Its point must be within 1 px of the chart centre and its card must show the right name. All ten lie outside `insideWorld` today, so all ten must say "Not built yet" with no Travel button and no call to `walk.hud.preview`. Save the City Hall view as the normal player view. Require the list, weather button and Resume to remain usable.
14. Milestone 4: save the wide view at 22000 m. At 1000 seeded points in the two-city extent, the hatch mask must match `built()` for every point more than 2 px from its edge. Require the packed list to hold the same 141 keys as `tiles` in `campus.json`, and page `6_0`, which is covered but outside `insideWorld`, to be hatched. Then use `coverage(keys, inside)` to add page `15_7` to both inputs. Its bounds are 3840 to 4096 east and 1792 to 2048 south, which contain City Hall. Adding it to only one input must change nothing. With both, require only that page to change, one new closed edge and a landing query for City Hall. Replace `walk.hud.preview` to supply the answer, because the real one returns nothing outside `insideWorld`. A clear landing must show Travel. A blocked one must show the blocked message. Do not press Travel, since the real journey cannot go there yet.
15. Milestone 4 edge case: with page `15_7` added and `walk.hud.preview` replaced as in check 14, start a landing query for City Hall and choose the Aud before it returns. Return the first result late and require the Aud card unchanged. Reload. Drop a pin on campus with a clear landing, then block that landing by replacing `walk.phys.blocked`, as `tests/play.mjs` does, and press Travel. Require the same camera, "Landing no longer clear", no Travel button and focus on `clearPin`. Remove the block, drop the pin again and make the journey throw by rejecting `walk.terrain.loadStart` once. Require the same camera and card, "Travel unavailable. Try again." and focus on `resume`. Zoom to 5001 m and require one UW disc and ten inert number buttons. Zoom to 4499 m and require the reverse.
16. Milestone 5: attach three fixture layers, call `focus` on a fourth point and cancel it with a drag. Require the stated draw order, one `cancelled` result and correct hits. Throw from one layer and require the other two and the map to continue. Save the normal player view at opening and the wide view at 22000 m. Close the map and run `walk.things.stop()` then `walk.things.restart()` 20 times, which restarts every feature. After each restart attach the fixture layers again, since they do not survive it. This feature's listener, worker and layer counts must return to the first value.
17. Milestone 5: run the coverage tool on the full map data version. Every in-scope ID must be drawn at its full-opacity scale or listed with a rejected-geometry reason. Require 19 stations, 40 neighbourhoods, both boundaries, the four highway numbers and zero unexplained IDs. Print counts by city and kind.
18. Milestone 5 detail comparison: at each camera in check 8 and at 1200 m over campus, compare the settled drawing with a direct full-resolution drawing of the same records with no page simplification. Compare RGB in 0 to 255. The mean absolute difference must be at most 1, and at most 0.1 percent of pixels may differ by more than 8 in any channel. During motion the transformed drawing must place each sampled feature within 1 px of a direct drawing.
19. Milestone 5 performance: for each layout record three 20 s runs of a scripted route from both cities to City Hall, across downtown and to campus. The map's main-thread work must be at most 4 ms at the 95th percentile and 12 ms in any frame. A settled drawing must arrive within 600 ms at the 95th percentile. Map surfaces must peak at or below 128 MiB and return to at most 17 MiB after closing. None of these has been measured, so record the first results before changing a limit. The [performance budget](performance-budget.md) runs measure the moving game, which stops while the map is open. Run them on their own MacBook Air and Pixel 7 with the map closed, to show that this feature adds no cost there.
20. Milestone 5 edge case: run every existing test named under Interfaces, first with this feature active and then in a second build with it left out of the feature catalogue. All must pass with the original opening positions, 20 targets, digits, weather controls, two-step pin travel and Resume. In a third build make this feature's worker and `places.json` unavailable at start. The game must still start, with the campus map, its ten places and pin travel working. An error thrown by one consumer's layer must not remove the map.

## Out of scope

- Collecting or correcting map data belongs to `city-map-data`. New playable land belongs to world building and streaming items.
- Search, saved filters and a full legend belong to `map-search-and-layers`. Buses, live trains and stop times belong to `transit-map-overlay`.
- GPS routes belong to `waypoints-and-gps-route`, floor plans to `indoor-floor-maps`, and the round radar to `minimap-radar`.
- The travel flight and safe landing rules belong to `fast-travel-sky-switch` and `fast-travel-landing-rules`.
- Satellite pictures, tilted or three-dimensional maps, map rotation, Cambridge and saved map notes are not included.
