# Canada geese and the nesting season

## Summary

Canada geese live across the map all year: flocks graze mown lawns, walk in file across paths and roads, roost on lakes, creeks and ponds, leave lasting droppings, and fly between water and lawns in V formations at dawn and dusk. From 1 March pairs claim territories and nest on lawns, courtyards, planters and low roofs. A guarding gander hisses, charges, flies at and wing-buffets anyone who comes close, calms when they face it and back away, and attacks when they turn away or run. Goslings hatch from early April to mid-May and follow their parents in lines to water. The showcase nest is in the East Campus 5 entrance court, residents route around known nests, and a flock is always easy to find at Laurel Creek.

## References

- [UW Daily Bulletin](https://uwaterloo.ca/daily-bulletin/2025-04-21), 21 April 2025: a goose guarding a nest "in the courtyard of East Campus 5"; Plant Operations: "From early March up until early May geese are observed to mate and nest"; advice: keep "direct eye contact" and "calmly and slowly back away".
- [City of Waterloo, geese relocation pilot](https://www.waterloo.ca/news/posts/pilot-project-relocates-waterloo-park-geese-to-migratory-bird-sanctuary/), 10 June 2025: Waterloo Park is "seasonally home to approximately 350 Canada geese"; many cannot fly in June; geese prefer mowed grass.
- [Wikipedia, Canada goose](https://en.wikipedia.org/wiki/Canada_goose), revision of 8 December 2026: length 75 to 110 cm, wingspan 127 to 185 cm, male 2.6 to 6.5 kg, bill 4.1 to 6.8 cm, tarsus 6.9 to 10.6 cm; clutch 2 to 9, average 5; incubation 24 to 32 days; flightless 20 to 40 days in the moult; goslings led in a line between the parents; hiss, then bites and wing slaps; fledging at 6 to 9 weeks.
- [Animal Diversity Web, Branta canadensis](https://animaldiversity.org/accounts/Branta_canadensis/), Dewey and Lutz 2002, read 19 December 2026: eggs 1.5 days apart, incubation from the last egg for 28 to 30 days, goslings yellow with grey-green backs.
- [Wikipedia, V formation](https://en.wikipedia.org/wiki/V_formation), revision of 7 September 2026: geese rotate the lead.
- [Video, "Man vs. Canada Goose (ORIGINAL)"](https://www.youtube.com/watch?v=AMdhAFPWzFw), uploaded 26 March 2012, 23.976 fps, counted frame by frame. The rush starts at 1:03.50 (frame 1,522) about 3 m away and stops with neck stretched at frame 1,539, so 4.2 m/s; wings fully open at frame 1,541; first contact at frame 1,542; buffeting to frame 1,558 (0.67 s) at one wingbeat per 4 to 5 frames (5 Hz); backed off about 2 m by frame 1,573 (0.62 s); wings folded at frame 1,598 (1.04 s later).
- [Video, goose family at the University of Waterloo](https://www.youtube.com/watch?v=uEzY1oQ6t5Y), uploaded 12 June 2019, 30 fps, sampled at 1 fps: a family crosses Ring Road in file, entering the far lane at 0:35 and clearing the near lane at 0:55, about 8 m in 20 s.
- [Video, "Goose Attack - University of Waterloo"](https://www.youtube.com/watch?v=JRtH8zWCOOM), uploaded 11 April 2012, 29.97 fps: at 1:20.5 a goose flaps up at an upper-storey window from the gravel roof below, a low-roof nest site.
- CC0 Freesound recordings: [TRP honks, Stratford, Ontario](https://freesound.org/people/TRP/sounds/574260/) (4 June 2021), [TRP honks, park](https://freesound.org/people/TRP/sounds/575369/) (10 June 2021), [Kinoton honks](https://freesound.org/people/Kinoton/sounds/423346/) (26 March 2018), [el_boss hiss](https://freesound.org/people/el_boss/sounds/740195/) (9 June 2024), [ChunaawChika09 short hiss](https://freesound.org/people/ChunaawChika09/sounds/581157/) (24 July 2021), [breiti close hissing](https://freesound.org/people/breiti/sounds/411760/) (24 November 2017). Credit them in REFERENCES.md.
- `public/assets/campus.json`, 13 December 2026: the EC5 footprint, the 3.45 m footway from the EC5 door at (115.1, −619.9) to (125.6, −651.5), lawns (172 ha) and water (21 ha). Positions are metres east (x) and south (z); negative z is north.
- My renders of the build with `tools/world/views.mjs` on 19 December 2026 confirmed every check location. No reference game models goose defence; timings come from footage or are chosen.

## Player experience

On an April morning the player walks from the EC5 parking aisle to the entrance. About 20 m out a big goose raises its black head on the lawn right of the path; its mate lies low in a grass bowl by the wall. At 9 m it drops its head to knee height, stretches its neck and hisses. If the player keeps the camera on it and walks to the door, it hisses and turns with them but stays put. If the player looks away, it rushes, stops a metre off, beats its wings against their legs, steps back and stands tall. If the player sprints off, it lifts off, flies after them a metre above the grass and strikes their back.

From March to November geese are easy to find: a flock grazing by Laurel Creek with one head always up, a line crossing a footpath, droppings on path edges, honking Vs at dawn and dusk, and in May families in file with yellow goslings. Residents step wide around nests.

A good goose warns readably and lets the player decide. A bad one attacks at random, slides, flaps in unison, hovers, pops in or flies a rigid V.

## Behaviour and numbers

### Body

Adult male: bill to tail 1.00 m, alert head height 0.80 m, wingspan 1.65 m, 5.0 kg, bill 5.5 cm, tarsus 9.0 cm; female 0.92 times each length, 4.3 kg (chosen mid-range); each adult scaled by 0.94 to 1.06 (chosen). Goslings are 0.18 m at hatch, growing linearly to 0.85 m at day 56 (chosen fledging age within 6 to 9 weeks) and adult size at day 90; yellow to day 14, grey-brown to day 35, then pale adult pattern.

### Ground and water

- Adults walk at 0.6 m/s, 0.18 m strides at 1.7 steps per second (chosen). Broods walk at 0.4 m/s (measured) and stop 5 to 20 s every 30 to 90 s (chosen).
- Grazing (chosen): 1.6 pecks per second, a 0.15 m step every 2 to 4 s, head up 1.5 s every 8 to 15 s, one head always up in flocks of 6 or more, neighbours 1.5 to 4.0 m apart within 25 m of the flock centre.
- Travelling geese walk in file 1.0 m apart (chosen). Broods: one parent leads, goslings 0.35 m apart (0.6 m once over 0.5 m long), the other parent 1.0 m behind.
- Lawn weights (chosen): mown 6 times naturalised, per the city; within 150 m of water 3 times farther lawn; none under more than 5 cm of snow.
- Swim 0.5 m/s, flee 1.2 m/s, 0.09 m deep, drifting with the flow (chosen).
- Roost, heads tucked, from 30 minutes after sunset to 30 minutes before sunrise on open water within 400 m, else on safe ice or lawn near water; nesting ganders stay within 3 m of the nest.
- Droppings: one per goose on land every 15 simulated minutes (chosen), an olive cylinder 7 × 1.3 cm with a white tip, 0.4 m behind it. On paving they clear after 3 days or 2 hours of rain; on lawn they fade over 5 days or go when mown. At most 4,000 on the map, oldest removed first; stepping on one flattens it with a squish 20 dB below a footstep.
- Sounds: a honk per grazer every 20 to 60 s, per flier every 3 s on commutes and 8 s on migration, a double honk on alarm and take-off, a steady hiss while threatening and a whoosh per buffet wingbeat; honks carry 300 m, hisses 15 m (chosen).

### Flight

- Take-off: 4 to 6 strides over 1.0 s, or 1.5 s pattering on water, then a 12° climb. Landing: an 8° to 10° glide from 60 m, feet forward, a 2 m run or 3 m ski.
- Commute flights between roost and lawns, from sunrise to 90 minutes after and from 60 minutes before sunset to 15 minutes after: flocks of 4 to 25, 25 to 80 m up, 17 m/s, 3.0 wingbeats per second (chosen).
- Flocks over 3 fly a V or J, each arm 25° to 40° off the line of flight (mean 32°), birds 2.4 m apart (chosen, a wingspan plus a gap); half have one arm 1.5 to 3 times longer; the leader drops back every 60 to 180 s; each bird wanders ±0.3 m over 4 to 8 s with its own wingbeat phase.
- Migrants, 1 March to 30 April heading 20° and 15 September to 30 November heading 200°: one skein per 20 daylight minutes, 15 to 60 birds, 150 to 500 m up, 20 m/s, never landing (chosen).

### Reactions when not nesting

- Walk away when a person closes faster than 0.3 m/s within 5 m or a dog comes within 15 m. Take off when a person runs at them within 10 m, anyone comes within 2 m, or a dog runs at them within 15 m; neighbours within 6 m follow 0.3 s later (chosen).
- On a road, geese walk off at 1.0 m/s when a car within 15 m moves faster than 10 km/h; broods keep crossing at 0.4 m/s.
- Moult: each adult is flightless for 30 days from a start between 15 and 25 June (chosen, per the city's June note), running at 3.0 m/s to water instead. Young fly from day 56.

### Nesting calendar

Dates come from the game clock's calendar date, so leap years change nothing.

- From 1 March pairs stay within 40 m of their site.
- Nest start: triangular distribution from 8 March to 1 April, peak 20 March (chosen to fit early March to early May).
- Clutch 2 to 8 eggs weighted 4, 10, 20, 28, 20, 12 and 6% (chosen, mean 5.1), one egg per 1.5 days, 28 days of incubation from the last egg.
- Hatch = start + 1.5 × (clutch − 1) + 28 days: earliest 7 April, latest 10 May, most likely 23 April. 88% of eggs hatch (chosen).
- 24 hours after hatching the family walks to the nearest water of at least 0.1 ha within 700 m of walkable route, else the largest mown lawn within 200 m.
- The brood phase lasts to day 56; 70% of goslings survive (chosen), lost only at night out of view. Broods over 21 days may merge into crèches of up to 40 goslings.
- A nest that loses every egg is abandoned.

### Defence

Radii by phase (chosen; the incubation charge radius fits the 3 m rush in the footage), as alert / threat / charge / pursuit limit: territory before incubation 14 / 6 / 3 / 15 m; incubation 20 / 9 / 4.5 / 30 m; brood under 21 days 15 / 7 / 3.5 / 20 m; brood 21 to 56 days 10 / 5 / 2.5 / 12 m. d is the intruder's distance to the nest, or to the nearest gosling. In the alert radius the goose stands tall and faces the intruder; in the threat radius it lowers its head, stretches its neck, half-opens its wings and hisses.

Each guarding goose keeps an aggression A from 0 to 1 per intruder. Inside the threat radius A changes per second by the sum of:

- +0.50 while d is within the charge radius.
- +0.25 × v, where v is the speed in m/s at which the intruder closes on the nest (0 when not closing, capped at 6).
- +0.60 while the intruder runs faster than 3.0 m/s.
- +0.60 while the intruder faces more than 100° away from the goose.
- −0.15 while the intruder faces within 35° of the goose (eye contact) and is not running.
- A further −0.35 while keeping eye contact and backing away at 0.3 to 2.5 m/s.

Outside the threat radius A falls 0.5 per second. A shout inside the threat radius adds 0.3. At A = 1 the goose charges; afterwards A is 0.4. The player's facing is the camera aim yaw unless fend-off reports a body facing; residents and dogs use head yaw.

Worked cases with the player's 1.93 m/s walk and 5.8 m/s run (`src/physics.ts`): walking at the nest while looking from 9 m to 6 m raises A to 0.51, and standing there looking returns it to 0 in 3.4 s. Standing at 4 m looking charges in 1.5 to 2.9 s. Turning away at 6 m charges in 0.8 s, running in 0.4 s. Passing at 7 m charges if the walker never looks and ends at 0 if they look throughout. The rise is at most 3.2 per second and the fall at most 0.5; backing away while looking never raises A and turning away never lowers it.

The gander displays and charges. The female hisses from the eggs and defends by the same rules only if the gander is hurt or over 30 m away.

Charge, from the frame A reaches 1 (footage timings unless chosen):

1. Wind-up 0.25 s (chosen): neck down, wings half-open, loud hiss.
2. Ground rush at 4.2 m/s. If the intruder is running when the wind-up ends, the goose instead runs 1.0 s to take off and flies 1.0 m above ground at 10 m/s (chosen, faster than the 5.8 m/s run so running does not escape inside the pursuit limit).
3. At 1.0 m: wings open in 0.08 s, first contact 0.13 s after stopping.
4. Buffet: 0.67 s of 5 Hz wingbeats, 3 buffet hits and one bite at 0.40 s (chosen), staying within 1.0 m of the target at up to 4.2 m/s. A flying chase ends instead with one strike to the back and a landing 2 m beyond.
5. Back off 2.0 m in 0.62 s flapping, stand with wings half-raised for 1.04 s, fold.
6. If the intruder is still within the charge radius, A rises again from 0.4; otherwise two honks and a walk back at 0.6 m/s.

A charge ends without contact when the intruder passes the pursuit limit or after 8 s. A target that moves over 1.4 m away in the 0.13 s before contact is missed, and the goose rushes again at most twice. Each step is final once started.

Hits sent to fend-off, as a share of maximum health and an impulse (chosen): buffet 3% and 6 N·s, bite 2% and 2 N·s, flying strike 4% and 25 N·s from behind, so a full ground sequence costs 11%. An object held in front within ±45° makes the goose circle at 1.2 m for up to 3 s and buffet from the side.

A kicked or punched goose is knocked back 0.5 to 1.5 m and counter-attacks at once (A = 1) with probability 0.7, else flees. After 3 hits within 30 s it flees 30 m toward water, stops defending for 120 s, limps at half speed and cannot fly; 6 hits kill it (chosen), leaving a ragdoll for 2 game days. A goose remembers a person who hit it or its mate for 7 days and uses 1.5 times its radii against them. Dogs are treated like people.

### Residents

A nest is known to residents from the first 06:00 after it appears. Routes avoid a disc of the threat radius plus 1 m (10 m in incubation) when the detour adds 60 m or less. Otherwise, as at the EC5 door, the resident passes cautiously at 1.0 m/s facing the goose, sidestepping or backing after passing until outside the threat radius. One resident in 20 is unaware (chosen), on a phone, ignoring the detour. A charged resident runs, swings a bag or kicks, by personality; the rules treat residents like the player.

## States and edge cases

Goose states: roost, graze, walk, file, swim, alert, flee, take-off, fly, land, nest-sit, guard, threat, wind-up, rush, pursue-fly, buffet, back-off, return, hurt, limp, dead, blended over 0.2 s. Nest states: none, claimed, laying, incubating, hatched, abandoned, done. A nest's state on any date is a pure function of year, site and world seed, plus abandonment if the nest is destroyed or both parents die.

Time skips: a clock jump over 2 minutes, a date change or fast travel recomputes nests and broods from the calendar and respawns flocks, at equal cost for a minute or a month; effects over the span, such as droppings fading or rain clearing them, apply at once with the sky at the end. Short timers count simulated seconds, so they run while the clock is held.

Season and weather: December to February flocks keep to open water, stand only on ice the water system reports safe and graze cleared lawn edges; below −15 °C they rest from 11:00 to 14:00. Thunder delays take-offs 10 minutes, fog keeps flights under 40 m, and at night perception shortens a guard's sight.

Persistence through save-state under `canada-geese`: nest records (site, start, clutch, eggs, hatched, state, destroyed), brood sizes and positions, hurt and dead geese, grudges with expiry, and droppings (position to 1 cm, surface, date, flattened; 12 bytes each, 48 kB at the cap). Flocks are not saved. After reload a charging goose is back at its post with A at 0.4 if the player is inside the threat radius. Broken saved data is dropped with one console warning and nests are recomputed from seeds.

Loading and failure: no goose spawns before its assets load; a failed load retries once after 10 s, then the item disables itself with one console error while the game carries on; a load finishing after travel spawns only for the current place. Geese never appear in view nearer than 40 m; they spawn out of view or beyond 40 m with a 0.5 s fade. Brood route searches carry their request date, and a result for an older date or a vanished brood is discarded.

Interruptions: a goose blocked for 3 s picks a new goal; one inside geometry moves to walkable ground within 5 m or is removed. A car hurts a goose below 15 km/h and kills it above. Geese within 30 m of a player indoors keep simulating, so the goose by the door is still angry.

## Interfaces

Provided from `src/things/canada-geese/`, registered through the feature-modules hooks (setup, per-frame update, save data, teardown):

- The `canada-goose` species for the animal behaviour framework: sizes, clips, senses (sight 60 m over 300°, hearing 40 m, chosen), the settings above and the aggression rule as its defence function.
- Events carrying `{gooseId, siteId, targetId, x, z, time}`, fired on the decision frame: `goose:alert`, `goose:threat`, `goose:charge`, `goose:strike` (with `kind` buffet, bite or flying, `dir`, `impulse` in N·s and `health` share), `goose:miss`, `goose:calm`, `goose:flee`, `goose:hurt`, `goose:killed`, `goose:takeoff`, `goose:land`, `goose:crossing` (with the road segment), `goose:nest`, `goose:hatch` and `geese:populated`.
- Queries: `geese.hazards()` returns `{x, z, radius, siteId, phase}` for known nests and young broods, for navigation; `geese.nests()` returns nest states and positions, for the quest item; `geese.near(x, z, r)`; `geese.distract(x, z, kind, seconds)` holds a guard's attention without changing A.
- QA on localhost with `?qa`, as `walk.geese`: `setDate('YYYY-MM-DD')`, `seed(n)`, `sunrise()` (minutes, for the item's date, via `waterlooSun` in `src/weather.ts`), `spawn({x, z, clip, sex, age})`, `populate(siteId, count)`, `force(siteId, {state, clutch, hatched})`, `force('migration')`, `resident({from, to, aware})`, `enabled(bool)`, `events`, `run({seconds, until, input, aimAt})`, stepping at 1/60 s with the input held and the camera on `aimAt` until the named event, and `shot({from, height, at, atHeight, fov})`, a PNG from a recording camera that leaves the chase camera alone.

Used. No dependency spec exists yet, so these names are assumed from the wishlist; where a built dependency differs, use its names and keep this behaviour.

- Animal behaviour framework: assumed `defineSpecies(def)`. Without a defence hook, the item runs the aggression rule in its own update.
- Wildlife population and habitat: assumed `population.sites('canada-goose', date, minute)`; until it has goose counts, use the coverage rules.
- Water bodies system: assumed `water.sample(x, z)` with depth, surface, flow and frozen. Fallback: `campus.json` water polygons at terrain height without flow, and `phys.wet(x, z)` in `src/physics.ts`.
- Small lakes and ponds, stormwater ponds, campus and park turf, residential lawns: water and lawn polygons with type and mow events. Fallback: `campus.json` water of at least 0.1 ha and grass, all mown.
- Fend-off animals: player stance (backing, facing, shouting, kicking, shielding) and handling of `goose:strike`. Test fallback: stance from `walk.controls.input` and camera yaw.
- Game clock: the date. `src/weather.ts` can hold the minute and sky but not the date, so `walk.geese.setDate` overrides it for this item until the clock can.
- Navigation: resident routes with hazard discs as obstacles. Fallback: residents in `src/crowd.ts` insert two waypoints tangent to the disc.

## Coverage

Geese use every water body of at least 0.1 ha and mown lawn of at least 0.5 ha in Waterloo and Kitchener from the dependencies' data, so coverage grows with the map. Peak non-breeders and pairs: Waterloo Park and Silver Lake 350 (city, 2025) and 20 pairs; UW main campus with Laurel Creek 120 and 30 pairs including EC5; Columbia Lake 150 and 15; Victoria Park lake in Kitchener 200 and 10; any other water body of A ha clamp(round(15 × A^0.7), 4, 150) geese and clamp(floor(A / 0.5) + 1, 1, 15) pairs. All but the city count are chosen; the formula gives 4 geese and 1 pair at 0.1 ha, 15 and 3 at 1 ha, 87 and 15 at 12.4 ha. Month factors for non-breeders (chosen): January and February 0.35, March 0.8, April to August 1.0, September and October 1.2, November 0.8, December 0.4. Pairs are present 1 March to 31 August. 25% of non-breeders are on water at noon and 90% at night, and lots within 60 m of a goose pond get a 07:00 to 10:00 visit by 3 to 12 geese on 5% of days (chosen).

Nest sites, at least 30 m apart (chosen):

- `ec5-court`, active yearly: nest at (122.5, −621.5) on the entrance court's east lawn, 2.6 m from the wall and 7.6 m from the door; gander post (121.1, −622.0). The path passes 6.5 m away at (116.3, −623.6), between the threat and charge radii, so a careful walker gets a hiss and no charge.
- At grade: flat lawn, planter or courtyard cells within 15 m of a building wall or 30 m of water, at least 4 m from a road.
- Ledges: flat and podium roofs up to 8 m high and planter walls at least 0.5 m wide; at least 8 of the 30 campus pairs.
- Shores and islands: 2 to 30 m from water.
- Elsewhere: 1 in 10 institutional or commercial buildings with a flat roof up to 8 m high within 300 m of water.

Up to 80 geese within 150 m are fully simulated, those to 600 m run at 2 Hz unanimated, and flying flocks draw to 1,500 m. From 08:00 to 18:00, March to November, a flock of at least 8 is within 60 m of the Laurel Creek travel point (−217, −25.8). Variants: male and female, 4 equally common chinstrap shapes, a plain leg band on 3% of adults (chosen), moult gaps and 3 gosling ages.

## Art direction

Silhouette: a level brown body, a straight black neck about 40% of standing height, a flat black head with a white chinstrap, a wedge bill, a black tail over white undertail; in flight a stretched neck, broad wings and a white rump band. Goslings are round and fuzzy.

Colours (sRGB, chosen from photos and footage): head and neck #1b1a19, chinstrap #f2efe8, back and wings #6b5a48 with feather edges #a8977f, breast #c9bba6, belly #f4f2ec, tail, bill and legs #161514, eye #2a1d14, gosling down #e8d56a with back #8c8a5a, eggs #efe8d6, nest down #b9b4aa, droppings #4f5a2a tipped #e8e6dc.

Materials: the material library has no feathers, so the adult gets a 1024² atlas (colour, normal, roughness) baked from a procedural feather pattern with visible rows on back and wings; roughness 0.75 feathers, 0.45 bill and legs, 0.1 eyes. Goslings get a 512² atlas; nest and droppings share one, using the library's dry vegetation for nest grass. No text.

Budgets: adult 3,200 triangles under 20 m, 1,000 to 60 m, 250 beyond; gosling 900 under 12 m, 300 to 40 m, 80 beyond; nest 600 plus 120 per egg, 150 beyond 30 m, hidden beyond 120 m; dropping 24, instanced, hidden beyond 40 m. LODs cross-fade with dither over 0.3 s. Up to 12 geese under 20 m are skinned, one draw each; farther geese use vertex-animation textures baked from the same clips, one instanced draw per LOD. The whole item stays within 20 draw calls and 120,000 triangles in view.

Rig: the bird rig from animal rigs and locomotion, or if it cannot bend a long neck, the item's own with 3 spine, 7 neck, head, bill, 3 per wing, 3 per leg, toes and tail. Clips are listed in the milestones; feet slide at most 2 cm. Blender scripts `goose.py`, `gosling.py` and `nest.py` go in `tools/things/canada-geese/` in the style of `tools/dog.py`, exports in `public/assets/things/canada-geese/`. Render beside the approved dog asset `public/assets/dog.glb` and the student character; the goose's head reaches the student's mid-thigh.

## Milestones

```json
[
{"title": "Adult goose model, LODs and ground clips", "goal": "goose.glb with three LODs, its atlas and stand, walk and graze clips, spawnable by QA."},
{"title": "Threat clips", "goal": "Alert, hiss, rush and buffet clips with the 5 Hz buffet, shown on spawned geese."},
{"title": "Flight and water clips", "goal": "Take-off, flap, glide-land, swim and sit-nest clips; a goose flies and lands on Laurel Creek."},
{"title": "Gosling, nest, eggs and droppings assets", "goal": "gosling.glb with three ages and walk, peck and swim clips, nest.glb with 0 to 8 eggs, and the instanced dropping."},
{"title": "Ground flocks at Laurel Creek and Silver Lake", "goal": "Flocks graze with a sentinel, walk in file, swim, roost, flee people and dogs, leave persistent droppings and call."},
{"title": "Commute flights, V formations and migration", "goal": "Dawn and dusk commute flights in V and J formations, and seasonal migrating skeins overhead."},
{"title": "Nesting calendar and the EC5 nest", "goal": "The seeded calendar drives every nest stage and brood walk, the EC5 nest runs yearly, and nests save and reload."},
{"title": "Nest defence and the calming rule", "goal": "The aggression rule, charge, flying pursuit, buffet and back-off with fend-off strikes, kicks, shouts, shields and grudges."},
{"title": "Residents, dogs and traffic around geese", "goal": "Residents detour or pass cautiously, one in 20 is unaware, dogs trigger defence, and families cross roads."},
{"title": "Coverage across the map, seasons and budget", "goal": "Every coverage site in Waterloo and Kitchener with month factors, winter, moult and the Laurel Creek guarantee, within budget."}
]
```

## Acceptance checks

Every check: `?qa` on localhost at 1440 × 900; await `body.ready`; `walk.freeze()`, `walk.geese.seed(7)`, then the given time, sky (`walk.waterloo.set`) and date (`walk.geese.setDate`); `await walk.go(x, z, yaw, pitch)`; await named assets or events before capturing. Yaw 0 looks north, π south. "Player view" is a chase-camera screenshot; "camera" is `walk.geese.shot`, heights above ground.

1. Milestone 1, player view. 2027-05-10, 13:00, Clear, at (−200, 255, 0, 0.15); a standing male spawned at (−200, 249) after `goose.glb` loads. Expected: head height 0.80 ± 0.02 m, the listed colours, feet within 2 cm of the grass.
2. Milestone 1, wide view. Walking and grazing geese at (−198, 247) and (−202, 247); camera from (−206, 251) at 1.2 m to (−200, 248) at 0.4 m, field of view 40. Expected: 1.7 steps per second, sliding under 2 cm, 1.6 pecks per second.
3. Milestone 1, edge case. `walk.info().triangles` with the goose 25 m ahead is at least 2,000 below that at 15 m, and shots from 18 and 22 m, then 58 and 62 m, look alike across each LOD switch.
4. Milestone 2, player view. Check 1 with the hiss clip. Expected: head 0.25 to 0.35 m up, neck stretched out, wings half-open, hiss audible at 10 m, silent at 20 m.
5. Milestone 2, wide view. Check 2 with rush and buffet clips. Expected: wings open within 0.08 s, 5 ± 0.5 wingbeats per second for 0.67 s, then the back-off.
6. Milestone 2, edge case. Start the buffet on 10 geese on one frame. Expected: no two wingbeat phases within 0.02 s.
7. Milestone 3, player view. Check 1, ordering take-off toward (−215, 200). Expected: 4 to 6 strides in 1.0 s, 3 wingbeats per second, a 12 ± 2° climb.
8. Milestone 3, wide view. Camera from (−230, 260) at 3 m to (−215, 200) at 5 m; a landing ordered on the creek there. Expected: an 8° to 10° glide, a 3 ± 0.5 m ski, then swimming 0.09 m deep.
9. Milestone 3, edge case. Order a landing where `phys.wet` is false. Expected: a 2 m run and the stand clip, never swim.
10. Milestone 4, player view. Check 1 setup with a 5-egg nest at (−200, 250) and 5 three-day goslings behind an adult. Expected: yellow goslings 0.18 to 0.22 m long, 0.35 m apart, and a 0.55 m bowl of down with 5 cream eggs.
11. Milestone 4, wide view. Camera from (−195, 250) at 1.5 m to (−200, 250) at 0.2 m; goslings aged 10, 25 and 45 days. Expected: yellow, grey-brown and near-adult, the oldest about 0.70 m long.
12. Milestone 4, edge case. Spawn 4,000 droppings within 40 m. Expected: `walk.info().calls` rises by exactly 1, and one more removes the oldest.
13. Milestone 5, player view. 2027-05-12, 10:00, Partly cloudy, at (−200, 255, 0, 0.15), after `geese:populated` for `uw-campus`. Expected: 8 or more geese within 60 m of (−217, −25.8), at least 5 grazing in view.
14. Milestone 5, wide view. Camera from (−180, 290) at 25 m to (−205, 230); `run({seconds: 120})`. Expected: neighbours 1.5 to 4.0 m apart, one head always up, travellers in file 1.0 ± 0.2 m apart.
15. Milestone 5, edge case. `run({seconds: 6, input: {forward: 1, run: true}, aimAt: [−200, 240]})`. Expected: `goose:takeoff` for the nearest goose within 10 m, then neighbours within 6 m 0.3 ± 0.05 s later. At 21:30, after `run({seconds: 60})`, every goose roosts on water. Save and reload: every dropping within 1 cm of its place. Set Rain and move the clock 120 minutes on: none left on paving.
16. Milestone 6, player view. 2027-05-12 at minute `walk.geese.sunrise() + 20`, Clear, at (−200, 255, 0, 0.6); `run({seconds: 600, until: 'goose:takeoff'})`. Expected: 4 to 25 geese in a V or J climbing to 25 to 80 m at 17 ± 1 m/s.
17. Milestone 6, wide view. 2027-03-20, 11:00, Clear; `force('migration')`, `run({seconds: 30})`, camera from (−200, 255) at 2 m to the skein centre, field of view 70. Expected: 15 to 60 birds heading 20 ± 15°, 150 to 500 m up, at 20 ± 1 m/s, leaving without landing.
18. Milestone 6, edge case. Sample an airborne commute flock every 5 s for 180 s. Expected: arm angles 25° to 40°, spacing 2.4 ± 0.4 m, at least one change of leader, no bird at a fixed offset over 8 s.
19. Milestone 7, player view. 2027-04-12, 10:00, Clear, at (119, −650, π, 0.1), after `goose:nest` for `ec5-court`. Expected: a goose sitting at (122.5, −621.5) ± 0.3 m right of the path, the gander at (121.1, −622.0) ± 1 m, the "East Campus 5" sign above the door.
20. Milestone 7, wide view. Camera from (100, −660) at 6 m to (122.5, −621.5) at 0.4 m, field of view 50, after `setDate` 2027-03-05, 03-25, 04-20, 05-03 and 06-10. Expected: each image matches the state `walk.geese.nests()` prints for that date.
21. Milestone 7, edge case. Force `ec5-court` hatched with 5 goslings on 2027-04-25 08:00, set 2027-04-26 08:00, `run({seconds: 300})`. Expected: the family walks in file at 0.4 m/s with stops toward the pond whose nearest shore is (−225, −966), 490 m away, and after save and reload is within 5 m of its saved position with 5 goslings.
22. Milestone 8, player view. 2027-04-12, 10:00, Clear, `ec5-court` forced incubating (this date, time, sky and state hold for checks 23 to 29); at (119, −650, π, 0.1), `run({seconds: 20, until: 'goose:threat', input: {forward: 1}, aimAt: [121.1, −622.0]})`. Expected: `goose:alert` within 20 m of the nest, `goose:threat` within 9 m, the gander hissing at the player.
23. Milestone 8, eye contact. Go to (116.3, −623.6, −1.89, 0.1), 6.5 m from the nest facing the gander; `run({seconds: 5, aimAt: [121.1, −622.0]})`, then `run({seconds: 4, input: {forward: −1}, aimAt: [121.1, −622.0]})`. Expected: `goose:threat`, no `goose:charge`, A at 0 throughout, `goose:calm` beyond 9 m.
24. Milestone 8, turning away. Check 23 setup, then yaw 0 and `run({seconds: 6, input: {forward: 1}})`. Expected: `goose:charge` 1.6 to 1.8 s after turning, a 0.25 s wind-up, a ground rush at 4.2 ± 0.3 m/s without take-off, contact within 3.0 s of the charge, and three buffets and one bite within 0.8 s of contact.
25. Milestone 8, wide view. Go to (118.7, −622.8, 0, 0.1), 4.0 m from the nest facing north, and at once `run({seconds: 8, input: {forward: 1, run: true}})`, with check 20's camera every 0.5 s. Expected: `goose:charge` within 0.8 s, a 1.0 s take-off, flight 1.0 ± 0.3 m up at 10 ± 0.5 m/s, one flying strike from behind 15 to 30 m from the nest, landing, two honks and a walk back.
26. Milestone 8, edge case. Go to (118.7, −622.8, −1.89, 0.1) facing the gander; `run({seconds: 5, until: 'goose:charge', aimAt: [121.1, −622.0]})`. Expected: the charge 2.9 ± 0.1 s after arriving. Kick it 3 times within 30 s through fend-off: three `goose:hurt`, flight toward water after the third, no `goose:threat` for 120 s, then 1.5 times the radii against this player for 7 days.
27. Milestone 9, player view. At (110, −645, π, 0.2), `resident({from: [110, −626], to: [134, −628], aware: true})`. Expected: the route keeps 10 m from the nest though the straight line passes at 5.5 m, and no `goose:threat` names the resident.
28. Milestone 9, wide view. Camera from (100, −660) at 6 m to (118, −625) at 1 m; an aware resident walks from the door (115.1, −619.9) to (125.6, −651.5); `run({seconds: 40})`. Expected: a pass at 1.0 ± 0.1 m/s facing the gander, a `goose:threat` and no `goose:charge`.
29. Milestone 9, edge case. The same walk with `aware: false`. Expected: `goose:charge` on the resident before they are 10 m from the nest. Then repeat check 21 with `until: 'goose:crossing'`: the brood crosses the parking aisle 30 m north of the nest in file at 0.4 m/s.
30. Milestone 10, player view. 2027-07-02, 12:00, Clear, at the Silver Lake travel point (1087.094, 376.925, −2.774, 0.07); await `geese:populated` for `waterloo-park`. Expected: at least 40 moulting geese in view; walking at the nearest (`run({seconds: 10, until: 'goose:flee', input: {forward: 1}, aimAt: its position})`) sends them running to water with no `goose:takeoff`.
31. Milestone 10, wide view. 2027-01-15, 12:00, Snow, at (−962, −318, 1.34, 0.1); camera from there at 40 m to (−1100, −360). Expected: geese only on open water or safe ice, none on snowy lawn, at most 53 at Columbia Lake.
32. Milestone 10, edge case. Print `walk.geese.nests()` for every loaded site. Expected: counts match the coverage rules, nests at least 30 m apart, at least 8 campus ledge nests, every nest on walkable ground 4 m or more from a road, and for each month March to November at 08:00, 13:00 and 18:00 a flock within 60 m of the Laurel Creek travel point.
33. Milestone 10, performance. 2027-05-12, 12:00, Clear, at (−200, 255, 0, 0.15), unfrozen. Average `walk.info()` over 600 frames with `enabled(false)`, then with `populate('uw-campus', 80)` within 150 m. Expected: frame time up at most 1.5 ms, draw calls up at most 20, triangles up at most 120,000.

## Out of scope

- The quest to help residents past a nest: `quest-goose-standoff`, using `geese.nests()` and `geese.distract`.
- Backing away, shouting, kicking, shielding, hit reactions, injuries and witnesses: `fend-off-animals`, `player-hit-reactions` and `witness-reporting`.
- `ducks-and-waterfowl`, `collections-log`, `collect-hidden-geese`, `traffic-driver-ai` (drivers stopping), `resident-voice-barks`, `lake-and-pond-ice`, `animal-services` (removing bodies) and `wildlife-population-and-habitat` (the habitat model).
- Feeding, egg addling, nest removal and relocation are on no item yet.

Nothing is replaced: the game has no goose code. Keep the goose mentions in `src/field-guides.ts`, `src/west-crafts-print.ts` and `tools/world/routines/park.json`.
