# Living rooms, family rooms and dens

## Summary

Homes in Waterloo and Kitchener get living rooms that look arranged by the people who live in them. An older house has a formal front room around a fireplace or window. A 1980s or 1990s house has a family room around the TV. Some 1970s houses have a sunken den with a wide stone fireplace. A condo has one open living area with a clear walk to the kitchen and the glass. This item chooses the kind of room, its focal point, its TV size and its seating plan, and registers them as a programme with the furnishing generator. It also ships the fireplace family and the sunken-floor step, which no other wishlist item owns.

## References

All web pages were read on 23 December 2026. No video was timed, because this item adds no player action.

- [348 Browning Place, Waterloo](https://wrxpropertygroup.com/listing/348-browning-place-waterloo-40872509/), listed 22 October 2026, built 1969. It has a "sunken living room", two wood fireplaces and a family room of 5.99 by 3.99 m. Take the sunken room and the den size. It gives no step depth.
- [Ontario Building Code section 9.22](https://www.buildcodes.ca/part-9/9-22-fireplaces/), 2024 edition, effective 1 January 2025. A hearth is noncombustible and extends at least 400 mm in front of the opening and 200 mm beyond each side. Nothing combustible sits within 150 mm of the opening. A combustible part that projects more than 38 mm sits at least 300 mm above the opening. Take these as hard limits.
- [Survey of Household Energy Use 2019, table 6.5a](https://oee.nrcan.gc.ca/corporate/statistics/neud/dpa/showTable.cfm?type=SH&sector=aaa&juris=ca&year=2019&rn=49&page=1), Natural Resources Canada. Ontario has 2,301,969 homes with a fireplace and 3,278,064 without, so 41.3% have one. Ontario has 1,472,467 gas, 573,359 wood and 537,174 electric fireplaces.
- [Table 6.5b of the same survey](https://oee.nrcan.gc.ca/corporate/statistics/neud/dpa/showTable.cfm?type=SH&sector=aaa&juris=ca&year=2019&rn=50&page=1), Canada by dwelling type. A fireplace is present in 4,424,617 of 8,836,089 detached homes (50.1%), 596,172 of 1,962,369 double and row homes (30.4%), 281,188 of 1,804,474 low-rise apartments (15.6%) and 132,640 of 1,420,167 high-rise apartments (9.3%). Take the shares by dwelling type.
- [Table 11.1b of the same survey](https://oee.nrcan.gc.ca/corporate/statistics/neud/dpa/showTable.cfm?type=SH&sector=aaa&juris=ca&year=2019&rn=84&page=1), televisions by household size, Canada. Take the TV counts below.
- [Living room layout guide](https://room-planner.andrechek.com/guides/living-room-layout/), updated December 2026. A coffee table sits 36 to 46 cm from the sofa, and people can talk comfortably up to 2.4 to 3 m apart. Take both ranges.
- [TV viewing distance chart](https://pixlcanada.ca/tv-viewing-distance-chart/), 25 October 2026. It gives distances for a 40 degree and a 30 degree horizontal picture. Take 36 degrees from inside that range.
- [The Clutter Culture](https://newsroom.ucla.edu/magazine/center-everyday-lives-families-suburban-america), 1 July 2012, on 32 Los Angeles families. Each new child added about 30% to a household's possessions in the preschool years. Take the 30% step.
- [Conversation pit](https://en.wikipedia.org/wiki/Conversation_pit), no fixed date. The form peaked from the 1950s to the 1970s and many were later filled in.
- [Unit 2007, 60 Charles Street West, Kitchener](https://condos.ca/kitchener/charlie-west-condos-60-charles-st-w/unit-2007-40771548), listed 23 September 2025. It has floor-to-ceiling windows. Only a search extract, not the page, gives its 3.56 by 3.10 m living area and 3.10 by 2.13 m dining area.
- [Sims 4 player discussion](https://steamcommunity.com/app/1222670/discussions/0/596269981728013384/), 21 March 2025. Players disagree on TV range, so avoid a hidden limit.

## Player experience

The player steps into a room and can tell what it is for, because the seats point at one thing.

A formal front room has a mantelled fireplace, two armchairs turned toward it, a sofa opposite and a radiator under the window. It is tidy and usually has no TV. In a family room a sofa and loveseat form an L around the TV, one shelf is full of toys, and a few have escaped onto the floor. In a sunken den the player walks down one or two carpeted steps between two facing sofas toward a wide stone fireplace, with a TV in the corner. In a condo the sofa and TV line the long walls so that the glass stays clear, and a small table marks where the kitchen begins.

A fire can be burning on a cold evening. The player sees moving flames and orange light on the floor and nearest seats, also from the street. The player hears a quiet crackle from wood, a low hiss from gas and a fan from an electric unit.

In a good version every seat has knee room, a path to it and something to look at, and the household shows through the seats, toys and habits. A bad version has a sofa facing a blank wall, a coffee table that blocks the walk, the same symmetrical set in each house, a fireplace with no hearth, or a visible gap at the edge of a sunken floor.

This item adds no prompt, meter or score.

## Behaviour and numbers

### Draws

Every choice here uses `hash('lfr1', building, unit, room, purpose, seed) % 100` with `hash` from `src/things/material-library`. The prefix `lfr1` keeps it independent of the finish palettes. Unit-wide choices use the room key `dwelling`. The purposes are `fire`, `fuel`, `tv`, `sunk`, `depth`, `fill`, `focal`, `layout`, `habit`, `front` and `night`. The seed is the furnishing generator's pinned contents seed for the unit.

Percentages in each table are cumulative cuts in the listed order. A draw below the first cut takes the first entry, and equality takes the next one. An entry whose conditions are not met passes to the replacement named beside it, and never causes a second draw.

### Which room is which

Assign each lounge one kind by the first matching row. Areas and rectangles are clear floor from the layout plan.

| Kind | Rule |
|---|---|
| `den` | A second lounge in a separate room of at least 2.50 by 3.00 m that no study position has claimed |
| `family` | A second lounge in a zone joined to the rear kitchen, at least 3.00 by 3.20 m outside the cooking and dining zones |
| `open` | The dwelling's living room is joined to its kitchen or dining zone by an opening of at least 1.80 m |
| `front` | The living room is enclosed, faces the street, and either the house was built before 1945 or the dwelling also has a `den` or `family` lounge |
| `common` | Any other living room |

The layout generator promises one living room per dwelling but no family room. This item looks for a second lounge in this order: a zone the layout marks `family`, a declared den, then the free part of a joined rear volume. If none fits, the one living room serves the whole household. A study requirement always wins a declared den, which `home-offices-and-study-rooms` then owns.

A lounge below grade belongs to `basements-generator`. A lounge shared by separate leases is `common` with the `ring` layout described below.

### Focal point

The furnishing generator's default order is a supplied focal point, window, fireplace, media wall, then longest clear wall. This item always supplies the focal point, so its choice wins over that default. A household practice or surveyed fitting wins over both.

| Kind | Focal shares in percent | Replacement |
|---|---|---|
| `front` with a fireplace | fireplace 70, window 20, TV 10 | TV becomes fireplace when no TV is assigned here |
| `front` without a fireplace | window 60, seats facing one another 25, TV 15 | TV becomes window when no TV is assigned here |
| `family` | TV 100 | fireplace, then window, then seats facing one another |
| `den` | fireplace 65, TV 35 | whichever one exists, then window |
| `open` | TV 75, window 25 | window when there is no TV |
| `common` | TV 80, fireplace 10, window 10 | a missing fireplace becomes TV, and a missing TV becomes window |

These shares are chosen, because no source counts how rooms are arranged. A window focal point needs a clear glazed width of at least 1.00 m, also chosen. If no window qualifies, the seats face one another.

### Televisions

Draw the household's TV count from `tv`. The shares come from table 11.1b, rounded to whole percent. The final column holds the remainder, which includes five or more sets.

| Household size | 0 | 1 | 2 | 3 | 4 or more |
|---|---|---|---|---|---|
| 1 | 4 | 56 | 29 | 7 | 4 |
| 2 | 2 | 31 | 42 | 18 | 7 |
| 3 | 0 | 28 | 35 | 22 | 15 |
| 4 or more | 0 | 22 | 35 | 24 | 19 |

The survey withholds the "none" figures for three or more people as unreliable, so those cells are chosen as 0. Give the first TV to `family`, `open` or `common`, in that order of existence. Give the second to a `den`. A `front` room gets a TV only when at least two exist, no `den` takes the second and its focal draw is TV. Offer the remaining number to `bedrooms-generator` and `basements-generator` as `spareTelevisions`.

A home with no `family`, `open` or `common` lounge gives its first TV to the `den`, and failing that to the `front` room.

Choose the screen size from 24, 32, 43, 50, 55, 65 and 75 inches. A 16:9 screen is 0.8716 times its diagonal in width and 0.5625 times its width in height. Take the largest size that meets all three rules:

1. The horizontal picture angle from the main seated eye is at most 36 degrees, chosen inside the 30 to 40 degree range of the viewing chart. The angle is 2 × atan(width / (2 × distance)).
2. The size is at most 50 inches for a reused set, 65 for standard and 75 for premium. These caps are chosen to follow the furnishing generator's acquisition tiers.
3. The screen is at most 0.30 m wider than its stand, or leaves 0.10 m of wall on each side when mounted. Both are chosen to prevent an overhanging set.

A 24 inch screen is 0.531 m wide and reaches 36 degrees at 0.818 m. Below that distance place no TV and report `tv-too-close`. The limit is 44.0 inches at 1.50 m and 58.7 at 2.00 m. At 2.555 m or more the angle allows 75 and the tier decides. There is no maximum distance.

The main seated eye is 1.15 m above the seat's floor and 0.30 m in front of the sofa back. Both are chosen until the sitting pose supplies its own eye. A TV on a stand has the lower edge of its screen 0.05 m above the stand top. A wall-mounted TV has its centre 1.10 m above the floor. A screen above a mantel has its lower edge 0.15 m above the shelf. Its centre must be no more than 15 degrees above the main eye, which is chosen. A 65 inch set over a 1.25 m mantel has its centre at 1.25 + 0.15 + 0.405 = 1.805 m and needs (1.805 − 1.15) / tan(15°) = 2.44 m of distance.

When a room has both a TV focal point and a fireplace, `habit` places the TV: 0 to 39 beside the fireplace on the same wall, 40 to 69 above the mantel and 70 to 99 on an adjacent wall. A failed placement moves to the next in that order and wraps once. A working wood fireplace never has a TV above it, so 40 to 69 becomes the adjacent wall.

When the TV is the focal point, at least half the seats see it no more than 45 degrees off its axis. When it is secondary, its stand may turn up to 30 degrees and one seat must meet the same limit. Both are chosen. Prefer a TV wall whose outward direction is not straight toward or away from a window. Add 1.0 to the placement cost described below when the angle between them is under 45 degrees. This is a preference only.

Use a tube TV with a 27 inch 4:3 screen for 10% of reused sets, which is chosen. `home-electronics` supplies it and `furniture-interactions` owns the picture.

### Seating plans

The furnishing generator requires one lounge seat per member aged 3 or more, plus a clear spot beside a carer for each younger child. This item groups those seats and adds one guest seat when all rules still pass.

| Layout | Arrangement |
|---|---|
| `wall` | Sofa backed to the wall opposite the focal point, with one chair turned π/4 toward it |
| `L` | Sofa facing the focal point and a loveseat or chaise at a right angle |
| `facing` | Two sofas or loveseats facing each other across the axis of the focal point |
| `pair` | Two armchairs turned π/4 toward the focal point, a sofa opposite and a lamp by each chair |
| `floating` | Sofa facing the focal point with its back to the kitchen or dining zone and 0.90 m clear behind it |
| `horseshoe` | Seats on three sides, open toward the focal point |
| `ring` | Unmatched single seats and one sofa around the TV, for unrelated tenants |

| Kind | Layout shares in percent |
|---|---|
| `front` | facing 30, pair 25, wall 30, L 15 |
| `family` | L 50, wall 30, floating 10, horseshoe 10 |
| `den` | horseshoe 35, L 30, facing 20, wall 15 |
| `open` | floating 45, wall 30, L 25 |
| `common` | wall 45, L 30, pair 15, facing 10 |

The shares are chosen. Retired readers always use `pair`, and separate leases always use `ring`. These rules win over the draw. If a layout does not fit, try the others in the order `L`, `wall`, `facing`, `pair`. Then try `wall` with the compact 1.80 by 0.80 m seat and separate chairs. Drop the guest seat first, the coffee table second, and side tables third. Never drop a required seat. If no layout fits, return the furnishing generator's `failed` result with the exact constraint.

Plan with the furnishing generator's envelopes: armchair 0.85 by 0.90 m, two-seat sofa 1.65 by 0.90 m and chair 0.50 by 0.50 m. Add these chosen planning sizes, in width by depth:

- a three-seat sofa of 2.10 by 0.90 m
- a chaise of 0.90 by 1.60 m
- a coffee table of 1.00 by 0.55 m and 0.42 m high
- a side table of 0.45 by 0.45 m
- a TV stand of 1.50 by 0.40 m and 0.50 m high, or 1.00 m wide in a room under 10 m²
- a floor lamp 0.35 m in diameter
- a recliner of 0.85 by 0.95 m that needs 1.65 m of depth when open

Keep 0.36 to 0.46 m between a coffee table and the front of the sofa it serves, and use 0.42 m first. In `facing` keep at least 0.90 m on both sides. Keep the fronts of facing seats no more than 3.00 m apart, and every soft piece at least 0.60 m from a wood or gas fireplace opening, which is chosen. Keep the furnishing generator's 0.90 m routes, 0.35 m approach discs, window space and 0.02 m gap behind loose furniture.

Test positions with the furnishing generator's 0.05 m search. Among valid plans, take the lowest cost. Cost is 4 × the mean seat angle away from the focal point divided by π, plus 1.0 for a glare wall, plus 0.5 × the distance in metres between the sofa centre and the focal axis, plus the `habit` term. Ties use the furnishing generator's existing tie order.

### Real habits

Apply one household habit from `habit`. When the room has both a TV and a fireplace, that draw places the TV as stated above and habit 1 applies.

1. From 0 to 54 the sofa stays 0.02 m from the wall even when it could float. Add 1.0 cost to floating it.
2. From 55 to 74 the oldest adult has a favourite chair. It gets the seat nearest the screen or fire axis, a side table on its right and a throw.
3. From 75 to 89 one chair is turned π/4 toward the window instead of the focal point.
4. From 90 to 99 the coffee table sits 0.15 m off the sofa's centre, on the side of the walking route.

Habit 1 does not apply when the drawn layout is `floating`. The shares and offsets are chosen.

A `front` room uses `front` for its second purpose: 0 to 54 kept for visitors, 55 to 74 children's play, 75 to 89 reading and 90 to 99 music. Play needs a child under 13 and music needs a declared musical hobby. Without them the room is kept for visitors. A visitors' room has no loose toys, papers or cups at first furnishing.

With children under 13, loose toys start at round(6 × (1 + 0.3 × (children − 1))) in the least tidy third of homes, half that before rounding in the middle third, and none in the tidiest third. Cap the unrounded count at 11 before any halving. The base of 6 is chosen. Put half, rounded up, within 0.60 m of the play area and the rest on the shelf's open top, under the coffee table or beside the sofa. Never put a toy on a route, a stair or a hearth. The furnishing generator owns the shelf, the 1.20 m play area and its sightline rule, and loose table items.

### Era and finish

Read `buildYear`, `history` and `palette` from the finish palettes. Request `role: 'living'` with the lounge's own room ID for `family` and `den`, because an unknown role would receive the bedroom floor. Sets below are that item's sets.

- Sets A and B have a cast-iron radiator in the room. Reserve its finished size plus 25 mm behind it, and keep seats 0.10 m from its face, which is chosen.
- A set D den or living room uses the palette's shag, hardwood or panelling exactly as given. This item never chooses a floor or wall colour.
- Furniture age follows the owner's tier and the household, never the building year. A 1912 house can hold a grey sectional.
- Joined zones keep one floor and paint event. A rug marks the lounge when the floor is hard: 1.60 by 2.30 m under 14 m² and 2.00 by 3.00 m from 14 m², both chosen. The front feet of the sofa sit 0.20 m onto it.

### Fireplaces

Decide presence with `fire`. The share for a detached house by finish set is A 60, B 60, C 35, D 60, E 60, F 50, G 50 and H 40 percent. The era split is chosen. Weighted by the palette spec's prototype building counts of 24, 16, 114, 216, 196, 306, 70 and 236, it averages 50.4%, against 50.1% in table 6.5b. Use 30% for double and row houses, 16% for apartments in buildings of up to four storeys and 9% for buildings of five or more, in all sets.

Decide fuel with `fuel`, in the order wood, gas, electric.

| Dwelling | Shares in percent |
|---|---|
| Detached, sets A, B and E | 35, 50, 15 |
| Detached, set C | 35, 45, 20 |
| Detached, set D | 40, 45, 15 |
| Detached, set F | 15, 70, 15 |
| Detached, set G | 5, 75, 20 |
| Detached, set H | 5, 60, 35 |
| Double and row | 22, 51, 27 |
| Low-rise apartment | 11, 56, 33 |
| High-rise apartment | 11, 21, 68 |

Detached rows are chosen around the national 28.6, 52.3 and 19.1. The other rows are the survey's shares of fireplaces by fuel. In an apartment of set F or later the wood share becomes gas, chosen because a stack for each wood fire is unlikely in a new block.

Give the fireplace to a `den`, then `family`, `front`, `common` and `open`. In sets A and B give it to `front` first. Use one per dwelling. A surveyed second fireplace is kept.

| Style | Used in | Opening width × height | Breast or case width × depth | Mantel top |
|---|---|---|---|---|
| Brick with wood mantel | A, B | 0.80 × 0.70 m | 1.50 × 0.35 m | 1.25 m |
| Flat stone or brick | C, E | 0.90 × 0.70 m | 1.80 × 0.35 m | 1.25 m |
| Full-height fieldstone | D | 0.90 × 0.70 m | 2.40 × 0.45 m | 1.25 m timber beam |
| Tile and white mantel | F, G | 0.90 × 0.60 m | 1.50 × 0.35 m | 1.25 m |
| Linear flush case | H and any electric unit in a condo | 1.20 × 0.40 m | 1.50 × 0.25 m | none |

Sizes are chosen within the code limits. The mantel's underside is 1.25 − 0.08 = 1.17 m high, 0.47 m above the tallest opening, which passes the 0.30 m minimum. The linear case opening starts 0.40 m above the floor.

Wood and gas openings get a noncombustible hearth 0.40 m deep that extends 0.20 m past each side of the opening. Set D uses a flush slab 0.50 m deep and the full 2.40 m wide. An electric unit needs no hearth. Surrounds are noncombustible for 0.15 m around the opening.

A wood fireplace needs a chimney above it and a gas unit needs a chimney or an outside wall for its vent. Use a chimney reservation from the shell or roof record when one exists, and place the fireplace under it. Otherwise submit the wanted position as a chimney or vent request and place the fireplace with `flue: 'pending'` in the audit. If dated roof evidence or the roof owner refuses the request, keep the surround and fit an electric insert.

### Fire

States are `cold`, `laid`, `lit`, `embers`, `off` and `broken`. Wood uses `cold`, `laid`, `lit` and `embers`. Gas and electric use `off` and `lit`. All values here are chosen for plain readability.

- Wood flames grow from 0.10 to 0.35 m over 20 real seconds, hold for 45 game minutes, then fall to embers for 30 game minutes and end `cold` with ash. A resident can add one log, which restarts the 45 minutes.
- Gas flames reach 0.20 m in 2 s and go out in 1 s. An electric picture fades in and out in 0.5 s.
- Light comes from one point record 0.25 m in front of the opening and 0.30 m above the hearth. Wood is 12 cd at 1,900 K, gas is 9 cd at 2,000 K and electric is 5 cd at 2,200 K, each with a 4.0 m range. Embers are 2 cd at 1,800 K, the lowest colour that `night-light-rendering` keeps.
- Flicker multiplies the flame material's brightness by 0.85 to 1.15 from two sine waves at 1.7 and 4.3 Hz, each with an amplitude of 0.075. The phase comes from the fireplace ID. Electric units do not flicker. Patch the light record only when the state changes, because every `patch` rebuilds the index of all fixed lights. When the browser reports `prefers-reduced-motion: reduce`, use a constant 1.00.
- Sound gains are 0.50 for wood, 0.20 for gas and 0.32 for an electric fan. The audio system has no dBA scale, so tune these by ear.

`household-home-routines` decides when residents light a fire. Until it registers, use this fallback once per occupied dwelling per night. Read 18:00 `celsius` from the weather service's `effectiveAt(instant, overrides)`. Take presence from the occupancy registry once it exists. `resident-model` lists who lives at a home, not who is in it, so unknown presence means no fire. If it is 5 °C or lower and an adult is home, light the fire at 19:00 with a chance of 10% for wood and 30% for gas or electric. Hash the calendar date with the `night` purpose. Turn gas and electric off at 22:30.

### Sunken dens

Only a detached house of set D can have a sunken lounge. Choose one with 20% on `sunk`, a chosen share. The `den` is sunk first, then `family`, then `front`. If the living or den floor was renewed in 1990 or later, `fill` below 25 means the owner filled it in and the floor is flat. The 25% is chosen.

Use `depth` for the drop: 0 to 59 gives one rise of 0.15 m and 60 to 99 gives two rises of 0.15 m with one 0.28 m tread, a total of 0.30 m. Both are chosen, under the layout generator's 0.18 m maximum rise. The step is 1.80 m wide and centred on the opening. The rest of the edge is a vertical face with a 0.03 m nosing. A two-rise edge outside the step has an iron rail 0.90 m high in half of homes, taken from an even `depth` draw. The rest use an open edge with a planter or low shelf 0.30 m deep.

Publish the drop as room floor heights through `Physics.interiorHeight`, not as a `Flight`, which `src/physics.ts` treats as a smooth ramp. A grounded walker takes the height below it in one tick with no step limit, so each 0.15 m rise needs no jump or fall. Judge in the game whether that snap looks right. The step edge offers `perch` points 0.60 m apart when the drop is 0.30 m, for parties and conversation.

The den floor must be supported by the shell. Use, in order, a sunken support already in the shell plan, a split-level landing from `house-split-level-raised-ranch`, or a new shell plan made with a sunken reservation on a ground-bearing floor. Never cut a committed slab and never lower a ceiling below 2.00 m of headroom. If none is available, build the den flat with the same stone fireplace and report `sunken: refused` with the reason.

## States and edge cases

**Plan.** A lounge plan moves from `absent` to `planned`, `prepared`, `ready` and `removed`. The furnishing generator owns the job, its 45 second timeout, publication and rollback. A cancelled or failed preparation leaves the previous complete room in place. A result with an old generation is discarded.

**Loading.** The fireplace and step load through the asset pipeline. The step's collision is part of the shell support and publishes together with its mesh. If the step mesh fails, keep the last complete floor and retry on the next activation. Never publish a hole. If a fireplace mesh fails, keep its breast volume as a plain wall-finish box with collision and report it.

**Later changes.** Plans are made once. A new baby, a new job, season and weather never move furniture. Player edits, theft and breakage belong to Inventory and the furnishing generator. A stolen TV leaves its stand, cables, wall mark, seats and recorded focal point. A renovation changes finishes but not the plan, unless the layout owner publishes a new room.

**Moves.** When a household moves, the fireplace, step and wall mount stay. Loose furniture follows its owner. The next household gets a new plan with its own seed key.

**Fire interruptions.** Lighting becomes final at the actor's accepted contact. Before that point a cancel changes nothing. A lit fire keeps its start as `clock.now().instant` across a reload, and the state is recalculated from elapsed game time, which runs at real speed. A blackout stops electric units and leaves wood and gas lit. Water or an extinguisher puts out a wood fire at once and leaves `cold` with wet ash. A broken gas unit closes its valve and cannot be lit until repaired. A fire with no adult at home for 10 game minutes is put out by the resident before leaving, or burns down by itself if they left in an emergency.

**Contact.** The breast, hearth and step are fixed. A walker stops or slides against them. The physics owner moves a thrown object and sends its damage to the struck part. A body or object inside a lit firebox emits `hot-contact` once per second. `fire-ignition-and-spread` decides burning and injury. Until it exists nothing ignites and the event is logged.

**Breakage.** Break the mantel shelf, each surround panel, glass doors, screen, grate, gas logs and electric panel separately. Masonry chips but the breast stays fixed until the building shell breaks. A broken mantel drops what stands on it. Broken glass clears its collision and leaves a wood fire burning.

**Occlusion and walls.** Firelight does not pass through walls, floors or closed curtains. Fixed lights are masked today only by `Physics` walls, headers and outdoor barriers, so milestone 4 adds a light-only curtain barrier with the night-light owner. A seat cannot use a TV or fire in another room as its focal point unless both lie in one joined zone. Glass passes sight, not movement.

**Edge rooms.** A studio uses `open` and keeps the bed zone outside the seating plan. A room with a pet tank, protected display or prayer space keeps those owner requirements first. A person who uses a wheelchair gets no sunken lounge. If the shell already has one, use another lounge or report that the home needs a ramp.

## Interfaces

Put runtime code in `src/things/living-and-family-rooms-generator/`, with `thing.ts` and `index.ts`. Put the Blender recipes, checker and audit in `tools/things/living-and-family-rooms-generator/`, and exported GLBs and KTX2 files in `public/assets/things/living-and-family-rooms-generator/`. In `requires`, list only features that exist. The host in `src/things/feature-modules/index.ts` stops every feature when a required ID is missing or a `setup` throws, and it offers no late lookup. Later owners therefore list this item in their own `requires` and call `connect`. Catch asset errors inside `setup` and report them through `stats()`.

### Provided

The `Lounges` service has these functions:

- `kind(room)` returns the room kind, focal point, layout, habit and evidence for each choice.
- `plan(input)` is pure. It takes the unit, layout slice, household, palette and seed and returns immutable requirements.
- `seats(room)` returns ordered seat groups with the focal target, view angle and distance.
- `television(unit)` returns the drawn count, assigned rooms, sizes and `spareTelevisions`.
- `connect(owner, provider)` attaches a later service and returns its remover. It throws on an unknown or duplicate owner.
- `fire(id)` returns fuel, state, revision, start instant and flue status.
- `setFire(id, state, actor, revision)` accepts or refuses one change. It refuses an unknown ID, a stale revision, a state that the fuel does not have and a broken unit, each with a named reason.
- `flues(building)` returns chimney and vent requests with position, size and status. `answerFlue(id, accepted, revision)` records the roof owner's answer.
- `sunken(building)` returns requested floor reservations with polygon, drop and step.
- `on(event, listener)` reports `fire-changed`, `hot-contact` and `flue-changed`, and returns an idempotent remover. It throws on any other event name. Call each listener in its own `try`, after the change is complete.
- `audit(city)` and `stats()` return coverage and live resources.

Save fires that are not `cold` or `off`, the last date the evening rule ran for each home, and accepted flue answers, in this feature's one versioned row through `ctx.checkpoint`. The damage model saves broken parts. Everything else is rebuilt from the pinned seed.

### Used

The first four services below exist only as specs, with no code in `src`. Until each ships, QA passes this item plain data in the shape its spec gives.

- **room-furnishing-generator.** Register one programme through `registerProgramme(owner, revision, requirements)`. Send the kind, focal point, ordered seat groups, tables, TV position and clearances. Register the fireplace through `registerFamily`. Read `room`, `object`, `opportunities` and events. It decides fit, ownership, placement and saving. If its programme lacks a focal point or seat group field, add it as optional.
- **interior-finish-palettes.** Read `buildYear`, `history` and `palette`, and `subscribe` for changes. `palette` returns heating but no set letter, so derive the set from `buildYear`.
- **interior-layout-generator.** Read `current`, `roomAt`, `windowRoom` and `validate`. Pass sunken reservations and the wish for a `family` zone as optional owner constraints in `prepare`. Its answer is final.
- **furniture-asset-contract.** Use `define`, `fit`, `points` and `bind` for the fireplace, mantel supports and perch points.
- **night-light-rendering.** Use `register(owner)`, then `replace` and `patch`, for the fire's light record. When `fire-light-and-smoke` exists it takes over flame drawing and chimney smoke, and this item still decides state and position.
- **damage-model.** Give each breakable part its own `registerPart` with kind `fixture` and a named profile. An unknown profile becomes masonry with only a warning.
- **inventory-and-ownership, game-clock, weather-system, environment-state, audio-system, level-of-detail and save-state** also exist in code.

The wishlist families, none built, supply visible furniture: `sofas-and-armchairs`, `tables-and-chairs-home`, `storage-and-shelving-home`, `home-electronics`, `home-lighting-fixtures`, `soft-furnishings`, `wall-decor-and-personal-items`, `houseplants-and-indoor-greenery`, `toys-and-kids-items` and `books-media-and-paper`. Until a family registers, production leaves a data-only requirement. Labelled carriers appear only in test fixtures.

### Consumers

No wishlist item lists this one as a dependency, but these need its results. `window-life` and `window-light-at-night` read `seats`, `television` and `fire`. `household-home-routines` reads seats and calls `setFire`. `crime-burglary` finds the TV through the furnishing objects. `roof-kit` must be asked to answer `flues`, because its spec has no such call. Party and social items read seat groups and perch points. `home-furnishing-by-player` can move everything except the fireplace and step. `student-lodging-houses` uses `ring` and `seniors-residences` can use the fireplaces.

### Existing work

Keep `src/interiors.ts`, `src/furniture.ts`, `west-furnish.ts`, `west-jerome-residence.ts`, `west-jerome-letson.ts`, `west-tv.ts`, HomeLife and `public/assets/lounge-seating.glb` with all their callers, tests and saved values. Those authored rooms win over this generator. Three unlit modelled fireplaces already exist, in `src/west-grebel-dining.ts`, `src/west-jerome-commons.ts` and `src/west-united-hall.ts`. They are not in homes, so leave them unchanged and outside `fire`.

## Coverage

This item covers every dwelling in both cities that receives a generated interior. The current campus export has 1,178 domestic blocks: 866 `house`, 148 `apartments`, 55 `terrace`, 43 `residential`, 38 `dormitory`, 24 `detached` and 4 `semidetached_house`. All 1,178 have only an inferred era of 1961 to 1980, so use the build year from the finish palettes and label it inferred. Dormitories belong to their own item. The same rules run on homes added later.

These counts come from the shipped hash in Node, not the game, over the 866 `house` blocks with unit `1`, room `dwelling`, seed 37 and set D forced.

- The 60% fireplace rule gives 521 homes. The expected mean is 866 × 0.60 = 519.6.
- Their fuels are 177 wood, 277 gas and 67 electric, which add up to 521.
- The 20% sunken rule gives 182 homes. The mean is 173.2. One rise appears in 105 and two rises in 77.
- Of the 182, 107 also have a fireplace.
- Den layouts with room `den` are 297 horseshoe, 271 L, 184 facing and 114 wall, which add up to 866.
- TV counts for a household of two are 10, 247, 380, 161 and 68 homes with 0, 1, 2, 3 and 4 or more, which add up to 866.

In real coverage only detached set D houses can have a sunken lounge. The palette prototype has 216 set D buildings of all domestic types, so expect at most 216 × 0.20 = 43.2 on average.

A home with no second lounge is normal. The audit reports counts by kind, focal point, layout, fuel, flue status and sunken refusal, and lists each missing furniture family.

## Art direction

The seating must identify the room in greyscale.

Build the fireplaces in Blender from a script. Model the opening as a real recess at least 0.30 m deep, with a sooty back, a grate and separate logs. The recess of a shallow linear case is 0.20 m deep. Fieldstone uses irregular stones 0.15 to 0.45 m wide with 15 mm joints and up to 40 mm of relief. Timber beams have uneven edges. Use the library's `brick`, `concrete`, `wood`, `metals` and `glass` families, and register stone, tile and soot through `registerFinish`. Metal trim follows the palette's `metal`. Soot is darkest at the top centre of the opening and fades within 0.20 m. Used mantels have worn front edges.

The step uses the den's own floor finish wrapped over the nosing. Carpet has a compressed strip 0.50 m wide on the walking line. There is no gap at the edge from any camera.

The item has no brand names, logos or readable text.

| Part | Full triangles and draws | Middle | Far |
|---|---|---|---|
| Fireplace with contents | 9,000 and 4 | 2,500 and 2 | 500 and 1 |
| Step, edge and rail | 1,200 and 2 | 400 and 1 | 80 and 1 |
| Flame | 200 and 1 | 80 and 1 | 20 and 1 |
| Own total per room | 10,400 and 7 | 2,980 and 4 | 600 and 3 |

The chosen working set is 1 full room, 8 middle rooms and 32 far rooms seen through windows. This item's worst case is 10,400 + 8 × 2,980 + 32 × 600 = 53,440 triangles and 7 + 8 × 4 + 32 × 3 = 135 draws. The whole furnished lounge, including pieces owned elsewhere, may use 90,000 triangles and 45 draws at full detail. All these limits are chosen and none has been measured.

All fireplaces share one atlas of 16 cells, 4 by 4, each 512 pixels in a 2,048 square. Ship KTX2 that decodes to ASTC 4×4 at one byte per texel. With mips, colour and normal are 5.33 MiB each. A 1,024 square roughness, metal and occlusion map and a 1,024 square flame sheet of 64 frames, 128 pixels each, are 1.33 MiB each. The total is 5.33 + 5.33 + 1.33 + 1.33 = 13.32 MiB once for the city, with a limit of 14 MiB.

Switch detail through `level-of-detail`, which picks by projected size in pixels. Measure and record a qualified size for each level, so that no change is visible. Fire position, flame height and light never change with detail. Render beside the shell kit's reference family `bay`, the 23 Roy Street window bay. If it is not approved yet, use the pipeline's calibration bench and leave the comparison open.

## Milestones

```json
[
  {
    "title": "Choose and arrange lounges",
    "goal": "Ship room kinds, focal points, TV counts and sizes, seating plans, habits and the furnishing programme. Show five test rooms that the live player can walk in, with labelled carriers, clear routes and stable results from local QA controls."
  },
  {
    "title": "Fireplaces that belong to the house",
    "goal": "Ship the five scripted fireplace styles, three fuels, hearths, mantels, breakable parts, flue requests and the electric fallback, and place them in the test rooms with their collision."
  },
  {
    "title": "Sunken dens with walkable steps",
    "goal": "Ship one-rise and two-rise den floors, nosings, rails, perch points, layout reservations and the flat fallback. The player and residents walk in and out without a jump or gap."
  },
  {
    "title": "Fires that burn, glow and end",
    "goal": "Ship wood, gas and electric fire states, flames, light, sound, saving, interruptions and the cold-evening fallback. Show the same fire from the room and through its window."
  },
  {
    "title": "Lounges in homes across both cities",
    "goal": "Run the programme for every generated dwelling, connect available furniture families, report missing ones, add matched reduced detail and meet the performance limits."
  }
]
```

## Acceptance checks

### Common setup

The game was not run for this spec. The poses below come from the shell kit's code and arithmetic. Confirm each at milestone 1 first.

Milestone 1 supplies `node tools/things/living-and-family-rooms-generator/check.mjs --through N --out DIR` and the loopback-only control `walk.loungeQA`, enabled by `?qa` in the same way as `walk.shellQA`. Its functions are `mount({room, household, set, force, carriers, copies, isolate})`, `settled()`, `plan()`, `view(name)`, `drive(track)`, `elapse(minutes)`, `weather(kind, celsius)`, `fire(id, state)`, `light(name, value)`, `fail(name)`, `resume()`, `strike(part, dp)`, `detail(level)`, `audit(input)`, `save()`, `restore(record)`, `stats()` and `reset()`. Later milestones extend it. `force` accepts any draw by purpose. Mounted rooms vanish on reload and never enter the game's save. `save()` returns the record in memory and `restore` remounts from it.

Use desktop Chrome with Metal on Ralph at 1,440 by 900 and scale 1. Start through the capture harness with `when: '2026-10-06T13:00:00-04:00'`, `sky: 'Clear'`, `seed: 37` and `pose: [57.8, 58.1, 0, 0.15]`. It reads minute 780 from the text of `when`, so a UTC time fails. `walk.waterloo.set({minute})` only pins the displayed time. `elapse(minutes)` must call `walk.clockQA.live()` and then `walk.city.elapse(minutes, 'manual')`, which moves the real game clock forward only.

The shell kit's fixture is a picture with private physics. The live player cannot stand on it or touch it, and the ground there is 5.207 m. Milestone 1 must therefore add the mounted room's floor heights, walls and furniture to the live `Physics`, give one test resident a route through the same shapes, and restore every changed field in `reset()`. `isolate` hides all other residents within 8 m, because the shell kit's own version covers only 2.15 by 2.1 m.

Mount each room on its own support, made with the shell kit. Local x runs east, z runs south and y is up. Local (0, 0, 0) is the middle of the north wall's inner face at (57.8 m east, 5.407 m elevation, 55.1 m south). The room is D metres deep, and an apron continues 1.50 m south at the level of the entry floor. The support fills down to the terrain. The south wall has collision outside its opening but is not drawn, so the camera can see in. The ceiling is 2.60 m high. Remove no city object. The campus export has no building within 15 m and no tree within 9 m. The nearest lamp is at (52.26, 56.60), 2.5 m clear of the widest room. If anything else intersects the support, stop and report its ID.

Use these views for each check. A numbered check names any extra view.

- **P** is the normal player view. Stand the player at local (0, D + 0.60), yaw 0, pitch 0.15. The shell kit's eye is 2.104775 m above and 4.795540 m south of the player, so the expected eye is at local z = D + 5.395540 m.
- **W** is the wide view. Put the eye at (63, 10.5, 62), looking at (57.8, 6.5, 55.7). Hide the test room's ceiling and east wall in this view only.
- **I** is a fixed camera at the main seated eye, looking at the focal point, with a 55 degree field.

P uses the live chase camera, whose field is 55 degrees outdoors and 68 inside an active room. The fixture must keep the outdoor field. W and I are independent of the player's aim. Save P and W before and after each command sequence. Start commands at 4 s of stepped time (`walk.step`, 1/60 s) and stop stepping while waiting. Wait for `settled()` and the named event, with a 90 s watchdog. Any unexpected console error fails the check.

Carriers are simple test GLBs with the planning sizes, seat and back shapes, use points, a fabric or wood finish and a visible `TEST` label. The output lists each carrier, and final appearance stays open until the real family replaces it.

| Room | Size east × south | Household and set | Forced plan |
|---|---|---|---|
| R1 front | 4.00 × 3.80 m | Two retired readers, 1912, set A | Fireplace on the east wall, `pair` |
| R2 family | 4.80 × 4.20 m | Two adults, children 1 and 6, 1994, set F | TV on the north wall, `L`, standard tier |
| R3 den | 6.00 × 4.00 m | Two adults, 1972, set D | Fireplace on the north wall, `facing`, TV second |
| R4 open | 3.56 × 5.23 m | Two adults, 2021, set H | TV on the west wall, `wall`, standard tier |
| R5 shared | 3.00 × 3.20 m | Four student leases, 2001, set F | TV on the north wall, `ring`, reused tier |

Openings are 0.90 m wide in R1 (south, centred at x = −0.60), R2 (west, centred at z = 3.70) and R5 (west, centred at z = 0.87). R3 has a 1.80 m opening centred on the south side. R4 is open on the south. Windows have a 0.90 m sill. They span x −0.60 to 0.60 on the north wall of R1, the full north wall of R4, z 0.80 to 2.20 on the west wall of R2, z 1.60 to 3.00 on the east wall of R3 and z 0.20 to 1.10 on the east wall of R5.

### Checks

1. Milestone 1, positions. Mount R1 to R5 with carriers and record P, W and I for each. Compare the piece bounds with this table within 0.01 m, in local metres.

   | Room | Bounds as x range; z range |
   |---|---|
   | R1 | Loveseat −1.98 to −1.08; 1.075 to 2.725. Armchair centres (0.45, 1.10) and (0.45, 2.70), turned π/4 toward the fire. Lamp centres (1.10, 0.66) and (1.10, 3.14). Side table −1.98 to −1.53; 0.60 to 1.05 |
   | R2 | Stand −0.75 to 0.75; 0.02 to 0.42. Sofa −1.05 to 1.05; 3.28 to 4.18. Loveseat 1.48 to 2.38; 1.30 to 2.95. Coffee table −0.50 to 0.50; 2.31 to 2.86. Play area −1.85 to −0.65; 0.95 to 2.15. Toy shelf −2.38 to −1.98; 2.45 to 3.05 |
   | R3 | Sofas −2.25 to −1.35 and 1.35 to 2.25; 1.30 to 3.40. Coffee table −0.275 to 0.275; 1.75 to 2.75. TV stand centre (2.00, 0.57), turned 30 degrees toward the west sofa |
   | R4 | Stand −1.76 to −1.36; 0.90 to 2.40. Sofa 0.86 to 1.76; 0.60 to 2.70. Coffee table −0.11 to 0.44; 1.15 to 2.15. Dining table 0.38 to 1.68; 3.75 to 4.55 |
   | R5 | Stand −0.50 to 0.50; 0.02 to 0.42. Sofa −1.48 to 0.62; 2.28 to 3.18. Armchair 0.58 to 1.48; 1.30 to 2.15 |

   QA forces these poses into the real validator. Require zero overlaps, no piece outside its room and required seats of 2, 3, 2, 2 and 4. R2's seats are for ages 31, 33 and 6, with a clear spot beside the sofa for the child aged 1. The sofa and table are 0.42 m apart in R2 and R4, and R3's sofa fronts are 2.70 m apart. In this milestone R3 is flat, and R1 and R3 have a plain box in place of the fireplace.

2. Milestone 1, walking. In each room from check 1, use `drive` to move the 0.30 m radius player body from the opening to every seat, the TV and the play area, one target at a time, at 1.0 m/s (`walk.p.pace = 1`) and 60 ticks per second, then back. The live `Physics` must hold the fixture first, or this check passes without testing anything. Require a continuous 0.90 m route, arrival within 0.35 m of each approach point and zero contacts. A separate geometry calculation found such routes in all five rooms. In R1 the lane between the loveseat and the nearest chair corner is −0.169 − (−1.080) = 0.911 m. For the edge case, move both R1 chairs 0.02 m west, which leaves 0.891 m. Require rejection with both object IDs. Record P, W and I at the ends of the first and last routes.

3. Milestone 1, TV size. Read the distance and size in R2, R4 and R5. R2's eye is at z = 4.18 − 0.30 = 3.88 and its screen at z = 0.25, so the distance is 3.63 m. A 65 inch screen is 1.439 m wide and fills 22.4 degrees. R4's distance is (1.76 − 0.30) + 1.53 = 2.99 m, giving 65 inches at 27.1 degrees. R5's distance is 2.88 − 0.25 = 2.63 m, giving 50 inches at 23.8 degrees. R5's 1.107 m screen is under its 1.00 + 0.30 = 1.30 m stand limit. Force distances of 0.80, 0.82, 1.50 and 2.00 m on an empty wall at the standard tier. Require no TV with `tv-too-close`, then 24, 43 and 55 inches. Record P and W of R2, and I in all three rooms with the whole screen unobstructed.

4. Milestone 1, choices. For every table, call `plan` at draws 0, each cut minus 1, each cut and 99. Require the lower entry just below a cut and the next at the cut. Test household sizes 1 to 6, an absent TV, an absent fireplace, retired readers, separate leases, a wheelchair user and 0, 1, 2, 3, 4 and 5 children. At tidiness 0 require 0, 6, 8, 10, 11 and 11 loose toys. At 0.5 require 0, 3, 4, 5, 6 and 6. At 1 require none. Mount R2 for habits 0, 55, 75 and 90 and record P, W and I. The four rooms must be visibly different with every route still valid. Reverse the request order and require identical plan bytes.

5. Milestone 1, interruption. Mount R2, then request R4 at 4 s. Cancel at 5 s, request it again at 6 s and deliver the first result at 7 s. Require one ready R4 plan, no effect from the old result and no R2 pieces. Fail the next preparation and require R4 to stay complete. Mount and reset 20 times. Require `stats()` to return to its starting numbers. Record P and W after the restart and after the failure.

6. Milestone 2, fireplaces. Mount R1 with the brick style and R3 with fieldstone, both cold. In R1 the breast occupies x 1.65 to 2.00 and z 1.15 to 2.65. The hearth occupies x 1.25 to 1.65 and z 1.30 to 2.50, so it is 0.40 m deep and 0.80 + 2 × 0.20 = 1.20 m wide. In R3 the breast is x −1.20 to 1.20 and z 0 to 0.45, and the hearth reaches z = 0.95. Mount the other three styles in turn in R2 with its furniture removed and the fireplace centred on the north wall. Require a real recess, 0.47 m from the brick opening to the mantel underside and zero combustible parts within 0.15 m. The nearest chair corner in R1 is about 0.70 m from the opening, above the 0.60 m limit. Record P, W and I, plus an eye-height close view 1.20 m from each opening. No floating stone, open seam or stretched pattern is allowed.

7. Milestone 2, TV above a fire. In R2 use a gas fireplace with a 1.25 m mantel, a 0.35 m breast and a TV face at z = 0.45. The eye distance is 3.88 − 0.45 = 3.43 m. The 65 inch centre is 1.805 m high, so the view rises atan(0.655 / 3.43) = 10.8 degrees and passes. Move the eye to 2.40 m from the screen and require rejection, because the limit is 2.44 m. Change the fuel to wood and require no TV above it. With R2's other furniture fixed, the longest clear wall is 0.80 m on the west and 1.28 m on the east, too short for the 1.50 m stand. Require the adjacent wall to be refused and the TV to wrap to the north wall beside the breast, where 2.40 − 0.75 = 1.65 m is free. Record P and W for the gas and wood cases, and I for the gas case.

8. Milestone 2, flue and damage. Request a wood fire without a chimney record. Require `pending`. Refuse it at 5 s and require an electric insert in the same surround with no change to the seats. Send an acceptance with the old revision at 6 s and require a named refusal and no change. QA calls `answerFlue` itself, because no roof owner exists. Through the damage model's `applyBatch`, strike the wood mantel with 100 DP, then a glass door with 100 DP. Wood loses 100 CP and glass 500, so require both parts at 0 CP, a falling mantel with its test vase, clear glass collision and an unmoved breast. Walk the body into the breast at 1.0 m/s and require it to stop with no penetration. Record P and W before, after the refusal and after both breaks.

9. Milestone 3, sunken den. Mount R3 with two rises. The den floor stays at 5.407 m and the entry floor becomes 5.407 + 0.30 = 5.707 m. The middle tread is at 5.557 m from z = 3.72 to 4.00. Drive the player from local (0, 4.60) to (0, 3.00), then to (−0.81, 2.20), and back at 1.0 m/s. Repeat at the default run speed of 5.8 m/s and with the test resident on its fixture route. Require support within 0.001 m of the three heights when standing still, no jump state, no airborne animation, no camera cut and zero contacts. Record P with its height raised 0.30 m, plus W and I. Repeat with one rise, where the entry is at 5.557 m. Look along the edge from 0.50 m away and require no gap or flicker.

10. Milestone 3, refusals. Mount R3 with no sunken support in the shell. Require a flat floor, the same fireplace and seats, and `sunken: refused` with a reason. Force a wheelchair user and require a flat plan. Set the den floor year to 1989 and 1990 with `fill` at 24, then use 1990 with `fill` at 25. Require sunken, flat and sunken. Fail the step mesh during a refresh and require the earlier complete floor to remain. Drop a 5,000 g test box over the edge and require it to rest on the den floor or tread, never below it. Record P and W for the flat room, the restored floor and the box at rest.

11. Milestone 4, fire timeline. Set R1 to a laid wood fire and light it at 4 s. Require flames of 0.10 m at the start and 0.35 m at 24 s. Call `elapse(44)` and require `lit`. Call `save()`, `elapse(2)`, `reset()` and `restore(record)`, and require `embers`. After `elapse(30)`, 76 minutes from lighting, require `cold`. Check 16 tests a real page reload. For gas require 0.20 m by 2 s after lighting and darkness 1 s after switching off. Cancel one lighting action before contact and require no change. Call `fail('power')`, because no power service exists, and require only the electric unit to stop. Record P, W and I at each named state. Check that the flame multiplier stays from 0.85 to 1.15, that flicker sends no light patch, and that the multiplier is exactly 1.00 when the browser emulates `prefers-reduced-motion: reduce`.

12. Milestone 4, fire from outside and the evening rule. Mount R1 with `isolate` after `walk.waterloo.set({sky: 'Rain', minute: 1260})`, with room lamps off. View its north window from 5 m along the outside normal, at the window's centre height. Require visible firelight inside and no light through the solid wall. Close the test curtain and require the direct light to stop. For the evening rule, pin 5.0 °C and then 5.1 °C with `weather`, pass presence as test data, and elapse past 19:00, using a new evening for each case. With `night` at 9 and 10 for wood, require lit and unlit at 5.0 °C. With 29 and 30 for gas, require lit and unlit. Require all to stay unlit at 5.1 °C, with nobody home and with presence unknown. Record P and W for the first lit case. Require one sound source per lit fire at gains 0.50, 0.20 and 0.32, and none after it goes out. No calibrated meter exists, so leave the listening result open.

13. Milestone 5, coverage. Run `audit` on the 866 `house` blocks with unit `1`, seed 37, set D and a household of two. Require 521 fireplaces, split 177, 277 and 67 by fuel. Require 182 sunken draws, split 105 and 77 by depth, and den layouts of 297, 271, 184 and 114. Require TV counts of 10, 247, 380, 161 and 68. Then run the real palette, layout and occupancy sources, none of which is built yet. If one is still absent, report this part as open. Every eligible dwelling must have one lounge plan or a named refusal. Require zero duplicate fireplaces, wrong-unit objects, missing required seats and carriers. List every absent service and family. Building 219956329 has a palette year of 1983. Its forced unit `1` fire draw is 61, so require no fireplace because the set E share is 60. Building 565144326 has six storeys and a fire draw of 47. Require none, because its share is 9. Mount R1 to R5 and record P and W of each.

14. Milestone 5, matched detail. For R1 to R5 with `isolate`, capture automatic and forced full detail from P, W, I, 5 m and 50 m outside the main window, and 120 m and 15 m directly above with the ceiling shown, because the fixture has no roof. Pause flames at the same frame. Require identical coverage masks and at most 2 of 255 levels of difference per channel at any pixel, the limit used by the shell kit. Play a continuous move from 50 m to 5 m and require no visible switch. R3 must keep the same floor heights in every version.

15. Milestone 5, performance. Compare the empty and mounted scene in the same run at P and W with 1, 8 and 32 copies of R3 in the full, middle and far levels, all fires lit. The shell kit's `stress.ts` draws 8, 16 and 32 shell copies 3.7 by 3.1 m apart, so write this item's own version, 7 by 5 m apart. Count colour and shadow submissions separately as it does. Record the empty scene first, because nothing here has been timed. Require this item's colour share to be at most 53,440 triangles, 135 draws and 14 MiB. Record 300 frames per view after `settled()`. Require at most 2 ms more median frame time and 4 ms more at the 95th percentile, the shell kit's allowances. Report the furniture's share separately. For the edge case mount and release the set ten times, then require zero remaining listeners, lights, sounds and buffers owned by this item.

16. Milestone 5, real homes. No generated home can be entered today, because `enterable-interior-runtime` is only a spec. After it ships, the audit names the lowest-ID accessible dwelling for each kind that exists. Travel to its entrance at minute 780 in Clear, walk in through the door and stop at the lounge entry point. Record the normal player view, a wide view from the opposite upper corner and one view back from the main seat. Require the kind, focal point and seats to match the audit, with every seat reachable. Light a wood fire in one home, reload the page and require the same start instant and state. If no sunken den exists, report zero and use R3. If the runtime is absent, report this check as open.

At each milestone run `npm run check` and, with `node --test`, a new `tests/living-and-family-rooms-generator.test.mjs`, `tests/household.test.mjs`, `tests/home-life.test.mjs`, `tests/west-jerome.test.mjs`, the shell kit's three tests and the material library's `frames` and `world` tests. Add the furnishing generator's test when it ships. Keep captures and reports outside the source folder.

## Out of scope

- Furniture and prop models belong to the wishlist families named under Interfaces.
- `room-furnishing-generator` owns fit, ownership, publication and saving, `interior-layout-generator` room shapes, and `interior-finish-palettes` finishes and heating.
- `basements-generator`, `kitchens-generator`, `dining-rooms-generator` and `home-offices-and-study-rooms` own their rooms and zones.
- `sitting-leaning-lying-poses` and `furniture-interactions` own sitting, napping and TV use. `household-home-routines` owns when residents gather.
- `roof-kit` owns outside chimneys, `fire-light-and-smoke` smoke, and `fire-ignition-and-spread` burning rooms and injury.
- `home-state-follows-life` owns later mess and wear. `home-furnishing-by-player` owns player redecoration.
- Lounges in student residences, hotels and seniors' homes belong to those items.
