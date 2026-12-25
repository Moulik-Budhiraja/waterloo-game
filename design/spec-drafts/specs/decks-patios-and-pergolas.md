# Back decks, patios, pergolas and gazebos

## Summary

Many houses on the map gain a usable platform behind them: a wood or composite deck with stairs, or an interlocking stone patio. Some of these also carry a pergola, a sunroom or a roof, or have a gazebo beside them. City building permits decide the form and size wherever a record matches a house. Elsewhere a repeatable draw decides, fitted to the real yard and slope. The player can climb the stairs, lean on a rail, walk under a tall deck, wait out rain under a roof and enter a sunroom. On warm evenings some people are already out there. This item owns the platforms and the structures on them. Furniture, barbecues, lights, hot tubs and parties belong to other items, which attach through the hooks listed here.

## References

All sources were read on 24 December 2026. Pages marked "summary" were read only as search results, so open them before relying on a disputed value.

**Rules for decks**

- [Kitchener standard details 9-3a and 9-3b, deck layout and span tables](https://www.kitchener.ca/media/211dszed/dsd_build_standard_details_deck_layout_and_span_tables.pdf), May 2015 and January 2013. Take the joist, beam, post, guard and ledger sizes.
- [City of Waterloo Zoning By-law 2018-050, General Regulations](https://www.waterloo.ca/en/government/resources/Documents/Zoning-bylaw/Web-PDFs/2018-050/2018-050_General_Regulations.pdf), sections 3.A.1 and 3.D.2. Take the 4 m rear limit, the 3.0 m height limit, and the 0.60 m setback and 4.00 m height limit for gazebos.
- [Guelph Decks on Ontario stair rules](https://www.guelphdecks.ca/post/deck-stair-code-ontario) and [Sawdust and Steel on Ontario railings](https://sawdustandsteel.ca/blog/ontario-deck-railing-rules), summary. Take the 600 mm guard trigger, the 100 mm opening limit and the stair ranges.

**Materials and products**

- [Trex board sizes](https://platinumdecking.com/trex-decking-dimensions-spacing-hardware-guide/), summary. Take 24 by 140 mm composite boards on joists at 16 in centres.
- [Unilock interlocking pavement guide](https://unilock.com/wp-content/uploads/sites/3/2022/09/Design-Considerations-for-Interlocking-Concrete-Pavements-Unilock.pdf), September 2022, and the [Ontario 60 mm paver sheet](https://contractor.unilock.com/wp-content/uploads/render_pdf/techsheets/urban/urban_60_ontario.pdf), summary. Take 60 mm pavers, edge restraint and a fall of at least 2% away from the house.
- [Sequoia 12 by 12 pergola](https://www.sequoiaoutdoorsupply.com/pd/12x12-garden-pergola-2x-beams-w-6x6-posts/1800) and [YardCraft 10 by 12 pergola](https://www.yardcraft.com/product/gazebos-pergolas/pergolas/10x12-wood-pergola-kit-canyon-brown/), summary. Take the member list and the overall height near 8.5 ft.
- [CANVAS Homestead hardtop gazebo](https://www.canadiantire.ca/en/pdp/canvas-homestead-outdoor-patio-faux-wood-hard-top-gazebo-with-ceiling-hook-1880291p.html), Canadian Tire, summary. Take the proportions of a common hardtop, with overall heights of 9.38 to 10.35 ft in that range. Do not copy its name.
- [Craft-Bilt Grand Vista sunroom](https://craft-bilt.com/products/grand-vista/), made in Ontario, summary. Take the 21½ in knee wall, 82¾ in front wall, 3 in roof and 1 in 12 pitch.

**Local evidence**

- [City of Waterloo building permits](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/City_of_Waterloo_Building_Permits/FeatureServer/0) and [City of Kitchener building permits](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Building_Permits/FeatureServer/0). Take the address, year, form, size and height. Never copy owner, applicant or contractor fields into the project.

The permit query matched deck, sunroom, gazebo, pergola, patio and covered porch. It returned 10,078 Waterloo and 12,269 Kitchener records:

| Word in the description | Waterloo | Kitchener | Total |
|---|---:|---:|---:|
| Deck | 9,210 | 10,750 | 19,960 |
| Sunroom | 390 | 567 | 957 |
| Covered deck | 207 | 288 | 495 |
| Gazebo | 63 | 77 | 140 |
| Pergola | 29 | 26 | 55 |

Sizes appear in 3,605 deck records, with short side quartiles of 3.05, 3.66 and 4.27 m and long side 4.27, 5.49 and 7.01 m. Heights appear in 2,068, with a median of 2.18 m. Low decks and pergolas often need no permit, so heights lean tall and pergolas are undercounted. No source found gives the share of local homes with a deck or patio, so every share below is chosen.

## Player experience

The player cuts across a back lawn. Behind one house a grey treated deck stands nearly 2 m off the falling ground, on square posts. They climb eleven equal steps to the level of the kitchen floor. The boards sound hollow underfoot. The rail stops them at the edge, and through its pickets they see a neighbour's gazebo. At the wall is a wide patio door, which is locked like the front door.

Next door the ground is level with the house. There a paver patio meets the lawn with a clean dark edge, and a pergola lays thin stripes of shadow across it. On a July evening three people stand talking there. In January it lies under snow and nobody is out.

**A good version:**

- Every platform meets a door, clears the windows and follows the slope.
- Steps are equal, and nothing catches the player's feet.
- Neighbouring yards differ, yet look like the same city.
- Timber looks built: posts meet beams and stairs have stringers.

**A bad version:**

- A deck floats, buries its corner in a bank or blocks a window.
- Every house has the same new orange deck.
- Pickets shimmer at a distance, or a solid slab replaces them as the player walks away.
- The camera jams under a deck, or the player climbs a rail by walking at it.
- Rain falls through a sunroom roof.

## Behaviour and numbers

### Terms

`F` is the finished floor height of the house, the value `homeFacade` computes now: the block base plus 0.216 m, plus the front ground less the base, clamped from −1.212 m to `max(0, hi − levels × 2.427)`. `hi` is the eave: the block height less `c.form.rise`. On 1,254 of the 1,377 eligible homes that is the ground at the front plus 0.216 m. On the other 123 the clamp moves it, by −0.580 m at 328 Marlowe Drive. A house with `c.wing` is drawn as separate volumes, so take `F`, the height and the levels of the volume that owns the rear wall. Today's front door is drawn at ground level, not at `F`. When the porch kit exists, use its `deckRise` result in place of 0.216 m. `u` runs along the rear wall and `v` runs outward from it, both in metres, with the rear door centred at `u = 0`. `W` is width along the wall, `d` is depth from it, and `top` is the walking surface at the wall. `rise` is `F` minus the highest ground in the strip outside the door, from `u = −1.5` to `1.5` and `v = 0.12` to `1.5`.

A draw for a purpose hashes the text `decks|ID|purpose` with 32-bit FNV-1a, offset basis 2,166,136,261 and prime 16,777,619, and divides by 4,294,967,296. Adding a purpose changes no other draw.

### Which houses qualify

Use blocks whose `city.style` is `home` or `terrace`, that have a `city.front` and are not garages or sheds. The footprint must be 45 to 450 m². Both limits are chosen, to leave out outbuildings and apartment houses.

The rear wall is a footprint edge at least 2.4 m long whose outward normal has a dot product below −0.9 with the front wall's normal. Try the longest first, up to three. Measure the open distance outward, up to 25 m, and require at least 6 m. That leaves room for the by-law's 4 m rear limit and a 2 m platform.

The rear lot line comes from `residential-lot-layout`. Until that exists, use half the open distance when something stands behind, and 12.5 m when nothing does within 25 m. This fallback is chosen.

### Which form a house gets

A house in the permit register takes the permit's form. Any other uses its `form` draw:

| `rise` | Deck | Patio | None |
|---|---:|---:|---:|
| Below −0.10 m | 0% | 0% | 100% |
| −0.10 m to below 0.30 m | 0% | 65% | 35% |
| 0.30 m to below 0.60 m | 45% | 35% | 20% |
| 0.60 m to 3.05 m | 80% | 0% | 20% |
| Above 3.05 m | 0% | 0% | 100% |

The shares are chosen. The outer limits are physical: below −0.10 m the bank covers the sill, and above 3.05 m the deck would pass the by-law height. A house that gets none keeps today's wall, with no rear door.

### Size and position

Draw the size from the 14 commonest permit sizes, weighted by count. In feet these are 10×12 (253), 12×16 (154), 12×12 (103), 12×20 (100), 12×14 (89), 12×22 (84), 14×16 (81), 10×10 (80), 10×16 (68), 12×18 (61), 12×24 (60), 14×20 (59), 10×20 (52) and 8×12 (52).

Try that size with the long side along the wall, then turned. If it does not fit, try each smaller area in descending order. `W` may not exceed the wall. `d` may not exceed 5.33 m, nor the rear line less 4 m. Try a centred position first, then shifts to each side that keep the whole door on the platform.

Test samples at most 0.30 m apart over the platform, stairs and landing. Reject a position when a sample touches:

- a building, a porch or an already accepted platform;
- a street, sidewalk, driveway or parking area;
- water, a pool, a pitch or a playground;
- a tree centre within 0.60 m;
- one of the five chore yards in `src/yard-life.ts`, which are 8.10 by 5.10 m.

Process houses in ASCII order of block ID, permits first, so the result does not depend on load order. When no size fits, a house drawn as a deck or patio becomes none, and the table stores the reason.

A permit house skips the chance draws. If its size does not fit, shrink it in 0.30 m steps and record the lost area. It needs only 0.60 m to the rear line, because the city approved the real one. The terrain and `F` always decide the height, not the register.

### Decks

`top = F − 0.05 m`. The 50 mm sill keeps snow and water out of the door and is chosen. The top must be at least 0.21 m above the highest ground under it, which is one 25 mm board on a 184 mm joist. It may be at most 3.0 m above the lowest. Permit houses may go to 3.05 m, and may use a low sleeper frame 0.08 m above the ground.

| Part | Size | Source |
|---|---|---|
| Treated board | 25 × 140 mm, 5 mm gap | 5/4 × 6 from Kitchener. The gap is chosen, above the by-law's 3 mm |
| Composite board | 24 × 140 mm, 5 mm gap | Trex |
| Joists | 38 mm wide at 0.406 m centres | Kitchener |
| Joist depth | 184 mm to `d` 3.66 m, 235 mm to 4.72 m, 286 mm to 5.33 m | Kitchener spans, with cantilevers |
| Second beam | When `d` is over 5.33 m, with 184 mm joists | Chosen, to keep each span in the table |
| Beam | Three plies of 38 × 235 mm, posts at most 3.55 m apart | Kitchener, 11 ft 8 in |
| Posts | 89 mm square, or 140 mm when the deck is over 1.22 m high | Kitchener |
| Ledger | Joist depth, bolts at 0.406 m | Kitchener |

The outer beam sits 0.41 m inside the front edge. Under 0.45 m of height, hang the joists level with the beam instead, because a dropped beam would be buried. Boards run along `u`. Joists run along `v`. Put each post on a 0.30 m round concrete pier that shows 0.10 m above the ground.

**Rails.** Fit a guard on every open edge where the drop anywhere along that edge is over 0.60 m. It is 0.90 m high when the deck's greatest height is 1.80 m or less, and 1.07 m above that. Posts are 89 mm square at most 1.55 m apart. Pickets are 38 mm square at 0.130 m centres, which leaves 0.092 m and stays under the 0.100 m limit. The bottom rail clears the boards by 0.08 m. A quarter of composite decks use glass panels in black metal posts instead. That share is chosen.

**Stairs.** They are 1.20 m wide with 0.28 m treads. Use the fewest risers, from 1 to 17, that put each rise between 0.125 and 0.200 m at the actual ground height of the foot. All rises in one flight are equal. Try the front right end, front left, right side, then left side. Require a clear landing of 0.90 m, and end the stair at least 0.60 m from the rear line. Fit rails beside a stair with more than three risers, with a grip 0.92 m above the nosings. A deck at least 1.80 m high may have no stairs if none fits, as 305 permit records describe. A lower deck without stairs is rejected.

**Skirts.** When the highest edge is between 0.30 and 1.20 m, 60% of decks close the sides with lattice or vertical boards. That share is chosen. One in four of these has a 0.35 by 0.25 m gap at the lowest rear corner, for animals. Taller decks stay open.

### Patios

A patio is one plane that falls 2% away from the house, as the paving guide asks. Set it to the lowest height that keeps it 0.02 m above the ground at every sample. Reject it when any edge would show over 0.45 m, or when the surface at the wall would be higher than `F − 0.02` or lower than `F − 0.60 m`. The terrain is never cut or filled.

Pavers are 60 mm thick. Three patterns are drawn with equal chance: 200 × 100 mm herringbone, 200 × 100 mm running bond, and a three-size random slab. Colours are buff, charcoal and grey-brown. A 100 mm soldier course borders every patio. Edges showing more than 60 mm gain a textured stone face down to the ground.

Where the step from patio to sill is over 0.20 m, add a door block 1.80 m wide and 0.60 m deep. Give it the number of equal rises that keeps each at or below 0.19 m, with 0.30 m treads. Where the middle of the front edge shows over 0.20 m, add a matching 1.20 m wide garden step. At the 0.45 m limit that is three rises of 0.15 m and a 0.60 m run. If the garden step does not fit, try the side edges, then reject the size.

### Structures on and beside the platform

A plain platform with room for a sunroom takes one `sunroom` draw. Below 5% it gets the sunroom. Otherwise one `shade` draw gives a pergola below 6%, a gazebo from 6 to below 10%, or a roofed deck from 10 to below 13%. The sunroom and roof shares follow the permits, where sunrooms are 957 / 19,960 = 4.8% and covered decks 2.5% of deck records. The other two are chosen, because permits undercount them. A structure that does not fit is dropped and the platform stays.

| Structure | Needs | Shape |
|---|---|---|
| Pergola | `W` ≥ 3.66 m, `d` ≥ 3.05 m | 3.66 × 3.05 m; four 140 mm posts; 2×8 beams with undersides at 2.35 m; nine 2×6 rafters; 38 mm battens |
| Gazebo | Level space 1.2 or 2.5 m beyond the platform, ground range under 0.45 m | 3.66 m square on its own paver pad; eave underside 2.20 m; 4 in 12 hip roof |
| Roofed deck | A deck, `d` ≥ 3.05 m | Shed roof, front underside 2.30 m, pitch 2 in 12, or down to 1 in 12 |
| Sunroom | `W` ≥ 3.6 m, `d` ≥ 3.0 m, 7.5 m left to the rear line | Glazed room over the whole platform except a corner recess |

- The pergola is 2.35 + 0.184 + 0.140 + 0.038 = 2.712 m high. It gives shade but no rain cover.
- The gazebo is 2.20 + 0.12 + (1.83 + 0.30) / 3 = 3.03 m high, under the 4.00 m limit. Its pad stays 0.60 m from the rear and side lines. Half have a dark metal roof and half shingles, chosen.
- The roof over a deck must have its top at most 3.20 m above `F`, and its posts stand over the deck posts. At 4.267 m deep and 2 in 12, its underside at the wall is 2.30 + 0.711 = 3.011 m above the deck.
- The sunroom has a 0.546 m panelled knee wall, a 2.102 m front wall and a 0.076 m white roof. Its underside at the house is 2.102 + `d` / 12, so 2.458 m at a depth of 4.267 m. Each window is a sliding pair with a screen on one half.
- The 7.5 m kept behind a sunroom is chosen.
- No roof may cover an upper window. Its top must be 0.05 m below the lowest trim above it. Lower the pitch to 1 in 24 for a sunroom or 1 in 12 for a shed roof, then drop the structure and record `roof:window`.

The sunroom keeps a 1.20 by 1.20 m recess at the stair corner. The recess is an open landing with a rail and holds the glazed outer door, so the footprint still matches the permit. On a patio the recess is at the right front corner. The outer door is unlocked from 09:00 to 21:00 between 1 May and 31 October, and locked at other times. The times are chosen. The door is the family's `steel` stock, 0.9204 by 2.044 m, with `insert: 'rectangle'` and `storm: false`. `ExteriorDoors.schedule` silently does nothing for this stock, because only public doors have an operator. Instead read `locked`, and when it is wrong send a `resident` request for the inside `bolt`, which toggles it. The bolt refuses an open door, so close the door first once the doorway is clear. Apply the rule again after each bind, because the family restores a saved lock.

### Rear doors

Every built platform has a sliding patio door of 1.80975 by 2.0193 m from `exterior-door-family`, with its sill at `F`. It is locked, because these houses have no interior. Trying the handle from outside rattles it and the door family reports `refusal` with reason `locked`. There is no text message, and today's drawn front doors cannot be tried at all. When a home interior exists, that item decides the lock. The house wall barrier stays behind the door, with an opaque dark panel 0.20 m inside, so broken glass never shows an empty house.

Each bound door adds up to four meshes. So draw every rear door as a closed instance of the patio model, and bind only the nearest one within 6 m of the player, chosen. Swap the instance and the bound door in one update.

### Materials, age and weather

The `board` draw makes 20% of decks composite and the rest treated wood. The share is chosen; permits rarely name the material. Composite comes in grey, brown and red-brown.

Treated wood uses an `age` draw from 0 to 20 years, or the permit year when known. Its colour moves from green-tan at 0 through honey at 2 to silver grey at 8 years and stays there. A third of treated decks older than 3 years are stained brown or dark red instead. Composite fades by at most 10%. These curves are chosen.

Rain and snow come from the weather layer. Boards darken when wet and dry at the layer's rate, which is 120 to 600 s by position and has no separate rate for wood. Snow lies on boards, treads, rail tops, pavers and roofs. It does not lie under a solid roof. A pergola lets rain and snow through.

Rain today stops only at meshes in `atmosphere.roof.groups`, which `src/main.ts` fills with the terrain, building and site groups. Add solid roofs, sunrooms and deck boards to that set, and leave pergolas out. Its height map covers 96 m at about 0.21 m per pixel and refreshes only after the camera moves 13 m, so force an update after a swap. `environment-state` then answers `covered` in a gazebo, under a roof, in a sunroom and under a deck. It answers `inside` only for rooms, which a sunroom is not.

### Movement, sound and camera

`deckFloor(x, z, feet)` returns the highest platform, tread, pad or block at most 0.200 m above the feet. A player under a deck therefore stays on the ground. A walking player steps up and down the stairs without a jump.

- Guards, sunroom walls and skirts are line barriers. Rail and post barriers are marked `slender`, so the camera arm test passes them. `cameraLimit` still eases the arm near a slender stem and stops the lens inside one. Use `Bounds.line`, never `Bounds.box`: an unowned box 0.48 to 2.4 m high with sides of at least 0.65 m becomes a climbable ledge.
- On a guarded edge the player's centre stops 0.045 + 0.019 + 0.29 = 0.354 m inside the edge, where 0.29 m is the capsule radius in `player-controller/cast.ts`. An unguarded edge does not stop the player, who steps or drops off as from any ledge.
- A standing jump lifts the feet 0.975 m and a running jump 1.264 m, so a guard barrier of rail height could be jumped. Raise every guard barrier to 1.40 m above the boards, chosen, while the drawn rail keeps its height. Physics makes a body from every barrier, so a throw lower than 1.40 m also stops there. That is accepted.
- Under a deck the player can walk where the clearance is at least 1.90 m. The walking head test needs 1.74 m, and the extra 0.16 m is chosen for the camera. A line barrier stands where the clearance falls below 1.90 m. Its top is the deck underside, so it never touches a player on the boards.
- Deck undersides and solid roofs answer the headroom and camera tests, but only for feet below them. `armLimit` stops the lens wherever it is above the ceiling less 0.2 m. So `deckCeiling` alone would jam the camera of a player beside or below a deck when the arm passes outside it. Test the slab as a solid from underside to top instead. Pergola slats do not answer.
- Footsteps are `boards` on decks and `paving` on patios and pads. Inside a sunroom they are `tile`. `boards` does not exist today: `floorType` knows only grass, asphalt, paving, carpet and tile. Whichever of this item and the porches comes first adds it to `foot`.
- A thrown object, wheel or ragdoll rests on the boards. Today `liveWorld` builds its floor only from terrain and `plan.floor`, so these would fall through. Add boxes for each platform, tread and solid roof there, with IDs beginning `plan/deck/`. The player's sweeps skip `plan/` faces and keep using `height`.

### Summer evenings

Until a social item takes over, this item keeps a small schedule. It runs from 1 May to 30 September, 17:00 to 21:30, at 15 °C or warmer and dry. On each date 12% of platforms draw an evening, with two to four people for 40 to 110 minutes. Within 120 m of the player, at most six platforms and twelve people are active. All of these numbers are chosen. They put about 595 × 0.12 = 71 groups on the map.

People arrive and leave only while no camera sees the platform. They stand in a loose group at `slots`, facing each other, with the standing and talking poses that `Person` has now. They are this item's own bodies, like those in `src/yard-life.ts`, and not city residents. They are outside `crowd.selected`, so the player cannot talk to them, and they witness, remember and pass on nothing. When a social item sends real residents, it uses `slots`. When `patio-and-outdoor-furniture` exists, they sit on its chairs. If rain starts, those under a solid roof stay. The others walk down to the yard and leave once unseen.

## States and edge cases

**Loading.** Each platform goes from planned to staged, then to ready, and is swapped in with its door, barriers and lawn mask in one update. A generation number discards any late result. If a player, person or loose object is inside the new footprint, the swap waits until it is clear, and today's wall and lawn stay meanwhile.

**Failure.** If the table is missing or its digest is stale, no platform is drawn and the game starts normally with one reported error. Catch this inside `setup`, which must still return an instance: a rejected `setup` stops every feature and the map, and a throw in `update` releases this item and all that depend on it. If one platform fails, its house keeps today's wall. If only a structure on it fails, the plain platform stays. If the patio door fails to load, draw the frame with a closed plain panel and keep the wall barrier.

**Unloading and restart.** Leaving a tile removes its geometry, barriers, floor, lawn mask, shelter and people together. The plan is fixed data, so returning gives the same result. Saves hold only broken parts, which the damage model stores itself, and bound doors, which the door family stores. The damage model keeps a saved part whose key is never registered again, and nothing is drawn for it. It throws when a registered part's terms differ from the saved ones, so put a kit version in the key when they change.

**Interruption.** If the player walks up, a group turns to look but does not end its evening. If the player stands on a slot, the group uses another. If the platform breaks or unloads, people on it are released to the ground and walk away. They never hang in the air.

**Contacts.**

| Contact | What happens |
|---|---|
| Player or person against a guard | The body stops or slides along it. The guard does not move |
| Vehicle against a post or guard | The vehicle slows by the physics result. The part takes damage by impulse |
| Vehicle against a patio edge | Up to 0.20 m the wheels climb it. Above that it hits like a curb |
| Thrown object against sunroom glass | The object bounces or passes through. The glass marks or breaks by its profile |
| Ragdoll on stairs | It rolls on the treads. The stair does not move |

**Damage.** Pickets, rail sections, posts, treads, boards in groups of six, glass panes, rafters and roof panels are separate parts. Losing a guard section removes its barrier. Losing a deck post drops the bay between its neighbours: the bay hinges at the ledger to the ground in 0.8 s, and its floor query and boxes end as it starts to move. The player falls as a ragdoll through `bindRig` and `knockDown`. Those accept only the player and crowd residents, so evening people ride the bay down on their feet and then walk away. If two or more posts remain, the rest of the deck stands. Losing half the gazebo or roof posts brings that roof down. Repair restores part, barrier and floor in one update.

**Awkward ground and dates.** A deck on a side slope has posts of different lengths, never a tilted floor. A deck whose foot lands on a street or wall is rejected, not shortened. On 29 February or a clock change nothing differs, because the schedule uses local time and minutes elapsed.

**Conflicts.** The order of authority is: safety against buildings and streets, then a surveyed fact in the register, then the lot layout, then the by-law limits, then the draw. The house style specs may request a deck, patio or none through `request`. That beats the draw but not a permit.

**Mismatched permits.** Seven records are kept as reported exceptions, not drawn. Five have a form that does not fit the mapped yard. Two have ground above the floor behind the house.

## Interfaces

### Provided

Put code in `src/things/decks-patios-and-pergolas/`, the Blender script and placement tool in `tools/things/decks-patios-and-pergolas/`, and exports in `public/assets/things/decks-patios-and-pergolas/`. Register a Thing with that ID.

- `planDeck(record, terrain, permit?)` returns every planned value and each rejected attempt. It is pure and runs in node.
- `platform(id)` returns the ready record or nothing. `onPlatform(listener)` reports `ready`, `changed`, `failed` and `removed` after a swap. One listener's error must not stop the others.
- `deckFloor(x, z, feet)`, `deckSurface(x, z, feet)` and `deckCeiling(x, z, feet)` answer floor, footstep and headroom queries. `deckSurface` needs the feet, because grass lies under a deck of boards.
- `outline(id)` returns the walking polygon, its level, kind and season cover, plus a 0.90 m clear route from the door to the steps.
- `slots(id)` returns standing places with a position, yaw and `covered` tag.
- `cookSpot(id)` returns a place for a barbecue, or a reason why there is none.
- `decorPoints(id)` returns post tops, beam undersides every 0.60 m and rail tops.
- `openings(id)` returns gaps under skirts, with size and the dark space behind.
- `request(id, form, size?)` lets a house style ask for a form before planning. An unknown form throws `RangeError`.
- Part keys are `deck/ID/part/index` and never depend on load order.

Each dependent has its hook. None has code yet. `social-bbq`, `party-system`, `house-party-configuration`, `raccoons-and-skunks`, `yard-fences-and-gates` and `residential-lawns` are wishlist items without a spec, so their use may change:

| Item | Uses |
|---|---|
| `patio-and-outdoor-furniture` | `outline`, `slots`, `cookSpot` |
| `social-bbq`, `party-system`, `house-party-configuration` | `outline`, `slots`, `cookSpot`; they stop the evening schedule at that house |
| `raccoons-and-skunks` | `openings` and the space under decks |
| `home-lighting-fixtures` | `decorPoints` |
| `backyard-features`, `garden-sheds-and-outbuildings`, `yard-fences-and-gates` | The reserved polygon from the lot layout |
| `residential-lawns` | The platform mask |
| `bicycle-riding` | The `boards` and `paving` surfaces |

A barbecue needs 0.90 m of working space and, when lit, 1.0 m to a wall or rail that can burn. A deck 2.44 m deep cannot give that, so `cookSpot` answers with a place on the ground beside the stairs. It never answers inside a sunroom or under a roof.

### Boundaries with other items

- `porches-steps-and-stoops` owns front porches and any rear landing at most 1.5 m deep and 2.4 m wide. This item owns every larger rear platform. On one door only one exists, and this item's plan wins.
- `house-colonial-revival` says its patio door uses the porch kit's deck. With this item built, that request goes to `request` here.
- `balconies-and-balcony-life` owns upper-floor platforms. `park-pavilions-and-gazebos` owns park structures. `street-patios` owns restaurant patios.

### Used, with fallbacks

- **`residential-lot-layout`** has a spec and no code. When built, await the handle from `lotsIn(rect, signal)`, read its `rows`, rear line and exclusions, and reserve through its `resolveBatch`. Take a new handle and retry when its revision has changed. Call `release` on unload. Until then use the fitting test and the rear line fallback above.
- **`material-library`** exists. Use `bind` with its `wood`, `pavers`, `metals`, `glass` and `concrete` finishes. With `registerFinish`, add `treated-wood` from `wood`, `composite` from `plastics` and `deck-shingle` from `asphalt`. The library throws on an unknown finish and on a duplicate name, so register once, pass the returned function to `ctx.onCleanup` and fall back to the parent finish on an error.
- **`exterior-door-family`** exists. Call `ExteriorDoors.bind(owner, revision, records)` with a revision that rises on each call. Each record needs `city`, `building`, `unit`, `level`, `opening`, `frame`, `route`, `floor`, `source`, `confidence`, `ready: true`, `width`, `height`, `trim`, `recess` and `role`, which is `patio` for the rear door. Catch both a thrown error and a rejected `ready`.
- **`damage-model`** exists. Register parts with `registerPart` and follow `subscribe`. An unknown profile only warns and becomes masonry, so check names first. Impacts find a part through `locate` and the face map in `damage-model/world.ts`, which must learn the deck part IDs. Do not set `placement` on a barrier, because `sync` would then register it again as furniture. Break and repair go through `applyBatch` from a bound owner, with a rising serial and the current revision. Repair is booked, worked and finished in turn.
- **`surface-weather-layer`**, **`environment-state`** and **`physics-and-ragdoll`** exist. Use them for wetness, temperature and bodies. Name deck faces `deck-…`, which the weather layer reads as wood.
- **`level-of-detail`** exists, but today it is used only for the campus courts. It picks levels by projected pixels with a proof, not by metres, and parts in one batch share a level. So this item switches its own levels by distance.
- **`patio-and-outdoor-furniture`** has no code. Until it does, surfaces are bare. Do not make stand-in furniture.

### Changes to existing code

- `homeFacade` in `src/city-homes.ts` takes an optional rear-door lookup. It cuts the door at sill `F` and passes the span to `clearSpans`, which keeps windows out of it. Its only game caller is `src/city-skin.ts`, which passes the lookup. With no lookup the result is today's wall.
- `homeEntries` does not change. Three tests, five tools and at least five audits under `tools/world/findings/` name it.
- `height(x, z)` in `src/physics.ts` has no feet argument, so it calls `deckFloor(x, z, this.walkY)`, just before `patioHeight` and outdoors only. Do not reuse `patioHeight`, which `src/vietnam.ts` owns. There is no porch floor query yet; the porch spec adds its own beside this one. `roof` takes the smaller of its value and `deckCeiling`.
- `armLimit` in `src/physics.ts` and the lens test in `src/camera.ts` test the deck slab as described above. `soffit` is one function that `src/interiors.ts` sets indoors and clears, so do not assign it.
- `liveWorld` in `src/things/physics-and-ragdoll/world.ts` adds the deck boxes.
- `src/things/damage-model/world.ts` maps deck face IDs to parts.
- `floorType` in `src/sound.ts` gains a feet argument and asks `deckSurface` first. Its two callers there pass the player's height, and `foot` gains the `boards` sound.
- `lawnAt` in `src/grass.ts` answers false on platforms, stairs and pads. Blades are rebuilt only when the player crosses a 3 m cell or the ground revision changes, so a swap must also rebuild them. `src/things/ground-surfaces/thing.ts` only probes `lawnAt` for QA and does not change.
- `src/main.ts` gains a `decksQA` getter in its `walk` object, and passes the roof groups.
- `src/yard-life.ts` does not change. Its five yards are excluded.
- Delete no file.

## Coverage

These counts come from a prototype planner run on the map of 13 December 2026, with the game's graded terrain and the clamped `F`. The delivered tool must commit its own. The prototype did not test garden steps or roofs against upper windows, so some totals will move.

| Step | Homes |
|---|---:|
| Home and terrace blocks with a front | 1,567 |
| Rejected by footprint area | 55 |
| Rejected by open distance under 6 m | 133 |
| Rejected with no rear wall | 2 |
| **Eligible** | **1,377** |
| Decks | 287 |
| Patios | 308 |
| None | 782 |

So 595 of 1,377 eligible homes, 43%, have a platform. The main reasons for none are the draw (312), ground outside the height limits (244), no size that fits (80) and no patio plane (70).

| Structure | On decks | On patios | Total |
|---|---:|---:|---:|
| Sunroom | 26 | 10 | 36 |
| Pergola | 6 | 13 | 19 |
| Gazebo | 8 | 8 | 16 |
| Roofed deck | 6 | 0 | 6 |
| Plain | 241 | 277 | 518 |

There are 229 treated and 58 composite decks. Rails appear on 227 and the taller rail on 41. Fourteen can be walked under. Deck widths run from 2.44 to 13.21 m and depths from 2.13 to 6.71 m.

**Permit register.** Inside the map, 35 homes have a usable record. Thirty fit, and these are built. Sizes are along the wall by depth, in feet:

| Block | Address | Permit | Year |
|---|---|---|---:|
| 221151709 | 212 The Lion's Gate | Deck 15.5×12 | 2002 |
| 222365325 | 200 Mohawk Avenue | Deck 31×10, drawn 3.22×3.05 m | 2025 |
| 222365336 | 307 Algonquin Drive | Deck 11×8 | 2018 |
| 225744949 | 339 Longfellow Drive | Deck 65×7, drawn 13.21×2.13 m | 2012 |
| 232878152 | 19 McDougall Road | Deck 28.5×18 | 2015 |
| 243696945 | 10 Beverley Street | Deck 24×22 | 2009 |
| 243697012 | 9 Roslin Avenue South | Deck 17×13 | 2025 |
| 243697028 | 7 Dunbar Road North | Deck 16×10 | 2004 |
| 555301819 | 96 Keats Walk | Sunroom 19.5×19 | 2009 |
| 555301822 | 102 Keats Walk | Deck 18.5×14.667 | 2025 |
| 555301834 | 106 Amos Avenue | Sunroom 14×12 | 2007 |
| 555301847 | 323 Coleridge Drive | Deck 16.417×12 | 2018 |
| 555301849 | 319 Coleridge Drive | Deck 16×10 | 2012 |
| 760113238 | 351 Browning Place | Deck 30×22, drawn 9.14×6.60 m | 2007 |
| 766794180 | 72 McDougall Road | Sunroom 15×9 | 2000 |
| 799387255 | 250 Lion's Court | Deck 42.5×11.5 | 2005 |
| 799387260 | 260 Lion's Court | Deck 16×12 | 2001 |
| 799387286 | 312 Longfellow Drive | Sunroom 21.5×14 | 2000 |
| 1055860442 | 40 McDougall Road | Roofed deck 18×10 | 2008 |
| 1174907721 | 243 The Lion's Gate | Deck 24×14, drawn 5.99×4.27 m | 2014 |
| 1174907724 | 247 The Lion's Gate | Deck 55×10, drawn 8.31×3.05 m | 2002 |
| 1174907736 | 234 The Lion's Gate | Deck 26×16 | 2015 |
| 1174907737 | 232 The Lion's Gate | Deck 21.667×14, drawn 6.60×2.55 m | 2026 |
| 1174907786 | 284 Old Post Road | Sunroom 23×21, drawn 6.71×6.40 m | 2022 |
| 1180362753 | 303 Hiawatha Drive | Deck 17.833×12.167 | 2024 |
| 1180362776 | 334 Marlowe Drive | Deck 13×10 | 2007 |
| 1180362779 | 328 Marlowe Drive | Deck 20×18 | 2013 |
| 1180362788 | 290 Hiawatha Drive | Deck 24×20 with an 18×14 roof | 2025 |
| 1182623671 | 347 Craigleith Drive | Deck 30×12 | 2002 |
| 1182623672 | 345 Craigleith Drive | Deck 28.333×16 | 2016 |

Sunrooms narrower than the 3.0 m draw limit, such as 72 McDougall Road, are allowed by their permit. Five records are listed as exceptions because nothing fits: blocks 760113234, 766794185, 1174907761, 1174907769 and 1180362757. Two more, 225744930 and 222365335, have rear ground 0.27 and 1.09 m above the floor. L-shaped permits are left out, because this item builds rectangles.

**Kitchener.** All matched homes inside the present map are in Waterloo. The tool runs on every home tile that is added, and the 12,269 Kitchener records join the register as their tiles arrive. Those homes use the same draws. Kitchener's own zoning by-law was not read for this spec, so read its deck and accessory building sections before the first Kitchener tile ships. Until then the Waterloo limits apply.

**Performance.** In the densest yard the data has 9 platforms within 40 m, 34 within 120 m and 147 within 410 m of one home. The budgets are chosen:

| Level | Distance | Most triangles per platform |
|---|---|---:|
| Near | Under 40 m | 6,000 |
| Middle | 40 to 120 m | 1,200 |
| Far | 120 to 410 m | 250 |

The bound for that yard, with nothing culled, is 9 × 6,000 + 25 × 1,200 + 113 × 250 = 112,250 triangles. Batch by material and level across tiles, and allow at most 14 added colour draws, plus up to four for the one bound door. Shadow passes redraw the casters and are extra. Added frame time is at most 1.0 ms at the median and 1.5 ms at the 95th percentile, the same as the porches. Nothing has been timed.

## Art direction

**Overall.** These are ordinary suburban backyards, not showrooms. Treated wood looks slightly twisted, with knots, end checks and dark screw heads in two rows.

**Shapes that matter.** Posts, beam, joist ends, rim board and rail must read from the lawn. Model joists and hangers in the near level. Round lumber edges by 3 mm. Stair stringers are cut, not solid blocks.

**Colour.** Fresh treated wood is `#a89a6c`, honey `#b58a55` and silver grey `#8f8b82`. Stains are brown `#6b4a33` and dark red `#6e3b2f`. Composite is grey `#77756f`, brown `#6d5644` and red-brown `#7a4b3a`. Pavers start from the library's `#978e82`, with charcoal `#55534f` and buff `#b3a184`. Vary each board by up to 6% in lightness. All are chosen by eye and must be checked in game light.

**Wear.** Traffic lightens a path from the door to the stairs. Stain wears off treads first. Moss sits in north-facing paver joints. A few old nails leave rust streaks. A patio has one or two stones sunk by at most 5 mm.

**Light.** Pergola shadows must stay as clean stripes. Under-deck space is dark but readable at noon. Sunroom glass reflects the sky and shows the room behind. No structure adds a light source.

**Reduced levels.** The middle level drops hangers, screws, joists and bevels, and keeps every picket as a flat strip. The far level uses an alpha texture for rails, with coverage kept across mip levels so rails do not thin out. Colour, outline and shadow must match at each change.

**Assets.** A Blender script builds boards, posts, pickets, stringers, rafters, sunroom frames and gazebo roofs, and exports GLB files. The game assembles them to each plan. No maker's name or logo appears.

## Milestones

```json
[
  {
    "title": "Treated decks with stairs and rails at real addresses",
    "goal": "Add the placement tool, table and permit register, the locked rear door, treated decks with framing, stairs, guards and skirts, floor, side and physics collision, footsteps, lawn mask and the test controls. Barriers close the space under every deck until milestone 3. The player can climb to the deck at 328 Marlowe Drive and lean on its rail."
  },
  {
    "title": "Interlocking stone patios",
    "goal": "Add sloped paver patios with borders, stone edges, door blocks and garden steps in three patterns. The player can walk from lawn to patio to door without a jump."
  },
  {
    "title": "Composite decks, glass rails and space under tall decks",
    "goal": "Add composite boards and glass guards, and make tall decks passable underneath with correct headroom, camera and barriers. The player can walk both over and under the same deck."
  },
  {
    "title": "Pergolas and gazebos",
    "goal": "Add pergolas on platforms and gazebos on their own pads, with shade, shadows, collision, and the shelter groups that keep rain off under the gazebo only. The player can stand inside both with a stable camera."
  },
  {
    "title": "Sunrooms and roofed decks",
    "goal": "Add glazed sunrooms with a corner landing and working outer door, and shed roofs over decks, all below the upper windows. The player can enter a sunroom in season and stay dry in both."
  },
  {
    "title": "Age, weather and damage",
    "goal": "Add wood ageing, stains, wetness, snow and separate breakable parts, mapped to the damage model, with bay collapse and repair. A broken deck never leaves a hidden floor or an invisible barrier."
  },
  {
    "title": "Warm evenings outside",
    "goal": "Add the evening schedule, standing groups, and the outline, slot, cooking and decoration hooks. On a warm dry July evening some neighbours are out, and they arrive and leave unseen."
  },
  {
    "title": "Every eligible house at every distance",
    "goal": "Place every record in the committed table, finish the reduced levels and batching, meet the performance budget and pass the existing house, address and yard tests."
  }
]
```

## Acceptance checks

### Shared setup

The capture harness exists; `decksQA` and the platforms do not, so no check has been run. Each milestone delivers what its checks use. Before milestone 8, only the homes in the table below and homes named by `restage` are placed, each from the milestone that adds its form. Unless a check says otherwise, use a capture harness case at 1,440 × 900 with `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear` and `seed` 37. `pose` is `[x, z, yaw, pitch]`, `inputs` holds the keys and `ticks` counts 60 Hz steps, an even number up to 216,000. Each different `when` is a separate case. The harness freezes, loads and places the player itself, and fails if the pose is blocked. Set `wait` to `game`, `fonts`, `terrain`, `pose` and `decks-patios-and-pergolas/ready`; milestone 1 registers that gate with `registerCapture`. Weather goes in `fixtures['environment-state'].global`, for example `celsius`, `precipitation`, `rateMmH` and `snowDepthM`.

Milestone 1 delivers `walk.decksQA` with `plan(id)`, `counts()`, `trace()`, `events()`, `floor(x, z, feet)`, `stand(x, z, yaw, level)`, `restage(id)`, `form(id, form)`, `block(polygon)`, `detail(level)`, `hide(on)`, `hold(stage)`, `fail(stage)`, `release()` and `clear()`. `stand` takes `top` or `under`, because `walk.go` alone may choose either level. `block` adds a test building. Milestone 6 adds `break(part)`, `repair(part)` and `age(id, years)`. Milestone 7 adds `evening(id, people, minutes)`, which skips only the chance draw.

Height limits are 0.005 m and position limits 0.03 m unless given. The poses were computed from map, terrain and tree data. Parked cars, fences and later objects are not covered, and no pose was seen in the game. Positions are east and south in metres, with height in the middle of three numbers. A yaw of `h` faces `−(sin h, cos h)`. The start pitch is 0.05. Both cameras look at the target, but a `fixed` harness camera takes angles: yaw `atan2(−(tx − x), −(tz − z))` and pitch `atan2(y − ty, horizontal distance)`.

| Name | House and form | Start (x, z), yaw | Side camera | Wide camera | Target |
|---|---|---|---|---|---|
| A | 1180362779, treated deck | (−653.769, 815.396), 2.7949 | (−658.435, 7.138, 814.774) | (−643.705, 18.626, 809.463) | (−653.758, 8.226, 822.570) |
| B | 219960326, composite deck | (532.185, −905.274), −1.1261 | (532.196, 15.189, −900.183) | (523.904, 25.697, −897.825) | (535.139, 15.297, −908.718) |
| P | 220798629, patio and pergola | (1159.750, −64.755), 2.2752 | (1156.723, 5.643, −70.632) | (1165.275, 15.304, −76.012) | (1157.214, 4.904, −62.599) |
| G | 253517933, patio and gazebo | (1030.593, −807.739), 2.0793 | (1029.065, 4.122, −813.561) | (1038.203, 13.682, −817.706) | (1027.951, 3.282, −806.267) |
| S | 799387286, sunroom | (−463.490, 502.896), 2.8896 | (−468.164, 15.546, 502.601) | (−463.217, 25.714, 492.516) | (−462.148, 15.314, 508.419) |
| R | 1180362788, roofed deck | (−501.749, 825.500), 2.6196 | (−505.398, 5.461, 822.617) | (−498.108, 18.842, 815.274) | (−501.775, 5.442, 831.678) |
| U | 222365328, tall deck | (−539.623, 692.018), 0.3300 | (−536.048, 12.590, 688.257) | (−535.323, 24.432, 698.579) | (−544.857, 14.032, 686.170) |
| N | 1176821707, patio in the densest yard | (−371.727, 1282.914), 2.2454 | (−374.958, 8.378, 1276.473) | (−363.526, 17.973, 1269.952) | (−374.327, 7.573, 1284.993) |

### Checks

1. Milestone 1, player camera. Start at A and hold W for 7 s. The start is 1.20 m beyond the stair foot, in line with the flight. Expect eleven rises of 2.092 / 11 = 0.1902 m from 5.534 m to the deck at 7.626 m, each equal within 0.005 m. The wall is 9.49 m away and stops the centre after about 9.1 m, or 4.7 s at 1.93 m/s before acceleration. Require no jump, no stop before the wall and `boards` footsteps from the first tread.

2. Milestone 1, rail. At A, `stand` at (−654.010, 823.269) with yaw −0.3467, facing the yard, and hold W for 4 s. The rail's face stops the centre at `v` = 5.486 − 0.354 = 5.132 m, which is (−652.946, 820.326), with the feet at 7.626 m. Then hold W and press Space once. Repeat with a run-up along the deck and Shift held. The player does not climb or pass the rail either time. It is 1.07 m high, because the greatest drop of 1.845 m is over 1.80 m.

3. Milestone 1, wide view. Use A's wide and side cameras. Expect a deck 6.096 m wide and 5.486 m deep, two beams, 140 mm posts reaching the sloping ground and stairs at one front end. The patio door is centred on `u = 0`, its sill is at 7.676 m, and no window overlaps it. Lawn blades do not pass through the boards, treads or piers.

4. Milestone 1, edge case. Call `floor` on A's deck at (−654.010, 823.269) with feet at the ground, 6.023 m. The deck is 1.603 m higher, over the 0.200 m limit, so expect no result. With feet at 7.626 m expect 7.626 m. Then call `plan(222365335)`. Expect none with a ground reason, because `rise` is −1.09 m. That house has no rear door and shows today's wall.

5. Milestone 1, loading faults. At A call `hold('stage')`, then `restage(1180362779)` twice, and release both in order. Expect one deck, one set of barriers, one door and one `ready` event. Repeat with the player inside the footprint and expect the swap to wait until they leave. Repeat with `fail('stage')` and expect one `failed` event and today's wall. Start the game without the table and without this item's `wait` gate. Expect one reported error, no platforms and `setup` still resolving, so the map and other features start.

6. Milestone 2, player camera. Start at P without its pergola and hold W for 4 s. Expect a garden step, then paving, then the door block, with no jump. The patio is 4.304 m at the wall and 4.304 − 0.02 × 3.658 = 4.231 m at its outer edge. The sill at 4.551 m is 0.247 m above the patio, so the block has two rises of 0.1235 m and its top is at 4.428 m. Require these in the trace and `paving` footsteps.

7. Milestone 2, wide view. Use the wide cameras of P and N. Each patio meets the wall with no gap, has a complete soldier course and shows no lawn through it. The pattern does not repeat visibly over 4 m, and no moiré appears during a 1 m sideways step in ten frames.

8. Milestone 2, edge case. Run the planner on synthetic flat ground, then with cross slopes. An edge of 0.45 m is accepted and one of 0.451 m rejected. At 0.45 m expect three rises of 0.15 m. A `rise` of −0.10 m may give a patio and −0.101 m gives none. At 0.30 m a deck becomes possible and at 0.60 m a patio no longer is.

9. Milestone 3, player camera. Start at B and hold W for 4 s. Five rises of 0.186 m climb from 13.767 to 14.697 m. The boards are composite, with no knots. Call `form(219960326, 'composite-glass')`. Glass panels replace the pickets, still 0.90 m high because the greatest drop is 0.828 m. The glass stops the player and the view through it is clear.

10. Milestone 3, under a deck. At U `stand` at (−543.765, 689.359), yaw 0.3300, level `under`, on the ground at 10.518 m, and hold W for 4 s. The player passes under the front beam. At (−544.413, 687.467) the ground is 10.865 m and the clearance is 13.432 − 0.444 − 10.865 = 2.123 m. It falls to 1.90 m near `v = 1.9`, so the centre stops near `v = 2.2`, within 0.15 m because of the ground grid. The feet never jump to the deck at 13.432 m.

11. Milestone 3, wide view and edge case. Use U's wide and side cameras and see sixteen equal rises, open sides and joists below the boards. Then repeat check 10 and turn the view through 360 degrees in 4 s under the deck. The camera does not pass through boards or ground. Walk up from U's start, and expect the same deck to hold the player at 13.432 m.

12. Milestone 4, player camera. At P, `stand` at (1157.192, −62.581) and look up at pitch 0.60. Expect two beam lines, nine rafters and the battens. The lowest beam is 2.35 m above the surface, so a jump limited to 2.05 m clears it. Turn through 360 degrees in 4 s. The four slender posts do not block the camera arm. It may ease near a post, without a jump.

13. Milestone 4, wide view. Use the wide cameras of P and G. The pergola is 2.71 m high and its striped shadow falls on the pavers. The gazebo is square with its house, is 3.66 m wide and 3.03 m high within 0.02 m, and stands on a separate pad 1.2 m beyond the patio.

14. Milestone 4, edge case. Set the fixture to rain. Start at G, whose start is on the gazebo pad. Expect no drops there and `covered` from `environment-state`. At P under the pergola expect rain and `open`. Then cover the gazebo's space with `block` and call `restage(253517933)`. Expect the patio to stay, the gazebo to be dropped with a recorded reason, and drops to fall there at once.

15. Milestone 5, player camera. At S set `when` to `2026-07-15T13:00:00-04:00`. Climb seven rises of 0.179 m from 13.462 to 14.714 m, open the outer door in the corner recess and walk in. Allow 10 s. The knee wall is 0.546 m, the front wall 2.102 m, and the ceiling at the house 2.458 m. The footsteps change from `boards` to `tile`. The house's patio door is locked.

16. Milestone 5, wide view. Use the wide cameras of S and R. S is 6.553 by 4.267 m, including its recess. R is 7.315 by 6.096 m, with a roof 5.486 m wide and 4.267 m deep. R's underside rises from 2.30 to 2.30 + 4.267 / 6 = 3.011 m above the deck. Both roof tops are at least 0.05 m below any upper window trim, or `plan` reports `roof:window` and the plain platform is complete.

17. Milestone 5, edge case. At S, `stand` inside at (−461.213, 508.797) and turn through 360 degrees in 4 s. The camera never passes glass or ceiling. Set rain, and expect none inside. Repeat with `when` `2026-07-15T21:01:00-04:00` and `2026-01-15T13:00:00-05:00`, starting outside. These are two more cases. The outer door is locked in both. At 21:01 also `stand` inside: the door still opens from there and the player can leave.

18. Milestone 6, player camera. At A use `age` for 0, 2, 8 and 20 years. The colour moves from green-tan to honey to silver grey, and 8 and 20 years match. Set rain, and expect darker boards while the roofed part of R stays dry. Set `snowDepthM` to 0.10; drawn snow is full from 0.05 m. It lies on boards, treads and rail tops, not through the door sill, which stands 0.05 m above the deck behind a closed door.

19. Milestone 6, wide view. From A's wide camera, `break` one middle guard section. Its pickets and rails fall as separate pieces and rest on the ground. Repeat check 2 aimed at the gap and expect the player to fall about 1.8 m. `repair` books, works and finishes the repair. Expect the rail and barrier back in the one update that finishes it.

20. Milestone 6, edge case. At A put the player and a loose object on the outer bay, then `break` its corner post. That bay hinges down at the ledger in 0.8 s within 0.1 s. The player falls as a ragdoll and no floor answers over the gap. The other bays stand. In a `?qa` page outside the harness, save and reload, and expect the damage model to restore the same broken state. Then unload the tile and return, and expect it again.

21. Milestone 7, player camera. At P set `when` to `2026-07-18T19:00:00-04:00` and the fixture to 22 °C and dry. Turn the player away and call `evening(220798629, 3, 40)`. After 2 s turn back. Three of this item's own people, none in `crowd.selected`, stand on the patio, facing each other, with their feet within 0.02 m of the surface. None overlaps another, a post or the 0.90 m route to the door.

22. Milestone 7, wide view. Continue from P's wide camera until 40 minutes have passed. Nobody vanishes in view. Turn the camera away for 60 s, and expect an empty patio on return. Then list all evenings on the map for that date. Their number is within three standard deviations of 12% of the committed total: for 595 platforms, 71 plus or minus 24.

23. Milestone 7, edge case. At P start an evening, then start rain in the running page with `walk.environmentQA.capture`, because a case fixture holds one weather. All three people leave by the garden step and disappear only while unseen. At G under the gazebo, people with a `covered` slot stay. With the fixture at 14 °C, or `when` on 15 January, no evening starts. `cookSpot` for a deck 2.44 m deep gives a place on the ground, and for S never one inside.

24. Milestone 8, placement. Run the tool twice, the second time with the block order reversed. Expect byte-identical files. On the 13 December 2026 map expect 1,567 homes and 1,377 eligible. Expect decks within 12 of 287 and patios within 20 of 308. These margins are chosen, for rules the prototype did not test. Commit the tool's counts and require them exactly afterwards. Test every record: rises 0.125 to 0.200 m, heights at most 3.05 m, no overlap, and no sample on a listed area. All 30 permits in the table are built or have a new recorded reason.

25. Milestone 8, player camera and wide view. Visit all eight poses, then each permit house, with the player 1.20 m beyond the stair foot that `plan` gives. Every house shows its register form and size. Walk each flight up and down. At N, the wide view shows platforms in neighbouring yards that differ in form, colour or size.

26. Milestone 8, performance. Outside the harness, at the home centre (−375.755, 1286.135) of N, set yaw 0.7854. The data puts 3 near, 7 middle and 46 far platforms in a 79.6 degree view. Take 20 samples that alternate `hide(true)` and `hide(false)`. Each sample is ten renders ended by a one-pixel read, timed with `performance.now()`. Added time is at most 1.0 ms at the median and 1.5 ms at the 95th percentile. From `decksQA.counts()`, added colour triangles are at most 112,250 and added colour draws at most 14, without the bound door. `walk.info()` also counts shadow and full-screen passes.

27. Milestone 8, reduced detail and edge case. Capture `detail('near')` and the automatic level from the same frozen scene, looking at each target. At 45 m use A (−641.231, 34.037, 787.902), B (506.414, 47.117, −895.029), P (1181.460, 36.724, −83.206), G (1060.149, 29.093, −824.213), S (−452.957, 41.125, 472.721), R (−485.910, 37.262, 804.095) and U (−537.567, 53.004, 707.456). At 125 m use A (−618.962, 79.923, 726.269), B (455.348, 103.685, −870.693), P (1224.564, 93.292, −119.840), G (1117.390, 74.979, −856.118), S (−436.619, 87.011, 409.258), R (−457.705, 93.830, 755.060) and U (−524.607, 122.286, 745.299). Allow a difference of at most 2 of 255 in any colour channel of any pixel. Any difference visible at native size fails.

28. Milestone 8, existing behaviour. `tests/city.test.mjs`, `tests/city-survey.test.mjs` and `tests/west-villas.test.mjs` pass. `homeEntries` returns the same data as before for every home. The five chore yards still run their activities, with no platform inside them.

## Out of scope

- Furniture, barbecues, umbrellas and heaters, which belong to `patio-and-outdoor-furniture`.
- Cooking, parties and invitations, which belong to `social-bbq`, `party-system` and `house-party-configuration`.
- Hot tubs, pools, fire pits and swings, which belong to `backyard-features`. The hot tub in the 347 Craigleith Drive permit waits for it.
- String lights and door lamps, which belong to `home-lighting-fixtures`.
- Front porches, small rear landings and ramps, which belong to `porches-steps-and-stoops`.
- Fences, gates and privacy screens, which belong to `yard-fences-and-gates`.
- House interiors, and opening the rear door into them.
- L-shaped, multi-level and wraparound decks, and cutting or filling the ground.
- Player-built decks and home renovation.
