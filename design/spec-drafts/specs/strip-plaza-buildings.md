# Suburban strip plazas

## Summary

The game gains a building family for the one-storey rows of 4 to 20 shops that face a parking lot across Waterloo and Kitchener. Each plaza has a divided row of units, a walkway with a canopy, a parapet or false mansard, end returns and a plain back wall on a service lane. Four construction families run from 1960s brick with a flat canopy to 2000s stucco with stone. Larger plazas such as Lackner Centre join anchors to the small shops. The seven plazas already in the game keep their surveyed fronts and gain shared records for posts, shelter, ledges, unit lines and service zones. Every other plaza is planned from footprints and real tenant listings, and unknown or vacant units are never given an invented business.

## References

All sources were read on 24 December 2026 unless a different date is given.

| Source and date | What it shows and what to take from it |
|---|---|
| [NADG, Lackner Centre](https://nadg.com/property/lackner-centre/), undated page | 1405 Ottawa Street North, Kitchener, with 76,173 square feet of retail space (7,076.7 m²) and Food Basics, Dollarama and Rexall as anchors. Take the anchor mix and total area. |
| [NADG site plan of Lackner Centre](https://nadg.com/wp-content/uploads/2025/05/Lackner-Centre_Site-Plan.pdf), uploaded May 2025 | A bent row with 15 labelled tenants: a deep grocery at one end, and 11 small shops and an MTO office between the anchors. The plan says it is approximate. Take the order, the bend and scaled proportions only. |
| [OpenStreetMap way 67789611](https://www.openstreetmap.org/way/67789611), database time 24 December 2026 09:54 UTC | The main Lackner building covers 7,396 m² in a bounding rectangle of 224.7 × 70.5 m. Take the outline and use it to scale the site plan. |
| OpenStreetMap through the [Overpass API](https://overpass-api.de/), same database time | Retail areas, building outlines and businesses in both cities. The results are under Coverage. |
| [City of Waterloo Urban Design Manual, site plan review guidelines](https://www.waterloo.ca/media/qxfjdr4x/site-plan-review-guidelines.pdf), undated, downloaded 24 December 2026 | Pages 132 to 136 give a 2.5 to 3.0 m sidewalk between store fronts and parking, a 6.1 m two-way aisle, 4.5 m along a garbage truck route with 4.4 m of overhead clearance, a 6.0 m fire route at least 3 m from the building and garbage containers about 2.0 × 2.0 m. |
| [City of Waterloo Urban Design Manual, supplemental guidelines](https://www.waterloo.ca/media/vjuhjmwt/supplemental-guidelines.pdf), undated, cites documents to 2019 | Section 3.1.8 asks for coordinated signs with vertical breaks between units and a unit number near each entrance. |
| [History Colorado, Neo-Mansard](https://www.historycolorado.org/neo-mansard), undated | The search summary puts the style's peak in the late 1960s and early 1970s, on small commercial buildings and shopping centres, often as a recladding. The page refused an automated download, so confirm the wording before quoting it. It is not evidence for a named Waterloo plaza. |
| [Onyx Creative, Creating an Authentic In-line Shopping Center](https://www.onyxcreative.com/blog/2018/10/creating-an-authentic-in-line-shopping-center), October 2018 | A later plaza front uses stucco-like insulated finish, simulated stone and fibre cement panels. Take the material combination, not dimensions. |
| `src/plaza.ts` and `public/assets/campus.json`, map dated 13 December 2026 | Surveyed University Shops rows. The west row is 16.44 m deep, the east row 18.58 m and the back row 15.84 m. The back row has 13 structural bays of 6.114 m and two floor levels. East row posts mostly stand on 15-foot centres. These are the best local dimensions. |
| `design/specs/storefront-kit.md` and `design/specs/commercial-building-services.md`, December 2026 | Two player positions tested in the running game on 19 December 2026, the plaza storefront template, and the rear service layout of the back row. |

No source found gives a measured section through a local mansard plaza, so the mansard dimensions below are chosen. A dated photograph or drawing of a named plaza replaces them there.

## Player experience

The player crosses a parking lot toward a long, low row of shops. Each front has its own sign, window and door, but the posts, canopy edge and roofline continue from shop to shop. A takeout shop has one bay, a clinic has two and the grocery at the end is taller and much deeper.

The player steps over a low curb onto the walkway. Under the canopy there is a real soffit overhead, posts on the parking side and glass on the other. In rain the walkway by the glass stays dry while the outer edge is wet. At night the soffit fixtures light the walkway. On sloping land the row and walkway step down at a unit line.

Walking around the end shows the wall's thickness, the closed end of the mansard and the roof edge. Behind are plain masonry, one rear door per shop, meters, bins and a truck lane where one fits.

A good plaza looks like one building rented to many people. A bad one looks like unrelated shop models, with faults such as these:

- a post in front of a door, or a different canopy height at every tenant
- a mansard drawn as a flat brown picture, or open at its end
- signs crossing unit lines
- perfectly equal shops in every plaza
- a blank back wall with no doors
- a second storey caused by a wrong building record

The item adds no prompt, score, input or movement rule. Doors, purchases and conversations keep their current owners.

## Behaviour and numbers

### 1. Frame and authority

Coordinates use the storefront kit's frame. `u` runs right along the front as seen from the parking lot, `h` runs up from the unit floor and `v` runs out from the front wall. All dimensions are metres.

When sources disagree, use this order: a surveyed builder or landmark, a measured record, a dated photograph, then the generated rule. Record the winning source for each field.

A building qualifies as a strip plaza when it passes all of these tests:

1. It is commercial and has one storey. A mapped level count or measured height wins over an inferred storey count. The current classification infers two storeys for 198 of 202 retail footprints, although the 69 plaza units under Coverage are recorded with one level and heights of 3.4 to 5.2 m. Treat a retail block with `levels` of 1 and a height of at most 5.5 m as one storey. A one-level block from 5.5 to 7.5 m counts only as an attached anchor that meets section 7, because this item builds 7.00 m anchor walls. A taller or smaller one-level block touching an accepted row is left out and listed as `tall-member`.
2. It holds 4 to 20 units, by the rules in section 2.
3. No taller building stands over it. This excludes shop rows in apartment podiums.
4. Its fronts face a parking lot or a drive aisle within 30 m. The limit is chosen.

Touching footprints form one plaza when each has an edge or corner within 0.30 m of the other. The tolerance is chosen to close survey gaps only.

### 2. Dividing the row

Use observed unit lines when they exist. Otherwise find the number of structural bays:

`n = clamp(round(L / T), 4, 20)` and `bay = L / n`

`L` is the length of the in-line part without anchors. `T` is 6.10 m for the two brick families, which matches the back row's 6.114 m bays. It is 7.50 m for the two stucco families, which is the storefront kit's plaza template width. Round halves up.

| Length | `T` | `L / T` | Bays | Bay width |
|---:|---:|---:|---:|---:|
| 24.0 | 6.10 | 3.93 | 4 | 6.000 |
| 27.4 | 6.10 | 4.49 | 4 | 6.850 |
| 27.5 | 6.10 | 4.51 | 5 | 5.500 |
| 79.482 | 6.10 | 13.03 | 13 | 6.114 |
| 122.0 | 6.10 | 20.00 | 20 | 6.100 |
| 160.0 | 6.10 | 26.23 | 20 | 8.000 |
| 24.0 | 7.50 | 3.20 | 4 | 6.000 |
| 160.0 | 7.50 | 21.33 | 20 | 8.000 |

A bay may be 3.40 to 12.50 m wide. The lower limit is chosen just below the narrowest surveyed shop, Izna Poke at 3.47 m, and the upper limit just above the two-bay 12.23 m shops. A generated row under 24 m is not a plaza. Split a row over 250 m, `20 × 12.50`, at the bay line nearest its middle.

Join bays into units from left to right with a stable random draw. A unit takes one bay with probability 0.70 and two with 0.30, the shares among the ten back row leases. Accept a two-bay unit only if two bays remain and units already made, plus this one, plus the bays left over, total at least 4. Otherwise use one bay. With 4 bays every unit is therefore single. With 13 bays the average is about `13 / 1.3 = 10.0` units, against 10 in the survey.

Key each draw with the plaza ID, bay index and recipe version. Loading order and nearby plazas must not change it. An observed tenant wins over the draw and may span three or more bays.

The 40 surveyed University Shops leases are 3.47 to 12.77 m wide, with a middle value of 7.23 m.

### 3. Families

| Field | A, brick and flat canopy | B, brick and mansard | C, stucco band | D, stucco and stone |
|---|---|---|---|---|
| Classified years | Before 1969 | 1969 to 1990 | 1991 to 2000 | 2001 onward |
| Walls | Brick | Brown or red brick | Painted block and stucco | Stucco over a stone base |
| Parapet top | 4.25 | 4.25 behind the mansard | 5.50 | 5.50 and 6.30 in alternate groups |
| Canopy depth | 2.40 | 2.40 | 2.40 | 1.50, or 2.40 at towers |
| Post, square | 0.14 painted steel | 0.24 brick or boxed wood | 0.45 stucco | 0.60 with a stone base 0.90 high |
| Feature | 0.20 slab edge, no gable | Shingled false mansard | One 6.30 gable at each end | Corner tower 6.00 wide and 7.60 high |
| Sign band | 3.25 to 4.25 | 3.25 to 4.25 | 3.25 to 4.85 | 3.60 to 4.80 |

Measured height always replaces the default height. Family dimensions are chosen to fit the storefront kit's 3.00 m window head and 4.25 m front, and to give each period a different outline.

The classifier's 1961 to 1980 group covers both brick families. Eight of its 20 years, 1961 to 1968, belong to A, so choose A with probability 0.40 and B with 0.60. The 1969 boundary is chosen from the mansard style's peak. An observed recladding wins over the construction year. Never assume a recladding.

In the committed classification all 202 retail footprints are inferred as 1961 to 1980 and brick, and it holds no Kitchener rows. On that data the draw can only return A or B. Use C or D only where a dated photograph, a listing or a record supports it. A Kitchener building with no era uses the same A and B draw, marked `family-inferred`.
If a measured front is lower than 4.25 m, keep the soffit clearance and shorten the sign band. Below 3.75 m the band is under 0.50 m, which is the sign family's smallest support height, so use its pane fallback. At exactly 3.75 m the band remains.

Family D groups its parapet by unit. Heights alternate, starting with 5.50 m at the left. A tower stands on the corner nearest the main street, and rows longer than 60 m have one at both ends. The length is chosen.

The material library has ten finishes: concrete, brick, asphalt, pavers, glass, metals, wood, fabric, plastics and vegetation. It has no stucco, stone or shingle, and `describe` throws `Unknown finish` for any other name. Use tinted `concrete` for stucco and stone and tinted `asphalt` for shingle, and model their joints and edges as geometry. Wall tints use the classification's cladding value first. Defaults, chosen for contrast with signs, are brick `#8A5642` or `#6B4636`, shingle `#4A3B32`, stucco `#D2C3AA` or `#B9A78C`, stone `#8D8578` and dark metal `#252527`. One plaza uses one wall colour and one accent.

### 4. Walkway and canopy

The walkway is 3.00 m deep, at the top of the city's encouraged range. Its curb follows the lot level and is at most 0.15 m high at a curb ramp. Elsewhere it may reach 0.30 m, because `Walker` steps over any height change up to 0.30 m. The pilot needs this: beside the floor step its curb reaches 0.218 m. A higher edge is an error, `edge-too-high`. The canopy soffit is 3.05 m above the unit floor, and the assembly is 0.20 m thick.

Post centres are 2.10 m from the front wall. This replaces the storefront template's 1.50 m default through the shared post keys that this family supplies. The clear path is `2.10 − 0.225 = 1.875 m` with a 0.45 m post and `2.10 − 0.30 = 1.80 m` with a 0.60 m tower post. Both exceed the storefront kit's 1.50 m minimum, which the template default would miss.

Put one post on every bay line, including both ends, so a run of 13 bays has 14 posts. Add a post at mid-bay when a bay is wider than 7.70 m. The span is chosen. Keep 0.75 m between a post centre and a door centre, measured along the front. Move a post by at most 0.60 m to achieve this. If that fails, leave the post out and mark the canopy as cantilevered over that span.

A canopy run has one height across all units on the same floor level. It breaks only at a floor step, a bend, an anchor or a tower. At a floor step the bay-line post stands on the upper floor and carries both canopy edges. Unit renovations change signs and windows, not the shared canopy.

Family D's 1.50 m metal canopies hang from the wall and have no posts. Only its towers cover the full walkway.

### 5. False mansard

The mansard belongs to this family, not the storefront. It starts at the canopy edge, `v = 2.40`, at `h = 4.25`. It rises 1.50 m over a 1.00 m inward run, to `h = 5.75` at `v = 1.40`. The slope angle is `atan(1.50 / 1.00) = 56.3°`, matching `roof-kit`'s lower mansard slope. The slope length is `√(1.50² + 1.00²) = 1.803 m`. A flat fascia at `v = 2.40` fills the gap from the canopy top at `h = 3.25` up to the mansard at 4.25. For family B it supports the sign band, since it hides the wall behind.

Shingle courses show 0.149 m, the `roof-kit` exposure. That gives `ceil(1.803 / 0.149) = 13` courses, with the top one trimmed under a metal cap. A 0.30 m flat cap sits behind the edge and a painted back panel drops to the roof. The front must have thickness and a visible back from the air.

At a free end, the slope wraps the corner for 1.00 m and closes against the side wall. At a neighbour, it stops with a closed end panel. At a floor step, each run ends separately, and the higher run shows its own cheek above the lower one.

The shell generator accepts mansards as flat facets. Submit these four closed solids to it: front slope, cap, back panel and end piece. `roof-kit` supplies the covering and snow behaviour. Neither has any code today, so milestone 2 builds the same solids and courses in this item's Blender recipe.

### 6. Sloping sites

Sample finished ground at the middle of each bay, 1.50 m from the wall. Group neighbouring bays while their samples stay within 0.15 m of the group's median. A group floor sits at the median plus 0.10 m, unless the floor is measured. The offset is chosen from the pilot's own floor and walk. A step may occur only on a unit line and may be at most 0.90 m. A larger change gives `slope-needs-survey`.

Put stairs across the walkway on the low side of the step. Use `ceil(step / 0.18)` equal risers and treads of at least 0.28 m. The terrain cannot be cut while the game runs, so lengthen all treads equally in 0.04 m steps, up to 0.60 m, until every tread is above the ground beneath it. If 0.60 m fails, report `slope-needs-survey`.

For the back row, `9.158 − 8.384 = 0.774 m`, so there are 5 risers of 0.1548 m. With 0.28 m treads the rising parking edge would bury the lower stairs. Use four 0.56 m treads, `4 × 0.56 = 2.24 m`, from `u = 1.065` to 3.305. Sampling the height code in Node gives tread clearances of at least 0.005, 0.017, 0.008 and 0.030 m from the wall to `v = 3.00`. A 0.90 m step has 5 risers of exactly 0.18 m.

Provide a curb ramp within 3.0 m on each side of the stairs, so the step-free route passes through the parking edge. Each ramp is 1.50 m wide, is cut into the walkway and has a design slope of 1 in 12. A 0.15 m curb therefore needs 1.80 m, leaving a 1.20 m level landing beside the wall. The ramp's foot follows the ground across its width. Where ground stands above the sloping plane, by at most 0.04 m, raise the ramp to 0.005 m above it. On the pilot the low ramp is at `u = −1.20` to 0.30 with a 0.091 m drop, and the high ramp at `u = 6.20` to 7.70 with a 0.128 m drop, 2.895 m from the stairs. The ground stands at most 0.014 and 0.009 m above those two planes.

No shared code supports an outdoor raised floor today. `Physics.stairs` is replaced on every room entry and emptied on exit, and `patioHeight` is one slot already used by `src/vietnam.ts`. Milestone 1 adds a list of outdoor floor providers to `src/physics.ts`, each with an owner, bounds and a height function. `height` takes the highest provider surface that covers a point outdoors, after `plan.floor` and `curbs`. `src/things/player-controller/support.ts` must read the same result. A provider never writes `stairs` or `patioHeight`.

### 7. Anchors

An anchor is an observed grocery, pharmacy, dollar store or similar tenant with at least 500 m² or a front of at least 20 m. The area is chosen as about twice the largest surveyed small shop, 245 m². Never invent an anchor.

This item builds an anchor that shares a wall with small units. `big-box-stores` builds a detached one. The count of 4 to 20 units includes anchors.

| Lackner anchor | Front | Depth | Area |
|---|---:|---:|---:|
| Food Basics | 65 | 51 | about 3,300 m² |
| Dollarama | 47.5 | 21.5 | about 1,020 m² |
| Rexall | 34 | 21 | about 710 m² |

These values are scaled from the approximate site plan with the mapped 224.7 m length, so their tolerance is 10 percent. The other 12 tenants share about `7,077 − 5,030 = 2,047 m²`, or 171 m² each.

An anchor uses the storefront kit's big-box entry, a 12 m entry bay in a 7.00 m wall with a 2.40 m canopy. Its wall is 1.50 to 2.75 m higher than its neighbours, depending on family. Close that side wall with the same cladding. The row may bend at any unit line by up to 45°. Use a mitred canopy and one shared post at the bend.

### 8. Tenants, unknown units and vacancy

`CommercialTenancy` alone says who occupies a unit. This item never uses a trade share to create a business. The states look like this:

| Tenancy state | Plaza result |
|---|---|
| Open or closed branch | Storefront and signs from their owners |
| Unknown | Clean glass with closed blinds, unit number, no name and no lease sign |
| Vacant | Bare unit and blank sign space. `vacant-units-and-turnover` adds paper and lease signs |
| Under renovation | Shell and canopy remain while the unit owner changes its front |

In 27 mapped buildings holding 4 to 20 businesses, 163 businesses were found: 68 food places (41.7 percent), 25 hair, beauty and massage (15.3 percent), 12 convenience stores, 10 pharmacies, 7 dentists and 3 vacant units. Use these numbers to vary examples, not to fill gaps.

Send these chosen requests to `storefront-kit`, which has the final decision. A dentist or clinic may have privacy film from 0.90 to 1.80 m above the floor. A salon keeps its glass clear. A convenience store may cover up to 40 percent of one window with notices.

### 9. Rear and site zones

Give each unit one rear opening for the 1.00 × 2.144 m steel door that `commercial-building-services` and `exterior-door-family` use. Centre it in the unit's first structural bay, the one with the lowest `u`, as the services spec does. An existing or measured opening wins. An anchor may instead have dock openings from `commercial-building-services`.

Reserve these empty zones. This item does not draw their contents:

- `services`: 1.60 m from the back wall, for the services spec's 1.50 m deep landings, meters and bins. Add the exact outline of any steps, bin or transformer pad that reaches further. The pilot's transformer cabinet starts 3.076 m from the wall.
- `lane`: at least 4.50 m wide beyond it, or 6.10 m when two-way, with 4.40 m of clear height.
- `refuse`: `ceil(units / 3)` pads of 2.40 × 2.40 m, which gives 2 for 4 units, 4 for 10 and 7 for 20. The pad gives 0.20 m around the city's 2.0 m container.
- `fire`: 6.00 m wide, starting 3.00 m from the front wall at the walkway edge.
- `pylon`: one 3.0 × 1.5 m site for each street frontage, 3.0 m behind the property line and next to the main driveway, but at least 3.0 m from the driveway edge. The setback follows the city's 3.0 m landscaped strip.

The pilot has no truck lane. A 4.50 m lane would run from site `v = −8.574` to −13.074, and the planned transformer at `u = 12`, `v = −10.8` stands in it. The footpath "Path 2 East" follows at −14.8, with parking from about −18. Publish the lane as `blocked-by-transformer` with its remaining shape.

If a zone does not fit, publish its remaining shape and a reason. Never move a mapped building, tree or parking stall to make it fit.

### 10. Solids, shelter and breakage

Every wall, post, canopy panel, mansard piece, step and curb has a stable part ID, a material and a matching solid shape. Attached parts do not move when a person or car touches them. The person or car stops, slides or takes the response its owner decides. When a part breaks free, both bodies respond through `physics-and-ragdoll`.

Fallback masses are chosen from normal construction. A 0.14 m steel post weighs 52 kg, a brick post 330 kg and canopy construction 60 kg/m². One 6.10 m canopy bay weighs `6.10 × 2.40 × 60 = 878.4 kg`.

A canopy bay rests on both of its bay-line posts and the wall. Losing one post leaves the bay attached. Losing both releases it once, along with its mansard section and fittings. A neighbouring bay stays while one of its own posts remains. Losing the wall ledger also releases it. `damage-model` decides when a part breaks, and this item decides what that part was holding up.

Register each breakable part with `registerPart` using kind `fixture` or `wall` and an existing profile: `steel` for steel posts, `masonry` for brick, stucco and stone, and `wood` for boxed posts and canopy framing. An unknown profile there only warns and becomes masonry, so check names first and refuse the plaza with `bad-profile`. Listeners run while damage events are being delivered, and `registerPart` throws at that time. Queue every resulting change and apply it on the next `update`.

`physics-and-ragdoll` throws `blocked release` when a new body overlaps another, and needs a unique transaction name for each release. Name it from the plaza ID, bay and damage revision. If the release is blocked, hide the bay, remove its solids and leave its rubble out. Report `canopyReleased` with the reason `no-space`. The bay must never stay hanging without support.

`shelter` reports this item's own exposure value. The covered area is sheltered from the wall to the post centres. From there to 0.60 m beyond the canopy edge, exposure rises linearly from 0 to 1, to represent blown rain. With a 2.40 m canopy the ramp runs from 2.10 to 3.00 m, so exposure is 0.5 at 2.55 m.

Nothing draws that ramp today. `surface-weather-layer` knows only `open`, `covered`, `inside` and `unknown` ground, and `environment-state` finds cover only in meshes under the terrain, architecture and site groups. Put plaza models under `arch.group`, or rain will fall through the canopy. The visible wet line is then at the canopy edge, 2.40 m from the wall. Do not add a second wetness writer, because each channel accepts one for the whole map. A released canopy bay provides no shelter from the moment it detaches, and its roof mesh must leave the cover data in the same update.

## States and edge cases

### Loading and replacement

The states are `planned`, `loading`, `ready`, `changing`, `failed` and `removed`. Each request has a generation number.

Prepare the shell, fronts, canopy, mansard and collision out of sight. Publish them together, and hide the old drawing and wall barriers in the same frame. A failure restores both.

`Architecture` in `src/buildings.ts` has no way to hide one layout today. Milestone 1 adds `suppress(layoutId, owner)`, which returns a restore function. It removes the detailed model and the distant model, both made by `Architecture.make`, and stops `update` from building them again. Set `breached` on the shell barriers whose `owner` is that layout, and clear it on restore. `src/city-skyline.ts` needs no change, because it holds only mapped blocks at least 12 m high. `src/aerial.ts` keeps painting the same footprint.

Use the storefront kit's timing of 8 s, a 2 s pause and one more 8 s attempt. After 18 s publish `failed` with a reason. Keep the old building, or the simple mapped building at a new site, with its collision.

Each plaza's load must catch its own errors. The feature itself cannot fail alone: a rejected `setup`, or a missing ID in `requires`, stops every feature and the start of the game. `setup` therefore registers services and starts loads without waiting for them. An `update` that throws releases this feature and all that depend on it.

Cancelling releases staged models. A restart uses a new generation, and a late result from the old one is released without being shown. Removal detaches signs, fittings and listeners before collision and models.

### Changes in play

- **Tenant change:** only that unit's front and sign change. The canopy, posts and neighbours keep their IDs.
- **Units joined or split:** wait until the player is out of both units and 60 m away. The storefront kit requires that distance. Keep the plaza ID and retire the old unit line.
- **Damage:** broken parts stay broken after reload until the repair owner changes them. Repair waits while a person or vehicle occupies the part's space.
- **Unknown data:** a missing height, depth or unit line uses the rule above and is marked inferred. A crossing outline, a front with no approach or a step over 0.90 m keeps the old building and lists an error.
- **Overlapping plaza claims:** the landmark wins, then the surveyed row, then the larger observed unit count, then the lower OSM ID.

### Time, weather and season

The shell does not open or close. Soffit fixtures go to `commercial-night-lighting`. Until it exists, register one warm 3,000 K source per bay with `night-light-rendering`. That service takes candela, not lumens. A chosen 900 lm in a downward cone of 60° half-angle is `900 / (2π × (1 − cos 60°)) = 286.5 cd`. Use a spot with `outer` 60, `inner` 45 and a chosen `rangeM` of 6. Set `gate: 'automatic'`, which fades the light with twilight instead of switching at sunset and sunrise. No power service exists yet. When one does, a power failure sets `enabled` to false through `patch`.

Rain wets the walkway beyond the canopy edge. Snow lies on the roof and mansard through `roof-kit`, never on the sheltered walk. `parking-lot-snow-piles` owns ploughed piles and receives the fire, ramp and door zones as places to avoid.

### Saved state

Save the recipe version, revision and approved unit changes. `damage-model` already saves the state of every damaged part, so do not save broken part IDs again. After a load, read each post and ledger with `readPart` and work out the released bays before publishing the plaza. This creates no falling body and sends no second `canopyReleased`. Rebuild all geometry from the plan. If a newer recipe changes a plan, keep damage by part ID and list any part that no longer exists. Do not save tenant names, hours or signs here.

## Interfaces

### Module

Put runtime code in `src/things/strip-plaza-buildings/`, Blender and planning tools in `tools/things/strip-plaza-buildings/`, and exports in `public/assets/things/strip-plaza-buildings/`.

```ts
interface StripPlazas {
  plan(id: string): Promise<Readonly<PlazaPlan>>;
  plaza(id: string): Readonly<PlazaPlan> | null;
  forUnit(unit: string): { plaza: string; unit: UnitSpan } | null;
  at(bounds: [number, number, number, number]): readonly PlazaPlan[];
  zones(id: string, kind?: ZoneKind): readonly Zone[];
  shelter(x: number, y: number, z: number): number;
  override(id: string, owner: string, expected: number, patch: PlazaPatch): ChangeResult;
  on(listener: (event: PlazaEvent) => void): () => void;
  audit(city?: 'Waterloo' | 'Kitchener'): Promise<PlazaAudit>;
}
```

A plaza ID is `plaza:<lowest member footprint ID>`. A plan holds the frame, member footprints, family, bays, units, anchors, floor groups, canopy runs, posts, mansard runs, rear openings, zones, sources and revision. `plaza`, `forUnit` and `at` answer only for loaded areas. `plan` rejects an unknown ID. `shelter` returns exposure from 0 to 1, and 1 outside every plaza.

Events are `ready`, `changed`, `partBroken`, `canopyReleased`, `failed` and `removed`. Each carries the plaza ID, generation, revision, changed parts and reason. Queue events when the change is complete and deliver them on the next `update`, at most 32 per update, a chosen limit. An error in one listener does not stop the others, and a slow one cannot hold up the swap.

`override` applies a whole patch or nothing. An old expected revision returns `stale`. A second landmark owner returns `owned`. An unknown patch field returns `unknown-field`. `zones` throws `Unknown zone kind` for a kind outside `services`, `lane`, `refuse`, `fire`, `pylon`, `loiter`, `perch` and `ramp`. A caller sending several patches must use the revision each one returns for the next.

### What this item uses

These providers have specs but no code: `building-shell-generator`, `storefront-kit`, `business-signage-family`, `commercial-unit-tenancy`, `roof-kit`, `commercial-building-services` and `art-reference-set`. `surface-parking-lots`, `commercial-night-lighting` and `parking-lot-snow-piles` have only a wishlist entry. Do not list any of them in `requires` until its module exists, because one missing ID stops the whole game. `ctx.get` accepts only listed IDs. Until then, build the fallback below. The other providers have code today.

| Provider | Use and fallback |
|---|---|
| `building-classification` | `BuildingClassification.get(id)` and `inArea(key)` for type, era, cladding and address. The ID is `building-classification/footprints/campus-<footprint ID>`, and only loaded pages answer. Section 1 says when map height wins |
| `placement-data` | Register the layer `strip-plaza-buildings/plazas` and read it with `query` |
| `building-shell-generator` | `planShell`, `stageShell`, `applyShellState` and `onShell`. Supply unit walls, openings, floor groups and mansard facets. Until it exists, export the same solids from this item's Blender recipe |
| `storefront-kit` | `StorefrontKit.bind`, `forUnit`, `parts` and `subscribe`. Supply shared post keys, canopy runs, party cuts and service exclusions. Until it exists, use its 7.50 m plaza template dimensions with plain frames |
| `business-signage-family` | `BusinessSigns.bindFrontage` and `directory`. Supply unit lines, bands and return walls. Until it exists, keep existing signs and leave new bands blank |
| `commercial-unit-tenancy` | `CommercialTenancy.building`, `unit`, `branch`, `history` and `subscribe`. The first three take `(key, instant)`. Until it exists, use `campus.json` shop names for present plazas and unknown elsewhere |
| `surface-parking-lots`, no spec yet | Needs the walkway edge, curb ramps, fire zone, pylon site and lane join. It should return aisle edges, stalls, accessible stalls and islands. Until then use `campus.json` `parking`, `src/streets-lots.ts` and `src/tatham-lot.ts`, and add no stalls |
| `roof-kit` | Shingles, metal cap and snow on the mansard. Until it exists, use this item's own shingles and the present weather surfaces' snow |
| `world-streaming` | `register({id, layer, stage})`. `stage` returns `publish`, `rollback`, `snapshot` and `dispose`. A duplicate ID, or one still loading, throws `Unavailable provider` |
| `level-of-detail` | `registerPart` with a level 0 and its `proof` functions, and `changePart` after damage |
| `damage-model` | `registerPart`, `readPart` and `applyBatch`, under the rules in section 10 |
| `physics-and-ragdoll` | `release`, under the rules in section 10 |
| `night-light-rendering` | `register(owner)`, then `replace` and `patch`. Each fixture needs a non-empty `evidence` |
| `surface-weather-layer`, `environment-state` | Ground wetness from the canopy's loaded roof mesh |
| `save-state`, `capture-harness` | Saving and captures |
| `performance-budget` | `registerCost`. Its `limits` call throws without a calibrated session, so the budgets here are this spec's own |

Resident perception, conversation, memory and gossip are not used.

### Items that depend on this one

- `university-shops-plaza`, `campus-court-plaza` and `westmount-place` already have surveyed parts. They use `override` and keep their drawn fronts.
- `campus-crossing-king-north`, `university-square-weber-plaza`, `erb-west-shopping-district`, `beechwood-plaza`, `bridgeport-plaza-and-walmart`, `parkdale-plaza`, `laurelwood-commons`, `laurelwood-shopping-centre`, `north-and-east-plazas`, `fairway-road-power-centre` and both `kitchener-shopping-plazas` items start with the generated plan. They replace family, unit lines, anchors, colours or whole parts by patch.
- `teen-hangouts` reads `loiter` zones. Offer one leaning place at each post, one sitting place per 1.0 m of clear curb and one group place at each end wall. Never offer a place in a door path, fire route or curb ramp.
- `urban-birds` reads `perch` lines on parapets, mansard caps and canopy edges, with free length and height. Remove a line when its part breaks, and send `changed`.

### Boundaries

`pylon-and-monument-signs` owns the pylon. This item gives it a site and the unit order, and `BusinessSigns.directory` supplies names. Until that item exists the site stays empty.

`dumpsters-and-donation-bins` owns refuse containers. `parking-lot-fixtures`, `parking-lot-lights` and `bollards` own those objects. `mid-century-commercial-buildings` owns street blocks and offices that do not meet the four tests in section 1. Out of scope lists the rest.

### Existing code

Delete nothing. In `src/`, keep these builders as the winning source for their rows: `plaza*.ts`, `arcade.ts`, `storefront.ts`, `shops-front.ts`, `shops-arcade.ts`, `shops-portico.ts`, `city-court-*` and `city-university-*`.

`Architecture.make` in `src/buildings.ts` tries the university, corner and other bespoke fronts first and sends the remaining shop doors to `shop()`. That function passes surveyed tenants, the covered row and the north row to their own builders, and draws its generic front only for the rest. In the current plan those are Phở Anh Vũ, Banh Mi Saigon and Michaels. Keep `shop()` for them and for any new shop until an adopted plaza is ready.

An adopted plaza must preserve `Layout` IDs, `strips(e)` door gaps, `Architecture.doors`, room entrances, `northArcadeLimit` (defined in `src/plaza.ts`, called by `src/camera.ts` when no room is active), notices, map icons, saved orders and phone directories.

Other code imports the plaza and shop plans and must keep working:

- In `src/`: `layout`, `site`, `paths`, `stalls`, `patio-posts`, `takeout`, `shoproom`, `vietnam`, the other `shops*` files, `city-retail-*`, and `index.ts` and `qa.ts` in `src/things/exterior-door-family/`.
- In `tools/`: `map`, `shops`, `shops-verify`, `shops-westmount`, `shops-junction`, `shops-check`, `nuri-photos`, `city-court-check`, `city-university`, `city-trees`, `surfaces` and `plaza-decals`. `plaza-signs.mjs` uses only `src/geo.ts`, and `signage.mjs` reads the campus building registry.

Run the `plaza-fascia`, `plaza-shortcut`, `shops`, `shops-art`, `shops-east`, `shops-nuri`, `shops-photos`, `shops-seats`, `shops-turn`, `city-retail`, `west-crafts`, `tatham-lot`, `patio-posts`, `rooms` and `streets` tests before and after. The storefront spec records that `shops-nuri` already fails at line 67, so compare results and do not expect every test to pass.

## Coverage

### The current map

I grouped the one-storey retail blocks in `campus.json` by the 0.30 m rule. Seven plazas pass, with 69 units:

| Plaza row | Units | Centre, east and south | Length × depth |
|---|---:|---|---:|
| University Shops east | 13 | 352, −265 | 94.6 × 27.2 with its corner |
| Campus Court west | 13 | 482, −283 | 56.9 × 53.8, fronts on several sides |
| University Shops west | 12 | 264, −188 | 95.4 × 16.4 |
| University Shops back | 10 | 333, −309 | 79.5 × 15.8 |
| Westmount Place | 9 | 354, 853 | 143.9 × 74.1 with T&T |
| Campus Court east | 7 | 560, −328 | 97.6 × 56.1 |
| University Shops north | 5 | 252, −261 | 43.5 × 19.2 |

The arithmetic is `13 + 13 + 12 + 10 + 9 + 7 + 5 = 69`. Four other groups, with 7, 6, 5 and 4 shops, stand under the Sage 5 and Icon apartment towers and are excluded. Smaller groups of one to three shops are also excluded. Five more one-level shops touch the Westmount Place row but are recorded at 8.13 m: SHORE Centre, Pharmasave Westmount Place, Growers Retail, Popeyes and Yi Fang. List them as `tall-member` for `westmount-place` to settle, and leave their current buildings alone.

These seven rows are `surveyed`. Publish their records without drawing a second front. Lackner Centre is outside the present map.

### Both cities

The wishlist counts 262 retail areas in Kitchener and 153 in Waterloo. On 24 December, OSM ways assigned by their centres gave 261 and 111. The Waterloo difference is unexplained, so the audit reports both numbers.

A retail area is not a plaza. An offline count joined touching buildings inside those areas and dropped houses, garages, roofs, apartments and buildings above one level or under 40 m². It used these evidence classes:

- **Observed:** 4 to 20 mapped businesses or joined unit footprints.
- **Inferred:** fewer mapped units, but at least 24 m long, 9 to 36 m deep, 300 m² in area and 1.5 times as long as deep.

| City | Observed | Inferred | Total candidates |
|---|---:|---:|---:|
| Kitchener | 18 | 52 | 70 |
| Waterloo | 12 | 12 | 24 |
| Both | 30 | 64 | 94 |

Observed candidates are 32.0 to 224.7 m long, with a middle length of 64.3 m and depth of 23.3 m. None had a construction date. These are candidates, so the build must apply all four tests in section 1 and list each rejection. Add classified rows outside mapped retail areas that pass the tests.

Create `tools/things/strip-plaza-buildings/census.mjs`. It stores the dated input, applies these rules, joins the current seven by footprint ID so that none is counted twice, and prints sorted accepted and rejected lists. Every accepted plaza gets one placement row, one family and one owner. Report the resulting family shares, which have no target.

Areas outside the loaded map still get complete offline plans. The audit calls these `waiting-for-map` until `world-streaming` and the terrain owner supply their cells.

## Art direction

The outline matters most: a long level canopy, a repeated post rhythm, uneven unit widths and one or two taller parts.

Use the material library's `brick`, `concrete`, `metals`, `asphalt`, `wood` and `glass` at real scale, with the tints in section 3 for stucco, stone and shingle. Brick courses continue across unit lines. Stucco has 0.01 m control joints at each bay line. Stone has an exposed top ledge and real corner depth. The mansard has separate shingle edges at close range, a metal drip edge and dark space behind its cap.

Darken the lowest 0.30 m of rear walls, and add pale runoff under caps, rust at steel post feet and tyre marks on the curb. Use the library's 20, 65 and 15 percent clean, used and worn split when condition is unknown. One plaza shares its age.

Unit numbers are 0.10 m high, on the glass or door head. Shop text belongs to the sign owner. Do not add real logos to this family's exports.

Render each family beside the brick house window, `bay`, from `art-reference-set`. It has not been built or approved, so until it is, compare with the real back row at A and report that. Compare family B with any dated local mansard photograph the builder can find.

### Budgets

The limits below are for each bay. They are chosen, and are stricter than the shell kit's general limit.

| Part | Full detail | Middle detail | Distant detail |
|---|---:|---:|---:|
| Canopy, mansard, posts, walk and parapet | 4,000 | 1,000 | 250 triangles |
| Shell walls and roof | 6,000 | 1,500 | 400 triangles |
| Storefront kit | 8,000 | 2,000 | 500 triangles |
| Total | 18,000 | 4,500 | 1,150 triangles |

The chosen worst view has 13 full bays, 20 middle and 60 distant. It costs `13 × 18,000 + 20 × 4,500 + 60 × 1,150 = 234,000 + 90,000 + 69,000 = 393,000` triangles. Merge compatible parts so all three layers use at most 108 draw calls, 36 each. Measure shadows as well.

Added to the services spec's plaza totals, this gives 4,151,072 triangles and 1,150 calls on a laptop, under the 5,000,000 and 1,500 ceilings. On touch devices it gives 3,818,427 and 1,073, under 4,000,000 and 1,200. This is calculated, not measured.

Use no private textures. Ninety-three bays cost `93 × 0 = 0 MB`. The shared material arrays use 6.991040 MB in KTX2 with BC7 or ASTC 4 × 4, or 13.982080 MB during a refresh. Keep extra geometry buffers under 24 MB, a limit chosen to hold two copies during a swap.

Distant models keep the canopy shadow, post spacing, mansard slope, parapet steps and lit windows. Let `level-of-detail` switch only where the image test passes.

## Milestones

```json
[
  {
    "title": "Plan a divided brick row with a covered walk",
    "goal": "Deliver the planner, unit rules, outdoor floor providers, the layout suppress hook, stepped floors, family A models, atomic swap, service reads with fallbacks, the capture adapter and QA getter, and the ten-lease University Shops back row as a private pilot."
  },
  {
    "title": "Add the mansard family, end walls and working back side",
    "goal": "Deliver family B with closed ends and floor breaks, matching collision, shelter, rear openings and the service, fire, refuse and pylon zones on the same pilot."
  },
  {
    "title": "Add stucco, stone, towers, bends and attached anchors",
    "goal": "Deliver families C and D, the anchor joins and a neutral review stage, and show an offline Lackner Centre arrangement with fifteen tenants in the correct order."
  },
  {
    "title": "Keep plazas correct through damage, tenant changes and failed loads",
    "goal": "Deliver canopy support loss, saved damage, unit changes, unknown and vacant fronts, cancellation, landmark overrides and hooks for loitering and birds."
  },
  {
    "title": "Cover both cities and qualify every reduced view",
    "goal": "Deliver the census, all accepted plans, the seven surveyed plaza records, visible installation in every available map cell, flight views, measured cost and the regression results."
  }
]
```

## Acceptance checks

### Shared setup

None of these checks has been run in the game. Milestone 1 supplies `node tools/things/strip-plaza-buildings/check.mjs MILESTONE OUTPUT_DIR`. It writes capture cases and runs them through `tools/things/capture-harness/run.mjs`. The game side registers the adapter `strip-plaza-buildings` with `registerCapture`. An adapter has only `prepare`, `ready`, `target`, `observe` and `dispose`, so nothing outside can call a control during a case.

Timed actions therefore travel in the case's `fixtures` entry as `{family, sources, script}`. Each script row is `[tick, action, arguments]`. `prepare` refuses an unknown action, preloads every model the script names and installs the pilot in `family`. A null family leaves the old row in place. The item's `update` plays each row at its tick. The actions are `installPilot`, `removePilot`, `installed`, `family`, `sources`, `forceDetail`, `hold`, `cancel`, `release`, `override`, `breakPart` and `stage`. `observe` returns the plan, part IDs, events, shelter samples and load state. Each milestone adds only the actions its checks use.

Milestone 1 also adds the getter `stripPlazaQA` beside the others in `src/main.ts`, with the same actions plus `reset` and `report`. Use it for planner tests, reloads and timing outside a capture case. `installed(false)` hides this item alone, which `walk.things.stop` cannot do because it stops every feature.

Use `?qa` on Ralph in desktop Chrome with an empty save, seed 12345, a 960 × 540 image at scale 1, `sky: "Clear"` and frozen people, vehicles, doors and exposure. The case field `when` sets both date and clock. D is `2026-09-17T17:03:00-04:00` and N is `2026-09-17T23:00:00-04:00`. Do not replace `Date.now` yourself. One second is 60 ticks. The harness also replaces `performance.now` and `setTimeout`, so load limits advance with ticks and real timings cannot be measured in a case.

`installPilot` hides only the ten old back row leases and installs one test family on the same footprint. It never ships that replacement. Its frame is `local(331.667, −309.362, 0.4967, u, v)`, and the front wall is at `v = 8.864`. In these check notes, `site v` is this frame's value, while `v` elsewhere starts at the wall.

| View | East, south | Ground | Direction |
|---|---|---:|---|
| A, normal player | 338.815, −296.175 | 8.292 | Yaw 0.4967, pitch −0.08 |
| B, higher units | 349.064, −302.867 | 8.989 | Yaw 0.4967, pitch −0.08 |
| C, under canopy | 318.944, −290.864 | 8.292 before the swap | Yaw −1.0741, pitch −0.08 |
| S, stair start | 336.337, −300.746 | 8.239 before the swap | Yaw −1.0741, pitch −0.08 |
| U, damaged bay | 328.742, −289.577 | 8.077 | Yaw 0.4967, pitch −0.08 |
| P, Nuri Village | 345.5755, −250.51835 | 8.238925 | Yaw 0.462, pitch −0.08 |
| L, Lazeez | 268.272, −254.157 | 7.608120 | Yaw 0.50, pitch −0.08 |

P and L were tested in the running game by the storefront spec. A, B, C, S and U were checked only with the map and shell collision code in Node, which found them clear but omits posts, signs and parked cars.

In a case, put the view in `pose` and use a `player` camera. The harness goes there before the pilot is installed and stops if the pose is blocked. Outside a case, await `walk.go`, set `chase.distance` to 2.7 m, call `chase.place` with the same direction, then `walk.update(0, true)` and `walk.render()`.

Recording cameras use the harness's `fixed` kind. Its vertical field is always 56°, its angles are yaw then pitch, and a positive pitch looks down. A horizontal half-field is then `tan(28°) × 16 / 9 = 0.945` of the distance:

- W has its eye at (359.137, 28.000, −265.104) with angles (0.4967, 0.3953). It aims at (338.581, 10.000, −303.027), 46.74 m away, and covers 44.2 m each side, so the 79.482 m row fits.
- R1 has its eye at (297.077, 10.000, −327.012) and R2 at (335.760, 10.500, −347.979), both with angles (−2.6449, 0.04). Each is 25.03 m from the back wall. R1 covers `u = −45.7` to 1.7 and R2 covers −1.7 to 45.7.
- E has its eye at (378.122, 10.607, −311.793) with angles (0.6744, −0.1658), towards (371.057, 12.500, −320.630).
- F1, F2 and F3 look straight down from (341.029, y, −298.512), at `y` of 32, 87 and 202, with angles (0.4967, π/2).

An earlier test at (310.075, −283.026) failed on a missing terrain height. If a view reports that fault, record `terrain-query-missing`, report it to `world-streaming` and do not pass that view.

Set `wait` to `game`, `terrain`, `fonts`, `pose` and `strip-plaza-buildings/ready`. Tick 0 comes after they are ready. Unless a check says otherwise, capture A at 0 s, W at 1 s and A again at 2 s.

1. **Milestone 1, normal player view.** At A and D, install family A. The plan has 13 bays because `79.482 / 6.10 = 13.03`, each `79.482 / 13 = 6.114 m` wide. Supply the ten surveyed units. Mom's, Dine Stination and Yunshang take two bays each and the other seven take one. The front sum is `7 × 6.114 + 3 × 12.228 = 79.482 m`. Yunshang has two doors in one two-bay unit, and the plan must not split it.

2. **Milestone 1, wide view.** From W at D, one canopy runs at each of two floor levels. The 13 bays have 14 post positions. Post centres are at site `v = 8.864 + 2.10 = 10.964`. The canopy edge is at 11.264 and the walkway edge is at 11.864. Tolerance is 0.01 m. Only one post moves: the one at `u = −2.809` is 0.636 m from the door at −2.173, so it moves 0.114 m to −2.923. No other post centre is within 0.75 m of a door centre along the front.

3. **Milestone 1, floor step.** From A at D, the step is at `u = 3.305`. It has 5 risers of 0.1548 m and four 0.56 m treads, from `u = 1.065` up to 3.305. Then start at S, which is `u = 0` and site `v = 9.8`. Hold `KeyW` from tick 180 to 345. At the game's 1.93 m/s walk that is `2.75 × 1.93 = 5.3 m` before starting and stopping losses, so the player must stop between `u = 4.4` and 5.8. The final floor is 9.158 m within 0.02 m, with no blocked frame or fall. Walk down both ramps by the same method from their centres, `u = −0.45` and 6.95, and expect no step over 0.02 m within the ramp. Enter and leave any room, then repeat the stair walk with the same result, because room changes empty `Physics.stairs`. Reset and capture B. At `u = −18`, site `v = 12`, existing ground is 8.28 m, so the curb is `8.384 − 8.28 = 0.104 m`, within 0.02 m. The highest edge on the upper side is 0.218 m, beside the step, which is under 0.30 m.

4. **Milestone 1, division edges.** Run the planner on every length in the section 2 table. Require the listed bay counts and widths. Test 23.99 m and expect `too-short`. Test 250.01 m and expect two plazas. Generate all 4-bay rows with forced draws of 0.95 and expect four single units. Run the inputs in reverse order and expect byte-identical plans.

5. **Milestone 2, normal player view.** At A and D, install family B. The mansard rises from `h = 4.25` to 5.75 with a 1.00 m run, giving 56.3° and 13 shingle courses. The brick wall, sign space, soffit and posts remain separate parts. Nothing shows sky through the slope. Repeat at N, where 13 soffit lights are on and the glass is not a glowing blank.

6. **Milestone 2, wide and end view.** From W, the canopy and mansard break at `u = 3.305`, with a 0.774 m height change and a closed cheek. Then use E. The end wraps 1.00 m and shows no open backing. From F1 the cap is 0.30 m wide and the back panel meets the roof.

7. **Milestone 2, under the canopy and in rain.** At C and D, the clear path is `2.10 − 0.24 / 2 = 1.98 m` and the soffit is `8.384 + 3.05 = 11.434 m` high. The player and camera do not pass through posts or soffit. Run a second case with `sky: "Rain"`. `shelter` is 0 at 2.10 m from the wall, 0.5 at 2.55 m and 1 at 3.00 m, within 0.01. The surface weather service reports `covered` ground at 2.20 m from the wall and `open` ground at 2.60 m, on each side of the canopy edge at 2.40 m. The inner walk stays dry.

8. **Milestone 2, back side.** From R1 and R2 at D, `observe` lists ten rear openings of 1.00 × 2.144 m, one per lease, each centred in the lease's lowest-`u` bay. Every opening not hidden by one of the trees behind the row is visible in the right place. This item draws no rooftop unit or meter. The pilot's lane reads `blocked-by-transformer`. Ten units reserve `ceil(10 / 3) = 4` refuse pads. Test 4 and 20 units and expect 2 and 7. Test lanes of 4.49 and 4.50 m, which refuse and accept a one-way truck route. A blocked zone gives a reason and moves no tree or parked car.

9. **Milestone 3, normal player view.** At A and D, install family C, then D. C has a continuous band to 4.85 m and two 6.30 m gables. D alternates 5.50 and 6.30 m parapets and uses 0.90 m stone bases. Its row is 79.482 m, more than 60 m, so it has two 6.00 m towers. Test 60.00 m and expect one tower. Stone corners have depth and no stucco crosses a control joint.

10. **Milestone 3, wide anchor view.** The harness has no neutral scene, so this milestone delivers the `stage` action. It hides the world's drawing, adds a flat grey 400 × 400 m ground at height 0 and stages the Lackner fixture with its row origin at (0, 0). `removePilot` or `dispose` restores the world. Keep the player at A. Use a fixed camera at (0, 80, 180) with angles (0, 0.4182), aimed at the origin. At 197.0 m it covers 186 m each side, so the 224.7 m row fits. Expect 15 tenants, made of 3 anchors and 12 others. Food Basics is at one end, with Dollarama then Rexall at the other. Scaled anchor sizes match section 7 within 10 percent. The assembly says `inferred-interior-lines`, because the published plan is approximate.

11. **Milestone 3, joins and limits.** In the same stage, put a fixed camera 8 m in front of the grocery's inner corner at 1.66 m high, facing the wall with pitch −0.25. The case generator reads that corner from the adapter's `target('grocery-corner')`. The 7.00 m anchor wall closes `7.00 − 5.50 = 1.50 m` above a family C neighbour and `7.00 − 4.25 = 2.75 m` above family A. Bends of 45.0° are accepted and 45.1° are refused. A tenant of 499.9 m² with a 19.9 m front is not an anchor. Either 500 m² or 20.0 m makes it one.

12. **Milestone 4, normal player damage view.** At U and D with family B, script `breakPart` on the post at `u = −15.037` at tick 120. A `masonry` post loses a quarter of each dose, and one contact is limited to 200, so `breakPart` sends two contacts of 200 through `applyBatch`. Both canopy bays beside it stay. At tick 240 break the post at `u = −8.923` in the same way. Exactly one bay between them, 6.114 m wide, is released, with one `canopyReleased` event. Its canopy mass is `6.114 × 2.40 × 60 = 880.4 kg`. A capture case cannot reload the page. Repeat the two breaks through `stripPlazaQA` in an ordinary `?qa` page, flush the save, reload the page with the same storage and install family B again. The bay is still missing, no second event is sent, both neighbours remain, and shelter there is 1. In another run, block the fall space with a test body and expect the reason `no-space` with no hanging bay.

13. **Milestone 4, wide unit changes.** From W, set University Convenience to unknown, then vacant, then its original tenant, at ticks 120, 240 and 360 with the `sources` action. This stands in for `commercial-unit-tenancy`. Capture U as well. Unknown has blinds and no name. Vacant has a blank sign space. The canopy, posts and other nine units keep the same IDs. No state creates a business or a lease sign by itself.

14. **Milestone 4, late and failed loads.** At A with a null starting family, script `hold` for family B at tick 120, `cancel` at 180, family C at 240 and `release` of the late B result at 300. Only C may appear. In a second run of 1,200 ticks, also from null, request B at tick 0 and stall both attempts. At `8 + 2 + 8 = 18 s`, tick 1,080, there is one `failed` event, and the original ten surveyed fronts, their doors and collision remain. Send an old revision to `override` and expect `stale`. Send an unknown field and expect `unknown-field`. Break a parapet and expect its bird perch to disappear. No loiter place overlaps a door, ramp or fire zone.

15. **Milestone 5, normal player views and regressions.** Remove the test pilot. At A, P and L, at D and N, capture the released build with `installed(false)` and `installed(true)`, in two cases with the same seed. The surveyed fronts must be identical, with at most 2 of 255 difference in any channel of any pixel. The seven current records contain 69 units. The Sage 5 and Icon shop groups have no plaza record, and the five Westmount shops at 8.13 m are listed as `tall-member`. All named regression tests give the same results as before.

16. **Milestone 5, wide city coverage.** Run the census on the stored 24 December data. Before the section 1 tests, expect 70 Kitchener and 24 Waterloo candidates, `30 + 64 = 94` in all. Give every candidate one accepted or rejected result with a reason. The accepted IDs equal the placement IDs, with no duplicates. Then capture W with the pilot installed and one loaded overview for each accepted plaza in the current map. Plazas without map cells say `waiting-for-map`.

17. **Milestone 5, reduced detail and flight.** Install each family on the pilot. From A, W, F1, F2 and F3, at D and N, force full detail, then automatic, then each qualified reduction. Allow at most 2 of 255 difference per channel at every pixel and no outline difference. Require an actual reduction in at least W or F2. Then inject an error of 3 and require failure. Repeat W with one canopy bay missing.

18. **Milestone 5, performance and data edge.** Run this in an ordinary `?qa` page, because the harness replaces the clock. At A and W, warm five frames in each mode, then record 20 pairs with `stripPlazaQA` switching the pilot off and on. The time limits below are chosen, not timed, so record the unmodified frame time in both views first. Time `walk.render()` plus a one-pixel read at (480, 270) with `performance.now`. Sort the results. The increase is at most 2 ms at rank 10 and 4 ms at rank 19. Read `walk.info().calls` and `.triangles` immediately after rendering. They count the whole scene, so use the difference between on and off, and count the removed old row from `report`. The item, shell and storefront layers together stay within 393,000 triangles and 108 calls, and private texture use is 0 MB. Feed the classifier's inferred two storeys with a map level of 1 and height 4.281 m. The result must still be one storey.

## Out of scope

- Real tenants, hours, staff and vacancy belong to `commercial-unit-tenancy`. Turnover, paper and lease signs belong to `vacant-units-and-turnover`.
- Front glass, frames and doors belong to `storefront-kit` and `exterior-door-family`. Shop interiors belong to their room owners.
- Sign faces belong to `business-signage-family`, and freestanding signs to `pylon-and-monument-signs`.
- Stalls, aisles, islands and prices belong to `surface-parking-lots`. Lane paving belongs to `service-lanes-and-loading`.
- Rooftop, meter, dock and rear door equipment belongs to `commercial-building-services`.
- Detached supermarkets and power-centre boxes belong to `big-box-stores`. Fast-food pads, gas stations and podium shops belong to their own building families.
- Named plazas' own details belong to the landmark items under Interfaces.
- Crime, loitering, birds, repairs, snow clearing and deliveries belong to their own systems, which read this item's places, parts and events.
