# Rooftop units, loading docks and back-of-building services

## Summary

This item gives every shop, plaza, big box, office and industrial building in Waterloo and Kitchener its rooftop units, kitchen fans, meters, transformers, grease bins, loading docks, back-door steps and buzzers, and staff smoking spots. A deterministic planner uses surveyed evidence first and the building's size, trade and ground second. The equipment works: fans follow kitchen hours, compressors follow the weather, buzzers call staff, and struck equipment moves or breaks. The space behind the shops becomes an escape route with known widths, exits and cover. The pilot is the back row of University Shops Plaza, followed by T&T Supermarket, the west dock and the Prica building. The last milestone covers both cities.

## References

All pages were read on 24 December 2026. Dates below are the documents' own dates. Sizes given in inches or pounds were converted here.

**Equipment**

- [Carrier 48/50FC 04–07 product data](https://www.shareddocs.com/hvac/docs/1005/Public/00/48-50FC-4-7-05PD.pdf), Rev. B, June 2023. Take the 356 mm curb, the 1.22 m service clearance and the 79 dBA sound power.
- [Carrier 48FC technical specifications](https://www.carrier.com/us/en/commercial/packaged-outdoor/48fc/technical-specifications/), undated product page. Take the plan sizes, heights and weights for S, M and L.
- [Carrier 48FC larger-size data sheet](https://expertosenaire.com/wp-content/uploads/2026/02/48FC-Paquete-Comercial-Carrier-WeatherMaker.pdf), uploaded February 2026. Take 87 dBA sound power for size 16.
- [Greenheck CUE, CUBE and USGF catalogue](https://amcaconnectstorage.blob.core.windows.net/prod-public/CRP/1802/Catalog/Series%20C%20%2000.F&V.1003%20R8%203-2021.pdf), March 2021. Take the hinged curb cap, grease trap, 733 mm diameter, 756 mm height, 59 kg weight, and discharge at least 1.016 m above the roof. The 3.048 m separation from air intakes comes from NFPA 96 through a search summary, not from the standard itself.
- [Pad-mounted transformer dimensions](https://padmountsupply.com/specs/pad-mounted-transformer-dimensions), updated 20 December 2026. Take 1.727 × 1.499 × 1.422 m and 2,277 kg for 500 kVA.
- [Enova Power primary service guidelines](https://enovapower.com/wp-content/uploads/2026/11/Enova-Power-Corp.-Technical-Guidelines-for-Primary-Services.pdf), Rev. 3, uploaded November 2026. This is the local electricity utility. Take 3 m clear on the access side, 1 m on the other sides, at least 3 m from buildings, and bollards beside vehicle routes.
- [Enbridge meter clearances](https://www.enbridgegas.com/-/media/Extranet-Pages/ontario/connect-to-gas/Builders-and-HVACs/hvac-technical-documents/natural-gas-meter-regulator-equipment-exterior-clearances.pdf), form IS_B_019.2602. Take 0.9 m from doors, 3 m from mechanical intakes, and 1 m from driveways and arcing equipment. It is written for housing, so it guides placement here and does not prove code compliance.
- [ROOTS 3M175 meter sheet](https://www.minerspisani.com/wp-content/uploads/b3_3m175.pdf). Read through a search summary only. Take the 171 mm flange spacing for a commercial rotary gas meter.
- [DAR PRO outdoor grease bin](https://www.darlingii.com/darpro/equipment/outdoor-bin), undated product page. It shows a tapered steel bin with a locking lid and sliding grate. Take 1.136 m³, a 1.524 × 1.092 m top and a 0.914 m height.

**Docks and site rules**

- [Blue Giant Dock Design Guide](https://www.bluegiant.com/getmedia/367f0058-ec36-41ba-b0c2-93afb9367d51/Blue-Giant-Dock-Design-Guide-2026.pdf), 2026. Take dock heights of 1.22–1.32 m, door centres of 3.66–4.27 m, bumpers projecting at least 0.10 m and a 41–46 m apron for a 19.8 m truck.
- [Laminated bumper B4510-24](https://loadingdocksupply.com/inc/sdetail/661), undated product page. Take 0.254 × 0.610 × 0.114 m and 19.7 kg.
- [Kitchener Urban Design Manual, section 7](https://www.kitchener.ca/media/0fznovc4/dsd_plan_ud_70_screening_of_rooftop_mechanical_equipement.pdf), 2010. It shows rooftop equipment grouped near the roof centre and hidden from the street. Take the 1.7 m eye height for sight lines.
- [Kitchener Zoning By-law 2019-051, section 5](https://council.cleanairpartnership.org/wp-content/uploads/2022/02/Kitchener-ZBL-Section-5-Parking-Regulations.pdf), copy uploaded February 2022. Take loading spaces at least 6 m from a street line and 7.5 m from homes.
- [Toronto fact sheet on the Smoke-Free Ontario Act 2017](https://www.toronto.ca/community-people/health-wellness-care/health-inspections-monitoring/smoking-legislation-enforcement/smoke-free-ontario-act-2017/smoke-free-ontario-act-2017-fact-sheets/restaurants-bars-including-patios/), modified 19 February 2020. Take the ban on smoking within 9 m of a restaurant patio. The provincial page could not be opened, so no rule for ordinary back doors is claimed.

**GTA V**

- [Wanted level in GTA V](https://gta.fandom.com/wiki/Wanted_Level_in_GTA_V) and [how to lose the police in GTA V](https://www.sportskeeda.com/gta/how-lose-cops-gta-5). Both were read through search summaries. Take the lesson that escape needs broken sight, which alleys and tall objects provide. No footage was watched or timed for this spec.

**Local evidence**

- The 2025 and 2026 aerial photographs, as recorded in `tools/shops.mjs`, show thirteen evenly spaced rooftop units on the University Shops back row. Take one unit per 6.114 m bay.
- `src/west-dock.ts` records the photographed two-door dock on the west side of campus. Take it as the comparison for wear, bumper contact and yellow guides.

## Player experience

The player cuts behind University Shops Plaza with police on the street side. Steel doors sit at the top of short concrete steps because the ground falls away. Each has a printed shop name, a buzzer and a wall light. Three greasy bins stand against the wall, and a green transformer stands on its own pad between the wall and the footpath. Fans hum above, and one cook sits on a milk crate with a cigarette. The player hides behind the transformer, breaks the line of sight, and leaves by either end or by the service road.

From the walking camera, the rooftop units are normally hidden by the wall and parapet. The player hears them first and sees them from upper floors, hills or flight. This is correct and must not be changed to show off the models.

**Good version.** Units match the number of shops, and fans stand over kitchens only. Grease streaks run down from the fan and stain the bin. Every service door has a landing. A buzzer produces a tone, footsteps and an answer, or nothing when the shop is empty. Docks sit only where a truck could reach them.

**Bad version.** Identical grey boxes sit at random on every roof. Doors float 1.3 m above the ground. A dock faces a road 8 m away. Meters are painted on. A buzzer opens a locked shop. A bin blocks the only way through, or the player slides through a transformer.

The alley must read well from a few metres, while running, and at night with only the door lights on.

## Behaviour and numbers

Coordinates are metres, with x east, z south and y up. Local wall frames use u along the wall and v outward or inward as stated. “Chosen” marks a design value, and the reason follows it.

### 1. Which source wins

The planner uses four sources in this order:

1. A bespoke surveyed builder already in `src/`.
2. An observed placement row from imagery or site photographs.
3. An interpreted row, where evidence shows the object but not its exact position.
4. A generated row from the rules below.

A higher source replaces a lower one in the same slot. It never adds a second object. The seed for generated detail is a hash of footprint ID, rule version 1 and slot name. Load order, player position and the clock do not enter the hash.

### 2. Rooftop units

| Size | Length × width × height, m | Mass, kg | Sound power, dBA | Basis |
|---|---:|---:|---:|---|
| S | 1.880 × 1.184 × 0.848 | 252 | 79 | Carrier 3–5 ton family |
| M | 2.235 × 1.499 × 1.245 | 472 | 82 | Size sourced; sound chosen between S and L |
| L | 3.988 × 2.184 × 1.448 | 1,066 | 87 | Carrier 15–27.5 ton family |

Every unit stands on a 0.356 m curb. The top is 1.204 m above the roof for S, 1.601 m for M and 1.804 m for L.

The unit count uses footprint area A for one lease, or for the whole building when no leases are known. This is `area` in the classification row, in square metres. It is not gross floor area:

- A up to 600 m²: `max(1, round(A / 96.8))` size S. The divisor is the measured pilot bay, 6.114 × 15.838 m.
- A from 600 to 2,000 m²: `max(1, round(A / 193.6))` size M. The divisor is chosen as two pilot bays because M serves about twice the load.
- A above 2,000 m²: `max(1, round(A / 484))` size L. The divisor is chosen as five pilot bays to match the larger capacity.
- Industrial buildings multiply the divisor by 3. This is chosen because storage space has less conditioned floor than a shop.

So 10 m² gives 1 S, 600 m² gives 6 S and just above it 3 M, and 2,000 m² gives 10 M and just above it 4 L. A 12,640 m² industrial building gets `round(12,640 / 1,452) = 9` L. Storeys are not multiplied in, because this rule gives the visible roof population and not an engineered load.

Units stand at least 3.0 m from the roof edge when the roof is wide enough. This is chosen to keep them low in street views. On a narrower roof they move to its centre line. The service side keeps 1.22 m clear. If the plan does not fit, the planner drops the lowest-priority generated unit and reports `roof-full`. It never overlaps a hatch, skylight, drain or roof reservation. Roofs taller than 20 m belong to `rooftop-equipment-and-solar`. Pitched roofs get one S-size condenser beside the back wall.

### 3. Kitchen fans

Each cooking lease gets one upblast fan. The fan is 0.733 m across and 0.756 m tall on a 0.457 m vented curb. Its discharge lip is 1.213 m above the roof, which exceeds the sourced 1.016 m minimum. It has a hinge, a cable, a grease box and a dark stain up to 0.8 m downslope. The stain length is chosen to be visible without covering the bay.

The fan is at least 3.048 m from every fresh-air intake. At the pilot, the distance from the fan centre to the unit face is `4.545 − 0.592 = 3.953 m`. A non-cooking lease gets no fan. Interior hoods belong to `commercial-kitchen-equipment`. The planner matches its duct point when one exists. The exhaust already drawn by `exhaust()` in `src/foodrow.ts` is a bespoke part and counts as that lease's fan.

### 4. Meters and transformers

Each lease gets one gas meter and one electricity meter unless evidence shows a shared one. A gas set is 0.45 m wide with a rotary meter, regulator, shut-off valve and painted pipe. An electricity socket is 0.30 m wide with a glass meter, conduit and printed unit number. These widths are chosen from ordinary bank spacing so the numbers can be read.

Gas equipment stays 0.9 m from doors, 3 m from mechanical intakes, and 1 m from driveways and electrical equipment. A bank with less than 1.5 m to moving vehicles gets bollards from `bollards`. The 1.5 m value is chosen as the 1 m rule plus a 0.5 m error margin.

A building with a footprint over 1,000 m², or a plaza of at least six leases, gets one 500 kVA transformer when no observed one exists. These limits are chosen to exclude houses and single small shops. The cabinet is 1.727 × 1.499 × 1.422 m on a 2.1 × 1.9 m pad. The pad top is 0.10 m above the highest ground beneath it. A site is refused when the ground differs by more than 0.30 m, because a taller exposed pad would look unsupported. The site must also be 3 m from buildings, with 3 m clear of fixed objects on the access side and 1 m elsewhere. It may not stand in a road, service lane, marked parking stall or footpath. Without a legal site, the planner emits no transformer and records `transformer-unplaced`.

### 5. Grease bins

One bin serves up to three cooking leases, so the count is `ceil(cooking leases / 3)`. Zero kitchens gives zero bins, and eight give three. The share of three is chosen because restaurants in one plaza use common collection points.

The bin holds 1.136 m³ and weighs 141 kg empty. At a chosen grease density of 920 kg/m³, a full bin weighs `141 + 1.136 × 920 = 1,186 kg`. It fills linearly over 14 days and is then pumped. The interval is chosen so players see visits. The ground beneath may vary by at most 0.30 m. The lid is locked, so the player cannot hide inside.

### 6. Loading docks

A dock is considered for retail or industrial buildings with a footprint of at least 1,000 m². The threshold is chosen to exclude ordinary plaza units. Door count is `min(ceil(A / 2,300), wall fit, 6)`. The divisor and cap are chosen to keep a large supermarket at two doors and limit long walls. Wall fit is `floor((clear wall length − 2.0) / 3.66)`. A result below 1 gives no dock.

| Part | Value | Basis |
|---|---|---|
| Dock height | 1.22 m, allowed 1.17–1.32 m | Blue Giant upper range; lower limit chosen for measured sites |
| Door | 2.438 × 2.743 m | 8 × 9 ft; made by `exterior-door-family` |
| Door centres | 3.66 m | Blue Giant minimum |
| Bumpers | Two, 0.254 wide × 0.610 high × 0.114 m deep | B4510-24 |
| Leveller | 1.829 × 2.438 m, 0.406 m lip, ±0.305 m travel | Common 6 × 8 ft size; travel chosen for the truck range below |
| Semi-trailer apron | At least 41 m | Blue Giant |
| Straight-truck apron | At least 18 m | Chosen as twice a 9 m truck |

The leveller serves truck floors from `1.22 − 0.305 = 0.915 m` to `1.22 + 0.305 = 1.525 m`. A truck outside that range cannot use it.

Apron length runs straight out from the door to the first public road edge, building or fixed obstacle. Public roads never count. A yard of 18 to 41 m accepts straight trucks and refuses semi-trailers, and each dock records this. The loading space is at least 6 m from a street line and 7.5 m from homes. A building that fails these tests gets one grade-level receiving door with a sign and light. It gets bollards only where they stand outside every lane and clear route. A dock also needs a floor 1.17–1.32 m above the apron. The planner may request a pit from `service-lanes-and-loading`. Until that pit exists, it plans grade-level doors. It never cuts terrain or raises the building.

### 7. Back doors, steps and buzzers

`exterior-door-family` supplies the 1.00 × 2.144 m steel door, handle, crash bar and movement. This item chooses the opening and adds:

- a buzzer 0.09 × 0.14 m, centred 1.10 m above the landing on the handle side;
- a printed plate with the lease name and “Deliveries”;
- a 2,500 lm, 4000 K wall light 2.45 m above the landing;
- a 1.30 × 0.60 m canopy when there is no roof overhang;
- a landing and steps when the floor is over 0.02 m above ground.

These fitting sizes are chosen to suit the door and remain readable at the walking camera. The drop is the floor height minus the ground height at the foot of the last step, because the ground slopes. The riser count is the smallest n whose own foot gives a drop of at most `0.18 × n`. The tread is 0.28 m and the landing is 1.6 m wide and 1.5 m deep. The rail starts at three risers. A landing whose outer edge is over 0.60 m above the lowest ground beneath it also gets a guard. These are chosen for comfortable game movement and are not a building-code claim. A drop of 0.02 m or less gets a sloped threshold. A grade-level receiving door gets a ramp instead of steps for a drop up to 0.10 m, at a chosen slope of 1 in 10, so carts can use it.

Pressing E at the buzzer calls `ring`. The player's hand reaches the button through `reach-and-press`. The tone lasts 0.8 s inside and is faintly audible outside. Staff who are present answer after a seeded 6–14 s. If nobody answers, the call ends at 20 s. Another press within 3 s joins the current ring. Five separate rings within 60 s make staff annoyed. These timings are chosen to allow a walk from the kitchen.

An answer is not permission. Staff ask `property-access-and-keys` through `decide(request)`, which may allow a delivery, refuse a stranger or refuse a wanted player. An allowed request is a one-use release that expires at 5.000 s or when the actor goes beyond 2 m. The buzzer never unlocks a door itself. The working call button in `src/optometry-entry.ts` keeps its own 0.496 s tone and 6 s release, and gets no second buzzer.

Current shop interiors (`shopShell` in `src/shoproom.ts`, and `src/shops-back.ts`) have no rear opening. Until their owner adds one, a back door is a locked exterior face, and an allowed request reports `no-interior` without moving the leaf. After that, a player inside can always push the crash bar.

### 8. Smoking spots

One spot serves up to six leases with staff. The number is chosen to avoid the same scene at every door. The spot has a butt can and one or two seats, chosen by seed from milk crates and an old kitchen chair. It is 2–4 m from its door, outside the clear route, at least 3 m from gas equipment, and at least 9 m from a patio.

Each worker who smokes takes two 6-minute breaks in an 8-hour shift. A break shortens to 3 minutes below −15 °C or in heavy rain. At most two people share a spot. These values are chosen for regular encounters. `smoking-and-vaping` performs the act. `commercial-unit-tenancy` says who is working. A worker outside is a real witness through `perception`: 55° to each side, 45° up or down, 40 m, with its light and line-of-sight rules. Workers outside its covered populations are added with `track`. It has no action kind for running or trespass, so workers do not report those until its owner adds them.

### 9. Running equipment and sound

T is the outdoor temperature in °C, read as `celsius` from `current()` in `environment-state`. The fraction of each 10-minute cycle during which the compressor runs is:

- cooling, T ≥ 18: `clamp((T − 18) / 14, 0.2, 1)`;
- heating, T ≤ 12: `clamp((12 − T) / 32, 0.1, 1)`;
- otherwise 0.

This gives 0.2 at 18 °C, 0.5 at 25 °C, 1 at 32 °C, 0.1 at 12 °C and 1 at −20 °C or colder. The fraction halves when the lease is closed. Cycle phase is seeded per unit so a plaza does not switch together. The formulas are chosen to cover the local yearly range. Heating shows a faint vapour plume below 5 °C.

Kitchen fans run from 30 minutes before opening until 30 minutes after closing. The margin is chosen to cover preparation and cleaning. Lights turn on with the shared dusk state from `night-light-rendering`.

Sound level at r metres over a roof is `power − 8 − 20 × log10(r)`. An S unit gives 59 dBA at 4 m, 51 at 10 m and 39 at 40 m. An L unit gives 59 dBA at 10 m and 39 at 100 m. r clamps to 1 m. Each is near 39 dBA at 40 m for S and fans, 57 m for M and 100 m for L. A kitchen fan uses the chosen S power of 79 dBA. These are design levels; `audio-system` has no dBA scale. It multiplies gain by `r / max(r, d)`, fades from 0.75 R and reaches zero at R. Each source uses r = 1 m, with R 54 m for S and fans, 76 m for M and 134 m for L, chosen so the fade begins just past the distances above. Relative gain is 1 for S and fans, 1.413 for M and 2.512 for L, matching 0, 3 and 8 dB. The loudness at 1 m is not measured and must be set by ear against existing street sounds.

At most six equipment sounds play at once. This item picks them and merges the rest into one roof bed, because `audio-system` does not apply this cap and a long plaza could use up the voice limit.

### 10. Escape routes

Each back lane publishes one or more routes with exits, a centre line, clear width, cover and climb points. Permanent parts leave at least 1.20 m clear, or 0.90 m at a pinch no longer than 2 m. These widths are chosen for a running body, and a sideways pass at the pinch. A generated item that breaks the rule is moved or removed. An observed item stays and the route records its true width.

Cover at least 0.90 m tall is low cover for a crouched body. Cover at least 1.80 m tall hides a standing body. The transformer, 1.422 m above its pad, and the grease bin, at 0.914 m, are low cover. Until `crouch-and-sneak` exists the player cannot crouch, and low cover works only where the ground or viewing angle hides a standing body, as in check 17. Only registered barriers block sight, so each cover part registers its true base and top.

This item adds no ladder and no route to an enterable building's roof. `ladders-and-fire-escapes` owns ladders. The mantle in `player-controller` accepts tops from 0.13 to 1.84 m above the feet, and only on a barrier marked `ledge`. Tops in that range get the mark, except for fans, meters and buzzers. Higher tops, up to 2.30 m, wait for `ledge-grab-and-mantle`. Residents can take the published route through `navigation`. Police cannot yet: `src/response.ts` moves one officer on a fixed path for the station incident only. `wanted-level` must send officers through this route, so an alley is not a guaranteed escape.

### 11. Impacts

Both bodies receive the collision through `PhysicsService`. A fixed part returns the impulse to the car or person.

| Part | First visible damage | Failure |
|---|---|---|
| Gas meter | 2 kJ: bent pipe | 10 kJ: breaks and requests a leak |
| Transformer | 8 kJ: dented cabinet | 40 kJ: shifts and requests an outage |
| Rooftop unit | 1 kJ: dented panel | 20 kJ: stops and leaves the curb |
| Buzzer or light | 0.05 kJ: cracked | 0.15 kJ: stops working |
| Dock bumper | 15 kJ: torn face | 60 kJ: falls |

The energies are chosen so walking contact does nothing, parking bumps mark metal, and a deliberate crash matters. A 1,500 kg car carries 9.19 kJ at 3.5 m/s and 10.27 kJ at 3.7 m/s, so the gas meter survives the first and fails at the second. It carries 36.75 kJ at 7.0 m/s and 42.19 kJ at 7.5 m/s, which straddles the transformer limit. These examples assume a hit through the centre on a fixed part. The cars in `src/wheels.ts` weigh 1,150, 1,380, 1,480 and 1,980 kg.

The build uses `energy` from the solver's `impact` event. It is in joules, and an off-centre hit gives less because the car also spins. One touching episode gives one event; a resting pair gives none. A fixed barrier appears as owner `world` with an ID made from its coordinates, so this item maps that ID to its own part.

`damage-model` scores parts out of 100 condition points, and these hits would take only 8 to 18 from metal. This item therefore owns the thresholds above, listens to `PhysicsService.on('impact')` and saves its own damage. Its barriers carry no `placement` key, or `damage-model` would score the same hit again.

A grease bin is a loose body. With chosen friction of 0.4, set on the bin's own surface because the solver's default for hard surfaces is 0.6, it needs 553 N to slide when empty and 4,654 N when full. A person cannot move a full bin, but a car can.

Gas release, fire, explosions and outages are requests to their owners. A meter that breaks does not explode by itself. If no gas owner exists, the meter bends, stops and makes no gas.

### 12. Pilot layout: University Shops back row

The frame is `local(331.667, −309.362, 0.4967, u, v)`. The back wall is at v = −6.974 and faces (−0.48, −0.88). Bays are numbered 0–12, and unit centres are at `u = −36.436 + 6.114 × bay`, v = 0.945. Floor height is 8.384 m for bays 0–6 and 9.158 m for bays 7–12. Roof decks are at 12.665 and 13.439 m.

| Lease | Bays | Back door x, z | Drop, m | Risers | Fan |
|---|---|---|---:|---:|---|
| Mom's Pan-Fried Bun | 0–1 | 296.311, −298.131 | 0.271 | 2 | Yes |
| Hero Tea | 2 | 307.061, −303.957 | 0.592 | 4 | No |
| Baba | 3 | 312.436, −306.871 | 0.658 | 4 | Yes |
| University Convenience | 4 | 317.811, −309.784 | 0.364 | 3 | No |
| Fresh Burrito | 5 | 323.187, −312.698 | 0.268 | 2 | Yes |
| Slap Burgers | 6 | 328.562, −315.611 | 0.285 | 2 | Yes |
| Dine Stination | 7–8 | 333.937, −318.525 | 1.258 | 8 | Yes |
| Yunshang | 9–10 | 344.687, −324.352 | 1.211 | 7 | Yes |
| Hou Kee | 11 | 355.438, −330.179 | 0.306 | 2 | Yes |
| Fantastic Wok | 12 | 360.813, −333.092 | 0.121 | 1 | Yes |

The total is 35 risers. Stairs descend toward −u at bays 2, 5 and 7, and toward +u at bays 3, 4, 9 and 11, with the drop measured 0.75 m out from the wall. Bays 0, 6 and 12 have a full landing, then full-width steps straight out from the wall. Guards are needed at bays 2, 3, 4, 7 and 9, where the outer landing edge is 1.041, 1.043, 0.698, 1.575 and 1.425 m above the lowest ground beneath it.

The rooftop units are observed. Door, fan, bin, meter and transformer positions are interpreted, because the aerial photographs do not resolve them. An observed photograph replaces them.

- Fans stand at v = −3.6 above the lease's first bay.
- Bins stand against the wall at the grid lines between bays 0 and 1, 4 and 5, and 7 and 8. Ground variation there is 0.129, 0.242 and 0.129 m.
- The transformer is at u = 12, v = −10.8, which is (337.070, −324.575), over ground from 7.431 to 7.578 m. The pad top is at 7.678 m and the cabinet top at 9.100 m. The back of the cabinet is 3.076 m from the wall. Its access side faces the footpath, whose edge is 2.125 m from the cabinet front. From the cabinet centre, the nearest existing barrier is 3.13 m away and the nearest tree 3.26 m. The marked parking bank at v = −17.9 to −24.2 stays clear, so no bollards are needed.
- Gas meters run along the west end wall from (293.992, −295.993) to (296.136, −292.037). Electricity meters run from (297.423, −289.663) to (298.138, −288.345).
- Smoking spots serve the doors at bays 3 and 9.
- The escape route is the existing footpath “Path 2 East”, 2.25 m wide, along v = −14.8. Its 81.30 m course is given in check 16. No stored barrier blocks it. Its west end shares ground with a service lane. The landings end 5.2 m from the path.

The count is 13 units + 8 fans + 10 door sets + 3 bins + 10 gas meters + 10 electricity meters + 1 transformer + 2 smoking spots = 57 items.

### 13. Counts across the current map

These counts were computed on 24 December 2026 from the 2,392 committed classification rows, revision `a5212d28…`, joined to `campus.json`:

```text
commercial 200: retail 156, industrial 9, office 33, hotel 2
eligible flat 191, pitched 3, over 20 m 6
units on 191 roofs: S 259, M 80, L 179, total 518
footprint area >= 1,000 m2: retail 5, industrial 6
densest circle, radius 190 m: 74 eligible buildings
```

The industrial total includes one university building, East Campus Hall (43250646, 6,331 m²). The audit lists it as `campus-owned` unless its builder requests the kit.

The rows contain 2,391 Waterloo buildings and one Kitchener apartment, so Kitchener has no commercial building to cover yet. When its rows arrive, the same rules apply and the totals are regenerated.

## States and edge cases

**Equipment.** A unit is `idle`, `cooling`, `heating`, `stopped` or `broken`. A fan is `off`, `running`, `stopped` or `broken`. A power outage stops both and silences the buzzer. When power returns, units restart over a seeded 0–60 s, which is chosen to prevent one sudden chorus.

**Buzzer.** States are `ready`, `ringing`, `answered`, `refused`, `timed-out` and `dead`. A call is cancelled when the player goes more than 6 m away, a chosen distance that still allows waiting at the foot of the steps. An answer carries the ring serial. A late answer to a cancelled or replaced ring is ignored. If the staff member dies or leaves, the call continues to its timeout.

**Closed and vacant shops.** A closed shop with nobody inside rings out. A vacant unit keeps its meters and rooftop unit. Its fan is off, its door plate is blank with old tape marks, and it has no smoking spot. A change of tenant updates the plate, fan and bin count at the next unload, never in view.

**Weather.** Snow collects on units, bins, steps and transformers through the shared snow surface. A running fan keeps a clear ring 0.5 m wide, chosen to show warm air. Rain makes metal wet but does not wash away grease in one storm.

**Collisions.** Cars, people, bicycles and thrown objects collide with every solid part. Steps use their real stepped shape for vehicles and a walkable support for feet. Bullets test the thin cabinet sides separately. A buzzer is not a foothold. A person standing on a rooftop unit moves with it when it leaves the curb.

**Doors and glass.** No permanent part enters an opening's sweep. A loose bin pushed against a door blocks it, and the door reports `blocked` instead of passing through. Meter glass is a separate breakable part. Vision glass stays with the door family.

**Truck and dock.** A leveller moves only when a stationary truck is within 0.10 m of the bumpers and its floor is in range. If the truck pulls away, the lip falls to its stored position over 1.0 s. These values are chosen for a visible, safe action. Someone on the leveller is supported throughout. The empty edge is a real 1.22 m drop.

**Damage and saving.** Damage uses numbered patches. A patch with an old revision is refused without partial changes. The physics save keeps only thrown products, parked cars and links, so this feature's own versioned save stores damage, moved bin and unit poses, fill time, and any active outage reference. It does not store generated positions. After a rule change, saved damage follows a stable slot name and is dropped with a log entry if the slot no longer exists. Repairs belong to the world repair rules. Until those exist, this feature restores its own broken fixed parts after 48 game hours and out of view, a period chosen to leave a lasting result. Bin fill, smoke breaks and this restoration take part in `game-clock` through `participate`, so a skipped night advances them too.

**Building destruction.** If a roof or wall patch loses its load anchor, the attached equipment becomes loose in the same physics step. It is never left floating.

**Loading and failure.** A tile publishes collision and visuals together. If a model fails to load, the prior correct level stays. On first load the item is absent, with an error, rather than shown as a box. In `feature-modules`, a rejected `setup` ends every feature, and an `update` that throws releases this one and its dependants. So `setup` never waits for a model or placement file, and this feature catches each load failure and lists it in `audit`. Leaving a tile aborts pending work. A late result with an old load serial is disposed of. Restarting the module gives the same IDs and count.

**Missing evidence.** Unknown trade means no kitchen fan or grease bin. Unknown roof type means no rooftop unit. Each case is listed by `audit`.

**Crowded lane.** If a truck, bin or crowd reduces a route below 0.90 m, this item closes that edge with `change(owner, revision, [{id, closed: true}])`, using a higher revision each time. `navigation` has no class for runners and cannot patch a width, so the edge closes to every resident on foot. The player may still squeeze or climb if physics allows it.

## Interfaces

### Module

The service is `commercial-building-services`. Code is in `src/things/`, model builders in `tools/things/` and outputs in `public/assets/things/`, each in a folder of that name.

```ts
interface BuildingServices {
  plan(building: string): Promise<Readonly<ServicePlan>>;
  building(id: string): Readonly<ServicePlan> | null;
  item(id: string): Readonly<ServiceItem> | null;
  at(bounds: [number, number, number, number]): readonly ServiceItem[];
  ring(actor: string, buzzer: string, serial: number): RingResult;
  route(id: string): Readonly<ServiceRoute> | null;
  change(producer: string, serial: number, expected: number, patch: ServicePatch): ChangeResult;
  on(listener: (event: ServiceEvent) => void): () => void;
  audit(city?: 'Waterloo' | 'Kitchener'): Promise<ServiceAudit>;
}
```

IDs are `cbs:<footprint>:<slot>`, such as `cbs:39606041:fan-0`. Bounds are west, north, east and south in metres. `change` is atomic.

`building-classification` answers `get` and `inArea` only for loaded pages, so the build tool writes a manifest of all planned slots to the output folder. `plan` and `audit` read it and are asynchronous; an ID outside it rejects with `unknown-building`. `building`, `item`, `at` and `route` answer at once for loaded tiles and return null or an empty list elsewhere. An unknown patch, event or part kind is refused with an error.

Each listener runs in its own error guard after the commit, so one that throws cannot undo it. Listeners only queue work. Events are `ready`, `ring`, `answer`, `timeout`, `mode`, `damage`, `bin-pumped`, `break-start`, `break-end` and `removed`. Each carries item ID, revision and game time.

### Existing services used

| Provider | Use |
|---|---|
| `building-classification` | `get` and `inArea`. Its declared type omits `area`, so the build tool checks for a finite positive number |
| `placement-data` | `query` on layers `commercial-building-services/roof` and `/wall`. Confidence is `observed`, `interpreted` or, for generated rows, `inferred` |
| `exterior-door-family` | `bind`, `aperture`, `sweep`, `request` and `grant`. The pilot is its first live user |
| `physics-and-ragdoll` | Bodies, compound collision and the `impact` event |
| `audio-system`, `perception` | `register` for sounds; `emit` with `R` supplied, because these sound kinds are new; witnesses |
| `navigation` | `registerNetwork`, `registerGate` and `change` for back lanes |
| `asset-pipeline`, `level-of-detail` | Models, sockets and collision; `registerPart` for detail changes |
| `game-clock` | `participate` and `registerSchedule` for hours, breaks, bin fill and restoration |
| `environment-state` | Outdoor temperature and weather |
| `night-light-rendering` | `register(owner)`, then `replace`, `patch` and `dispose` for door lights |
| `feature-modules`, `save-state` | Setup, versioned save and checkpoints |
| `capture-harness`, `performance-budget` | Repeatable views and cost |

List every one in `requires`, or `ctx.get` throws.

### Dependencies without code

- **Building shell.** `building-shell-generator` provides free wall and roof patches and load anchors through `stageShell` and `onShell`. Until it does, an adapter reads the current footprint, wall and roof height. The adapter accepts flat roofs only.
- **Roof kit.** `roofSurface(id, point)` and the equipment reservations in `planRoof` win over the adapter. Before then, the parapet is 0.45 m high and 0.20 m thick.
- **Tenancy.** `commercial-unit-tenancy` supplies leases, hours and staff. Until then, the pilot uses its table and fans run 10:30–22:30. That fixed period is chosen to represent 11:00–22:00 opening. No staff are invented.
- **Access.** `property-access-and-keys` owns permission through `decide`, and `building-access-and-locks` owns the lock on the door. Without them, the buzzer sounds and times out.
- **Interiors, crouching and pursuit.** Sections 7 and 10 state what works before the shop interior owner, `crouch-and-sneak` and `wanted-level` deliver.
- **Lanes.** `service-lanes-and-loading` owns pavement, stains, aprons, laneways and pits. Without it, current ground remains.
- **Breakage.** `breakable-street-props` and `breakage-and-debris` own shared debris. Without them, parts dent, stop or move but do not split.

### Consumers and boundaries

- `early-industrial-factory-buildings` calls `plan` with its own roof reservations and can replace generated slots with period equipment.
- `strip-plaza-buildings`, `big-box-stores`, `light-industrial-units` and `warehouses-and-plants` use the same planner and must not model duplicate units.
- `semi-trucks-and-trailers` and `store-deliveries-and-restocking` read dock pose, height, apron and door state.
- `hiding-spots` and `wanted-level` read cover and routes. They decide whether the player is hidden and when pursuit ends.
- `dumpsters-and-donation-bins` owns refuse dumpsters. This item owns grease bins only and reserves dumpster places when asked.
- `pad-mounted-transformers` owns subdivision and street boxes. This item owns transformers assigned to a commercial building. A shared asset ID prevents two boxes at one site.
- `rooftop-equipment-and-solar` owns solar panels, antennas, cooling towers and roofs over 20 m.
- `house-exterior-services`, `building-access-panels`, `power-outages`, `explosions-and-blasts` and `crime-graffiti` keep their own subjects.

When owners disagree, a surveyed builder wins on appearance, the shell on wall and roof position, the door family on openings, and the access system on permission. This planner then moves or removes its part.

### Code to keep, replace and test

- `src/aerial.ts`, lines 188–206, draws up to three generic roof boxes. Suppress them for a building only after this item has published its roof. Keep every existing `rnd()` call in the same order, so unrelated flight details do not move. The current condition selects 401 blocks, of which 53 are commercial; 47 of those have flat roofs no taller than 20 m. The pilot leases are 4.281 m tall, below the 7 m limit for these boxes, so suppression must be proved on a taller block.
- Keep `src/plaza-roof.ts`, `src/plaza-lower-roof.ts` and `src/plaza-east-roof.ts`. Record their equipment as observed rows for flight view, sound and collision, without a second near model. Their calls are in `src/buildings.ts`, lines 381–383.
- Keep `src/west-dock.ts`, `src/west-plan.ts`, `src/foodrow.ts` with its exhaust, the gas meter and two yellow guards in `src/eye-clinic-skin.ts`, the call button in `src/optometry-entry.ts`, `src/coutts-skin.ts`, `src/m3-skin.ts`, `src/city-university-roof.ts`, `src/city-rev-shell.ts` and the V1 court in `tools/streets-detail.mjs`. They have local evidence and stay authoritative. The west dock's van and two rail lines already have collision, so do not add it again.
- Do not delete any builder in this item.
- Add tests for area limits, stable IDs, refusal reasons, ring serials, patch revisions, tile cancellation and route width. Run the existing door, placement, building, navigation, save, physics, damage and flight tests.

## Coverage

| Part of the want | Pilot | Waterloo | Kitchener |
|---|---|---|---|
| Rooftop units | 13 observed positions | 191 flat roofs by rule; 6 tall roofs handed over | Same rule on every commercial row when added |
| Kitchen fans | 8 cooking leases | Every known cooking lease | Same |
| Meters and transformer | 20 meters, 1 transformer | Every lease; transformer where a legal site exists | Same |
| Grease bins | 3 | `ceil(cooking leases / 3)` where ground allows | Same |
| Loading docks | None; shop units are too small | 11 buildings tested by size, then apron | Same |
| Back doors and buzzers | 10 | Every commercial back door known to the shell | Same |
| Smoking spots | 2 | One per six staffed leases | Same |
| Escape routes | One lane, three exits | Every connected back lane | Same |

T&T Supermarket is the required negative dock example. Its footprint is 3,502 m², but the edge of Father David Bauer Drive is 8.23 m from the back wall. It gets one grade-level receiving door with a ramp for the 0.092 m drop. A 4.5 m service lane runs along the wall, so there are no bollards and vehicles must be able to cross the ramp.

Prica Global Enterprises has a footprint of 12,640 m². Its yard wall runs 47.66 m from (102.87, −1007.23) to (122.89, −963.97) and fits 12 doors, so it has `min(ceil(12,640 / 2,300), 12, 6) = 6` possible docks. The edge of Phillip Street is 32.75–33.75 m from that wall, so the apron accepts straight trucks and refuses semi-trailers. The nearest home is 103 m away. It keeps grade-level doors until `service-lanes-and-loading` lowers the apron from about 9.60 m to 8.54 m.

University campus buildings are included only where their builder requests the kit. Hospitals and utility plants need their own owners. Homes, including shops converted to homes, are excluded.

Kitchener rules are first tested with fixture rows inside its recorded cell, x 4,608–4,864 and z −1,024 to −768. Fixtures never enter the live map. The coverage audit reports Kitchener as `waiting-for-rows`, not complete, while it has no commercial rows. The wishlist's OpenStreetMap counts are 234 industrial and 35 warehouse outlines in Kitchener, against 176 and 39 in Waterloo.

## Art direction

The approved comparison is the brick window `bay` in `art-reference-set`, used through `building-shell-generator`. No code or asset folder for that set exists yet. Until `bay` arrives, compare with the labelled calibration objects in the `asset-pipeline` capture.

**Shape.** Model cabinet folds, coil guards, fan blades, conduit, curb flashing, bin taper, hinges, dock steel and step edges. Paint small screws and scratches. A silhouette feature larger than 0.02 m is geometry at full detail.

**Materials.** Use separate materials for painted steel, bare galvanized steel, copper, rubber, glass, concrete and plastic. Rooftop cabinets are weathered beige-grey, not white. Transformers are muted green. Grease is dark and glossy near its source and dusty at its edge. Dirt follows gravity, hands, tires and exhaust. Do not spread the same noise over every surface.

**Variation.** Each cabinet family has three wear sets and two service-panel arrangements. Seed selects them. Neighbouring units may not share both choices. Observed equipment keeps its recorded choice.

**Printed text.** Use fictional equipment brands. Unit numbers, warnings, “Receiving” and shop names are printed or stickered on real surfaces. No label floats in the world.

**Detail and memory.** Triangle limits are chosen for close views and shared drawing:

| Asset | Full | Middle | Far |
|---|---:|---:|---:|
| Unit S / M / L | 2,400 / 3,000 / 4,200 | 600 / 700 / 900 | 60 / 60 / 80 |
| Kitchen fan | 1,400 | 350 | 48 |
| Gas / electricity meter | 900 / 500 | 200 / 120 | 24 / 12 |
| Transformer | 1,800 | 450 | 40 |
| Grease bin | 700 | 180 | 24 |
| One dock set | 3,500 | 900 | 90 |
| Door fittings | 450 | 120 | 12 |
| Steps | 900 | 240 | 40 |
| Smoking spot | 600 | 150 | 12 |

The full pilot is units 31,200, fans 11,200, door fittings 4,500, steps 9,000, bins 2,100, gas meters 9,000, electricity meters 5,000, transformer 1,800 and smoking spots 1,200, or 75,000 triangles. The near-area limit is 120,000 triangles and 24 draws, chosen to leave 45,000 triangles for docks or a second plaza.

At the recorded plaza start, adding the full limit gives 3,758,072 triangles and 1,042 calls on the laptop, and 3,425,427 and 965 on touch devices. The ceilings are 5,000,000 and 1,500, and 4,000,000 and 1,200. The baselines were recorded on Ralph, not on the reference hardware (a 2020 M1 MacBook Air and a Pixel 7). This feature's cost is calculated, not measured.

If all 518 current rooftop units use the largest far model, they cost `518 × 80 = 41,440` triangles. The flight limit is 60,000 triangles and 12 draws, chosen to leave space for fans and Kitchener rows. Kitchener rows may not raise the limit; distant cells merge.

Two 1024 × 1024 texture atlases, stored as BC7 or ASTC 4×4 with mipmaps, use `2 × 1,398,128 bytes = 2.796 MB`. An RGBA8 fallback uses 11.185 MB. Material-library textures are shared and counted by their owner.

## Milestones

```json
[
  {
    "title": "Rooftop units and kitchen fans on the pilot row",
    "goal": "Build the planner, S, M and L units and the kitchen fan. Place 13 observed units and 8 fans at University Shops, with collision and detail levels. Add the switch that removes the generic roof boxes of an adopted building, and prove it on one commercial block over 7 m tall."
  },
  {
    "title": "Working back walls at the plaza and supermarket",
    "goal": "Add door fittings, steps, buzzers, meters, grease bins, the transformer and smoking spot props to the pilot, and the grade-level receiving door to T&T, with every object grounded and clear of doors."
  },
  {
    "title": "Loading docks where trucks can reach",
    "goal": "Add dock faces, bumpers, levellers, guides, lights and steps in this feature's own capture fixture, compare them with the west dock, and plan Prica and T&T with the correct apron decisions."
  },
  {
    "title": "Running equipment, staff and escape routes",
    "goal": "Make units, fans, sound, lights and buzzers follow weather, hours, staff and access rules, using fixtures for tenancy and access until their owners have code. Add smoke breaks and publish the pilot lane with its exits, clear width and cover."
  },
  {
    "title": "Impacts, damage and saved state",
    "goal": "Connect all parts to two-way collision, damage, loose movement, building destruction, outage and leak requests, then save and restore the results without duplicates."
  },
  {
    "title": "Both cities, flight view and final cost",
    "goal": "Cover every eligible commercial building in Waterloo and every committed Kitchener row, connect the flight view, match all detail levels and pass the laptop limits, with the phone limits tested when a phone is available."
  }
]
```

## Acceptance checks

These checks were worked out from the code and data. None has been run in the game. Unless a check says otherwise, use 14 October 2026 at 12:00, overcast, 15 °C, dry ground, seed 12345, a 1920 × 1080 image, the harness's fixed 56° vertical field of view and frozen time. Camera poses are eye then target in x, y, z metres. Harness yaw is `atan2(eye.x − target.x, eye.z − target.z)` and pitch is `atan2(eye.y − target.y, horizontal distance)`; positive pitch looks down. The pilot, T&T, Prica and west dock sight lines were tested only against stored blocks, trees and ground.

This feature calls `registerCapture('commercial-building-services', …)`. Its fixture can place a dock, meter, transformer, yard pit or test part that the live map lacks. Time comes only from the harness `when` (zero seconds, Toronto offset) and `seed`, and temperature from `environment-state: {global: {celsius: 15}}`. Each case waits for `game`, `fonts`, `terrain`, `pose` and `commercial-building-services/ready`. A case runs at most 216,000 ticks, or one hour, with 8 cameras; longer spans use a `game-clock` skip.

Checks 13, 14 and 18 use fixture tenancy and access providers, because the real ones have no code. Builds run on Ralph, the Apple silicon Mac mini. No check may use a later milestone.

1. **Milestone 1, near roof view.** The eye is 5.9 m above ground; check 3 is the normal player view. Place the eye at (303.682, 14.325, −289.643) and look at (316.292, 13.270, −299.954). Units stand on curbs, the parapet is in front of them, and fans appear only over bays 0, 3, 5 and 6 in the lower roof group. `building` data gives 7 units on the lower deck and 6 on the upper deck. Unit centres differ from the 13 stored positions by at most 0.05 m.

2. **Milestone 1, wide view.** Use (278.326, 23.000, −298.649) to (332.117, 13.200, −308.531). Exactly 13 units and 8 fans are published. No generic `aerial.ts` box is on these leases. To prove suppression, adopt the Valley Blades building (block 133938875, 10.55 m tall, 5,014 m²) in the fixture and use (−117.500, 53.100, −1099.700) to (−117.500, 23.100, −1129.700). Its generic boxes disappear on adoption, its plan gives 3 L units, and no other block's boxes change. Fan-to-unit-face clearance is 3.953 m, with 0.02 m tolerance, and exceeds 3.048 m.

3. **Milestone 1, normal player view and street sight line.** Stand on the path at (333.406, 7.187, −327.139), with an eye 1.66 m above ground, and look at (326.960, 13.200, −305.740). No rooftop unit is visible. The build must not raise a unit to make it visible. Repeat with units hidden; at most 0.01% of pixels may differ by more than 2 out of 255.

4. **Milestone 1, edge cases.** Run the planner with areas 10, 600, 600.01, 2,000 and 2,000.01 m² for retail. Expected results are 1 S, 6 S, 3 M, 10 M and 4 L. A 12,640 m² industrial roof gives 9 L. A pitched roof gives no rooftop unit and one S condenser at the back wall, and a 20.01 m tall roof is handed to its owner. Repeating in reverse order gives byte-identical plans.

5. **Milestone 2, normal player view.** Use (328.751, 8.818, −323.137) to (333.829, 9.900, −318.724). Dine Stination has 8 risers totalling 1.258 m, or 0.157 m each. The plan gives 35 risers over all 10 doors. The landing meets the threshold within 0.01 m. The name plate can be read, and the buzzer is on the handle side.

6. **Milestone 2, wide view.** Use (317.371, 13.356, −335.737) to (331.848, 10.000, −317.422). The complete pilot plan contains 57 items by the count in section 12. All 10 doors, 3 bins and 1 transformer touch their recorded supports with gaps no greater than 0.01 m. Trees are not intersected.

7. **Milestone 2, meters.** Use (289.887, 9.475, −294.109) to (294.994, 9.200, −293.920). There are 10 gas and 10 electricity meters. The banks are 2.7 m apart, with 0.05 m tolerance. Every number is attached to a surface.

8. **Milestone 2, bin and transformer edges.** Capture the bin with (332.744, 8.986, −324.164) to (336.326, 8.185, −320.532), and the transformer with (331.494, 8.818, −325.420) to (337.070, 8.389, −324.575). Accepted bin ground variation is 0.129, 0.242 and 0.129 m, within 0.01 m for the sampling grid. Injecting 0.301 m is refused, and 0.300 m is accepted. The transformer pad top is at 7.678 m and no pad edge floats. The cabinet and pad overlap no parking stall, footpath, bin or stair, and a fixture site inside a marked stall is refused.

9. **Milestone 2, T&T.** Use the player view (272.930, 0.785, 798.024) to (283.680, 0.870, 798.966), and the wide view (247.804, 9.039, 808.093) to (283.680, 1.270, 798.966). One receiving door is centred near (283.995, 799.354). A ramp covers the 0.092 m drop. There is no raised dock and no bollard in the 4.5 m lane, and the lane stays open.

10. **Milestone 3, normal player view.** In this feature's dock fixture, put the eye 4 m in front of one dock at 1.66 m and aim at the door centre. The floor is 1.22 m above the apron. Two bumpers project 0.114 m, and the leveller seam is visible. Compare it beside the stored west dock view without copying that site's unusual bumper size.

11. **Milestone 3, wide view.** At the west dock use (−675.600, 12.800, −200.200) to (−671.700, 9.560, −202.430). The existing two doors and four bumpers appear once each. The new module adds dock data, collision only for parts that have none, and no duplicate visible part.

12. **Milestone 3, planning edge.** `plan` gives T&T no dock because the apron test fails. Without a pit, Prica gives grade-level doors and `pit-required`. With a fixture pit at 8.540 m, it gives 6 docks at a height of `9.760 − 8.540 = 1.220 m`. All 6 accept straight trucks and refuse semi-trailers, because the yard is under 34 m deep. Fixture aprons of 17.99 and 18.00 m refuse and accept a straight truck, and 40.99 and 41.00 m refuse and accept a semi-trailer. Leveller floors of 0.914 and 1.526 m are refused; 0.915 and 1.525 m are accepted. View Prica from (94.720, 10.989, −977.200) toward (112.880, 11.000, −985.600).

13. **Milestone 4, normal player view.** Start the check 5 view on a Wednesday at 12:00 with the tenancy and access fixtures. Press E at 0.0 s. Wait for `ring`, then `answer`. The tone lasts 0.8 s and the answer comes between 6 and 14 s. The fixture refuses the first actor, and the door stays shut. It allows the delivery actor and also supplies a rear opening, which the live shops do not have. The release works at 4.999 s, has expired at 5.000 s, and is cancelled when the actor is 2.01 m away. Without the fixture opening, the result is `no-interior` and the leaf does not move.

14. **Milestone 4, no-answer edge.** At 03:00 with no staff, press at 0.0 and 2.9 s. There is one ring and one `timeout` at 20.0 s. Repeat and walk 6.01 m away at 5 s; the call is cancelled. A late answer changes nothing. Removing the access provider never opens the door.

15. **Milestone 4, equipment.** At 25 °C, one open S unit cools for 5 of 10 minutes. At 15 °C it is idle, at 32 °C it runs continuously, and at −20 °C it heats continuously. A closed shop halves each result. The distance gain of one S unit is 0.250, 0.100 and 0.025 at 4, 10 and 40 m, within 0.001, and 0 at 54 m. `activeCues()` never lists more than six individual equipment sounds plus one roof bed.

16. **Milestone 4, wide escape run.** Start the player at (285.931, 6.462, −301.406). Run through (336.219, −328.664) to (354.633, 7.880, −344.218). The route is 81.30 m. With no obstruction, it takes `81.30 / 5.8 = 14.02 s` at the only run speed in `player-controller`. Real input may add up to 1.0 s. `wanted-level` has no code, so no officer takes part; its owner repeats the run with one later. Clear width is never below 1.20 m, and all three exits are published.

17. **Milestone 4, cover edge.** Put a tracked test observer at (335.164, −328.092), where the ground is 7.262 m and the default eye is at 8.842 m, facing the transformer. Put the player's feet at (337.928, 7.622, −322.993), behind the cabinet, whose top is at 9.100 m. The lines to the torso, 1.38 m up, and face, 1.58 m up, cross the cabinet at 8.932–8.973 m and 9.044–9.137 m. Both dip below the top, so the standing player is hidden. At (334.173, 7.541, −321.526) the line passes beside the cabinet and the player is seen. Without the cabinet's barrier, the first position is seen too. `perception` must agree in all three cases. When `crouch-and-sneak` has code, add a crouched case with a 1.20 m head. The hiding owner, not this item, decides pursuit time.

18. **Milestone 4, smoke break.** Cover one 8-hour shift at 15 °C with `game-clock` skips between breaks, and run the breaks in ticks. One fixture smoking worker takes two breaks of 6 minutes each. At −15.1 °C each is 3 minutes. No more than two people use the spot, and the 1.20 m route remains clear. With no tenancy provider, there are no workers.

19. **Milestone 5, normal player view.** Use the check 7 view for the player, and (279.279, 12.657, −296.891) to (295.423, 9.200, −293.129), 6 m above ground, for the whole bank. In this feature's impact fixture, a 1,500 kg test sphere hits a fixed gas meter through its centre at 3.5 m/s, and then a fresh one at 3.7 m/s. The `impact` events report 9,187.5 and 10,267.5 J, within 1%. The first meter bends. The second breaks and sends exactly one leak request. Repeat with the 1,480 kg car and judge by the reported energy. The impulses on the two bodies are equal and opposite, and `damage-model` records no second hit. No explosion comes from this module.

20. **Milestone 5, wide view.** Repeat the test sphere with fresh transformers at 7.0 and 7.5 m/s. At 36,750 J the first dents. At 42,187.5 J the second shifts and sends one outage request. In the pilot wide view from check 6, force an outage: 13 units, 8 fans, 10 buzzers and 10 door lights stop. When power returns, units restart within 60 s.

21. **Milestone 5, save and late-result edge.** Damage a unit, move a bin 2.0 m, save, reload the tile and load the save. Both states return within 0.01 m, with 57 pilot items and no duplicates. Send a patch with an old revision and finish one aborted model load. Neither changes the scene. Remove a roof anchor; its unit becomes loose in that physics step. With the player away, a broken fixed part is still broken after a 47-hour clock skip and restored 48 hours after the damage.

22. **Milestone 6, normal player view and detail match.** For the player, repeat the views in checks 3 and 5. For the detail levels, which are seen from the air, aim at (335.019, 13.200, −310.104) from (316.045, 25.819, −299.820), (289.482, 43.486, −285.422) and (243.946, 73.772, −260.740), at 25, 60 and 120 m. Capture full detail, then the detail selected for that distance. The mean difference is at most 1.0 out of 255, and no more than 0.1% of pixels differ by more than 8. No detail level changes the silhouette by more than 1 pixel.

23. **Milestone 6, wide coverage.** Fly north at 120 m above ground from (300, 900) to (300, −1,000) at 40 m/s, a 47.5 s path. Every visible eligible Waterloo roof has its published equipment, with no generic boxes on adopted roofs. The audit gives 191 generated or observed flat roofs, 3 pitched cases and 6 handed-over tall roofs, a total of 200. The rule totals are 259 S, 80 M and 179 L, or 518, before observed replacements and `roof-full` removals. These include East Campus Hall, which is listed as `campus-owned`. A list explains every difference caused by an observed, bespoke, campus-owned or removed row.

24. **Milestone 6, Kitchener edge.** Use offline rows inside x 4,608–4,864 and z −1,024 to −768 for a shop, plaza, supermarket, warehouse and factory. Every rule produces valid grounded plans. With current live rows, the audit says `waiting-for-rows`. When commercial rows exist, repeat checks 5, 12, 16 and 23 at a recorded Kitchener plaza and industrial building before calling the city complete.

25. **Milestone 6, performance.** Run the `performance-budget` case `budget-shops` on Ralph, from a fresh page with its own 120 ticks, as it stands. Repeat it as this feature's own case with rain and all pilot equipment active. Run `budget-quad` as the control. Ralph is the only test device now, so the phone limits wait for a phone. This item adds no more than 120,000 triangles and 24 draws nearby, or 60,000 triangles and 12 draws in flight. The full scene stays within 5,000,000 triangles, 1,500 calls and 20 ms at the 95th percentile on the laptop, and 4,000,000, 1,200 and 35 ms on the phone. No single frame interval exceeds 50 ms on the laptop or 70 ms on the phone. Private compressed textures use at most 2.80 MB. After 20 tile reloads, object, listener and texture counts return to their first settled values.

26. **Milestone 6, GTA V comparison.** Record 30 s of the pilot escape at the walking camera and compare it with a matching back-alley escape in GTA V. Judge clear exits, believable services, broken sight and freedom from invisible obstructions. The reviewer records the game version, place and timestamps.

## Out of scope

- Refuse dumpsters, recycling, donation bins and their collection.
- Lane paving, painted loading spaces, laneway creation and dock-pit excavation.
- Ladders, fire escapes, roof hatches and new access to enterable roofs.
- Solar panels, antennas, cooling towers and equipment on roofs taller than 20 m.
- Indoor kitchen hoods, walk-in refrigeration and hot-water equipment.
- Door leaves, locks, keys, alarms and permission decisions.
- Truck driving, goods, delivery jobs and grease theft.
- Gas flow, fire, explosions, power-network simulation and repair crews.
- Police search rules, hiding rules and smoking animation.
- Street transformers in housing areas and services on private homes.
- Exact engineering, electrical, gas or building-code design.
