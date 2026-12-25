# Footprints and tire tracks in snow, mud and wet ground

## Summary

Everyone and everything that moves over soft ground leaves the mark it really would. Shoes, paws, bicycle wheels and car tyres press relief into snow, mud and sand, with depth taken from the actual snow depth, snow density or ground wetness. The marks stay where they were made, survive a reload, soften as they age, and fill in as new snow falls. A person who comes in from wet or snowy ground leaves a line of wet footprints on the lobby floor that fades with each step and then dries. The player can pick up a stranger's trail across a snowy field, tell which way the person went and how fast, and follow it to the person or to the door they used.

## References

**No footage was timed for this spec.** Every timing below comes from the game's own character animation data or is marked "chosen".

1. [Deformable Snow Rendering in Batman: Arkham Origins, slide text](https://archive.org/stream/GDC2014Brisebois/GDC2014-Brisebois_djvu.txt), GDC 2014, with the [author's post of 16 August 2014](https://colinbarrebrisebois.com/2014/08/16/deformable-snow-and-directx-11-in-batman-arkham-origins/). Snow is pressed by objects, softened by a blur, refilled by subtraction and drawn by relief mapping on consoles, in under 1.0 ms and 2 MB. Take all four and the budget class.
2. [RDR2 rendering pipeline notes](https://vectree.io/c/rdr2-rage-rendering-pipeline), undated, read December 2026, a secondary source. Hooves, boots and wheels write to a height buffer around the player, parallax adds depth without geometry, churned snow differs from packed snow, and wet mud is glossier. Take those four qualities.
3. [Mud and Snow Deformation Pop-in Fix for RDR2](https://www.nexusmods.com/reddeadredemption2/mods/12248), read only as a search summary. A hidden setting draws deformation to 48 m on mud and 96 m on snow, and players dislike it appearing close by. Take the lesson that tracks must never appear in front of the camera.
4. [Report on unfinished GTA VI snow](https://cut.pro/en/blog/gta-6-snow-found-in-game-files-mod-menu-2026), 7 December 2026. Each step and each car marks a thin layer. Take the thin-snow case, where a print shows the ground beneath.
5. [Propagation of substances with footprints indoors](https://pmc.ncbi.nlm.nih.gov/articles/PMC9266062/), 2022, read only as a search summary. Transfer from sole to tile falls with each successive step. Take the geometric decay.
6. [Commercial walk-off mat guide](https://www.mats4u.com/blogs/news/commercial-walk-off-mats), undated, read December 2026. Four to six steps on matting remove most moisture. Two search summaries add that ISSA field data gives six to eight steps to walk a sole dry, and that in a [mat maker's test](https://mats4u.co.uk/blogs/news/microluxx-absorbent-entrance-mats-serious-moisture-control-for-wet-and-busy-entrances) one hundred people carried in one litre after a downpour.
7. [Animal tracks in snow](https://buzzskito.ca/blog/animal-tracks-in-snow), undated, read December 2026. It gives raccoon, rabbit, deer and coyote sizes, and says foxes and cats put the hind foot in the front print while dogs wander.
8. [Animal track identification guide](https://www.greenbelly.co/pages/animal-tracks-identification-guide), undated, read as a search summary. It gives red fox, coyote, large dog and grey squirrel sizes.
9. [Canada goose tracks](https://www.pei-untamed.com/post/canada-goose-tracks-and-scat), undated, read December 2026: 4 to 4.75 in long, webbed. [Goose tracks](https://www.crittercontrol.com/wildlife/geese/goose-tracks/), read as a search summary: 18 in stride, 12 in straddle, toes pointing inward.
10. [Tread depth chart](https://neotires.com/tire-tread-depth-chart-your-guide-to-safe-driving), undated, read as a search summary. New winter tyres have about 8 to 9.5 mm of tread. A 215/60R16 tyre is 215 mm across its section.
11. In this repository: `design/specs/snow-cover-accumulation.md`, `design/specs/surface-weather-layer.md`, `design/specs/vehicle-handling-physics.md`, `design/specs/character-animation.md`, and `public/assets/campus.json` dated 13 December 2026.

## Player experience

It snowed overnight and the fields at Columbia Lake are blank. The player steps off the path, looks back and sees their own prints: heel deeper than toe, left and right, edges crisp, a cool blue shade in the bottom. Walking makes evenly spaced prints. Running spaces them farther apart, and in deep snow the toes drag a short groove between them.

A second line of prints crosses the field. The rounded heel and wider ball show which way it went. The long gaps show the person was running. The sole has a different tread from the player's boots. The player follows it to someone standing by the trees, or to a door. Inside the door the line continues as wet prints on the tile, each fainter than the last. If the player waits, the faintest prints dry first, so the line shortens back toward the door.

When snow starts again the prints lose their sharp edges, then become shallow dimples, then vanish. The older of two trails is always the softer one, so age can be read by eye. A dog's trail weaves beside its owner's. A bicycle's thin line splits into two at each turn. A car leaves two bands on a straight and four where it turns. After rain, a dirt path takes prints with a wet shine. Sand takes shallow, slumped prints when dry and clean ones when wet.

A good version has depth that shifts as the camera moves, shading that follows the sun, spacing locked to the feet, and no visible end to a distant trail. A bad version has dark shoe stickers, floating or sliding prints, tracks that pop in, black holes instead of blue-white snow, identical soles, or a trail that fades on a timer. Nothing here shows a prompt, marker or meter. The marks are the only display.

## Behaviour and numbers

All lengths are metres unless stated. "Game seconds" are seconds of the `game-clock` item, so waiting or sleeping ages marks correctly.

### What makes a mark

| Source | When | Data used |
|---|---|---|
| Player and residents with a live body | each `plant` marker, final at `lift` | `subscribeBody` in `character-animation` |
| Dogs today, all animals later | each paw plant | dog leg objects now, `animal-rigs-and-locomotion` `plant` later |
| Bicycles and the motorcycle | continuous while a wheel touches | front and rear contact points |
| Cars and buses | continuous while a wheel carries load | four wheel contacts |
| Sleds | continuous, once `sleds-and-toboggans` exists | two runner strips, 0.016 wide |
| Residents without a live body | when a route record is supplied | route polyline and start time |

**Who plants today.** Only a body in the `walk` activity that is not on a terrace or a stair with separate treads emits `plant`. Seated, talking and counter poses emit none, so somebody who stands still leaves only the prints that brought them there. `src/crowd.ts` keeps at most 43 residents in `crowd.selected` (26 on mobile, 29 while a ground room is active) within 107 m (78 m on mobile). It hides those more than 17 m away and behind the camera, and a hidden resident's body is released and stops planting. A route record must fill that gap. No resident walks over open ground today: `src/paths.ts` moves them along mapped foot and bike streets, a few paved lines and platforms. There are no child bodies today, and body scales run from about 0.866 to 1.028.

A `plant` creates the mark. Its heel half deepens to full depth over the first 22% of stance and its ball half finishes at 74% of stance, using the character's own stance length. For a resident walking at 1.473 m/s that is 0.139 s and 0.468 s of a 0.633 s stance (0.575 of the 1.10 s cycle). The player walks at 1.93 m/s, so the cycle is 1.62 / 1.93 = 0.839 s and the stance 0.483 s. At `lift`, or at `lost`, the mark becomes final and other items can observe it. If the actor is removed before `lift`, the mark becomes final at the depth it has reached. A jump landing or a fall that emits a `plant` uses the same rule with load factor 1.3, chosen because a landing presses harder. A body lying in snow does not make an outline here. `hobby-winter-play` owns that.

### Soles, paws and wheels

Sole length is 0.171 × body height, chosen so that a 1.75 m adult has a 0.299 m outsole. A 1.10 m child has 0.188 m and a 1.95 m adult has 0.333 m. Width is 0.36 × length. There are 12 chosen sole patterns: runner, court shoe, winter boot, hiking boot, work boot, rain boot, dress shoe, Chelsea boot, loafer, heel, slide and clog. Until `footwear` supplies a sole, choose from the actor's seeded id. In months with snow on the ground use winter boot 40%, hiking boot 15%, runner 20%, work boot 8%, rain boot 5%, Chelsea boot 6%, court shoe 4%, dress shoe 2%. Otherwise use runner 45%, court shoe 25%, slide 8%, dress shoe 6%, hiking boot 5%, loafer 4%, heel 3%, work boot 3%, Chelsea boot 1%. Both lists sum to 100% and are chosen from ordinary wear. Clogs appear only on hospital staff.

A marker's position is a pivot, not the middle of the sole. While the body moves and the foot lands early in its cycle (phase below 0.22), the pivot is the heel. Otherwise it is the ball, 0.274 × body scale ahead of the heel. The rig's sole is 0.278 × scale long, so its middle is 0.139 × scale ahead of the heel. Move the print from the pivot to that middle along the planted foot's heading. The marker has no heading, so read it with `readPose` inside the listener. Prints are therefore placed by the animation, about 0.81 apart at a walk and 1.895 apart at a full run of 5.4 m/s or more. Both distances multiply by body scale.

| Animal | Print length × width | Pattern | Source |
|---|---|---|---|
| Dog, small / medium / large | 0.045×0.038 / 0.065×0.055 / 0.090×0.075 | front and hind separate | 8, small and medium chosen |
| Cat | 0.035×0.032 | hind in front print, no claws | 7, size chosen within the published 1 to 2 in |
| Red fox | 0.060×0.048 | single straight line, 0.32 apart | 8 |
| Coyote | 0.070×0.050 | nearly straight, 0.36 apart | 8 |
| Raccoon | front 0.070, hind 0.098 | in pairs | 7 |
| Rabbit | front 0.025, hind 0.089 | hind ahead of front | 7 |
| Grey squirrel | front 0.030, hind 0.050 | square sets of four | 8 |
| Goose | 0.111×0.105 | toes inward, 0.46 apart | 9, width chosen |
| Crow or gull | 0.075×0.060 | walking line | chosen |

The gaps above are for checking an animal's own rig. The rig always decides where a foot goes.

| Wheel | Width | Notes |
|---|---|---|
| Car | 0.215 | tread 8 mm deep; source 10 |
| Bus | 0.275, rear pair 0.62 across | chosen |
| Bicycle | 0.038 | chosen, a common town tyre |
| Motorcycle | 0.120 | chosen; uses the car's ρt, cap and mud base, and the bicycle knobbly tread |
| Sled runner | 0.016 | `sleds-and-toboggans` |

Winter tread is used from 15 November to 15 April, all-season tread otherwise. Both dates are chosen. Tread phase advances with distance rolled, so a pattern never slides. A locked wheel, or a wheel with slip of 1.2 or more as `vehicle-handling-physics` defines it, leaves a smooth trench with no tread. That slip ratio does not exist in the game yet (see Interfaces). On turns the rear wheels follow their own positions. For a 2.724 m wheelbase with the middle of the front axle on a 10 m radius, the middle of the rear axle settles 10 − √(100 − 7.42) = 0.378 inside it. With wheels 0.8 either side, the outer rear track then lies 0.350 inside the outer front one, and the inner rear track 0.411 inside the inner front one.

### Depth in snow

`D` is the true snow depth and `ρ` its density, both from `snow-cover-accumulation.sample`. The pressed depth is

`d = min(cap, load × D × max(0, 1 − ρ/ρt))`, and never more than `0.95 × D`.

| Presser | Target density ρt (kg/m³) | cap (m) |
|---|---|---|
| Person | 480 | 0.30 |
| Car, bus | 550 | 0.25 |
| Bicycle | 520 | 0.12 |
| Dog, coyote | 420 | 0.18 |
| Fox, cat, raccoon, goose | 330 | 0.10 |
| Rabbit, crow | 260 | 0.06 |
| Squirrel | 220 | 0.04 |
| Sled runner | 300 | 0.05 |

480 and 550 are the packing limits in the snow spec. The others are chosen, in order of foot pressure. `load` is 1 walking and 1.1 running.

- Fresh snow at 100 kg/m³ and 0.10 deep gives a walker 0.10 × (1 − 100/480) = 0.0792. A car gives 0.0818. A squirrel gives 0.0545, held to its cap of 0.04.
- Settled snow at 300 kg/m³ and 0.20 deep gives a walker 0.075 and a squirrel nothing.
- Snow at or above ρt gives zero. That is why trodden paths and ploughed streets take no fresh prints.
- Snow 0.60 deep at 100 kg/m³ gives 0.475 before the cap and 0.30 after it.

A mark shallower than 0.003, or on snow shallower than 0.005, is not made. The threshold is chosen because less than 3 mm cannot be seen from the player camera.

Where little snow remains under the print, the ground shows. With `r = D − d`, the ground share is `1 − smoothstep(0.002, 0.006, r)`. For a walker on 100 kg/m³ snow 0.01 deep, r = 0.0021 and the ground shows almost fully. At 0.05 deep, r = 0.0104 and the print is all snow. These limits are chosen.

In snow deeper than 0.15, or at speeds above 3.5 m/s in snow deeper than 0.08, a toe drag of `min(0.20, 0.04 + 0.04 × max(0, speed − 1.4))` joins the front of the print at 30% of its depth. At 1.47 m/s it is 0.043 long and at 5.4 m/s it reaches 0.20. These values are chosen.

A rim of pushed-up snow surrounds each print, 0.25 × d high and at most 0.02, and 0.03 wide. It is chosen, and it is absent when ρ is above 350 kg/m³.

### How snow marks age

Each mark keeps the snow totals at the moment it was made. Its depth now is found from totals, never from a running count, so loading, sleeping or arriving late gives the same answer.

1. **New snow.** `d₁ = d₀ × exp(−A / L)`. `A` is the depth of new snow in metres that fell on that surface since the mark was made. The sources give centimetres on the open lawn, so divide by 100 and multiply by the surface's `catch`, the share of open-sky snow that reaches it. `L` is 0.045 for feet and paws, 0.060 for car and bus tyres, and 0.030 for bicycles, runners and drawn grooves. 0.030 is the groove value in `writing-and-notes`. The others are chosen so wider marks take longer to disappear.
2. **Melting and settling.** The mark is also held to `D_now × d₀ / D_then`, so it never exceeds the cover.
3. **Wind.** For each hour with wind above 6 m/s, density below 200 kg/m³ and air below −2 °C, subtract 0.01. The rate and the wind limit are those of the snow angel in `hobby-winter-play`. The density and temperature limits are chosen, because dense or damp snow does not drift.
4. **Removal.** Remove the mark when it is shallower than 0.003, or the cover is below 0.005.

A walker's 0.0792 print is 0.0407 deep after 0.03 of new snow, and 0.0028 after 0.15, which removes it. A car's 0.0818 track is 0.0496 after 0.03 and is removed after 0.198.

Edges soften separately. Softness is `min(1, A/0.06 + melt/8 mm + rain/6 mm)`, where zero is a crisp tread and 1 is a smooth dimple. Tread detail disappears at 0.5. These values are chosen so that tread is lost before shape.

### Mud

Mud depth is `base × load × softness × wet`, where `wet = clamp((wetness − 0.3) / 0.6, 0, 1)` and wetness comes from `surface-weather-layer.sample`. At wetness 0.3 or less the ground is firm. At 0.9 and above it is fully soft.

Base depths are chosen: person 0.025, car 0.045, bus 0.060, bicycle 0.015, dog 0.012, other animals 0.004. Softness by surface is chosen: dirt, ground and mud 1.0; grass path and unpaved 0.6; lawn, garden, wood and grass sports pitch 0.3; compacted 0.25; fine gravel 0.2; gravel 0.1; pebblestone and paving 0. A walker on soaked dirt leaves 0.025. On a soaked lawn the result is 0.0075, and on soaked gravel 0.0025, which is below 0.003 and makes nothing.

Mud marks lose depth by `exp(−R/12)`, where R is millimetres of rain since the mark was made, and by `exp(−days/7)`. Time below 0 °C does not count, because frozen mud keeps its shape. Both constants are chosen. The bottom of a print in mud is up to 0.2 wetter than the ground around it, so it shines and dries last.

Mud on lawns torn up by spinning wheels belongs to `ground-scars`. When slip is 1.2 or more on a lawn, this item draws only the trench, and `ground-scars` replaces it once built.

### Sand

A person presses 0.020 into dry sand and 0.014 into sand with wetness above 0.4. Dry prints start at softness 0.5 and wet ones at zero. Dogs press 0.010, bicycles 0.018 and geese 0.004. Dry sand loses 0.002 per hour when wind is above 6 m/s. All sand loses depth by `exp(−R/4)` with R in millimetres of rain, and by `exp(−days/3)`. All are chosen.

### Wet footprints

Each shoe holds up to 5 g of water. This follows from one litre per hundred people, which is 10 g per person. On a wet surface each contact moves the shoe halfway toward `5 g × wetness`. On snow it moves halfway toward 5 g if the cover is at least 0.005 deep. It never lowers the amount held. Four contacts per shoe reach 4.69 g.

On a dry floor, one with wetness below 0.35, each contact leaves 35% of what the shoe holds. From 5 g the deposits are 1.75, 1.14, 0.74, 0.48, 0.31, 0.20, 0.13 and 0.086 g. A deposit below 0.10 g is not drawn, so a soaked shoe makes seven visible prints and a pair makes fourteen. That agrees with six to eight steps per sole. The 35% is chosen to give that result.

- **Mats and carpet.** Each contact on a mat removes 55%. The mat shows a faint dark patch only when it receives more than 0.4 g. Three contacts leave 9% of the water. One contact leaves 2.25 g, and the next deposits on tile are 0.79, 0.51, 0.33, 0.22, 0.14 and 0.091 g, so five are visible.
- **Drying.** A print loses 0.0029 g per game second, so 1.75 g lasts 603 s. This matches the longest drying time, 600 s, in the surface spec. The print shrinks from its edge, and its strength is `smoothstep(0, 0.25 g, water)`.
- **Look.** A full print darkens the floor by 0.12 on metal and glazed tile, 0.37 on concrete, stone and asphalt and 0.28 on wood, with roughness 0.18. These are the wet values of the surface item, except the one for tile, which is chosen because glaze absorbs no water. The outline follows the sole tread for the first two deposits, then breaks up into the ball and heel only.
- **Outside.** The same rule applies to dry pavement under a canopy or after stepping off a wet lawn.
- **Paws and wheels.** A paw holds 0.6 g and a bicycle tyre 6 g per wheel, chosen. A car tyre leaves a wet strip for 12 m into a dry garage, chosen.

Wet prints do not make the floor slippery. `surface-weather-layer` keeps its own wetness, and `ice-and-snow-footing` decides slipping.

### Repeated tracks

A 0.5 m cell holds at most 12 separate prints. When a thirteenth arrives, the oldest merges into one trampled patch for that cell, whose depth is the mean of the merged prints. The patch is uneven, so a busy corner looks trodden. Where prints overlap, the newest wins and the older one is cut away beneath it.

After each final contact off a street or path, call `press(cells, share)`. The share is mark area divided by the 0.25 m² cell. One 0.0245 m² adult print has a share of 0.098. The snow sample always returns a `row`. Do not call `press` when it also returns a `street`, or when `row` is 1–3, 5–7 or 9–13, because the snow item already counts ordinary foot or wheel traffic in those rows. Rows 0, 4 and 8 are untrodden ground, where `press` is right.

### Following a trail

Every mark stores its actor, sole, size, heading, side, gait and time. The player sees these only as shape, spacing and softness.

Trails must be complete. Any caller that moves a resident without a live body supplies a **route record** through `route`, holding the polyline, start time, speed, sole and seed. When a camera comes within 700 m, the record becomes prints at the gait's step length, with a sideways offset of ±0.109 and seeded variation of up to 0.03 along and 0.015 across. They are the same prints every time. The trail begins and ends at real endpoints: a path, a door or the person. A resident entering a building while carrying water continues as wet prints inside.

A route record and a live body must not both mark the same steps. For a resident in `crowd.selected`, this item writes the record itself: when the body is released it opens a record at the last plant, extends it with the resident's position each update, and closes it when planting resumes. If the resident leaves `crowd.selected`, the record ends at the last known position. Prints already made stay.

This item does not send extra residents over lawns, and none crosses one today. Until `navigation` or another item sends somebody, a stranger's trail appears on mapped paths under snow or mud, and across a field only through a `route` call. Milestone 6 is shown with the test route.

## States and edge cases

A mark moves through these states: **forming** (planted), **final** (lifted), **ageing**, **merged** and **removed**. Only final marks are saved, reported or returned by queries.

- **Order in a frame.** `src/main.ts` calls `host.update`, then places solved cars, then finishes the residents' and player's poses, then renders. Plants and solved car positions therefore arrive after this feature's update. The marker listener only queues the plant. The next update turns it into a mark, so a print appears one frame after contact, while the shoe still covers it. `host.update` does not run while the game is frozen, on a snap or at a zero step.
- **Bodies come and go.** `subscribeBody` throws on a released body, and `releaseBody` drops its listeners. No event announces a new body. Each update, compare the exported `populations` with the bodies already subscribed, subscribe to each new body and generation, and forget released ones. Listeners also receive layer events. Accept only `plant`, `lift` and `lost` for feet; a `lost` event with a `token` belongs to a layer and is ignored. The first fit after a reset emits nothing, so a trail may start one step late.
- **Time.** A resident's marker time is that resident's own animation time, not the game clock. Stamp every mark with `game-clock` `now().instant`, in milliseconds.
- **Interrupted step.** If a foot is lost or the actor is teleported, finish the mark at its present depth and start a new trail. Never draw a strip across the gap. A wheel strip also breaks after a move of more than 1.5 m in one update, or when load is zero.
- **Airborne.** A jump leaves a gap. A car in the air leaves no track until it lands.
- **Slopes and edges.** A mark follows the triangles below it. If part of the sole hangs over a curb, stair or wall, cut the mark at that edge. A contact with no walkable surface makes no mark.
- **Floors, walls and doors.** Marks belong to a level and an owner surface. A print on an upper floor never appears below it. Glass and walls hide marks as they hide the floor. Doors do not move or erase marks. A mark on a moving vehicle, lift or escalator is not made. The marker's `part` is always `ground`, so take the level from the player's or resident's own level.
- **Built floors.** The ground index has no indoor floors, and a floor built in code can lie above the walking height. In the Westmount office lobby the walking height is −0.440, but the tiles are drawn at −0.395 and the mat top at about −0.381. A print at the walking height would be hidden. For wet prints, cast a ray down from 0.3 above the contact to 0.3 below it against the drawn floor meshes, once per contact, and lay the print on the first upward face. The volleyball beds are the same case: their sand is drawn 0.018 above the fixture height, with dents to 0.023 and lines at 0.035. If the ray finds nothing, use the contact height.
- **Water.** No marks are made in water deeper than 0.01 m, in `ctx.ground` water areas, or on ice. On snow-covered ice the snow rule applies.
- **Shelter.** Snow totals come from the surface, so prints beneath a canopy fill more slowly or never.
- **Clearing.** When a plough, shovel or blower clears a cell, the snow item will notify its `subscribe` listeners with kind `clear`, the streets and the bounds. Remove snow marks there. Marks beside the cleared strip stay, cut at its edge.
- **Destroyed ground.** `groundChanged` gives only a revision and tile ids. For each mark in those tiles, read the ground again, reattach it if the height moved by 0.05 or less and remove it otherwise. A tile that is unloaded reads as null, which is not a change, so keep its marks.
- **Thaw and refreeze.** Marks shrink with the cover. Refreezing stops the loss but does not restore depth.
- **Change of ground.** When snow melts off a mud print made earlier, the mud print shows again if it still exists. Snow and mud marks at one place are separate records.
- **Seasons.** With no snow, mud, sand or water, there are no marks and no draws.
- **Reload.** Save the 8,192 most important final prints and 4,096 strip points. Rank the player's own marks from the last 24 game hours first, then marks nearest the player, then newest. Use 15 bytes per print and 12 per point, which is 172,032 bytes, or 229,376 characters in base64. Route records are saved with up to 256 entries of 160 bytes, a further 54,614 characters. A print's 120 bits hold x and z (21 each, in centimetres from the map origin, ±10.4 km; streets run from −1,757 to 3,835 east and −2,985 to 2,166 south), second made (28, from 1 January 2026, enough for 8.5 years), depth in 0.5 mm steps or water in 2 mg steps (10), heading (8), shape (6), size (5), level (4), trail (14) and side (1), with 2 spare. A strip point's 96 bits hold x, z, second, depth, shape, trail (6) and three break and tread flags, with 1 spare. Round each mark to these values when it becomes final, so a reload changes nothing. Totals at the time of making are looked up again from the second.
- **Storage.** The feature needs `version`, `accepts` and `save()`, and calls `ctx.checkpoint()` at most every 10 s (chosen) while marks have changed. A full or refused browser store throws nothing. `save-state` reports it as `pending` or `unavailable` through `snapshot(id).status` and `watch(id, fn)`. Depend on `save-state`, keep playing, and copy that status to `stats().fault`. Do not retry with fewer marks, because the next checkpoint tries again.
- **Bad save.** `accepts` checks only the outer shape. Skip a damaged record and keep the rest. If `accepts` returned false, `save-state` would protect the old record as `corrupt` and never write over it, so no later mark would be saved.
- **Capacity.** The world holds 65,536 prints, 32,768 strip points and 2,048 route records. When full, remove the oldest farther than 700 m from every camera. If none is that far, merge the oldest in the fullest cell. Never remove a single visible mark while it can be merged.
- **Loading failure.** An error in `setup` stops every feature and the map, so `setup` must not wait for the shape texture or throw when it is missing. An error in `update` releases this feature and those that require it. Load the texture after `setup` returns. If it fails to load, record marks but draw plain oval relief from a formula, and try again after 10 s, 30 s and 90 s. When it arrives, change over while the camera is moving faster than 1 m/s or after 20 s, whichever is first.
- **Late results.** Each load and route expansion carries a generation number. Discard any result from an earlier generation. `teardown` unsubscribes, frees textures and buffers, and leaves the other features running.
- **Paused clock.** No ageing occurs and the drawn marks do not change.
- **Player movement.** Marks never slow, trip or stagger anyone, and they are not collision.

## Interfaces

Put the code in `src/things/footprints-and-tracks/`. `thing.ts` exports the feature with id `footprints-and-tracks`.

### Provided

| Call | Result |
|---|---|
| `stamp({shape, x, z, level, heading, size, load, actor, time})` | adds one print; returns an id or a reason such as `firm`, `bare`, `water` |
| `strip(owner, {shape, width, load, actor})` | returns `{add(point, state), end()}` for wheels and runners |
| `route({id, path, level, speed, sole, seed, start})` | adds or extends a route record; the same `id` never makes a second trail |
| `print({outline, depth, instant, owner, fill})` | adds a custom outline of up to 64 points and 3 × 3 m; `fill` is `exp` or `subtract` |
| `groove(regionKey, polyline, width, depth)` | adds a drawn line for `writing-and-notes` |
| `clear(bounds, owner)` | removes marks, or only that owner's marks |
| `marks(bounds, {kinds, since})` | up to 512 final marks, newest first |
| `trail(id)` | the ordered marks before and after one mark, up to 256 |
| `nearest(point, radius)` | kind, sole, size, heading, gait, age and softness, without the actor |
| `wet(actor)` | grams held by each shoe |
| `register(kind, look)` | adds a deposit such as mud, salt or powder to carried prints |
| `subscribe(owner, fn)` | `trackAdded` with polygon and depth, `trackRemoved`, `trackMerged` |

An unknown `shape`, `fill` or unregistered `kind` throws an error that names it, so a misspelling cannot pass unnoticed. `register` refuses a kind that is already taken.

Listeners run at the end of the update that made the mark, with all of that update's events in one frozen list. An error in one listener is caught and does not stop the others. A slow listener would still delay the frame, so a listener must only queue work. `stats()` reports each owner's longest call, and a call over 0.5 ms (chosen) is logged once per owner.

### Used, with fallbacks

- **`snow-cover-accumulation`** is not built. Use its `sample`, `press`, `totals` and `subscribe` when present. Until then, take depth from `surface-weather-layer.sample().snowDepthM`, use density 100 kg/m³ and `catch` equal to the sample's exposure, and take new snow (`newSnowCm`, centimetres) and rain (`liquidMm`) from `weather-system.effectiveTotals(from, through, snapshotOverrides())`. `between` only lists weather segments. The layer's own estimate stops at 0.05, where a walker's print is 0.0396 deep, but a live measured depth or an environment pin passes through up to 20 m. Do not call `press` in the fallback.
- **`surface-weather-layer`** is built. Use `sample` for wetness, class, family, exposure, normal and level, and `subscribe` for revisions, one listener per owner. Away from a known ground face `sample` returns null unless it is given `normal` and `part` or `surface`, so pass those indoors. Inside, wetness is 0. Do not use `correct`, which edits whole 0.5 m pieces.
- **`vehicle-handling-physics`** is not built. Use its `read(handle).wheels` when present. Until then `Cars.wheels(car)` gives index, load, compression and contact point, but no slip, and an empty list for a car the solver does not own. So slip is zero and a smooth trench comes only from the test `car` for now. For traffic, place wheels at ±1.36 along and ±0.8 across the car's pose, as `Cars.attach` does. For buses take the wheel positions from `src/buses.ts`.
- **`character-animation`** is built. Its spec promises heading, footwear and sole outline, but the current `Marker` has `actor`, `generation`, `time`, `sequence`, `side`, `type`, `landing`, `part`, `cause` and `position`, with optional `token` and `cycle`. Read heading through `readPose` and use this item's soles. `footwear` owns the later `sole(actor)` hook.
- **Bicycles.** `bicycle-riding.read` will give pose, wheel heights and locks but no contact points. Work these out from the pose: ±0.53 along it for riders in `src/trail.ts`, and in `src/cycles.ts` ±0.57 for the bicycle and ±0.745 for the motorcycle. Trail riders are switched off whenever there is snow or wetness, so they leave no snow or mud lines today.
- **Animals.** Subscribe to each rig's `on('plant', fn)` when `animal-rigs-and-locomotion` exists; the hook belongs to a rig, not to the service. Until then read the paw objects of the three present sources: `src/dog-walk.ts` (at most two dogs, one on mobile, within 42 m), `src/pet-walk.ts` (the player's dogs) and `src/park-dogs.ts` (two dogs). Call it a plant when the paw's horizontal speed falls below 0.05 m/s (chosen). Dog slots are reassigned every tick, so key each paw by slot and owner and restart when the owner changes.
- **Ground.** Use `ctx.ground.surfaces.groundAt` for height, triangle and level outdoors. It is null for unloaded tiles and does not cover room floors.
- **Weather.** Use `weather-system` for rain and temperature and `wind-field.sample(p).speed` for wind.
- **Off-screen routes.** `offscreen-city-simulation` is built but moves only service vehicles, and `navigation` offers no list of resident walks. Neither supplies a route today, so `route` is the hook. Make no trail without one.

### Who uses this item

- **`hobby-winter-play`** draws and saves its snow angel itself, as its spec says. It may later use `print` with `fill: 'subtract'` and `clear(bounds, owner)`; its own fill rule then still decides. A snowman or fort that covers marks calls `clear`.
- **`writing-and-notes`** calls `groove` and listens to `trackAdded` to cut strokes. Its rule decides how a stroke ages. The constant is the same 0.030.
- **`ice-and-snow-footing`** owns slowing and slipping. Fresh snow's footprints come from here.
- **`plowed-banks-and-windrows`** owns banks. It may call `stamp` for prints on a bank surface once the bank is walkable.
- **`mud-and-dust`** and **`slush-and-dirty-snow`** call `register` for mud and salt carried onto pavement. Until they exist, only water is carried.
- **`vehicle-effects`** owns skid marks on pavement, spray and smoke. This item owns relief in snow, mud and sand. When both could draw at a place, relief is drawn if a mark was made, and the skid mark otherwise.
- **`fire-extinguisher-use`** residue above 10 g/m² takes prints through `register('powder')`.
- **`rabbits`** and other animal items need only emit plants.
- Police items may use `nearest` and `trail`. The result describes a shoe, never a name. Nothing in the built `perception` service reads marks, and residents do not notice, remember or gossip about them.
- **`surface-footstep-foley`** owns sound and **`ground-material-behaviour`** owns how ground feels. Neither needs data from here. This item may later take `onStep` and `onTyre` from the latter.

The existing game draws no footprints, so nothing is deleted. The small fixed dents in the volleyball sand in `src/west-volleyball.ts` stay as background wear. `trail` in `src/main.ts` means the cyclists' ride and is unrelated. The new saved value is `waterloo.thing.1.footprints-and-tracks`.

### Test controls

None of these exists yet. Milestone 1 adds a `tracksQA` getter to the `walk` object in `src/main.ts`, beside `surfaceWeatherQA`, and each later milestone adds the controls its checks name. `walk.tracksQA`, present only with `?qa` on localhost, offers:

- `reset()` removes every mark and forced value and sets the seed to 1.
- `force({depthM, density, wetness, floorWetness, sand})` replaces surface samples for this item only. It does not change the visible weather, so checks also set the weather and pin the visible snow.
- `api`, the calls under Provided.
- `stand({id, x, z, heading})` adds a standing test body. It is outside `crowd.selected`, so it cannot be talked to, and it is gone after a reload.
- `drive({x, z, yaw})` adds one solved car, made as `tools/things/physics-and-ragdoll/cars.mjs` makes its sedan, and seats the player with `drive.enter`.
- `walker({id, path, speed, height, sole, water, waterFrom, seed})`, `dog({id, path, speed, size})`, `bike({id, path, speed})` and `car({id, path, speed, locked})` place marks along a path without needing the actor. The first foot plants at the path's first point, and feet alternate starting with the left. `water` replaces natural pick-up: both shoes stay dry until `waterFrom` metres along the path and hold that many grams there.
- `advance({snowM, rainMm, hours, wind, celsius, meltMm})` changes totals and this item's time.
- `list(bounds)`, `profile(id)`, `stats()`, `events()`, `detail('full'|'auto'|'off')`, `save()`, `load()`, `fault('texture'|'storage')`, and `ready`, a promise resolved when every visible mark is drawn. `save()` also keeps the forced and advanced values, and `load()` restores them.

Register the same controls as fixtures with `registerCapture('footprints-and-tracks', …)`, which works only in the capture harness.

## Coverage

Marks appear everywhere on the map that a foot, paw or wheel touches soft or wet ground, in Waterloo and Kitchener alike. The rules contain no city names or place lists.

- **Snow** covers every outdoor surface that the snow item covers. The current map has 288 grass areas (1,677,489 m²), 85 pitches (143,467 m²), 51 woods (546,861 m²) and 370 car parks (671,062 m²).
- **Mud and loose ground** come from the `surface` field of street records. A script over `public/assets/campus.json` printed these soft records: foot/dirt 30, foot/ground 14, foot/grass 21, foot/unpaved 2, foot/sand 4, foot/compacted 42, foot/gravel 13, foot/fine_gravel 16, foot/pebblestone 1, service/mud 1, service/unpaved 1, service/gravel 6, service/compacted 3, service/fine_gravel 1, aisle/dirt 1, aisle/gravel 5, aisle/compacted 2 and bike/compacted 1. That is 164 of 7,344 records and about 13.0 km of 365.1 km. Lawns and gardens add the lawn rule.
- **Sand** is the three beds in `src/west-volleyball-plan.ts` (163.5, 277.7 and 1,114.6 m²), the Silver Lake coves in `src/park-lake-plan.ts`, and the four foot/sand paths.
- **Wet prints** work on every indoor floor. The map has 127 rooms, 98 of them with recorded entries, plus lobbies built in code such as the Westmount office lobby.

At start-up, build a 4 m lookup grid from the soft street records and sand shapes, because ground samples do not tell dirt from lawn. When `unpaved-ground` provides surface types, use those first. New map areas are covered once their street records load.

## Art direction

**Silhouette.** A print must read as a shoe from the player camera at 5 m. The heel is rounded, the waist narrow, the ball wide. Walls slope at 70° in fresh snow, 80° in wet mud and 34° in dry sand, which is close to sand's natural slope. All three are chosen.

**Drawing method.** Draw every mark as a ground-following patch with real relief inside it. A flat decal is not acceptable. Each print patch is a 3 × 3 grid of vertices, 8 triangles, cut where the ground triangle changes and lifted by polygon offset, not by height. The fragment shader steps through the height texture along the view direction, so near walls hide far floors, then steps toward the sun for the shadow inside the print. Use 12 steps within 12 m, 6 steps to 25 m, and none beyond that, where the relief is under a pixel. Blend each change over 3 m.

**Colour.** The patch changes the light already on the ground instead of painting its own colour. It outputs the ratio between the light leaving the pressed surface and the light leaving flat ground, so it always matches the snow, soil or floor around it. The scene is drawn to a linear floating-point target, so use blend factors `DstColor` and `SrcColor` and output half the ratio. This gives ratios from 0 to 2, and 1 leaves the ground unchanged. Fade the ratio toward 1 by the same haze the ground uses.

The ratio includes direct sun on the relief's normal, the shadow inside the print, sky light and albedo:

- Open sky at the floor of a mark is `V = 1 / (1 + 1.2 × depth / width)`. This is chosen.
- Light bouncing inside a bright print raises it to `V / (1 − a × (1 − V))` for ground colour `a`.
- For a print 0.0792 deep and 0.11 wide, V is 0.536. With the snow colour (0.89, 0.92, 0.96) the result is 0.913, 0.935 and 0.967, which is a soft blue. In dark soil with a = 0.10 it is 0.562. At zero depth it is 1 in every case.

Where the ground share is above zero, multiply by ground colour over snow colour, using 0.10 for asphalt, 0.35 for concrete, 0.12 for lawn and 0.10 for soil. These are chosen mean values. Wet surfaces add the reflection difference between roughness 0.18 and the ground's own roughness.

**Samplers.** The patch has its own material and uses at most four texture units: the shape array, the sun shadow map, the detail normal and the sky light. It adds none to the terrain material.

**Overlaps.** Each print carries the ids of up to three newer overlapping prints and discards its own pixels inside them. With more than three, the older print merges into the trampled patch. This avoids double darkening.

**Shape texture.** One array of two layers, 2048 × 2048 each, two channels (height and mask), made by a Blender script in `tools/things/footprints-and-tracks/` and exported to `public/assets/things/footprints-and-tracks/`.

- Layer 1 holds prints in cells of 256 × 512. That is 8 columns × 4 rows = 32 cells. The 12 soles, 1 bare foot, 14 animal shapes (dog, cat, fox, coyote, raccoon front and hind, rabbit front and hind, squirrel front and hind, goose, crow, deer, plain hoof) and 1 trampled patch use 28 cells, leaving 4 spare. The longest sole, 0.333, fits in a cell 0.36 long, at 0.70 mm per pixel. Left feet are mirrored right feet.
- Layer 2 holds eight strips 256 wide and 2048 long, and 8 × 256 = 2,048. They are car winter, car all-season, bus, bicycle town, bicycle knobbly, sled runner, smooth trench and soft groove.
- Compressed to one byte per pixel (BC5, EAC RG11 or ASTC 4 × 4, through the asset pipeline), with mipmaps: 2 × 2048 × 2048 × 1.333 = 11.2 MB. The uncompressed fallback is 22.4 MB. The download limit is 3 MB.

**Budgets at the worst case.**

| Part | Most visible at once | Triangles | Draws |
|---|---|---|---|
| Near prints, outdoor | 4,096 × 8 | 32,768 | 1 |
| Near strips, 0.5 m pieces | 2,048 × 8 | 16,384 | 1 |
| Distant trail ribbons | 4,096 × 2 | 8,192 | 1 |
| Indoor wet prints | 512 × 8 | 4,096 | 1 |
| **Total** | | **61,440** | **4** |

Vertex buffers use at most 2 MB, and stored records 32 bytes × 65,536 prints = 2.1 MB plus 0.8 MB for strips. Added frame time is at most 0.8 ms on Ralph at 960 × 540, chosen below the 1.0 ms of source 1. CPU time is at most 0.3 ms per update with 45 walking bodies, chosen. None of these limits has been measured. Before milestone 1, measure frame time, draws and triangles in the view of check 24 without this item.

**Distance.** Within 60 m, draw each print. From 50 to 70 m, blend to ribbons that carry the average ratio of the prints they replace. A walker's ribbon ends at 700 m. There the 0.11 m line is 0.08 pixels wide at 540 lines and a 56° view, and at 35% coverage and 15% contrast it changes a pixel by about 1/255. A car's pair of bands ends at 3,000 m, where the change is about 3/255. Marks fade over the last 200 m. If more than 4,096 prints are within 60 m, bring the ribbon distance closer for the oldest first.

**Reference asset.** Render the walker's print beside the art-reference-set campus bench. Until that is approved, use `campus-bench.glb`, labelled provisional.

## Milestones

```json
[
  {"title":"Footprints pressed into snow","goal":"The player and visible residents leave relief footprints in snow, placed by their planted feet, with depth from snow depth and density, twelve sole patterns, correct light and overlap, and the walk.tracksQA controls."},
  {"title":"Prints age, fill in and survive a reload","goal":"Snow prints soften and fill from new-snow totals, shrink with melt and wind, vanish when cleared, merge into trampled patches when crowded, and return in the same state after a reload."},
  {"title":"Mud and sand","goal":"Dirt paths, soaked lawns, beaches and volleyball courts take prints whose depth follows wetness and softness, with rain, drying, frost and wind changing them."},
  {"title":"Paw prints, bicycle lines and tyre tracks","goal":"Dogs, bicycles, cars, buses and sled runners leave their own prints and continuous strips, with tread tied to distance rolled, separate rear tracks on turns and smooth trenches under locked wheels."},
  {"title":"Wet footprints on indoor floors","goal":"Shoes and paws pick up water outside and leave fading wet prints on lobby floors, mats remove most of it, and each print dries in game time."},
  {"title":"Trails that can be followed","goal":"Every resident whose route crosses soft ground, on or off screen, and every supplied route record leaves one complete trail from start to end, with queries for other items and no change between visits."},
  {"title":"Whole map, distance and shared hooks","goal":"Marks work across every loaded surface in both cities, stay visible without steps to their distance limits, meet the budgets, and serve the custom outline, groove, clear and carried-deposit hooks."}
]
```

## Acceptance checks

These checks were worked out from code and map data. **None has been run.**

Common rules. East is x and south is z, in metres. Yaw 0 looks north, and positive pitch looks down. Camera heights are above `groundAt` at the camera's own x and z, resolved by the fixture. Fixed cameras use a 56° vertical view and 960 × 540 at scale 1. Set the date, weather and seed through the capture case fields `when` (for example `2027-02-01T13:00:00-05:00`, and `-04:00` in April and July), `sky` and `seed: 1`. Replacing `Date.now` alone does not set the game clock. Wait for `walk.things.ready`, call `walk.freeze()` and `await walk.streaming.drain()`, then `walk.tracksQA.reset()`, and wait for `ready` before capturing. In checks with key presses, advance with the case's ticks. Set a fixed camera after the update and before the render.

The **field** is Playing Field 7, a mapped grass pitch at Columbia Lake around (−690, −640). Its ground slopes gently between 15.5 and 16.5. A script over the map data found no street, fence, tree, building, car park or paved area within 58 m of (−683, −647). The **field setup** is 1 February 2027 at 13:00, weather Snow, `walk.environmentQA.replacePins('tracks', {snowDepthM: 0.10})`, `force({depthM: 0.10, density: 100})`. The **field walker** is `walker({id:'a', path:[[-690,-610],[-690,-670]], speed:1.473, height:1.75, sole:'winter boot', seed:1})`.

1. **Milestone 1, player camera.** Field setup and walker. Place the player at (−690, −606), yaw 0, pitch 0.19. Expect 75 prints, because 60 / 0.81 = 74.07 and the first is at zero. Each `profile` gives depth 0.0792 ± 0.001 and length 0.299 ± 0.003. In the image, left and right prints alternate, heels point toward the camera, and print floors are bluer than the snow beside them and never black.
2. **Milestone 1, real steps.** Field setup, no walker. Place the player at (−690, −610), yaw 0. Hold W for 8 s without Shift, recording from a fixed camera at (−680, −618), height 3, yaw 1.57, pitch 0.3. At 1.93 m/s that is about 15 m and 19 prints. Record the markers with a second `subscribeBody` listener. Expect one print for each `plant`, no later than the next update. Each print's pivot lies within 0.02 of the marker position, and no print moves after `lift`.
3. **Milestone 1, wide view.** Field setup and walker, camera at (−690, −590), height 20, yaw 0, pitch 0.5. The view centre meets the ground near z = −626.6 (20 / tan 0.5 = 36.6). Expect one continuous dotted line with no gap and no patch edge visible.
4. **Milestone 1, edge cases.** At the field, repeat the walker with four forced states and read `profile`: depth 0.01 at 100 kg/m³ gives 0.0079 with a ground share above 0.95; depth 0.60 at 100 gives 0.30; depth 0.20 at 480 gives no prints and reason `firm`; depth 0.004 gives no prints and reason `bare`.
5. **Milestone 1, relief.** Field setup and walker, but weather Clear, because Snow hides the sun. Use two cameras at height 1.6 and pitch 1.0, at (−690.6, −627) and (−689.4, −627), both yaw 0. The near side wall must cover a different part of the print floor in each image. The sun is almost due south and 29° high, so the heel wall must shade the heel end of the floor for about 0.0792 / tan 29° = 0.14.
6. **Milestone 2, fill.** Field setup and walker, camera at (−690, −608), height 1.6, yaw 0, pitch 0.5. Call `advance({snowM: 0.03})`. Expect depth 0.0792 × e^(−0.667) = 0.0407 ± 0.001 and softness 0.5, with no tread visible. Then call `advance({snowM: 0.12})`. The total is 0.15, the depth would be 0.0028, and `list` is empty.
7. **Milestone 2, wide view.** Field setup and walker `a`. Call `advance({snowM: 0.03})`, then add walker `b` with path [[−720,−640],[−660,−640]] and the same speed. Use the camera from check 3. `b` must look clearly sharper and darker than `a`, and where they cross, `b` must cut through `a`.
8. **Milestone 2, player camera and reload.** Field setup and walker, `advance({snowM: 0.01})`, player as in check 1. Capture, call `save()`, reload the page in the same browser profile, repeat the setup without `reset()`, `force`, walker or `advance`, call `load()`, wait for `ready`, and capture again. `list` must be identical, and the images must differ by at most 2/255 at every pixel inside the prints.
9. **Milestone 2, clearing, wind and crowding.** Field setup and walker. Call `advance({hours: 3, wind: 8, celsius: -6})` and expect 0.0792 − 0.03 = 0.0492 ± 0.001. Call `api.clear` for x −691 to −689 and z −640 to −630, and expect no print centre inside it and unchanged prints outside. Then send 20 walkers on the same path with seeds 1 to 20. No 0.5 m cell may list more than 12 prints, and `trackMerged` must have fired.
10. **Milestone 3, mud, player camera.** The mud service track runs from (−36.03, −375.19) to (−165.33, −312.11). Set 20 April 2027 at 13:00, weather Rain, `force({depthM: 0, wetness: 1})`. Use a walker from (−91.69, −348.04) to (−109.67, −339.27) at 1.473 m/s. Put the player at (−91.69, −348.04), yaw 2.025, pitch 0.3. The path is 20.0 long, so expect 25 prints, each 0.025 deep, with a wet shine at the bottom.
11. **Milestone 3, sand, wide view.** The north volleyball bed is centred at (−718.10, −539.71). Set 15 July 2027 at 13:00, weather Clear, `force({depthM: 0, wetness: 0})`. Use a walker from (−717.53, −545.51) to (−713.25, −536.47), 10.0 long. This line is 3 m beside the net, whose posts and mesh block the middle of the court. Use a camera at (−720.96, −552.74), height 5, yaw −2.699, pitch 0.45. Expect 13 prints 0.020 deep with slumped edges, and none hidden under the drawn sand, which lies 0.018 above the fixture height. Repeat with wetness 0.6 and expect 0.014 with crisp edges.
12. **Milestone 3, edge cases.** On the mud track, wetness 0.3 gives no prints and wetness 0.6 gives 0.0125. After a print at wetness 1, `advance({rainMm: 12})` gives 0.025 / e = 0.0092. At the field with no snow and wetness 1, the lawn gives 0.0075.
13. **Milestone 4, player camera.** Field setup and walker. Add `dog({id:'d', path:[[-689,-610],[-689,-670]], speed:1.473, size:'large'})` and `bike({id:'b', path:[[-692,-610],[-692,-670]], speed:4})`. Put the player at (−690, −606), yaw 0, pitch 0.19. Expect paw prints 0.0762 deep (0.10 × (1 − 100/420)) in four-foot sets, and one bicycle line 0.038 wide and 0.0808 deep with no gaps.
14. **Milestone 4, wide view of a turning car.** Field setup. Use `car` on a 20 m straight from (−700, −620) to (−700, −640), then a quarter circle of 10 m radius centred on (−690, −640), at 5 m/s. Camera at (−690, −612), height 20, yaw 0, pitch 0.6. The path is that of the front axle's middle, and the rear axle trails it. Expect two bands 1.6 apart on the straight and four on the curve. Over the last 3 m of the curve the outer rear track lies 0.350 ± 0.03 inside the outer front one and the inner rear 0.411 ± 0.03 inside the inner front one. Depth is 0.0818 ± 0.001.
15. **Milestone 4, edge cases.** Repeat the car's straight with `locked: true` and expect a smooth trench with no tread. Move a strip's owner 5 m in one update and expect two strips with no line between them. Set density 550 and expect no strip.
16. **Milestone 4, player drives.** Field setup. Call `drive({x: -690, z: -610, yaw: 0})`, which seats the player in a stopped car facing north. Hold W for 4 s, release for 2 s, with the normal following camera. All four wheels must leave tracks that start under the tyres and stay in contact with them. Report frame captures at 1, 2, 3 and 4 s.
17. **Milestone 5, player camera.** At the Westmount office lobby, set 1 February 2027 at 13:00, weather Snow, `force({floorWetness: 0})`. Use a walker with path (372.94, 1011.36), (377.99, 1007.26), (380.99, 1010.96), `water: 5, waterFrom: 3.87` (the mat's near edge), speed 1.473. This lobby is built outdoors on level `ground`, so there is no room to load. The path is 6.50 + 4.76 = 11.26 long, giving 14 plants. Contacts 6 and 7 fall on the entrance mat, one per shoe, and 8 to 14 on tile. Expect seven visible tile prints with water 0.79, 0.79, 0.51, 0.51, 0.33, 0.33 and 0.22 g, all drawn on the tile at −0.395 and not at the walking height, −0.440. Put the player at (378.77, 1005.68), `walk.chase.distance = 2.7`, yaw −2.460, pitch 0.35, beside the line so that it is not hidden. Each tile print must look fainter than the one before the previous one.
18. **Milestone 5, wide view and drying.** Continue from check 17 with a camera at (383.86, 1008.62), height 2.6, yaw 1.6, pitch 0.45. Call `advance({hours: 0.025})`, which is 90 s. The last print must be gone, because 0.216 / 0.0029 = 74.5 s, and six must remain. After a total of 280 s none remains, because 0.788 / 0.0029 = 271.6 s.
19. **Milestone 5, edge cases.** Repeat check 17 with `water: 0` and expect no wet prints. Repeat with `floorWetness: 0.5` and expect none, because the floor is already wet. Then reset, force depth 0.10 and dry floors, place the player at (371.78, 1012.30), yaw −0.889, and hold W for up to 8 s until x reaches 377.9, through the accessible sliding door. Expect prints only where feet planted, none on the wall, door or glass.
20. **Milestone 6, follow a stranger.** Field setup. Call `api.route` from (−690, −610) by (−700, −640) to (−670, −665) at 3.5 m/s with sole `runner`, 70.7 long and started 60 s earlier, and `stand` at the end. No real resident crosses this field. Start the player at (−690, −606), yaw 0. Steer along the prints with W and the mouse for up to 60 s. The player must reach within 2 m of the resident using only the prints. The prints must be about 1.17 apart, against the player's 0.81.
21. **Milestone 6, same trail every visit.** Using the route in check 20, record `list`, travel to (46, 44), 1,005 m away, wait until `stats()` shows no expanded route, and return. `list` must be identical. Then move a camera at yaw 0, always aimed at (−690, −640), from z = 260 and world height 200 to z = −620 and height 20 in 30 s. In 30 evenly spaced frames, `detail('full')` and `detail('auto')` must agree within the limits of check 23.
22. **Milestone 6, wide view and queries.** With the same route, camera at (−685, −585), height 30, yaw 0, pitch 0.55. The line must be unbroken from start to end. `nearest([-690,-610], 1)` returns sole `runner`, gait and age with no actor or name, and `trail` returns marks in time order.
23. **Milestone 7, distance.** Field setup, walker and the car from check 14, camera at (−690, −540), world height 75.1, yaw 0, pitch 0.54. World height is used because the Field House stands below this point. Capture with `detail('full')` and `detail('auto')`. The mean difference must be at most 1/255, 99.9% of pixels within 6/255, and no connected group larger than 4 pixels above 8/255. Repeat from (−690, −340), world height 195.4, same angles; 180 / tan 0.54 = 300 keeps the centre at z = −640.
24. **Milestone 7, performance.** In a normal `?qa` page, because the harness replaces `performance.now`, and in a browser started without the frame-rate limit, because 60 Hz pacing would hide 0.8 ms. Field setup, with the date and weather set by `walk.clockQA.pin(instant, 'Snow')`, place 55 parallel walkers 1 m apart from x = −717 to −663, giving 55 × 75 = 4,125 prints. Use the camera from check 3. Alternate `detail('off')` and `detail('auto')` in five 10 s runs each. Median frame time may rise by at most 0.8 ms, draws by at most 4 and triangles by at most 61,440. `stats()` must show textures at 11.2 MB or less compressed.
25. **Milestone 7, player camera and hooks.** Field setup, player at (−690, −606), yaw 0, pitch 0.3. Through `api`, call `print` with a 1.8 × 1.6 oval at (−690, −610), depth 0.08 and `fill: 'subtract'`, and `groove` with a 2 m line 0.04 deep beside it. After `advance({snowM: 0.03})` expect 0.05 and 0.04 / e = 0.0147. `clear` with the first owner removes only the oval.
26. **Milestone 7, edge cases and coverage.** `fault('texture')` must show plain relief, continue play, and recover. `fault('storage')` makes the store refuse writes and must show the `save-state` status in `stats().fault` without stopping play. `api.stamp` with shape `nonsense` must throw. Then run a script that places one contact at the middle of each soft street record, three volleyball beds and two coves with depth 0 and wetness 1. Report the count per surface. The 24 gravel records and one pebblestone record must give `firm`. The other 139 and the five sand areas must give a mark, or be listed with a reason such as `water`.

## Out of scope

- Snow depth, density, melting, trodden paths and wheel lanes on trafficked streets: `snow-cover-accumulation`.
- Slipping, slowing and wading: `ice-and-snow-footing`. Tyre grip: `winter-driving-traction` and `vehicle-handling-physics`.
- Banks and cleared paths: `plowed-banks-and-windrows`. Brown slush and salt: `slush-and-dirty-snow`.
- Mud sticking to shoes and tyres, and its marks on pavement: `mud-and-dust`. The look of loose ground: `unpaved-ground`.
- Torn lawns and lasting damage: `ground-scars`. Skid marks on pavement, spray and smoke: `vehicle-effects`.
- Footstep sound: `surface-footstep-foley`. Shoe choice and sole wear: `footwear`.
- Snow angels, snowmen and written words: `hobby-winter-play` and `writing-and-notes`, which use the hooks here.
- Animals and where they go: their own items. Prints in wet concrete: `writing-and-notes` owns the concrete's state and may call `print`.
- Police use of tracks as evidence: the police items, through `nearest` and `trail`.
