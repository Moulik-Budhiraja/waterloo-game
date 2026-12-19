# Compact crossovers, 2019 to 2026

## Summary

When this item is finished, the generic boxy "SUV" the game draws today (legacy body index 1, `utility.glb`) is replaced everywhere by six fictional compact crossovers standing in for the RAV4, CR-V, Rogue, Escape and Equinox, Tucson and CX-5. Each has two eras (2019 to 2022, 2023 to 2026), four trims, the gas, turbo, hybrid and plug-in powertrains its stand-in offered, roof rails, alloys, covered base steel wheels and black steel winter wheels that change with the season. Every crossover draws one fixed variant from its seed, so the same grey hybrid sits in the same stall after a reload. They take 8 to 9.6 s to reach 100 km/h (5.8 s for the quickest plug-in), steer and brake more softly than the legacy sedan, and carry the catalogue's top theft appeal. Each model comes from one Blender script with named, separable parts.

## References

- Guide Auto Web, top 10 best-selling vehicles in Canada in 2024, 10 January 2025, https://guideautoweb.com/en/articles/77027/top-10-best-selling-vehicles-in-canada-in-2024. RAV4 77,556, CR-V 55,363, Rogue 32,737, Escape 31,037. Take the model shares.
- Toyota Canada 2024 sales release, 3 January 2025, https://media.toyota.ca/fr/releases/2025/record-electrified-vehicle-sales-power-toyota-canada-inc--to-rec.html. 12,392 of 77,556 RAV4s were plug-in hybrids (16.0%); 49.2% of Toyota Canada sales were electrified. Take the plug-in and hybrid shares.
- CTV News Toronto and CP24, 18 November 2025, https://www.ctvnews.ca/toronto/article/this-suv-was-the-most-stolen-vehicle-in-ontario-last-year-report/ and https://www.cp24.com/local/toronto/2025/11/18/this-suv-was-the-most-stolen-vehicle-in-ontario-last-year-report/. Équité Association: the CR-V was Ontario's most stolen vehicle in 2024 (1,309), ahead of the Ram 1500 (1,159). AutoTrader.ca, 19 November 2025, https://www.autotrader.ca/editorial/owner-tips/these-were-canada-s-most-stolen-vehicles-in-2024/: the CR-V also led nationally (1,911). Take the theft appeal.
- CTV News, 12 November 2024, https://www.ctvnews.ca/toronto/article/nearly-80-per-cent-of-canadians-use-winter-tires-survey/, reporting the Tire and Rubber Association of Canada survey: 74% of Ontario drivers use winter tyres. Take the winter share.
- Auto Body News on Axalta's 2025 colour report, December 2025, https://www.autobodynews.com/regional/midwest-regional-news/what-axaltas-2025-color-data-reveals-about-refinish-complexity. North America: white 31%, grey 21%, black 19%, blue 10%, silver 8%, red 7%, green 2%, gold 1%, beige 1%. Take the colour weights.
- Car and Driver 2024 compact SUV comparison, 2024, https://news.yahoo.com/tech/comparison-test-2024-compact-suvs-134700326.html: RAV4 gas 9.1 s to 97 km/h, 70 to 0 mph in 182 ft (8.82 m/s²), 0.81 g. Edmunds 2026 RAV4 review, 2026, https://www.edmunds.com/car-news/2026-toyota-rav4-full-rating-review.html: 60 to 0 mph in 127 ft (9.29 m/s²), 0.85 g. Edmunds 2025 RAV4 Hybrid, https://www.edmunds.com/toyota/rav4=hybrid: 7.8 s to 97 km/h. Edmunds RAV4 plug-in test, 2025, https://www.edmunds.com/car-news/tested-toyota-rav4-plug-in-hybrid-gr-sport.html: mid-5 s to 97 km/h. Take acceleration, braking and grip.
- Dimensions and mass, accessed 19 December 2026: KBB 2025 RAV4, https://www.kbb.com/toyota/rav4/2025/specs/ (4,595 mm, 1,583 to 1,651 kg); KBB 2025 CR-V Hybrid, https://www.kbb.com/honda/cr-v-hybrid/2025/specs (184.8 x 73.5 x 66.5 in, 1,755 to 1,781 kg) and Honda Info Center, https://www.hondainfocenter.com/2025/cr-v/feature-guide/specifications/ (204 hp hybrid); KBB 2024 Rogue, https://www.kbb.com/nissan/rogue/2024/specs (183 x 72.4 x 66.5 in, wheelbase 106.5 in, 1,568 to 1,696 kg); Ford Canada 2025 Escape, https://www.ford.ca/suvs-crossovers/escape/2025/ (wheelbase 106.7 in, 180.1 to 181.2 x 74.1 x 66.0 in); Chevrolet 2025 Equinox, https://news.chevrolet.com/newsroom.detail.html/Pages/news/us/en/2024/jan/0123-equinox.html (183.2 x 74.9 x 65.6 in, wheelbase 107.5 in); Cars.com 2025 Tucson, https://www.cars.com/research/hyundai-tucson-2025/specs (wheelbase 109 in) and Edmunds Tucson Plug-In, https://www.edmunds.com/hyundai/tucson-plug-in-hybrid/2025/features-specs (13.8 kWh); Auto123 2025 CX-5, https://www.auto123.com/en/specs/mazda/cx-5/mazda-cx-5-2025-gx-ti-461688/ (180.1 x 72.6 x 66.3 in, wheelbase 106.2 in) and KBB, https://www.kbb.com/mazda/cx-5/2025/specs (1,702 to 1,756 kg). Take each model's envelope.
- Grand Theft Wiki, Vehicles in GTA V, https://www.grandtheftwiki.com/Vehicles_in_GTA_V, accessed 19 December 2026: SUVs read softer and heavier than compacts. Archetype only; no timing is taken from game footage.
- The current game, read and run on 19 December 2026: `tools/vehicles.py`, `src/motors.ts`, `src/stalls.ts`, `src/traffic.ts`, `src/road-contact.ts`, `src/driving.ts`, `src/cabins.ts`, `src/driver-contact.ts`, `src/connections.ts`. The map holds 6,659 parked cars, 1,675 of them body 1, and the Lot A views below draw 186 to 208 calls.

