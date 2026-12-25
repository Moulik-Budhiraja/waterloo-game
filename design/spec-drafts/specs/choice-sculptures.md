# Choice sculptures on Father David Bauer Drive

## Summary

Ruth Abernethy's Choice is four stainless steel head coverings, each 80 inches tall with a seat inside, along the north side of Father David Bauer Drive. The game already has four rough versions made in code. This item replaces them with four different sculptures of the right width and shape: a deep prayer cap, a cap with hanging side panels, a shallow round cap and a sunbonnet. Two of the real works were moved some years ago, so this item puts them where the city's 2026 aerial photograph shows them and clears their old places. Each one stands on a concrete pad, faces the road, can be looked through and can be sat in. The four are also published as records that a public art collection can use.

## References

I read these on 24 December 2026. Sizes marked "derived" were worked out from photographs and can be wrong by the stated amount. No web search was available, so a drawing or a dated close photograph may exist that I did not find.

- [Ruth Abernethy, Choice](https://www.ruthabernethy.com/choice.html), page last changed 13 October 2025. The artist gives 2007, stainless steel, 80 inches high, the City of Waterloo 150th Anniversary Sculpture Commission, "four bonnet and prayer cap designs, along Father David Bauer Drive" and "interior seat". Take the height, year, material and seat.
- [The artist's photo sheet](https://www.ruthabernethy.com/images/choice3.jpg), file dated 6 June 2019, pictures undated. It shows all four works from the front in spring, at their first sites. Take the shapes, the seats, the legs, the plaque and the wear. [A second picture](https://www.ruthabernethy.com/images/choices.jpg) shows the cap with side panels.
- [Region of Waterloo, Arts Publica: Uptown Waterloo trek](https://www.regionofwaterloo.ca/media/kwaebgm1/arts-publica-regbrochuptowntrek-1.pdf), undated walking tour, item 9. It says the designs are based on a sunbonnet and three variations of prayer caps. Its photograph shows the round cap from an angle, with the tube ring behind it.
- [City of Waterloo PublicArt layer](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/PublicArt/FeatureServer/0), last edited 26 October 2017. It has one row for each work, OBJECTID 7, 21, 6 and 9 for numbers 1 to 4, and speaks of the skirted bonnets of Waterloo's early years, conservative coverings and the neatly circular contemporary prayer cover. Its points for numbers 3 and 4 are out of date.
- [City aerial photographs](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer): layer 44 (spring 2026, 0.10 m pixels), layers 42 and 43 (spring and summer 2025), layer 8 (August 2023, 0.07 m pixels) and older layers back to 2006. These give the positions, facings, pad sizes and the history below.
- OpenStreetMap nodes [7818191391](https://www.openstreetmap.org/node/7818191391) (number 1, faces south-east), [7818191390](https://www.openstreetmap.org/node/7818191390) (number 2, south-south-east), [7818191386](https://www.openstreetmap.org/node/7818191386) (south-south-west) and [7818191389](https://www.openstreetmap.org/node/7818191389) (south-south-west). The last was edited on 8 November 2023 and the others on 18 March 2025. Their directions agree with the aerials.

The aerials show this history. There are no sculptures in 2006. In 2009 and 2012 there are four. From 2014 to 2018 numbers 3 and 4 are gone, during the light rail construction. From 2019 on two sculptures stand at new places, one 6 m west of the old number 4 and one 42 m east of it. The bare pad at the old number 3 is still visible in 2022 and is grass from 2023.

## Player experience

The player walks along the sidewalk on the north side of Father David Bauer Drive. On the slope beside the path stands something like a giant steel bonnet, a little taller than a person. From twenty metres it is a grey veil with a dark edge, and the grass shows faintly through it. From two metres the veil turns into sheet steel full of small round holes. The ribs, the bent tube and the rows of welds that look like stitches come out of it.

Each one is different. The first is a deep barrel that closes to a small cap behind. The second is broad and has two panels hanging beside the face like loose sides. Farther east, close to the trail into Waterloo Park, the third is a wide shallow dish, almost a circle. The fourth is a sunbonnet with a skirt below its hood.

The player steps to the open side and presses E. They sit where a face would be. The hood wraps round them, the road is framed by the rim, and the wall beside them has a small steel plaque. People walking behind the sculpture are visible through the holes. Pressing E again puts the player back where they stood. The two wide ones have room for a second person.

The good version has thin sheet, real width and a rim that throws a bent shadow with light in it. The bad version is what the game has now: four hoods of nearly the same narrow width, with a mesh that looks like woven fence wire, one of them facing away from the road, two in places the city has left, and a park bench standing where the sunbonnet should be. Avoid also a solid grey shell, holes that crawl or sparkle and a hood that turns solid at a distance.

The works make no sound, do not glow and do not move.

## Behaviour and numbers

### Positions and facing

Positions are metres east and south in the game. Facing is the compass bearing of the open side. The yaw is the value in the `choice` table, π minus the bearing in radians, for which `at(0, 1)` lies one metre in front of the sculpture.

| ID | Form | Centre of the pad | Facing | Yaw | Evidence |
| --- | --- | --- | ---: | ---: | --- |
| `choice-1` | Deep cap | (374.74, 667.92) | 133° | 0.820 | Aerials 2025 and 2026, ±0.3 m |
| `choice-2` | Panelled cap | (428.18, 619.30) | 160° | 0.349 | Aerials 2025 and 2026, ±0.3 m |
| `choice-3` | Round cap | (944.35, 521.78) | 195° | −0.262 | Aerials 2025 and 2026, ±0.3 m |
| `choice-4` | Sunbonnet | (991.93, 536.37) | 199° | −0.332 | Aerials 2025 and 2026, ±0.3 m |

The bearings were read from pad edges and shadows and may be wrong by 5°. The form at each place was found by comparing the outline and the shadow in the aerials with the four photographs. Label this `interpreted`.

The wishlist asks for the four surveyed positions. The city's points for numbers 1 and 2 are within 0.4 m of the table. Its points for numbers 3 and 4 are (822.5, 525.9) and (950.3, 521.8), where nothing has stood for years. The aerial positions win, because they are newer. Keep the city's points as `recordedAt`, so that nobody corrects the table back.

In the table a local point is written (u, v). The number u is metres to the right of a viewer who stands in front and looks at the sculpture. The number v is metres forward from the middle of the pad towards that viewer. This is the same as `at(u, v)`.

### Pads

| ID | Width × depth | Highest corner of the ground | Pad top | Tallest visible side |
| --- | --- | ---: | ---: | ---: |
| `choice-1` | 1.29 × 1.00 m | −2.416 m | −2.346 m | 0.206 m |
| `choice-2` | 1.60 × 0.92 m | −2.854 m | −2.784 m | 0.186 m |
| `choice-3` | 1.45 × 0.92 m | −4.227 m | −4.157 m | 0.085 m |
| `choice-4` | 1.33 × 1.12 m | −4.199 m | −4.129 m | 0.084 m |

The sizes are derived from the aerials and photographs, ±0.1 m. The pad top is the highest ground height under its four corners plus 0.07 m. The photographs show 0.07 to 0.10 m of concrete above the grass. The ground heights were computed from the present `ground.bin`. The tallest side is the pad top minus the lowest corner: for `choice-1` that is −2.346 − (−2.552) = 0.206 m, because this site lies on a slope. Continue the pad 0.30 m below the lowest corner, a chosen depth that leaves no gap. Give the edges a radius of 10 mm, chosen for a hand-finished pad.

The floor inside a pad's rectangle is the pad top. The player controller climbs at most 0.20 m in one step (`stepLimit` in `src/things/player-controller/support.ts`). The walls below keep a person's middle at least 0.31 m from the seat front, so only the round cap leaves a strip where the feet stand on concrete, from v 0.39 to 0.46. At the other three the player stops on the grass in front of the pad.

### Shapes

All heights in this part are above the pad top. The overall height is 2.03 m, which is the published 80 inches (80 × 0.0254 = 2.032). Every other number was derived by fitting a camera to each photograph with that height as the scale. The fits left an error of 1.3 to 1.6 pixels and the sizes are good to about ±0.1 m.

A hood is made of perforated sheet between three curves:

- The **rim** is the open front edge, a flat steel bead 14 mm wide. The fits gave 12 to 16 mm.
- The **seam** is where the front panel meets the back. A bent tube follows it inside.
- The **back** closes the hood behind the head.

| Measure | Deep cap | Panelled cap | Round cap | Sunbonnet |
| --- | ---: | ---: | ---: | ---: |
| Rim, half width | 0.795 | 1.10 | 1.10 | 0.65 |
| Rim, lowest point | 0.45 | 0.16 | 0.07 | 0.73 for the hood, 0.29 for the skirt |
| Rim, v at height 0.6 | 0.40 | 0.40 | 0.13 | 0.31 |
| Rim, v at height 1.2 | 0.57 | 0.40 | 0.18 | 0.59 |
| Rim, v at height 2.0 | 0.70 | 0.40 | 0.26 | 0.74 |
| Seam, half width | 0.74 | 0.90 | 0.82 | 0.62 |
| Seam, v | −0.15 | −0.10 | −0.05 low, 0.13 top | −0.10 top, −0.34 low |
| Seam, highest point | 2.03 | 1.85 | 1.95 | 2.00 |
| Rearmost v | −0.77 | −0.76 | −0.43 | −0.54 |
| Whole depth | 1.47 | 1.16 | 0.69 | 1.28 |

The seam's half width on the sunbonnet and its highest point there are chosen to lie 0.03 m inside the rim, because the photograph hides them. All other numbers are derived.

- **Deep cap.** A tall barrel, a little wider than half a circle, whose sides end at seat height. The rim leans forward at the top. Behind the seam the hood narrows in five flat facets to a small cap whose rearmost point lies between 1.0 and 1.3 m high. A bent tube runs under it as a keel, from the cap down to 0.17 m high at v −0.19 and up to the seat frame.
- **Panelled cap.** The widest one. The top is a broad low arch. The two front sides hang straight down as separate panels to 0.16 m, below the seat, with rounded lower corners of 0.12 m radius, a chosen value read by eye. The back is a smaller domed cap, rearmost at 1.0 to 1.25 m high.
- **Round cap.** A shallow dish. The rim is nearly a circle, 2.20 m wide and 1.96 m high, which leans forward by 0.13 m from bottom to top. The back is a nearly flat disc. Behind it is a visible tube ring 1.20 m wide and 1.13 m high, between 0.47 and 1.60 m above the pad.
- **Sunbonnet.** The narrowest one. The hood goes from the top round to 0.73 m high on both sides. Below it two separate skirt panels hang to 0.29 m, with rounded front corners of 0.15 m radius, chosen by eye. The back is closed by one flat perforated panel that leans back from v −0.34 at the bottom to −0.54 at the top.

In every hood five flat ribs, 25 mm wide and 4 mm thick, cross the front panel from the rim to the seam at equal angles. The photographs show five or six. The rib size is chosen from their look beside the 45 mm tube.

The sheet is 2.0 mm thick, a chosen gauge that is common for perforated stainless. Its cut edge shows only at the rim, under the bead, so the sheet itself is modelled as one surface.

### Holes

- Round holes 8.0 mm wide in staggered rows, 12.7 mm from centre to centre. The spacing measured on the photograph of the deep cap is 12 to 13 mm, and half an inch is the standard size in that range. The hole width is chosen, because the photograph is too coarse to measure it.
- The open share is 90.69 per cent × (8.0 ÷ 12.7)² = 36.0 per cent. One sheet therefore hides 64 per cent of what is behind it, and two sheets hide 1 − 0.36² = 87 per cent.
- Rows run round the hood from side to side. A seam between two panels interrupts the pattern, as in the real sheets.

### Seats, legs and plaque

The seat is made of flat steel boards on a frame, with a rounded front edge of 20 mm radius, a chosen value. Its top is 0.47 m above the pad in all four. The fits gave 0.43 to 0.52 m.

| Measure | Deep cap | Panelled cap | Round cap | Sunbonnet |
| --- | ---: | ---: | ---: | ---: |
| Seat width | 1.12 m | 1.62 m | 1.36 m | 1.00 m |
| Seat front edge, v | 0.27 | 0.23 | 0.08 | 0.37 |
| Seat depth | 0.42 m | 0.42 m | 0.38 m | 0.44 m |
| Legs | 5 | 5 | 4 | 6 |
| Front legs (u; v) | −0.50, 0, 0.50; 0.24 | −0.75, 0, 0.75; 0.20 | ±0.56; 0.05 | ±0.50; 0.34 |
| Rear legs (u; v) | ±0.50; −0.14 | ±0.72; −0.155 | ±0.52; −0.21 | ±0.50; −0.02 and ±0.275; −0.53 |

The front edge lies 0.03 m before the front legs, a chosen overhang. The depths are chosen so that the rear legs carry the back of the seat. Legs and bent tubes are 45 mm round tube. The photographs gave 44 mm.

The plaque is a flat steel plate 0.20 m wide, 0.10 m high and 3 mm thick, with a screw in each corner. It is fixed to the inside of the panel at the viewer's left, where u is negative. Its centre is 1.19, 1.03, 1.02 and 1.145 m high for the deep cap, panelled cap, round cap and sunbonnet, at v 0.23, 0.17, 0.00 and 0.27. The four or five lines on the real one cannot be read in any picture I found. The text here is chosen from the published facts, in four lines: "CHOICE", "Ruth Abernethy", "2007", "City of Waterloo". Capitals are 9 mm high, chosen so that four lines fit the plate with even margins.

### Sitting

Use the game's present sit action. `seat(x, y, z, yaw)` takes a floor height, and existing seat tops lie 0.426 to 0.457 m above it. Take 0.44 m as the middle of that range, so y is the pad top + 0.47 − 0.44 = pad top + 0.03 m.

| Place | Local (u, v) | Position | Floor height y |
| --- | --- | --- | ---: |
| `choice-1` | (0, 0) | (374.74, 667.92) | −2.316 |
| `choice-2`, left | (−0.40, −0.05) | (427.79, 619.39) | −2.754 |
| `choice-2`, right | (0.40, −0.05) | (428.54, 619.12) | −2.754 |
| `choice-3`, left | (−0.34, −0.20) | (944.07, 521.50) | −4.127 |
| `choice-3`, right | (0.34, −0.20) | (944.73, 521.67) | −4.127 |
| `choice-4` | (0, 0.10) | (991.90, 536.46) | −4.099 |

- The number of places is chosen from the width of the seat. A person's shoulders are about 0.45 m wide. Two people need 0.40 × 2 + 0.45 = 1.25 m in the panelled cap, which has 1.62 m, and 0.34 × 2 + 0.45 = 1.13 m in the round cap, which has 1.36 m. The other two hold one person in comfort.
- Every place faces out of the hood, with the yaw of its sculpture.
- `Life.offer` in `src/life.ts` makes the offer. The player must be within 1.77 m of the place and at most 0.79 m above or below it.
- Today that also offers the seat through the steel from beside and behind. Its sight test uses only walls that stop the camera, and its test for a seat back looks at one point, 47 per cent of the way to the player, which is often inside the hood. So milestone 2 adds an optional number `front` to `ActionPoint` in `src/actions.ts` and one line in `Life.collect`: a seat that has `front` is offered only while the player is at least that far in front of it, measured along the seat's facing. Every place here has `front` 0.50 m, a chosen value. The nearest free standing point in front is 0.58 m away. In Node this gave no offer from behind any of the four. Other seats have no `front` and do not change.
- A place is not offered while a resident without a route is within 0.494 m of it. The two places are 0.80 m and 0.68 m apart, so one person does not block the other place.
- Press E to sit and E to stand up, or move to stand up. `Life.stand` returns the player to the exact spot and heading they had before. This item adds no step and no wait.
- A sitting adult's head ends about 0.90 m above the seat, a chosen allowance, which is 1.37 m above the pad. The lowest hood over a place is 1.85 m high, so 0.48 m stays free.

### Solid parts

`Bounds` in `src/physics.ts` knows only upright walls: a line on the ground, a radius, a bottom and a top. Each sculpture gets these walls, all with `camera` false, so that the player's view passes through the hood as it does today.

| Wall | Where | Bottom to top above the pad |
| --- | --- | --- |
| Two sides | From the rim to the seam, following the half widths in the table. The front end is at the rim's v at height 1.2 | 0 to 2.03 m |
| Back | From one seam through the rearmost point to the other, in four straight pieces | 0 to 2.03 m |
| Seat front | Along the seat's front edge, over its whole width | −0.30 to 0.47 m |
| Guard | On the same line as the seat front | 0.47 to 1.35 m |

The radius of every wall is 0.02 m, which is chosen to be close to the tube. The guard cannot be seen. It keeps a jumping player from landing inside the hood, where the ground lies under the seat. A standing jump lifts the feet 5.55² ÷ (2 × 15.8) = 0.97 m and a running jump 6.32² ÷ (2 × 15.8) = 1.26 m (`liftFor` in `src/things/jump-and-landing/arc.ts`), so a top of 1.35 m is enough. The player bumps against the seat and drops back. Do not make any of these walls with `Bounds.box`, which adds a ledge to climb when both sides are at least 0.65 m.

What happens to both bodies: the sculpture never moves, bends or breaks, whatever hits it. That is a chosen limit until `breakable-street-props` ships. A walker slides along the wall. A thrown object bounces off the hood, although light passes through the holes, because an apple is wider than 8 mm. It also bounces off the guard, where the player sees only air above the seat. That is accepted, because the player can throw only the food or drink in their hand. A car stops or turns and takes its own damage. Never set the `placement` field on these walls, because the damage model breaks walls that have it.

The pad has no wall, because the controller treats every wall top as solid and would refuse the step. Loose objects do not know the pad's floor either: a dropped apple rests at the height of the grass, inside the concrete. That is accepted for so narrow a strip.

### Clearing the map

Two things that stand there today must go.

1. The bench. Row 430 of `props` in `public/assets/campus.json`, `[992.33, 535.26, "bench", -0.3]`, came from OpenStreetMap node 7818191389, which is the sunbonnet. The game draws a common park bench there, 1.18 m from the sculpture's centre. **Keep the row and do not draw it.** `scatter` in `src/site.ts` names the damage record of every bench and table after its row number and takes one random number for most props. Deleting the row would rename 146 later benches and tables, so saved damage would move to other furniture, and it would shuffle the umbrellas of the tables after it. Two audits also expect 1,106 props: `tools/things/street-furniture-survey/audit.mjs` and `tools/things/placement-data/cases.mjs`. Instead export `hiddenBench(x, z, type)` from `src/things/choice-sculptures/plan.ts` and test it in `scatter` beside `replaced`, which already skips a prop and still takes its random number. `src/crowd.ts` seats nobody on this bench today, so it stays as it is.
2. The tree. Move `[943.1, 521.56, 4.68, 0]`, row 1921 of `trees`, to (942.7, 518.4) and keep its place in the list. It stands 1.27 m from the round cap, inside its panel. The 2025 and 2026 aerials show the young tree about 3 m farther north. That is 3.76 m from the sculpture's centre, and the ground there is free.

The running game does not read `campus.json`. `npm run build` and the harness's own build pack it into pages with `tools/things/world-streaming/pack.mjs`, so the tree moves only after a new build.

Nothing is left at the old places (822.5, 525.9) and (950.34, 521.83). No bare pad is drawn, because the aerials from 2023 on show grass.

## States and edge cases

- **Which model is ready.** Milestones deliver the models one after another. Keep one list, `built`, of the IDs whose model ships. An ID that is not on it is still drawn by the present code in `src/park-choice.ts`, at its new place and with its own old hood, pad, walls and seat. So the street never has a gap, and no sculpture is drawn twice.
- **Loading.** The model of a page starts to load when the page is published. Add the group, the walls and the seats in one step when the file has arrived and the page is still live. Until then nothing is there, and `load` is `loading`.
- **Model fails to load.** Draw nothing, add no wall and no seat, publish `failed` with the reason and try again once after 30 s, a chosen delay. Clear that timer when the page goes. The other three are not affected and the game runs on.
- **Late result.** When a page leaves and comes back during a load, the result of the first load is released and never added. Number each load and compare the number when the file arrives.
- **Error at the start.** `setup` waits for no file. An error that leaves `setup` stops the whole game, so catch the error that `register` in the streaming service throws while a page move is pending, and try again in `update`.
- **Player in the way.** The harness, a teleport or a fast load can put the player inside a hood before its walls exist. Test the player's position in the step that adds the walls. If they are inside the outline, first move them to `at(0, 1.24)` with `ctx.player.teleport` and the height from `ctx.physics.height`.
- **Page leaves while the player sits.** This cannot happen by walking, because pages near the player stay. The teleport `go` in `main.ts` ends the sit action before it moves the player.
- **Rain.** `surface-weather-layer` finds standard materials in the scene and makes them wet, so this item adds no weather code. Its rain falls through the hood. A real drop would partly pass through the holes too.
- **Snow.** Snow is a colour on faces that look up and has no thickness. The top of each hood, the seat boards and the pad turn white, and the upright sides stay grey. The seat turns white under the hood as well, because the map that keeps snow off covered places is drawn only from the terrain, building and site groups. That is right here, since fine snow comes through open sheet. It holds only while the models are children of `ctx.scene`. In `site.group` the hood would become a roof. White paint must not close the holes: the snow changes the colour of the sheet and never its opacity.
- **Seat in rain or snow.** It can still be used.
- **Night.** The works show only by street, park and vehicle light. Headlights that pass make the holes and the rim visible for a moment through the normal lights of the game. Add no glow.
- **Seasons and leaves.** Nothing changes.
- **Paint and stickers.** None at the start. `graffiti-stickers-and-wear` may add marks on the areas in `surfaces`.
- **Saving.** Nothing here is saved, because nothing can change. After a reload the same four stand there. A player who saved while sitting is handled by the item that owns the sit action.
- **Residents.** They walk past on the sidewalk. `navigation` reads the walls from `ctx.physics.outdoor`. Residents do not choose seats for themselves yet, so the second place stays free until another item brings somebody.

## Interfaces

Put runtime code in `src/things/choice-sculptures/` (`thing.ts`, `index.ts`, `plan.ts`), Blender scripts and checks in `tools/things/choice-sculptures/`, and exports in `public/assets/things/choice-sculptures/`. Follow the [feature module rules](feature-modules.md).

`requires` lists `material-library`, `asset-pipeline`, `world-streaming`, `level-of-detail` and `performance-budget`. All of them exist today. An ID that has not shipped stops the whole game. `asset-pipeline`, `performance-budget` and `capture-harness` publish no service and `ctx.get` throws for them, so import `readAsset`, `loadLevel`, `registerCost` and `registerCapture` from their files.

### Service

`ctx.get('choice-sculptures')` returns:

- `works()`: four frozen records in the order `choice-1` to `choice-4`.
- `read(id)`: title ("Choice", with its number of four), artist, year 2007, material, form name, position, pad height, facing, size, sources with dates, the label `interpreted`, `recordedAt` for the city's point, the city's OBJECTID and `load`. The value of `load` is `legacy` (still drawn by the old code), `away` (its page is not live), `loading`, `ready` or `failed`. An unknown ID returns `undefined`.
- `views(id)`: standing points `front` at `at(1.4, 2.4)`, `back` at `at(2.5, −5)` (for `choice-4` at `at(1, −5)`, between two pines) and `wide` at `at(5, 9)`, each with the direction to the sculpture. A photograph item uses them to judge a picture.
- `meet(id)`: two standing places at `at(±0.40, 2.2)` and the seat places.
- `surfaces(id)`: flat faces with centre, normal, width and height for stickers and paint: the four sides of the pad, the seat top and the plaque. The curved mesh has none.
- `keepClear(id)`: a circle with its centre on the pad and a radius of 1.9 m. That is the widest half width of 1.10 m plus 0.80 m for one person to pass, a chosen margin. Event structures leave it open.
- `observe(fn)`: sends `ready`, `released` and `failed` with the ID at the end of this item's next `update` and returns a function that stops it. A listener that throws is logged and the others still run.

`views`, `meet`, `surfaces` and `keepClear` throw a `RangeError` for an unknown ID, so a misspelled name is found at once.

### What it uses

- **Asset pipeline.** One recipe and one build script for each of four models: `deep-cap`, `panelled-cap`, `round-cap` and `sunbonnet`. The class is `prop`, whose limits are 8,000, 2,000 and 500 triangles, 8, 4 and 2 draws, and maps of 1,024 pixels. Every solid part is anchored `rigid` with a mass of 0. The recipe's `sources` need a web address, a date and dimensions: use the artist's page with (2.20, 2.03, 1.16) and the matching sizes for the others. Put the pad on `concrete` and all steel on one slot. Each `loadLevel` call decodes its own copy, so keep one and release it with the page. The loader has no decoder for compressed textures today.
- **Material library.** Use the `concrete` family for the pads. `bind` needs the loaded materials, so wait for them first. If they arrive without `pack`, because their load failed, `bind` throws, so keep the pad's plain colour from the GLB instead. Do not bind the steel: `bind` replaces the roughness and metalness of the whole mesh, and the seat, tubes and plaque are one mesh with three values. The steel and the sheet keep `MeshStandardMaterial`s of their own with the maps under Art direction. The library has no perforated sheet. The weather layer treats both as metal without a call.
- **World streaming.** Register a provider with the ID `choice-sculptures` and the layer `detail`. `stage` returns at once with the four functions the service needs, `publish`, `rollback`, `snapshot` and `dispose`. It never fails unless its signal is aborted, because a provider that fails stops the whole page move. `rollback` does the same as `dispose`, and `snapshot` returns the page's `load` values. `publish` starts the model load and does not throw. `src/things/world-streaming/rail.ts` shows how to build walls and seats in private `Bounds` and `Grid` objects and how to copy them into `ctx.physics.outdoor` and `ctx.physics.streetActivity.points`. `dispose` removes exactly those entries, cancels the load and releases the model.
- **Level of detail.** `registerPart` with a `proof` for each lower level and a separate `batch` name for each sculpture. The service puts all parts of a batch at full detail when their levels differ, so sharing a batch would make a far one as heavy as a near one.
- **Performance budget.** One `registerCost('choice-sculptures', descriptor)` with four works at the peak.

### What is replaced

| Present code | What happens |
| --- | --- |
| `choice` in `src/park-plan.ts` (line 174) | The four rows move to `src/things/choice-sculptures/plan.ts` with the new positions, yaws and pad sizes and the same fields `x`, `z`, `yaw`, `length`, `width`, `at` and `p`. `park-plan.ts` exports `choice` from there, so that its importers do not change. `plan.ts` may import only `src/geo.ts`, because an import of `park-plan.ts` would be circular |
| `choiceSeats` in `src/park-choice.ts` | In milestone 1 it reads the new table, uses each form at its right place and skips the IDs in `built`. The old `forms` list is in the order panelled cap, sunbonnet, round cap, deep cap, as on the photo sheet, so rows 1 to 4 use the entries 3, 0, 2 and 1. Milestone 5 deletes the file and its import and call in `src/park.ts` |
| `Netting` in `src/park-fence.ts` | Stays, because other fences use it. Only `park-choice.ts` passes its `woven` option, so remove that option in milestone 5 |
| `parkFloor` in `src/park-plan.ts` | From milestone 2 add one early test for the IDs in `built`: inside a pad's rectangle the floor is the larger of the ground and the pad top. The shared hooks that stay are this one, `hiddenBench` in `src/site.ts` and `front` in `src/actions.ts` and `src/life.ts` |
| `tools/park.mjs`, bench and tree rules | They delete benches within 1.332 m and trees within 1.74 m of a `choice` point when the whole map is built again. With the new table a full rebuild would delete the sunbonnet's bench row, which `hiddenBench` then no longer needs. Before the tree rule, move the tree of the round cap to (942.7, 518.4), or the rule would delete it |
| `public/assets/campus.json` | The map build needs source files that are not in the repository. So `tools/things/choice-sculptures/apply-map.mjs` moves the tree directly. It stops with an error unless it finds exactly one matching tree at the old or the new place, and it does nothing on a second run. Reading and writing the present file with `JSON.parse` and `JSON.stringify` gives the same text, so the difference will be this one row only |
| `tests/park.test.mjs`, "all four Choice sculptures have usable seats facing their openings" | It builds the map in Node, where no feature module runs. In milestone 1 it passes with the new table as it is. From milestone 2 keep its checks but take the seats and walls of the built IDs from the exported function `mountWorks(site)` in `index.ts`, which `thing.ts` also uses. At the end it must find six places instead of one at each centre |

The SHA-256 of the present `campus.json` stands in `tools/things/building-classification/placements/footprints/inputs.json`, where `survey.mjs` stops on a different file. No building changes, so replace that hash, leave its count of 2,391, and run the tests of that folder. `tools/things/movement-test-courses/reviewed.json` holds the same hash as the record of a reviewed recording. Its README forbids changing it without a new review, and its check only prints it, so leave it. Then run `npm test`, `npm run check` and `npm run build`. The survey item `street-furniture-survey` still lists all four nodes as unresolved bench candidates in its review. Do not change its files here. Tell its owner that they are sculptures.

A search of `src`, `tests` and the top level of `tools` found no other user of `choice` or `choiceSeats`.

### Items that depend on this one

- `collect-public-art` needs `works`, `read` and `views`. The city lists four rows, so its log can count four pieces. Title, artist and year come from `read`.
- `uptown-public-art` leaves Choice to this item. The two services use the same names for the same functions.
- `social-dating-first-dates`, `photo-subject-recognition` and `quest-photo-request` can use `meet` and `views`.
- `benches` must not place a bench at node 7818191389. `sit-anywhere` later owns the posture. It then reads the same seat entries.
- `waterloo-park-layout` owns the trail and the lawn round the third and fourth sculptures.

## Coverage

There are four sculptures, all in Waterloo and all inside today's walkable map. None are in Kitchener. Each form appears once and no variant is placed at random.

| ID | Form | Map tile | Places to sit |
| --- | --- | --- | ---: |
| `choice-1` | Deep cap | 1_2 | 1 |
| `choice-2` | Panelled cap | 1_2 | 2 |
| `choice-3` | Round cap | 3_2 | 2 |
| `choice-4` | Sunbonnet | 3_2 | 1 |

The first two are 72 m apart, the last two 50 m, and the first and the last 631 m. The loader keeps pages up to two tiles away, so all four can be loaded at once and every budget below counts four.

## Art direction

Build each model in Blender from a script and export GLB. Never paste the photographs into a texture. Render each new model beside the approved blue-capped hydrant and STOP sign and match their finish. The approved reference list does not exist in the repository yet. Until it does, use the asset tool's `--calibration` review beside the campus bench and mark the review as provisional.

**What reads first.** Deep cap: a barrel with a pointed back. Panelled cap: a wide arch with two hanging sides. Round cap: a big dish on short legs. Sunbonnet: a narrow hood with a skirt. A person who sees the four outlines in one flat colour must be able to tell them apart.

**Materials.** Colours were judged by eye from the photographs and are chosen until a calibrated picture replaces them.

| Part | Colour | Finish |
| --- | --- | --- |
| Hood sheet | #a3a29c | stainless steel, metalness 1, roughness 0.48, no mirror reflection |
| Tubes, ribs, bead and legs | #aeaeaa | stainless steel, metalness 1, roughness 0.42, weld marks slightly darker |
| Seat boards | #b3b3af | the same steel, roughness 0.34 in the middle, worn smooth by use |
| Plaque | #b9b9b5 | brushed along its length, roughness 0.35, engraved text filled with #3a3937 |
| Pad | #bcb8ad | `concrete` with a light broom finish |

**Wear.** The steel is dull and has a brown-grey film, #7b756a at 25 per cent, that fades out from the pad to 0.6 m high. Rust-brown stains, #8a6a4c, spread 30 to 80 mm on the pad below each leg. Spots of old dirt lie along the ribs, where water dries. There are no dents, no missing panels and no graffiti. The film and stain sizes are chosen from the photographs.

**Detail.** The ribs lie behind the sheet as seen from outside, so they show as darker bands through the holes. A row of small welds, 6 mm wide and 40 mm apart, a chosen spacing, follows each rib and looks like a line of stitches. The four plaque screws show on the outside of the sheet. The seat has a gap of 8 mm between boards, also chosen.

### The veil

The holes are too small and too many to model: the round cap alone has more than ten thousand. They are a repeating picture with an opacity channel.

- One tile holds 8 holes in 10 staggered rows, 101.6 mm wide and 110.0 mm high. The arithmetic is 8 × 12.7 = 101.6 and 10 × 12.7 × 0.866 = 110.0. At 256 × 256 pixels one hole is 20 pixels wide.
- Make the smaller copies by averaging opacity, so that every copy keeps a mean of 0.64. The last copies are an even 0.64.
- Draw the sheet blended, on both sides, without writing depth, back faces first and front faces after. Keep the material's `opacity` at 1, because the weather layer takes blended materials below 0.7 for glass. Do not use a cut-out threshold: at a threshold of 0.5 an even 0.64 becomes a solid shell in the distance.
- From distance d a fixed camera sees 677.1 × 0.0127 ÷ d = 8.6 ÷ d pixels from hole to hole. At 1 m that is 8.6 and the holes are clear. Beyond 4.3 m it is less than 2, and the sheet is an even veil. This is also what the photographs show.
- Hard parts are drawn before the sheet and hide it correctly. A person who sits inside is seen through it.

**Shadow.** The sun is about half a degree wide. After one metre its light through 8 mm holes has run together, so the ground gets an even 36 per cent of the sunlight behind one sheet. A shadow map knows only lit and dark. Give the sheet its own depth material that drops 9 of every 25 shadow pixels in a fixed 5 × 5 pattern, which is 36 per cent, and let the soft filter blend them. Behind two sheets the true value is 13 per cent and this method also gives 36. That difference is accepted. On foot one shadow pixel is 84 m ÷ 3,072 = 27 mm, so the pattern repeats every 137 mm, far coarser than the holes. The map moves at every whole metre the player crosses, so a visible pattern would jump. The game has one filter for all shadows and it cannot be set for one material. If the pattern shows by more than 4 of 255, spread the nine pixels so that no two rows of the 5 × 5 tile are alike before anything else. Measure first whether the filter hides it.

### Budgets

| Model | L0 triangles | L1 | L2 | Draws at L0 | Shadow draws |
| --- | ---: | ---: | ---: | ---: | ---: |
| Deep cap | 7,800 | 1,900 | 480 | 4 | 3 |
| Panelled cap | 7,800 | 1,900 | 480 | 4 | 3 |
| Round cap | 6,800 | 1,900 | 480 | 4 | 3 |
| Sunbonnet | 7,400 | 1,900 | 480 | 4 | 3 |
| All four | 29,800 | 7,600 | 1,920 | 16 | 12 |

The four draws are the sheet's back faces, its front faces, the hard steel and the pad. The recipe sees three meshes. The blended sheet counts twice because it is drawn in two passes.

Each model has three maps of 512 × 512 pixels for steel, seat and plaque, and three maps of 256 × 256 for the holes. The plaque takes 256 × 128 pixels of the first set, which is 1,280 pixels per metre, so a 9 mm capital is 11 to 12 pixels high. Uncompressed, three maps with their smaller copies take 16 bytes × side × side: 4,194,304 + 1,048,576 = 5,242,880 bytes for one model and 20.97 MB for four. The present loader reads only uncompressed maps, so 20.97 MB in RGBA8 is the limit. When the pipeline can load BC7 or ASTC 4 × 4 at one byte per pixel, the same maps take 5.24 MB. The pads use the library's shared maps and add none.

A lower level is used only when its picture matches L0 within 1 of 255 in every colour channel and covers the same pixels. A lower level keeps the same hole tile and drops ribs' thickness, welds, screws and tube sides first. If a level never passes, L0 stays, and the budget allows for that.

Updates take at most 0.05 ms at the 95th percentile on the build Mac. That limit is chosen, because the only regular work is sending events. None of these limits has been measured.

## Milestones

```json
[
  {
    "title": "Four sculptures at the places where they stand today",
    "goal": "Move the present four hoods to the 2026 positions, turn them to the road, give each place its right form, hide the stray bench, move the misplaced tree, clear the old sites and publish the four records with the capture fixtures."
  },
  {
    "title": "The round cap with its veil, seat and pad",
    "goal": "Replace the third hood with the modelled round dish, and establish the perforated sheet, its shadow, the walls, the two seat places, the walkable pad and safe loading and failure that the other three reuse."
  },
  {
    "title": "The sunbonnet beside the trail",
    "goal": "Replace the fourth hood with the modelled sunbonnet, with its separate skirt panels, flat back, six legs and single seat."
  },
  {
    "title": "The deep cap and the panelled cap on the slope",
    "goal": "Replace the first and second hoods with the modelled deep barrel and the wide cap with hanging sides, on pads that meet the sloping grass without a gap."
  },
  {
    "title": "All four together, lower detail and removal of the old code",
    "goal": "Delete the old hoods, prove that lower detail matches full detail, and prove night, rain, snow, loading, release and cost with all four sculptures along the street."
  }
]
```

## Acceptance checks

### Setup for every check

No check has been run in the game, because this computer cannot run it. Positions, ground heights, free standing places, camera directions and expected pixel sizes were computed with Node from the project's data.

Milestone 1 delivers `node tools/things/choice-sculptures/check.mjs --through N --out DIR` and calls `registerCapture('choice-sculptures', adapter)`. The harness exists: `node tools/things/capture-harness/run.mjs record SPEC --case ID --out DIR`, where DIR is a new folder outside the repository. A case holds at most eight cameras, so split longer lists. Any failed request ends a take, so a missing file cannot stand for a failed load. Use it at 1280 × 720 with `seed` 17, `sky` Clear and `when` `2026-10-06T15:00:00-04:00` unless a check says otherwise. Each tick is 1/60 s. The adapter takes these `fixtures` values and undoes all of them in `dispose`. Milestone 1 delivers `quiet` and `only`, milestone 2 the others except `row`, and milestone 5 `row`:

- `quiet`: hide the people, vehicles and trains. Every capture uses it.
- `only`: hide everything in the scene except the sculptures and the lights.
- `card`: put a flat, unlit white card of 3 × 3 m at a given distance behind one sculpture.
- `solid`: draw the sheet of one sculpture without holes, in the view and in the shadow.
- `fail`, an ID: release that sculpture and load it again with a loader that always rejects, without a network request.
- `late`, an ID and a tick: release that sculpture with its walls, and hold back its new arrival until the tick.
- `dolly`, a start, an end and a number of ticks: a point that moves between them. The adapter's `target('dolly')` returns it, and a camera of type `follow` with the target `choice-sculptures/dolly` and an offset of zero rides on it. The harness's `fixed` cameras can turn but not move.
- `ball`, a start point and a velocity: put a sphere of 0.11 m radius and 0.4 kg into `ctx.physics.bodies` with `registerBody`.
- `row`: hide the real works and place one copy of each at (588, 200), (596, 200), (604, 200) and (612, 200) on Soccer Field 3, facing south. The ground there is −2.50 to −2.64 m and free.

Before a capture wait for the harness's own gates, `level-of-detail/settled` and `choice-sculptures/ready`. The last one is true when no sculpture is `loading`, except one that `late` holds back.

The harness saves pictures after exposure and the tone curve, so a share of light cannot be read from them. For checks 7 to 9 `check.mjs` opens the game through the harness's `browser.mjs`, as `tools/things/exposure-and-tonemapping/check.mjs` does, and reads the linear pixels with `window.exposureQA.linear()`.

Yaw 0 looks north and positive yaw turns west. In the harness, positive pitch looks down. Fixed cameras have a 56° vertical view, so an object of size s at distance d is 677.1 × s ÷ d pixels. The player's lens is 55° and stands about 4.85 m behind the player, so measure only with fixed cameras.

| ID | **P**, player pose, pitch 0.10 | **W**, fixed wide camera (east, height, south), pitch 0.04 | **B**, fixed camera behind |
| --- | --- | --- | --- |
| `choice-1` | (377.45, 668.53), yaw 0.820 | (384.73, −1.31, 670.40), yaw 1.327 | (372.79, 0.12, 662.68), yaw −2.785, pitch 0.28 |
| `choice-2` | (430.32, 621.08), yaw 0.349 | (435.96, −1.69, 626.05), yaw 0.856 | (428.82, −1.05, 613.75), yaw 3.027, pitch 0.15 |
| `choice-3` | (945.08, 524.46), yaw −0.262 | (946.85, −2.73, 531.77), yaw 0.245 | (948.06, −2.66, 517.60), yaw 2.416, pitch 0.10 |
| `choice-4` | (992.47, 539.10), yaw −0.332 | (993.73, −2.75, 546.51), yaw 0.175 | (994.51, −2.71, 531.97), yaw 2.612, pitch 0.10 |

P is `at(1.4, 2.4)`, looking the way a person looks who walks up to the sculpture. The player's camera is then 1.4 m to the right of the sculpture's axis, so the player's body does not cover it. W is `at(5, 9)` and B is `at(2.5, −5)`, for `choice-4` `at(1, −5)`, both 1.6 m above the ground. On the corrected map no trunk or prop stands within 2.1 m of these camera lines, and no pine branch reaches them.

**F** is a fixed camera on the axis at `at(0, 6)`, 1.00 m above the pad, pitch 0, with the yaw of P: (379.13, −1.346, 672.01), (430.23, −1.784, 624.94), (942.80, −3.157, 527.58) and (989.98, −3.129, 542.04). **S** is the player at `at(0, 1.24)` with the yaw of P: (375.65, 668.77), (428.60, 620.47), (944.03, 522.98) and (991.53, 537.54).

### Places

1. Milestone 1 captures P, W and B for all four with the present hoods. Each opening faces the sidewalk and the road. The forms from 1 to 4 are the deep cap, the cap with side panels, the round cap and the sunbonnet, as well as the old hoods can show them.
2. Milestone 1, wide view of the pair: a fixed camera at (966, −2.25, 565), yaw −0.136, pitch 0.03. `choice-3` lies 48.3 m away at yaw 0.464 and `choice-4` 38.6 m away at yaw −0.736. That is 0.600 radians to the left and to the right of the middle. Half the picture is 0.757 radians wide, so both are inside it. There is no bench beside either.
3. Milestone 1, map data in Node: no tree lies within 2.9 m of any of the four, and one tree of height 4.68 is at (942.7, 518.4). There are still 16,206 trees and 1,106 props, and only that one row differs from the old text. A second run of `apply-map.mjs` changes nothing. In the site that `tests/world.mjs` builds, no wall has the `placement` `props:430/0/bench`, and no seat but the sculpture's own lies within 2 m of `choice-4`. The list of placed props from `legacy` in `tools/things/world-streaming/queries.mjs` lacks only this bench, and every other prop keeps its height, offset and umbrella.
4. Milestone 1, edge case, old places: put the player at (822.5, 528.5) and then at (950.3, 526.5), yaw 0, and capture the player's view. Only grass, trees and road are there. Walk north for 3 s from each. Nothing stops the player at the old pads and no sit prompt appears within 2 m of them.
5. Milestone 1 reads the service. `works()` has four frozen rows in order. All four have a source, a date, the label `interpreted`, a `recordedAt` and `load` `legacy`. Compare the four centres and yaws with the table: at most 0.01 m and 0.001 apart. `read('x')` gives `undefined` and `views('x')` throws a `RangeError`. Every standing point of `views`, `meet` and S is inside `insideWorld` and is not solid.

### Round cap and veil

6. Milestone 2 captures P, W, B and F of `choice-3`. From F the rim at 1.2 m height is 2.20 m wide at v 0.18, which is 6 − 0.18 = 5.82 m away: 677.1 × 2.20 ÷ 5.82 = 256 ± 4 pixels. In Node the model's box is 2.20 ± 0.02 m wide, 2.03 ± 0.01 m high above the pad and 0.69 ± 0.02 m deep, legs and seat included. The tube ring shows behind the dish in B.
7. Milestone 2 measures the veil with `only` and `card`, the card 1.0 m behind the back. Set all colours of the sheet to unlit black for this measurement. From a fixed camera at `at(0, 1.6)`, 1.20 m above the pad, which looks through the middle of the tube ring, aimed level along the axis, separate round holes are visible in the back, about 677.1 × 0.0127 ÷ 2.0 = 4 pixels apart. In an area without ribs the mean brightness is 36 ± 3 per cent of the card. From 10 m it is again 36 ± 3 per cent and no single hole or band can be seen.
8. Milestone 2 moves a camera on `dolly` sideways past `choice-3` on a line 5 m in front of it and 1.2 m above the pad, from u −3 to 3 in 360 ticks, with the camera's direction constant at yaw −0.262, pitch 0. Between two frames the mean brightness of the sheet, followed as it moves, changes by at most 1 per cent, and a viewer sees no crawling or sparkling pattern in the video.
9. Milestone 2 measures the shadow of `choice-3` on the grass. At the set time the sun is about 35.2° high at bearing 214°, computed from the date and place. A point of the back 1.2 m high throws its shadow 1.2 ÷ tan 35.2° = 1.70 m to the north-east, to about (945.4, 520.0). Take the median linear brightness in a circle of 0.3 m there: once as built, once with `solid` and once in the sun at (942.4, 521.0). The built value lies (built − solid) ÷ (sun − solid) = 0.36 ± 0.08 of the way from dark to sun. In the saved picture no pattern on the ground is stronger than 4 of 255.
10. Milestone 2, seat: start at (943.70, 522.89), yaw −0.262, in front of the left place, and press E. The prompt appears first. The body sits at (944.07, 521.50), faces the road, and rests on the boards with at most 0.02 m of gap or sinking. No part of the head, arms or back passes through steel. The arm of the player's camera is longer than 2.19 m, as the present test asks. Press E: the player stands at the start within 0.01 m. Repeat from (944.36, 523.07) for the place at (944.73, 521.67). From `at(0, −1.2)` behind the dish and from `at(1.5, 0)` and `at(−1.5, 0)` beside it no prompt appears. In Node a bench elsewhere is still offered from the same places as before.
11. Milestone 2, edge case, solid parts: from S hold W with a jump every 40 ticks for 6 s. Then run with Shift from `at(0, 5)` and jump 1.5 m before the seat. The player never gets inside the hood or on the seat. Walk once round the sculpture at 1.9 m from its centre: the path stays free. Throw the test ball at the back, at each side and at the seat front at 6 m/s: it stays on the side it came from each time. Walk from S to the seat until the player stops: the feet are on the free strip of the pad, at −4.157 ± 0.01 m.
12. Milestone 2, edge case, loading: use `fail` for `choice-3` and record 1,900 ticks. The game runs on, no wall and no seat is left, one `failed` event appears and exactly one new attempt follows 1,800 ± 60 ticks after it. Then start the player at the pad's centre, (944.35, 521.78), with `late` at tick 60. The player stands at `at(0, 1.24)` when the model arrives and is not stuck. In `check.mjs`'s own browser go to (−600, 40), which is dry ground outside the pages of all four, and back to P 20 times with `walk.go`: walls, seats, groups and listeners return to the same numbers.

### Sunbonnet

13. Milestone 3 captures P, W, B and F of `choice-4`. From F the rim at 1.2 m height is 1.30 m wide at v 0.59: 677.1 × 1.30 ÷ 5.41 = 163 ± 4 pixels. The skirt panels are separate from the hood, and daylight shows between them at 0.73 m height. There are six legs. In B the back is one flat perforated panel.
14. Milestone 3, edge case: repeat checks 10 and 11 here with one place at (991.90, 536.46), started from S at (991.53, 537.54). Here the player stops on the grass before the pad, so read the floor in Node: `parkFloor` gives −4.129 ± 0.01 m at the pad's centre. From (992.91, 533.53), 3 m behind the sculpture and within reach of the old park bench at (992.33, 535.26), no sit prompt appears.

### Deep cap and panelled cap

15. Milestone 4 captures P, W, B and F of `choice-1` and `choice-2`. From F the rim of the deep cap at 1.2 m is 677.1 × 1.59 ÷ 5.43 = 198 ± 4 pixels wide, and that of the panelled cap 677.1 × 2.20 ÷ 5.60 = 266 ± 4. The side panels of the second end 0.16 ± 0.02 m above the pad. A person who has not read this spec sorts the four outlines, drawn black on white, to the four descriptions under Art direction without a mistake.
16. Milestone 4, edge case, slope: from fixed cameras 1.5 m from each corner of both pads and 0.3 m above the ground, no gap shows under the concrete and no grass comes through its top. The lowest corner of the first pad shows 0.206 ± 0.01 m of concrete and that of the second 0.186 ± 0.01 m. Repeat checks 10 and 11 with the places in the table: from (375.65, 668.77) for the deep cap, and from (428.23, 620.60) and (428.98, 620.33) for the left and right places of the panelled cap. As at the sunbonnet, read the two pad floors in Node: −2.346 and −2.784 m. From a player pose 2 m uphill at `at(0, −2)`, a jump against the back of `choice-1` does not carry the player over it.

### All four

17. Milestone 5 compares forced L0 (`full` in the level-of-detail service) with automatic detail for each sculpture, with `only`, from fixed cameras 3, 10, 25, 60 and 150 m in front of it on its axis, by day, at 21:00 and with `sky` Rain. No colour channel differs by more than 1 of 255 and the covered pixels are the same. At 150 m a sculpture is 677.1 × 2.03 ÷ 150 = 9 pixels high.
18. Milestone 5 captures P and W of all four at 21:00 with `sky` Clear, and at 15:00 with `sky` Snow. Do not set `snowDepthM` with the `environment-state` fixture, because a set depth whitens every face, upright ones too. The weather layer starts at the depth that `sky` Snow gives, 0.05 m, which is enough to cover level faces fully. At night nothing glows. In snow the hood tops, seats and pads are white, the upright sides are grey, the holes stay open and the seats work.
19. Milestone 5 measures cost with `row`, the player at (600, 206) and a fixed camera at (600, 1.0, 172), yaw −π, pitch 0.10. The row is 24 m long and 28 m away, so it covers 2 × atan(12 ÷ 28) = 46° of the 87° in the picture. With L0 forced through `full`, which must be set back to false afterwards, this item adds at most 29,800 triangles and 16 draws to the main view, at most 29,800 triangles and 12 draws to each shadow pass that sees the row, and 20.97 MB of maps. The harness replaces `performance.now`, so take times in `check.mjs`'s own browser: 120 updates in each of three runs, the 95th percentile of each, then the median, at most 0.05 ms. Remove the row and expect the starting numbers for draws, walls, listeners and bytes.
20. Milestone 5 searches the code: no file imports `park-choice.ts`, `src/park.ts` has no call to it, and every `load` is `ready` with the pages live. `tests/park.test.mjs`, `tests/world-streaming.test.mjs` and the whole `npm test` pass. Capture the player's walk down the path from (392.68, 654.48), yaw 2.254, towards `choice-1` for 7.5 s, or 14 m, with the player's own camera, and render each model beside the reference assets named under Art direction. A reviewer finds no sculpture flatter, blurrier or more plastic than the references, and compares each with its photograph from the same side.

## Out of scope

- The sidewalk, the road, the trail, the grass and the young trees round the sculptures. `sidewalks`, `waterloo-park-layout` and the vegetation items own them.
- The Waterloo Memorial Recreation Complex and its art, which belong to `waterloo-memorial-recreation-complex` and `indoor-civic-art`.
- Other public art in Uptown, which belongs to `uptown-public-art`, `civic-parkette-art`, `ion-public-art` and `waterloo-bell`.
- The earlier places of the third and fourth sculptures as a dated history. The game starts in 2026 and shows the present ones only.
- Residents who sit in them, meet there or take pictures. This item gives them places. The routine, dating and photography items bring them.
- New sitting postures and phone or food use on the seat, which belong to `sit-anywhere`.
- Breaking, stealing and painting them, which belong to `breakable-street-props` and `graffiti-stickers-and-wear`.
- Photographing and logging them, which belongs to `phone-camera-photos` and `collect-public-art`.
