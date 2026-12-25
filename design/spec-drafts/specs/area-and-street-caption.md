# Area, street and building caption

## Summary

A short caption under the radar names the place the player has just entered, then fades. Outdoors it gives the street and the neighbourhood or campus area, such as "Courtland Ave E · Mill-Courtland". Indoors it gives the building code, name and floor, such as "MC · Mathematics & Computer · Floor 1". The first caption after crossing the line between Waterloo and Kitchener also carries the city name. The caption replaces the large heading at the top left, which stays in the page for screen readers and the map screen but is no longer painted during play. A distance rule stops the caption from repeating while the player walks back and forth across a boundary.

## References

All web sources were read on 24 December 2026. The writer read the data tables through their public query service and computed the figures below from them. The writer could not run the game or play video, so every on-screen value here comes from code and data and has not been seen running. The later code trace ran the game's `Districts`, layout and collision code in Node for the campus points in the checks. It could not reach the web services, so the neighbourhood, city-line and Kitchener results still rest on the first writer's figures.

1. [Waterloo Neighbourhood Associations](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/NeighbourhoodAssociations/FeatureServer/0), last edited 7 March 2024. It has 45 polygons, 43 of them active. Take the residents' own neighbourhood names and outlines. The polygons cover 53.2% of the city and some overlap.
2. [Waterloo District Plans](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/DistrictPlans/FeatureServer/0), last edited 22 October 2015. It has 26 polygons with a `LABEL` field, including Lakeshore, Columbia and Central. Take these as the fallback where no association covers a point. They leave 10.8% of the city uncovered, including the main campus.
3. [Waterloo Roads](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Roads/FeatureServer/0), last edited 6 May 2022. It has 3,475 centrelines with `STREET_NAME`, `NUMBER_LANES`, `LEFT_MUNICIPALITY` and `RIGHT_MUNICIPALITY`.
4. [Kitchener Planning Communities](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Planning_Communities/FeatureServer/0), last edited 9 December 2026. It has 55 polygons with a `MAPLABEL1` field. Take these as the fallback for Kitchener. They do not overlap and miss 53 of 221,310 sampled cells.
5. [Kitchener Neighbourhood Associations](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Neighbourhood_Association/FeatureServer/0), last edited 14 December 2026. It has 23 polygons, including Mill-Courtland, Cherry Park and Victoria Park. Take the names and outlines only. The contact columns hold personal details and must not be imported.
6. [Kitchener Roads](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Roads/FeatureServer/0), last edited 14 December 2026. It has 6,151 centrelines with `STREET`, `PAVEMENT_WIDTH_M` and `MUNICIPALITY`.
7. [Region of Waterloo Municipal Boundary](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Municipal_Boundary/FeatureServer/0), last edited 9 December 2026. Take the Waterloo and Kitchener rings, which define the city line.
8. [City of Waterloo, Find a neighbourhood](https://www.waterloo.ca/en/neighbourhoods/find-a-neighbourhood.aspx) and its [2024 map](https://www.waterloo.ca/media/in1cnwmu/neighbourhood-map-2024.pdf). Use them to confirm the public spelling of association names.
9. [GTA V HUD component list](https://docs.altv.mp/gta/articles/references/hudcomponents.html), undated community reference. It lists area name (7) and street name (9) as separate HUD components, which supports showing both. It gives no display times, so every time in this spec is chosen.

**The Lakeshore example is a format example.** No part of Columbia Street West comes within 120 m of the Lakeshore association polygon. The city's data puts that road beside Columbia, Northdale, Sugarbush Park, Beechwood North, Laurelwood, Clair Hills and Vista Hills. The game must show the true name, for example "Columbia St W · Northdale". Do not alter the data to reproduce the example.

## Player experience

The player walks south along McDougall Road. No large heading sits over the view. About 25 m after the neighbourhood changes, "McDougall Rd · Erb West" fades in directly under the radar, on the same dark glass as the other HUD readouts. It stays for 4 seconds and fades. There is no sound, because the player did nothing that needs an answer.

The player turns around at the boundary and paces over it. Nothing appears. If the player really returns to the first neighbourhood, its caption appears once.

The player walks through a door of the Mathematics & Computer Building. After 0.4 seconds the caption reads "MC · Mathematics & Computer · Floor 1". Climbing the stairs brings up the same line with "Floor 2" once the player stands on that floor. Pausing halfway up the stairs shows nothing new. The player steps outside and straight back in, and the caption stays quiet.

The player drives down King Street South across the city line. The caption reads "King St W · Cherry Park · Kitchener". The next Kitchener caption drops the city name.

A good version feels like a glance at a street sign. It is readable, brief and right, and the player forgets it. A bad version flickers between two names on an arterial road, announces every side street, covers the map credit, lags behind a fast car by several blocks, names a building the player only walked past, or keeps the old heading as well.

## Behaviour and numbers

### What counts as a place

The resolver works out one candidate place from the player's position every 100 ms (chosen, because a car at 14 m/s moves only 1.4 m in that time). The first matching rule decides.

1. **Building.** `rooms.active` or `phys.passage` is set.
2. **Named outdoor campus or park place.** This is the new `Districts.outdoor(x,z)` described below.
3. **University of Waterloo.** The point is inside the closed Ring Road line that `Districts.campus` already holds.
4. **Neighbourhood**, found by the rule below.
5. **No area.** The city alone is known. The caption is the street alone, or nothing if there is no street in reach.

A candidate's identity is its city, its kind and its stable key. The street is not part of the identity. A street change alone never shows a caption (chosen, because a caption at every corner would never leave the screen).

`Districts.outdoor(x,z)` returns a stable key and a text reference, or nothing. It reuses these existing branches of `Districts.title()` in their existing order:

- the destination radii for Arts Quad (21 m), Shops Plaza (9 m), Laurel Creek (25 m), Waterloo Park (9 m), Warrior Field (12 m) and Silver Lake (32 m);
- `onPride`, which is Arts Quad;
- the University of Waterloo Station plaza and the station platforms;
- named `district`, `pitch`, `garden` and `grass` areas from `campus.json`;
- the 15 m band around Laurel Creek.

It omits the PSE, DC, SLC and Perimeter Institute radii, the wall-distance rules and the Lester Street rule. Those name buildings from outside, which this item does not do. Calls for the same named place through a radius and through a polygon return the same key.

It also omits five named areas that are not places a caption should announce: the two "Luther Village · Bocce" and two "Luther Village · Shuffleboard" courts, which then read "Luther Village on the Park", and "Beechwood II Homes Association Recreation Centre", which is the lawn of a building. The other small objects in the same data, such as "Swings", "Washrooms" and "Accessible picnic table", lie inside the Waterloo Park polygon. That polygon comes first in the file, so `Districts` already answers "Waterloo Park" there. Keep that order. Gardens too small to walk 8 m through, such as the 18 m² Fern and Moss Garden, never commit. That is accepted.

### Neighbourhood rule

First find the city whose municipal ring contains the point. Consider only that city's polygons.

1. Take the smallest active association polygon that contains the point. Smallest means least area, which settles Waterloo's overlaps.
2. Otherwise take the nearest association polygon within 20 m (chosen, because arterial centrelines lie 10 to 17 m outside the association outlines).
3. Otherwise take the planning district or planning community that contains the point.
4. Otherwise take the nearest planning polygon within 20 m.
5. Otherwise there is no area name.

In steps 2 and 4, keep the current neighbourhood if it is itself within 20 m. If it is not, keep the pending one if that is within 20 m. Without this, Columbia Street West changes between Northdale and Sugarbush Park about every 55 m. Distance ties go to the lower source object ID.

Exclude the Downtown Neighbourhood Alliance polygon. It covers 7.65 km² and overlaps nine other associations.

Clean each name when the data is built:

- Remove a trailing "Neighbourhood Association", "Community Association", "Community Group", "Recreation Association", "Homes Association" or a number in brackets.
- "Lakeshore South" becomes "Lakeshore" and "Mill Courtland Woodside Park" becomes "Mill-Courtland" (chosen, to match the names in the wishlist).
- "Olde Berlin Towne Neighbourhood Association In The Civic Centre" becomes "Olde Berlin Towne".
- "UW Research and Technology Park" becomes "UW Research & Technology Park".

A 100 m grid over both cities finds 117 distinct city and neighbourhood pairs. It also finds 604 Waterloo cells with no name, where the caption shows the street and city rules only.

### Commit rule

The commit rule turns a changing candidate into a caption.

- The first evaluation after the game loads commits immediately. It shows no city name, because the player has not crossed a line.
- When the candidate first differs from the current place, store the player's position as the anchor.
- When the candidate changes from one new place to another new place, move the anchor to the present position.
- When the candidate returns to the current place, clear the anchor.
- Commit when the straight-line distance from the anchor reaches **25 m** (chosen, because it is wider than a four-lane road, so standing at a kerb or crossing the road cannot commit twice). For a named outdoor place the distance is **8 m** (chosen, because some gardens are under 25 m across).
- A move of more than 25 m between two evaluations is a teleport. Clear the anchor and commit immediately. At 100 ms this needs 250 m/s, which no vehicle reaches.

Standing still can never commit, because distance does not grow. The commit position is therefore at most 0.1 s of travel past the threshold. That is 0.14 m at 1.4 m/s and 1.4 m at 14 m/s. If the frame rate falls below 10 frames per second, evaluate once per frame.

The current city changes only when an area commits. If its city differs from the last committed city, that one caption ends in " · Kitchener" or " · Waterloo". This includes a teleport between the cities. A building commit does not add or change the city. When the player leaves a building in the other city, the outdoor commit adds it.

### Street rule

Choose the street at the moment an area commits. Track it with the same 100 ms evaluation.

- Treat each named road as its centreline with width `w`. Use `w` from `campus.json` inside the present map, `PAVEMENT_WIDTH_M` in Kitchener and `NUMBER_LANES` × 3.5 m in Waterloo (chosen, a normal urban lane). A missing width or lane count is 7 m (chosen, two lanes).
- Keep the current street while the player is within `w/2 + 12 m` of its centreline (chosen, to include the boulevard and sidewalk).
- Otherwise take the named road with the smallest `distance − w/2`, if the player is within its `w/2 + 12 m`.
- Where several roads qualify and the player has moved at least 2 m, prefer a road within 45° of the direction of movement. A road is a line, so the angle is between 0° and 90°.
- Use only roads whose municipality matches the area being committed. A road on the city line has two municipalities and matches both.
- For a neighbourhood commit with no street in reach, take the nearest named road up to 60 m from the centreline (chosen, about the depth of a house lot plus the street). Beyond 60 m show the area name alone.
- For the campus and for named outdoor places use only the `w/2 + 12 m` reach. Arts Quad is about 118 m from the edge of Ring Road, so its caption is "Arts Quad".

Abbreviate the street type at the end of a name and any direction after it: Street is St, Avenue is Ave, Road is Rd, Drive is Dr, Boulevard is Blvd, Crescent is Cres, Court is Crt, Place is Pl, and North, South, East and West are N, S, E and W. Leave Way, Walk, Gate and Crossing unchanged. `campus.json` has "Barrel Yards Bouldevard" beside "Barrel Yards Boulevard". `src/layout.ts` already corrects it when it builds the plan, so read road names from `plan.data.streets`, which has 105 distinct names against 106 in the file. Make the same correction in the city road data if it appears there. City names arrive in capitals and already abbreviated, so convert "UNION ST W" to "Union St W". Keep an exception table for names such as "McDougall".

### Buildings and floors

- Show a building after the player has been inside for **0.4 s** without a break (chosen, so that clipping a doorway shows nothing).
- With a university code the text is `CODE · short name · Floor N`. The code and short name come from `localLabel(plan,b)` in the campus building registry.
- Without a code the text is `Street · Name · Floor N`. The street is the last outdoor street. Leave it out if there was none.
- `localLabel()` reads the registry rows that are loaded near the player and falls back to a small built-in table. Of the 88 visitable buildings that are not shops, 62 have a code in the registry rows, 23 have no row, and 3 have a row without a code (WEI, FH and DLR). A `ref` in `campus.json` is not proof of a code. Compose the text again at the commit, never from a label saved earlier. If `localLabel()` returns nothing, use the building's `name` from `campus.json`.
- Show the floor when `storeys(l)` returns more than one level, and leave it out for every shop and for buildings with one level. This differs from the current `rooms.title()`, which leaves the floor out on the entrance level. `room.ground` only means "this is the entrance level". That is level 1 in MC, 2 in LIB, PAC, E5, CGR and UTD, and 3 in RCH, so it must not decide whether the floor is shown.
- A level of 0 or below reads "Lower level". This matches `map.location.lower`.
- In a passage the text is the passage name alone.
- A floor change commits when `rooms.active.level` has changed and the player's height is within **0.6 m** of `rooms.active.y` for **0.5 s** (both chosen). The smallest gap between neighbouring levels of a visitable building is 1.5 m, between levels 0 and 1 of E2. The next is 1.59 m, between levels 1 and 2 of E3. The two bands are therefore always at least 1.5 − 1.2 = 0.3 m apart and never overlap. In MC, floor 1 is at 0.082 m and floor 2 is at 3.973 m. The middle of the stairs is at 2.028 m, which is about 1.95 m from both, so stopping there cannot commit.
- A lift ride commits the new floor immediately. `rooms.onLiftTransfer` cannot be used for this. It is a single slot that `phone-network-and-numbers` fills and later compares with its own function, so replacing or wrapping it stops the phone's lift routing. Add `onArrival(listener)` to `Interiors` in `src/interiors.ts`. It keeps a set of listeners and returns an unsubscribe function. `choose()` calls them right after the existing `onLiftTransfer` call, each in its own `try`, so that one faulty listener cannot break the lift.
- Room names such as lecture halls no longer appear. The room number plates already identify rooms.
- Remember where the player left the last building. Entering the same building again shows nothing until the player has been at least 25 m away from that point. Entering on a different floor from the one last shown always shows the caption.
- Outdoor tracking stops indoors. On leaving, compare the outdoor candidate with the last outdoor place. If it is the same, show nothing. If it differs, commit immediately.

### Text, timing and priority

Join parts with a space, a middle dot (U+00B7) and a space. If the street and the area have the same name, show it once. University, city and floor words come from the text service. Names of streets and neighbourhoods are proper names and are not translated.

All times are chosen, because no dated source gives the reference game's times.

| Step | Value | Reason |
|---|---|---|
| Fade in | 160 ms, linear | Matches the existing HUD button transition. |
| Hold at full opacity | 4.0 s | Allows a 44-character line to be read twice. |
| Fade out | 400 ms, linear | Leaves without drawing the eye. |
| Minimum before replacement | 1.2 s from the start of the fade in | Prevents two captions from flashing past. |

The total life is 0.16 + 4.0 + 0.4 = 4.56 s. A new commit during the minimum waits, and only the latest waiting commit is kept. After the minimum, a new commit replaces the text at once at full opacity and restarts the 4.0 s hold. With reduced motion there are no fades, so the caption is visible for exactly 4.0 s.

The caption is suppressed while the page is hidden, during map or pause screens, modal screens, fast travel, the elevator panel and duty scenes. The hold clock stops while suppressed. Commits still happen, and only the latest is kept. When suppression ends, that caption gets a full life. If nothing new was committed, a caption that was interrupted finishes its remaining hold.

### Status text

`placeName()` also carries messages that are not places: pet care, emergency response, work shifts and onboard transit. Until their own items exist, these stay visible in the caption box as steady text, in the present priority order. A place caption covers the status text for its own life, and the status text then returns. The onboard bus title in `Districts.title()` counts as status text.

## States and edge cases

| State | Leaves when | What the player sees |
|---|---|---|
| Waiting | The page is ready and the text and data are loaded | Nothing |
| Settled | The candidate differs from the current place | Nothing, or status text |
| Pending | The candidate returns, or the distance is reached | Nothing new |
| Showing | 4.56 s pass, or a newer commit arrives | The caption |
| Suppressed | The covering screen closes | Nothing |

- **Boundary hover.** The anchor clears on each return, so any path that stays within 25 m of the crossing never commits. Pacing along a boundary commits at most once, after which the old place needs its own 25 m.
- **Three places meeting.** The anchor moves with each new candidate. The caption names the one the player finally walks 25 m into.
- **Fast car.** At 14 m/s, 25 m takes 1.8 s. Areas crossed in less than 25 m are skipped.
- **Knockdown, ragdoll or being carried.** Position still drives the rule. Input does not matter.
- **Pets, residents and traffic.** They never trigger a caption.
- **Fast travel.** Tracking pauses while the activity kind is `travel`. The arrival is a teleport and commits once, after the flight ends.
- **Cancelled travel.** The player is back at the origin, the candidate equals the current place, and nothing shows.
- **Failed building load.** If `rooms.active` never becomes set, the player is still outdoors and nothing shows.
- **Reload.** Nothing is saved. The first evaluation shows the place once.
- **Language or text size change.** A visible caption is rewritten from its keys and laid out again. It does not restart.
- **Time, weather and season.** They change nothing. The dark glass keeps the text readable over snow and at night.
- **Data load failure.** If the area file fails, show campus places, buildings and, inside the present map, streets. Retry after 5 s, 20 s and 60 s (chosen), then stop until the next start. If a road tile fails, show the area name alone and use the same retries.
- **Late results.** Each start has an `AbortController` and a run number. A result with an old run number is dropped. A tile that arrives after its commit does not change that caption.
- **Stop and restart.** Stopping removes the element, timers, observers, subscriptions and tiles, and restores the painted heading by removing the `area-caption` class from `body`. Restarting behaves like a reload.
- **Setup failure.** The feature host has no partial start. If any feature's `setup` throws or rejects, the host stops every feature and `main.ts` stops loading the game, including the map. `setup` must therefore never wait for the area file or a road tile, and must catch its own errors in reading data, text and layout. After such an error it logs one warning, leaves the `area-caption` class off so the old heading stays painted, and returns a working instance that shows nothing.
- **Error during play.** If `update` throws, the host releases this feature and any that depend on it. Its cleanup removes the class, so the old heading returns.
- **Nothing to caption yet.** Before milestone 3 the resolver has no neighbourhoods, and before milestone 2 it has no buildings. Wherever the built milestones cannot name the place, remove the `area-caption` class so the old heading stays painted. No place loses its name between milestones.

## Interfaces

### Provided

The code goes in `src/things/area-and-street-caption/`. It is a `Thing` with `id: 'area-and-street-caption'` and `requires: ['ui-framework','localized-text-system','campus-building-registry','player-activity-state']`. Follow the lifecycle in `src/things/hud-core-readouts/thing.ts`, including its injectable `Clock`.

- `read()` returns the current place, the pending place, the anchor, the city, the street and the visible text with its phase.
- `subscribe(listener)` reports each commit once, as `{serial, kind, key, city, street, level, text}`. It returns an unsubscribe function.
- No wishlist item depends on this one, so there are no other hooks.

The host's setup context already supplies `player`, `rooms`, `physics`, `plan`, `hud`, `city`, `controls` and `clock`. Only two things are missing: `districts` and the status text. Add one field to `Connections`, `placeSource`, holding `{districts, status()}`. `main.ts` sets it once, after it creates `districts` and before it starts the host, and moves the first part of `placeName()` into `status()`. The field belongs to `main.ts`, so stopping and restarting the features does not clear it. This runs the opposite way to `bindReadouts`, where a feature gives functions to `Connections` and takes them back when it stops, so do not copy that method. If the field is missing, treat it as a data failure in `setup`.

`main.ts` has a hand-written `walk` object for tests, present only with `?qa`. Milestone 1 adds `walk.areaCaption` as a getter, like `walk.clockQA`. Its manual clock and armed failures are stored outside the feature instance, because `walk.things.stop()` and `walk.things.restart()` stop and start every feature. After a restart the getter returns the new instance's controls with the same clock and failures. It has:

- `read()`, `log()` and `reset()`;
- `clock(ms)`, which replaces real time with a manual clock, moves it forward, runs every 100 ms evaluation and retry that falls due and draws the result. `clock(0)` runs one evaluation at the present time. It is needed because `walk.freeze()` stops the frame loop, and the snap update at the end of `walk.go()` does not run feature updates;
- `pose(x,z)`, which evaluates one forced outdoor position in the live caption without moving the player, and `unpose()`, which returns to the real player;
- `path(points,step)`, which runs a fresh, separate resolver along a polyline and returns its commits with their positions;
- `text(value)`, which lays out a given line in the live caption without a commit;
- `floor(y,level)`, from milestone 2, which forces the height and level inputs while a real room is active;
- `enable(value)`, which hides or shows the item for comparisons;
- `fail(name)`, from milestone 3, which makes the next load of `areas` or of a named road tile reject inside the loader. It sends no request, because the browser reports a failed request as a console error and `game.mjs` fails on any console error. An unknown name throws. `hold(name)` keeps every later load of that name waiting and numbers those loads from 1. `release(name, n)` lets load `n` finish, and `release(name)` lets all of them finish and ends the hold. A held load still finishes when released after its start was stopped, so that the run number check is tested.

### Used from ui-framework

Register one entry with slot `area`, kind `hud` and capture `passive`. `position()` already places that slot at the radar's left edge, 8 px below it. Make two changes in `src/things/ui-framework/thing.ts`. Leave `place` out of `occupied` while the heading is unpainted. Keep reading the heading's rectangle for `safe.x`, because the framework takes its left margin from there.

The framework fills a passive root with a `strong` title, a hidden close button, a `p`, a `.ui-list` and an `output` that is a status region. `.ui-value` also fixes the width at 192 px, and its smaller type applies only to windows up to 620 px wide. Follow `.body-strip` in `src/things/hud-core-readouts/`: hide those children with the item's own CSS, add one child node for the caption and set the width, padding and type there. The hidden `output` must stay hidden, so that the caption node is the only status region.

### Used from localized-text-system

Reuse `map.location.floor` and `map.location.lower`, which already join a `{name}` to the floor, so pass "MC · Mathematics & Computer" as the name. Reuse `map.location.campus`, `map.location.city` for "Waterloo" and the place names already present. Add `area-and-street-caption.title` ("Current place", "Lieu actuel") and `area-and-street-caption.kitchener` ("Kitchener" in both languages) to `src/things/localized-text-system/messages.ts`.

### Used from city-map-data

This dependency has no spec yet. Its wishlist entry promises roads with names, addresses by city, the city line and neighbourhood names, and says captions read them. This item needs three hooks from it, named here for its curator:

- `cityAt(x,z)`, giving Waterloo, Kitchener or nothing;
- `areasNear(x,z,20)`, giving the polygons, source layer, distance, area and clean name;
- `streetsNear(x,z,60)`, giving names, centrelines, widths and municipalities.

Each must report a data revision and be answerable without waiting once its tile is loaded.

**Fallback.** Until those hooks exist, `tools/things/area-and-street-caption/build.mjs` fetches references 1 to 7 and writes the data to `public/assets/things/area-and-street-caption/`. It stores the source URL, edit date and fetch date, and stops if an expected field is missing or a row count falls by more than 10% (chosen). When city-map-data ships, its hooks decide and this data is deleted. Compare both sources with the coverage check before the deletion.

### Which rule decides

Inside `campus.json` coverage, its road names and widths decide over the city road tiles. The campus building registry decides building names. `Districts.title()` still decides the names of map pins through `hud.mark`. This item decides everything the caption shows.

### What the change touches

| Existing user | What happens |
|---|---|
| `placeName()` in `src/main.ts` and `writeTitle()` in `src/hud.ts` | Keep. They still write the heading and its description. |
| `map()` and `resume()` in `src/hud.ts` | Keep. The heading is painted while `body` has the class `paused`, so the map screen looks the same. |
| `hud.mark` pins | Keep using `Districts.title()`. |
| `src/cycles.ts` line 566, `src/things/subtitles-and-captions/menu.ts` and `src/things/map-icon-set/views.ts` | They measure `#place`. The node keeps its size, so they keep working. |
| `src/things/ui-framework/thing.ts` | Changed as described above. |
| `src/interiors.ts` | Gains `onArrival`. `onLiftTransfer` and its user, `src/things/phone-network-and-numbers/thing.ts`, stay as they are. |
| `src/connections.ts` | Gains the `placeSource` field. |
| `src/districts.ts` | Gains `outdoor(x,z)`. `title()` is unchanged. |
| `src/main.css` | Gains the rules under `.area-caption`. |
| `tests/play.mjs`, `tests/fleet-play.mjs`, `tests/plaza-shortcut.mjs` and `tests/plaza-shortcut-browser.mjs` | They read the heading's `textContent`, or its `innerText` in `fleet-play.mjs`. Opacity alters neither, so they keep working. |
| Unit tests of `Districts` for arts furniture, city retail, environment, perimeter, places and west lawn | Keep. `title()` gives the same results. |
| Check scripts for campus-building-registry, hud-core-readouts, localized-text-system, map-icon-set, subtitles-and-captions and ui-framework in `tools/things/` | Keep. Update only stored radar positions and any screenshot that shows the old heading. |
| Replay scripts under `tools/world/findings/spec-*` | Keep, for the same reason. |

Hide the heading with `opacity: 0`, never with `display: none` or `visibility: hidden`, because the scripts and `safe.x` need its layout. No saved value or one-time guard uses the heading.

| Old heading behaviour | New owner |
|---|---|
| Neighbourhood, campus and park names | This caption |
| Building name and floor when inside | This caption |
| Name of a building the player walks past | No banner. The building's own signs show it, and the heading text keeps it. |
| Lecture hall and room names | `room-plates`, already built |
| Petro-Canada within 4 m | Heading text only, which `fleet-play.mjs` reads |
| Pet, response, shift and transit messages | Status text here, until the items that own those systems provide displays |

## Coverage

The caption works wherever the player can stand. The present playable area is a circle of 1,300 m around (−21.24, 30.51), plus up to 220 m of park. The nearest point of Kitchener is 2,136.49 m from that centre, which is 836.49 m outside the circle. City-line and Kitchener behaviour is therefore checked with forced positions until the map grows. No code may assume the present circle.

| Data | Amount |
|---|---|
| Waterloo associations | 45 rows, 43 active, 6,385 vertices |
| Waterloo districts | 26 rows, 4,228 vertices |
| Kitchener associations | 23 rows, 22 used, 3,886 vertices before the exclusion |
| Kitchener communities | 55 rows, 5,335 vertices |
| Municipal rings | 2 rows, 1,073 + 2,353 = 3,426 vertices |
| Named road parts in both cities | 9,562 parts, 116,545 vertices, 66 tiles of 2,048 m |
| Visitable buildings and shops in `campus.json` | 211: 123 shops and 88 other buildings, of which 62 have a registry code and 26 do not |

The polygon total is 6,385 + 4,228 + 3,886 + 5,335 + 3,426 = 23,260 vertices. There is one caption element, and no variant is chosen at random.

## Art direction

**Look.** The caption is a small rounded label, not a banner. Use the framework's `.ui-value` style: Inter 600 on `--glass`, which is `rgba(25,33,35,.8)`, with white text and an 8 px corner radius. Use one weight and one colour for the whole line. Do not add an icon, border, underline or capitals.

**Size.** On desktop the text is 16 px on a 22 px line, with 4 px padding above and below and 10 px at the sides. On touch and narrow screens it is 14 px on 19 px, with 4 px and 8 px padding. All text sizes multiply by `--ui-text`. The box fits its text and is at most 300 px × `--ui-text` wide, limited to the safe width. It is left-aligned with the radar and never scales with distance.

**Long text.** Allow two lines, breaking after a middle dot where possible. If the text needs more, use 14 px on desktop. If it still does not fit, drop the street outdoors. In a building with a code drop the short name, and in one without a code drop the street. End with an ellipsis only if that also fails. If the space below the radar holds just one line, apply the same steps to one line. The longest building line in the registry rows is "SJ1 · St. Jerome's University - Classrooms and Library Building", 63 characters, or 73 with " · Floor 3". The next with floors is "EIT · Centre for Environmental and Information Technology" at 57, or 67 with its floor. Whether these fit two lines has not been measured. The steps above decide.

**Making room on desktop.** The radar now sits close to the bottom, so raise `#map` by `--area-room`, which is `20px + 44px × --ui-text`. The 20 px are an 8 px gap, 8 px of padding and 4 px of clearance. The 44 px are two lines.

| Screen | Radar bottom | Caption, two lines | Next object below |
|---|---|---|---|
| 1280 × 720, text 1 | 720 − 38 − 64 = 618 | 626 to 678 | Map credit at about 694 |
| 1280 × 720, text 2 | 720 − 38 − 108 = 574 | 582 to 678 | Map credit at about 694 |
| 960 × 540, text 1 | 540 − 32 − 64 = 444 | 452 to 504 | Map credit at about 514 |

**Making room on touch.** While the caption owns the place name, the old heading no longer needs the top left corner. Under `.area-caption:not(.paused)`, move the radar's top to `var(--top)`, which is 12 px. Without that class the radar keeps its present place, so it never covers a painted heading. The same class applies `--area-room` on desktop.

| Screen | Radar | Caption, two lines | Next object below |
|---|---|---|---|
| 320 × 480 | 12 to 112 | 120 to 166 | Stick at 322 |
| 480 × 320 | 12 to 92 | 100 to 146 | Stick at 198 |

The stick is 114 px high and 44 px from the bottom at 320 × 480, so its top is 480 − 44 − 114 = 322. At 480 × 320 it is 90 px high and 32 px from the bottom, so its top is 320 − 32 − 90 = 198. At text 2 on 480 × 320 two lines are 2 × 38 + 8 = 84 px high and end at 184, which leaves 14 px above the stick, so two lines fit.

The status strip from `hud-core-readouts` stands beside the radar, with its bottom level with the radar's bottom. At 320 px wide the three 44 px action buttons cover 164 to 308 px across and 12 to 56 px down, and the strip covers 120 to 220 px across. With the radar at 12 px a strip taller than 112 − 64 = 48 px cannot keep 8 px below the buttons, and `position()` moves it down. The caption must then go below the strip, not over it. Measure the strip at text sizes 1 and 2 before fixing the radar's position. If it does not fit beside the radar at text 1, use a radar top of 64 px at 320 px wide. That gives a radar of 64 to 164 and two caption lines of 172 to 218 at text 1. At text 2 the lines end at 172 + 84 = 256, still above the stick at 322.

When `touch-hud-layout` later moves the radar directly above the stick, `position()` places the caption above the radar. Accept that result.

**Budgets.** The item adds 0 triangles, 0 WebGL draw calls and 0 MB of texture memory. It has no textures, so no compressed texture format is needed. It adds one element and at most one text line change per commit. The area file is at most 400 kB and 160 kB after gzip. A road tile is at most 150 kB, and at most four tiles are held, so road data stays below 600 kB (sizes chosen from 23,260 polygon vertices and at most 6,714 vertices in one tile). Quantise coordinates to 0.1 m. One evaluation takes at most 0.1 ms on average and 0.3 ms at worst on Ralph. These two limits are chosen and not timed. The size limits are also chosen, because no file has been built yet. The builder must measure both first and report any that do not hold.

**Reference beside it.** Compare with the built status strip from `hud-core-readouts`. Corner radius, font and text baseline treatment must match. The strip uses solid `#172222`, not `--glass`, so the backgrounds differ on purpose. Compare the glass with the round action buttons, which use `--glass`.

**Access.** The caption has `role="status"` and `aria-live="polite"`, so a screen reader hears each commit once. It never takes focus or pointer input.

## Milestones

```json
[
  {
    "title": "Campus captions under the radar replace the large heading",
    "goal": "Entering a named campus place or the university shows one caption in the area slot, with the commit distance, timing, suppression, status text, test controls and new radar position working. The old heading is unpainted wherever the caption names the place, still painted in buildings and city streets until milestones 2 and 3 cover them, and unchanged on the map screen."
  },
  {
    "title": "Buildings and floors",
    "goal": "Entering a building shows its code, name and floor once. Stairs and lifts update the floor, while doorways, stair landings and quick re-entry stay quiet."
  },
  {
    "title": "Streets and neighbourhoods in the playable map",
    "goal": "Crossing into a neighbourhood shows the street and neighbourhood names from city data, with no repeats at boundaries and correct behaviour when data fails to load."
  },
  {
    "title": "Both cities, the city line and full coverage",
    "goal": "Road tiles and areas cover all of Waterloo and Kitchener, the city name appears once at each crossing, and an audit of both cities reports every name, gap and length."
  }
]
```

## Acceptance checks

These rules apply to every check:

- Run `node tools/things/area-and-street-caption/check.mjs N ../proof` for milestone N. Model it on `tools/things/hud-core-readouts/game.mjs`, which opens a private build on localhost with `?qa` in headless Chrome.
- Start each check in a fresh browser context with the default student, no scenario, English, text size 1 and no active input. Set the random seed as that script does.
- Set the date the way `game.mjs` does, before the page loads: `Date.now` returns 2026-12-19T17:00:00Z, the `/conditions` request is answered with that same clock value, and `waterloo.atmosphere.v1` in local storage holds Clear and minute 720, which is noon in Waterloo. `Date.now` alone does not set the game's clock. For another time or sky call `walk.waterloo.set({sky,minute})` after loading.
- `game.mjs` always asks for reduced motion. The new script takes the motion setting as an option and uses `no-preference` unless a check says otherwise, because fades cannot be seen with reduced motion.
- Travel with `walk.go(x, z, yaw, pitch)`, in metres east, metres south and radians. Await its result and `walk.streaming.drain()`, then wait for `walk.things.ready` and `document.fonts.ready`.
- `game.mjs` freezes the frame loop as soon as `walk` exists. Drive caption time only with `walk.areaCaption.clock(ms)`. Times in a check count from the `clock(0)` that makes the first evaluation after the setup. Call `reset()` just before that evaluation, unless the check continues from another. `reset()` clears the places, the pending commit, the visible text and the loaded road tiles.
- "Let the caption end" means `clock(4560)`.
- The normal view uses the player camera at 56° field of view. The wide view uses the wide camera in `game.mjs`, which has a 76° field of view. It is placed once from the starting camera and does not move with the player's aim afterwards.
- Pixel positions may differ by 1 px. Commit positions from `path()` may differ by 0.25 m, the step used to compute them.

1. **Milestone 1, normal view.** Use 1280 × 720 and go to (57.8, 58.1, 1.438, 0.084). Advance the clock by 160 ms. The caption reads exactly "Arts Quad", its left edge equals the radar's left edge, and its top is 8 px below the radar. The radar bottom is at 720 − 38 − 64 = 618 px, so the caption top is at 626 px. The old heading has opacity 0 and its `innerText` is still not empty.

2. **Milestone 1, timing.** Continue from a fresh check 1. Sample at 0, 80, 160, 4,159, 4,360 and 4,560 ms. Opacity is 0, 0.5, 1, 1, 0.5 and 0, each within 0.02. The middle of the fade out is 160 + 4,000 + 200 = 4,360 ms. Repeat in a new context with reduced motion set to `reduce`. The caption is fully visible from 0 to 3,999 ms and gone at 4,000 ms.

3. **Milestone 1, edge case.** Call `path([[57.8,58.1],[130,58.1],[57.8,58.1]],0.25)`. The Arts Quad radius ends at 57.8 + 21 = 78.8 m east. The line also crosses Graduate House Green between 64.55 and 76.05 m east, but the Arts Quad radius is tested first and hides it. There are exactly three commits: "Arts Quad" at 57.8, "University of Waterloo" at 78.8 + 25 = 103.8, and "Arts Quad" at 78.75 − 8 = 70.75, where 78.75 is the first 0.25 m step back inside the radius. Then call `path()` over six round trips between 57.8 and 90 at 58.1 south. The farthest point is 11.2 m past the edge, so there is only the first commit.

4. **Milestone 1, wide view and layouts.** Go to the pose in check 1 and take the wide view at 1280 × 720, 960 × 540, 320 × 480 touch and 480 × 320 touch, at text sizes 1 and 2. Commit "Laurel Creek" with a pose at (−217, −25.8). Then pass the 73-character SJ1 line from Art direction to `text(value)`, a control milestone 1 adds that lays out a given line in the live caption, because building captions arrive in milestone 2. The caption never overlaps the radar, stick, jump button, action buttons, map credit or status strip, and stays inside the safe rectangle. At text size 1 its top is 626, 452, 120 and 100 px. If the measurement in Making room on touch chose the 64 px radar, the third value is 172 px.

5. **Milestone 1, replacement and suppression.** With the clock at 0, use `pose(57.8, 58.1)` to commit "Arts Quad". At 300 ms force "Laurel Creek" with a pose at (−217, −25.8), and at 600 ms force "University Shops Plaza" with a pose at (268.4, −239.2). Each jump is far over 25 m, so each commits as a teleport. Laurel Creek never appears. The plaza name appears at 1,200 ms and ends its hold at 1,200 + 4,000 = 5,200 ms. In a second run commit "Arts Quad" at 0 and open the map at 1,000 ms by clicking `#map`, and close it at 9,000 ms by clicking `#resume`, with no new commit. The caption hides while the map is open, the large heading is painted there, and the caption then returns for the remaining 160 + 4,000 − 1,000 = 3,160 ms of hold.

6. **Milestone 1, stop, restart and failure.** At the pose in check 1 call `walk.things.stop()`. This stops every feature, so check only this item's part: the large heading is painted again and the caption element is gone. Await `walk.things.restart()` and `walk.things.ready`, then `clock(0)`. One caption appears, one element with the area slot exists, and the heading is unpainted. In a second context, let the script remove `city.placeSource` before a restart. `walk.things.ready` still becomes true, the map opens, the large heading is painted, no caption shows and the only new console line from this item is one warning.

7. **Milestone 1, performance.** At the pose in check 1, call `walk.render()` and read calls and triangles from `walk.info()` with the caption enabled and then disabled. The two readings are identical. Time 10,000 calls of the resolver in batches of 100 along the path in check 3. The total is at most 1,000 ms, which is 0.1 ms each, and no batch exceeds 30 ms.

8. **Milestone 2, normal view.** Go to (−154.537, −192.257, 0, 0.1), the raised landing outside an MC door. Its ground is at 3.973 m, level with floor 2, so floor 1 is loaded by name. Let the campus caption end. Load MC floor 1 with `walk.rooms.load(layout, 1)`, where `layout` is the entry of `walk.plan.layouts` whose `b.ref` is `MC`. Await the room's `ready`, call `walk.rooms.enter(room)`, and move the player with `walk.p.teleport(x, room.y, z, yaw)` to the `x` and `z` of `room.elevators[0]`. Do not call `walk.update` or `walk.step` between these calls. Call `clock(0)` and count from there. At 399 ms there is no building caption. At 400 ms it starts, and at 560 ms it reads "MC · Mathematics & Computer · Floor 1" at full opacity.

9. **Milestone 2, floors.** Continue from check 8 after the caption ends. Call `walk.rooms.choose(3, walk.p, walk.chase)`. The caption reads "MC · Mathematics & Computer · Floor 3" at the next `clock(0)`, without the 0.5 s wait. `choose()` works only within 1.82 m of a lift with a clear path, and it puts the player 1.59 m in front of the same lift on the new floor. All four MC lifts stop at floors 1 to 6. If a call leaves `walk.rooms.active.level` unchanged, the check fails. Call `choose(2, …)` and then `choose(1, …)`, letting each caption end. Each shows its own floor once.

10. **Milestone 2, stair edge case.** On MC floor 1 with no caption showing, call `floor(2.028, 1)` for 2 s, then `floor(2.028, 2)` for 2 s, and alternate six times. There are no commits, because 2.028 is about 1.95 m from both floors, more than the 0.6 m limit. Call `floor(3.973, 2)`. At 499 ms there is no commit, and at 500 ms "Floor 2" commits once.

11. **Milestone 2, quick re-entry.** From MC floor 1 after its caption has ended, note the player's position E, call `walk.rooms.enter()` with no room to leave, advance 1 s, and enter floor 1 again at E. No building caption appears. Leave again, `pose()` 24 m due west of E, `clock(100)`, `unpose()` and re-enter. Still nothing appears after 1 s. Repeat at 26 m, and the caption appears once. Both points are still inside Ring Road, so no outdoor caption appears either. Use only `clock()` here. The player really stands inside MC, so `walk.step()` would run the room scan and enter the building again.

12. **Milestone 2, wide view and lower level.** Take the wide view inside MC floor 1 and again inside DC, entered the same way with `walk.rooms.load(layout, 0)` for the layout whose `b.ref` is `DC`, with `walk.waterloo.set({sky:'Rain',minute:1140})`, which is 19:00. The DC caption ends in "Lower level" and the text contrast against the glass over the captured background is at least 4.5 to 1. Then compose the caption in Node for all 211 visitable layouts at each level of `storeys(l)`. Take names from the packed registry placement rows by their `campus` footprint, because the running game holds only the rows near the player. Expect 62 buildings whose lines begin with a code, 26 other buildings without one and 123 shops, which add to 211. No shop and no one-level building shows a floor, every other building shows one at every level including its entrance level, and no caption is empty.

13. **Milestone 3, normal view.** Go to (−265.08, 937.10, −2.442, 0.1), which is on McDougall Road facing south-east. Wait for the first caption, "McDougall Rd · Beechwood Park", to end. Hold W and repeat `walk.step(1/60)` followed by `clock(1000/60)`, because the frozen game advances neither the player nor the caption by itself. Turn to yaw −2.461 at the bend at (−249.6, 955.49) and go on until the first new commit. If a car or person blocks the road for 10 s of game time, start again with traffic and walkers cleared from the road by the script, and report it. It reads "McDougall Rd · Erb West". The player is between 25.0 and 25.5 m from the anchor that `read()` reported while pending.

14. **Milestone 3, exact crossing and hover.** Call `path([[-297.28,898.86],[-249.6,955.49],[116.82,1407.47]],0.25)`. After the first commit, Erb West commits near (−228.35, 981.71), which is 82.8 + 25 = 107.8 m along the path. The last point is outside the present playable circle, which `path()` allows because it moves nobody. No named outdoor place lies on this path. Start another path 70 m beyond the bend and run it back to the first point. Beechwood Park commits near (−270.85, 930.25). Then start in Beechwood Park and walk six round trips between (−262.48, 940.19) and (−237.01, 971.03), which is 20 m each way from the bend. The candidate changes to Erb West 82.8 m along the path, and the far end is at 94.0 m, only 11.2 m further. There are no commits after the first.

15. **Milestone 3, arterial road.** Call `path([[113,-749],[453,-915]],0.25)` along Columbia Street West. The path is 378 m long. After the first commit there is exactly one more, near (191.63, −787.39), at 62.5 + 25 = 87.5 m. It reads "Columbia St W · Northdale".

16. **Milestone 3, wide view and side streets.** Go to (625.76, −359.37, 0, 0.1) on Lester Street and take the wide view. The nearest other road, University Avenue West, is 40.6 m beyond its own edge, so the street part is "Lester St". The live caption adds a neighbourhood and matches `read()`. Then `pose(651.48, −314.35)`, where the two roads meet. University Avenue West reaches 2.0 m past the point and Lester Street 1.9 m, so after a `reset()` the street part is "University Ave W". For each of the 105 distinct road names in `walk.plan.data.streets`, print the abbreviated form. No result contains "Bouldevard" or an unabbreviated final Street, Avenue, Road, Drive, Boulevard, Crescent, Court or Place, and the longest fits two lines at 320 px width.

17. **Milestone 3, failed data.** Call `fail('areas')`, then `walk.things.restart()` after `walk.things.stop()`, which restarts every feature. At the pose in check 13 the caption reads "McDougall Rd" with no neighbourhood name, no error reaches the page, and `walk.step(1/60)` with W held still moves the player. With `pose(57.8, 58.1)` "Arts Quad" still appears. Advance the clock by 5 s, so that the retry succeeds, and wait until `read()` reports the areas as loaded. `pose(−265.08, 937.10)` then commits as a teleport and reads "McDougall Rd · Beechwood Park". For a late result, call `hold('areas')`, stop, restart, stop and restart again. The two restarts make loads 1 and 2. Call `release('areas', 1)`. The old result does not change `read()`, which still reports the areas as not loaded. Call `release('areas')`, and `read()` reports them as loaded.

18. **Milestone 4, city line.** Call `path([[2100.20,1265.64],[2198.03,1308.29],[2324.32,1365.57]],0.25)`. The first commit is in Mary Allen with no city name. The city changes at about (2198.26, 1308.39), and the next commit is near (2221.25, 1318.82) with "King St W · Cherry Park · Kitchener". Run the same path backwards. The crossing commits near (2174.88, 1298.20) with "King St S · Mary Allen · Waterloo". Walk six round trips within 20 m of the line. No commit follows the first.

19. **Milestone 4, normal view.** Stand at the pose in check 1 and call `pose(5108.1, 3555.0)`. This jump crosses the line, so the live caption reads "Courtland Ave E · Mill-Courtland · Kitchener". Call `reset()` and repeat the pose. The first commit after a reset has no city, so it reads "Courtland Ave E · Mill-Courtland". Capture both from the player camera at 1280 × 720 and 320 × 480.

20. **Milestone 4, wide view of coverage.** Run the audit on a 100 m grid across both cities and draw it as one image, coloured by name. With the source data dated as in References there are 117 named pairs and 604 Waterloo cells without a name. If the city has edited a layer since then, the script prints the old and new edit dates and row counts and the new totals replace these. No Downtown Neighbourhood Alliance, "Association" or bracketed number appears in any name.

21. **Milestone 4, budgets and missing tiles.** The area file is at most 400 kB raw and 160 kB gzipped, all 66 road tiles are at most 150 kB each, and no contact column appears in any output file. Move forced poses in a straight line across six tiles. At most four are held at any time. Repeat check 7 on the King Street path within the same limits. Then call `reset()`, which drops the loaded tiles, call `fail()` with the name of the tile at (5108.1, 3555.0) and pose there. The caption reads "Mill-Courtland" alone.

## Out of scope

- The radar's drawing, zoom and icons belong to `minimap-radar`. This item only moves the radar's box.
- The full map screen and its labels belong to `maps-app-backend` and the map items that use it.
- Roads, addresses, neighbourhoods and the city line as shared data belong to `city-map-data`. The files built here are a fallback.
- Vehicle names, route displays, wanted levels, notifications and mission text belong to their own HUD items.
- The touch control arrangement belongs to `touch-hud-layout`.
- Room number plates belong to `room-plates`, and street sign blades and building signs belong to their own world items.
- Growing the playable map to the city line belongs to `world-streaming` and the district items.
- Spoken place names and a caption history are not included.