## Player experience

At 10:00 in UW Lot A a quarter of the cars around the player are crossovers, and they no longer look like one shape in six paints. A pearl-white early Tarn sits nose-in with squared arches, black cladding and silver raised rails; two stalls down a grey late Cove has a longer hood, flush rails and 19-inch two-tone alloys; a black Drift shows split headlamps. Badges and a small "HYBRID" or "PLUG-IN" script are embossed into the tailgate.

Beside one, the prompt names it ("Hoshida Tarn Hybrid", not "SUV"). The driver door opens along that model's shut lines and the avatar's hand finds that model's handle. The crossover pulls away with less urgency than the legacy sedan, slows more on lift-off when it is a hybrid, turns about 14% less sharply at the same speed and stops in about 43 m from 100 km/h instead of 36 m.

In January four in ten crossovers sit on plain black steel winter wheels; in July none do. Traffic on University Avenue shows the same variety.

A good version holds its shape at every distance, never pops between levels, sits each tyre evenly in its arch and embosses its lettering. A bad version is one body with six grilles, sticker badges, tyres that miss their arches, a hybrid as quick as a sports car, or a copied real lamp signature or logo.

## Behaviour and numbers

Game axes: x east, z south, y up, metres. Model space: front at negative z, x to the right, y up, origin on the ground at the wheelbase midpoint, as in `tools/vehicles.py`.

### Models

Dimensions are chosen within 1% of the stand-in's published figure so each reads at the right size without copying it.

| Model | Stand-in | Placeholder make | Length | Width | Height | Wheelbase | Share |
|---|---|---|---|---|---|---|---|
| Tarn | RAV4 | Hoshida | 4.600 | 1.855 | 1.690 | 2.690 | 0.30 |
| Cove | CR-V | Akari | 4.700 | 1.865 | 1.685 | 2.700 | 0.21 |
| Drift | Rogue | Nakara | 4.650 | 1.840 | 1.690 | 2.705 | 0.13 |
| Portage | Escape, Equinox | Halvorsen | 4.630 | 1.890 | 1.670 | 2.720 | 0.17 |
| Ondo | Tucson | Sorae | 4.630 | 1.865 | 1.665 | 2.755 | 0.10 |
| Ashby | CX-5 | Mirata | 4.575 | 1.845 | 1.680 | 2.700 | 0.09 |

Width excludes mirrors and height excludes rails. Tarn, Cove, Drift and Portage shares follow their stand-ins' 2024 sales (Portage adds the Equinox); Ondo and Ashby are chosen at 0.10 and 0.09 because no dated 2024 Canadian total was found and both sold below the Escape. Front overhang = 0.52 x (length - wheelbase). Ground clearance 0.205, front track 1.600, rear track 1.615 (chosen within the stand-ins' range). Five seats. Mirrors reach 0.19 beyond the body (the legacy figure). Rails add 0.025 when flush (Cove, Drift, Ondo, Ashby) and 0.040 when raised (Tarn, Portage).

### Eras, trims and powertrains

Era: early 0.52, late 0.48 (chosen: steady sales with older cars slightly more numerous in a fleet); model year uniform within the era. Eras share the shell and differ in fascias, lamps, wheels and badges.

Trims (chosen; mid trims sell most): base 0.25 (no rails, 17 in wheels, black trim), mid 0.40 (rails, 18 in design A, chrome window line, fog lamps), upper 0.25 (rails, 19 in design B silver, chrome, sunroof, chrome handles), sport 0.10 (rails, 19 in design B gloss black, gloss black trim, black roof on 0.40 of late Tarn and late Ondo). Base Tarn and Drift of the early era use covered steel wheels on 0.35 of cars; other base cars use design A.

Drivetrain: AWD on 0.80 of gas cars and every hybrid and plug-in (chosen; the stand-in hybrids are AWD only). Crossbars on 0.10 of railed cars (chosen).

| Model | Early powertrains | Late powertrains |
|---|---|---|
| Tarn | gas 0.50, hybrid 0.38, plug-in 0.12 | gas 0.40, hybrid 0.42, plug-in 0.18 |
| Cove | turbo 0.70, hybrid 0.30 | turbo 0.45, hybrid 0.55 |
| Drift | gas 1.00 | gas 1.00 |
| Portage | turbo 0.80, hybrid 0.12, plug-in 0.08 | turbo 0.70, hybrid 0.18, plug-in 0.12 |
| Ondo | gas 1.00 | gas 0.50, hybrid 0.35, plug-in 0.15 |
| Ashby | gas 0.75, turbo 0.25 | gas 0.70, turbo 0.30 |

