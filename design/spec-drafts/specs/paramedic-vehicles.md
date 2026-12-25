# Ambulances and paramedic response vehicles

## Summary

This item builds all 87 vehicles of the Region of Waterloo's paramedic service: 62 ambulances, 5 supervisor SUVs, 4 first-response SUVs and 16 support vehicles. An ambulance has a rear box that people can enter, a powered stretcher that locks to the floor, belts, oxygen, work lights and working doors. Every vehicle is a numbered unit that remembers its damage, fuel and place. Ambulances follow the published shift plan and stand at stations in both cities and at both Kitchener hospitals. Station 02 at 90 Westmount Road North is on the game map, so the first milestone puts two ambulances on its driveway. Calls, treatment, crews, flash patterns and sirens belong to other items. None of this exists as code yet.

## References

I read these sources on 23 and 24 December 2026. I have not run the game, a browser or Blender. Statements about the game come from its code, its data or parts of it run in Node. Sizes read from photographs are good to about 15%.

**The real service**

- [Region of Waterloo, About paramedic services](https://www.regionofwaterloo.ca/programs-and-services/emergency-services-and-preparedness/ambulance-and-paramedic-services/about-us/), 2026. It lists the 87 vehicles by group and counts 13 stations.
- [Paramedic Services Master Plan 2026 to 2035](https://www.regionofwaterloo.ca/media/gwedcb04/paramedic-services-master-plan-2026-to-2035-final-report.pdf), 22 July 2025. Take the shifts (Figure 2-5) and busy share (Figure 2-6, read by eye) for each hour, the two hubs, the North and South split, the hospital and call times, and the calls started from each station (Appendix A13).
- [Region of Waterloo Paramedic Service, Wikipedia](https://en.wikipedia.org/wiki/Region_of_Waterloo_Paramedic_Service), edited 30 September 2026. Take station numbers and the motto.
- [Council summary, 14 October 2026](https://www.regionofwaterloo.ca/news-public-notices-and-council-info/posts/making-decisions-that-matter-october-14-2026/). Twenty new ambulances arrive in 2028, so they aren't in this fleet.

**Rules and sizes**

- [Ontario ambulance and response vehicle standard 7.0](https://www.ontario.ca/files/2026-04/moh-oplaervs-en-2026-04-10.pdf), in force 1 November 2025. Take the word sizes, door openings, step, lamp colours and places, light levels, climate limits, belts, always-powered circuits and reversing alarm.
- [Certified manufacturers, 1 June 2024](https://www.ontario.ca/files/2024-05/moh-standards-list-certified-vehicle-manufacturers-v6-en-2024-05-31.pdf). It allows box ambulances on two makes of van chassis, and response vehicles on midsize and large SUVs.
- [Builder's page for the 164-inch box](https://www.demers-ambulances.com/ca-en/ambulance/mx-164/), with drawings dated December 2025. Take the sizes, wheelbase, floor and step heights, rear opening, headroom, gross mass and payload of both chassis.
- [Powered stretcher brochure](https://cdn.shopify.com/s/files/1/0505/8432/2207/files/Ferno-Powerflexx-Brochure.pdf), undated. Take its sizes, 60 kg mass and 318 kg load.

**Photographs of regional vehicles**

- [Service yearbook, 2023](https://www.row2023yearbook.ca/paramedic-services-initiatives/). Take the rear chevrons, lamps, door text, step, wheels and stretchers.
- [Global News, 2022](https://globalnews.ca/news/8941974/waterloo-region-11-ambulances-fleet). A crew unloads a stretcher at Grand River Hospital. Take the open rear door, lowered step and dark bench seats.
- [Region's paramedic page](https://www.regionofwaterloo.ca/programs-and-services/emergency-services-and-preparedness/ambulance-and-paramedic-services/) and [CTV, 19 August 2025](https://www.ctvnews.ca/kitchener/article/region-of-waterloo-paramedic-services-say-calls-for-help-continue-to-rise/). Take the side layout and the first-response SUV.

**Places**

- OpenStreetMap, read 23 December 2026: [Station 02](https://www.openstreetmap.org/way/156064984), [Station 08](https://www.openstreetmap.org/way/557503542), the [headquarters](https://www.openstreetmap.org/way/887998776) and the [covered ambulance lane at Midtown](https://www.openstreetmap.org/way/737108116).

**In the game**

- [vehicle-framework](vehicle-framework.md) owns identity, doors, seats, sockets, energy and vehicle saves. [vehicle-lights](vehicle-lights.md) owns ordinary lamps and circuits. [vehicle-handling-physics](vehicle-handling-physics.md) owns motion rows. All three are specs without code. `vehicle-catalogue` has no spec, and the rows below are complete without it.
- [asset-pipeline](asset-pipeline.md), [level-of-detail](level-of-detail.md), [physics-and-ragdoll](physics-and-ragdoll.md), [game-clock](game-clock.md), [save-state](save-state.md), [night-light-rendering](night-light-rendering.md) and [offscreen-city-simulation](offscreen-city-simulation.md) exist as code.
- [police-vehicle-fleet](police-vehicle-fleet.md) is a separate draft, not a dependency. The two SUV sizes come from it.

## Player experience

A white box ambulance stands nose out on the driveway of the old fire hall on Westmount Road. From the sidewalk the player sees the square box far above the van cab, a blue band with "AMBULANCE" over a lime-yellow band, and "PARAMEDIC" with a gold winged staff above them. At 1080 lines the blue word reads from about 24 m and the vehicle number from about 10 m.

From behind, blue and yellow chevrons frame two white doors with dark windows. A row of white, amber and red lamps runs above them. The doors swing wide and stay open. A light comes on over a stretcher locked to the floor, a bench on the right, cabinets on the left and a seat facing back at its head. The rear drops a little with a hiss.

Inside, the player bends under a 1.73 m ceiling and turns sideways to pass the stretcher. They can sit, belt up, look into the cab and read the oxygen gauge.

At noon there are more ambulances out than at 4:00. A unit seen in the hospital bay may stand at Weber Street later, with the same number.

The bad version is a texture on a delivery van whose doors don't open. An ambulance that appears in view, letters that stretch over the door gap or ten vehicles with one number also fail.

## Behaviour and numbers

### Frame and bodies

Positions follow the framework: +X is the vehicle's right, +Y up, −Z forward, with the origin on the ground under the middle of the body.

|Key|Used for|Length × width × height, m|Wheelbase|Front/rear axle z|Tyre radius|Empty kg|Gross kg|Fuel, mL|
|---|---|---|---|---|---|---|---|---|
|`box-a`|44 ambulances|7.043 × 2.413 × 2.895|4.039|−2.570/+1.469|0.390|4,541|6,441|216,000|
|`box-b`|18 ambulances|6.896 × 2.413 × 2.895|4.013|−2.560/+1.453|0.390|4,507|6,577|208,000|
|`suv-large`|supervisors|5.351 × 2.057 × 1.927|3.071|−1.700/+1.371|0.405|2,599|3,447|90,800|
|`suv-mid`|first response|5.050 × 2.004 × 1.763|3.025|−1.625/+1.400|0.382|2,309|3,103|71,900|
|`truck`|many-patient support truck|8.400 × 2.500 × 3.350|4.600|−3.000/+1.600|0.420|6,000|8,800|150,000|
|`van`|logistics|5.982 × 2.065 × 2.573|3.749|−1.960/+1.789|0.355|2,360|4,100|94,600|
|`small`|community, administrative|4.600 × 1.850 × 1.680|2.690|−1.400/+1.290|0.350|1,550|2,050|55,000|
|`trailer`|supplies, utility vehicle carrier|5.400 × 2.200 × 2.500|none|+0.450 and +1.250|0.350|1,100|3,200|none|
|`utv`|off-road patient carrier|3.900 × 1.600 × 1.950|2.900|−1.450/+1.450|0.330|800|1,400|38,000|

Ambulance lengths, wheelbases, gross masses and payloads come from the builder. Empty mass is gross mass minus payload: 6,441 − 1,900 = 4,541 kg and 6,577 − 2,070 = 4,507 kg. The width and height of `box-b`, all axle positions, tyre radii and fuel values are chosen, because the drawings leave them out. The rows from `truck` down are chosen from ordinary vehicles, because I found no photograph of the real ones. The 44 to 18 split is chosen too. No maker's name or badge appears. Until `fictional-vehicle-makes` exists the names are "Ambulance A", "Ambulance B", "Paramedic supervisor", "First response" and the use from the table.

Both ambulances carry the same box, 4.166 m long, from z = −0.944 to +3.222 on `box-a`, with the bumper step behind it to z = +3.522. The box runs from 0.46 to 2.80 m above the ground, and roof lamps reach 2.895 m. `box-b` differs in the cab, hood, grille, front lamps and a floor 0.044 m lower. Its box moves 0.074 m forward, so the rear overhang stays the same.

**Mass.** Crew-ready equipment is stretcher 60 kg, stair chair 18, boards and scoop 25, monitor 9, bags 40, oxygen cylinders 36 and 12, suction unit 6, linen and supplies 90, extinguishers and tools 14 and radio and computer 20. That is 330 kg, chosen apart from the stretcher. Two crew members weigh 2 × 75 = 150 kg. A ready `box-a` weighs 4,541 + 330 + 150 = 5,021 kg and a ready `box-b` 4,987 kg. With four more people and a 318 kg patient `box-a` weighs 5,021 + 300 + 318 = 5,639 kg, which leaves 802 kg. Refuse a load above the gross mass with `too-heavy`.

### Ambulance paint and text

Base colours in sRGB, chosen by eye from photographs: white #F4F5F3, blue #1C57A5, lime-yellow #D9E021, silver-white #D5DADE, dark blue text #2A3A9B, gold #C39A3A and grey text #7E858C.

On both box sides:

- A blue band at y 1.42 to 1.76 holds "AMBULANCE" in silver-white, 0.26 m tall and 1.75 m wide, centred at z = +1.15. A yellow band at y 1.14 to 1.42 runs under it. A 20 mm white line separates them. Both bands narrow and curve down at the front, then cross the cab door and end on the front fender.
- "PARAMEDIC" is dark blue, slanted 12° forward, 0.24 m tall and 2.00 m wide, centred at y 2.05 and z +1.30. "REGION OF WATERLOO" above it is grey and 0.07 m tall. "SERVICES" below it is dark blue and 0.11 m tall. A gold emblem 0.75 m tall stands through the middle: an original winged staff with one snake.
- The front compartment has a thin grey maple leaf outline 0.90 m tall. A handset with "911" in blue, 0.18 m tall, sits low behind the front wheel.
- The cab door carries an original round emblem of a river bend and two leaves, 0.26 m tall, with "Region of Waterloo" 0.05 m tall under it. "Excellence in Patient Care" in blue, 0.055 m tall, runs along its lower edge.
- The four-digit vehicle number is blue and 0.10 m tall on the fender.

At the rear, blue and yellow stripes 0.20 m wide rise toward the centre around the doors. Each door has "AMBULANCE" across a grey band at y 0.93 to 1.21, 0.24 m tall and split at the door gap. The yellow strip under it reads "PARAMEDIC" on the left and the vehicle number on the right, each 0.11 m tall. The separate ministry number is white, 0.09 m tall, low on the left window. The right window has an original poster about the signs of stroke in the game's own words. A small yellow label warns that the rear lowers. The licence plate, at the lower left corner, stays blank white with a blue border until `ontario-licence-plates` exists. The hood carries mirrored "AMBULANCE" 0.15 m tall.

Split every word at the door and compartment gaps, so that an open door carries its own part. Bands, chevrons and words are reflective film. Repeat the rule of `sign-face-generator`, whose `angular` is shader text in `beams.ts` and whose receivers accept only signs: added light is `0.8 × min(lux ÷ 10, 1) × angular(a, b) × hue`, where `a` is the angle in degrees between lamp and eye and `b` that between lamp and panel normal. Without a beam it adds nothing.

### Doors, step and cab

|Part|Place|Opening|Behaviour|
|---|---|---|---|
|`rear-left`, `rear-right`|hinges at x ∓0.72, z +3.222, y 0.80 to 2.35|1.441 × 1.55 m clear|turn to 2.75 rad in 1.4 s, latch open, window 0.55 × 0.75 m, grab rail inside. The right door opens first|
|`side-entry`|right side, z −0.10 to +0.66|0.76 × 1.75 m|front hinge, 1.57 rad, window, a step at y 0.42, 0.25 m deep|
|`cab-left`, `cab-right`|front|existing door sweep|1.14 rad, running board 0.22 m wide at y 0.44|
|`locker-l1`, `locker-l2`, `locker-l3`|left side, z −0.90 to −0.05, 0.05 to 0.90 and 2.10 to 2.95|full height, full height, 0.60 m high|oxygen, bags and stair chair, tools|
|`locker-r1`, `locker-r3`|right side, z −0.90 to −0.16 and 2.05 to 2.55|full height|drug and monitor cabinet, boards|
|`rear-step`|centre 1.30 m of the rear skirt, 0.24 m deep|y 0.457|drops in 0.8 s, holds 225 kg, folds up by hand|
|`bulkhead-window`|centre, y 1.60|0.50 × 0.35 m|sliding pane, sound and sight between cab and box|

The rear opening, floor and step heights come from the builder. The standard's least rear swing is 150° (2.62 rad). Times, locker sizes and other angles are chosen.

With power on, the parking brake set and a rear door open, the rear sinks 0.08 m in 2.5 s, so the floor stands at 0.80 − 0.08 = 0.72 m. It rises in 3.0 s after both doors close, and never moves while a stretcher crosses the sill. These values are chosen. All doors open from inside without a key. Above 2 km/h an open door sets the red `door-ajar` lamp on the driver's console, and doors can't be opened above 5 km/h, which is a chosen safety limit.

### The box

The inside floor runs from z −0.86 to +3.16 and x −1.12 to +1.12. Headroom is 1.727 m, from the builder. The player is 1.79 m tall, so people in the box use a bent pose 1.68 m high.

|Place|Role|Position (x, floor, z)|Faces|
|---|---|---|---|
|`driver`, `cab-passenger`|seat|cab|forward|
|`attendant`|seat, turns 180° and locks|−0.15, floor, +0.10|rear, toward the stretcher's head|
|`bench-1`, `bench-2`|seat|+0.87, floor, +1.75 and +2.55|left|
|`cpr`|seat in the left cabinets|−0.87, floor, +1.65|right|
|`patient`|on the stretcher|with the stretcher|forward end is the head|
|`stand-side`, `stand-mid`, `stand-rear`|standing|(+0.62, +0.30), (+0.39, +1.60), (+0.39, +2.80)|free|

The locked stretcher covers x −0.455 to +0.155 and z +0.87 to +2.98. That leaves 3.16 − 2.98 = 0.18 m behind it, above the 0.15 m rule. The bench front is at x +0.62, so the aisle is 0.62 − 0.155 = 0.465 m wide. `Physics.move` fixes the player's radius at 0.30 m, so the ordinary body is 0.60 m wide and can't fit. In the box, use this item's own mover in the vehicle's frame: a sideways body with radius 0.22 m, 0.44 m wide, at 0.7 m/s, tested against the box's inside shapes. Both are chosen. The normal body returns only at an exit where it fits. An E press moves from a standing place to a seat in 1.2 s, also chosen. `cpr` is reached from `attendant` or, when the stretcher is out, from any standing place.

The left wall holds cabinets 0.50 m deep with clear sliding panels, a counter, waste bins, a suction unit and a panel with switches, thermostat, oxygen gauge and two outlets. The right wall has a glove rack and an extinguisher. Bags, monitor and radio have sockets with load limits. Loose items slide above 4 m/s², which is chosen.

### Stretcher

The model has a silver X frame, black mattress, two folding side rails, four wheels, two loading wheels, red release handles, a tray and five belts: two shoulder, chest, hip and leg.

|State|Bed height, m|Length, m|What can happen|
|---|---|---|---|
|`locked`|0.305 above the box floor|2.11|ride, treat, charge|
|`released`|0.305|2.11|roll in the box|
|`crossing`|0.86 at the outer end|2.11|nothing else|
|`out`|0.305 to 1.041|1.55 to 2.11|raise, lower, sit up the back 0 to 73°, roll|

- The loading wheels stand at 0.86 m, above the 0.80 m and 0.756 m floors.
- To unload, both rear doors must be open at least 2.5 rad and a zone 2.9 × 1.2 m behind the step must be empty. Otherwise the answer is `no-room`. Unlatch takes 0.5 s, 2.4 m of travel at 0.4 m/s takes 6.0 s and lowering the legs takes 1.5 s: 8.0 s in all. Loading is the reverse. The times are chosen.
- Raising takes 3.0 s for the full 0.736 m, or 0.245 m/s, chosen. One full raise uses `(patient + 35) × 9.81 × 0.736 ÷ 0.35` J. For 75 kg that is 2,269 J or 0.63 Wh. The battery holds 90 usable Wh, so it makes 142 raises. The 35 kg moving frame, 35% efficiency and battery are chosen. At zero charge a hand release still lowers it and two people can raise it. The floor latch charges it at 60 W.
- Refuse more than 318 kg with `too-heavy`. The latch holds any impact while its condition is above 0. At 0 the stretcher breaks loose with its patient.
- Belts count separately. A `ready-to-move` flag is true only when the latch is closed, the patient's chest and hip belts are closed, everyone in the box sits belted and the doors are shut. It never stops the vehicle.

`stretchers-and-patient-handling` owns the two-person lift, the lying pose and the crew's hands. Until it exists the player and lab use one plain push pose.

### Light, power, air and oxygen

Four circuits have separate switches:

|Circuit|Lamps|Rule|
|---|---|---|
|`cab`|`cab-dome`, `map-lamp`|door or switch|
|`box`|`box-dome-1` to `-8`, `path-lamp`|side door gives path light, at least 160 lx on floor and step. A switch gives low (50%) or full, at least 376 lx on 90% of the stretcher|
|`work`|`scene-left-front`, `scene-left-rear`, `scene-right-front`, `scene-right-rear`, `scene-rear`, `load-left`, `load-right`|rear doors turn on `scene-rear` and both `load` lamps. Reverse turns on `scene-rear`. Side lamps tilt 13° down|
|`supervisor`|SUV only: `desk-lamp`, `board-lamp`, `spot-left`|switch|

Lamps are 4,000 K on units built before 2020 and 6,500 K after, as `vehicle-lights` says. Units 5101 to 5120 and 5135 to 5146 are the older ones, a chosen 32 of 62.

It also installs dark warning lamps and siren sockets, which `emergency-lights-and-sirens` will drive.

|Bank on an ambulance|Colours|Count|
|---|---|---|
|`warn-front-1` to `-5`, raked on the cab roof (`box-a`) or along the box front (`box-b`)|red, red, white, red, red|5|
|`warn-left-1` to `-3`, `warn-right-1` to `-3`, high on the box|red, white, red|6|
|`warn-rear-1` to `-7`, above the rear doors|red, amber, white, red, white, amber, red|7|
|`warn-low-1`, `-2`, beside the rear doors|red|2|
|`warn-grille-1` to `-4`|red, white, red, white|4|
|`warn-corner-1`, `-2`, front fenders|red|2|
|`siren-1`, `-2`, front bumper|sound socket, 100 W each|2|

That is 26 lamps and 2 siren sockets. The end lamps of the rear row have clear lenses and look white when dark. The counts follow the photographs.

**Power.** The box has its own battery with 1,200 usable Wh, separate from the starter battery. Standby draws radio 60, warmer 40 and always-powered outlets 20 = 120 W, so it lasts 10 h. Working load is box lamps 120, radio 60, warmer 40 and fans 60 = 280 W, so it lasts 1,200 ÷ 280 = 4.286 h, or 15,429 s. The yellow shore cable at the left front of the box supplies 900 W. An empty battery on standby fills in 1,200 ÷ (900 − 120) = 1.538 h, or 5,538 s. Starting the engine drops the plug. An engine at idle uses 3.0 L/h and covers every load. An empty box battery starts the engine if there is fuel and the parking brake is set. If not, box, work and warning lamps go dark, while road lamps keep the starter battery. All values are chosen.

**Climate.** The thermostat is set to 22 °C and holds it within 2 °C, as the standard asks. Move the box temperature `T` toward its target by `T += (goal − T) × (1 − exp(−dt ÷ tau))`. Closed with climate on, goal is the setting and tau 240 s. Closed with climate off, goal is outside and tau 3,600 s. With any box door open tau is 120 s, and goal is `outside + 0.25 × (setting − outside)` with climate on or outside without it. At −20 °C outside the open-door goal is −20 + 0.25 × 42 = −9.5 °C. After 60 s with the rear doors open the box is at 9.6 °C, and it needs 438 s after closing to reach 20 °C. The times are chosen.

**Oxygen.** The large cylinder holds 3,000 L and each small one 425 L, both chosen. The wall outlets give 552 kPa and 0 to 15 L/min each. At 15 L/min the large cylinder lasts 200 min and a small one 28.3 min. At zero the outlet gives nothing.

**Reversing alarm.** In reverse a rear socket asks for one beep per second at 97 dB. The loudness is the builder's, the rhythm chosen. A mute lasts until reverse is next selected, 60 s at most.

### Motion

Register `ambulance-a`, `ambulance-b`, `paramedic-large`, `paramedic-mid`, `paramedic-truck`, `paramedic-van`, `paramedic-small` and `paramedic-utv` with `vehicle-handling-physics`. Tune them in its flat, dry lab.

|Row|0–88.5 km/h|Top km/h|100–0 km/h|Turning circle, m|
|---|---|---|---|---|
|`ambulance-a`|12.5 ± 1.0 s|130 ± 4|56 ± 3 m|16.6 ± 0.5|
|`ambulance-b`|14.5 ± 1.0 s|130 ± 4|56 ± 3 m|16.6 ± 0.5|
|`paramedic-large`|7.0 ± 0.5 s|190 ± 4|44 ± 2 m|12.4 ± 0.5|
|`paramedic-mid`|7.0 ± 0.5 s|200 ± 4|44 ± 2 m|12.3 ± 0.5|
|`paramedic-truck`|22 ± 2 s|110 ± 4|62 ± 3 m|18.0 ± 0.5|
|`paramedic-van`|12.5 ± 1.0 s|150 ± 4|50 ± 3 m|14.5 ± 0.5|
|`paramedic-small`|9.0 ± 0.7 s|180 ± 4|42 ± 2 m|11.2 ± 0.5|

Every value is chosen, for a ready load. The `utv` tops out at 40 km/h. A crewed ambulance may lean at most 6° at 0.4 g, also chosen. Trailers follow `trailers-and-towing` and stay parked until it exists.

### Other vehicles

**Supervisor SUV.** A white large SUV with the same blue and yellow bands, "PARAMEDIC" 0.18 m tall on the rear door, "SUPERVISOR" 0.09 m tall on the front fender and the number on the fender, windscreen corner and liftgate. The liftgate opens on a slide-out desk 1.10 × 0.80 m with a map board, two radios and `desk-lamp`. Five places, no stretcher. It carries 160 kg of gear.

**First-response SUV.** A white midsize SUV with a band that rises toward the back, mirrored "PARAMEDIC" 0.12 m tall on a yellow hood strip, black steel wheels and a black push bar with two uprights and two round speakers. Two places. The cargo cage holds a monitor, bags and a small oxygen cylinder, 140 kg in all. It can't carry a lying patient, and `transport` returns false.

Both SUVs carry `warn-roof-1` to `-12` (red, with 6 and 7 white), `warn-push-1` and `-2` red, `warn-corner-1` and `-2` red, `warn-rear-1` to `-4` red, white, white, red, one `spot-left` and two siren sockets. That is 20 warning lamps. Supervisors have the push lamps in the grille.

**Support vehicles.** The truck carries two tents, 20 folding cots, 100 blankets and a 2,000 W generator behind a roll door 2.10 m high, with three lockers on each side. The first trailer holds more of these. The second carries the off-road vehicle, which drives off a ramp 1.50 m long in 14 s and has two seats and a deck with the same stretcher latch. Community vehicles are white small crossovers with thin bands and "COMMUNITY PARAMEDIC" 0.09 m tall. Logistics vans say "PARAMEDIC LOGISTICS" and hold 40 boxes. Administrative vehicles are plain white with a 0.05 m number on the liftgate. None of these has a siren except the truck, which has the same roof lamps as an SUV. Contents, layouts and text are chosen.

### Unit numbers and roster

The numbers below are invented in the real forms, and a real one could match. The ministry number is 2600 plus the row's position from 1 to 87.

|Units|Count|Body|Base|
|---|---|---|---|
|5101 to 5134|34|ambulance|Headquarters, Station 14|
|5135 to 5162|28|ambulance|Maple Grove, Station 00|
|5171 to 5173, 5174 and 5175|3 + 2|`suv-large`|Headquarters, Maple Grove|
|5181 to 5183, 5184|3 + 1|`suv-mid`|Headquarters, Maple Grove|
|5191|1|`truck`|Headquarters|
|5192, 5222|1 + 1|`utv` on its `trailer`|Headquarters|
|5221|1|`trailer`|Headquarters|
|5201 to 5203, 5204 and 5205|3 + 2|`small`|Headquarters, Maple Grove|
|5211, 5212|1 + 1|`van`|Headquarters, Maple Grove|
|5231 to 5235|5|`small`|Headquarters|

The total is 62 + 5 + 4 + 1 + 1 + 1 + 1 + 5 + 2 + 5 = 87. Headquarters has 34 + 3 + 3 + 1 + 2 + 1 + 3 + 1 + 5 = 53 and Maple Grove 28 + 2 + 1 + 2 + 1 = 34. The split follows the hubs' peak shifts of 20 and 17: 62 × 20 ÷ 37 = 33.5, rounded to 34. An ambulance is `box-b` when `(number − 5101) mod 7` is 2 or 5. That gives 18 of 62. Before milestone 5 every ambulance uses `box-a`.

Each unit has a stable ID such as `paramedic:5131`, which fits the ID rule of `offscreen-city-simulation`. A value seeded from it sets the odometer (20,000 to 210,000 km), small scratches and the wear set.

### Who is where

Until `paramedic-response` registers, a fallback schedule places parked, empty units. Take the date and minute from `frame.local`, which the player sees. `GameClock.now()` keeps another time while a test pins the clock. For day number `d`, with 1 January as 0, and hour `h`, the shift `s` is 0 from 6:00 to 17:59 and 1 at night. Hours before 6:00 use the day before.

|Hour|0–4|5–6|7|8|9–11|12–16|17–18|19|20|21–23|
|---|---|---|---|---|---|---|---|---|---|---|
|Headquarters crews|11|11|11|14|17|20|20|20|17|14|
|Maple Grove crews sent north|2|0|1|2|3|4|6|5|4|3|
|Maple Grove crews in the south|7|9|8|9|10|13|11|12|11|10|

1. Headquarters unit for place r is `5101 + ((17 × s + d + r) mod 34)`. Maple Grove unit is `5135 + ((14 × s + d + r) mod 28)`, and its last places go north.
2. North's list is the Headquarters units, then those sent north. With N units, unit i takes position `(i + 5 × h) mod N`, so the same crews don't always wait at one place.
3. The busy count is `round(N × busy(h))`. The busy share for hours 0 to 23 is 46, 42, 38, 34, 32, 30, 29, 34, 39.5, 43, 48, 52.5, 48, 47, 48, 48, 46, 45, 43, 43, 45.5, 48, 47 and 44%.
4. The first `round(busy × 0.53)` positions are at a hospital. With 72% of calls taking 66 of 110 minutes at hospital and the rest a chosen 35, the share is 47.5 ÷ (79.2 + 9.8) = 0.53. Split them 5 to 3 between Midtown and Queen's Boulevard, the shares of calls started there. The other busy units are on the road and not drawn.
5. Split waiting units by the calls started at each station: Station 02 5, Station 03 3, Station 07 3, Station 08 7, Station 14 1 and rural stations 2. Give whole parts first, then the largest remainders, first in the list on a tie. South uses Maple Grove 3, Station 04 4, Station 05 3 and Station 09 1, and its busy units are drawn nowhere.

At 12:00, N = 20 + 4 = 24, busy = round(11.52) = 12 and hospital = round(6.36) = 6, split 4 and 2. Twelve wait: Station 02 3, 03 2, 07 2, 08 4, 14 0 and rural 1. On 16 June 2026, d is 166. Station 02 then has 5131, 5132 and 5133. Over a year of hours no unit is ever in two places, and Coverage lists the most that each place needs.

Off-duty units stand at their hub. The supervisor on duty in the north is `5171 + ((2d + s) mod 3)`. From 5 to 45 minutes past the hour it is at Headquarters, Station 02, Station 08, Midtown or Queen's, by `h mod 5`. The visits are chosen. From 12:00 to 23:59 one first-response unit waits at Station 08 and one at Headquarters, `5181 + ((d + k) mod 3)` for k 0 and 1. Unit 5184 works in the south from 6:00 to 17:59. The others stay at their hub until someone asks for them.

A change of place happens only when both the old and the new place are unseen: the unit's bounds plus 5 m lie outside the camera's view, or are more than 300 m away. Otherwise it tries again each second. A unit that can't leave keeps its place, and the next one waits indoors.

### Parking places

|Place|Centre, m east and south|Heading|Holds|
|---|---|---|---|
|`st02-west-1`|(218.98, 741.38)|yaw 2.2283, nose to the street|7.05 m vehicle, 1.6 m from the hall|
|`st02-west-2`|(212.65, 746.27)|yaw 2.2283|7.05 m vehicle, 2.9 m from the sidewalk's centre line|
|`st02-north`|(246.60, 720.80)|yaw −0.8748|SUV only|

The mapped driveways are 3.8 m wide. I sampled `Physics.height` and every wall grid under each place in Node. All are free, and the largest height difference is 0.26 m. Fill `st02-west-1` first, then `st02-west-2`. More units are listed as `indoors` and not drawn. Set each parked body on its four wheel heights, read once `world-streaming` has loaded the ground there, so it follows the slope of about 2°.

A hospital bay needs 3.3 m of clear height, 7.05 m per vehicle and 2.9 m behind it. In Midtown's covered lane, mapped 20.8 m long, two units need 2 × (7.043 + 2.9) = 19.9 m. The exit side and approach take one more each.

## States and edge cases

**Unit states.** `stored` at a base, `indoors`, `placed`, `leased` by one owner, `disabled` or `retired`. After 30 game days, a chosen wait, a destroyed unit is replaced at its hub under the same number.

**Leases.** Two requests for one unit: the first by owner name, then serial, wins and the other gets `in-use`. A request names a group, a place and abilities such as `transport` or `seats:4`. Prefer the lowest numbered sound unit with 25% fuel at the nearest place, or return `none`.

**Loading.** One failed setup stops every feature, and an error in `update` removes this one and all that need it. So load models after setup, and catch every failure in both. Show nothing until body, text, number and solid shape are all ready, then add them in one unseen frame. If a load fails, keep the place empty, try again after 30 s and stop after three tries. Drop a load whose lease has ended. If the interior fails, the rear windows stay dark and the box doors answer `loading`.

**Restart.** Stopping removes everything in one frame. Starting again places the same units.

**Someone in the way.** If a person or car stands on a place, the unit stays where it was. A door stops when it touches someone and goes on when they leave. The rear can't sink onto a person under the step.

**People inside.** A unit with anyone in it can't be stored, leased to another owner or moved by the schedule. If it leaves with the player inside, they ride. A stretcher that is out blocks storing. After 1,800 s unused, unseen and more than 50 m from the player, return it, a chosen wait.

**Both bodies in a collision.** In milestone 1 a unit is fixed and stops everything. From milestone 2 it has its real mass and the outline of hood, cab and box. A blow to the rear damages step, doors, lamps and latch. Impacts on open doors go to the hinges.

**The box is tall.** Under a 2.4 m garage beam the roof lamps break first, then the vehicle stops.

**Climbing.** `Bounds.box` makes a shape 0.48 to 2.4 m high climbable. The 1.25 m hood is, and the cab roof, 2.30 m high and chosen, is within reach from it. Start the box's shape at the ground, 2.80 m high, so that nobody can climb onto it.

**Theft and keys.** Parked units are locked unless a crew works at them. Until `paramedic-response` exists, station units leave the rear and side doors unlocked from 8:00 to 19:59 for daily checks, a chosen rule, so that players can get into the box. The cab stays locked. From milestone 2 a unit whose cab is unlocked or broken open can be taken. The right to open or take covers one unit ID, never every vehicle nearby. Lease a taken unit to `stolen` and send one `stolen` event.

**Rural stations and full places.** Units at a place that isn't registered get `no-place` and aren't drawn. Units above a place's capacity are `indoors`.

**Clock jumps.** A wait or travel recomputes the schedule once for the new time. It never replays skipped hours. Fuel, battery, oxygen and temperature use the formulas above for the whole step, timed by `GameClock` instants.

**Weather and season.** Snow builds on hood, cab and box roof and hides film. Salt whitens the lower 0.45 m. From 15 November to 15 April units wear winter tyres, a chosen date. Shore power keeps the box warm, so parked units show no frost on the rear windows.

**Care at base.** After 20 minutes a stored unit has 95% fuel, full batteries, full oxygen and clean linen. Without a repair owner, damage is repaired after 48 game hours at the hub.

**Saving.** Save only what differs from the seed: state, place, pose, owner, fuel, charge, oxygen, temperature, part conditions, stretcher and belts, used supplies and wear, at most 200 bytes each. That is 87 × 200 = 17,400 bytes, a chosen limit. The save has version 1 and an `accepts` check. Records are plain JSON without `undefined`. The framework's record wins for pose, parts and people, and this one for number, base and lease. If `save-state` can't read a save, `ctx.saved` is undefined, the schedule starts fresh, and the old bytes stay untouched while nothing new is saved that session. Keep a saved lease until its owner registers again. After 30 s without one, a chosen wait, end it and leave the unit in place. Before milestone 8 nothing is saved, and a reload starts the schedule again.

## Interfaces

### Files and start

Put code in `src/things/paramedic-vehicles/` with `thing.ts`, `index.ts`, `rows.ts`, `roster.ts`, `schedule.ts`, `places.ts`, `livery.ts`, `stretcher.ts`, `systems.ts`, `lab.ts` and tests. Put Blender recipes in `tools/things/paramedic-vehicles/` and exports in `public/assets/things/paramedic-vehicles/`. Use the feature host's setup, update, save, teardown and abort signal. `requires` must name every feature that `ctx.get` reads: `asset-pipeline`, `physics-and-ragdoll`, `game-clock`, `material-library`, `level-of-detail`, `world-streaming`, `save-state` and `night-light-rendering`, then `vehicle-framework` from milestone 2 and `offscreen-city-simulation` from 8. Naming one that isn't installed stops the whole host. Add no storage key, page handler, global timer or `Math.random` call.

### What other items call

`ParamedicFleet` exposes:

- `list(filter)`, `read(unitId)`, `number(unitId)` and `at(placeId)`. Snapshots are immutable. They hold both numbers, group, body, base, state, owner, pose, levels, conditions, people, stretcher and abilities.
- `lease(owner, request)`, `place(lease, pose)`, `handOver(lease, owner)` and `release(lease, result)`. Every call returns `ok` or one of `none`, `in-use`, `occupied`, `stretcher-out`, `disabled`, `loading`, `blocked`, `stale`, `unbuilt` or `unknown`. A repeated call returns the first result. An unknown name, supply, circuit or action changes nothing and answers `unknown`. These calls exist from milestone 1 for the ambulances.
- `registerBase(placeId, rows)` for stations and hospitals. A row has position, heading, clear length, width and height, indoor or outdoor, shore power, and allowed bodies. Fill indoor rows first.
- `registerOperator(owner)` stops the fallback schedule at once. Placed units stay until the operator moves them. A second operator gets `in-use`. Removing the first restores the schedule.
- `stretcher(unitId)` with `read`, `can(action)`, `begin(action, actors)`, `commit(token)` and `cancel(token)` for `release`, `unload`, `load`, `raise`, `lower`, `back`, `belt` and `latch`.
- `use(unitId, supply, amount)` for oxygen and supplies, and `circuit(unitId, name, value)` for the four light circuits, climate, shore plug and reversing mute.
- `on(kind, fn)` for `placed`, `released`, `door`, `stretcher`, `belt`, `power`, `oxygen`, `reverse`, `disabled`, `stolen` and `ready`. An unknown kind throws. Send events after the change is complete, at most 32 per update and the rest next time, a chosen limit. An error in one callback stops nothing else.

### Services it uses

- `vehicle-framework`: register a `paramedic` source and owner and nine definitions with doors, places, passages, sockets, lock groups and gauges. Milestone 1 works without it. Milestones 2 to 8 need it.
- `vehicle-lights`: ordinary lamps through `profile`, circuits through `request`, warning heads through `bindEquipment`. Until it exists only the lab lights a lamp.
- `vehicle-catalogue`: names, prices and theft appeal by row key. A new ambulance costs $330,000, from the council's $6.6 million for 20.
- `vehicle-handling-physics`: `register(row, values)` and `setLoads(handle, loads)`.
- `physics-and-ragdoll`: in milestone 1 add three `ctx.physics.outdoor.box` shapes for hood, cab and box, and remove them from every grid cell as `Driving.unstore` does. Walking, the camera and the solver's `liveWorld` already read that grid. Don't also call `registerBody`: the unit would be solid twice, and a shape starting at the ground is refused with `deep overlap` on a slope. These walls have no top, so thrown things fall through the roof until milestone 2. Then the framework registers a solved body with its shapes above the ground, and `world.ts` must skip the unit's walls as it does for `cars.proxy`. Check `ok` on every registration.
- `level-of-detail`: `registerPart` for each part. It chooses levels by size in pixels, not by distance.
- `asset-pipeline`: `loadLevel` uses a plain `GLTFLoader` and can't read compressed textures today.

### What dependents receive

- `paramedic-response` calls `registerOperator`, then `lease` by ability, and uses the stretcher, supplies and `ready-to-move`. `job-paramedic` does the same with the player as crew.
- `paramedic-stations` calls `registerBase`. Give Station 02 5 rows, 03 and 07 2 each, 08 7 and 09 1. The fifth at 02 and two at 08 are for SUVs. Headquarters needs 35 ambulance rows and 53 − 34 = 19 for its other vehicles.
- `wrhn-midtown-hospital` registers 4 ambulance rows and `wrhn-queens-blvd-hospital` 2, plus one SUV row each.
- `air-ambulance-helicopter` uses the stretcher's `out` state, size and mass. `event-st-patricks-ezra` leases ambulances, the truck, the off-road vehicle and a supervisor by group.
- `stretchers-and-patient-handling` takes over stretcher motion through `begin` and `commit`. `hospital-emergency-care` and `emergency-dispatch` read units, patients and abilities.
- `emergency-lights-and-sirens` gets every lamp and siren socket, `vehicle-audio` and `ambience-hospitals` the events, and `towing-and-impound` the tow points. `vehicle-interiors`, `vehicle-damage-and-deformation` and `trunk-and-cargo-storage` use the part keys.
- `offscreen-city-simulation` accepts class `ambulance`. Give each unit a depot from its manifest.

### Changes to existing code

- `src/main.ts` adds a `paramedicLab` getter to the `walk` object, only on localhost with `?qa`. `src/things/surface-weather-layer` needs no change for parked units: it already coats any visible still mesh. A unit that moves calls its `travel(root, x, y, z)`, as buses, trains and coaches do. All of them share 32 moving meshes, so test that limit in milestone 5.
- Parked units stay out of `Driving.map` and `CampusProps.cars`, so civilian cars and "Get keys" don't change. Nothing in `traffic.ts`, `motors.ts` or `cabins.ts` changes in milestone 1.

### Lab

`walk.paramedicLab` delivers in milestone 1 `reset(options)`, `spawn(unit, pose)`, `clear()`, `schedule(time)`, `block(shape, pose)`, `beam(options)`, `failNext(kind)`, `view(eye, target, fov)`, `detail(level)`, `step(seconds)`, `record()` and `dispose()`. `spawn` returns a promise that resolves when the unit is drawn and solid, because `walk.things.ready` comes before the models. It leaves the unit unlocked. `block` puts a solid test person or car somewhere. `step` advances only this item and its framework bodies in steps of 1/60 s, since `walk.update(0, true)` never updates a feature. Milestone 2 adds `door(unit, key, amount)`, `actor(name, place)`, `set(unit, part, condition)`, `strike(options)` and `inside(name)`. Milestone 3 adds `stretcher(unit, action)`, `load(unit, kg)`, `lease(owner, request)` and `release(lease)`. Milestone 4 adds `system(unit, values)` and `lamps(unit, ids)`. Milestone 5 adds `motion(unit, test)`. Milestone 7 adds `ramp(unit, open)`. Milestone 8 adds `bay(place, rows)`, `advance(hours)`, `flush()` and `audit()`. `advance` moves the fleet's own time, never the game clock. `reset` fixes the seed, freezes other actors and turns off the schedule unless asked. `inside('aft')` puts the camera at (0.40, 2.15, 2.90) in the vehicle's frame, looking at (−0.15, 1.20, 0.20) with 70° view.

## Coverage

The game has no paramedic vehicle today. Of these places only Station 02 lies in the playable map.

|Place|Position, m east and south|Ambulances, most at once|On today's map|
|---|---|---|---|
|Station 02, 90 Westmount Road North, Waterloo|building 156064984, front (242.78, 723.97)|4|yes|
|Station 03, 1700 Queen's Boulevard, Kitchener|x 1109 to 1157, z 4706 to 4741, with fire station 5|2|no|
|Station 07, 1035 Ottawa Street North, Kitchener|with fire station 3|2|no|
|Station 08, 100 Weber Street West, Kitchener|x 3963 to 3981, z 1705 to 1726|5|no|
|Station 09, 299 Doon Valley Drive, Kitchener|x 10687 to 10708, z 8830 to 8857|1|no|
|Station 14, Headquarters, 1001A Erb's Road|x −3550 to −3471, z 3321 to 3403|1 waiting, 34 at home|no|
|Midtown hospital, former Grand River, 835 King Street West|covered lane (2438.9, 1454.4) to (2420.1, 1445.6)|4|no|
|Queen's Boulevard hospital, former St. Mary's General, 911 Queen's Boulevard|emergency entrance (3241.4, 3536.4)|2|no|

The bay at Queen's Boulevard is inferred to be the one-way lane past the emergency entrance. Its landmark item must confirm it. Stations 00, 04, 05, 06, 10, 11 and 12 lie outside both cities and stay in the roster as `rural`.

A place becomes active when its landmark item calls `registerBase`. Until then the audit names it `no-place`. Build `node tools/things/paramedic-vehicles/audit.mjs` to print the 87 units and every place with its rows, largest need over 8,760 hours and gaps. The hospitals and stations depend on this item and come after it, so test bays stand in for them.

## Art direction

**Shape.** The box is a flat-sided aluminium shell with 25 mm corner rolls, thin door gaps, hinge lines and a drip rail. The cab is a rounded van front, narrower than the box. Rear wheels are double, with bright covers and black mud flaps. The rear skirt is diamond plate with round lamps. Give window glass thickness and rubber.

**Materials.** Use `metals`, `plastics`, `glass` and `fabric` from the material library. It has no rubber, paint or film, so register those with `registerFinish(id, 'plastics', …)` and drop them on teardown, because a second registration throws. Roughness is 0.25 for paint, 0.38 for film, 0.45 for bare metal, 0.60 for bench vinyl and 0.70 for the floor. Inside, walls are off-white, the floor grey and the seats near black.

**Wear.** Make three wear sets: chips on the hood edge, scuffs on the rear step, scratches on the lower door panel and grime at the wheel arches.

**Reference.** Render each body beside `sedan.glb` and `utility.glb`. The ambulance is 7.043 m long, the sedan 4.736 m.

**Budgets.** The pipeline gives a vehicle body 48,000 triangles and 24 colour draws at full detail, 16,000 and 12 in the middle and 4,000 and 6 far away. The box interior is a separate `section`: 32,000 and 16, 8,000 and 8, 2,000 and 4. The stretcher is a `prop`: 8,000 and 8, 2,000 and 4, 500 and 2. Load the full interior only for an open box or within 12 m.

|Texture|Size|Compressed MB with smaller copies|
|---|---|---|
|Ambulance colour|2048²|5.592|
|SUV and support colour|2048 × 1024|2.796|
|Shared outside normal and surface|2 × 1024²|2.796|
|Box interior colour, normal, surface|3 × 1024²|4.194|
|Stretcher and equipment|2 × 512²|0.699|

That is 16.08 MB in BC7 or ASTC 4×4, or 64.31 MB uncompressed, inside the pipeline's 16.78 and 67.11 MB for one vehicle class. Count 64.31 MB until `loadLevel` can read compressed files. The ambulance map has 290 px/m, so its 7.043 m side needs 2,043 px. Two sides of 2.5 m use 1,450 rows, and the other 598 hold the rear, hood and a strip of characters at 600 px/m for text under 0.08 m.

**Worst view.** The headquarters yard with 25 ambulances, 4 full, 8 middle and 13 far, two of them open. Bodies need 192,000 + 128,000 + 52,000 = 372,000 triangles, two interiors 64,000 and two stretchers 16,000: 452,000. Drawn one by one the bodies need 4 × 24 + 8 × 12 + 13 × 6 = 270 colour draws. Batches bring two body families to 2 × (24 + 12 + 6) = 84, if the number is read per unit. An open or damaged unit leaves its batch, so the two open ones add 2 × (24 + 16 + 8) = 96, or 180 in all. Allow 180 shadow draws, 0.10 ms of update time for all 87 records and 1.0 ms of graphics time on Ralph. These limits are chosen, and nothing has been timed. Measure all of them in milestone 1 with 25 copies of the first body, before drawing the others. Where the image check fails, keep full detail at that size.

## Milestones

```json
[
  {"title":"Numbered box ambulances on the driveway of Station 02","goal":"Build the first ambulance outside with its paint, text, numbers and dark lamps, and place up to two on the Westmount Road station's driveway by the hourly schedule, never appearing in view."},
  {"title":"Working cab, box doors, step and a box people can enter","goal":"Bind the ambulance to the vehicle framework with all doors, lockers, step, lowering rear, four box seats, standing places, belts and a fitted interior."},
  {"title":"Powered stretcher with floor latch, belts and safe loading","goal":"Add the stretcher with its four states, height, battery, belts, load limit and latch, and let it leave and enter the box only when doors and space allow."},
  {"title":"Box lights, work lights, warning sockets, power, climate and oxygen","goal":"Add the separate light circuits, 26 warning lamps and 2 siren sockets, box battery, shore cable, climate, oxygen and the reversing alarm signal."},
  {"title":"Second ambulance body and tuned motion for both","goal":"Add the second cab for 18 units and tune acceleration, braking, turning and lean of both ambulances with and without a full load."},
  {"title":"Supervisor and first-response SUVs","goal":"Add the large supervisor SUV with its slide-out desk and the midsize first-response SUV with push bar and gear cage, and their visits to stations."},
  {"title":"Support truck, off-road vehicle, trailers and service cars","goal":"Add the remaining 16 vehicles with their contents, text and the off-road vehicle that carries the same stretcher and drives off its trailer."},
  {"title":"All 87 units, stations, hospital bays, saving, detail and coverage","goal":"Run the whole roster with operators, bases and saves, fill every registered place and two test hospital bays, pass the detail and speed checks and list every missing place."}
]
```

## Acceptance checks

### Setup for every check

None of these checks has been run. Station 02, the yard and `walk` exist now. The vehicles and `walk.paramedicLab` come with the milestone that each check names. The framework, catalogue and lights are dependencies, so they are installed. Check 16 says what to do without the motion item.

Use the capture harness on Ralph at 960 × 540, scale 1, with fresh storage and `seed` 317. D sets `when` to `2026-06-16T12:00:00-04:00` and `sky` to Clear. S uses `2026-12-14T21:00:00-05:00` and Snow. Wait for `body.ready` and `walk.things.ready`, call `walk.freeze()`, await `walk.streaming.drain()`, call `walk.paramedicLab.reset()`, await every `spawn`, set `walk.chase.distance` to 2.7 and await `walk.go(east, south, yaw, pitch)`, which must return true. Call `walk.update(0, true)` and `walk.render()` before each picture. For a lab camera call `view` between those two. The harness pins the clock, so change the hour with `walk.clockQA.pin(instant, sky)` and then call `walk.update(1/60)` 120 times. Yaw 0 looks north and positive pitch looks down. Times are simulation time.

WEST is `spawn` at `st02-west-1`, (218.98, 741.38), yaw 2.2283, ground −0.512 m, nose to the street. BACK is the same centre with yaw −0.9133, so that the rear faces the street with 10.9 m to the sidewalk. NORTH is `st02-north`. YARD is Playing Field 2, grass, 22 × 40 m centred on (−756, −408) with ground from 10.09 to 10.25 m. In Node the nearest wall, tree or road is at least 30 m from its edge.

In Node every standing place below is free and the follow camera keeps its full 2.7 m. I haven't seen them in the running game.

|Name|`walk.go` values|What it shows|
|---|---|---|
|LEFT|222.41, 745.81, 1.0075, 0.08|left side at WEST|
|RIGHT|215.80, 736.76, −2.9041, 0.08|right side at WEST|
|FRONT|215.10, 747.15, −0.9157, 0.08|nose and roof lamps at WEST|
|CURB|217.02, 738.35, −2.0341, 0.06|side door at WEST|
|STREET|210.38, 749.54, −0.4939, 0.02|from the sidewalk at WEST|
|WATCH|211.50, 755.00, −0.35, 0.06|both west places. STREET stands against a unit on the second|
|REAR|213.28, 745.78, −1.2733, 0.06|rear at BACK|
|REAR2|213.28, 745.78, −0.5533, 0.06|the same, turned|
|NLEFT|243.65, 717.27, −2.0956, 0.08|left side at NORTH|
|NFRONT|250.90, 717.21, 1.9168, 0.08|nose at NORTH|
|YLEFT|−761.60, −408, −1.2208, 0.08|left side at YARD, yaw 0|
|YREAR|−756, −400.80, 0.36, 0.06|rear at YARD, yaw 0|

WIDE is `view([226, 6, 752], [217, 0.7, 743], 56)`, which holds both driveway places. YWIDE is `view([-771, 18.8, -393], [-756, 11, -408], 56)` and YALL, which holds 25 units, is `view([-776, 32, -380], [-756, 10.2, -408], 56)`.

1. Milestone 1, player view. D. `spawn` 5132, a `box-a`, at WEST. Take LEFT, RIGHT, FRONT and STREET, then `spawn` it at BACK and take REAR and REAR2. In LEFT read "AMBULANCE", "PARAMEDIC" and "REGION OF WATERLOO". In REAR and REAR2 together read "AMBULANCE", "5132" and "2632", and find the chevrons, seven upper lamps and double wheels. No maker's name, regional logo or real emblem appears.
2. Milestone 1, wide view and size. D, WEST, WIDE. From the model without mirrors and antennas measure 7.043 × 2.413 × 2.895 m, wheelbase 4.039 m, floor 0.800 m and rear step 0.457 m, each within 0.005 m. All six tyres touch the ground within 0.02 m on the slope. No part enters the hall, and the rear bumper stands 1.6 m from its wall, within 0.1 m.
3. Milestone 1, schedule. Node test. `schedule` for 16 June 2026 at 12:00 gives N 24, busy 12, Midtown 4 and Queen's 2, and stations 02, 03, 07, 08, 14 and rural 3, 2, 2, 4, 0 and 1, with 5131, 5132 and 5133 at Station 02. For 14 December at 21:00 it gives N 17, busy 8, hospital 4 and Station 02 has 5130 and 5131. At 4:00 on 16 June it gives N 13 and 5123 and 5153 at Station 02. Over 8,760 hours of one year no unit appears twice, every hour's units add up to the shift table and the largest need of each place matches Coverage.
4. Milestone 1, live placement and edge case. D, `reset({schedule: true})`, WATCH and WIDE. 5131 and 5132 stand on the driveway, and 5133 is `indoors`. Stay at WATCH and pin 13:00. Nothing changes. Go to YLEFT. Within 2 s of updates, once `record()` shows no pending load, Station 02 has 5115 and 5116 outside and 5146 indoors. Repeat from 12:00 with a `block` person on `st02-west-2`. 5116 isn't placed until they are removed. With `failNext('load')` the place stays empty through `step(29)` and fills after `step(2)` and the load. `walk.things.ready` stays true.
5. Milestone 1, night film. S, LEFT, 5132, with `reset({clean: true})` so that wear, wet and snow are 0 on it. `beam({lux: 0})` adds no light. `beam({lux: 20, angle: 0.33, entry: 5})` adds 0.8 × 0.72 = 0.576 of the hue in linear light within 0.01. At angle 6 it adds 0. At D without a beam no letter is brighter than the white paint. All warning lamps are dark.
6. Milestone 2, player view of the box. D, 5132 at BACK, REAR. Checks 7 to 14 use the same unit. Open both rear doors with E. They reach 2.75 rad in 1.4 s, stay open and leave a 1.441 m wide opening within 0.01. The rear sinks from 0.800 to 0.720 m in 2.5 s. Drop the step, climb in and take `inside('aft')`: attendant seat, bench, cabinets and bulkhead window show. At WEST in CURB open the side door and see the step at 0.42 m. Take WIDE with every door and locker open. No open part passes through another.
7. Milestone 2, places and walking. D, BACK. With the stretcher space blocked by its test shape, walk from the rear to `stand-side` and back. The body is 0.44 m wide in the 0.465 m aisle and never touches ceiling or bench. Sit in all four seats and belt up. Seat four actors and the fifth gets `occupied`. The player gets the ordinary 0.30 m radius back outside and never stands in a wall.
8. Milestone 2, edge cases. D, BACK. Put a person 0.4 m behind the left door's path. The door stops at them and finishes after they move. Set `rear-left` to condition 0 with `set`. It falls as one loose door with its half of "AMBULANCE", and the mass falls by the door's mass. `strike` the rear at 8 m/s with a 1,500 kg block, brakes off and no ground friction. Over the first 1/120 s step of contact the block loses the momentum the ambulance gains, within 0.5%. At 10 km/h E on a door is refused, and at 3 km/h an open door lights `door-ajar`.
9. Milestone 3, player view. D, BACK, REAR, doors open. Start `unload`. The latch opens at 0.5 s, the stretcher has moved 2.4 m at 6.5 s and stands on its wheels at 8.0 s, each within 0.1 s. Take REAR, REAR2 and WIDE before, at 4 s and after. Raise it from 0.305 to 1.041 m in 3.0 s. Load it again. It locks at x −0.15 with 0.18 m behind it, within 0.01.
10. Milestone 3, limits. D, BACK. With one rear door at 2.4 rad `unload` is refused. With a `block` car 2.0 m behind the step it answers `no-room`, and at 3.0 m it works. A 318 kg load is accepted and 319 kg refused. Raise a 75 kg patient 142 times from a full battery. The next raise is refused, and the hand release still lowers the bed. A full `box-a` with 318 kg, four more people and 802 kg of cargo weighs 6,441 kg. One more kilogram answers `too-heavy`.
11. Milestone 3, edge case for belts and latch. D, YARD, yaw 0, YLEFT and YWIDE. `ready-to-move` is false until latch, chest belt, hip belt, seated people and doors are all closed, and turns false when any one opens. `strike` the front at 12 m/s. The stretcher stays within 0.02 m. With the latch at 0 it moves forward, stays inside the box and the patient stays attached by the belts. A stretcher left out returns `stretcher-out` to `release`.
12. Milestone 4, light. S, BACK, REAR and WIDE. Read lux with `at(point, normal)` of `night-light-rendering`. Open the side door. The path light gives at least 160 lx on the floor. Switch the box to full. At least 90% of a 0.1 m grid on the bed gets 376 lx. Open the rear doors. `scene-rear` and both `load` lamps light. Switch each circuit alone. No lamp of another circuit changes. The banks hold 26 lamps and 2 sirens. Light `warn-rear-4`. One red cell lights. Break it and it stays dark.
13. Milestone 4, power and oxygen. Node test. From 1,200 Wh the standby load lasts 36,000 s and the working load 15,429 s. The shore cable fills an empty battery on standby in 5,538 s. Starting the engine drops the plug. At zero charge and zero fuel the box, work and warning lamps go dark and the parking lamps still work. At 15 L/min the large cylinder ends after 12,000 s and a small one after 1,700 s. All within 2 s.
14. Milestone 4, climate edge case and player view. Outside −20 °C, box 22 °C. Open the rear doors for 60 s. The box is at 9.6 °C within 0.2. Close them. It reaches 20 °C after 438 s within 4 s. One 60 s step and 1,440 steps of 1/24 s agree within 0.01 °C. Read the falling value on the wall panel in `inside('aft')`. Select reverse. `reverse` events come once a second and `mute` ends after 60 s at most.
15. Milestone 5, player view. D. Put 5103 at WEST (index 2, a `box-b`) and take LEFT, FRONT, STREET and WIDE. Then take REAR with it at BACK. The hood, grille and roof lamps differ from 5132, and the box and text match. It measures 6.896 m long, wheelbase 4.013 m and floor 0.756 m within 0.005.
16. Milestone 5, motion and edge case. With `vehicle-handling-physics` installed, run both rows ready and full in its flat dry lab. Ready values match the table. At full load no wheel lifts and the lean at 0.4 g is at most 6°. Without it, a Node test checks both rows against the limits in its spec, and the driving part is reported as waiting, not passed. In either case push a unit at 5 km/h with `motion` into a `block` beam 2.4 m above the ground. Roof lamps break and it stops, and the beam and vehicle don't pass through each other.
17. Milestone 6, player view. D. Put 5171 at NORTH and take NLEFT and NFRONT. Read "SUPERVISOR", "PARAMEDIC" and 5171. Put 5181 there and take both again. Find the push bar, two round speakers, yellow hood strip and spot lamp. At YARD open the 5171 liftgate, slide out the desk to 0.80 m and take YREAR and YWIDE. At S with the schedule on, pin 21:10 with the player at YLEFT, then go to NLEFT. Supervisor 5171 + (695 mod 3) = 5173 is at `st02-north`.
18. Milestone 6, edge case. Ask for a `transport` unit while every ambulance is leased. SUVs are free but the answer is `none`. A person lying down can't be put in either SUV. List 20 warning lamps, one spot and two sirens on each. Pin 21:44 and then 21:46 with the supervisor in view. It stays. Go to YLEFT, and it is gone after 2 s of updates. Check both motion rows as in check 16.
19. Milestone 7, player view. D, YARD. Put 5191, 5192 on 5222, 5221, 5201, 5211 and 5231 there in turn and take YLEFT, YREAR and YWIDE. Read "COMMUNITY PARAMEDIC" on 5201 and "PARAMEDIC LOGISTICS" on 5211. 5231 has only its small number. Open the truck and count 2 tents, 20 cots, 100 blankets and a generator. Sizes match the body table within 0.005 m.
20. Milestone 7, edge case. D, YARD. Lower the ramp of 5222 and drive 5192 off. It takes 14 s within 0.5 and clears both sides. Latch a stretcher with a 75 kg patient on its deck. It holds, and a second stretcher is refused. With a `block` person in its path the ramp stops. Loading 5192 onto 5221 is refused as `blocked`. 5222 with 5192 weighs 1,100 + 800 = 1,900 kg.
21. Milestone 8, roster and coverage. Run the audit command. It lists 87 units with different numbers in the groups 62, 5, 4, 1, 1, 5, 2, 2 and 5, with 18 `box-b`, 53 at Headquarters and 34 at Maple Grove. Every place in Coverage is `filled` or `no-place`. With the test bays of check 22, D fills Midtown with 5109 to 5112 and Queen's with 5113 and 5114. With 3 rows at Midtown one unit is `indoors`, and none is lost.
22. Milestone 8, hospital bays, player view and wide view. The real bays come later. With the player at LEFT use `bay` to register test rows on YARD, yaw 0, at x −759 and −753: Midtown at z −418 and −405, Queen's at z −392. D, `reset({schedule: true})`. Go to (−756, −382, 0, 0.06), run 2 s of updates for the player picture and take `view([-779, 24, -376], [-756, 10.5, -405], 56)` for the wide one. Four units stand at Midtown and two at Queen's, each with at least 2.9 m free behind it. Unload one stretcher in each bay. Each hospital item repeats this with its own walls and roof.
23. Milestone 8, leases and saving. D. Two owners ask for the last free ambulance in one update. The first in order gets it, the other `none`. As `lab`, damage 5131's right rear door to 24, use 600 L of oxygen, seat a resident from `crowd.selected`, whose city ID is a number, in `bench-1` and `place` it at YARD. Call `flush()` and reload with the same storage. The harness runner stops at a second page load, so use a script in `tools/things/paramedic-vehicles/` that calls its `prime` and `settle` for each. After the reload register `lab` again and don't call `reset`. Number, pose within 0.01 m, door, 2,400 L of oxygen and the resident match. Releasing it answers `occupied`. Destroy 5132, `advance` 29 days and find none. At 30 days one new 5132 is at Headquarters. The longest record is at most 200 bytes. Store broken text under the item's key and reload. The map starts, the schedule runs and the text stays as it was. Start and stop the feature twice. Nothing remains.
24. Milestone 8, detail. D and S at WEST, BACK and YARD with weather, light and actors frozen. Compare full detail with each reduced level from the same camera for 5131, 5132, 5171, 5181 and 5191, at the proposed switching sizes in pixels and at half and double those, from side, rear and above. Every pixel's red, green and blue may differ by at most 1 of 255. Repeat with open rear doors, a lit lamp and a missing door. Sizes that fail keep full detail.
25. Milestone 8, speed and memory. Use the browser's own clock, saved by a script added before the harness's `prime` replaces it. Put 25 ambulances at YARD in five rows of five facing north, 4.0 m apart with 8.04 m between row centres. They cover 18.4 × 39.2 m. Use YALL, force 4 full, 8 middle and 13 far, and open two. Time 20 groups of 30 `update` calls for 87 records, drop the first group and take the median. It is at most 0.10 ms per call. The vehicles take at most 452,000 triangles, 180 colour draws and 180 shadow draws, plus any extra from check 24's failed sizes. Added graphics time is at most 1.0 ms, from 60 draws of one frozen frame with and without them. Textures come to at most 16.08 MB compressed, or 64.31 MB while only uncompressed files load, each loaded once.

## Out of scope

- Calls, treatment, crews and their driving: `paramedic-response`, `emergency-dispatch` and `job-paramedic`.
- Carrying people, stair chairs in use and the lying pose: `stretchers-and-patient-handling`. Injuries: `damage-model` and `visible-injuries-and-recovery`.
- Flash patterns, sirens and light on walls: `emergency-lights-and-sirens` and `emergency-light-washes`. Drivers giving way: `yielding-to-emergency-vehicles`.
- Station and hospital buildings and care after arrival: `paramedic-stations`, the two hospital items and `hospital-emergency-care`.
- Uniforms: `work-uniforms`. Plates: `ontario-licence-plates`. Helicopters: `air-ambulance-helicopter`.
- The 20 ambulances of 2028, private transfer vans and other regions' ambulances.
