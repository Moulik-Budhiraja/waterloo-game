# Front porches, verandahs, steps and stoops

## Summary

Every house front door that the map still draws flat on its wall gets the thing that belongs in front of it: a full-width verandah, a small covered entry porch, an enclosed or screened porch, a wood landing with steps, a precast concrete stoop with metal railings, an accessibility ramp, or a plain slab at grade. The form follows the age of the street, and twelve surveyed houses follow their own records. The scope is 1,231 doors on 1,197 houses, and 1,106 of them receive a raised structure. Garden Villas, 72 more doors on 13 blocks, already have built porches and stay as they are. The front door rises with the deck. Chairs, seated residents and people waiting come last. House front doors cannot open today, so residents come and go only while nobody is looking.

## References

Web sources were read on 23 December 2026. No video was used.

- [MacGregor/Albert Heritage Conservation District Plan](https://www.waterloo.ca/media/3o0pxs5e/macgregor-albert-heritage-district-plan.pdf), City of Waterloo, 15 June 2006. It says "Most houses have a front verandah, porch, porch stoop or enclosed porch". Take the early mix and the surveyed houses.
- [Waterloo Cultural Heritage Landscapes Inventory](https://media-002-ca.cdn.govstack.com/waterloo-013-ca/media/ynzjjlqt/cultural-heritage-landscapes-inventory.pdf), 2019. It dates the Menno and Euclid houses from the 1860s to the early twentieth century, with some porches enclosed, and Westmount from 1912.
- [Victoria Park district plan](https://www.kitchener.ca/media/boumhgdy/dsd_plan_heritage_plan_victoria_park.pdf), City of Kitchener, 1996. Take brick column bases, strong wood columns, shingled rails, dark lattice aprons, V-jointed wood ceilings and an outward floor fall of 2 per cent.
- [Civic Centre district plan](https://www.kitchener.ca/media/5bojvng0/dsd_plan_heritage_plan_civic_centre.pdf), August 2007, section 8.5. Take the parts list and the ventilated skirt.
- [St. Mary's district plan](https://www.kitchener.ca/media/patjepvz/dsd_plan_heritage_plan_st_marys.pdf), August 2001. Take the small entrance porch with two squared posts, under an extension of the main roof.
- [Upper Doon district plan](https://www.kitchener.ca/media/afsn0er2/dsd_plan_heritage_plan_upper_doon.pdf), 1988. Take the small entrance porch with turned posts and a hipped roof.
- [Porch Details for Every Era](https://www.oldhouseguy.com/assets/porches/Porch%20Details%20for%20Every%20Era.pdf), Old-House Journal, March/April 2004. Turned posts were 4 1/2 to 5 1/2 inches square, true columns at least 8 inches, balusters about 1 1/2 inches square, and rails as low as 30 inches. Arts and Crafts porches used tapered piers on masonry pedestals.
- [Steps Plus precast steps](https://www.steps-plus.com/step-details/), undated. Tread 11 1/2 inches with a broom finish, a 42 inch platform, stock widths of 4 and 5 feet, and iron railings.
- [Ontario Building Code stairs](https://bcinexam.ca/ontario-building-code-stairs), 2024 code summary. Private stairs rise 125 to 200 mm and are at least 860 mm wide. Headroom is 1,950 mm and handrails stand 865 to 1,070 mm high. Guards are required above a 600 mm drop.
- [Ontario baluster guide](https://misterbaluster.com/blogs/building-code/ontario-obc-railing-baluster-deck-stair), updated July 2026. No opening in a guard may pass a 100 mm sphere.
- [Ontario ramp guide](https://www.lifthome.ca/guides/wheelchair-ramp-guide-ontario/), 13 December 2026. House ramps may be 1 in 10, barrier-free ramps are 1 in 12, and the clear width is 860 mm. [BuildCodes.ca section 9.8](https://www.buildcodes.ca/part-9/9-8-stairs-ramps-handrails-and-guards/) confirms them.
- [Waterloo vernacular houses](https://waterlooheritage.com/2018/10/22/what-makes-up-the-waterloo-vernacular-residential-architectural-style/), 22 October 2018, describes a "verandah or a 'stoop'". [137 Albert Street](https://www.historicwaterloo.ca/buildings/137albertstreet), undated, dates that house to 1915. Its classical columns come from the wishlist.
- Current data: [campus.json](../../public/assets/campus.json), dated 13 December 2026, with 2,391 blocks, plus the terrain and the [building classification](../../src/things/building-classification/index.ts) records. Counts and heights come from two placement prototypes run on that data on 23 December 2026. The second reproduced every pose height, zone total and surveyed house, and its form counts differ by at most six doors. Neither is in the source.

No source says how often people use porches, so every use rate is chosen.

## Player experience

I walk up Albert Street and can tell how old each house is. At number 137 a deep verandah has round white columns on brick piers, a dark lattice skirt and grey floorboards. On Shakespeare Drive most houses have three concrete steps with a black rail.

I climb by walking. My feet meet each tread, and at the top I stand level with the door. The boards sound hollow and the precast sounds hard. Rain stops falling on me under the porch roof. If I run into the side of the deck I stop. If I jump from the top of the steps I land on the lawn.

On a warm evening someone is sitting on a verandah, facing the street. Someone else stands by a post, waiting for a lift. In January the folding chairs are gone and the steps carry snow.

A good version has parts that touch: columns on piers, piers on the ground and the door sill flush with the deck. A bad version has a door half buried behind the platform, a column ending in the air, a roof cutting through a window, one tall first step, or the same white porch on every house.

The player walks up and down, is stopped by a side or rail, jumps off, and enters an enclosed porch through its outer door. Nothing adds a prompt. Sitting waits for the sitting item, which has no code.

## Behaviour and numbers

### Coordinates

Work in the door's local frame. `u` is metres along the wall from the door centre, positive in the wall's local x direction. `v` is metres outward from the wall face. The world point is `local(e.x, e.z, e.yaw, d.x + u, v)` from `src/geo.ts`, where `e` is the wall edge and `d` is the door from `homeEntries`. Door grade `t` is the terrain height at `u = 0, v = 0.216`, which is the point `homeFacade` samples now. The deck rise `R` is the deck surface above `t`.

### Which houses

Select blocks whose style is in `homes` and whose classification type is `detached`, `semi` or `row`. This gives 1,210 blocks with 1,303 non-garage doors from `homeEntries`. Then remove the 13 blocks named Garden Villas. `villaEntries` supplies their 72 doors, `porch()` in `src/west-villa-facade.ts` already draws a slab, piers, posts, roof and door for each, and `westPerimeter` returns before `homeFacade` runs. This leaves 1,197 blocks and 1,231 doors. Read the type offline from the classification's footprint files, because its `get(id)` answers only for streamed areas.

The classification era cannot be used: 2,391 of its 2,392 records say 1961 to 1980. Assign a street zone instead. Take the nearest named street to the block's city front point, by distance to its line segments.

- `row`, 126 doors: any block with style `terrace` or `courtyards`, tested first.
- `early`, 134 doors: Dorset Street, Spring Street West, Young Street West, Fountain Street, Central Street, Bridgeport Road West, Menno Street, Euclid Avenue, and Albert Street where the block midpoint is more than 1,000 m east.
- `garden`, 103 doors: Roslin Avenue, Dietz Avenue, Avondale Avenue, Dunbar Road and Westmount Road, North and South.
- `postwar`, 165 doors: Hazel Street, Hickory Street West, State Street, State Court, Beech Street, Larch Street, Balsam Street, Fir Street, Hemlock Street, Sunview Street, Lester Street, Ezra Avenue, Bricker Avenue, Seagram Drive, Columbia Street West, and the rest of Albert Street.
- `suburban`, 703 doors: everything else.

The zones are an interpretation of the two Waterloo heritage documents. Store `evidence: "inferred-street"` on each record. In Kitchener, call `districtsAt(x, z)` from `kitchener-heritage-districts` first and treat its unavailable result as no district. Victoria Park, Civic Centre and Upper Doon use `early`, and St. Mary's uses `postwar`. Then use a construction year if a record gives one with evidence better than a census mode: before 1930 is `early`, to 1945 `garden`, to 1969 `postwar`, and later `suburban`. The year breaks are chosen.

### Random draws

`draw(ID, key)` is the 32-bit FNV-1a hash of the UTF-8 text `porches|ID|key`, divided by 4,294,967,296. The offset basis is 2,166,136,261 and the prime is 16,777,619. `ID` is the numeric block ID. All doors of a block share one draw for each key, so a semi or terrace matches. Keys are `form`, `trim`, `paint`, `ramp` and `chairs`. For any weighted list, multiply the draw by 100 and walk the list in the order printed, subtracting each weight. A value equal to a boundary belongs to the next entry.

### Form weights

These weights are chosen. They give about two thirds of early houses a covered porch, in line with "most houses".

| Zone | Verandah | Entry | Enclosed | Screened | Wood | Precast |
|---|---:|---:|---:|---:|---:|---:|
| early | 40 | 20 | 16 | 4 | 12 | 8 |
| garden | 14 | 40 | 10 | 3 | 5 | 28 |
| postwar | 2 | 34 | 8 | 1 | 22 | 33 |
| suburban | 4 | 24 | 2 | 1 | 7 | 62 |
| row | 0 | 36 | 0 | 0 | 4 | 60 |

### Sizes

Dimensions are in metres. Precast widths are the 4 and 5 foot stock sizes, and its depth is the 42 inch platform. The other sizes are chosen.

| Form | Maximum width | Minimum width | Depths tried in order | Target `R` |
|---|---:|---:|---|---:|
| Verandah | 9.00 | 4.20 | 2.4, 2.1, 1.8 | 0.57 |
| Screened | 4.80 | 3.00 | 2.4, 2.1, 1.8 | 0.57 |
| Enclosed | 4.80 | 2.40 | 2.1, 1.8, 1.5 | 0.57 |
| Entry | 2.40 | 1.80 | 1.8, 1.5, 1.2 | 0.38 |
| Wood | 1.80 | 1.50 | 1.2 | 0.57 |
| Precast | 1.524 | 1.219 | 1.067 | 0.38 |
| Ramp landing | 1.70 | 1.70 | 1.7 | 0.38 |
| Pad | 1.50 | none | 0.9 | 0 |

If a form does not fit, try the next in its chain. Verandah, screened and enclosed fall back to entry, precast, then pad. Entry and wood fall back to precast, then pad. The pad is flush paving 0.10 m thick with no collision, so it always fits.

### Fitting rule

1. Find the free wall run. Stop 0.15 m short of each wall end. Stop 0.25 m short of a garage door. Between two entry doors on the same wall, stop 0.10 m short of the midpoint.
2. Width is the smaller of the maximum width and the run. Reject the form below its minimum width. Centre it on the door, then slide it to stay inside the run.
3. Sample the ground at `v = 0.1`, half the depth and the full depth, every 0.20 m or one sixth of the width along `u`, whichever is larger. Let `g` be the highest sample above `t`.
4. Let `eave` be the wall top above `t`. On a house of two or more levels let `sill` be the underside of the next storey's window trim, converted to a height above `t`. With `floor` and `h` as `homeFacade` computes them, that is `floor + 1.3335 × h − 0.09` for the ordinary window bay. A `terrace` front that is not `side` in `homeFacade` uses the brick bay, `floor + 1.317 × h − 0.09`. The limit for a covered form is `min(eave, sill − 0.05) − 2.62`. The limit for an uncovered form is `eave − 2.41`, which keeps the flat canopy, whose top is 2.399 m above the sill datum, under the eave.
5. `R = min(max(target, g + 0.10), 0.95, limit)`. Reject the form if `R` is below `g + 0.05` or below 0.125.
6. The number of risers is the drop from the deck to the ground at the stair foot, divided by 0.20 and rounded up, with at least one. The stair foot is at `depth + 0.292 × (risers − 1) + 0.15`. Repeat up to four times until the count is stable. The rise is the drop divided by the count.
7. If the rise is below 0.125, raise `R` until the rise is 0.125. Reject the form if this passes the limit or 0.95, if the rise passes 0.200, or if there are more than seven risers.
8. Test points at most 0.30 m apart over the deck from `v = 0.3`, and over the stair to 0.60 m past the last nosing. Reject a depth if any point is inside a building, within 0.35 m of a tree centre, or inside the strip of a `road`, `service`, `driveway`, `aisle`, `rail`, `bike` or `foot` line. The strip is half the line's width each side, using 1.5 m when no width is given. Ignore `approach` lines, which lead to the door.

This rule gives decks from 0.125 to 0.57 m above grade, rises from 0.125 to 0.200 m, and one to six risers. The largest total drop is 1.044 m. The 0.95 m cap is never reached. The 0.200 m rise is a hard limit, because `stepLimit` in `src/things/player-controller/support.ts` is 0.2 m and a taller step stops the player. A drop of 0.20 m gives one riser, and 0.2001 m gives two of 0.10 m, which step 7 lifts to 0.125 m.

Steps on covered forms are at most 1.50 m wide and centred on the door. Steps on wood and precast forms are the full width. Each tread is 0.292 m deep. Tread `k`, counted from 1 below the deck, covers `v` from `depth + 0.292(k − 1)` to `depth + 0.292k` at height `R − k × rise`. All risers in a flight are equal.

### Ramps

A house whose `ramp` draw is below 0.03 tries a ramp at its first non-garage door before its ordinary form. The 3 per cent is chosen. The landing is 1.70 m square, chosen so a wheelchair can turn. The ramp is 0.915 m clear and 1.10 m over its curbs. Try 1 in 12 first and 1 in 10 second. For each slope try the positive `u` side and then the negative side. On each side try along the wall, with the centre line at `v = 1.1`, and then straight out, with the centre line 0.50 m inside the landing edge. Length is the height difference between the deck and the ground at the ramp's own foot, times 12 or 10, solved by six repeats. Accept 1.2 to 9.0 m. Keep a 1.2 m level approach beyond the foot. The approach may lie on a driveway, but the ramp may not. Reject a ramp whose surface comes within 0.02 m of the ground anywhere before its foot. If nothing fits, use the ordinary form. At 1 in 12 these lengths climb 0.10 to 0.75 m.

A ramp beside the wall keeps full-width front steps. A straight ramp leaves steps 0.65 m wide beside it. That is below the code width for a main stair. The player's capsule is 0.58 m wide, so keep both barriers outside the 0.65 m.

### Surveyed houses

These records replace the drawn form. Their `evidence` is `plan`, for the 2006 heritage plan, except `wishlist` at 137 Albert Street and `inferred` at 147, which the plan calls a Victory house. The plan gives no dimensions, so they are fitted.

- 243698127, 86 Albert Street: verandah, collected fieldstone piers.
- 243698176, 89 Albert Street: verandah, broad front gable, round columns.
- 738404062, 116 Albert Street: verandah, solid cobblestone rail.
- 220798636, 117 Albert Street: verandah, pediment over the entry.
- 220798633, 127 Albert Street: verandah, cobblestone piers and foundation.
- 220798627, 130 Albert Street: verandah, cobblestone piers.
- 220798630, 137 Albert Street: verandah, classical columns on brick piers.
- 638265192, 147 Albert Street: entry porch, two square posts, main roof carried down.
- 243698232, 70 Fountain Street: verandah, turned wood posts and brackets.
- 243698196, 74 Fountain Street: verandah, pediment over the entry.
- 243698220, 87 Fountain Street: enclosed sunroom.
- 738404055, 47 Spring Street West: verandah, matching 89 Albert Street.

A surveyed porch gets four passes. The first tries its depths of 1.8 m or more with front steps. The second tries the same depths with steps turned to run along the wall. The third and fourth repeat these with depths of 1.5 and 1.2 m. In each pass narrow the width by 0.60 m at a time, down to the minimum. A surveyed entry porch never goes deeper than 1.8 m, and a surveyed enclosed porch never deeper than 2.1 m. A turned flight leaves one end of the deck, positive `u` first, and the deck gives up that length.

Only surveyed porches may turn their steps. Four do, at 116 and 117 Albert Street and 70 and 87 Fountain Street, where the sidewalk strip begins 1.5 to 2.1 m from the wall.

Block 219956329, 318 Lester Street, always uses the pad. The book delivery in `src/household.ts` ends at `path[6]`, (440.7, −738.36), which is 1.7 m from that door. A deck there would bury the parcel. No other raised footprint is within a metre of the delivery path.

### Trim

Post weights by form and zone:

- Verandah, early: classical 45, pier 35, turned 20.
- Verandah, garden: classical 60, pier 40.
- Verandah, postwar, suburban: square 100.
- Entry, early: turned 40, classical 30, pier 30.
- Entry, garden: classical 50, square 50.
- Entry, postwar: iron 50, square 50.
- Entry, suburban: square 70, iron 30.
- Entry, row: square 100.

- **Classical** is a round Tuscan column, 0.23 m at the base and 0.18 m at the neck, on a 0.45 m square brick pier 0.76 m above the deck. Its square base and cap are each 0.30 m wide.
- **Pier** is a square wood post that tapers from 0.34 to 0.22 m, on a 0.50 m square masonry pier 0.76 m high. Its rail is solid and shingled. On cobblestone houses the piers and rail are rounded stones 0.08 to 0.20 m across.
- **Turned** is a 0.127 m post, left square for its top 0.61 m and bottom 0.76 m, with sawn corner brackets 0.30 m on each side.
- **Square** is a 0.14 m post with a 0.02 m base trim, doubled at 0.30 m centres on garden-zone entries.
- **Iron** is a 0.025 m black square-tube frame, 0.30 m wide, with one scroll panel.

Put a post at each front corner, 0.12 m inside the deck edge, and one at each side of the stair on a verandah. Divide each remaining span so that no gap is over 2.60 m. Put half posts against the wall. These proportions are chosen from the reference ranges.

Porch paint is index `floor(4 × paint draw)` into cream `#E8E1CF`, white `#F0EFEA`, sage `#7F8B76` and oxblood `#6D3530`. Oxblood applies to trim only on early and garden houses, and becomes white elsewhere. Deck boards are grey `#7C8081`. Lattice is dark green `#2F3A33`. Iron is black `#1B1C1D`. The colours are chosen. Masonry uses the house's own wall colour until the façade item supplies a recipe.

### Deck, skirt and rails

Wood decks have 0.089 m tongue-and-groove boards running away from the house, 0.022 m thick, with a 0.025 m nosing. A real deck falls 2 per cent outward, which would leave feet 0.048 m above a 2.4 m deck. Draw a chosen fall of only 0.010 m to the front edge and keep the walking surface level at `R`.

Below the deck, use piers and square lattice with 0.045 m strips at 0.090 m centres on early and garden houses. Use vertical boards with 0.010 m gaps on other wood porches. Precast units have solid sides 0.064 m thick, with a bevelled nosing and an open back against the foundation. Run every pier and skirt 0.30 m below the lowest ground sample beneath it.

A verandah has a rail on every open side except the stair. Entry porches have side rails when `R` is at least 0.30 m. Wood landings have both rails with two or more risers. A precast unit has both rails with three or more risers and one rail on the positive `u` side with two. A one-riser precast has none. Ramps always have both. Early and garden rails are 0.76 m high and others are 0.90 m. A deck edge with a drop over 0.60 m always has a rail. Stair handrails stand 0.90 m above the nosings. Wood balusters are 0.038 m square with 0.090 m gaps, and iron ones 0.016 m with 0.095 m gaps.

### Roofs

The ceiling is 2.42 m above the deck. The door trim ends at 2.160 m and the flat canopy, which a covered form removes, at 2.399 m. The outer beam is 0.20 m deep, leaving 2.22 m of headroom. The roof overhangs 0.30 m. Its structure is 0.10 m thick.

The slope is the smaller of the form's target and `(min(eave, sill − 0.05) − R − 2.42 − 0.10) / (depth + 0.30)`. Targets are 1 in 3 for an entry or enclosed porch and 1 in 4 for a verandah or screened porch. At or above 1 in 6, use the house's shingles and a hip. Below 1 in 6, use a dark membrane with a metal edge. The lowest slope on today's data is 0.037, which still drains. Add a pediment or front gable only when there is room for a 0.45 m peak above the beam. Otherwise draw the plain hip and log `gable-limited`. 147 Albert Street uses the `roof-kit` Victory extension once that exists.

Give the roof a 0.10 m gutter and one downspout, at the end farther from the steps.

### Enclosed and screened porches

An enclosed porch has a 0.76 m panelled base, then windows in 0.70 to 0.95 m bays up to the beam. A screened porch has a 0.60 m base and dark mesh. The mesh keeps 68 per cent of the light. These sizes are chosen.

The outer door is an `entry` leaf from `exterior-door-family`, centred on the stair and set 0.12 m inside the deck's front edge. If the flight is turned, place it in that end wall. Its size is fixed at 0.9204 by 2.044 m, and `select` in `fit.ts` throws when `width` or `height` differs by over 0.001 m. Allow at least 0.045 m of trim. The main leaf opens inward, so keep a quarter circle of 0.92 m radius clear of chairs. Use the `rectangle` insert on both enclosures. The family's `screen` asset is only an insert for a storm leaf, so no separate screen door exists. Pass `locked: false`, because `bind` defaults to locked. The outer door is unlocked, by choice, because a visitor or courier would wait inside.

Enclosures keep the house's existing front door. Where that door has a mailbox, number plate or lamp, move them to the outside of the new wall, at the same heights above the deck. `homeDoor` draws the mailbox and lamp only on a wide enough wall.

### Movement and contact

`porchFloor(x, z, feet)` returns the deck, tread or ramp surface at a point, but only if it is at most 0.200 m above `feet`, the live player's `stepLimit`. Otherwise it returns nothing. `physics.height(x, z)` has no feet argument, so its hook passes `walkY`, which `src/interiors.ts` and `Walker.tick` keep at the player's feet. `walk.go` and a restored pose read `height` before `walkY` is right, so set `walkY` from `porchSurface` first, or the player starts under the deck.

The live mover is `PlayerController`, not the older `Walker.tick` with its 0.30 and 0.31 m limits. The tallest riser is within its 0.2 m, so no jump is needed. The player may walk off any open edge, and a drop over 0.2 m is an ordinary fall.

Barriers are lines rather than boxes. A box without an owner that is over 0.65 m on both sides and 0.48 to 2.4 m high would become a mantle ledge in `src/physics.ts` and invite the player to climb the deck. Add a side barrier wherever a deck or tread is more than 0.20 m above the ground beside it. Any gap between the two limits would let the player walk in under the deck. Rails, enclosure walls and chairs are solid. Ragdolls, cars and thrown props read the barrier spans live, so the lines stop them. They do not read `physics.height`, so add the deck, treads and ramp to `liveWorld` in `src/things/physics-and-ragdoll/world.ts` as triangles whose IDs begin `plan/`. The player's own cast skips those IDs.

`porchCeiling(x, z, feet)` returns the ceiling height when the feet are below it and inside the roof outline. The player's capsule is 1.74 m high. The default jump rises 5.55² / (2 × 15.8) = 0.975 m, and 1.74 + 0.975 = 2.715 m is more than 2.42 m. The head therefore meets the ceiling at a rise of 0.68 m and the player falls back.

Mark posts and open rails `slender`, because the camera arm skips those. Solid walls, solid rails and the ceiling shorten it.

`floorType` in `src/sound.ts` picks footsteps from the terrain and knows only asphalt, grass, paving, tile and carpet. Ask the porch first: masonry and precast return `paving`, and wood needs a new `boards` value with its own sound. Rain needs no outline, because `Shelter` renders the terrain, building and site groups from above, and `environment-state` tests the same meshes. Put the porch roofs in the building group. `Shelter.update` refreshes only after the camera moves 13 m, so call it with `force` when a porch appears within 48 m.

### Chairs, steps and places to stand

A chair is 0.56 m wide and 0.60 m deep with a seat 0.46 m high, which is the height the existing `seated` pose uses. Draw `chairs`. A verandah has two chairs below 0.60, an entry has one below 0.35, and an enclosed or screened porch has two below 0.70. The porch must be at least 1.5 m deep, and an entry needs 1.15 m of deck on the chosen side. Choose the side of the door with more deck. Chair centres are at 0.95 and 1.85 m from the door centre, or 0.87 m on an entry, and at `v = 0.50`. This leaves the stair clear and a path of at least 0.70 m on an entry. Chairs are out from 1 May to 31 October on open porches and all year on enclosed and screened ones. All are chosen.

A step seat is on the deck edge at `u = 0.45`, 0.20 m back from the edge. The feet rest on the first tread or ground level that is 0.30 to 0.50 m lower. If no level is in that range, there is no step seat. The existing `seated` pose needs a 0.46 m seat, so step seats are published but unused until the sitting item exists.

Standing places are at `u = ±1.10`, 0.45 m inside the deck's front edge. Omit one that is within 0.30 m of a deck end or a chair. On an uncovered form the standing place is on the ground, 0.50 m beside the unit and 0.30 m past its front.

### Residents on porches

Advertise the places to `smart-object-actions` when it exists. All values are chosen.

| Action | Place | Minimum, typical, maximum minutes | Conditions |
|---|---|---|---|
| `porch/sit` | Chair | 5, 20, 60 | At least 10 °C, or 5 °C when enclosed |
| `porch/step-sit` | Step seat | 2, 8, 25 | At least 12 °C, dry |
| `porch/wait` | Standing place | 1, 4, 12 | Any weather under a roof, dry elsewhere |
| `outside/smoke` | Standing place | 4, 6, 9 | Its existing definition |

Until then, `PorchLife` runs a small version, as `YardLife` does for yard work. Each body is a `Person` given a role by `.resident(['porch', key, undefined, 'office', blockID])`, as yard workers are. Most houses have no household in `resident-model`, so do not call the body an occupant. These bodies are outside `crowd.selected` and outside perception's population. The player cannot talk to them, and they witness nothing and carry no gossip or memory.

Divide the day into 30 minute windows. For each porch within 60 m, someone is out if a draw keyed by block, door index, date and window is below `B × H × W`.

- `B` is 0.08 with chairs out and 0.04 without.
- `H` is 0 from 00:00 to 07:00, 0.3 to 11:00, 0.5 to 16:00, 1.0 to 21:00, 0.4 to 23:00 and 0.1 to midnight.
- `W` is `clamp((T − 8) / 12, 0, 1)`, with `T` in °C. In rain or snow multiply by 0.6 under a roof and 0 without one.

The densest place, near 43 Central Street, block 220798643, has 14 covered porches within 60 m, so at 20 °C and 18:00 it expects at most 14 × 0.08 = 1.12 people. Cap the total at 6 people, or 3 on touch. The activity draw is sitting 70, waiting 15 and smoking 15. Smoking stays `unsupported` until a trait provider confirms an adult smoker. Until then use sitting instead. If a porch has no free chair, use waiting.

`door-handling` registers house front doors as `fixed` and locked, with no opening or room behind, so nobody can come through one. Start a visit only while the whole porch is outside the camera's view or beyond 120 m, with the person already in place. End it under the same rule once its minutes have passed, and extend it while the porch is watched. After the maximum time in view, the person walks away along the sidewalk and is removed once unseen. Never fade or pop a person in view. Visits can use the door once the shell generator supplies an opening for `exterior-door-family`.

## States and edge cases

- **Loading.** A porch goes from `planned` to `staged` to `ready`. The deck, barriers, raised door and drawn parts change together in one update. The door is baked into its block's model, and `src/buildings.ts` has no call that rebuilds one block. Add `refresh(id)`, which builds the replacement within the present 3 ms budget and swaps it in that same update. Until then the old door at ground level and its canopy stay. A failed load keeps the old door, records the reason and retries when the page next loads.
- **Startup.** An error thrown from a feature's `setup` stops every feature and the map. Load the table and assets after setup, catch their errors and report them. A missing or stale table gives no porches and leaves today's doors.
- **Late results.** Give each stage request a generation number. An older result releases its own geometry and changes nothing. If a page unloads part way, remove barriers before drawn parts.
- **Player already there.** If the player or any body is inside the new footprint when a porch becomes ready, wait until they are at least 1 m outside it.
- **Reload.** The plan is a pure function of map data, so nothing about shape is saved. An ordinary player position is not saved, so a reload starts at the first travel place. Only custody, an unfinished delivery and a driving shift restore a pose. On a deck, resolve its height with `porchSurface`, which has no 0.200 m limit. People and seats in use are not saved. The owner of chairs changed by `replaceChairs` applies them again after `ready`.
- **Date and season.** Chairs change at midnight on 1 May and 1 November, but only while out of view. Snow lies on treads, rails and uncovered decks through the weather item's upward-surface rule. The covered deck stays clear except for its outer 0.30 m.
- **Rain and night.** Covered decks stay dry to 0.30 m from the edge. The existing door lamp is a painted box that gives no light, and this item adds none, so only the street and sky light a deck at night.
- **Door moves.** A door's identity in `door-handling` includes its height in millimetres, so raising it changes that identity. House doors are fixed and hold no saved open state.
- **Interrupted residents.** A threat, fire, a removed chair or a player blocking the route ends the session. The person stands and walks to the sidewalk, or follows the interrupting behaviour. If the route is blocked, they try again after 20 seconds, chosen.
- **Occupied places.** A seat or standing place with the player or anyone within 0.494 m is taken. A later arrival uses another place or does not start.
- **Player at the outer door.** The door item stops the leaf before contact. Its occupancy test covers the player and `crowd.selected`, not a `PorchLife` body, so do not start a visit inside the door's sweep.
- **Damage.** Parts are separate and named so that later items can break them. They do not move or take damage here.

## Interfaces

### Provided

Put code in `src/things/porches-steps-and-stoops/`.

- `planPorch(record, terrain)` returns every planned value and the list of rejected attempts. It is pure.
- `porch(id, door)` returns the ready record or nothing. `onPorch(listener)` reports `ready`, `changed`, `failed` and `removed` after the swap. Catch and count each listener's errors, so one cannot stop the others. An unknown form, stage or action name throws `RangeError`.
- `deckRise(id, door)` returns `R`. It is available from the plan table before any geometry loads.
- `porchFloor(x, z, feet)`, `porchSurface(x, z)` and `porchCeiling(x, z, feet)` as described above.
- `describe(support)` returns `Support` records, as the sitting spec defines them, for chairs, step edges and rails.
- `porchSlots(id, door)` returns seats, step seats and standing places. Each has a position, yaw, height, exits and a `covered` tag.
- `dropPoint(id, door)` returns a clear 0.60 by 0.45 m rectangle beside the door, on the side without chairs, centred 0.35 m from the wall. For a pad it is on the pad.
- `decorPoints(id, door)` returns post tops, the beam underside every 0.60 m, rail tops and the outer corner of each tread.
- `openings(id, door)` returns the gaps under a skirt. No current form has any, so the list is empty.
- Each part has a stable key, `porch/ID/door/part/index`.

Later items use these hooks:

- Parcel, mail, courier and porch theft items use `dropPoint`, `porchSlots` and the outer door record.
- Halloween and pumpkin carving use `dropPoint`, and `decorPoints` on treads and rails.
- String lights and residential night lighting use `decorPoints` on beams and posts, and the lamp position.
- Student rental dressing uses `porchSlots`, and `replaceChairs(id, door, objects)` for couches.
- Residential hardscape and lot layout use the foot of the steps or ramp, with its `u, v`, width and height.
- Traversal markup uses rail tops and unrailed deck edges.
- Breakage and house exterior services use part keys, materials and bounds.
- Cats, insects and ambience use the covered outline, lamp position and surface material.

Residential hardscape begins at the last nosing. `approach` lines draw the walk until that item exists.

### Used, with fallbacks

- **`building-shell-generator`** is a spec only. When it exists, pass `R` as the entry datum to `planShell`, and use its 0.20 m attachment strip. A surveyed datum from the shell wins over `R`. Until then change `homeFacade` as described below.
- **`facade-material-palettes`** is a spec only. When it exists, use `bindFacade` for piers, solid rails and enclosure bases, with separate runs. Until then use the material library's `brick`, `concrete` and `wood` families through `bind`, tinted with the house's wall colour.
- **`exterior-door-family`** exists. Call `ExteriorDoors.bind(owner, revision, records)` for the enclosure door, with a revision that rises on every call. It throws at once on a bad record and rejects `ready` on a failed load, so catch both. Then draw the enclosure with a passable opening and no leaf, and report it. Call `release` when the page unloads.
- **`roof-kit`**, **`sitting-leaning-lying-poses`** and **`smart-object-actions`** have no code. Their fallbacks are the simple roof, the existing `seated` pose on chairs, and `PorchLife`. When `smart-object-actions` arrives, it alone decides who uses a place, and `PorchLife` stops.
- **`per-house-facade-fitting`** may supply an override with a roof polygon, open or enclosed state, step side and door link. A surveyed override beats the table here. Remove its temporary porch from each door this item adopts.
- **`residential-lot-layout`** will hold the reservation. Until then use the fitting test in this spec.

Register as a Thing with ID `porches-steps-and-stoops` and only built items in `requires`.

### Changes to existing code

- `homeFacade` in `src/city-homes.ts` draws its door frame at `dy`. Draw it at `dy + deckRise` at both detail levels with doors. Its only game caller, `src/city-skin.ts`, passes the lookup. `citySkin` is called by `src/buildings.ts`, `tests/city.test.mjs` and `tests/albert-392.test.mjs`, so the lookup is optional and its absence means today's door.
- `homeDoor` keeps its leaf, trim, sill, mailbox and lamp. It omits its flat canopy under a covered form. Elsewhere the canopy stays and rises with the door.
- The sloped canopy across a wing is omitted when that wall has a covered porch. On other walls add `R` to its `cap`. If that fails the eave test, use the flat canopy. Of 50 wing doors, 17 have covered forms.
- `homeEntries` does not change. Five tools, three tests and three audits in `tools/world/findings/` also use it. The survey test's 2.376 m eave clearance is measured from grade and does not change. Add a test that the clearance above `R` is at least 2.41 m on every raised door.
- `fixed` in `src/things/door-handling/mounts.ts` reads the current frame, so handles rise with the door.
- `height` in `src/physics.ts` gains a `porchFloor` query just before `patioHeight`, under the same outdoor conditions. Do not reuse `patioHeight`, which `src/vietnam.ts` owns. `roof` and the camera's `soffit` test each take the minimum of their present value and `porchCeiling`.
- `src/household.ts`, `src/neighbours.ts` and the saved value `inventory.books = 'porch'` do not change. `tests/household.test.mjs` and `tests/household-play.mjs` must still pass.
- `src/response.ts` route code does not change. Callers that need a deck height use `porchSurface`.
- Delete no file.

## Coverage

These counts come from the first prototype, less the 72 Garden Villas doors.

| Zone | Verandah | Entry | Enclosed | Screened | Wood | Precast | Ramp | Pad | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| early | 44 | 26 | 18 | 3 | 14 | 12 | 3 | 14 | 134 |
| garden | 11 | 36 | 10 | 4 | 6 | 29 | 1 | 6 | 103 |
| postwar | 0 | 56 | 10 | 1 | 28 | 48 | 2 | 20 | 165 |
| suburban | 15 | 144 | 16 | 5 | 45 | 400 | 11 | 67 | 703 |
| row | 0 | 36 | 0 | 0 | 6 | 63 | 3 | 18 | 126 |
| **Total** | **70** | **298** | **54** | **13** | **99** | **552** | **20** | **125** | **1,231** |

The covered forms total 435 and the raised forms 1,106. Of the early doors, 91 of 134 are covered.

Risers are 0 on 125 doors, then 1 on 17, 2 on 373, 3 on 569, 4 on 134, 5 on 12 and 6 on 1. The ramp draw selects 36 houses and 20 have room. Chairs appear on 44 verandahs, 107 entries, 39 enclosed and 7 screened porches, giving 90 × 2 + 107 = 287. Precast units have two rails on 285 doors, one on 263 and none on 4. Sample order and tolerances may move a few doors between forms.

Write the placement tool to `tools/things/porches-steps-and-stoops/place.mjs` and its table to `public/assets/things/porches-steps-and-stoops/placements.json`. The table stores a digest of the map, terrain and classification files, and the build fails when it is stale. If the map changes, rerun the tool and use its counts in the checks.

All 1,197 houses are in Waterloo. The same tool covers Kitchener when its houses exist, using the district rules above. For a surveyed two-storey verandah there, stack a second deck and rail at the upper floor on the same posts.

Campus residences, apartment lobbies, shops and civic buildings have their own items.

## Art direction

**Silhouette.** The four covered forms must differ in outline: a wide shadow band with columns, a small hood on two posts, a glazed room and a dark mesh room.

**Materials.** Use the material library's `wood`, `brick`, `concrete`, `metals` and `glass` families. Painted wood wears at tread centres, handrail tops and post feet. Precast has short rust stains below rail sockets. Lattice is dirty in its lowest 0.15 m. Wear uses the library's `bucket`: clean, used and worn shares of 20, 65 and 15 per cent. Model cobblestones at the near level.

**Text.** There is none on the porches except the existing house number plate.

**Asset kit.** Make the parts with a Blender script in `tools/things/porches-steps-and-stoops/` and export one GLB with the five posts, bracket, balusters, rail, tread, precast nosing, lattice panel, pier cap, gutter, enclosure and screen bays, ramp curb and chair. Stretch only rails, boards and beams, never a column, baluster or brick.

**Detail.** Use three levels, following `asset-pipeline`. The switch distances are chosen starting values. `level-of-detail` handles only courts and streets today, so this item switches its own levels, and must move a switch outward if a reduced view differs. Blocks themselves switch detail at 114 and 137 m and draw to 440 m.

- Near, under 40 m, 8,000 triangles per porch: everything.
- Middle, 40 to 120 m, 1,600 triangles per porch: same outline, balusters as boxes, lattice and mesh as a panel texture.
- Far, 120 to 410 m, 300 triangles per porch: posts, deck, roof, steps, and rails as coverage panels.

The prototype sampled street points and doors with 24 headings each. The view was 79.6 degrees wide. It ignored walls, so real views hold fewer. The most raised forms in each band were 4 under 12 m, 8 from 12 to 40 m, 27 from 40 to 120 m and 121 from 120 to 410 m. Adding these maxima gives a safe upper bound: 12 × 8,000 + 27 × 1,600 + 121 × 300 = 175,500 triangles. The most in one view was 126.

Use one batch per material for all loaded porches: painted wood, bare wood, masonry, concrete, metal, roofing, and mesh with glass. That is 7 colour draws. Allow 14 with a second batch, and 14 in each shadow pass. These limits are chosen and not timed. Record the unmodified frame at both positions in check 20 before milestone 6.

**Textures.** Add one 1,024 × 1,024 panel sheet with alpha for lattice, mesh and distant rails. It has a 4 by 4 grid of 256 pixel cells with 8 pixels of padding, and uses ten. At BC7 or ASTC 4×4, one byte per pixel with mipmaps, it takes 1,024 × 1,024 × 4/3 = 1.40 MB. Geometry may use 24 MB for all loaded porches, a chosen limit.

**Reference.** Render the finished masonry pier beside `referenceFor('facade-material-palettes', 'bay')`, and the wood column beside the approved bench from `art-reference-set`. Until then use `campus-bench.glb`.

## Milestones

```json
[
  {
    "title": "Precast stoops, wood landings and doors at deck height",
    "goal": "Add the placement tool and table, the precast, wood and pad forms, the raised door and canopy, floor and side collision, and the test controls. The player can walk three equal steps to a door level with the landing."
  },
  {
    "title": "Open entry porches and full-width verandahs",
    "goal": "Add decks, skirts, the five post families, rails, roofs, headroom and rain cover, and the surveyed open porches. No roof crosses an upper window."
  },
  {
    "title": "Enclosed and screened porches",
    "goal": "Add glazed and screened enclosures with working outer doors, moved mailboxes and lamps, and the surveyed sunroom. The player can enter with a stable camera and reach the original front door, which stays locked."
  },
  {
    "title": "Accessibility ramps",
    "goal": "Add ramp landings, 1 in 12 and 1 in 10 ramps along the wall or straight out, curbs, handrails and sloped walking surfaces. The player can go up the ramp and down the steps without a jump or a snag."
  },
  {
    "title": "People who sit and wait outside",
    "goal": "Add seasonal chairs, step seats and standing places, and run the small porch schedule until the action service exists. Residents sit or wait on the deck, and arrive and leave only while unseen."
  },
  {
    "title": "Every house on the map, at every distance",
    "goal": "Place all 1,231 records, finish the reduced levels and batching, meet the performance budget and pass the existing house, door and delivery tests."
  }
]
```

## Acceptance checks

### Shared setup

Nothing below exists yet. Each milestone delivers what its checks use. Before milestone 6 only the seven table houses, the surveyed houses and any house named by `restage` are placed, each from the milestone that adds its form. All others keep today's door. Except for check 20, use the capture harness on the local `?qa` build at 1,440 × 900. Unless a check says otherwise, the case uses `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear` and `seed` 37. Replacing `Date.now` alone does not set the game's clock. Wait for `body.ready`, `walk.things.ready` and the porch's `ready` event. Call `walk.freeze()`, `await walk.streaming.drain()` and `walk.controls.clear()`, then `await walk.go(x, z, yaw, pitch)`, `walk.update(0, true)` and `walk.render()`. Send keys as case inputs and advance time in 60 Hz ticks. Positions are east and south in metres, with height in the middle of three numbers. A yaw of `h` faces `−(sin h, cos h)`.

Milestone 1 delivers `walk.porchesQA`. It has `plan(id, door)`, `counts()`, `trace()`, `events()`, `floor(x, z, feet)`, `stand(x, z, yaw)`, `camera(position, target)`, `form(id, form)`, `detail(level)`, `hide(on)`, `restage(id)`, `hold(stage)`, `fail(stage)`, `release()` and `clear()`. Milestone 5 adds `person(id, door, action, at, minutes)`. `stand` places the player on the porch surface, because `walk.go` alone would choose the ground below. `camera` overrides the player camera, so turning the player does not move it. `trace` records position and speed at each tick. `person` bypasses only the chance draw. Set the season with `when`, and temperature and rain with the existing `environment-state` fixture, for example `{"global": {"celsius": 20, "precipitation": "none"}}`.

Height limits are 0.005 m and position limits are 0.03 m unless given. The poses were computed from map and terrain data. In that data every player start is outside buildings, water, trees and present barriers, and every camera sight line is clear of buildings, terrain and trees. Parked cars and later objects are not covered, and no pose was seen in the game.

| Name | House and form | Player start (x, z), yaw, pitch 0.05 | Start height | Side camera | Wide camera and target |
|---|---|---|---:|---|---|
| S | 248 Shakespeare Drive, 220675420, precast | (−439.820, 742.308), −0.0201 | 6.731 | (−445.809, 8.457, 741.688) | (−440.232, 19.371, 762.804) to (−439.730, 8.648, 737.809) |
| V | 137 Albert Street, 220798630, verandah | (1092.100, −82.721), 2.0295 | 4.618 | (1094.308, 6.249, −77.119) | (1110.481, 18.358, −91.798) to (1088.065, 6.225, −80.728) |
| E | 134 Iroquois Place, 222365343, entry | (−241.265, 556.940), −0.6246 | 4.752 | (−245.840, 6.383, 553.026) | (−253.253, 19.258, 573.569) to (−238.634, 6.240, 553.289) |
| N | 187 Longfellow Drive, 225744944, screened | (−514.150, 541.584), 2.6775 | 16.760 | (−509.009, 18.438, 544.717) | (−504.974, 29.301, 523.252) to (−516.164, 18.706, 545.608) |
| G | 39 Central Street, 220798640, enclosed | (1248.523, 4.003), −3.1185 | 3.037 | (1254.533, 4.447, 4.365) | (1251.302, 11.610, −5.564) to (1248.627, 4.696, 8.502) |
| R | Beverley Street, 243697045, ramp | (810.966, 1093.104), −1.0296 | 2.016 | (808.304, 3.443, 1087.704) | (793.396, 15.852, 1103.665) to (814.823, 3.401, 1090.786) |
| Y | Young Street West, 243698118, six-riser verandah | (1446.198, 185.840), −2.9385 | −0.404 | (1452.175, 1.088, 185.119) | (1443.677, 13.994, 173.597) to (1447.105, 1.674, 190.247) |

### Checks

1. Milestone 1, player camera. Start at S. Hold W from 0 s until the player is within 0.75 m of the wall, with a limit of 4 s. The 4.75 m take 2.46 s at 1.93 m/s before acceleration. Expect no jump or stop. The deck is 7.248 + 0.38 = 7.628 m, the treads are 7.454 and 7.280 m and the foot is 7.106 m. Require those heights in the trace. The door sill is flush with the landing, and two black rails stand beside three equal risers. The door still refuses as locked.

2. Milestone 1, wide view. At S use the wide camera. The stoop is centred on the door, its sides meet the lawn with no gap, and the raised canopy stays below the eave. Call `plan(220675420, 0)`. Expect precast, width 1.524 m, depth 1.067 m, three risers and two rails. The door handle, and any mailbox and lamp, keep their heights above the sill.

3. Milestone 1, edge case. From S, set the player on the ground beside the stoop at (−441.979, 737.264), height 7.288 m, facing the stoop with yaw −1.5909. Hold W for 2 s and record with the side camera. The player's radius is 0.29 m, so expect the centre to stop near `u = −0.762 − 0.29 = −1.052`, at (−440.772, 737.288), with the feet on the ground. Query `floor` over the deck centre with feet at 7.288 m. The deck is 0.340 m higher, over the 0.200 m limit, so expect no result. With feet at 7.454 m expect 7.628 m. Add a test box above the landing with `physics.bodies.registerBody`. It rests on the concrete, not on the ground below.

4. Milestone 1, loading faults. At S, call `hold('stage')` and `restage(220675420)`. Expect the old door at grade with no barrier. Call `restage` again and release both loads in order. Expect one porch, one set of barriers and one `ready` event. Repeat with `fail('stage')`. Expect one `failed` event, the old door and a running game. Then start the game without the placement table. Everything else still starts.

5. Milestone 2, player camera. Start at V and hold W until 0.75 m from the wall, with a limit of 4 s. Expect a deck at 4.825 + 0.57 = 5.395 m, treads at 5.225, 5.055 and 4.885 m and a foot near 4.715 m. Expect round columns on brick piers, a lattice skirt, rails beside a 1.50 m stair, and a camera that never shortens for a column. At the top press Space once. The rise stops at 2.42 − 1.74 = 0.68 m, within 0.03 m, and the player lands on the deck.

6. Milestone 2, wide view. At V use the wide camera, then the side camera. The verandah is 8.16 m wide and 2.40 m deep. Its roof top at the wall is at least 0.05 m below the upper window trim. The slope is (0.65 − 0.10) / (2.40 + 0.30) = 0.204, within 0.005, on a shingled hip. At E the slope is (0.20 − 0.10) / (1.80 + 0.30) = 0.048, which is under 1 in 6, so expect a membrane roof with a metal edge.

7. Milestone 2, edge case. Start at Y and hold W until 0.75 m from the wall, with a limit of 4 s. Six risers of 0.174 m climb from about −0.200 m to 0.844 m, equal within 0.005 m. In Y's side and wide cameras every pier and skirt reaches the sloping ground. Repeat with `sky` `Rain`. Drops fall one metre beyond the steps and not over the deck, and `environment-state` `at` reports `open` and `covered` for those two points.

8. Milestone 3, player camera. Start at N and walk to the outer door. Open it with the ordinary door control and go in until 0.75 m from the house wall. Allow 8 s. The deck is 17.306 + 0.57 = 17.876 m and the five rises are 0.181 m. The mesh shows no crawling lines or flicker in ten frames of a 1 m sideways step. Any mailbox and number are on the outside. The front door still refuses as locked.

9. Milestone 3, wide view. Use N's wide camera and G's wide camera. The first shows a dark mesh room and the second a glazed room with a 0.76 m panelled base, each 4.80 m wide. Each has one outer door above the stair and no canopy on the wall behind. Repeat G at `when` `2026-10-06T21:00:00-04:00`. The steps can still be made out, and no new light source is reported.

10. Milestone 3, edge case. In G, use `stand` at (1248.622, 8.302), deck height 3.866 m, with the outer door closed. Turn the view through 360 degrees in 4 s. The camera never passes through glass, wall or ceiling. The arm shortens at once on contact, as now, and recovers at most 15.4 per cent of the remaining gap in one tick, which is 1 − exp(−10 / 60). Then visit 87 Fountain Street, 243698220. `plan` reports enclosed, depth 1.50 m and steps turned to the positive `u` side. Walk its steps both ways. No part of the stair is inside the map's sidewalk strip.

11. Milestone 4, player camera. At R, start at the ramp approach, (817.561, 1095.534), and walk toward (815.176, 1091.566). The ramp is 3.43 m long. The surface is 2.381 − 3.43 / 12 = 2.095 m at its foot, 2.238 m halfway and 2.381 m at the landing. Require those heights within 0.010 m, and no height change over 0.010 m in one 60 Hz tick. The slope itself gives 0.0027 m.

12. Milestone 4, wide view. Use R's wide and side cameras. Two handrails and two curbs reach the foot, the clear width is 0.915 m and the front steps remain usable. `counts()` lists the ramps in the committed table. The prototype gives 20: 11 along the wall at 1 in 12, 6 along it at 1 in 10, and 3 straight out at 1 in 12.

13. Milestone 4, edge case. At R, walk from the landing down the ramp and cross its curb line at mid-length. The curb and rail stop the player. Then walk down the front steps and expect 2.204 and 2.027 m. Finally call `plan(220492097, 0)`, 182 Erb Street West, whose ramp draw is below 0.03 but which has no room. It gives `ramp:space` as the reason and a complete wood landing. `restage` a house that `counts()` lists with a straight ramp, and walk down its 0.65 m side stair without sticking.

14. Milestone 5, player camera. Start at V with `when` `2026-07-15T18:00:00-04:00` and the fixture at 20 °C, no precipitation. The house's `chairs` draw is 0.445, below 0.60, so expect two chairs, at (1088.037, −79.655) and (1088.436, −78.848). Turn the player to face away from the house and call `person(220798630, 0, 'porch/sit', 1, 5)`. After 2 s turn back. The person already sits on the first chair, facing the street. The seat is at 5.395 + 0.46 = 5.855 m, and the body rests on it with no gap or overlap over 0.03 m. No foot is more than 0.02 m above or below the deck. The front door has not moved.

15. Milestone 5, wide view. Continue check 14. Turn away again and call `person` for `porch/wait`. The second person stands near (1089.404, −80.162), clear of the stair. Watch with the wide camera until both visits pass their minutes. Neither body disappears. Turn the camera away. Expect both `finished` events, free places and an empty deck when it turns back. No body appears or vanishes in view. The talk control starts no conversation with either.

16. Milestone 5, edge case. At V, `stand` the player on the first chair's place and aim `camera` down the street, so that a visit may start. The resident uses the second chair. Reset, start the visit, then remove the chair at 60 s. The resident stands and walks to the sidewalk with no fall and no hovering. At S, `porchSlots` lists a step seat at (−439.277, 7.628, 737.685) with the feet 2 × 0.174 = 0.348 m lower. `person` returns `unsupported` for `porch/step-sit` until the sitting item exists, and for `outside/smoke`. Set the fixture to `rain`, then to 11 °C and dry. The step seat's `weather` condition refuses both, because it needs a dry 12 °C. With `when` on 15 January, expect no chairs at V.

17. Milestone 6, placement. Run the placement tool twice and in reverse block order. Expect byte-identical files. On the map dated 13 December 2026 expect 1,231 records, the zone totals in the Coverage table and no Garden Villas block. Each form total is within 8 of that table, a chosen margin. Commit the tool's own counts, and require them exactly from then on. Expect all rises from 0.125 to 0.200 m, no deck over 0.95 m, no overlapping decks, no covered roof above its limit and no deck or stair sample on a listed strip. Check every record's door height, floor and barriers, without rendering it.

18. Milestone 6, player camera and wide view. Visit all seven poses in the table, then the other surveyed houses. Place the player 5.5 m in front of the door that `plan` gives, or at the nearest dry unblocked point. Every surveyed house shows the detail in its entry, or lists `gable-limited`. Every drawn trim and paint matches `plan`.

19. Milestone 6, reduced detail. At V, S, N and R capture the wide view with `detail('near')` and with the automatic level in the same frozen scene. Then repeat at 45 m and 125 m from the door, 14 m above its grade, looking at the target in the table. The 45 m positions are V (1127.517, 18.825, −100.211), S (−440.614, 21.248, 781.800), N (−489.788, 31.306, 510.371) and R (777.111, 16.001, 1113.453). The 125 m positions are V (1199.247, 18.825, −135.634), S (−442.222, 21.248, 861.784) and R (737.029, 16.001, 1187.425). Houses and trees hide N at 125 m. Allow a difference of at most 2 of 255 in any colour channel of any pixel. Any difference visible at native size fails.

20. Milestone 6, performance. Run this outside the capture harness, which replaces `performance.now()`. Stand at (−155.5, 708.0), yaw 3.1416, height 8.410 m, where the data puts 58 raised porches in the view angle, 27 of them from 40 to 120 m. Repeat at (−77.3, 755.9), yaw 1.8324, height 3.953 m, with 85. Use pitch 0.05. For 20 samples, alternate `hide(true)` and `hide(false)`. Time ten `walk.render()` calls per sample with `performance.now()`, because browser clocks are coarse. End each sample with a one-pixel synchronous read and divide by ten. Do not use the frozen `walk.info()` time. Porches may add at most 1.0 ms to the median and 1.5 ms to the 95th percentile. Both limits are chosen, and no baseline was measured. They may add at most 175,500 triangles to the colour pass and 14 colour draws, read from `walk.info()` with shadows disabled in both states. The added texture memory is at most 1.40 MB.

21. Milestone 6, existing behaviour. Run the city, city survey, 392 Albert, west villas, yard life, household, household play and door tests. All pass. Garden Villas look the same as before. At 318 Lester Street, `plan(219956329, 0)` gives a pad, and the delivery still ends at (440.700, −738.360) with the saved value `porch`. Stand on the deck at V and reload. The game starts at its first travel place. At V the plan is identical, and `stand` gives 5.395 m again.

## Out of scope

- House walls, foundations, the front door itself and any way through it belong to `building-shell-generator`, `per-house-facade-fitting` and `exterior-door-family`.
- Main roofs and the Victory roof extension belong to `roof-kit`, and back decks and balconies to their own building items.
- Front walks, driveways and retaining walls belong to `residential-hardscape`, and lot reservations to `residential-lot-layout`.
- Sitting poses, cigarettes and smoke, and the daily choice to go outside belong to `sitting-leaning-lying-poses`, `smoking-and-vaping` and `daily-routine-planner`. Talking to porch residents and what they notice belong to the crowd and perception items.
- Parcels, theft, holiday decorations, string lights and porch couches belong to the items in the hook list.
- Breakage belongs to the breakage and building destruction items, and new lamps to `residential-night-lighting`.