Tarn's plug-in share averages 0.15 against Toyota Canada's 16.0%; the rest are chosen from what each stand-in sold in Canada in each era.

### Mass, performance and handling

AWD curb mass in kg (FWD gas subtracts 70): Tarn gas 1,640, hybrid 1,750, plug-in 1,950; Cove turbo 1,640, hybrid 1,770; Drift 1,640; Portage turbo 1,620 (base, mid) or 1,680 (upper, sport), hybrid 1,700, plug-in 1,790; Ondo gas 1,630, hybrid 1,730, plug-in 1,920; Ashby gas 1,700, turbo 1,756. No random spread.

The legacy rule in `src/driving.ts` is power = acceleration x (1 - 0.71 x (speed / top)^1.7). Top is 50.0 m/s (180 km/h, the stand-ins' governed speed) except Ashby turbo at 55.6 m/s (200 km/h, chosen). The `acceleration` values below were solved numerically to give each 0 to 100 km/h time:

| Variant | 0 to 100 s | acceleration |
|---|---|---|
| Tarn gas / hybrid / plug-in | 9.5 / 8.1 / 5.8 | 3.26 / 3.83 / 5.35 |
| Cove turbo / hybrid | 8.6 / 8.0 | 3.61 / 3.88 |
| Drift gas | 8.9 | 3.48 |
| Portage turbo base and mid / upper and sport | 9.0 / 7.0 | 3.44 / 4.43 |
| Portage hybrid / plug-in | 8.6 / 7.9 | 3.61 / 3.92 |
| Ondo gas / hybrid / plug-in | 9.6 / 7.9 / 7.6 | 3.23 / 3.92 / 4.08 |
| Ashby gas / turbo | 9.0 / 6.4 | 3.44 / 4.75 |

Tarn times come from the cited tests plus 0.3 to 0.4 s for 97 to 100 km/h; the others are chosen inside the same band in the order of their stand-ins' power.

Condition multiplies acceleration and braking by a seeded uniform 0.97 to 1.03 (chosen; ageing belongs to `vehicle-condition-and-wear`). At the extremes the slowest car takes 10.3 s and the quickest 5.6 s, still slower than the legacy sports car.

Braking: 9.0 m/s² (mean of 8.82 and 9.29) and 8.8 m/s² for plug-ins (chosen, about 200 kg heavier), so 42.9 m and 43.8 m from 100 km/h. The legacy sedan brakes at 10.8 (35.7 m).

Steering: steer = 0.223 x sqrt(1450 / mass) x 0.92, where 0.92 is chosen to make crossovers softer than any legacy body. At 1,550 kg it is 0.198, at 1,950 kg 0.177, against 0.221 for the 1,480 kg legacy sedan, so crossovers yaw at 0.80 to 0.90 of the sedan's rate and heavier always means slower.

Lift-off: the legacy rule adds 0.76 m/s² for electric cars. Crossovers add 0.38 for hybrids and 0.76 for plug-ins (chosen, regenerative braking).

Stored for `vehicle-handling-physics`, unused until it replaces the legacy rule (all chosen for a soft family car except grip): centre of mass height 0.63, front axle load 0.58, spring frequency 1.40 Hz front and 1.60 Hz rear, damping ratio 0.30, 4.5 degrees of roll at 0.7 g, peak lateral grip 0.83 g (mean of 0.81 and 0.85), AWD sends up to 0.50 of torque rearward.

Fuel and battery (chosen within 3 L of the stand-ins): tank 55 L Tarn and Drift, 53 L Cove, 56 L Portage and Ashby, 54 L Ondo, 42 L for Portage and Ondo plug-ins. Plug-in batteries: Tarn 18.1 kWh, Portage 14.4 kWh, Ondo 13.8 kWh (Edmunds), level 2 charging at 6.6 kW (chosen). Fuel door left rear quarter, charge door right rear quarter (chosen).

### Price and theft

New price in Canadian dollars for a late Tarn gas car: base 34,000, mid 38,500, upper 44,000, sport 42,000; hybrid adds 4,000; a plug-in base is 50,000 with the same trim steps. Multipliers: Cove 1.03, Drift 0.98, Portage 0.97, Ondo 0.95, Ashby 1.02, early era 0.90. All chosen from the stand-ins' 2024 to 2025 Canadian price ladders rounded to 500.

Theft appeal (catalogue scale 0 to 1): Cove 1.00 (Ontario's most stolen in 2024), Tarn 0.70, Ondo 0.40, Ashby 0.35, Drift 0.30, Portage 0.30 (chosen relative to Cove; none is in the 2024 Ontario top two). Late-era cars add 0.10, capped at 1.00, because all have keyless push-button start open to relay theft; early cars have keyless start on upper and sport only. Every car has an immobiliser.

### Colours

Twelve swatches shared by all six, weighted by Axalta's 2025 North American shares: solid white #F2F2EE 0.14, pearl white #ECEBE4 0.17, dark grey metallic #4A4E53 0.12, light grey #8C9091 0.09, black #121417 0.19, dark blue metallic #1F3A5F 0.06, bright blue #2E6DB4 0.04, silver #B9BDC1 0.08, red #8E1B20 0.07, green #3E4E3F 0.02, beige #8B7A63 0.01, gold #B59A55 0.01. The weights sum to 1.00. Hand-placed stall lists in `src/stalls.ts` that fix a coat keep it.

### Wheels and winter tyres

Rolling radius: 17 in 0.362 (225/65R17), 18 in 0.364 (225/60R18), 19 in 0.371 (235/55R19). Each model has alloy designs A (5 or 10 spoke, silver) and B (19 in, machined two-tone, gloss black on sport). Two shared designs: a 17 in black steel winter wheel with eight oval vents, and a 17 in steel wheel with a silver plastic cover. Arch gap above the tyre: 0.030 to 0.045. Wheels turn by distance divided by rolling radius. Front wheels steer by input x 0.60 rad / (1 + 0.0045 x speed²), the legacy steering reduction, so 0.60 rad at rest and 0.41 rad at 10 m/s; traffic steers by atan(wheelbase x path curvature). Rear wheels never steer.

Winter tyres: 0.74 of crossovers fit them (TRAC 2024). Of those, 0.55 use black steel and 0.45 the model's design A in dark grey (chosen; the item asks for the steelie look and many owners keep alloys). Fitted cars change on 25 October plus floor(h1 x 41) days and back on 25 March plus floor(h2 x 46) days, with h1 and h2 seeded uniform 0 to 1 (chosen: November and April garage rushes). So winter wheels go on between 25 October and 4 December and come off between 25 March and 9 May. The other 0.26 keep summer wheels all year.

### Levels of detail

L0 within 25 m for the nearest 16 crossovers: 46,000 triangles (body and glass 37,000, each wheel 2,200). L1 from 25 to 70 m: 4,000 with 16-sided baked wheels. L2 from 70 to 210 m: 400. Levels cross with a screen-door dither over a 4 m band at each boundary (chosen). Legacy bin limits (136 near, 468 far) stay.

## States and edge cases

Variant draw. Drawn once when a `Car` or `Driver` is created and stored on it as `variant`. Parked cars seed from a 32-bit FNV-1a hash of the parking key (such as `410.79/117.95/1`); traffic drivers from driver id XOR 11208111, the traffic seed. Fixed draw order: model, era, year, trim, powertrain, drivetrain, rails, crossbars, roof colour, swatch, cover, winter fitment, winter wheel, h1, h2, condition. New fields append so existing cars keep their look. A forced or drawn combination the stand-in never offered (a Drift hybrid, an early Ondo plug-in) becomes the model's first allowed powertrain for that era.

Reload. No new saved state. A key always draws the same variant, and saved car-share keys and taken lists still match because body index 1 keeps its meaning. A re-parked car keeps its `variant` for the session and returns to its stall on reload like every legacy car; `player-vehicle-persistence` owns moved cars.

Traffic to parked. When `src/cabins.ts` turns a pulled-over driver into a parked `Car` (the `q.car` copy), it copies `variant`. Entering any crossover makes `handling()` return that variant's numbers.

Loading. The six model GLBs, the wheel GLB and the atlas load in parallel after the legacy motors; until then crossovers draw with `utility.glb`. When a model fails, its cars keep the legacy body, `crossovers:fallback` fires with the model name, one warning is logged and one retry runs after 10 s. A late success swaps in at the next spatial refresh in `Motors.update`; a car the player is driving changes mesh only, never speed, pose or keys. A retry while one is pending is ignored, and a response from an attempt superseded by `walk.crossovers.retry()` is discarded. Nothing else waits on these assets.

Season. Winter fitment reads the date from `walk.waterloo.value` unless the QA override is set; a car whose period changes on screen swaps wheels at the next spatial refresh.

Time and weather. Lamps at night, rain wetness and reflections use the existing clear-coat slots in `src/motors.ts` until `vehicle-lights` takes over. Snow does not settle here; roofs carry a mask for `snow-on-objects`.

Doors. Entering, exiting and pulling a driver out keep the existing timelines in `src/driving.ts`, `src/cabins.ts` and `src/driver-contact.ts`, with their input, buffering and cancel rules. This item supplies per-model geometry only (chosen to match the stand-ins' front doors): hinge at z = -wheelbase / 2 + 0.36, rear door edge 1.10 behind it, cut plane at x = width / 2 - 0.40, belt 1.02 (Tarn, Cove, Drift, Portage) or 0.99 (Ondo, Ashby), handle 0.12 ahead of the rear edge and 0.05 below the belt.

Collision. Footprints and roof heights in `src/road-contact.ts`, `src/traffic.ts` and `src/stalls.ts` use each model's dimensions instead of the legacy body 1 values (half width 0.965, half length 2.412, roof 1.812). Every crossover is smaller, so no stall becomes too short.

## Interfaces

Provides, in `src/things/compact-crossovers-2019-2026/`:

- `rows.ts`: `CROSSOVER_MODELS`, `CROSSOVER_SWATCHES`, `crossoverVariant(seed)`, `crossoverHandling(variant)` (the legacy `handling()` shape plus `regen`), `crossoverDims(variant)` (half width, half length, roof, belt, wheel radius, axle half-spacing, door geometry), `crossoverName(variant)` ("Hoshida Tarn Hybrid"), and `catalogueRows()`: one row per model, era, trim and allowed powertrain with the fields the `vehicle-catalogue` want lists (segment `compact-crossover`, era, make, name, dimensions, mass, powertrain, handling, fuel or battery, new price, 5 seats, theft appeal, palette, share).
- `wheels.ts`: `tyreState(variant, date)` returning `{winter, wheel: 'steel' | 'cover' | 'A' | 'B' | 'A-winter', radius}`; `winter-driving-traction` reads `winter`.
- `render.ts`: `class Crossovers` with `load()`, `ready` and the draw hooks `Motors.update` and `Motors.drive` call. Window events `crossovers:ready` and `crossovers:fallback`.
- GLB nodes per model: `shell`, `hood`, `tailgate`, `door_fl`, `door_fr`, `door_rl`, `door_rr`, `bumper_f`, `bumper_r`, `mirror_l`, `mirror_r`, `glass_windshield`, `glass_rear`, `glass_fl`, `glass_fr`, `glass_rl`, `glass_rr`, `glass_ql`, `glass_qr`, `glass_sunroof`, `lamp_head_l`, `lamp_head_r`, `lamp_tail_l`, `lamp_tail_r`, `lamp_gate_l`, `lamp_gate_r`, `rail_l`, `rail_r`, `bars`, `cabin`, and empties `hinge_fl`, `hinge_fr`, `hinge_rl`, `hinge_rr`, `wheel_fl`, `wheel_fr`, `wheel_rl`, `wheel_rr`, `seat_driver`, `seat_front`, `seat_rl`, `seat_rm`, `seat_rr`, `plate_front`, `plate_rear` (305 x 152 mm recesses), `fuel_door`, `charge_door`. Each part has its own material and a `<part>_col` box or convex proxy. At runtime parts merge into one instanced geometry per model and level with the existing `_surface` slots, a `_part` index (0 to 31) for trim, era and damage masks, and a `_dirt` mask over the lowest 0.45 m for `vehicle-paint-dirt-and-salt`.
- QA hooks on `walk.crossovers` (localhost with `?qa`): `ready`, `force(key, spec)`, `forceNext(spec)` for the next `traffic.spawn`, `place(spec, x, z, yaw)` returning a parked `Car`, `drive(car)` (teleports the player to the driver door and calls `walk.city.drive.enter`), `date(iso | null)`, `retry()`, and `stats()` (counts by model, era, trim, powertrain, swatch and wheel). A spec is a partial variant such as `{model: 'tarn', era: 'late', trim: 'upper', power: 'hybrid', condition: 1}`; missing fields come from the seed.

Uses, from dependencies with no accepted spec, so their want lines are the contract:

- `fictional-vehicle-makes`: assumed make records with name, badge, wordmark, wheel styles and naming scheme. This item asks each make to carry a market role and assigns `jp-volume-1` (Tarn), `jp-volume-2` (Cove), `jp-volume-3` (Drift), `detroit-1` (Portage), `korean-1` (Ondo), `jp-premium-1` (Ashby). Fallback now: the placeholder makes above with embossed geometric badges and Barlow Condensed wordmarks (already in the repository) in the atlas. When that item ships, rows point to its makes by role and the badge cells are replaced; model names stay unless its scheme rejects them.
- `vehicle-catalogue`: assumed to be one table read by model id. Fallback now: `rows.ts` is the source and the catalogue imports `catalogueRows()`. The segment's fleet share is 0.11 of Waterloo light vehicles (chosen: the seven stand-ins were about 14% of 2024 Canadian sales, and 2019 to 2026 cars are a little under that share of the fleet).
- `art-reference-set`: assumed approved sedan and render rig. Fallback now: the legacy `sedan.glb`, and in the game the legacy sedan parked at `404.85/118.49/0`; rerun checks 4 and 5 once the approved sedan exists.

Replaced code. Body 1 keeps its meaning ("compact crossover"), and every body-indexed table reads `crossoverDims` or `crossoverHandling` when `body === 1` and a variant exists:

- `src/road-contact.ts` `widths`, `lengths`, `roofs`, `handling()`; `src/traffic.ts` `bodyRadius`, `bodyHalf`, the kerb-height table near line 508 and `spawn()` colours (crossovers use the swatches); `src/stalls.ts` `park()` sizes; `src/driving.ts` collision mass table and coast (`regen`).
- `src/motors.ts` `motorModels()`, `distant(1)`, `rolling()` radius and axle: crossovers draw through `Crossovers`; bins 1 and 5 stay as the load-failure fallback.
- `src/cabins.ts` `opening()` belt and door cut, door cache keyed by body and model; `src/driver-contact.ts` belt and handle per model; `src/connections.ts` `names[c.body]` becomes `crossoverName`.
- `tools/vehicles.py` kind 1 and `public/assets/utility.glb` stay unchanged as the fallback until `vehicle-framework` retires legacy bodies.
- `tests/driver-opening-play.mjs` body 1 pass forces `{model, trim: 'upper'}` for each model, because upper trims have the chrome handle the test finds.
- Not touched: the car-share fleet (`src/fleet-world.ts`, `visitor-utility.glb`, `tests/fleet-play.mjs --utility`) and `src/yard-life.ts` (body 2).

## Coverage

Today every legacy body 1 car becomes a crossover: 1,675 of the 6,659 parked cars on the current map (counted 19 December 2026) and 3 in 9 traffic spawns on every lane. Expected counts among the 1,675: Tarn 503, Cove 352, Drift 218, Portage 285, Ondo 167, Ashby 151.

Once `parked-vehicles` and `traffic-population-mix` exist, they place crossovers at the catalogue share (0.11) across Waterloo and Kitchener through `crossoverVariant`, replacing the legacy body choice. Map growth needs no change here.

Expected fleet frequencies: early 0.52, late 0.48; trims 0.25, 0.40, 0.25, 0.10; hybrids about 0.26 and plug-ins about 0.07; black steel winter wheels on about 0.41 of crossovers between 4 December and 25 March and on none between 10 May and 24 October.

## Art direction

Shared stance: greenhouse about 0.40 of body height, hood sloping 8 to 12 degrees, near-vertical tailgate, black cladding 0.08 to 0.12 deep. Each model follows its stand-in's proportions, never its lamp graphics or logos:

- Tarn: square shoulders, flat hood, trapezoidal arches, thick C-pillar, upright grille block; late era has slimmer lamps and a full-width tail bar.
- Cove: longest and smoothest, horizontal shoulder, tall tail lamps wrapping the corner; late era has a squarer nose.
- Drift: thin upper running-light strip over main lamps in the bumper, floating roof with a black D-pillar.
- Portage: rounded nose, wide stance, lamps set into the gate; late era has a taller, flatter hood.
- Ondo: faceted flanks with crossing creases, lamps hidden in the grille texture until lit.
- Ashby: lowest roof, long-looking hood, one strong shoulder crease, five-sided grille.

Materials, from the material library where `art-reference-set` supplies it, otherwise the existing slots in `src/motors.ts`: clear-coat paint with instance colour (slot 1), grained black polypropylene (slot 0 plus atlas normal), laminated and tempered glass at 0.245 opacity (slot 2), chrome and machined aluminium (slot 3), clear, red and amber lenses over reflector detail (slot 4), rubber with moulded sidewall lettering. One shared 2048 x 2048 WebP atlas (albedo with alpha, normal, packed roughness and metalness), at most 3 MB, carries grilles, badges, wordmarks, lamp internals and sidewalls.

Text: badges and the "HYBRID" and "PLUG-IN" scripts are raised geometry 1 to 2 mm proud with atlas normals, never flat stickers. Sidewalls carry a fictional tyre brand and the size. No real maker's name, logo or model name appears. Body wear belongs to `vehicle-paint-dirt-and-salt`; tread depth varies 0.5 to 1.0 mm in the normal map.

Budgets: triangles per level as in Behaviour and numbers; each model GLB at most 1.6 MB, the wheel GLB at most 0.8 MB. Draw calls: body and glass bins per model at L0 and L1, one body bin per model at L2, one instanced mesh per wheel design in view, so 44 at worst. At the Lot A wide view: at most 30 more draw calls and 600,000 more triangles than the legacy baseline, and at most 2.0 ms more median frame time.

Render beside the `art-reference-set` sedan, or until it exists the legacy sedan, in the same light.

Build: `tools/things/compact-crossovers-2019-2026/crossover.py` lofts each body from section-ring profiles in `models.json` (as `tools/vehicles.py` does), adds era and trim modules and writes all three levels with the named parts; `wheels.py` builds every wheel from parameter rows. Output goes to `public/assets/things/compact-crossovers-2019-2026/`.

## Milestones

```json
[
  {"title": "Rows, variant draw and handling for legacy body 1", "goal": "rows.ts holds models, swatches, shares and handling; every body 1 car and traffic driver gets a seeded variant that handling(), names and colours use; the QA hooks exist."},
  {"title": "Blender generator and the Tarn model", "goal": "crossover.py builds Tarn in both eras at three levels with every named part and proxy, exports tarn.glb and renders it beside the reference sedan."},
  {"title": "Runtime renderer with Tarn standing in for all six", "goal": "Crossovers draws per-model instanced bins with glass, colour, dithered levels and the legacy fallback; every crossover draws as Tarn with its own variant."},
  {"title": "Wheel pool and seasonal tyres", "goal": "wheels.py builds Tarn's two alloys, the steel winter wheel and the covered wheel; wheels are instanced, roll, steer and change on the seeded dates."},
  {"title": "Cove model and its two alloys", "goal": "The generator builds Cove in both eras at three levels with its two wheels, and Cove variants draw as Cove."},
  {"title": "Drift model and its two alloys", "goal": "The generator builds Drift in both eras at three levels with its two wheels, and Drift variants draw as Drift."},
  {"title": "Portage model and its two alloys", "goal": "The generator builds Portage in both eras at three levels with its two wheels, and Portage variants draw as Portage."},
  {"title": "Ondo model and its two alloys", "goal": "The generator builds Ondo in both eras at three levels with its two wheels, and Ondo variants draw as Ondo."},
  {"title": "Ashby model and its two alloys", "goal": "The generator builds Ashby in both eras at three levels with its two wheels, and Ashby variants draw as Ashby."},
  {"title": "Trim, era and powertrain masks across all six", "goal": "Rails, crossbars, brightwork, black roofs, fog lamps, sunroofs, badges and the charge door follow each variant on every model."},
  {"title": "Doors, handles and footprints per model", "goal": "Door opening, handle reach, collision footprints and roof heights use each model's dimensions, and the driver opening test passes for all six."},
  {"title": "Coverage, shares and performance across the map", "goal": "Every crossover on the map is one of the six at shares inside tolerance, the legacy body appears only on load failure, and the budget holds."}
]
```

## Acceptance checks

Common setup: `npm start`, open `http://localhost:4173/?qa` in Chrome at 1280 x 800, wait for `document.body.classList.contains('ready')` and, from milestone 3, `await walk.crossovers.ready`. Call `walk.freeze()`, `walk.waterloo.set({minute, sky})` and `walk.crossovers.date(iso)`, default minute 600, Clear, 2026-10-14. Clear traffic with `walk.traffic.cars.length = 0; walk.traffic.demand = 0` unless a check uses traffic. Advance with `walk.step(1/60)`. Keys: `window.dispatchEvent(new KeyboardEvent('keydown' or 'keyup', {code}))`. Poses (verified in the current game):

- P1, Lot A follow camera: `await walk.go(416.6, 120.15, 1.209, 0.12)`, 10 steps. Looks at K1, the parked body 1 car with key `410.79/117.95/1` at (410.79, 117.95).
- P2, Lot A recording camera: player as P1; `walk.chase.camera` at (404.8, 0.61, 112.0) looking at (410.79, -0.60, 117.95), then `walk.render()`. K1 is centred with the legacy sedan `404.85/118.49/0` beside it.
- P3, Lot A wide: player as P1; camera at (380, 25, 150) looking at (415, 0, 120).
- P4, Columbia Street West: `const car = walk.crossovers.place(spec, -480.8, -466.4, 2.028); walk.crossovers.drive(car)`. 300 m of straight road toward (-750, -334) with 0.05 m of rise. Camera each step 8 m behind and 2.5 m above the car, looking at its roof.
- P5, University Avenue West: s on `walk.traffic.lanes[9]` nearest (849.425, -430.505) as in `tests/driver-opening-play.mjs`; `walk.crossovers.forceNext(spec)`; `const d = walk.traffic.spawn(lane, s)`; player at (d.x + 8, d.z + 3); camera at (d.x - 9 sin(d.a) + 3, d.y + 2.2, d.z - 9 cos(d.a) + 3) looking at (d.x, d.y + 0.8, d.z).
- P6, K1 driver door: `walk.p.teleport(410.22, walk.phys.height(410.22, 119.45), 119.45, 1.208)`, 10 steps.

1. Milestone 1, normal view. `walk.crossovers.force('410.79/117.95/1', {model: 'tarn', power: 'hybrid'})`, pose P1, then P6. K1's interaction choice reads "Hoshida Tarn Hybrid" and E opens the car-share sheet with that title.
2. Milestone 1, wide view. Pose P3, `walk.crossovers.stats()` over all parked cars reports 1,675 crossovers, each with a variant, and the swatch shares match Colours within 0.03.
3. Milestone 1, edge case. P4 with `{model: 'tarn', power: 'gas', condition: 1}`, hold W: `walk.city.drive.speed` first reaches 27.78 m/s at 9.5 plus or minus 0.2 s; hybrid 8.1, plug-in 5.8, same tolerance. From 27.78 m/s on gas, release W and hold Space: the car stops within 42.9 plus or minus 1.5 m. On a fresh page with no forces, read K1's `variant`, reload, read again: every field is identical.
4. Milestone 2, normal view. Render `tarn.glb` as late upper in the art reference rig, or in Blender until the rig exists, beside `public/assets/sedan.glb`, camera 7.7 m ahead and 3.4 m right of the car centre, 1.9 m up, aimed 0.7 m above the centre (the P2 view). The bounding box measures 4.600 x 1.855 x 1.730 within 0.005, the wheel empties sit 2.690 apart, and every node in Interfaces exists.
5. Milestone 2, wide view. Render all six Tarn exports (two eras, three levels) side by side 20 m away: L0 at most 46,000 triangles, L1 4,000, L2 400, and L1 and L2 side silhouettes within 0.03 of L0.
6. Milestone 2, edge case. Run the generator twice from a clean checkout: triangle counts per node match and bounding boxes agree within 0.001.
7. Milestone 3, normal view. Pose P1: K1 and every crossover in view draw as Tarn with differing swatches, trims and eras, and no legacy utility silhouette appears.
8. Milestone 3, wide view. Pose P3, then move the camera to (300, 25, 150) over 600 steps while recording. Between consecutive frames the pixel change inside each car's screen box stays under 6% of the box at the 25 m and 70 m boundaries.
9. Milestone 3, edge case. Block `tarn.glb` in the page's network routing before load: `crossovers:fallback` fires once with "tarn", crossovers draw as the legacy utility and one warning is logged. Unblock, enter a crossover with `drive`, hold W 2 s, call `walk.crossovers.retry()`: within 2 s of the response crossovers draw as Tarn and the driven car's speed and pose are continuous through the swap.
10. Milestone 4, normal view. Date 2026-01-15, pose P2, K1 forced to `{model: 'tarn', winterFit: true, winterWheel: 'steel'}`: four black steel wheels with eight oval vents, 0.030 to 0.045 below each arch.
11. Milestone 4, wide view. Snow, date 2026-01-15, pose P3: steel wheels on 0.36 to 0.46 of crossovers in `stats()`. Date 2026-07-15: no steel wheels, and covered wheels on 0.012 to 0.028 (expected 0.25 x 0.35 x 0.43 x 0.52 = 0.020).
12. Milestone 4, edge case. P4 with `{model: 'tarn', power: 'hybrid', trim: 'mid', condition: 1}`; each step set `walk.city.drive.speed = 10` and hold D for 2.0 s. Heading changes 2.58 plus or minus 0.05 rad, front wheels steer 0.41 plus or minus 0.02 rad, rear wheels stay straight, and wheels turn 55 plus or minus 2 rad (20 m over 0.364 m).
13. Milestone 5, normal view. Pose P2 with K1 forced to Cove early upper, then late sport: Cove's language from Art direction, 4.700 x 1.865 within 0.005, its own alloys.
14. Milestone 5, wide view. Minute 1320, pose P3, every parked crossover forced to `{model: 'cove'}`: every Cove's head and tail lamps light and no Cove shows Tarn parts.
15. Milestone 5, edge case. P5 with `{model: 'cove', power: 'hybrid'}`, demand 1: the Cove drives off and its wheels roll; pulling its driver out with the existing E flow leaves a parked car with the same variant.
16. Milestone 6, normal view. As check 13 with Drift: split lamps, 4.650 x 1.840 within 0.005.
17. Milestone 6, wide view. As check 14 with Drift.
18. Milestone 6, edge case. Rain, pose P2 with K1 as Drift: glass and paint show the existing wet shading and the D-pillar reads black from P1.
19. Milestone 7, normal view. As check 13 with Portage: 4.630 x 1.890 within 0.005, raised rails 0.040 above the roof.
20. Milestone 7, wide view. As check 14 with Portage.
21. Milestone 7, edge case. P4 with `{model: 'portage', power: 'turbo', trim: 'sport', condition: 1}`: 100 km/h at 7.0 plus or minus 0.2 s; `trim: 'base'`: 9.0 plus or minus 0.2 s.
22. Milestone 8, normal view. As check 13 with Ondo: 4.630 x 1.865 within 0.005, wheelbase 2.755.
23. Milestone 8, wide view. As check 14 with Ondo.
24. Milestone 8, edge case. Force K1 to `{model: 'ondo', era: 'early', power: 'phev'}`: it draws as gas, and `stats()` shows no early Ondo hybrid or plug-in anywhere.
25. Milestone 9, normal view. As check 13 with Ashby: 4.575 x 1.845 within 0.005, the lowest roof of the six.
26. Milestone 9, wide view. As check 14 with Ashby.
27. Milestone 9, edge case. P4 with `{model: 'ashby', power: 'turbo', condition: 1}`: 100 km/h at 6.4 plus or minus 0.2 s, and speed never exceeds 55.6 m/s over 300 m.
28. Milestone 10, normal view. Pose P2, K1 forced to each trim of each model (24 renders): base has no rails, the others have rails, upper shows chrome and a sunroof, sport gloss black trim and wheels, plug-ins the right-rear charge door and "PLUG-IN", hybrids "HYBRID".
29. Milestone 10, wide view. Pose P3: trim shares in `stats()` are 0.25, 0.40, 0.25 and 0.10 within 0.03, and rails are visible on railed cars 40 m away.
30. Milestone 10, edge case. Force `{model: 'drift', power: 'hybrid'}`: it draws as gas, and no Drift anywhere shows a hybrid badge.
31. Milestone 11, normal view. For each model, K1 forced to its upper trim, pose P6, press E, choose "Get keys": the driver door opens along that model's shut lines without exposing the body's cut edge, and the avatar's hand reaches the handle within 0.03 m.
32. Milestone 11, wide view. `tests/driver-opening-play.mjs`, updated as in Interfaces, passes on a fresh `?qa` page for bodies 0, 2, 3 and all six models.
33. Milestone 11, edge case. P5 with each model: the player placed 0.2 m from its side and walking into it for 2 s stops outside the body, never more than 0.02 m in. With demand 1, a traffic car arriving behind it on lane 9 stops with `overlap()` depth below 0 at every step.
34. Milestone 12, normal view. Pose P1 with no forces: all six models appear among Lot A's parked crossovers.
35. Milestone 12, wide view. Pose P3: `stats()` over all parked cars gives Tarn 503, Cove 352, Drift 218, Portage 285, Ondo 167, Ashby 151, each within 3 percentage points of 1,675, and era, trim and powertrain shares within 0.03 of Coverage.
36. Milestone 12, performance. At P3, record median frame time, draw calls and triangles over 120 `walk.render()` frames with the legacy bodies (the commit before milestone 1), then with crossovers: at most 30 more calls, 600,000 more triangles and 2.0 ms more median frame time, and no frame over 33 ms.
37. Milestone 12, edge case. Minute 510, demand 1, player at P5's player spot: step until `walk.traffic.id` has advanced 150, at most 600 s. Crossovers are 0.333 plus or minus 0.08 of those spawns, each has a variant, and the console shows no error.

## Out of scope

- 2008 to 2018 generations with racks, carriers and wear: `compact-crossovers-2008-2018`.
- Other SUV segments: `subcompact-crossovers`, `midsize-three-row-suvs`, `luxury-suvs`, `battery-electric-cars`.
- Final makes and badges: `fictional-vehicle-makes`.
- Breakable parts and deformation: `vehicle-framework`, `vehicle-damage-and-deformation`; this item only names and separates parts.
- Working lamps: `vehicle-lights`. Sound: `vehicle-audio`. Detailed cabins: `vehicle-interiors`. Plates: `ontario-licence-plates`. Dirt and salt: `vehicle-paint-dirt-and-salt`.
- The tyre and suspension model: `vehicle-handling-physics`; snow and ice grip: `winter-driving-traction`.
- Theft methods and keys: `vehicle-theft-and-security`, `vehicle-keys-and-access`.
- Where crossovers park and drive: `parked-vehicles`, `traffic-population-mix`.
- Buying, fuel and charging: `buying-and-selling-vehicles`, `fuel-and-refuelling`, `ev-charging`.
