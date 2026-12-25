# Meters, vents, condensers and other house-mounted services

## Summary

Every detached, semi-detached and row house on the map carries the ordinary equipment that a real Waterloo Region house carries. This means an electricity meter, a gas meter, dryer and furnace vents, an air conditioner on a pad, taps, hose reels, window wells, a cable box, outdoor receptacles, downspout extensions, satellite dishes, and porch and coach lights. A fixed rule places each object from the house's own walls, openings, ground height, era and household, so a house always has the same equipment in the same place. Condensers and furnace vents follow the outdoor temperature, dryers run some days, taps run water, meters show a reading and lamps light at night. A hard enough hit breaks each object, and a broken gas set leaks real quantities of gas until someone closes its valve. The current data gives 14,743 fixture requests and 2,113 downspout extensions on 1,215 houses.

## References

Every source below was read as a document on 22 or 23 December 2026 unless its entry says otherwise. No video was used, because the basis of this item is place and none of its values comes from another game.

1. [Enova Power Metering Specifications, Revision 4](https://enovapower.com/wp-content/uploads/2026/04/Enova-Metering-Specifications-Rev-4.pdf), 8 December 2025, pages 8 to 10. Enova is the electricity distributor for Waterloo and Kitchener. Take the meter centre at 1.5 m ± 150 mm above finished grade, within 3.0 m of the front corner, on the street side of any fence, never above an air conditioner, window well or obstacle, 1.0 m from a gas meter, and the grouped meter bases at one end of a condominium row.
2. [Kitchener Utilities Conditions of Service](https://media-003-ca.cdn.govstack.com/kitchener-ca/media/2wea3nin/conditions-of-service-2024-11-19-aoda.pdf), 28 March 2024, section 3.4, pages 15 and 16. Take the gas meter position about 3 m from the front corner, outside any fence, with no overhang below 2.1 m, at least 1.0 m between the regulator and any opening, dryer vent, intake or ignition source, and 3 m from a mechanical air intake.
3. [Enbridge Gas exterior clearances sheet IS_B_019.2602](https://www.enbridgegas.com/-/media/Extranet-Pages/ontario/connect-to-gas/Builders-and-HVACs/hvac-technical-documents/natural-gas-meter-regulator-equipment-exterior-clearances.pdf), file dated 11 March 2026. Enbridge serves Waterloo. Take 3 ft (0.914 m) from openings and dryer exhausts, 1 m from arcing equipment and from a driveway, and 1 ft (0.305 m) from an appliance vent to an opening and to grade.
4. [Electrical Safety Authority questions and answers on outdoor receptacles](https://esasafe.com/assets/files/esasafe/pdf/Electrical_Safety_Products/Bulletins/OESC_QA_outdoor-receptacles_2022.pdf), 30 November 2022. Take at least one outdoor duplex receptacle that can be reached from grade, with ground-fault protection when it is within 2.5 m of grade.
5. [Goodman GSXN3 specification sheet SS-GSXN3](https://hvacdirect.com/media/pdf/Goodman%20GSXN3%20Spec%20Sheet.pdf), December 2022. Take the cabinet of model N2410, 26 × 26 × 32.5 in (0.660 × 0.660 × 0.826 m), and of model N3010, 29 × 29 × 32.5 in (0.737 × 0.737 × 0.826 m), and the smaller model's weight of 125 lb (56.7 kg).
6. [Itron OpenWay CENTRON meter sheet 100808SP-10](https://br.itron.com/o/commerce-media/accounts/-1/attachments/3797543), February 2016. Take the meter diameter of 6.95 in (176.6 mm) and depth of 6.30 in (160 mm). Nobody has confirmed that Enova uses this model, so take only its size.
7. [Statistics Canada, The Daily, air conditioning](https://www150.statcan.gc.ca/n1/daily-quotidien/250708/dq250708a-eng.htm), 8 July 2025, read through a page summary. Air conditioning reaches 83% of Ontario households, 80% of homes built since 2001 against 58% built before 1960, and 76% of owners against 52% of renters. Take the direction of these differences.
8. [City of Waterloo development manual, Volume 5](https://waterloo.ca/en/government/volume-5-underground-servicing-grading-and-utilities.aspx), undated page, read through a page summary. Take roof water discharged at least 0.6 m from the building.
9. [Itron and Actaris AC-250 gas meter](https://www.imacsystems.com/AC-250.pdf), undated, seen only in a search result. Take the approximate body of 221 mm wide, 224 mm high and 323 mm over the index and connections. The builder must open this sheet before modelling and use its drawing if the numbers differ.
10. Project data: `BuildingClassification` rows, the city terrain grades and the door and window rules in `src/city-homes.ts`, all read on 23 December 2026. A script outside the game evaluated this spec's placement rules against them. Every count here comes from that script and none from the running game.

The dish direction is computed. Bell's satellite at 91° W, seen from 43.4745° N and 80.538° W, lies at a true azimuth of 195.0° and an elevation of 38.8°.

## Player experience

The player walks up a driveway and looks along the side of a house. A round glass electricity meter sits at chest height near the front corner, with a grey conduit into the ground. A few metres back is a grey gas meter with a yellow-tagged regulator and steel riser. Farther along are a louvred dryer hood and two white furnace pipes. Around the corner a condenser stands on a concrete pad. The player can read the kilowatt-hours, the condenser's rating plate and the gas warning.

On a hot afternoon condensers along the street start and stop at different times. Their fans spin, and their hum reaches the sidewalk only when the street is quiet. On a cold morning white plumes leave the furnace pipes and drift with the wind. Sometimes a dryer hood lifts its louvres and gives a damp puff. At dusk porch and coach lights light their own door, step and wall.

At an outdoor tap the player presses E. The handle turns and water runs after about a third of a second. A second press shuts it off. At a gas set the player can press E to close the valve. The valve lever visibly turns crosswise to the pipe, and any hiss fades.

A punch breaks a porch lamp and that light goes out. A kick will dent a condenser panel, and a bat will break a lamp, once the items that own those attacks send them to the damage model. A car driven slowly into a gas set bends it. A fast hit makes it hiss, and a very fast hit tears the riser and makes it roar. The leak has a sound, a shimmer and moving dust or grass at the break, so the player can judge its strength without a number on the screen.

A good version looks installed by trades. Pipes enter the wall through sealed plates, boxes have fasteners, equipment avoids windows and doors, and neighbouring houses differ. A bad version scatters boxes at random, hangs a meter across a window, floats a condenser above a slope, repeats one arrangement, or lights a lamp whose glass is dark.

This item adds no meter reading task, no maintenance task and no warning icon.

## Behaviour and numbers

### Which houses

Use every classification row whose type is `detached`, `semi` or `row`. Use the full row ID, for example `building-classification/footprints/campus-222365343`, as the house identity.

Orient the outline so that its signed shoelace area in x and z is zero or negative. For an edge with unit tangent t = (tx, tz), the outward normal is (−tz, tx). The front edge is the edge that `homeEntries` gives the main door. An edge is front when its normal has a dot product above 0.7071 with the front normal, rear when the product is below −0.7071, and otherwise right or left by the sign along the front tangent. Measure station s in metres along an edge from its start.

An edge is a party wall when a probe 0.9 m outside it at 20%, 50% or 80% of its length lies in another building. Party walls and edges shorter than 1.5 m carry nothing.

The utility side is the garage side when the house has a garage door. Otherwise it is left when the draw `side` is below 0.5 and right in the other case. When that side has no usable wall, the other side becomes the utility side.

### Fixed draws

The draw u(id, key) hashes the UTF-8 bytes of `id|key` with 32-bit FNV-1a, using offset 2166136261 and prime 16777619. It then applies h ^= h >>> 16, h = h × 2246822507, h ^= h >>> 13, h = h × 3266489909 and h ^= h >>> 16, all as unsigned 32-bit integers, and divides by 2^32. The result lies from 0 up to but not including 1. A feature exists when its draw is below its rate. No draw depends on load order, time or `Math.random`.

### Era and household

Band A is 1960 or earlier, band B is 1961 to 1980, band C is 1981 to 2000 and band D is 2001 or later. Map each classification era label to the band that contains it. A missing era uses band B and is labelled inferred, because all current rows carry that same inferred era.

Read tenure from `housing-registry` when it has a result. Until then the house is an owner household when `owner` is below 0.85 for a detached house or 0.65 for a semi or row house. Label this inferred.

All rates below are chosen and follow the direction of reference 7.

| Feature and draw key | A | B | C | D |
| --- | ---: | ---: | ---: | ---: |
| Condenser `cond` | 0.60 | 0.72 | 0.82 | 0.88 |
| Gas service `gas` | 0.80 | 0.80 | 0.90 | 0.92 |
| Side furnace pipes `pvc`, only with gas | 0.70 | 0.75 | 0.75 | 1.00 |
| Second tap `tap2` | 0.35 | 0.50 | 0.80 | 0.90 |
| Front receptacle `rec2` | 0.30 | 0.50 | 0.80 | 1.00 |
| Paired entry lights `pair` | 0.25 | 0.35 | 0.50 | 0.60 |
| Garage lights `gar` | 0.20 | 0.45 | 0.75 | 0.90 |
| Basement openings requested per house | 1 | 2 | 2 | 3 |

In every band the dryer hood `dryer` is 0.95, the hose reel `reel` 0.45 and the satellite dish `dish` 0.12. A renter household multiplies `cond` by 0.85 and `dish` by 0.825, and uses 0.90 for `dryer` and 0.12 for `reel`.

Every house with room gets one electricity meter per unit, one communications box, one rear tap and one rear receptacle, and one entry light at each main door. A house uses its `pair` draw once for all its main doors. No rate leaves the range from 0 to 1.

### Placement search

Test stations every 0.05 m along each allowed edge. Keep each body 0.20 m from the wall ends, 0.30 m from door jambs and 0.10 m from other bodies and from window panes, unless the rule below gives a larger number. These four margins are chosen. The cost of a station is its distance in metres from the preferred station, and a later wall in the listed order is used only when no earlier wall has a legal station. The lowest cost wins, and the lower station wins a tie. When no legal station exists, omit the object, record its reason and never shrink a clearance.

Place objects in this order.

1. Electricity meter: utility wall, other side wall, then front wall. Prefer 0.60 m behind the front line and allow at most 3.0 m. The enclosure is 0.30 m wide per column.
2. Gas set: utility, other, rear, then front wall. Prefer 4.0 m behind the front line. Keep the regulator at least 1.0 m from every opening and from the electricity meter. The set extends 0.15 m toward the front and 0.45 m toward the rear, plus 0.35 m for each extra column of meters.
3. Condenser: rear, utility, then other wall. Prefer 1.20 m from the utility-side rear corner. Keep its centre at least 1.45 m from the regulator. Leave 0.30 m between the wall and the cabinet. It may stand under a window.
4. Dryer hood: utility, rear, then other wall. Prefer 8.6 m behind the front line. Keep 0.30 m from openings and 1.10 m from the regulator and the condenser centre.
5. Furnace pipes: the same walls as the dryer. Prefer 7.4 m behind the front line. The two pipe centres are 0.30 m apart. Keep 0.30 m from openings and 1.20 m from the regulator and the dryer.
6. Communications box: the legal station nearest the electricity meter, at least 1.10 m from the regulator.
7. Rear tap: 2.0 m from the rear corner opposite the utility side.
8. Rear receptacle: 3.5 m from the same corner, at least 1.05 m from the regulator.
9. Second tap: the other side wall, 1.5 m behind the front line.
10. Front receptacle: 0.95 m beyond the door jamb opposite the entry light.
11. Hose reel: the nearest legal station to a tap on the same wall.
12. Basement openings: centred under existing windows, on the rear, other and then utility walls, at least 0.9 m from wall ends and 1.7 m from the regulator.
13. Entry light: 0.21 m outside the jamb. A pair uses both jambs. A garage light stands 0.30 m outside each garage jamb that has room.
14. Dish: the wall whose normal best matches azimuth 195.0°, provided that the cosine between them is at least 0.26, 0.5 m from the wall end.

The search uses these half-widths along the wall: 0.45 m for a condenser, 0.10 m for a dryer hood, 0.20 m for a furnace pair, 0.11 m for a communications box, 0.06 m for a tap or receptacle, 0.25 m for a reel, 0.70 m for a basement opening, 0.09 m for a lamp and 0.05 m for a dish. A condenser ignores the pane margin and a gas set uses its 1.0 m opening rule instead. A basement opening takes its window's centre directly and is skipped when it overlaps a placed body by the 0.10 m margin. Rear taps and rear receptacles try the rear, other and utility walls in that order. The communications box tries the same walls as the meter. Entry lights, garage lights and dishes use the exact positions above and skip the search.

The preferred positions in rules 3 to 11 are chosen to keep noisy and wet equipment behind the front line. Clearances of 1.0 m and above meet or exceed references 1 to 3.

A row building with two or more units splits its longest rear edge into equal bays. In each bay, prefer the condenser at −1.2 m from the centre, the receptacle at 0, the furnace pipes at +0.2 m, the dryer at +1.2 m and the tap at +1.8 m. Unit k above zero appends `#k` to each draw key. A row has no second tap, front receptacle or reel. Its electricity and gas meters each form a bank of two rows on the wall that rules 1 and 2 select, which is the front wall when no side wall has room. The widest current bank holds 10 units in 5 columns and is 1.50 m wide.

### Heights

Grade is the finished ground height at the object's station, from the map ground's `at(x, z)`. Floor is the main floor height. The function clamp(v, low, high) limits v to the range.

- Above grade: electricity meter centre 1.50 m, gas regulator vent 0.55 m, communications box centre 1.20 m and hose reel centre 0.90 m.
- Dryer and furnace pipe centres: clamp(floor − 0.15, grade + 0.45, grade + 2.00).
- Tap and receptacle centres: clamp(floor − 0.15, grade + 0.45, grade + 1.20).
- Entry light centre: 1.85 m above the threshold. Garage light centre: 2.10 m above the driveway.
- Dish mount: 0.60 m below the eave.
- Condenser pad top: 0.08 m above the highest corner grade under the pad.

The electricity height comes from reference 1 and the others are chosen. The 0.45 m minimum keeps vents above the 0.305 m rule and above 0.15 m of settled snow.

A condenser pad has a skirt that reaches 0.10 m below the lowest corner grade. A slope never moves or removes a condenser.

A condenser should have 1.52 m of open space above it, which is chosen. A deck, fence or other solid that crosses this space or the cabinet appears in the plan as a conflict with both keys, and the other item moves its object.

### Object dimensions

- Electricity meter: a glass cover of 176.6 mm diameter and 160 mm depth, on a painted steel base 0.30 m wide, 0.40 m high and 0.12 m deep. A 60 mm conduit runs to 0.10 m below grade.
- Gas set: the body in reference 9, a regulator of 0.18 m diameter, a 33 mm steel riser, a valve with a flat tab and a 27 mm pipe into the wall. It projects at most 0.35 m from the wall.
- Dryer hood: a face of 0.18 × 0.16 m, projecting 0.09 m, with three louvres that open 35°.
- Furnace pipes: two white PVC pipes of 60 mm outside diameter. The exhaust projects 0.30 m, the intake projects 0.15 m and turns down.
- Condenser: the smaller cabinet when `condsize` is below 0.7, otherwise the larger one. The pad extends 0.05 m past the cabinet on every side and is 0.08 m thick. An insulated 22 mm line, a bare 10 mm line and a grey conduit run to a disconnect box of 0.13 × 0.23 × 0.08 m on the wall.
- Tap: a brass body projecting 0.11 m with a 50 mm handle. Receptacle: a box of 0.08 × 0.13 × 0.05 m with a clear cover that projects 0.10 m.
- Hose reel: 0.45 m wide, 0.40 m high and 0.28 m deep, holding a coil of hose.
- Communications box: 0.22 × 0.30 × 0.10 m. When `cable` is below 0.6 it is beige, otherwise grey. One 7 mm black cable follows the wall up to the eave.
- Dish: a reflector of 0.51 m with a feed arm on a 42 mm mast, aimed at azimuth 195.0° and elevation 38.8°. It has a cable to the communications box.

Values not in the references are chosen from common North American products.

### Basement openings

Exposure is floor minus grade at the window. When exposure is at least 0.90 m, a basement window fits above grade, so request a hopper without a well from `residential-window-family`. When exposure is below 0.90 m, request a hopper with that item's 1,400 × 800 mm well. The value 0.90 m is chosen to fit a 0.60 m hopper.

Until that item exists, a request without a well draws nothing and stays in the plan. A request with a well draws a labelled fallback: a shallow galvanised rim of the same size, standing 100 mm above grade, with gravel and a scuffed clear cover. It cuts no terrain and claims no basement window.

### Downspout extensions

The roof kit owns the gutter, pipe and shoe. This item starts at the shoe. When `ext` is below 0.60, use a hinged aluminium pipe 1.2 m long. From 0.60 to below 0.85, use a black corrugated pipe 1.2 m long. From 0.85, use a concrete splash pad 0.30 m wide and 0.75 m long. These shares are chosen. The shoe ends 0.35 m from the wall in the roof kit, so the outlets end at 1.55 m, 1.55 m and 1.10 m. All exceed the 0.6 m rule in reference 8.

If a straight extension crosses a walk, a driveway or a neighbouring lot, try 45° left, then 45° right, then use the splash pad. If the pad also crosses one, turn it parallel to the wall. An extension is therefore never omitted. Until the roof kit exists, take the shoe position from `homeFacade`: 0.209 m from the wall end and 0.121 m above grade.

### Lights

Each lamp emits 45 candela at 2700 K with an 8 m range. This is chosen from an 800 lumen bulb: 800 / 4π = 63.7 candela, times 0.7 for the glass.

The draw `lampstyle` picks one of six equal ranges: jelly jar, box lantern, coach lantern, down-light cylinder, dome and LED slab. Every lamp on one house uses the same style.

Register one `night-light-rendering` owner named `house-exterior-services` and give it one record per lamp. Each record has `id` and `key` equal to the stable key, `world`, an integer `level` of 0, `position`, `kind: 'point'`, `rangeM: 8`, `candela: 45`, `kelvin: 2700`, `gate: 'automatic'` and `evidence`. A second registration of the same name throws, and each `replace` or `patch` needs a higher revision than the last. No planned house has an old `door` light today, because `src/atmosphere.ts` takes those from `layout.doors`, which ordinary houses leave empty. If later data adds one within 2.0 m horizontally, the first lamp uses its key and replaces it. Until `residential-night-lighting` takes control, a house is lit when `lit` is below 0.55. A dark house has an unlit lens.

### Running equipment

T is the outdoor temperature in degrees Celsius from `temperature-and-comfort`. m is the city minute since the start of the day.

- Condenser: duty = 0.9 × clamp((T − 22) / 12, 0, 1). It runs when frac(m / 15 + phase) is below duty.
- Furnace: duty = 0.95 × clamp((16 − T) / 36, 0, 1). It runs when frac(m / 20 + phase) is below duty.
- Dryer: one 45 minute load on a day when u(id, `dryday/YYYY-MM-DD`) is below 0.35. It starts at 08:00 plus 780 minutes × u(id, `drystart/YYYY-MM-DD`), so every load starts before 21:00 and ends before 21:45.

The duty values, cycle lengths and dryer rate are chosen. When `home-utilities-and-hvac` publishes a running state for a house, that state replaces these formulas.

The condenser fan reaches 850 rpm in 1.5 s and stops in 4.0 s. The audio service takes a linear `gain`, a reference distance `r` and a maximum distance `R` in metres, not dBA. Use r = 3 m and R = 30 m, with gain 0.20 for the condenser, 0.08 for the furnace vent and 0.16 for the dryer. The ratios follow target levels of 50, 42 and 48 dBA at 3 m. The gains are chosen and not calibrated, so tune them by ear against the street ambience and keep the ratios. The service has 48 voices, so start loops only for the nearest 6 running machines. A visible plume leaves the exhaust when T is below 5 °C. It is 0.6 m long at 5 °C and 1.8 m long at −20 °C, interpolated linearly and limited to those lengths. All are chosen. Wind bends the plume by the wind field.

### Meter reading

The display shows whole kilowatt-hours: 10,000 + floor(u(id, `kwh`) × 90,000) + 24 × days since 1 January 2026. Use five digits and wrap after 99,999. The 24 kWh per day is chosen. When a utilities item publishes a real reading, show that instead.

### Player actions

Both actions use the `interact` slot of `interaction-arbitration`. Reach is 1.2 m horizontally from the player's feet to the handle, with a height allowance of 1.5 m. The arbiter needs the target on screen, a clear line from the camera to the aim point and a clear line from 1.374 m above the feet to the contact point. It tests barriers with their radius, and a house wall has a radius of 0.105 m, so put both points 0.15 m outside the wall line. Walls, closed doors and glass block the action.

- Tap: E toggles it. The hand and handle move for 0.50 s. The state becomes final at 0.35 s, when water starts or stops. The flow is 0.20 L/s, which is chosen as an ordinary garden tap.
- Gas valve: E closes an open valve or opens a closed undamaged one. The movement takes 0.60 s and becomes final at 0.45 s. It needs no wrench, which is chosen so that the player can stop a leak at once.

There is no hold, and releasing E early changes nothing. `begin` returns `pending`, and the provider reports `commit` at the final moment and `finish` at the end. The arbiter does not watch distance after `begin`, so the provider checks it every update and reports `cancel`, which restores the old state, when the handle is beyond 1.2 m or the player is hit or loses control. The arbiter blocks a second press only until `commit`, so the provider offers nothing for that fixture until `finish`. Presses during the movement are ignored and not buffered. A press with nothing in reach leaves E to the next provider.

The event order is `actionStarted`, `stateChanged` at the final moment and `actionEnded`. A cancelled action sends `actionStarted`, then `actionCancelled`.

A tap on an owner house is winterised from 1 November to 15 April when `winter` is below 0.80. Its handle turns, but no water flows. The dates and rate are chosen.

### Collision and damage

The condenser, gas set, meter base, hose reel and well rim are solid. Objects that project less than 0.12 m do not stop a walking body, but rays, tools and vehicles still hit them. A person who walks into a solid stops or slides and does it no harm. The condenser top supports a person.

Register each solid with `registerBody` in mode `static` and group `solid`, which the walking player, cars and punches already test. Add no barrier to `physics.outdoor`, because `liveWorld` would make it a second collider.

Each object registers with the existing `damage-model` at 100 condition points. The model cannot filter hits by cause, so the gas set is one damage part, its case, and this item keeps a separate joint value that starts at 100. For each `resolved` event on the case, subtract its `loss` from the joint unless its `cause` is `fist`, `runningPunch`, `counter`, `kick` or `shove`. Kicking a meter therefore never causes a leak. A finished repair returns the joint to 100. A case at 0 points sends no more events, so its leak state then stays as it is.

Listeners run inside each damage commit, where `registerPart` throws and `applyBatch` is rejected. The listener therefore only records the event, and the next `update` changes meshes, leaks and bodies. Physics ignores contacts between a static body and a person. Only punches, vehicles and loose bodies reach ordinary parts today. Checks apply kicks and tools with `applyBatch`, after `bindOwner('house-exterior-services')`, with the next serial and the part's current revision.

Gas cases, meter bases, condensers and dishes use `metal`. Lamp glass and the electricity cover use `glass`. PVC pipes, hoods, reels, boxes and covers use `plastic`.

The current model gives dose = min(200, floor(min(40, speed) × sqrt(min(4000, mass) / 60))) above 0.75 m/s. Metal loses floor(0.5 × dose).

A 1,400 kg body therefore gives these results on both case and joint.

- 5 m/s: dose 24, loss 12, 88 points left, bent without a leak.
- 12 m/s: dose 57, loss 28, 72 points left, leak.
- 22 m/s: dose 106, loss 53, 47 points left, torn riser.
- 40 m/s and above: dose 193, loss 96, 4 points left, torn riser.

A joint below 75 points leaks and below 50 points its riser is torn. One tool strike leaves exactly 75, so it does not leak. A second does.

A leak releases 7.08 m³/h (250 ft³/h, the meter's rated flow) and a torn riser releases 42.5 m³/h (1,500 ft³/h, chosen). If nobody closes the valve, the supply is shut off after 45 city minutes. This delay is chosen and stands for a utility crew until `utility-company-trucks` supplies one. One event releases at most 7.08 × 0.75 = 5.31 m³ or 42.5 × 0.75 = 31.9 m³. If a leak worsens, keep the first start time and integrate each rate over its own interval.

Below 75 points a condenser breaks from its pad and its lines, becomes a loose 56.7 kg body through physics `release` and no longer runs. The solver decides how the vehicle moves on. A vehicle that hits the gas set receives the opposite impulse. One punch breaks lamp glass, because the dose of 20 costs glass 100 points. Its light goes off and the model cuts a bare hand for 5 points. An electricity meter below 50 points loses its display and publishes a power failure for that house. A tap below 50 points sprays 0.20 L/s until its supply is closed.

`breakage-and-debris` decides fragments and debris when it is installed. Until then, use one broken mesh variant per fixture and no loose fragments except the condenser. This item always decides leak, light, power and water states.

## States and edge cases

- **Loading.** A house is `planned`, `loading`, `ready`, `failed` or `removed`. Register one `world-streaming` layer. Its pages are 256 m squares, so each page stages its sixteen 64 m cells and each cell publishes in one transaction. The old painted entry lamps disappear in the same frame that the new lamps appear.
- **Startup.** An error thrown in `setup` stops every feature and the map, so `setup` only registers services and never awaits an asset. An error thrown in `update` removes this feature and the features that require it. Catch every asset, plan and stage error inside this item and turn it into a `failed` cell.
- **Failed load.** If any required kit part fails, keep the old lamps, publish nothing for that cell and report the asset key. Retry after 2, 8 and 30 s, then once each time the player re-enters the cell.
- **Cancelled or late load.** Each cell load carries a generation number. Leaving the cell aborts the load, releases its assets and removes its colliders, sounds, light records and actions. A result from an older generation is discarded.
- **Changed building.** When a shell sends `changed`, plan again. Keep an object's state by its stable key when its feature still exists. When its wall patch has been destroyed, detach the object and mark it broken.
- **No room.** Omit the object and list the house, feature and reason. The current data omits 117 furnace pairs, 103 taps, 142 receptacles, 64 dryers, 72 gas sets and 5 reels, many of them on long rows. A house without a legal gas set has no side furnace pipes.
- **No front edge.** Skip the house. Today this is only `building-classification/footprints/campus-145890265`.
- **Persistence.** Save only changes from the fixed plan, as version 1 in scope `world` with an `accepts` guard: tap state, valve state, joint value, leak start and rate intervals, fixture owner overrides and loose condenser poses. The damage model saves condition points. After a reload a leak continues from its saved start in city time. One that passed 45 minutes while the game was closed is shut off once without replaying its sound.
- **Repair.** Damage stays until a repair job finishes through `beginRepair`, `advanceRepair` with phase `working`, and `finishRepair` with `amount: 100`, `replacement: true` and `clear: true`. `authorizedBy` must equal the part's owner, and new damage cancels an unfinished job. Until `job-tradesperson-calls` and `utility-company-trucks` exist, a gas set or electricity meter is repaired 72 city hours after damage and other objects after 14 city days. These delays are chosen. A repaired gas valve starts open and lit equipment resumes.
- **Player beside an offscreen repair.** The repair waits until the player is over 80 m away. Nothing visibly mends itself.
- **Weather and season.** Rain, snow and wetness come from the shared surface layer. Snow collects on the condenser, reel, pad and well cover. A running condenser or a warm exhaust clears snow within 0.20 m.
- **Day and night.** The night-light gate controls lamps. A broken lamp, a lost circuit or a dark-house state always wins over the gate.
- **Indoors.** Exterior sounds pass through walls and glass by the audio system. The player cannot use a tap through a window, even a broken one, because the arbiter ignores a barrier's `breached` flag today.
- **Paused game.** Machine cycles and leaks follow city time, and actions and fan motion follow frame time. Pausing stops both. When the player pins the clock to a chosen minute, cycles hold their state and a leak keeps hissing without adding to its total. When time is skipped, compute the state at the new minute and do not play the skipped starts.
- **Simultaneous events.** Process damage before an action's final moment in the same update. A valve destroyed in that update cancels the action. A torn riser makes the valve unavailable, and only the automatic closure or a utility crew stops the gas.

## Interfaces

### What this item provides

Put code in `src/things/house-exterior-services/`, with `thing.ts` for lifecycle and `index.ts` for the public service.

- `planHouse(id)` returns the band, tenure and their evidence labels, plus every feature with its stable key, wall, station, position, normal, grade, height, variant, clearances and omission reason. It has no side effects and also runs in Node.
- `servicesAt(id)` returns the published fixtures and current states.
- `fixturesIn(rect)` returns stable keys and positions for map-wide users.
- `set(key, patch, cause)` changes an allowed state. It rejects an unknown field and returns the accepted revision.
- `on(listener)` sends `ready`, `failed`, `removed`, `changed`, `actionStarted`, `stateChanged`, `actionEnded`, `actionCancelled`, `gasLeakStarted`, `gasLeakChanged`, `gasLeakEnded`, `waterStarted`, `waterEnded` and `powerLost`. Gas events carry point, direction, rate in m³/h, total released and cause.
- `lampSockets(id)` returns each lamp's key, socket, circuit, condition, light gate and a motion-sensor position with a 110° horizontal field and an 8 m reach.

The stable key is `services/ROW_ID/FEATURE/INDEX`.

Consumers use these hooks.

- `residential-night-lighting` uses `lampSockets` and `set` for on, off, dimming and occupancy. It takes over from the `lit` draw one house at a time.
- `home-utilities-and-hvac` supplies running states, readings and supply cuts through `set`.
- `explosions-and-blasts` and `fire-ignition-and-spread` read gas events and decide ignition, fire and pressure.
- `water-main-breaks` and `runoff-and-drips` read or cut water and use extension outlet positions.
- `job-tradesperson-calls` and `utility-company-trucks` read broken keys and finish repairs through the damage model.
- `duplex-triplex-conversions` supplies its unit list. Its fallback meters disappear when this item publishes. Its recorded meter counts and positions decide over the search here.
- `tools-and-yard-equipment` uses tap and reel sockets for a real hose.

### What this item uses

These items are not built. Never list one in `requires`, because a missing requirement stops startup. Add each through an adapter when it lands.

- **`building-shell-generator`**: `shell(id)` and `onShell(listener)` will supply wall frames, openings, free patches and supports. Until then a local adapter builds the same input from the classification outline, city terrain, `homeEntries` and `homeFacade`. A shell result replaces the adapter for that house and triggers a new plan.
- **`housing-registry`**: tenure from `unit(key, minute)`, with the inferred rule above as fallback.
- **`residential-window-family` and `roof-kit`**: wells, hoppers and downspout shoes, with the fallbacks above. A hopper without a well needs evidence of an exposed basement, so send the exposure and its label. If refused, draw nothing.
- **`breakage-and-debris`** and the consumers listed above.

These exist today.

- **`building-classification`**: `BuildingClassification.get(id)` and `inArea(key)` at run time and `readBuildings('.')` in Node.
- **`world-streaming`**: one layer for the cells.
- **`exterior-door-family`**: it owns the house doors, their bodies and their damage. This item only reads the openings.
- **`night-light-rendering`**: `register(owner)`, then `replace`, `patch` and `dispose`.
- **`physics-and-ragdoll`**: `registerBody`, `replaceParts`, `ray`, `sweep` and `release`.
- **`damage-model`**: `registerPart`, `applyBatch`, `readPart` and the repair calls.
- **`interaction-arbitration`**: `register(provider)` for the tap and valve.
- **`audio-system`**: `register(owner, key, source)` for loops and one-shot sounds.
- **`temperature-and-comfort`, `wind-field`, `game-clock` and `surface-weather-layer`**: temperature, wind, city minute and weather surfaces.
- **`level-of-detail`, `material-library` and `performance-budget`**: `registerPart`, `openMaterials` and `registerCost`. Give each fixture its own detail `batch` key, because parts that share a key at different levels all fall back to L0.
- **`asset-pipeline`**: import `loadLevel` directly, because its `setup` returns no service.
- **`capture-harness`**: `registerCapture('house-exterior-services', adapter)`.
- **`feature-modules`**: saved state, cleanup and the abort signal.

### Existing code

Keep the entry canopy, mailbox, address plate, downspout and all signatures in `src/city-homes.ts`. Replace only the painted entry lamp in `homeDoor`. It is one lamp made of two boxes, a housing and a lens, on one side of the door. It is drawn only at near detail and only when the wall is wide enough. Emit those boxes in their own index range per building so they can be hidden and restored. Houses outside this item's scope keep them. The hidden fallback remains for failed loads.

Do not remove the `door` lights that `src/atmosphere.ts` creates near line 125. An explicit record supersedes only a light with the same key.

These callers use `homeEntries`, `homeFacade` or `clearSpans` and must return the same results after the change: `src/city-skin.ts`, `tools/city-access.mjs`, `tools/city-address.mjs`, `tools/city-profiles.mjs`, `tools/world/band.mjs`, `tools/world/restore-bays.mjs`, `tests/city.test.mjs`, `tests/city-survey.test.mjs` and `tests/west-villas.test.mjs`. In `tools/world/findings/`, so do `release-expanded-city-approaches/inventory.mjs` and the `audit.mjs` of `spec-enterable-interior-runtime`, `spec-exterior-door-family`, `spec-interior-layout-generator` and `spec-residential-driveways`. No saved value or cache uses the lamp boxes.

### Test controls

None of these exists today. Milestone 1 adds `houseServices.qa` to the `/?qa` page and a capture adapter for the harness. The adapter's `prepare` takes a list of `[tick, control, arguments]` and runs each control at its tick. Its `ready` gate `house-134` waits for that house, its `observe` returns states and events, and its `target` returns the points `s`, `wr` and `dolly`.

- Milestone 1: `show(id)`, which displays one planned house before the map-wide loader exists, `band(id, value)`, `draws(id, values)`, `snapshot(id)` and `clear()`.
- Milestone 2: `failNext(assetKey)`, `hold(assetKey)`, `release(assetKey)`, `reload(id)`, which unloads and loads that cell, and `isolate(kind)`.
- Milestone 3: `temperature(celsius)`, which changes only what this item reads, `run(id, kind, value)`, `movePlayer(x, z)` and `advance(cityMinutes)`. A chosen or captured time pins the city clock, so `advance` adds minutes to this item's own reading of it.
- Milestone 4: `hit(key, cause)`, which calls `applyBatch` once, `repair(key)`, which runs the four repair calls, and `launch(options)`, which creates a body with a fixed size, mass, position and velocity. The body has `gravity: false`, `accepts: ['solid']` so that it ignores terrain, and its own registered material with zero restitution.
- Milestone 5: `detail(level)` and `coverage()`.

Overrides never enter the player's saved state.

## Coverage

The rule covers both cities. The current classification has 1,216 rows of the three house types, all in Waterloo and all inferred as 1961 to 1980. Kitchener has one row in total and it is an apartment, so no Kitchener house can be placed yet. Report this as a data gap. New rows enter the plan without a code change.

Of the 1,216 rows, 1,215 are planned. The unit counts are 1,154 single houses, 25 with two units, 1 with three, 8 with four, 6 with five, 13 with six, 2 with seven, 1 with eight, 3 with nine and 3 with ten. The household rule gives 976 owner rows. Because every era is the same inferred value, today's streets show no era variety. The other bands are tested through `band`.

Offline evaluation on 23 December 2026 gave these counts for the current data, band B.

- Utilities: 1,215 electricity meter positions, 889 gas positions and 1,215 communications boxes.
- Machines and vents: 983 condensers, 1,274 dryer hoods and 664 furnace pipe pairs.
- Water and power outlets: 1,872 taps, 432 hose reels and 1,876 receptacles.
- Others: 2,394 basement opening requests, 1,654 entry lights, 126 garage lights and 149 dishes.
- Together these are **14,743** fixture requests. With 2,113 downspout extensions on 1,182 houses the total is **16,856**.

Of the 1,216 rows, 339 lie wholly outside the walkable world, where `insideWorld` is false at every corner. Plan and count them, but check them only through the planner and `coverage()`.

A meter position holds a bank when the building has several units. The number of real wells among the 2,394 requests depends on the live ground at each window, and `coverage()` must report it.

If every house were in band A, C or D, the fixture requests would be 12,784, 16,113 or 18,155. With extensions, band D is the worst case at 18,155 + 2,113 = 20,268.

## Art direction

### Look

Each object must be recognisable from its silhouette at 10 m: the round meter glass, the hump-backed gas meter with its regulator disc, the square condenser with a round fan grille, the louvred hood and the paired white pipes. Conduits have straps, holes have sealant and pads tilt by at most 1.5°.

Use the families that the material library has. It has no brass or painted metal, so condensers, boxes, gas pipes and taps use `metals`, pads use `concrete`, hoods and white pipes use `plastics` and lamps use `glass`, each with a base colour. These base colours are chosen, in sRGB: utility grey `#8d9290`, condenser beige `#b8ad98`, condenser grey `#777b7a`, gas grey `#a2a6a3`, PVC `#e5e3dc`, brass `#a8864b` and lamp black `#242625`.

Age changes wear. Bands A and B may have faded plastic, up to 8% rust on cut metal edges and lichen on pads. Bands C and D have up to 2% rust. A dark, damp streak below a tap is at most 0.40 m long. Lint marks the wall within 0.15 m of a dryer hood. These limits are chosen.

The electricity meter has readable digits 11 mm high, a bar code and a serial number. The gas set has an index, a serial number and a warning label. The condenser has a rating plate and an electrical warning. Use fictional maker names and serials, and copy no logo.

### Detail and budgets

Build about 40 variants. Every budget here is chosen and none was measured. `L0` averages 1,800 triangles, `L1` averages 80 and `L2` averages 10. Show L0 on at most the nearest 16 objects, starting within 6 m of the camera. Use L1 to 40 m and L2 beyond. Omit an object only when the level-of-detail item proves that no pixel changes by more than 1 of 255. The game's 56° view at 900 pixels high has a focal length of 846 pixels, so a condenser 0.83 m high still covers 1 pixel at 702 m.

The largest number of objects within 40 m is 188 with current data and 209 in band D. Within 320 m it is 3,051 and 3,720. The sun shadow map reaches 42 m on a laptop and 28 m on a phone, so objects inside it are submitted again with their L1 mesh. Farther objects cast no shadow.

| Case | L0 | L1 | L2 | Shadow | Triangles |
| --- | ---: | ---: | ---: | ---: | ---: |
| Current data | 16 × 1,800 = 28,800 | 172 × 80 = 13,760 | 2,863 × 10 = 28,630 | 188 × 80 = 15,040 | 86,230 |
| All band D | 28,800 | 193 × 80 = 15,440 | 3,511 × 10 = 35,110 | 209 × 80 = 16,720 | 96,070 |
| Phone, band D | 8 × 1,800 = 14,400 | 38 × 80 = 3,040 | 992 × 10 = 9,920 | 16,720 | 44,080 |

The laptop limit is 100,000 triangles, 12 draw calls, 1 ms and 32 MiB. The phone limit is 50,000 triangles, 12 draw calls, 2 ms and 16 MiB. The phone counts only cells inside its view. If a count would exceed its limit, reduce L0 slots before removing any far object.

Every multi-draw entry counts as a call in `performance-budget`, so merge the objects into shared buffers instead. Use 3 opaque, 2 transparent, 3 lens and 1 shadow draw, plus one each for plumes, water and leak shimmer, which makes 12. Rebuild a buffer when a cell publishes or the nearest set changes. The rebuild cost is unknown, so measure it in milestone 2 before fixing the buffer layout, and spread it over frames if it breaks the time limit.

At 32 bytes a vertex without an index, 96,070 triangles take 96,070 × 3 × 32 = 9.2 MB. Geometry and collision data use at most 12 MB on a laptop and 6 MB on a phone. The only private texture is a 512 × 512 atlas for labels and digits. In BC7 or ASTC 4×4 with mips it takes 349,525 bytes, or 0.35 MB. Its 32 cells of 128 × 64 pixels fill it exactly: 10 digits, 6 meter faces, 8 rating plates, 4 warnings and 4 serial strips. Surface textures use the shared material arrays.

Convex collision hulls have at most 64 vertices. Render beside the approved `bay` window reference on a brick house, obtained from `art-reference-set`. That item is not built, so until its approval exists use the marked bench calibration and claim no art approval.

## Milestones

```json
[
  {
    "title": "Build the fixture kit and the fixed house plan",
    "goal": "Model every fixture in Blender through the asset pipeline and compute the plan for every house from fixed draws, then show the complete set on one real test house."
  },
  {
    "title": "Publish services and lamps on today's houses",
    "goal": "Place whole cells of services in the running game, replace the painted entry lamps without doubling any light, and recover from failed or cancelled loads."
  },
  {
    "title": "Run machines, taps, vents and meters",
    "goal": "Drive fans, plumes, sounds and dryer loads from temperature and time, show meter readings, and let the player use taps and gas valves."
  },
  {
    "title": "Break, leak, repair and remember",
    "goal": "Connect every fixture to physics and damage, publish gas, water and power failures, stop leaks at the valve, repair damage and restore it all after a reload."
  },
  {
    "title": "Finish detail, performance and the whole map",
    "goal": "Pass the detail and performance limits and publish every eligible house on the map, with every omission and every data gap reported by house."
  }
]
```

## Acceptance checks

Run each check as a capture case with `device` `desktop`, `viewport` [1440, 900], `seed` 37, `sky` `Clear`, `when` `2026-10-06T13:00:00-04:00`, which is city minute 780, and `pose` [−243.36, 556.05, −0.6246, −0.08]. The `wait` list holds `game`, `fonts`, `terrain`, `pose` and `house-exterior-services/house-134`. Put QA controls in `fixtures` under `house-exterior-services`. A tick is 1/60 s, a take has at most 216,000 ticks, and each case starts from a fresh page and storage. Positions are metres east and south, and angles are radians, with positive pitch looking down.

A case cannot reload or travel. Checks marked **manual** use a normal `/?qa` page on localhost, `walk.waterloo.set` for the time and sky, and `await walk.go(...)`. `go` does not refuse a blocked point, so confirm that `walk.info().blocked` is false.

The test house is `building-classification/footprints/campus-222365343`, called house 134 below. Its floor is 5.05 m. Every fixed pose and camera below was tried in the game at `3bf1df27`, and none is blocked. If one becomes blocked, move it along the wall normal and record it.

- **C** is the `player` camera at the common pose, with its eye near (−246.187, 5.753, 559.972).
- **W** is a `fixed` camera at [−230.7, 26, 572.6] with angles [0.0972, 0.7129]. It shows the front and the service wall.
- **S** is the `player` camera at pose [−223.820, 555.850, 0.9433, −0.08]. Its recorder is a `follow` camera on `house-exterior-services/s`, a point 1.70 m above the ground at (−219.910, 558.690), with offset [0, 0, 0] and angles [0.9433, 0].
- **R** is the `player` camera at pose [−223.250, 543.300, 2.5170, −0.08].
- **SR** is a `fixed` camera at [−218.493, 5.90, 552.422] with angles [0.9434, 0.1460]. It faces the furnace pipes from 6.8 m.
- **WR** is a `follow` camera on `house-exterior-services/wr`, a point 1.70 m above the ground at (−223.217, 528.538), with offset [0, 0, 0] and angles [2.5635, 0].

"All features" means calling `band(id,'D')` and setting the draws `gas`, `cond`, `dryer`, `pvc`, `tap2`, `rec2`, `reel`, `pair`, `gar`, `dish` and `lit` to 0.

1. Milestone 1, plan numbers. Run `planHouse` for house 134 twice in Node and once in the game with no overrides. All three results are identical. They hold 12 fixtures and one splash pad: meter, gas, condenser, dryer, furnace pair, communications box, tap, receptacle, two basement requests and two entry lights. Positions agree within 0.01 m with this table.

   | Object | x, z | Grade | Height |
   | --- | --- | ---: | ---: |
   | Electricity meter | −230.398, 557.254 | 4.721 | 6.221 |
   | Gas regulator | −228.402, 554.502 | 4.536 | 5.086 |
   | Dryer hood | −225.701, 550.778 | 3.954 | 4.900 |
   | Furnace pair | −223.998, 548.430 | 3.430 | 4.900 |
   | Communications box | −226.523, 551.911 | 4.198 | 5.398 |
   | Condenser wall point | −224.623, 547.248 | 3.231 | pad 3.311 |
   | Rear tap | −239.509, 536.518 | 3.016 | 4.216 |
   | Rear receptacle | −239.022, 536.869 | 3.028 | 4.228 |

   The pad may be higher by the difference between its highest corner grade and the wall point.
2. Milestone 1, near view. Call `show` for house 134 with all features and the player at pose S. The meter, gas set, dryer hood and communications box are visible, touch the wall and cover no window or door. The recorder image shows a conduit and riser entering the ground with no gap.
3. Milestone 1, wide view. Use all features and camera W. The plan holds 18 fixtures and one splash pad. Visible lamps, a dish and side equipment stay within the wall edges, and nothing floats above the ground or crosses the roof.
4. Milestone 1, edge cases. Run Node plans for house 134 with `gas` forced to 0.99. The gas set and furnace pair are both absent. Then force a basement request at (−247.767, 542.988), where exposure is 5.050 − 4.804 = 0.246 m. It asks for a well because 0.246 is below 0.90. The normal rear requests have exposures of 1.84 to 2.29 m and ask for no well. Finally, plan `campus-145890265`. It returns one `no front` omission and does not throw.
5. Milestone 1, assets. Build the kit twice from clean folders. The exported files have equal hashes. The asset report lists every type in the want line at three detail levels, with hulls of at most 64 vertices. Render the kit beside the reference named in Art direction.
6. Milestone 2, player view. Use the common setup and pose C with all features and wait for house 134 to be ready. Its new entry lamps are visible at the two jambs, at 5.05 + 1.85 = 6.90 m. The housing and lens boxes of its one old lamp are hidden, while its canopy, mailbox and address plate remain.
7. Milestone 2, night light. Use the setup and features of check 6 with `when` `2026-10-06T22:00:00-04:00`. Both entry lamps have a glowing lens and light the wall and step. Each record reads 45 candela and 2700 K, and no two active records share a key. Set `lit` to 0.99 at tick 60. After `stateChanged`, both lenses and records are off.
8. Milestone 2, wide view. From W, run one case with `hold('entry-light')`, which keeps the old lamps, and one without it. In the second, no house in a ready cell shows both an old and a new lamp, and no house outside the scope loses a lamp that the first one shows.
9. Milestone 2, failure. At tick 60 run `failNext('entry-light')` and `reload` for house 134. The old lamp returns, `servicesAt` reports `failed`, no new collider or light remains and W held for 60 ticks still walks the player. The retry starts 120 ticks (2 s) after the failure. It succeeds and the swap happens in one frame.
10. Milestone 2, late result, **manual**. Call `hold('entry-light')` and `reload` for house 134. Go to (−241.36, 120), about 426 m away, and then call `release('entry-light')`. The late result publishes nothing. Return to the common pose, and the house publishes exactly one set.
11. Milestone 2, retained callers. Run every tool, test and audit script listed under Existing code before and after the change. Their results are identical.
12. Milestone 3, condenser. Use pose R with `cond` forced to 0. The `phase` draw is 0.635871. Minute 780 gives frac(52 + 0.635871) = 0.635871. At 22 °C the duty is 0 and the fan is off. At 28 °C the duty is 0.45 and it is off. At 34 °C the duty is 0.90, so it starts and reaches 850 rpm within 1.5 s. Set each value with `temperature`. At 28 °C, step this item's time with `advance` in steps of 0.05 minute. The fan starts at 780 + 0.364129 × 15 = 785.46 minutes and stops at 785.46 + 0.45 × 15 = 792.21 minutes, each within 0.1 minute.
13. Milestone 3, winter view. Use SR for the pipes and WR for the wide rear view, with `run(id,'furnace',true)`. Call `temperature(-20)`. The duty is 0.95, and a plume of 1.8 m leaves the exhaust and bends with the wind. The condenser is still. Clear the forced run and set 16 °C. The duty is 0, the furnace is off and no plume appears.
14. Milestone 3, meter and dryer. Use a `fixed` camera at [−229.749, 6.221, 557.722] with angles [0.9433, 0], which is 0.8 m in front of the electricity meter. It reads 18168, from 10,000 + 1,496 + 278 × 24. The house has no dryer load that day because its draw of 0.3627 is not below 0.35. Force a load with `run(id,'dryer',true)`. The louvres open 35° and the sound comes from the hood.
15. Milestone 3, tap. Use pose [−239.041, 535.869, 2.517, 0.2], which is 0.8 m outside the rear tap and faces it. Press `KeyE` at tick 60 and release it at tick 63. Water starts 0.35 s ± 1 tick after the press and the action ends at 0.50 s. A second press at tick 72 has no effect. Press again at tick 660, which is 600 ticks after the first press. Both final moments come 0.35 s after their press, so water flows for 10 s and `waterEnded` reports 2.0 L ± 0.1 L. In a second case call `movePlayer(-237.871, 534.247)` 12 ticks after the press, which moves the player 2 m farther away. The sequence is `actionStarted`, `actionCancelled`, and no water runs.
16. Milestone 3, winterised edge case. Use the pose of check 15 with `when` `2026-01-15T13:00:00-05:00`, set `owner` to 0 and `winter` to 0, and press `KeyE`. The tap handle turns and no water flows. With `winter` at 0.99, water flows.
17. Milestone 4, vehicle hits. Isolate the gas set of house 134, keep the player at C, clear of the body, and use the recorder of S. Launch a 1,400 kg body 0.6 m wide, 0.6 m high and 1.0 m long from (−222.857, 5.086, 558.524). Its front starts 6.0 m from the gas set. Run three clean trials with velocities (−4.048, 0, −2.935), (−9.714, 0, −7.045) and (−17.809, 0, −12.916) m/s, which are 5, 12 and 22 m/s. The joint keeps 88, 72 and 47 points. The first does not leak. The second reports 7.08 m³/h and the third 42.5 m³/h, with a louder sound. Each body receives an opposite impulse.
18. Milestone 4, kicks and tools. On a fresh gas set, call `hit(key,'kick')` 10 times. Each kick is a dose of 30 and costs the case 15 points, so the case reaches 0 at the seventh. The joint stays at 100 and no leak starts. On another fresh set, one `hit(key,'tool')` is a dose of 50 and leaves case and joint at 75 points without a leak. A second leaves 50 points and starts a leak at 7.08 m³/h, because 50 is not below 50.
19. Milestone 4, valve and automatic closure. Use pose [−227.75, 554.97, 0.9433, 0.2], 0.8 m from the valve. Start the leak with two `hit(key,'tool')` calls and press `KeyE`. The leak ends 0.45 s later and the tab is crosswise. In a second case call `advance(45)` instead. The leak ends once with a total of 5.31 m³ ± 0.05 m³. In a third, three tool hits at the same tick leave the joint at 25 points and tear the riser, and `advance(45)` gives 31.9 m³ ± 0.3 m³.
20. Milestone 4, reload and repair, **manual**. Leave the clock live, start a leak with two tool hits, wait 10 city minutes and reload the page. Do not use `advance`, because a reload drops overrides. The leak is still running with 7.08 / 6 = 1.18 m³ released, plus 0.118 m³ for each further city minute. Call `repair(key)`. The set is sound, the valve is open, and no leak remains after another reload.
21. Milestone 4, normal and wide views. From C at the time in check 7, break one lit entry lamp with `hit(key,'fist')`. Its lens and light go out while the other stays lit. From WR, launch the body of check 17 along the rear wall from (−219.526, 3.724, 550.146) at (−9.734, 0, −7.017) m/s, which is 12 m/s. It starts 0.27 m below the ground there, which it ignores. The condenser keeps 100 − 28 = 72 points, leaves its pad, stops running, stays above the ground and does not pass through the wall.
22. Milestone 5, detail. From S, W and WR, capture forced L0 and the normal automatic detail from the same camera and time. No pixel differs by more than 1 of 255 in any channel, and coverage masks are identical. Repeat with a `follow` camera on `house-exterior-services/dolly` with angles [0.9433, 0.7854]. The adapter moves that point from 4 m to 60 m from the gas set over 1,200 ticks, outward from the wall and rising at 45° so that it clears the next house. No visible jump occurs at 6 m or 40 m.
23. Milestone 5, performance. Measure with this item off and then on, in the same build, at C, at W and with the player at (−498.6, 772.2). The densest centre (−495.6, 772.7) lies inside a building, and this point is 3 m clear of it. Count calls and triangles from the harness. Capture time is simulated, so time 600 presented frames on a normal `/?qa` page on Ralph. The item adds at most 1 ms, 100,000 triangles, 12 draw calls including the shadow pass, and 32 MiB. With the phone profile on Ralph the limits are 2 ms, 50,000 triangles, 12 calls and 16 MiB. The published count within 320 m does not exceed 3,051 for current data.
24. Milestone 5, worst band. Force every house to band D and repeat the triangle and memory measurement at (−498.6, 772.2). The count within 320 m is at most 3,720 and triangles stay below 100,000.
25. Milestone 5, whole map. On a **manual** page, publish every cell from west to east without moving the player, because some houses lie outside the walkable world, and call `coverage()`. With the data of 23 December 2026 it reports 1,216 eligible rows, 1,215 planned, 14,743 fixture requests and 2,113 extensions, with the counts in Coverage. If the source data has changed, require equality with the Node planner's output instead. Every omission has a house and reason. No clearance rule fails, no key repeats, and Kitchener is listed as a data gap.
26. Milestone 5, player view and edge case. Use pose [187.44, 840.11, 1.9755, −0.08], 5.0 m from the rear wall of `campus-155037253`, a seven-unit row inside the walkable world. Its rear services repeat by bay. The report names its gas set and 3 receptacles as omitted, and it has no side furnace pipes because it has no gas set. Nothing overlaps where those objects were omitted.

## Out of scope

Each of these belongs to the item named.

- `commercial-building-services`: commercial, apartment and campus equipment.
- `home-utilities-and-hvac`: indoor furnaces, panels, bills and supply simulation.
- `residential-night-lighting`: residents' lighting habits, motion floods, string lights and path lights.
- `residential-window-family`: hoppers and real excavated wells.
- `roof-kit`: gutters, downspouts, shoes and roof flues.
- `utility-poles-and-wires`: overhead service drops.
- `tools-and-yard-equipment`: usable hoses.
- `water-spray-and-splash-effects`: water spray.
- `runoff-and-drips` and `ice-and-black-ice`: wet or frozen ground.
- `explosions-and-blasts` and `fire-ignition-and-spread`: gas ignition, blasts and fire.
- `job-tradesperson-calls` and `utility-company-trucks`: repair workers and vehicles.
- `house-numbers-and-mailboxes`: mailboxes and address plates.
- `alarm-and-security-hardware`: cameras and alarms.
