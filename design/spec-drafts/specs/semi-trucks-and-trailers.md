# Tractor-trailers and freight trucks

## Summary

This item builds the big trucks of Waterloo and Kitchener: a day-cab and a sleeper tractor, and a dry van, a refrigerated van, a flatbed and a fuel tanker to pull. Tractor and trailer are two heavy bodies joined at the kingpin, so the trailer cuts corners, pushes from behind and can fold. Drivers swing wide before a right turn, sigh to a stop on air brakes, rattle on the engine brake and back into docks. The player can steal any of them, drop the trailer and back under another. Two places in today's map become docks: the truck bay of the community centre at Village 1 and the lane behind the T&T Supermarket. Highways and business parks follow once their streets exist.

## References

I read these sources on 24 December 2026, some only as search result text, as marked. I have not run the game, a browser or Blender, and I timed no footage. Statements about the game come from its code, data and small Node scripts.

**Sizes, weights and rules**

- [Ontario Regulation 413/05](https://www.ontario.ca/laws/regulation/050413), 4 January 2024. A tractor with one semi-trailer may be 23.0 m long, 2.6 m wide and 4.15 m high. The trailer may be 16.2 m long, with 6.25 to 12.5 m from kingpin to axles, 2.0 m of swing radius and a rear overhang of 35% of that wheelbase. Tandem axles may carry 18,000 kg, or 19,100 kg when spread 1.8 m or more on dual tires, and the front axle 7,700 kg.
- [Regulation 587](https://www.ontario.ca/laws/regulation/900587), section 14. Speed limiters are set to at most 105 km/h.
- [Tractor specification list, May 2023](https://www.freightliner.com.au/siteassets/documents/freightliner-cascadia-126-specification-list-and-optional-extras_june-2023.pdf) and [sleeper sheet, April 2023](https://www.freightliner.com.au/siteassets/documents/fre10487_fre-thab_spec_sheet_210x297mm_cascadia_126_cascadia-126-60-rr_fa.pdf), Australian versions. Day cab: 4.425 m wheelbase, 3.220 m from bumper to back of cab, 3.030 m high, 4,600 + 3,600 kg. Sleeper: 5.875 m, 4.520 m, 4.065 m high, 9,960 kg. Tandem spread 1.295 m, 11R22.5 tires, 12-speed automated gearbox, 373 kW.
- [Dry van sheet, February 2015](https://www.con-way.com/resources/brochures/truckload/tl_10037_dryvan.pdf) and [dealer's sheet for a similar van](https://trailerimages.haletrailer.com/inv/docs/series/798001-798040-1.pdf). 16.154 × 2.591 × 4.115 m, 6,350 kg empty, floor 1.226 m high, door opening 2.489 × 2.797 m, kingpin 0.914 m from the nose, landing gear 2.718 m behind it, coupling height 1.194 m.
- [Refrigerated trailer specification](https://www.utilitytrailer.com/reefers/specifications), no date. 53 ft long, 13 ft 6 in high, kingpin 36 in from the front. A [second maker](https://www.hyundaitranslead.com/product/refrigerated/thermotech/), seen in a search result, gives 5,420 kg without its unit.
- [Flatbed specification](https://www.utilitytrailer.com/flatbeds/specifications/), no date. 14.63 m long, front deck 1.514 m high, kingpin 0.762 m from the front.
- [Fuel tanker sheet, 2017](https://trailerimages.haletrailer.com/inv/docs/series/014934-014936-1.pdf). Elliptical polished aluminium tank of 9,500 US gallons, 13.56 m long, axles 1.245 m apart. A dealer's listing seen in a search result gives 9,940 lb empty.
- [Federal brake standard 121](https://www.law.cornell.edu/cfr/text/49/571.121), Table II. A loaded three-axle tractor stops from 60 mph within 250 ft.

**How drivers work**

- [Ontario air brake handbook](https://www.ontario.ca/document/official-air-brake-handbook). Normal pressure 690 to 828 kPa. The warning must act before 380 kPa. Spring brakes, also the trailer's, begin to apply at 414 kPa. Compressor start and stop lie 138 to 173 kPa apart. From 587 to 690 kPa must take under two minutes. Braking lags by up to half a second.
- [Ontario truck handbook](https://www.ontario.ca/document/official-ministry-transportation-mto-truck-handbook), 25 August 2022, with [right turns](https://www.ontario.ca/document/official-ministry-transportation-mto-truck-handbook/right-turns), [alley docking](https://www.ontario.ca/document/official-ministry-transportation-mto-truck-handbook/alley-dock), [brakes](https://www.ontario.ca/document/official-ministry-transportation-mto-truck-handbook/use-brakes) and [coupling](https://www.ontario.ca/document/official-ministry-transportation-mto-truck-handbook/daily-trip-inspection-classes-and-d). Move left before a right turn, block the lane on the right, back slowly, and lower the landing gear before unlocking. Some towns restrict engine braking.
- [Paper by an engine brake maker](https://legislature.vermont.gov/Documents/2026/Workgroups/Senate%20Transportation/Bills/S.66/Public%20Comment/S.66~Mark%20Bevis~Vehicle%20Noise%20and%20Compression%20Release%20Engine%20Braking~2-27-2025.pdf). It opens the exhaust valve near the top of the stroke, which makes the staccato sound, and acts only with the foot off the pedal. A straight pipe is 16 to 22 dB louder than a proper muffler.

**Where they drive**

- [Kitchener truck routes layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Truck_Routes/FeatureServer/0), edited in December 2026. 882 rows with street, class, speed limit and hours.
- [OpenStreetMap](https://www.openstreetmap.org/), data of 24 December 2026, 14:41 UTC. 39 mapped loading docks in a box around both cities, such as [this one in north Waterloo](https://www.openstreetmap.org/node/7020997326).

**Reference game**

- [GTA Wiki, Trailers](https://gta.wiki/w/Trailers), [Grand Theft Wiki, Towing](https://www.grandtheftwiki.com/Tractor_Trailer) and a [player's guide](https://fictionhorizon.com/gta-v-heres-how-to-detach-reattach-trailer/). In GTA V semis with trailers drive on highways. Backing straight into a trailer couples it with a click. Holding one button drops it, also while driving. Trailers can be destroyed. Match all of this, destruction once its owners exist.

**In the game**

- No tractor or trailer exists. `src/west-dock.ts` builds a truck bay with two doors at the community centre and a parked box van in its east berth. The west berth is empty.
- `src/things/physics-and-ragdoll/` is built and has joints between bodies that break and can be saved. Its cars have exactly four wheels, a requested yaw rate, evenly shared drive and a grip of 1.35 in all weather, so nothing there can fold.
- The game has no shooting, explosion, fire, fuel, crawling, crouching or climbing onto vehicles, and traffic doesn't answer sirens.
- [vehicle-framework](vehicle-framework.md), [vehicle-handling-physics](vehicle-handling-physics.md), [vehicle-lights](vehicle-lights.md), [traffic-driver-ai](traffic-driver-ai.md), [traffic-population-mix](traffic-population-mix.md), [roundabouts](roundabouts.md) and [waste-collection-trucks](waste-collection-trucks.md) are specs without code. `fictional-vehicle-makes` and `vehicle-catalogue` have only wishlist entries.

**What I could not source.** Truck counts on Highway 401 here, the share of tractor-trailers, tank width and height, weight of the cooling unit and flatbed, delivery days, and the wall of the real T&T dock. No page found forbids engine brakes in either city. Such values below are chosen.

## Player experience

On a cold October morning a white tractor with a long box comes down Caroline Street, moves left as if to go straight, and then turns right into Erb Street through the whole junction. Its trailer clears the curb by a hand's width.

Behind the supermarket a dark green tractor stops past the lane and backs a refrigerated trailer in beside the wall, beeping. The driver corrects twice and opens the doors while the cooling unit hums.

The player climbs up and drives. The rig gathers speed slowly, needs both lanes to turn, and pushes when it should stop. In a chase one key drops the trailer onto its nose in sparks to block the road. Too fast in a bend, the trailer pulls the tractor over. On snow with an empty box the rig folds across both lanes.

People walk around every truck. Walkers don't collide with solver bodies, so tractor and trailer need walls in `physics.vehicles`. Climbing the flatbed waits for `climb-onto-vehicles`, crawling between axles for `prone-crawl`.

## Behaviour and numbers

Values with a named source come from that page. All others are chosen, with the reason beside them or at the head of their part.

### Rows

Frame: +x right, +y up, −z forward, from the ground under the middle of each body's own length. Every tractor and trailer is a unit with its own ID, plate and body.

|Tractor|Length × width × height|Steering axle, bogie middle, fifth wheel, z|Empty mass, front + rear|Engine|
|---|---|---|---|---|
|`day-cab`|7.243 × 2.440 × 3.030 m|−2.351, +2.074, +1.724 m|4,600 + 3,600 = 8,200 kg|373 kW, 2,508 N·m|
|`sleeper`|8.693 × 2.440 × 4.065 m|−3.076, +2.799, +2.449 m|5,400 + 4,560 = 9,960 kg|447 kW, 2,780 N·m|

Lengths are 1.27 m from bumper to steering axle, the wheelbase, 0.648 m to the last axle and 0.90 m of frame. The 1.27, the 0.90, the width, the fifth wheel 0.35 m ahead of the bogie and the sleeper's split of mass are chosen. The sleeper's engine is the sheet's 600 hp, 2,050 lb-ft.

|Trailer|Length × width × height|Kingpin, landing gear, axles, z|Kingpin to bogie|Empty mass|Payload limit used|
|---|---|---|---|---|---|
|`dry-van`|16.154 × 2.591 × 4.115 m|−7.163, −4.445, +4.715 and +5.960 m|12.500 m|6,350 kg|22,000 kg|
|`reefer`|16.154 × 2.600 × 4.115 m, unit 0.60 m ahead of the nose|as `dry-van`|12.500 m|6,220 kg|19,000 kg|
|`flatbed`|14.630 × 2.591 × 1.514 m, bulkhead 2.70 m|−6.553, −3.835, +3.295 and +6.365 m|11.383 m|5,000 kg|20,000 kg|
|`fuel-tanker`|13.564 × 2.440 × 3.150 m|−5.868, −3.150, +4.560 and +5.805 m|11.050 m|4,510 kg|26,611 kg|

The tanker's load is 35,961 L of gasoline at 0.74 kg/L. Its 2.44 × 1.45 m section holds 36.7 m³. `day-cab` with full tanker weighs 39,321 kg, the most.

Assembled lengths, all under 23.0 m, are 5.345 m (`day-cab`) or 6.795 m (`sleeper`) plus 15.240 m for either van, 13.868 m for `flatbed` and 12.650 m for `fuel-tanker`.

The trailer's front corner swings √(0.914² + 1.296²) = 1.586 m around the kingpin. The cab ends 2.125 m ahead of it on the day cab and 2.275 m on the sleeper, so the corner clears both, as does the cooling unit's at 1.815 m.

**Axle loads.** With 22,000 kg spread evenly, `day-cab` and `dry-van` weigh 36,550 kg: 5,575 kg on the front axle, 14,964 kg on the drive axles and 16,011 kg on the trailer's axles. Empty they carry 4,833, 6,313 and 3,404 kg. The full tanker puts 17,043 kg on the drive axles and 16,525 kg on its own. Every tandem stays under 18,000 kg.

### Two bodies and the kingpin

Join two bodies of `physics-and-ragdoll` with a `ball` joint at the kingpin, 1.194 m above the road, with `collide` true. A ball leaves all turning free, but a real plate resists roll. So apply equal and opposite roll moments, 1,200 kN·m per radian of roll difference plus 40 kN·m per radian a second of damping, never more than the load on the plate × 0.45 m, half the plate's width. Without damping the solver's explicit steps feed the swing. Push them where `Cars.before` adds tire forces, only while the pair is awake, because `service.torque` wakes both bodies at each call and a parked rig would never sleep. Leaning further, the trailer lifts off the plate.

`breakImpulse` is 160,000 N·s, chosen. The solver compares it with the impulse of one 1/120 s step, and a crash passes in one step. Stopping a full trailer without brakes at 5.2 m/s² gives 28,350 × 5.2 ÷ 120 = 1,229 N·s, a 1,480 kg car at 10 m/s 14,800 and docking at 2 m/s at most 18,700, so the pin holds. A wall at 25 m/s gives 158,750 to 181,000 with an empty van, and a full one passes the limit from about 5 m/s. `jointBreak` also comes with reason `detached` or `removed`; only `limit` means broken.

Four ground contacts carry the tractor, two at the steering axle and two at the middle of the drive bogie. Two carry the trailer at its bogie; `Cars.supplyWheels` takes four samples, so the other two are `null`. Landing gear adds two pads when down. This item brings its own tire model with load, slip and grip for each axle, until `vehicle-handling-physics` replaces it. Draw all ten tractor and eight trailer tires, each drawn axle following the ground by itself. Only contact of nose, cab or landing gear limits the angle.

### Moving

|Quantity|Value|
|---|---|
|Gears|12, ratio 14.90 to 1.00, each 0.782 of the one before, final drive 2.41, 0.35 s for a shift|
|Engine|650 idle, shifts at 1,700, limit 2,100 rpm, 82% reaches the wheels|
|Tire radius|0.50 m, so 105 km/h needs 1,343 rpm|
|Drag|0.007 of weight and a drag area of 6.0 m²|
|Fastest acceleration|1.8 m/s², so a bare tractor doesn't jump|
|Limiter|105 km/h under engine power, more downhill|
|Steering lock|42°, so the front axle's smallest circle is 6.61 m for `day-cab` and 8.78 m for `sleeper`|

Gear ratios and drag are chosen. A Node run on flat road gives:

|To|Bare `day-cab`|Empty van|36,550 kg|39,321 kg|
|---|---|---|---|---|
|50 km/h|10.4 s, 75 m|10.4 s, 75 m|16.3 s, 138 m|17.3 s, 148 m|
|80 km/h|16.0 s, 177 m|19.0 s, 234 m|39.8 s, 572 m|42.9 s, 621 m|
|100 km/h|21.3 s, 308 m|28.5 s, 470 m|67.5 s, 1,269 m|73.5 s, 1,391 m|

Traffic drivers use at most 60% of the pedal in town and take bends at no more than 1.5 m/s² to the side, half of what cars use today. With the load's centre at 2.1 m and tire middles 1.86 m apart the rig tips at 0.93 ÷ 2.1 = 0.44 g, with lean and sway at about 0.38 g.

### Air, brakes and engine brake

Tractor and trailer each have one tank pressure.

|Pressure|What happens|
|---|---|
|828 kPa|compressor stops, the dryer spits once|
|690 kPa|compressor starts|
|450 kPa|red lamp and buzzer, chosen so the warning comes before the lock|
|414 kPa|spring brakes begin to bite, full at 207 kPa|

The compressor adds 2.3 kPa/s at idle and 5.0 kPa/s above 1,500 rpm. From 587 to 690 kPa takes 44.8 s at idle, inside the handbook's two minutes. A full brake application uses 35 kPa and a light one 8 kPa. With the engine off, 11 full applications leave 828 − 385 = 443 kPa and the twelfth starts the spring brakes. Parked trucks keep 620 kPa, so a thief can drive at once.

Brakes build up over 0.5 s after the pedal moves and fade in 0.3 s. Full braking then gives 5.2 m/s² on dry road, 3.6 in rain and 1.6 on packed snow, unless `vehicle-handling-physics` supplies grip. From 60 mph the sums give 249 ft, just inside the standard's 250. Traffic today plans stops at 2.87 m/s² and looks 57 m ahead, which a rig on snow can't meet. There its driver plans 1.2 m/s² and stays under 40 km/h, since √(2 × 1.2 × 57) = 11.7 m/s. `guidance.before` lowers `desired` for this.

|From|Dry|Rain|Snow|
|---|---|---|---|
|50 km/h|22.0 m|30.2 m|63.7 m|
|80 km/h|53.0 m|74.1 m|159.9 m|
|100 km/h|81.1 m|114.1 m|248.1 m|

Spring brakes hold with 70 kN at the drive axles and 55 kN at the trailer. A full rig on a 20% hill needs 36,550 × 9.81 × 0.196 = 70.3 kN.

If the trailer comes loose or its red hose tears, its line empties in 0.4 s and its spring brakes lock. The tractor loses 60 kPa, chosen. If the yellow hose is torn only the trailer's foot brake is gone.

**Engine brake.** Three steps absorb 100, 200 and 300 kW at 2,100 rpm, in proportion to engine speed, chosen below the engine's own power, and the gearbox holds 1,500 to 2,100 rpm. It works with both pedals free, above 1,000 rpm, on the drive axles only. From 80 to 50 km/h on the flat the full step takes 17.7 s with 36,550 kg and 7.8 s with an empty van, against 82.8 and 56.4 s rolling free.

The sound fires three times for each turn of the engine, so at 1,600 rpm it is a rattle at 80 Hz. One truck in twelve has a straight pipe and is 18 dB louder. Drivers use it when they must lose 20 km/h or more from above 60 km/h, or on 3% and steeper downhill. They don't on streets posted at 50 km/h or less between 22:00 and 07:00.

**Folding.** The rig folds when the drive tires slide sideways, not by a script. With an empty van 6,313 kg on the drive axles hold 9.9 kN on packed snow at 0.16 grip. The full engine brake at 40 km/h gives up to 27 kN and the wheels lock. So traffic drivers switch it off when the road is snowy or wet below 2 °C. The player can still use it.

### Coupling and dropping a trailer

A tractor couples by backing. The lock closes when all of these hold:

|Condition|Value|
|---|---|
|sideways offset of kingpin from the plate's throat|at most 0.35 m, guided by the plate's flare|
|angle between tractor and trailer|at most 25°|
|height of the trailer's plate over the fifth wheel|between −0.05 and +0.10 m|
|closing speed|at most 1.5 m/s|
|other trailer on the pin or the jaws|none|

Limits are chosen. A trailer hit outside them is shoved.

The lock closes with a heavy clack and nothing jumps: a spring force pulls the last 0.35 m together over 0.25 s, and the joint is made when the points meet. Hoses and cable connect 0.4 s later, the trailer tank fills to 414 kPa in 3.0 s and its brakes let go with a hiss. The landing gear winds up in 2.0 s. The player's legs are powered, because coupling is instant in the reference game.

To drop the trailer, hold the key for 0.5 s. Standing still, the valve pops, the trailer's brakes lock, the legs come down in 2.0 s, the hoses fall and the jaws open. While driving the jaws open at once, without legs. The tractor pulls away, the nose falls 0.35 m onto the raised legs, and the trailer slides on them with sparks, its wheels locked. With 28,350 kg, 55 kN of brakes and 0.5 of friction under the 12,339 kg on the pin, it slows at (55 + 60.5) ÷ 28.35 = 4.07 m/s² and stops from 50 km/h after 23.7 m.

A trailer dropped at speed bends its legs when the fall is at more than 5 m/s forward. A tractor can pick it up if the nose is within the height limit, otherwise a tow truck may.

Traffic drivers step down, wind the legs for 45 s, pull the handle, handle the hoses and climb back, 90 s in all.

### Tracks and wide turns

The trailer's wheels run inside the front axle's path, in a Node run of a no-slip rig by:

|Front axle's path|`day-cab` + van|`sleeper` + van|`day-cab` + tanker|
|---|---|---|---|
|90° at 12 m radius|5.39 m|5.78 m|4.60 m|
|90° at 16 m radius|4.62 m|4.97 m|3.89 m|
|full circle at 20 m|5.02 m|5.53 m|3.92 m|

Today's lanes turn right on radii of 4 to 15 m, too tight for a rig. So its front axle leaves the lane by a `side` offset, moving out from 46 to 28 m before the join and returning after it. Against the curbs in `campus.json` the outer tires give:

|Turn|Without the swing|Swing out|Return begins and ends after|Clearance then|
|---|---|---|---|---|
|Westmount 13 to Father David Bauer 23, `day-cab` + van|0.92 m over the curb|2.0 m|12, 42 m|0.07 m|
|the same, `sleeper` + van|1.14 m over|2.4 m|12, 42 m|0.05 m|
|the same, tanker|0.42 m over|1.0 m|12, 42 m|0.08 m|
|Caroline 40 to Erb 35, `day-cab` + van|over by 1.29 m or more|2.6 m|8, 32 m|0.07 m|
|the same, `sleeper` + van|over by 1.30 m or more|2.8 m|8, 38 m|touching, 0.00 m|
|the same, tanker|over by 1.30 m or more|1.8 m|8, 32 m|0.07 m|
|Father David Bauer 23 to Caroline 39, `day-cab` + van|over by 1.30 m or more|3.6 m|4, 28 m|0.08 m|
|Caroline 38 to Erb 34, left|clear by 1.5 m|0|–|1.5 m|
|University 9 to Phillip 16, vans|over by 1.29 m or more|no swing up to 3.4 m helps|–|refused|

`turns.mjs` works out this table at build time for all 29 joins of today's 41 lanes and each rig, and for new junctions. Clearance must be at least 0.05 m. A sleeper that would touch gets a larger swing or loses the turn. A route planner asks the table. Every rig needs a `traffic.guidance` entry whose `after` names the next turn, because `lane.ts` clears it at each join. Otherwise `traffic.choose` draws from `traffic.rng` and picks turns a rig can't make. `traffic.spawn` draws from it too, so create the driver directly. At roundabouts the planner asks `truckFit` of [roundabouts](roundabouts.md) with a 5.875 m tractor wheelbase and 12.5 m trailer, easier than the 6.2 m that spec assumed.

Lanes 12 and 39, left of the first two turns, run the same way as the rig's. Before swinging a driver signals for 5 s, waits until the lane to the left is free for 25 m behind and, if the swing crosses the centre line, for 60 m of oncoming traffic. Turning speed is at most 3.0 m/s. Caroline at Erb is also an ION crossing without gates, 56 m wide in `rail-line.ts`, and cars ask about trains only at the stop line. A rig takes about 20 s to clear it at 3.0 m/s, so it enters only when no train is due for 25 s. The rig stands across its lane so that no car fits on its right. A bicycle or person between trailer and curb stops the turn, checked every 0.1 s. All chosen.

Following cars keep 1.3 m to the tail, as today.

### Backing

A path lists points for the front axle with the angles of both bodies. Drivers pull past, back at 1.0 m/s, and at 0.3 m/s for the last 3.0 m. The controller steers the trailer's bogie to the line, limits the angle between bodies to 45° and pulls forward up to 12 m when the bogie is more than 0.40 m off or the angle grows. After four pull-ups the driver leaves. Flashers and the reversing beep run throughout.

**Community centre dock.** The bay in `west-dock.ts` has its bumper faces at local v −32.197 and a sill at 9.80 m. The ground there is 8.67 m high, so the trailer floor at 8.67 + 1.226 = 9.90 m meets it with a step of 0.10 m that the dock plate covers. The west berth lies at local u −8.643. In Node a strip 2.9 m wide is free from the doors along Villages Road for 77 m, rising 5.5%. A docked `day-cab` + `dry-van`:

|Point|East, south|Ground|
|---|---|---|
|rear of trailer|−669.77, −198.89|8.67 m|
|kingpin|−676.74, −212.44|9.04 m|
|front axle|−678.61, −216.07|9.32 m|
|bumper|−679.19, −217.20|9.46 m|

The parked van leaves the trailer 1.0 m, the stair rail 0.35 m. From 30 m out backing takes 27 ÷ 1.0 + 3 ÷ 0.3 = 37 s.

**T&T lane.** A mapped lane 4.5 m wide runs 57.9 m behind the supermarket from (308.1, 777.3) to (263.2, 813.8). A Node search over solid objects, curbs, trees and marked stalls found a way for `day-cab` + `dry-van`: with the front axle at (341.8, 736.9), 141 m along lane 23 of Father David Bauer Drive, backwards over 94.4 m until the tail stands at (264.75, 812.54) and the front axle at (279.74, 800.35). The bodies' angle stays under 33° and steering under 26°. It leaves forwards on the same path. Whether the other end works is open; that search didn't finish. The sleeper was only tested on another path. The map shows no truck door, so the tail stop is chosen. Backing takes 91.4 + 10 = 101 s and blocks lane 23 for about 35 s, an estimate.

The bay's doors are drawn boxes today and don't open. At a dock with a sill the driver stops 10 m before it, walks back and hooks both doors open, 25 s. At a ground-level stop they open last.

### Loads

|Trailer|Loads|Behaviour|
|---|---|---|
|`dry-van`|pallets of boxes, 22 places|loose pallets slide above 0.5 g and can fall out of open doors|
|`reefer`|food pallets, unit running|the unit cycles, 6 minutes on and 4 off, and drips below it|
|`flatbed`|strapped lumber, steel beams or concrete pipe|straps hold to 0.8 g, then cargo comes off as solid bodies, at most 12|
|`fuel-tanker`|0, 50 or 95% full|sloshes|

Slosh is one hidden mass on a spring. It holds 40% of the liquid, swings with a period of 3.0 s fore and aft and 1.8 s sideways, up to 0.6 m, and does nothing under 5% or over 97% fill. A half-full tank so pushes once more after the stop.

A hole in the tank leaks 2 L/s for each bullet hole and 40 L/s for a tear. `damage-model` knows only car parts and no fuel or explosion, so register tank, tires, hoses and cooling unit as this item's parts. Until `vehicle-effects`, `fire-ignition-and-spread` and `explosions-and-blasts` ship, a leak shows a stream and wet patch and sends `spill` with litres and place, and a tank at 0 of 100 points only tears. With them spilled fuel burns, and a torn tank that meets flame burns for 8 s, then explodes.

### Lights and sounds

Head, signal, tail, brake and reverse lamps go through `vehicle-lights`, with five amber lamps on the cab roof. Trailers have amber side markers, red corner markers and three red lamps at the top rear, powered only when coupled. A dropped trailer shows only its red and white reflective strips at night.

|Cue|Clear until|Silent beyond|
|---|---|---|
|engine, pulling|60 m|350 m|
|engine brake, muffled and straight pipe|120, 300 m|600, 1,500 m|
|brake release, dryer spit, parking valve|20 m|90 m|
|coupling clack, legs, plate knock over bumps|30 m|140 m|
|nose sliding on the road|60 m|300 m|
|cooling unit|15 m|80 m|
|reversing beep|40 m|180 m|
|air horn|150 m|700 m|

Distances are chosen. Every short sound needs five real licensed recordings through `sound-asset-pipeline`, never the same twice in a row. Caption the large ones, such as "[Air brakes hiss]".

### Who drives where

`traffic-population-mix` says how many trucks use a road in an hour, this item which body each gets. Tractor-trailers take 55% of trucks on expressways, 15% on arterials and none elsewhere except for a delivery with an address there. The rest go to `box-trucks-and-moving-rentals`. University Avenue at 14:00 with 99 trucks gets 15 rigs an hour, Highway 8 1,469 of 2,671 trucks a day in each direction, and at 3:00 29 of 53. The shares are chosen.

|Draw|Expressway|Arterial|
|---|---|---|
|`sleeper`|60%|30%|
|`dry-van`, `reefer`, `flatbed`, `fuel-tanker`|55, 20, 15, 10%|55, 20, 15, 10%|
|empty trailer, bare tractor|25%, 2%|35%, 5%|

Draw from the trip's own ID with the seeded mixer, never from `Math.random` or `traffic.rng`. Until the mix item ships, one stand-in rig enters each through road every 4 minutes from 06:00 to 20:00, the rate above, and every 20 minutes otherwise.

**Stand-in deliveries.** Until `store-deliveries-and-restocking` or `goods-movement-truck-trips` registers an operator, one `day-cab` + `reefer` backs into the T&T lane from 05:30 to 06:15 every day except Sunday. One `day-cab` + `dry-van` uses the community centre's west berth from 08:00 to 08:40 on Tuesday and Thursday. The reefer comes down Westmount lane 13 into Father David Bauer lane 23, and leaves by lane 23 to Caroline Street. Times are chosen. A `reefer` tracks like a `dry-van`, whose axle points it shares.

### The player at the controls

E enters by the left or right door over two steps, 2.4 s, and leaves again. WASD drives. Space holds the spring brakes on both bodies; today it latches the car's brake. Click stays free for `shooting-and-gunplay`. Digits, today used only for open panels, the map and lifts, work the truck.

|Key|Use|
|---|---|
|1, held 0.5 s|drop the trailer, or lock onto one that touches the plate|
|2|engine brake: off, step 1, 2, 3|
|3|trailer doors or tanker valve, standing still beside no wall|

W and S change direction by themselves at under 0.5 m/s, so one key backs the rig. "1 Drop trailer" shows for 4 s at the first entry of the day. Touch players get three round buttons. The chase camera stands 18 m back with a trailer and 10 m without, against 7.15 m today, and its middle lies 5 m behind the tractor. When backing it rises by 3 m. Walls of the player's own rig carry `camera` false, or its trailer would stop the camera.

## States and edge cases

**States.** A tractor is `parked`, `driving`, `turning-wide`, `backing`, `docked`, `taken` or `wrecked`. A trailer is `coupled`, `standing` on its legs, `nose-down`, `sliding`, `docked` or `wrecked`. The pair is `free`, `locking`, `locked` or `broken`. A rig on a slope above 8% keeps its trailer, with one click of the valve.

**Interruption.** If the player leaves the cab while the legs move, they finish. If the driver is pulled out while backing, the spring brakes lock within 0.5 s. When a thief drives off docked, doors swing and loose pallets fall.

**Both bodies in every collision.**

- A car that runs under the trailer's side hits frame, legs and tires and stops at its roof. The space is 1.1 m high.
- A rear guard at 0.50 m stops a car at the tail. The rig gets the impulse too.
- A trailer hit while coupled turns the tractor through the pin.
- Trailer against wall, pole or curb stops or drags the whole rig.
- Dock bumpers take contact at up to 0.7 m/s without damage, because `damage-model` counts nothing under 0.75. At 2.0 m/s its formula gives 16 points before material, so 8 to the metal trailer and 4 to a steel or masonry wall. `registerDock` registers the wall part.
- A person between trailer and dock stops a traffic driver within 0.5 s. A person hit by the player's rig is pushed or falls by `physics-and-ragdoll`, also under the trailer.

**Low bridges.** Under 4.25 m a planner refuses vans, reefers and sleepers. A player who tries hits the roof edge.

**Blocked ways.** A path blocked for 20 s makes a backing driver honk, wait, and after 120 s pull out and leave with `missed: blocked`. At a closed turn a rig drives on straight and asks for a new route. If none exists it leaves the world at the end of its lane, never in view.

**Emergency vehicles.** Once `yielding-to-emergency-vehicles` sends its request, a rig in a lane slows and moves right by 0.4 m. In a wide turn it finishes first.

**Late results.** A dock release, load change or route for a trailer that is gone, taken or coupled elsewhere changes nothing and returns `stale`. A second request to couple the same pin returns `in-use`.

**Damage.** A tire takes 25 points, and a blown one drops its corner by 0.12 m and pulls the rig sideways. A torn hose locks the trailer. A holed cooling unit stops.

**Areas that load and unload.** Tractor and trailer enter and leave the simulation together, with poses, articulation, pressure and load. `physics.regions` already suspends joined bodies as one and waits for their pages. A standing trailer comes back within 0.05 m.

**Missing models.** A failed setup stops every feature and the map. So load models after setup, catch each error, and retry after 30 s, at most three times. Until then the trip stays `substituted`.

**Restart and stop.** Stopping removes joints first, then bodies, models, sounds, paths, prompts and listeners. Unknown IDs or rows in a save are ignored with one report.

**Saving.** Save units that differ from their plan: taken or dropped tractors and trailers, both poses, pressure, load, legs, doors, damage and the pair. This item alone saves the pair. Give its bodies no `persistenceOwner`: the physics service would then restore the joint too, and the second call fails with `duplicate joint`. Restore both bodies first, then the joint. `city-state.ts` drops taken cars whose key starts with `driver/`, so a taken tractor gets a key such as `semi/12`. At most 40 units × 260 bytes = 10,400 bytes, both chosen. Allow 12,000. A dropped trailer in a lane is taken away after 24 unseen hours of game time.

## Interfaces

### Files and start

Put code in `src/things/semi-trucks-and-trailers/` with `thing.ts`, `index.ts`, `rows.ts`, `rig.ts` (two bodies and pin), `air.ts`, `engine.ts`, `couple.ts`, `turns.ts`, `backing.ts`, `loads.ts`, `traffic.ts`, `docks.ts`, `controls.ts`, `lab.ts` and tests. Put Blender recipes, `turns.mjs`, `docks.mjs` and `audit.mjs` in `tools/things/semi-trucks-and-trailers/` and exports in `public/assets/things/semi-trucks-and-trailers/`. Require `physics-and-ragdoll`, `navigation`, `world-streaming`, `offscreen-city-simulation`, `environment-state`, `surface-weather-layer`, `damage-model`, `resident-model`, `asset-pipeline`, `material-library`, `sign-face-generator`, `audio-system`, `sound-asset-pipeline`, `subtitles-and-captions`, `localized-text-system`, `touch-hud-layout`, `interaction-arbitration`, `save-state` and `game-clock`, which all exist.

### What other items call

`FreightRigs` exposes:

- `list(filter)`, `read(id)`. Immutable records with ID, row, livery, plate, owner, pose, state, partner, pressure, load and `slip`, how close the drive tires are to sliding from 0 to 1.
- `spawn(request)` with tractor row, trailer row or none, livery, load, pose or lane and metre. `retire(id, reason)`.
- `registerOperator(owner)`, `lease(owner, request)`, `command(lease, control, value)`, `release(lease)`. Controls are `follow`, `dock`, `undock`, `couple`, `drop`, `doors` and `park`. Answers are `ok`, `in-use`, `none`, `reach`, `angle`, `height`, `fast`, `blocked`, `refused`, `unbuilt`, `stale` or `unknown`.
- `turn(from, to, rig)` returns fit, swing and clearance. `profile(rig)` returns the values for `truckFit`.
- `docks(filter)` and `registerDock(record)`. A dock has ID, address, stop point, heading, sill height or `ground`, free length ahead, path, source and state.
- `cargo(id)` with places, mass, contents, owner and two sockets: `bay` for goods and `tracker` for a hidden GPS unit. `setLoad(id, items)` moves axle loads.
- `on(kind, fn)` for `coupled`, `dropped`, `broken`, `docked`, `left`, `taken`, `engine-brake`, `brake-release`, `jackknife`, `rollover`, `spill` and `missed`. Unknown kinds throw. An error in one listener stops no other, and a listener with long work must queue it. `jackknife` fires when the angle passes 60° above 5 m/s.

### Services it uses

- `vehicle-framework`: one definition for each unit, zero seats for a trailer, coupling sockets, legs and doors as equipment, and the pair in its attachment graph. Until then use `rows.ts` and the changes below.
- `fictional-vehicle-makes` and `vehicle-catalogue`: makes, badges, prices and theft appeal by row key. Until then use the names under Art direction.
- `vehicle-handling-physics`: call `register` for both rows. The tractor row takes `wb` 4.425 or 5.875, `front` 0.561 or 0.542, `h` 1.0, `R` 0.50, `μ` 0.74, `brake` 0.53, `CdA` 6.0, `gov` 105, `diesel`, the gears above, `lock` 42 and `rack` 0.35. A trailer row has no drive and no steering. Pin load goes in through `setLoads`, whose limit of 40% of the row's mass must rise to 180% for these rows, since the full tanker presses with 5,753 + 17,043 − 8,200 = 14,596 kg on an 8,200 kg tractor. That spec reads four wheels; the trailer's row needs two.
- `traffic-driver-ai`: `registerProfile` for following gaps of 3.0 s at speed, `registerBehaviour` for wide turns and backing. Until then use `guidance` in `traffic.ts`.
- `resident-model`: one driver through `residentSpawn` for each rig, with resident ID 800,000 plus the driver ID.

### What dependents receive

- `goods-movement-truck-trips`: operator, turn table, docks, parked size of 23.0 × 3.6 m for overnight stops, cargo, `slip` and `jackknife`.
- `store-deliveries-and-restocking`: dock events, doors, cargo places to empty by hand, the reefer's temperature and the two stand-in schedules to replace.
- `manufacturing-and-warehouse-workers`: open doors, floor height, the 2 × 11 pallet grid, a brakes-locked flag, and `left` before the rig moves.
- `heist-warehouse-truck`: loaded rigs at docks with owner, `tracker`, `taken`, and cargo that stays when tractors are swapped.
- `ambience-freeway-corridors`: `engine-brake` and `brake-release` with place, step, muffler and engine speed, live positions and axle count.
- `north-waterloo-business-parks`: rows, `registerDock`, standing trailers and `profile`.
- `trailers-and-towing`: `couple.ts`. `truck-route-and-load-signs` and `freeway-traffic-volumes` feed the planner.

### Changes to existing code

- `traffic.ts` and `physics-and-ragdoll/lane.ts`: the optional `side` value on `Driver` planned by [waste-collection-trucks](waste-collection-trucks.md), here up to 3.6 m. A rig follows the lane with its front axle.
- `traffic.ts`: a second body on a driver. `follow`, `avoid`, `yieldMerge`, `parkDistant`, crossings and junction reservations must see the whole rig. Take the fixed 8.1 and 14.1 m around a join from the outline. `yieldWalk` must look across the full 2.6 m and the space beside the trailer.
- `src/junctions.ts`: its sweep uses a car's 2.558 × 1.026 m half size and frees the junction 0.59 m after the front unit passes, while 15 m of trailer still stand in it. Take both from the outline.
- Files that know only car bodies: `traffic.ts`, `road-contact.ts`, `connections.ts`, `cabins.ts`, `driver-contact.ts`, `driving.ts`, `stalls.ts`, `motors.ts`, and in `src/things/` `world-streaming/local.ts`, `perception/population.ts` and `cabins.ts`, `surface-weather-layer/vehicles.ts`, `junction-control-and-signal-timing/adapters.ts`, `offscreen-city-simulation/route.ts`, `night-light-rendering/vehicles.ts` and `physics-and-ragdoll/cars.ts`, `wheels.ts`, `road.ts` and `car-lab.ts`. Use the reader `outline.ts` planned by [police-vehicle-fleet](police-vehicle-fleet.md), returning a list of outlines.
- `physics-and-ragdoll/cars.ts`, `wheels.ts` and `road.ts`: two or four contacts, tire radius (0.34 m today), the reach for parked cars (2.9 m) and for supports around a body's middle (2.1 m) from the row. `Cars` keys its rows by car, so the trailer registers its own. Call `setMass` when a load changes by 100 kg.
- `cabins.ts` and `driving.ts`: entry works only within 2.41 m of a car's middle. Take doors and exits from the row.
- `west-dock.ts`: the two doors open and register as docks. 
- `driving.ts` sets the camera distance on entry and `camera.ts` limits zoom to 7.2 m; both take the row's. `input.ts` passes digits 1 to 3 to the rig and keeps 1 held. `touch-hud-layout/layout.ts` has nine fixed roles, so add three and let `solve` place them. `main.ts` gets a `semiLab` getter on `walk`.
- Driver IDs for stand-in rigs run from 130,000 to 130,999, clear of plows and garbage trucks.
- Run `tests/traffic.test.mjs`, `traffic-clock.test.mjs`, `response.test.mjs`, `junction-control-and-signal-timing.test.mjs`, and `cars.test.mjs` and `physics.test.mjs` beside the physics code. `Traffic.advance` copies car motion for plain Node tests and needs the outline too.

### Lab

`walk.semiLab` doesn't exist yet. It will exist only on localhost with `?qa`, and each milestone adds calls:

- 1: `reset(options)` fixes the seed and removes other cars and rigs unless `traffic` is true. `step(seconds)` advances 60 ticks a second. `rig(tractor, trailer, options)` takes load, pose of the front axle, or lane and metre, speed and pressure. `model(name, pose)`, `drive(rig, points, speed)`, `pedals(rig, {throttle, brake, steer, engineBrake})`, `car(pose or lane, metre)`, `surface(kind)`, `read(rig)`, `sounds()`, `failNext(kind)`, `view([east, above, south], [east, above, south], fov)` with heights over the ground at each point, and `dispose()`.
- 2: `trailer(row, pose)`, `obstacle(pose, size)`. 3: `air(rig, kPa)`.
- 4: `actor(name, rig)`, `press(actor, key, seconds)`, `until(event, limit)`.
- 5: `person(pose)`, `tracks(rig)` with the closest wheel to any curb, `train(seconds)` until the next one at Caroline.
- 8: `hole(rig, kind)` for `bullet` or `tear`. 10: `skip(hours)` through `game-clock`, `detail(level)`.

## Coverage

**Kitchener truck routes.** The layer has 241.7 km in 882 rows. 203.7 km are open all day: arterial 101.8, expressway and highway 47.9, ramp 26.9, collector 14.5, freeway 9.4, roundabout 2.6 and local 0.5 km. 38.0 km are open only from 7:00 to 19:00. By direction Highway 401 has 4.74 and 4.71 km, Highway 8 7.51 and 7.47, the Conestoga Parkway 8.04 and 7.95 as Highway 7/8 and 4.89 and 4.56 as Highway 85, Manitou Drive 2.30 and Huron Road 4.32 km open all day. No such layer was found for the City of Waterloo. Its arterials count as open.

**Docks.** OpenStreetMap has 39 in the box, some outside both cities. A cluster of 13 stands east of Northfield Drive around (1,250, −3,100), and five near (8310, 4988) in Kitchener. Many real docks are missing. `docks.mjs` prints all and adds the truck doors that `warehouses-and-plants`, `service-lanes-and-loading` and the shop items build, and every grocery and big-box store gets a dock or a reason.

**Today's map.** University Avenue, Westmount Road, Columbia Street and Erb Street carry rigs through, with Caroline Street between Erb and Father David Bauer Drive. Docks are the community centre and T&T. [OpenStreetMap's](https://www.openstreetmap.org/node/1924311223) points at Carl Pollock Hall, Engineering 3 and Biology lie on campus lanes 5.6 m wide. No rig goes there, because the traffic mix closes Ring Road to trucks. The Shell station at Westmount Road is listed without a path yet.

`node tools/things/semi-trucks-and-trailers/audit.mjs` lists every truck-route row, dock, join with fit, swing and clearance for each rig, and place named in the wishlist entry as `live`, `waiting for streets`, or `refused` with the reason. New parts must turn live without new code.

## Art direction

**Shapes.** Tractors have a sloped hood, tall grille, round tanks and steps on both sides, twin mirrors and a greasy fifth wheel. The sleeper has a high rounded roof, the day cab a flat back wall with an exhaust stack. Vans have corner posts, rivets at 0.15 m, a wooden floor and four lock bars, half of them side skirts. The reefer is smooth. The flatbed shows frame, winches and stake pockets.

**Names.** All are invented and temporary until `fictional-vehicle-makes`. Check each against Ontario business names.

|Kind|Name|Look|
|---|---|---|
|day-cab make|GRANVOLD|square badge with a bar|
|sleeper make|HARROWAY|three slanted lines|
|carrier, vans|BRANT RIDGE FREIGHT|white tractor, white box, dark blue #1F3F6E stripe|
|carrier, food|GREYWICK COLD LINES|dark green #234B3A tractor, white box with a green wave|
|carrier, flatbeds|PELL AND DRAKE|red #9E2B25 tractor, black flatbed|
|carrier, fuel|OTTERBURN TANK LINES|cream #E9E2CF tractor with orange #D2691E line, bare tank|
|owner-drivers|small names such as "R. Vogel Trucking"|one of eight paints|

30% of vans are plain white. Unit numbers 0.15 m high stand on cab, nose and tail. Plates from `ontario-licence-plates` sit on the tractor's front and the trailer's tail. Tankers carry freshly drawn diamond placards with flame and number 1203. No real mark may appear.

**Wear.** Road film rises to 1.2 m, thicker at the tail, and salt whitens it from December to March through `surface-weather-layer`. Corners are scraped. Roughness is 0.30 for paint, 0.18 for polished tank and wheels, 0.45 for bare rail and 0.85 for rubber, all chosen.

**Inside.** Two air seats that bob, a wide wheel, yellow and red brake valves, true gauges for speed, engine and tanks, and in the sleeper a bunk.

**Budgets.**

|Model|Triangles near, middle, far|Colour draws|
|---|---|---|
|tractor|48,000 / 16,000 / 4,000|24 / 12 / 6|
|trailer|20,000 / 7,000 / 1,800|12 / 6 / 3|

All models share four 2048² and six 1024² maps, 4 × 5.592 + 6 × 1.398 = 30.76 MB in BC7 or ASTC 4×4, or 123.0 MB until a compressed upload works. The worst planned view has 3 rigs near, 3 middle and 6 far: 307,800 triangles and 216 draws. Allow 0.20 ms of update time for each rig with full physics, at most four at once, and 0.02 ms for each guided one. Both are chosen; nothing has been timed. `islands.ts` stops splitting the city's bodies into groups while any joint or torque is active, and bodies of several boxes skip the fast road path in `space.ts`. So milestone 2 must first time one rig among 40 moving cars and, if needed, let joined pairs form their own group. 

## Milestones

```json
[
  {"title":"Day-cab tractor on the road with its own lamps, engine and hiss","goal":"Build the bare day-cab tractor in real size and mass and drive one along Columbia Street with engine, gears and air sounds."},
  {"title":"A dry van that follows on its kingpin","goal":"Add the dry van as a second body with roll support and its own contacts, tracking inside the tractor's path, and time the solver with it."},
  {"title":"Air pressure, spring brakes and the rattling engine brake","goal":"Run both tanks, warning, spring brakes and stopping distances, and the three steps of the engine brake with sound and driver rules."},
  {"title":"Dropping a trailer and backing under another","goal":"Let the player enter, drive, hold one key to drop the trailer standing or rolling, and couple again by backing, with the longer camera."},
  {"title":"Wide turns that keep the trailer off the curb","goal":"Compute swing and clearance for every join, let drivers move out, block the lane and watch for people, and refuse turns that cannot fit."},
  {"title":"Backing into the campus dock and the grocery lane","goal":"Back rigs along checked paths to the community centre's west berth and behind the supermarket, open doors, wait, and leave."},
  {"title":"Sleeper tractor and refrigerated trailer","goal":"Build the high-roof sleeper with its bunk and the refrigerated trailer with its running unit, and give the food carrier its early store delivery."},
  {"title":"Flatbed with strapped cargo and a tanker that sloshes","goal":"Build both trailers with lumber, beams, pipe and liquid loads that shift, fall and leak, and burn once fire exists."},
  {"title":"Folding, rolling over, crashing and stealing","goal":"Make rigs jackknife on snow, tip in fast bends and break apart in crashes, and hand stolen loads and events to other items."},
  {"title":"Rigs in ordinary traffic, saving, detail and both cities covered","goal":"Give truck trips their bodies, save taken and dropped units, pass the detail and speed checks, and audit every route, dock and named place."}
]
```

## Acceptance checks

### Setup for every check

None of these checks has been run, and none can be set up today: rigs and `semiLab` come with the milestone named. The harness and the other `walk` calls exist. Expected values are worked out from code, data and the sources above.

Use the capture harness on Ralph at 960 × 540, scale 1, with fresh storage and `seed` 411. D sets the case fields `when` to `2026-10-14T10:00:00-04:00` and `sky` to Clear. N sets `2026-10-14T20:00:00-04:00` and Clear. R sets D's time and `sky` to Rain. Wait for `body.ready` and `walk.things.ready`, call `walk.freeze()` and await `walk.streaming.drain()`. Then call `walk.semiLab.reset()`, set `walk.chase.distance` to 2.7 and await `walk.go(east, south, yaw, pitch)`. Move time only with the lab. For each picture call `walk.update(0, true)`, then `walk.render()`, or `view`. Yaw 0 looks north, positive pitch down.

LOT is open asphalt around (20, −945), clear in Node from x −20 to 60 and z −970 to −907, with ground between 7.5 and 8.7 m. A rig in LOT stands along z −952 facing east, front axle at (38.73, −952), so the `day-cab`'s bumper is at x 40.00 and its van's tail at 19.42. RUN is lane 3 of Columbia Street West eastward from (−1309.12, −48.95) at yaw −1.1157, clear for 1,100 m with grades up to 3.6%. In Node all points below are free. No pose was seen.

|Name|`walk.go` values|Shows|
|---|---|---|
|LEFT|36, −961, 3.1416, 0.06|tractor's left side|
|RIGHT|30, −943, 0, 0.06|gap and landing gear|
|FRONT|46, −946, 0.862, 0.06|grille|
|REAR|12, −946, −0.927, 0.06|doors and lamps|
|CAROLINE|1330, 620, −1.920, 0.06|inside corner at Erb|
|BAUER|262, 836, 0.519, 0.06|inside corner at Westmount|
|WALK|−678.10, −203.38, −2.065, 0.10|campus dock's walk|
|BAY|−672.92, −219.54, 2.923, 0.06|docked rig's left side|
|SHOP|270, 801, −2.519, 0.06|trailer's side|
|TAIL|258.6, 817.6, −0.878, 0.06|trailer's doors|

LOT-WIDE is `view([46, 10, -930], [30, 2, -952], 60)`. CORNER-WIDE is `view([1322, 24, 612], [1340, 0, 626], 65)`. DOCK-WIDE is `view([-655, 16, -228], [-674, 2, -207], 60)`. SHOP-WIDE is `view([262, 18, 783], [290, 1, 792], 65)`.

1. Milestone 1, player view. D. `rig('day-cab', null)` in LOT. Take LEFT, RIGHT, FRONT and REAR. Find a white tractor with sloped hood, steps, tanks and an open fifth wheel, "BRANT RIDGE FREIGHT" readable from 3 m, and no real mark. Beside `public/assets/utility.glb`, placed with `model`, materials match.
2. Milestone 1, wide view and size. D, LOT-WIDE. The model measures 7.243 × 2.440 × 3.030 m without mirrors. Axles stand at z −2.351, +1.426 and +2.721 m, each within 0.01 m, and ten tires touch the ground within 0.02 m. `outline.ts` returns the same length and 8,200 kg to followers and solver.
3. Milestone 1, live drive and edge case. D, RUN. Full throttle from rest on lane 3 with `traffic` false. In a Node test on flat ground the tractor reaches 50 km/h in 10.4 s and 80 km/h in 16.0 s, within 5%. The engine never passes 2,100 rpm, throttle never exceeds 105 km/h, and shifts are heard. After `failNext('load')` no tractor, shadow or invisible body appears, and other features keep running.
4. Milestone 2, player view. D, `rig('day-cab', 'dry-van')` in LOT. Take LEFT, RIGHT and REAR, then N and REAR again. The gap from cab to van is 1.211 m within 0.02 m, hoses hang in it, and the plate rests on the fifth wheel without a slit. At night three red lamps shine at the top, and strips glow in a `car`'s headlights.
5. Milestone 2, wide view and tracking. D, LOT-WIDE. Place the rig straight with the front axle at (10, −960) facing east. `drive` it at 2 m/s to (25, −960), through a 90° right arc of 16.0 m radius around (25, −944), and on to (41, −906). The bogie's middle comes no nearer than 16.00 − 4.62 = 11.38 m to the arc's centre and the greatest angle is 36.8°, within 0.15 m and 2°. In Node repeat for the rest of the table.
6. Milestone 2, forces and edge case. In a Node test the static loads equal those under Axle loads, empty and with 22,000 kg, within 2%. Lift the trailer's right wheels by 0.10 m. It leans, the tractor less, and the pin stays closed within 0.01 m. In the game a car hits the van's side at 10 m/s. Trailer and tractor move, the car is dented and thrown back, and the pin holds. Left alone, the rig sleeps within 5 s and `read` shows no pose change afterwards.
7. Milestone 3, player view. D, RUN, 22,000 kg, brake fully from 50 km/h. On flat road in Node, with this item's own grip for each surface, it stops in 22.0 m dry, 30.2 m in rain and 63.7 m on snow, within 3%. In the game correct for the slope. The cab's gauges fall by 35 kPa. Release gives one hiss.
8. Milestone 3, air and wide view. D, LOT-WIDE, engine off, 828 kPa. After 11 full applications the tank shows 443 kPa, lamp and buzzer are on, and wheels still turn. The twelfth gives 408 kPa and the spring brakes bite. Start the engine at idle. From 587 to 690 kPa takes 44.8 s within 1 s. At 828 the dryer spits once and the compressor stops.
9. Milestone 3, engine brake and edge cases. In Node on flat road step 3 takes a 36,550 kg rig from 80 to 50 km/h in 17.7 s and an empty one in 7.8 s, within 5%. In the game `sounds()` shows the rattle only with both pedals free above 1,000 rpm, at three pulses for each turn. A driver on a 50 km/h street at 23:00 doesn't use it. On `surface('snow')` a traffic driver switches it off, stays under 40 km/h and stops at a red signal. A listener must hear a heavy diesel without loop or click.
10. Milestone 4, player view of dropping. D, LOT, RIGHT. With an `actor` in a standing empty rig, `press` 1 for 0.3 s: nothing happens. Press it for 0.5 s. The valve pops, legs touch the ground after 2.0 s, hoses are down and the jaws open. Drive 6 m ahead. The van stands level within 0.5°, dark except for strips, and a car at 2 m/s moves it less than 0.2 m.
11. Milestone 4, wide view of coupling and limits. Continue with LOT-WIDE and back at 1.0 m/s. The lock closes with one clack, no body jumps more than 0.05 m in a frame, brakes let go after 0.4 + 3.0 s and legs are up. In a Node test offsets of 0.34 and 0.36 m, angles of 24° and 26°, heights of +0.09 and +0.11 m and speeds of 1.4 and 1.6 m/s are accepted and refused in that order, with `reach`, `angle`, `height` and `fast`. A second tractor on the same pin gets `in-use`.
12. Milestone 4, edge case while rolling. D, RUN, 22,000 kg at 50 km/h, a `car` 40 m behind. Hold 1. The nose drops onto the legs, sparks fly, and on flat Node road the trailer needs v² ÷ (2 × 4.07) from the moment legs and locked wheels both drag, 23.7 m at 50 km/h, within 15%. The car brakes or stops at the tail guard. The tractor loses 60 kPa and drives on. Picture it from behind.
13. Milestone 5, player view of a wide turn. D, CAROLINE. `rig` `day-cab` + `dry-van` on lane 40 at 590 m at 8 m/s, whose lane ends at 672.77 m, and let it turn into Erb lane 35. It signals, moves 2.6 m left between 46 and 28 m before the join, obeys signal and train at the stop line 24 m before it, and turns at up to 3.0 m/s. Picture the largest angle. No wheel crosses the curb and `tracks` gives at least 0.05 m where Node gives 0.07 m.
14. Milestone 5, wide view and table. CORNER-WIDE during the same turn with `traffic` on. No car enters the space on its right, no body overlaps, and cross traffic waits until the trailer's tail has left the junction. After `train(15)` the rig waits at the line. The turn test in Node lists 29 joins for each rig and gives the table's swings and clearances within 0.05 m. University 9 to Phillip 16 is `refused` for both vans. The sleeper's 0.00 m from 40 to 35 leads to a larger swing or a refusal.
15. Milestone 5, edge case with a person. D, BAUER. `day-cab` + `dry-van` from lane 13 at 540 m into lane 23, whose join is at 611.83 m. A `person` stands on the road in the closing space beside the trailer at the largest angle. The rig stops within 0.5 s and before contact, and goes on 1.0 s after they leave. Repeat with a `car` 15 m behind in lane 12, which runs the same way. The swing of 2.0 m waits until it has passed. Then start on lane 23 at 765 m for Caroline 39, joined at 847.21 m, with an oncoming `car` on lane 22 at 50 m. The swing of 3.6 m starts only when it is by.
16. Milestone 6, player view of the campus dock. D with `when` `2026-10-13T08:00:00-04:00`, a Tuesday. Place the rig 30 m ahead of the dock on its line, kingpin at (−690.47, −239.12), and command `dock`. Take WALK, BAY and DOCK-WIDE at rest. The tail touches the bumpers at (−669.77, −198.89) within 0.10 m, the step to the sill is 0.10 m within 0.05 m, both doors are hooked open and the van in the east berth keeps at least 0.8 m. Backing takes 37 s within 6 s, without the 25 s for the doors.
17. Milestone 6, wide view of the grocery lane. D, `traffic` on. `rig` on lane 23 with its front axle at 141 m, `dock` at T&T. Take SHOP and TAIL at rest, and SHOP-WIDE while the angle is largest. The tail stands at (264.75, 812.54) within 0.40 m, no wheel, tree, stall or wall is touched and the angle stays below 40°. Backing takes 101 s within 15 s. Cars on lane 23 wait at least 1.3 m behind, then go on. `undock` leads forwards into lane 23.
18. Milestone 6, edge cases. A `person` steps behind the trailer at 5 m from the campus dock. It stops within 0.5 s without contact. An `obstacle` on the path for 120 s ends in `missed: blocked`, and the rig drives away. Pull the driver out while backing. The spring brakes hold within 0.5 s. At 2.0 m/s against the bumpers the trailer loses 8 points and the wall 4, at 0.7 m/s neither loses any, and the pin holds in both.
19. Milestone 7, player view. D, `rig('sleeper', 'reefer')` in LOT with the bumper at x 40.00. Take LEFT, FRONT and one from the driver's seat with the bunk. "GREYWICK COLD LINES" is readable. The unit hums for 6 minutes and rests for 4, and drips below it.
20. Milestone 7, wide view and edge case. LOT-WIDE. The rig is 22.035 m long and 4.115 m high, within 0.02 m, under 23.0 and 4.15 m. Turn the tractor 90° to the trailer both ways. The unit clears the cab by at least 0.40 m. Then load a case with `when` `2026-10-14T05:20:00-04:00`, a Wednesday, with `traffic` on, player at SHOP, and step to 06:20. One food rig comes, stands by 05:35 and leaves after 06:15. On Sunday 18 October none comes.
21. Milestone 8, player view. D, LOT, `rig('sleeper', 'flatbed')` with lumber, then `rig('day-cab', 'fuel-tanker')` at 95%. Take LEFT, RIGHT and REAR of each. Straps lie tight, the tank mirrors the lot, and placards show the flame and 1203. Rigs are 20.663 and 17.995 m long within 0.02 m.
22. Milestone 8, wide view and edge cases. LOT-WIDE. Brake the half-full tanker from 30 km/h. The load pushes the rig forward again within 3 s, and the full or empty tanker does so by less than a third of that. In a Node test hold the lumber trailer and push its load sideways at 0.9 g. At most 12 pieces come off, each a solid body. At 0.7 g none does. After `hole(rig, 'bullet')`, since the game has no bullets yet, 20 L leak in 10 s, `spill` reports them and nothing burns. The full tanker weighs 39,321 kg with 17,043 kg on the drive axles, within 2%.
23. Milestone 9, player view of folding. D with `surface('snow')`, LOT. Drive an empty `day-cab` + `dry-van` at 40 km/h eastward from (−15, −940), steer 10° and set engine brake 3. This item's tire model makes the drive wheels slide, the angle passes 60° and `jackknife` fires once. Nose and cab stop each other without overlap. With the engine brake off and a light brake it stays below 25°. Take the chase camera's picture.
24. Milestone 9, wide view of rollover and break. LOT-WIDE. In Node a loaded van in a steady circle of 20 m stays upright at 7.5 m/s, 0.29 g, and tips at 9.5 m/s, 0.46 g. Drive the second case in the game. The trailer tips, the tractor follows, and nothing jitters after 5 s. Hit a wall at 25 m/s with 22,000 kg. The pin breaks once with `broken`, the trailer's brakes lock and all bodies come to rest. Retiring another rig sends no `broken`.
25. Milestone 9, theft and edge case. N. `rig` the pair docked at the campus and unlocked, then `walk.go(-680.11, -214.72, -2.065, 0)`, free in Node beside the left door. Enter with E over the steps. `taken` fires once with owner and cargo, one car theft reaches `city.state`, and `tracker` moves with the trailer. Drive off. The open doors swing, nothing sticks to the dock, and a late `dock` answer returns `stale`. Drop the trailer, couple it to a second tractor and read the same cargo.
26. Milestone 10, ordinary traffic. D with `when` `2026-01-20T14:00:00-05:00` and the traffic mix, or its stand-in rate. Over one lab hour at University Avenue 15 rigs pass within 3, none `substituted`. Take `walk.go(545.6, -283.2, -1.5776, 0.08)` when one passes. Two runs give the same rigs. None enters Ring Road or a refused turn, overlaps a body or runs a signal.
27. Milestone 10, save, skip and restart. Drop a loaded van in LOT and leave a taken tractor on RUN. Save with `walk.things.flush`, reload with the same storage in a script of its own, and read both. They stand within 0.05 m with the same load, pressure, doors and plates, and a coupled pair is joined again by one joint without a jump. The save is under 12,000 bytes. `skip(1)` and four times `skip(0.25)` give the same docks and schedule. After `walk.things.stop` and `restart` twice no joint, body, sound or model is left over.
28. Milestone 10, near and far. D, N and R, light frozen, all six models, coupled and folded to 45°, from side, rear and above. Compare full detail with each reduced level from the same camera at the planned switching distances and at half and double those. No colour value may differ by more than 1 of 255, or that distance keeps full detail. A rig that changes level while turning doesn't jump or open a gap at the pin.
29. Milestone 10, speed and memory. On Ralph time with `Performance.prototype.now.call(performance)`, because the harness replaces `performance.now`. Take 20 groups of 30 updates, drop the first and use the median. The baseline is the same view without rigs. Each full rig adds at most 0.20 ms and each guided one 0.02 ms. A view with 3 near, 3 middle and 6 far rigs draws at most 307,800 triangles and 216 truck draws, plus any extra from check 28. Textures take 30.76 MB compressed.
30. Milestone 10, coverage. Run the audit command. It lists 882 route rows with 203.7 km open all day, 39 mapped docks and the two live ones, 29 joins for each rig, and Highways 401 and 8, the Conestoga Parkway, Northfield Drive, Huron Business Park, Manitou Drive and each grocery and big-box store with state and reason. Then a test street with one join and one dock makes both `live` without new code.

## Out of scope

- Straight trucks and cube vans belong to `box-trucks-and-moving-rentals`, garbage trucks to `waste-collection-trucks`.
- Boat, utility and camper trailers on tow balls belong to `trailers-and-towing`.
- Freight purposes, regional routes, dock queues, overnight parking and crash closures belong to `goods-movement-truck-trips`, and stocking to `store-deliveries-and-restocking`.
- New dock buildings and yards belong to `service-lanes-and-loading`, `warehouses-and-plants` and the business park items, freeway roads and counts to `highway-401-kitchener-edge`, `freeway-traffic-volumes` and `highway-and-merging`.
- Double trailers, car carriers, containers, oversize loads, licences and weigh stations are left out. Heist, police, resale and recovery have their own items.
