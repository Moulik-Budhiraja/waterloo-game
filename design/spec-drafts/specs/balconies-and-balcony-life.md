# Balconies and what people keep on them

## Summary

Every apartment balcony in the game becomes a separate place that belongs to one home. The 3,574 continuous glass strips drawn on 53 buildings today become 6,179 balconies with their own door, guard, floor and side dividers, and the 288 recessed ones on Erb Street West join them. There are four types: steel railing, glass guard, exposed concrete slab and inset loggia. Bikes, chairs, barbecues, drying racks, plants, flags, dishes, boxes and string lights show who lives there, and about one balcony in four is empty. Residents slide the door open, step out to smoke, call, water plants, sit or hang washing, and go back in. The contents follow the season, the weather and the hour, and stay the same after a reload.

## References

No gameplay footage was timed, because the computer this was written on cannot play video. No timing is taken from another game. Every action length names its source or is marked chosen.

- [The use of apartment balconies: context, design and social norms](https://journal-buildingscities.org/articles/10.5334/bc.193), Smektała and Baborska-Narożny, 22 March 2022. It observed 3,198 balconies on 13 estates in Wrocław in June and July 2021, in three two-hour rounds a day. Figure 2 gives the share of balconies with each kind of object: plants 35.6 percent, furniture 23.1, storage 16.8, laundry dryers 16.8, decoration 5.3, and 24.7 empty. Table 2 counts activity. Take the shares and rates. No local count was found.
- [Canadian Tobacco and Nicotine Survey, 2022 summary](https://www.canada.ca/en/health-canada/services/canadian-tobacco-nicotine-survey/2022-summary.html), survey of November 2022 to January 2023, read through its search summary. Cigarette smoking among people 15 and older was 10.9 percent. Take the share of homes with a smoker.
- [Ontario guard rules summarized by a railing supplier](https://misterbaluster.com/blogs/building-code/ontario-obc-railing-baluster-deck-stair) and [a second supplier's summary for condominium balconies](https://medallionfence.com/aluminum-guard-and-railing-systems-for-condo-balconies-and-rooftop-terraces-meeting-ontario-building-code-guard-height-rules/), both undated and read through search summaries on 24 December 2026. Take a guard 1,070 mm high, no opening that passes a 100 mm sphere, and nothing climbable between 140 and 900 mm.
- [Waterloo Zoning By-law 2018-050](https://www.waterloo.ca/media/ybpnbhdm/zoning-by-law-2018-050.pdf), 2018, read through its search summary. A balcony may project at most 1.5 m into a setback. All existing depths, 0.827 to 1.49 m, fit within it.
- [Can I BBQ on my condo balcony?](https://www.lexology.com/library/detail.aspx?g=94ce6cdf-0699-400f-aff2-baedf05cff0d), undated, read only through a search summary. It quotes Kitchener Municipal Code section 736.4.3, which forbids lighting a barbecue on a balcony of a building with two or more dwelling units. Take that rule. The by-law text was not reached.
- [Outdoor fire by-laws in Kitchener-Waterloo](https://www.lovelivinginkw.com/lifestyle/outdoor-fire-bylaws-in-kitchener-waterloo-amp-surrounding-areas), undated, read through its search summary. Waterloo allows propane and natural gas appliances that meet the provincial rules.
- [MULIG](https://www.ikea.com/us/en/p/mulig-drying-rack-indoor-outdoor-white-50228755/) and [FROST](https://www.ikea.com/es/en/p/frost-drying-rack-in-outdoor-white-40244831/) drying racks, read through a search summary on 24 December 2026. FROST opens to 1,340 × 590 × 930 mm and folds to 1,060 × 590 × 60 mm, 4.17 kg. Take the FROST sizes for an original rack with no brand.
- [Bell 20 inch dish kit](https://www.amazon.ca/BELL-SATELLITE-DISH-Satellite-Finder/dp/B01HDRBVKK), undated listing: 508 mm wide, 533 mm high, 120 mm deep. Take the size, never the logo.
- [Nimiq satellites](https://en.wikipedia.org/wiki/Nimiq), page edited 27 April 2026. Nimiq 6 serves Bell from 91.1° west. Take the dish direction.
- [Patio and outdoor furniture](patio-and-outdoor-furniture.md), [furniture asset contract](furniture-asset-contract.md), [building occupancy registry](building-occupancy-registry.md), [level of detail](level-of-detail.md), [exterior doors](exterior-door-family.md) and [mid-rise apartments](mid-rise-apartments.md), project specs read December 2026. Take their interfaces as written.
- Existing code read 24 December 2026: `src/city-facades.ts` (`balconies`), `src/city-albert-towers.ts`, `src/city-icon.ts`, `src/city-lester-front.ts`, `src/west-luther-facade.ts` and `src/west-heights-tower.ts`.

## Player experience

You walk up Lester Street and look up at eight columns of five balconies. One has only a bike leaning on the wall. Another is bare. On a third, lights run along the rail and a dish points south beside a bike. A door slides, a woman comes out with a phone at her ear, stands at the rail, talks for a few minutes and goes back in. You hear the door roll, and her voice as a murmur two floors up.

On older towers, thick concrete floors run past panelled guards. Plants fill one balcony, and boxes and a drying rack fill the next. In January the plants are in, the chairs are stacked, snow lies along the slab edge, and one man smokes, then hurries inside. At night, strings of lights and lit doors show which homes are awake.

A good version looks owned. Neighbouring balconies differ, things stand where a person would put them, the door can still open, and the same balcony has the same bike tomorrow. Avoid these faults of a bad version:

- Every balcony has a little of everything, so none says anything.
- Items float, pass through the guard, block the door or sit on a balcony that nobody can reach.
- The same layout repeats up a column.
- A person appears at the rail without using the door, or stands there for an hour.
- Contents vanish or change shape as you walk away.

The player does not press anything to use a balcony from the street. On one, ordinary controls apply. No meter or prompt is added.

## Behaviour and numbers

Units are metres unless marked. `u` runs along the wall from the middle of a balcony, `v` is height above the balcony floor, and `n` runs outward from the wall. "Chosen" values have their reason beside them.

### From strips to balconies

A row is one strip on one level. A bay is one home's balcony within it. For a row of width `w`:

- `k = max(1, round(w / 5.2))` bays, each `q = w / k` wide. The 5.2 divisor is chosen, because the single-home balconies already on the map are mostly 4 to 7 m wide.
- The narrowest row, 3.153, gives one bay. At exactly 7.8 a row gives two bays of 3.9. The widest, 39.949, gives 8 of 4.994. In the current data every bay is 3.153 to 7.787 wide.

Bays in the same row are separated by a divider. A row of `k` bays has `k − 1` dividers, and its two ends keep a guard return.

Each bay gets the ID `b{block}.{X}.{Z}.{V}`. `X` and `Z` are the bay centre in the plan, east and south, in whole decimetres. `V` is the slab centre above the building base in decimetres. The centre is halfway between wall and guard. Round with `Math.round`. The IDs are written once to a committed table. When a building changes, a rebuilt bay whose centre is within 0.5 m of an old one keeps the old ID, so belongings do not move.

### The four types

| Type | Floor and edge | Guard | Used by |
|---|---|---|---|
| `steel` | 0.18 slab with a 0.18 × 0.05 steel edge channel | Vertical pickets | Mid-rise walls and newer infill |
| `glass` | 0.18 slab, smooth painted edge | Clear or tinted panes between posts | Student towers, Uptown condominiums |
| `slab` | 0.20 exposed concrete with a drip groove and stains | Flat metal panels between posts | Rental towers of the 1960s and 1970s |
| `loggia` | Recessed floor between side walls | Glass in the wall plane | Heights tower, and inset balconies from mid-rise apartments |

All guards are 1.07 high above the floor, from the Ontario rule. In `balconies()` today's top is 1.044 above the slab, so those guards rise by 0.026. At Luther Village and the Heights tower it is 0.9615, so those rise by 0.1085. The floor is where the old slab top is: slab centre + 0.0905 in `balconies()`, + 0.0855 at Luther Village and + 0.095 at the Heights tower. Widths and depths stay as they are now.

- **Steel.** Pickets are 0.016 square at 0.110 centres, which leaves a gap of 0.094, under the 0.100 limit. Posts are 0.045 square and at most 1.50 apart. The top rail is 0.050 × 0.040. The bottom rail is 0.040 × 0.030 with 0.080 beneath it.
- **Glass.** Keep the existing post count, `ceil(w / 1.63) + 1` for a row. Panes are 0.012 thick with 0.015 gaps at the posts, from 0.080 to 1.020 high. The top rail is 0.059 × 0.053.
- **Slab.** Panels are 0.003 thick steel, from 0.080 to 0.960 high, with 0.060 open under the 0.050 top rail. Posts are at most 1.50 apart.
- **Loggia.** The guard spans wall to wall with no returns. Clear depth at the Heights tower is 1.54, from the back glazing at −1.511 to the guard at +0.033.

These section sizes are chosen and meet the opening rule. An existing building's type is `inferred` from its age and facade style until a dated photo replaces it.

Dividers are 1.80 high, 0.040 thick and stop 0.10 short of the guard: frosted glass on `glass`, painted steel on `steel` and `slab`. The height is chosen so neighbours cannot see each other seated.

Colours follow the finish passed today: charcoal finish gives rail 0x515f68, others 0x788995, with slab colours ivory 0xd9d6ca, aluminium 0xb9bbba, charcoal 0x42454a and concrete 0xbcb5a5.

### Door

Each bay has one sliding patio door from the exterior-door family, stock `patio`, 1.80975 wide and 2.0193 high. A draw `hand` below 0.5 puts it at the left end of the bay seen from outside, otherwise at the right. Its frame starts 0.05 from the bay's end. The leaf nearest that end slides, which is the door item's `hand: 1` at the left end and `hand: -1` at the right. The clear way through is about 0.80 of the 1.72 frame. Opening takes 0.84 s, that item's value.

The door item draws each bound door with up to four meshes of its own, only at full detail, so binding every door would break the draw-call budget. This item therefore draws closed doors itself, as instances of the same patio model. It calls `ExteriorDoors.bind(owner, revision, cuts)` for one door at a time, with one owner per bay, `role: 'patio'`, `ready: true` and a `revision` higher than that owner last used. It binds when a visit is due within 30 s (chosen, above the door item's 18 s load limit) and hides its own copy when `ready` resolves. Once the door has shut after the visit it swaps back and releases. A visit whose door is not ready is skipped. Opening from inside unlocks the door, and the patio model has no lock part to lock it again. So this item's closed copy, a solid with no handle, keeps the player out between visits. The door item also saves a row for every door it has moved. Ask it for a `lock` call and a binding that saves nothing; until then accept those rows.

Heights loggias are 3.59 to 4.16 wide between wall centres. The side walls are 0.168 thick, so 3.42 to 3.99 is clear, and `q` for a loggia means this clear width. The patio door fits all of them. A loggia registered later with less than 2.60 clear uses one hinged glazed leaf, 0.90 × 2.02. Every loggia gets a door. Today only half show one.

At near detail, cut the painted wall behind the door with `aperture` from `src/aperture.ts` and draw a dark pocket 1.00 deep with a curtain at its back. The curtain hides the lack of a room. When an enterable home exists there, its room replaces the pocket. The closed door's glass reuses the shader kind, colour and texture coordinates of the wall panel it covers, so its light at night matches the window beside it.

### Placing contents

All draws use one function. `draw(ID, key)` is the FNV-1a hash of the text `balconies|ID|key`, with offset 2166136261 and prime 16777619 in unsigned 32-bit arithmetic. A finishing step follows, and every count in this spec depends on it: `h ^= h>>>16; h = Math.imul(h,0x85ebca6b)>>>0; h ^= h>>>13; h = Math.imul(h,0xc2b2ae35)>>>0; h = (h ^ h>>>16)>>>0`. The draw is `h / 4294967296`.

Each building has a household group. Use the resolved household instead as soon as the occupancy registry supplies one.

- `older`: Luther Village and the Heights tower.
- `working`: the three Cooperage-style buildings, The Bevel, both Onyx towers and Fourteen Princess.
- `student`: every other building north of `z = 0`, the blocks round the two universities.
- `mixed`: every other building.

First, `draw(ID,'bare')` decides whether the home keeps nothing outside. If not bare, each item has its own draw with its own key.

| Key | student | working | mixed | older |
|---|---:|---:|---:|---:|
| `bare` | 0.26 | 0.18 | 0.14 | 0.12 |
| `bike` | 0.26 | 0.16 | 0.22 | 0.05 |
| `boxes` | 0.22 | 0.16 | 0.26 | 0.14 |
| `rack` | 0.20 | 0.16 | 0.28 | 0.16 |
| `plants` | 0.24 | 0.46 | 0.50 | 0.66 |
| `lights` | 0.20 | 0.10 | 0.08 | 0.05 |
| `flag` | 0.10 | 0.03 | 0.04 | 0.03 |
| `dish` | 0.01 | 0.02 | 0.08 | 0.04 |

The rates are chosen so the whole city lands near the Wrocław shares, with students leaning to bikes, lights and flags, and older residents to plants. The present map gives:

| Contents | Count of 6,179 | Share | Wrocław |
|---|---:|---:|---:|
| Plants | 1,867 | 30.2% | 35.6% |
| Stored boxes | 1,046 | 16.9% | 16.8% (storage) |
| Drying rack | 1,005 | 16.3% | 16.8% |
| Bike | 1,080 | 17.5% | counted within storage |
| String lights | 678 | 11.0% | 5.3% (decoration) |
| Flag | 303 | 4.9% | with decoration |
| Dish | 75 | 1.2% | not listed |
| Nothing at all, expected | 1,697 | 27.5% | 24.7% |

The last row is the 1,285 bare balconies plus 35 percent of those with none of the items above, since the patio item leaves 35 percent of balconies without seating.

### Fitting them in

Keep a path 1.00 wide, over the full depth, at the door end of the bay. Nothing may stand in it. The rest is the zone, `Z = q − 1.00`: 2.153 in the narrowest bay and 6.787 in the widest.

Fill the zone from the far end, against the wall, in this order. Each length includes 0.05 of slack. An item that does not fit is left out.

| Item | Length | Size | Needs |
|---|---:|---|---|
| Bike | 1.85 | 1.75 long, 0.60 at the bars, 1.02 high, 13 kg | Depth 1.00 or more |
| Boxes | 0.65 | One to three, each 0.60 × 0.40 × 0.32 | – |
| Drying rack | 1.45 | 1.34 × 0.59 × 0.93 open, 1.06 × 0.59 × 0.06 folded | Depth 1.00 or more |
| Floor planter | 0.50 | 0.40 across, 0.36 high, plant to 0.90 | – |

A home that has plants uses a rail box when `draw(ID,'plantplace')` is below 0.6 or when less than 0.50 of zone is left. Otherwise it uses a floor planter. A rail box is 0.60 × 0.20 × 0.18 and hangs inside the guard with its top at 1.00. It takes no zone.

The largest possible load is 1.85 + 0.65 + 1.45 + 0.50 = 4.45, so a bay of 5.45 or more can hold everything. The narrowest bay holds a bike, or a rack with boxes. The usable depth is the bay depth less 0.11 for the guard. That leaves 0.52 clear in front of a bike at 1.23 deep, and 0.29 at the 1.00 limit. In the current data 37 bays are shallower than 1.00 and get no bike or rack.

What is left of the zone goes to `PatioFurniture.arrange`, which decides the chairs and barbecue. Do not ask it about a bare balcony, or when less than 1.10 is left (234 bays today).

- **Box count.** `draw(ID,'boxcount')` gives one below 0.45, two below 0.80, and otherwise three. Two stand stacked. The third stands on top, at 0.96 high.
- **Everything stands against the wall**, because the guard rule forbids things to climb beside it. The rail box hangs inside, from 0.82 to 1.00 above the floor.
- **Barbecues.** The patio item draws 8 percent of open balconies in Waterloo and 3 percent in Kitchener. A barbecue on a Kitchener balcony is always covered and never lit, under section 736.4.3. All balconies now on the map are in Waterloo.
- **Dish.** It is fitted only where the outward direction is within 75° of the satellite. From 43.47° north, 80.52° west, Nimiq 6 is at azimuth 180 + atan(tan 10.58° / sin 43.47°) = 195.2° and elevation 38.7°. The dish is clamped outside the top rail, its centre 0.25 beyond it and 1.25 above the floor, aimed at that point whatever way the wall faces.
- **Flag.** 0.90 × 0.60, tied inside the guard by its top corners so it hangs flat. The draw `flagkind` gives Canada 45 percent, another country 25, rainbow 15 and an invented campus sports club 15 (chosen).
- **String lights.** 24 warm bulbs, 0.035 across, evenly spaced along the inside of the top rail with 0.04 of sag between ties.

### Seasons and weather

- **Plants** are out from the household's opening date to its closing date, both from the patio item: 10 April + 0 to 40 days, and 5 October + 0 to 41 days. Outside those dates the floor pot stays, empty, and the rail box is taken in. A plant is full from June. From the opening date to 1 June it is at half size (chosen for young bedding plants).
- **Drying rack.** On a dry day of 10 °C or more, it is open with washing when `draw(ID,'dry'+date)` is below 0.40, from 09:00 to 20:00. That is the study's 6.8 percent drying at once divided by its 16.8 percent with dryers. Otherwise it is folded against the wall in the same space. Rain that starts while it is open leaves the washing out and wet.
- **String lights** come on at `civilDusk` from the sun-moon ephemeris when `draw(ID,'lit'+date)` is below 0.60 and go off at 22:30 + 180 minutes × `draw(ID,'off'+date)`. They stay up all year. The date is that of the evening, also after midnight. From 20 November to 7 January the holiday-lights item adds strings only where this item has none.
- **Chairs and barbecues** follow the patio item's storage state.
- **Snow** settles on the outer 0.40 of a covered floor and on all of an open one, through the surface weather layer. That layer gives a covered point no snow today, so publish the outer strip as open. A bike or box gets no snow under a slab.
- **Wind** moves the flag and washing through `WindField.sample`. Its wind is in m/s. Above 60 km/h (16.7 m/s, chosen) the washing is taken in out of view, and nothing else moves.

### People on balconies

One resident at a time may act on a balcony. Time is split into five-minute blocks, numbered 0 to 287 from midnight in Toronto, and dates are written like `2026-07-15`. For each block, `draw(ID, act + '|' + date + '|' + block)` starts a visit when it is below the action's chance. Try the acts in table order and start the first that passes.

| Act | Who can | Length | Chance per block | Study count |
|---|---|---:|---:|---:|
| `smoke` | Smoker's home | 6 min | 0.0168 | 40 |
| `water` | Has plants out | 6 min | 0.0092 | 32 |
| `laundry` | Rack open today | 8 min | 0.0208 | 52 |
| `phone` | Any balcony | 5 min | 0.0031 | 30 |
| `sit` | Patio item placed a seat | 20 min | 0.0056 | 111 |

The chances come from the study's counts over its three rounds of 3,198 balconies, 9,594 looks in all, read as the share busy at one moment. Smoking was seen 40 times, 0.417 percent. With a 6-minute visit that is 0.00417 × 5 / 6 = 0.00347 per block for all balconies. A two-adult home has a smoker with chance 1 − (1 − 0.109)² = 0.206, so a smoker's home has 0.00347 / 0.206 = 0.0168. `draw(ID,'smoker')` below 0.206 marks those homes. Watering divides by the 30.2 percent with plants, laundry by the 16.3 percent with racks and sitting by the 51.5 percent given seats. The smoking length is the middle one in smart object actions. The other lengths are chosen as ordinary times for each chore, call or rest.

Multiply each chance by the hour factor and the weather factor. Both are at most 1, so the largest total for a balcony with everything is 0.0555 per block and never passes 1.

| Hours | `smoke`, `phone` | `water`, `laundry` | `sit` |
|---|---:|---:|---:|
| 07:00–09:00 | 0.6 | 0.6 | 0.6 |
| 09:00–21:00 | 1.0 | 1.0 | 1.0 |
| 21:00–23:00 | 0.6 | 0 | 0.6 |
| 23:00–02:00 | 0.25, students 0.6 | 0 | 0.1 |
| 02:00–07:00 | 0.05 | 0 | 0 |

| Air temperature | `smoke` | `phone` | `water`, `laundry`, `sit` |
|---|---:|---:|---:|
| 15 °C and above | 1.0 | 1.0 | 1.0 |
| 5 up to 15 °C | 1.0 | 0.4 | 0.4 |
| −10 up to 5 °C | 0.6 | 0.1 | 0 |
| Below −10 °C | 0.35 | 0 | 0 |

Rain or snow multiplies smoking and calls by 0.7 on a covered balcony and 0.2 on an open one, and the other three by 0. Wind over 40 km/h halves smoking and stops the rest. These factors are chosen: smokers go out in bad weather, and everyone else waits.

Each visit runs like this. Time zero is the start of the block plus 240 s × `draw(ID, act+'|at|'+date+'|'+block)`.

1. 0 s: the resident stands 0.40 inside the wall line and the door starts to slide. At 0.84 s it is fully open.
2. 0.84 s: the resident walks out at 0.9 m/s to the act's spot, normally the rail in front of the door path, 0.35 inside the guard's inner face. In the shallow 0.827 bay that spot is 0.367 from the wall, so the resident stands sideways.
3. The door closes behind them when they are clear, or stays open when it is 20 °C or warmer.
4. The act runs for its length. `smoke` lifts the hand to the mouth every 35 to 55 s. `phone` holds the phone at the ear and turns the body up to 40° each way every 20 to 40 s. `water` tips a can over each planter for 6 s, then picks off dead leaves for the rest. `laundry` hangs or takes one piece every 20 s, 24 in a full visit, and the pieces on the rack change with it. `sit` uses the seat's own point.
5. The door opens again if it was closed. The resident walks back in, and it closes in 0.84 s. The balcony takes no new visit until 10 minutes after the act's planned length has run (chosen, so one person is not in and out). A visit that would start sooner is dropped. This gap is worked out afresh from midnight each day, so `visit` needs no earlier state. A visit still running at midnight finishes, and `visit` keeps returning it until its walk back is over. If a new day's visit overlaps it, the new one is not shown, but it stays in that day's list and in the counts of check 5.

**Clock.** Visits follow the game clock. The clock stands still while the player has chosen a manual time, so a visit already begun then runs on frame time to its end, and no other starts until the time changes. A clock receipt with any reason other than `tick` is a jump.

**Looking back.** The game has no "the player is looking at me" event, so this item adds the rule. The player looks at a resident when the resident's chest is within 20 m and within 5° of the middle of the camera view (chosen), with a clear `viewCast` between them. After 4 s of that the resident looks back for 1.5 s, then carries on. Balcony residents are `Person` bodies outside `crowd.selected`, so the player cannot talk to them, and this item adds no conversation, gossip or memory. If hit, or if something breaks within 5 m, they flinch, go in within 3 s and do not come out for 10 minutes.

At most 12 residents act at once within 110 m of the camera, and 6 on touch devices, nearest first. At the densest spot on the map 936 balconies face the player within 114 m, and 936 × 2.76 percent is 26, so the cap can bind there. A visit refused by the cap is skipped, never delayed. Visits beyond 110 m are not drawn but keep their times, so a person mid-visit is already there when the player arrives.

### Sound

Through the audio service: the door roll, from the door item; a call as a murmur without words, heard to 14 m; a lighter click to 10 m; water on soil to 8 m; a flag flap above 30 km/h to 12 m. The distances are chosen so the second floor can be heard from the sidewalk and the fifth cannot.

## States and edge cases

**Balcony.** A balcony is `planned`, `loading`, `ready` or `withdrawn`. Until it is `ready`, the building shows the old strip. The change to the new balcony happens for a whole building in one frame. A failure inside a feature's `setup` stops every feature and the map, so `setup` must not await the table, models or materials. Load them afterwards and catch every error. If one fails, the building keeps the old strip, `console.error` reports it once, and the rest of the game runs. An error thrown from `update` would release this item and everything that requires it, so catch there too. It retries when the area next loads.

`src/buildings.ts` builds each model once and nothing rebuilds it when this table arrives. Add a call there that rebuilds one building's near and far models off screen and swaps them in one frame. Buildings load within 440 m and are dropped beyond 485 m. A result that arrives for a building that has since left the area is discarded and its buffers are released.

**Contents.** Each item is `out`, `stored`, `carried`, `loose` or `destroyed`. Season and weather move it between `out` and `stored`, and only when the balcony is outside the camera's view or more than 114 m away. If the player watches past the date, the change waits. `carried`, `loose` and `destroyed` win over the season until the owner's next visit.

**Visit.** A visit is `waiting`, `opening`, `outside`, `closing` or `done`. Interruptions:

- The player leaves the 110 m range: drawing stops, and the visit's clock goes on.
- The time jumps, by sleep or a test: end every visit at once and evaluate only the block that contains the new time.
- Rain starts: `water`, `laundry` and `sit` end within 20 s. `smoke` and `phone` finish.
- The door is blocked by the player's body: the resident waits 2 s and says one line, then tries again every 5 s. The door item decides whether the leaf can move. It checks only the player and `crowd.selected`, so this item must itself hold the door until its own resident is clear.
- The area unloads: release the person, the door hold and every reserved point.

**Reload.** Contents, group, type and layout come from the ID and the table, so nothing is saved for them. Save only what the player or an accident changed: item ID, state, position, and the date it is put right. This needs `version: 1`, an `accepts` check, `save()` and `ctx.checkpoint()` after each final change. A visit in progress is recomputed from the clock.

**Damage.** Register guard panes with `DamageModel.registerPart`, profile `laminated` as the mid-rise item does, when their building is `ready`. A thrown object above that profile's limit breaks one pane. The pane falls as small pieces, its collider goes, and the opening stays open. Pickets and panels dent and stay solid. The building owner replaces a pane after 3 days, with a strip of orange tape across it until then (chosen). When a floor or its wall is destroyed, building destruction layers decides, and this item drops its contents as loose bodies. A person standing there goes to the physics item's fall.

**Contact.** The physics item stops or bounces anything that hits a guard, divider or floor, and the fixed part does not move unless damage breaks it. The player pushes light items such as a pot, box or chair without stopping. The bike falls over above 60 N and slows the player. A resident and the player never overlap: the resident steps aside up to 0.4, or waits.

**Walls, floors and glass.** A resident reacts only to a player they can see. Glass guards, pickets and open doors let sight through. Slabs, metal panels and closed curtains do not. Today `src/things/perception/scene.ts` treats every `outdoor` collider as a post or a wall, and both block sight. Milestone 2 adds a `clear` mark to a barrier, which that file and `viewCast` skip, and sets it on glass and picket guards.

**Standing on a balcony.** `Physics.height(x, z)` has no general raised floor, only a list of special places that use `walkY`. The mid-rise item's first milestone adds a floor and ceiling provider to `height` and `roof`. If it does not exist yet, add it here in Milestone 2. It picks the slab nearest below `walkY`, so the ground under a balcony keeps its own height. Build guards and dividers as thin lines, because `Bounds.box` turns a wide low box into a ledge to climb.

**Reaching a balcony.** The player can climb to a low balcony only through the ledge item. Its door is locked to the household. Taking something from it is theft under the inventory rules.

**St Patrick's Day.** That event uses the `host` call below and has its own cap.

**Homes with no resident.** A vacant unit in the occupancy registry has no contents, no visits and a dark door. The registry wins over the draws.

## Interfaces

Put the code in `src/things/balconies-and-balcony-life/`, the table builder and Blender sources in `tools/things/balconies-and-balcony-life/`, and models and the table in `public/assets/things/balconies-and-balcony-life/`. Register through `thing.ts` with the feature host.

### What it provides

The service is `Balconies`.

- `get(id)` and `inBlock(block)` return each balcony's ID, block, level, type, frame, width, depth, floor height, open or covered, door hand, group, basis (`observed` or `inferred`) and state.
- `contents(id, time)` is pure. It returns each item with model, position and state, or `bare`.
- `visit(id, time, conditions)` is pure, with the weather passed in. A visit's weather is read once, at the start of its block, and kept. It returns the act, start, length and spot, or null.
- `zone(id)` returns the free rectangle that patio furniture may use.
- `host(id, people, cause)` reserves the balcony for an event and returns a release function. The limit is `max(1, min(8, floor((width − 1.00) × usable depth / 0.60)))` people, which keeps the door path clear. The narrowest bay takes 4 (2.153 × 1.12 / 0.60 = 4.02) and the widest 8 (12.7, held at 8). Items in the zone reduce the area.
- `setItem(id, item, state, cause)` records a change by the player, an accident or a season owner.
- `subscribe(filter, listener)` sends `ready`, `withdrawn`, `item`, `visitStarted`, `visitEnded` and `paneBroken` once each, after the change is final.
- `setItem` and `register` throw on an unknown item, state or type. Each listener's errors are caught separately.
- `register(rows)` lets a building generator add balconies. A row carries a wall frame, width, depth, level height, type and finish.

### Test control

The loopback QA build adds `walk.balconyQA`. It does not exist in a normal build. Every forced value lasts until `clear()`, and none of it is saved.

| Call | Effect | From milestone |
|---|---|---|
| `count()` | Bays by type and group, dividers and duplicate IDs | 1 |
| `outline(block)` | Draws each bay's box and ID | 1 |
| `hide(on)` | Hides everything this item draws and restores the old strips | 2 |
| `visits(date, conditions)` | Runs the visit rule for every bay over one day in fixed weather, and returns the counts and starts | 1 |
| `failNext(kind)`, `delayNext(kind, seconds)` | Drops the held `table`, `model` or `material`, and makes its next load fail or arrive late. An unknown kind throws | 2 |
| `force(id, contents)` | Replaces a balcony's drawn contents. An empty list means bare | 3 |
| `forceVisit(id, act)` | Binds the door, resolves once it is ready, and starts the act on the next update, ignoring chance and factors. It resolves `false` if the cap refuses it | 5 |
| `trouble(point)` | Reports a break at a point, as a broken pane does from Milestone 6 | 5 |
| `detail(level)` | `near`, `mid`, `far` or `auto` | 6 |
| `stats()` | Triangles, draw calls, texture and buffer bytes, residents, colliders and door holds | 2 |

`await walk.balconyQA.ready(block)` resolves when that building's balconies are `ready`, or rejects with the load error.

Items that will use it:

- **mid-rise-apartments, low-rise-walkup-apartments, rental-slab-towers-1970s, podium-condo-towers** call `register` with `steel`, `glass`, `slab` or `loggia` rows and own the wall behind them.
- **patio-and-outdoor-furniture** gets the published balconies it is waiting for, with `zone`.
- **icicles** and **snow-on-objects** read slab edges and guard tops from `get`.
- **event-st-patricks-ezra** uses `host`. **student-rental-dressing** adds its own items through `setItem`.
- **fire-ignition-and-spread** reads what is on a balcony from `contents`.

### What it uses

| Owner | Hook | Until it exists |
|---|---|---|
| mid-rise-apartments (spec, no code) | `balconiesFor(id)`, passed to `register`, and its floor provider. At a building it has adopted it draws the floors, guards and doors, and this item adds contents and people only | Rows taken from the existing facades, as below |
| furniture-asset-contract (spec, no code) | `define`, `fit`, `bind`, `points`, `reserve`, `release` for the bike, rack, boxes and planters | A local placement list with the same fields and the zone rule above |
| building-occupancy-registry (spec, no code) | `unit`, `occupants`, `anchor`, `access`, `subscribe`. Its anchor kinds do not include a balcony, so this item asks for the kind `balcony` with this item's ID | Anchor through the balcony's `door`, then the household group table |
| patio-and-outdoor-furniture (spec, no code) | `arrange`, `place`, `state` | Two plain stacking chairs on the 40 percent given by `draw(ID,'chairs')`, no barbecue |
| exterior-door-family (built, used today only by its own tests) | `ExteriorDoors.bind`, then `request(key, revision, actor, serial, {phase:'resident', part, side:-1, target, generation})`, slide motion and sound | A `lock` call and unsaved bindings, as under Door |
| `src/physics.ts`, `src/buildings.ts`, `src/things/perception/scene.ts` (built) | A raised floor, a rebuild of one building and of the skyline, and a `clear` barrier. None exists today. The feature context has no `buildings`, so pass it these calls | Added by this item in Milestone 2 |
| everyday-motion-library (spec) | `phone-call`, `water-plants` and hand-to-face goals | The existing `talk` and `browse` poses with the prop in hand |
| smoking-and-vaping (no spec) | Cigarette, lighter, smoke and their timing | A plain cigarette and one thin smoke card. Its timing replaces step 4 when it ships |
| laundry-and-cleaning-items, houseplants-and-indoor-greenery, bicycle-family (no specs) | Better rack, plant and bike models | This item's own models |
| damage-model, physics-and-ragdoll, held-props-and-grips, level-of-detail, wind-field, environment-state, game-clock, surface-weather-layer, save-state (built) | Their published calls | – |

### Which rule decides

The registry decides who lives there. This item decides what they keep outside and when they come out. The patio item decides chairs and barbecues inside the zone. An event's `host` wins over a visit. The daily routine planner, once built, wins over the draws: a named resident who is elsewhere skips their visits.

### Existing code

| Today | What happens |
|---|---|
| `balconies()` in `src/city-facades.ts`, called there by `apartments`, `spanEnds` and `lesterFront`, and in other files by `albertElevation` (`city-albert-towers.ts`), `iconFront` (`city-icon.ts`) and `sageElevation` (`city-lester-front.ts`). `sageElevation` also draws its own silver bars, piers and beams in front of the west podium balconies: keep those outside the guard | Keep the name and arguments. The builder tool records each call to make the table. At detail 2 it draws nothing for a building whose balconies are `ready`, and the old strip otherwise. At details 1 and 0 it draws the new reduced forms |
| `balcony()` in `src/west-luther-facade.ts` with its own random chair and planter | Replace with table rows, but at detail 2 still take the same numbers from `rng`, including the chair's extra stripe draw, because later window colours use the same sequence. Detail 1 takes none today |
| Railing, divider and planter code in `apartments()` in `src/west-heights-tower.ts` | Keep the recess and side walls. Replace the guard, planters and chairs. Keep taking the same numbers from `randomBay`, for the same reason |
| `citySkin`, `cityOutline` | Unchanged callers |
| `src/buildings.ts`, `src/city-skyline.ts` | Each gains the rebuild call described above |
| `tests/city.test.mjs`, `city-retail`, `albert-392`, `west-luther`, `west-heights` | Must still pass. The blocked-view assertion in `west-heights` covers the lobby loft, not the loggias, so it does not protect this item's work |
| Balconies on campus, park and food buildings (`park-mill.ts`, POETS, the Student Life Centre) | Not homes. Leave them alone |

No balcony state is saved today, so nothing needs migrating.

## Coverage

A read-only script counted the rows on 24 December 2026. It built all 2,106 city buildings at near detail and recorded each strip. Its output was:

`blocks 2106 fail 0 with 53 rows 3574 metres 32199.4`

`bays 6179 widths 3.153 5.093 7.787`

The three widths are smallest, median and largest. Rows hold one bay in 2,066 cases, two in 853, three in 398, four in 167 and five to eight in 90.

| Type | Rows | Bays | Buildings |
|---|---:|---:|---|
| `glass` | 2,239 | 4,042 | Hub, Cooperage, Onyx, Sage, Icon, Albert and Lester groups, 308 Lester, Luther Village |
| `steel` | 826 | 1,048 | All `midrise`, `red`, `yellow` and `lester` styles |
| `slab` | 509 | 1,089 | Beacon Tower, Westmount, Westcourt, Keatsway and the two unnamed blocks beside them |
| `loggia` | 48 columns × 6 floors | 288 | Heights tower, block 43325843 (155037254 is its garage deck) |

That makes 6,467 balconies and 6,179 − 3,574 = 2,605 dividers. The bays by group are 2,706 `student`, 2,140 `working`, 1,285 `mixed` and 48 `older`, plus the 288 loggias, also `older`. The loggias are on the tower's six long walls, in 7, 9, 8, 8, 9 and 7 columns.


Most of the 312 apartment and residence footprints in Waterloo have no balcony in the game's facades, and this item does not invent them. They, and Kitchener's, gain balconies when their own building item calls `register`.

Each item has a second draw for colour or model. The mixes are chosen:

- Bikes: five frame colours and three frames (hybrid 50 percent, mountain 35, road 15).
- Boxes: cardboard 45 percent, clear plastic 35, dark plastic 20.
- Plants: geranium 30 percent, petunia 25, herbs 20, tomato 15, small evergreen 10. The evergreen stays green and out all year.
- Racks: white 70 percent, grey 30, with eight sets of washing.
## Art direction

**Silhouette.** From the street the guard decides the look: a fine vertical rhythm for steel, reflections for glass, and strong pale bands for slab. Loggias read as dark boxes cut into the wall. The contents break the line above and behind the guard.

**Materials.** Take concrete, painted steel, aluminium, clear and frosted glass, plastic, cardboard, cotton and soil from the material library. Older slab edges have a dark drip line, and rust runs under the posts on 30 percent of bays. Steel guards have chipped paint on 15 percent. Glass has a faint dirt band along the lower 0.10. Cardboard sags and darkens at the base. Washing has folds, never flat cards at near detail.

**Text and markings.** Boxes and dishes are blank. Flags use public national designs, and the campus club flag is original.

**Reference asset.** Render a `glass` bay beside the approved patio door from the exterior-door family, which sets the finish for metal and glass.

**Detail levels.** Distances are from the camera to the balcony in three dimensions. The player's camera has a 56° vertical field of view, so at 900 pixels high one pixel covers 0.00118 of the distance: 30 mm at 25 m and 135 mm at 114 m.

- **L0.** Full models. Used for the nearest 64 balconies within 40 m. The most that face any ground point within 25 m is 62, so everything within 25 m is always at L0.
- **L1.** Every other balcony on a building that shows its near model. `src/buildings.ts` swaps a whole building to near at 114 m and back to far at 137 m. One guard panel with an alpha picket sheet, a slab, rails and posts, a flat door, and contents cut to at most 340 triangles.
- **L2.** On a building's far model and in the skyline. Slab edge, guard face and one coloured block for each item larger than 0.40. `CitySkyline` is one mesh, built once at startup for buildings of 12 m or more, before the table has loaded. Add a call that rebuilds it once when the table is ready.

The level-of-detail item decides whether a level may be used: no visible pixel may differ from L0 by more than 1 of 255 in any channel. Register each level through `registerPart` with its `proof`. A level without a passing proof is not used and L0 is drawn instead, so the triangle total below holds only once L1 and L2 pass. Whether they can pass has not been measured, and Milestone 6 must measure it first. If the L1 picket sheet cannot pass, L1 keeps real pickets, at up to 744 triangles for the widest bay.

**Triangles.**

| Part | L0 | L1 | L2 |
|---|---:|---:|---:|
| Guard, slab, divider | 850 | 82 | 6 |
| Door and pocket | 250 | 8 | 2 |
| Bike | 2,400 | 120 | 4 |
| Rack with washing | 900 | 80 | 4 |
| Boxes | 300 | 36 | 4 |
| Plant | 500 | 60 | 4 |
| Lights, 24 bulbs | 480 | 24 | 0 |
| Flag | 64 | 4 | 2 |
| Dish | 300 | 16 | 4 |
| Everything | 6,044 | 430 | 30 |

At the densest place, 1,004 balconies face the player within 137 m and 1,274 is the most within 440 m. If every one held everything, the total would be 64 × 6,044 + 940 × 430 + 270 × 30 = 386,816 + 404,200 + 8,100 = 799,116. The limit in the check view is 450,000, which is chosen and not measured. Residents, chairs and barbecues are counted by their own items.

**Draw calls.** At most 36: instanced batches by part and material at L0, one merged batch per material at L1. L2 is part of the building and skyline meshes and adds none. Each door bound for a visit adds up to four more, so 12 visits add at most 48, which `stats()` reports separately. All of these limits are chosen.

**Memory.** One 2,048 × 2,048 sheet for colour and one for normals and roughness, as BC7 or ASTC 4×4. Each is 2,048 × 2,048 × 4/3 = 5.59 MB, 11.18 MB together. The sheet is a 4 × 4 grid of 512-pixel cells with 16 pixels of padding, and 13 are used: pickets, panel, frosted glass, concrete edge, two cardboard and plastic, washing, two flags, two foliage, bike parts and dish. Geometry may use 16 MB. The table is at most 900 kB for 6,467 rows, about 139 bytes each.

## Milestones

```json
[
  {
    "title": "Balcony table and lookup",
    "goal": "Record every existing strip and Heights loggia into a committed table, split it into bays with stable IDs, types and groups, and publish get, inBlock, contents and visit with a test control. Outline each bay in a debug view on 308 Lester Street."
  },
  {
    "title": "Four balcony types with doors and collision",
    "goal": "Replace the strips with steel, glass, slab and loggia bays, dividers, sliding doors with a pocket behind them and solid floors and see-through guards, with the building rebuild call, at 308 Lester, Fourteen Princess, Beacon Tower and the Heights tower."
  },
  {
    "title": "What people keep outside",
    "goal": "Model and place bikes, boxes, racks, plants, flags, dishes and string lights by the zone rule, and pass the free zone to patio furniture or its stand-in for chairs and barbecues."
  },
  {
    "title": "Seasons, weather and night",
    "goal": "Bring plants in and out, open and fold racks, light the strings, settle snow, move flags and washing in wind, and keep changes out of the player's sight."
  },
  {
    "title": "Residents on their balconies",
    "goal": "Residents open the door, come out to smoke, call, water, hang washing or sit, react to the player and trouble, and go back in, at the stated rates and within the cap."
  },
  {
    "title": "Damage, distance and the whole map",
    "goal": "Break panes and knock over contents, save those changes, qualify the reduced levels, replace the Luther and Heights contents, and cover all 6,467 balconies within budget."
  }
]
```

## Acceptance checks

**Status.** None of these checks has been run. The expected values come from the code, the map data and the rules above. Every player pose is clear of buildings and colliders in the data, but trees and parked cars were not checked.

**Common setup.** Use a local `?qa` build at 1,440 × 900 and a check script built on `prime` and `settle` from `src/things/capture-harness/browser.mjs`, because a harness case cannot call page functions itself. The case has `seed` 37, `sky` `Clear` and `fixtures` `{"environment-state":{"global":{"celsius":20,"precipitation":"none","wind":[0,0]}}}`. Unless a check says otherwise its `when` is `2026-07-15T13:00:00-04:00`, when every plant is out. `prime` replaces `Date`, `Math.random`, `performance.now` and `setTimeout`; replacing `Date.now` alone does not set the game's clock. Wait for `body.ready`, `walk.things.ready` and `walk.balconyQA.ready(block)`, then run `settle` with the pose and `await walk.streaming.drain()`. Advance only with `__take.advance(tick)`, one 1/60 s step per tick.

The harness pins the game clock. To jump, call `walk.clockQA.pin(instant,'Clear')`. For a check that times a visit or lets the clock run, call `walk.clockQA.unpin()` first. Visit times count from the update on which the visit starts. To change the weather during a check, call `walk.environmentQA.replacePins('capture',{global:{...}})` with every value, because the fixture's own layer wins over any other name. Record with a camera separate from the player's. Positions are metres east and south, angles are radians, and times are within one 60 Hz frame plus 10 ms.

| Pose | Call or position | Looks at |
|---|---|---|
| L, player | `walk.go(447.03, -695.49, -1.0995, 0.55)`, ground 10.958 | 308 Lester, block 565144326, from 12 m |
| LW, wide | Eye (426.54, 15.514, −685.05), target (463.5, 20, −693.9) | All eight Lester columns |
| P, player | `walk.go(1443.90, 323.64, -1.3765, 0.28)`, ground 2.509 | Fourteen Princess, block 239753824, from 10 m |
| B, player | `walk.go(295.34, 1064.18, 2.2577, 0.37)`, ground 6.078 | Beacon Tower, block 43352674, from 15 m |
| H, player | `walk.go(669.13, 940.71, -1.0394, 0.56)`, ground 2.09 | Heights tower, block 43325843, from 18 m, over the garage deck |
| D, player | `walk.go(1000, 675, 0.3491, 0.30)`, ground −1.574 | The densest group of towers |

IDs at 308 Lester are shortened to column and level. Column 1 is `b565144326.4606.-6952`, column 2 is `.4577.-7009`, column 3 is `.4548.-7066` and column 4 is `.4519.-7123`. Levels 1 to 5 end in `.37`, `.67`, `.98`, `.129` and `.160`, with floors at 14.85, 17.93, 21.01, 24.09 and 27.17.

1. **Milestone 1, count.** Run the table builder twice and call `count()`. Expect 6,179 bays from 3,574 rows and 288 loggias from 48 × 6, so 6,467 in all, with 2,605 dividers and no duplicate ID. Expect 4,042 glass, 1,048 steel, 1,089 slab and 288 loggia. Both tables are identical byte for byte and at most 900 kB.
2. **Milestone 1, player view.** At L call `outline(565144326)`. Expect outlines on the existing strips, each 6.067 × 1.34, with columns 6.39 apart. Column 2, level 2 is centred at (457.72, −700.94).
3. **Milestone 1, wide view.** From LW expect 40 outlines, 8 columns by 5 levels, and none on the wall between columns.
4. **Milestone 1, draws.** `contents` for column 1, levels 1 to 5, gives floor planter; bare; bike, lights and dish; rack; floor planter. The building has 9 bare balconies and 7 bikes. Call it 1,000 times in a shuffled order and expect the same answers. The city totals match the contents table exactly for the first seven rows.
5. **Milestone 1, visits.** Call `visits('2026-07-15', …)` at 20 °C, dry and calm, for all 6,179 bays with `sit` left out. Expect 3,846 `smoke`, 3,645 `phone`, 2,635 `water` and 942 `laundry`. Column 1, level 2 smokes at 10:15:20 and 10:33:17. The second is allowed, because 10:15:20 + 6 + 10 minutes is 10:31:20.
6. **Milestone 1, edge case.** Rebuild a copy of the table with one bay moved 0.49 m, then 0.51 m. Expect the old ID the first time and a new one the second.
7. **Milestone 2, player view.** Visit L, P, B and H. Expect glass panes, pickets, metal panels on a thick slab, and recessed balconies in that order. Every guard top is 1.07 above its floor. Each bay has one closed door at one end. No old strip shows through, and no surface flickers while the camera moves 2 m sideways over 2 s.
8. **Milestone 2, wide view.** From LW compare with the old strips by using `hide`. Expect the same strip positions, 40 doors and no window colour changed outside the area a door or guard covers. Repeat at H, where wall window colours must also stay the same.
9. **Milestone 2, guard openings.** At P test a 0.100 m sphere, by arithmetic against the drawn picket and rail boxes, outward through each picket gap and under the bottom rail. The player's collider is one solid line and has no gaps to test. Expect it to stop, because the gaps are 0.094 and 0.080. A 0.090 m sphere passes a picket gap and not the bottom gap.
10. **Milestone 2, collision edge case.** Uses the raised floor this milestone delivers. On column 2, level 2, put the player at the floor centre with `physics.walkY` at 17.93. Push the collider outward at 4 m/s for 2 s, then along the balcony against its end return, and on a balcony at P against a divider. Expect it to stop at all three with no overlap above 0.01, and its feet to stay at 17.93 within 0.01 at Lester. With `walkY` at the ground, `physics.height` under the balcony still returns the ground.
11. **Milestone 2, load failure.** Start at D, over 1,400 m from Lester. Call `failNext('table')`, and in later runs `model` and `material`, then go to L. Expect the old strips, one `console.error`, a game that still moves, `walk.things.ready` still true, and a rejected `ready`. Go to D and return. Expect all 40 balconies.
12. **Milestone 2, unload race.** At D call `delayNext('model', 2)` and note the buffer bytes. Go to L, return to D after 1 s, which is beyond the 485 m drop distance, and wait 3 s. Expect no Lester balcony, collider or door hold, and buffer bytes back at their starting value.
13. **Milestone 3, player view.** At L expect the contents of check 4. Column 2, level 1 has a bike and column 2, level 3 has boxes and a rail box. At B expect a bike on `b43352674.2837.10737.36`, a rack on `.61`, and boxes with a rail box on `.87`. At P expect a bike and floor planter on `b239753824.14537.3217.44`, and `.104` bare.
14. **Milestone 3, wide view.** From LW expect 9 of 40 balconies bare and 7 bikes. No two neighbouring columns match from top to bottom. The dish on column 1, level 3 points along azimuth 195.2° and 38.7° above level: (−0.205, 0.625, 0.753) east, up and south.
15. **Milestone 3, full bay edge case.** Force bike, boxes, rack and floor planter on column 2, level 2. The zone is 6.067 − 1.00 = 5.067 and the load is 4.45, so all four fit and 0.617 is left. `PatioFurniture.arrange` is not called, because 0.617 is under 1.10. The door path stays empty over its full 1.00 width. Do the same in a test bay 3.153 wide. Expect a bike only, since 2.153 − 1.85 leaves 0.303, and the plant moves to a rail box.
16. **Milestone 3, shallow and Kitchener edge cases.** Register a test bay 0.827 deep and force a bike and rack. Expect neither. Register one in Kitchener with a barbecue. Expect it covered, with lighting refused.
17. **Milestone 3, whole-map placement.** For all 6,467 balconies test each item's box against the guard, dividers, wall, door path and other items. Expect no overlap over 0.005 and every floor item within 0.005 of the floor.
18. **Milestone 4, player view.** At L, 13:00, expect washing on the rack of column 1, level 4 and on column 4, level 3. The rack on column 3, level 5 is folded, since its draw is above 0.40. Turn 180°, pin 20:01, turn back and expect all racks folded.
19. **Milestone 4, night wide view.** From LW at 22:00 on 15 July expect five of the seven strings lit. Column 1, level 3 is one of them. At 23:50 expect four, because one goes off at 23:45:54. Column 1, level 3 goes off at 01:07 on 16 July. No string is lit at 13:00.
20. **Milestone 4, winter.** At L use a case with `when` `2027-01-20T13:00:00-05:00`, `celsius` −8 and `snowDepthM` 0.05 in its fixture. Expect no rail boxes, empty floor pots except evergreens, all racks folded, snow on the outer 0.40 of covered floors, and none on bikes or boxes.
21. **Milestone 4, watched change.** Look at column 2, level 3 on 4 October 2026 at 13:00, then pin 16 November at 13:00 without moving the camera. The last closing day is 5 October + 41 = 15 November. Expect the rail box to stay for 10 s. Turn 180° for 1 s and back. Expect it gone.
22. **Milestone 5, player view.** At L, 20 °C, unpin the clock and await `forceVisit` for `smoke` on column 2, level 2. Time zero is its start. The walk is 0.40 + (1.34 − 0.11 − 0.35) = 1.28 m, or 1.42 s. Expect the door fully open at 0.84 s, the resident at the rail at 2.26 s, the end of smoking at 362.26 s, and the door shut at 362.26 + 1.42 + 0.84 = 364.52 s. The resident never passes through the door, guard or bike.
23. **Milestone 5, closing door.** Repeat at 18 °C. The door closes behind the resident and must open again, so it is shut at 365.36 s.
24. **Milestone 5, every act.** Force each other act on a balcony with what it needs. Expect 6 minutes for `water`, 8 for `laundry` with 24 pieces changed, 5 for `phone` and 20 for `sit`. Props are in the right hand and gone after the visit. The murmur is audible at 13 m, silent at 15 m, and has no words.
25. **Milestone 5, wide view and cap.** At pose `walk.go(975, 625, -2.1817, 0.30)` force `phone` on 20 balconies within 110 m. Expect the nearest 12 people and no others. With a touch profile expect 6. End all visits and expect no person or door hold left.
26. **Milestone 5, reactions.** At L keep the camera centre on the check 22 resident, 13.9 m away. Expect a look back at 4 s that lasts 1.5 s. Call `trouble` at a point 3 m from them. Expect them inside within 3 s and no visit there for 10 minutes.
27. **Milestone 5, interruption edge cases.** During `water`, start rain and expect the door shut within 20 s plus the walk and door time. During `smoke`, start rain and expect the visit to finish. During any act, pin a time 3 hours later. Expect the person gone in the next frame, their door shut and released, and only a visit due at the new time. In another run start `smoke` with the clock pinned and expect it still to end after its full length.
28. **Milestone 6, player view of damage.** At L break one pane on column 2, level 1 through the damage model. Expect one open pane, falling pieces, no collider in the gap and the other panes unchanged. After save and reload expect the same gap with orange tape. Pin a time 3 days later and look away. Expect a new pane.
29. **Milestone 6, reload.** Push over the bike on column 2, level 1, save and reload. Expect it at the same position within 0.01. Every other balcony has the contents it had before.
30. **Milestone 6, reduced against full detail.** Compare `detail('near')` with `auto` from (417.63, −680.51), 45 m from Lester, yaw −1.0995 and pitch 0.20, and from D, both at noon and at 22:00. Hide people; the fixture already holds the wind at zero. Expect no pixel to differ by more than 1 of 255 in any channel. Then move from 30 m to 50 m from Lester at 1.4 m/s and expect no visible change of shape, colour or contents.
31. **Milestone 6, wide view and budget.** At D expect at most 450,000 triangles, 36 draw calls, 11.18 MB of textures and 16 MB of geometry from `stats()`. Force everything on every balcony and expect at most 799,116 triangles.
32. **Milestone 6, performance.** At D, outside the test harness and on the project's reference computer, time ten `walk.render()` calls followed by a one-pixel read. Take 20 samples, switching `hide` each time. The median with this item is at most 1.5 ms per frame above the median with the old strips. Updating contents and visits takes at most 0.3 ms per frame at the 95th percentile. Both limits are chosen, not measured.
33. **Milestone 6, whole map and existing tests.** Every one of the 54 buildings reaches `ready` with no error. The random chair and planter code no longer draws at Luther Village or the Heights tower. `tests/city.test.mjs`, `city-retail`, `albert-392`, `west-luther` and `west-heights` pass.

## Out of scope

- Chairs, tables, barbecues, covers and parasols belong to patio-and-outdoor-furniture.
- Cigarettes, lighters, smoke and vaping belong to smoking-and-vaping. Call content and phone screens belong to phone-calls.
- Better washing, plant and bicycle models: laundry-and-cleaning-items, houseplants-and-indoor-greenery and bicycle-family.
- Holiday strings and wreaths: holiday-lights and seasonal-home-decorations. Strings over streets: string-and-festoon-lights.
- Icicles, snow caps and fire: icicles, snow-on-objects and fire-ignition-and-spread.
- Homes behind the doors: apartment-unit-types. New buildings and walls: their own building items, which register balconies here.
- House porches and decks: porches-steps-and-stoops and decks-patios-and-pergolas. Townhouse balconies: stacked-back-to-back-townhouses.
- St Patrick's Day crowds: event-st-patricks-ezra. Climbing to a balcony: the ledge item. Rooftop terraces: apartment-amenity-spaces.
- Balconies on campus, park and food buildings are left as they are.
