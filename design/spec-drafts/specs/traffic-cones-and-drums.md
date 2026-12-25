# Traffic cones, drums and channelizers

## Summary

This adds the orange cones, drums, tall channelizers, delineator tubes, markers and cone bars that road crews use in Waterloo and Kitchener, in real sizes and weights and with honest wear and damage. A car scatters them, a walker pushes them, and the player can pick them up, carry a short stack, set them down and nest them. A planner lays them out in the tapers and spacings that Ontario publishes, and a crew member can set them out and collect them in order. The two fixed cones in the West Heights forecourt become real objects, and the published closure of the Laurel Trail puts drums at both of its ends while it is shut. Results marked Node were computed with the project's own code in Node. The game was never run, so every on-screen result is a prediction the builder must confirm.

## References

All pages were read on 24 December 2026.

### Ontario practice

- [Ontario Traffic Manual Book 7, office edition, April 2022](https://www.publications.gov.on.ca/store/20170501121/Free_Download_Files/300958.pdf) is the main reference. Printed pages 64 to 72 show the devices and their condition grades, 223 and 224 set-up and removal, 240 and 241 the taper and spacing tables, and 262 to 279 the layouts.
- [Book 7 field edition](https://www.owensound.ca/media/wcefhy1b/otm-book-7-temporary-conditions-field-edition-april-2022.pdf) lists which device suits which duration in Table E on page 13.
- Cones are TC-51 in 450 mm (zone painting only), 700 mm and 1,000 mm sizes. The retroreflective collar is white, 100 to 150 mm wide, in the upper third and 100 mm below the top. The 1,000 mm drawing is a tall, almost straight tube.
- The construction marker is TC-52. Its 200 by 900 mm panel starts 300 mm above ground, for 1,200 mm in total, with alternating 100 mm orange and black bands.
- The barrel is TC-54. It is 1,000 mm high, with alternating black and reflective orange bands, near 100 mm each, a top band at least 330 mm across, a bottom band at least 360 mm across, and a rubber ring or sandbag ballast of at most 25 kg placed low.

**Orange and white barrels are American.** The request asks for them, but Book 7 specifies orange and black in Ontario, and page 65 photographs such barrels seated in tyre rings. The [Missouri drum drawing MGS-93-04E](https://www.modot.org/media/17446) shows the orange and white pattern of United States rules. So the public road barrel is orange and black, and an orange and white second finish serves private lots and construction yards.

### Products

| Fact | Source |
|---|---|
| 28 inch cone, 2.1 inch top, 9.8 inch cone bottom, 13.4 inch square base, 7 lb, PVC with a rubber base | [Brimar bulletin](https://www.safetysign.com/docs/Brimar_Traffic%20Cone%2028in7lbs.pdf) |
| PVC cones tip at 45° (10 lb) and 55° (7 lb), with 60% of the mass in the base | [Conversions Technology sheet](https://cdn.shopify.com/s/files/1/0291/8445/8804/files/ProductSheet_Safety_Cones.pdf) |
| 42 inch channelizer, stackable tiers, moulded handle, 16 lb recycled rubber base | [Plasticade LC42](https://www.trafficsafetystore.com/shop/42-inch-channelizer-cone-with-16-lb-recycled-rubber-base/LC42.md) |
| Channelizer about 8 inches wide at its foot, base at most 18 inches wide | [Missouri drawing MGS-02-10C](https://www.modot.org/media/17450) |
| Tyre ring, 24 lb, 22.5 inch bore, 34¾ inch outside | [Traffic Safety Warehouse](https://www.trafficsafetywarehouse.com/Traffic-Barrel-Tire-Ring/productinfo/4500) |
| 45 inch delineator tube, 6 inch diameter, 10 lb base, two 3 inch white collars | [Cortina tube at WebstaurantStore](https://www.webstaurantstore.com/cortina-ez-grab-45-orange-flared-post-delineator-with-10-lb-base-and-reflective-bands-03-734rbc/46603734RBC.html) |
| Short cone bar, 3.35 to 6.6 ft, 1.15 lb | [Boen TCB-36 listing](https://www.cabletiesandmore.com/retractable-cone-bar), read only as a search result because the page refused a direct read |

No source gives the height a nested cone adds to a stack, so those pitches are chosen.

### Closures

- [City of Waterloo Traffic_Closures](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Traffic_Closures/FeatureServer/0) had three rows. They are Conservation Drive, a Park Street sidewalk and the Laurel Trail from Seagram Drive to University Avenue West. The trail row gives bridge work, closed, 10 December 2026 to 6 January 2027.
- [City of Kitchener Traffic_Closures](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Closures/FeatureServer/0) had 76 rows, of which 38 were exact duplicates.

### Feel

The bar is a light street object in Grand Theft Auto V or Watch Dogs 2: it leaves the car at once, makes no difference to the car's line, and comes to rest somewhere believable. No footage was watched, so feel times are chosen, not timed, unless a source is named. A builder with video should compare one clip before accepting milestone 2.

## Player experience

Two small cones stand in the West Heights forecourt where they always did. Walking into one slides it ahead, and the student does not stop. The interaction prompt offers to pick it up. A small cone goes in one hand. A road cone needs both.

With a cone held, aiming at another cone of the same size offers to nest it into the held stack. Otherwise the prompt offers to set one down when the ground ahead is clear. Six road cones are the most a person can lift.

Driving through a line of cones throws them. Many are knocked ahead, topple and skid. Some go under the car, squash flat and spring back on their sides, scuffed. A few stay creased. A drum behaves differently: the hollow barrel leaves and the heavy rubber ring stops soon after.

From 10 December 2026 the Laurel Trail beside Seagram Drive has three orange and black drums across it, with three more at the University Avenue end, because the city closed it for bridge work. On 7 January 2027 they are gone. The student can walk around them on the grass or push one, but lifting one counts as taking city property.

On touch the same prompt is the action button.

## Behaviour and numbers

Units are metres, kilograms, seconds and degrees unless stated. Coordinates are east, up and south. Values marked chosen have no source.

### The families

| Kind | Height | Base | Body, foot to top | Mass | Nest pitch | Home use |
|---|---:|---:|---|---:|---:|---|
| `traffic-cone-450` | 0.457 | 0.267 square, 0.020 thick | 0.190 to 0.053 | 1.36 | 0.045 | Private lots and line painting |
| `traffic-cone-700` | 0.711 | 0.340 square, 0.025 thick | 0.249 to 0.053 | 3.18 | 0.060 | Short daytime work |
| `traffic-cone-900` | 0.914 | 0.356 square, 0.030 thick | 0.270 to 0.053 | 4.54 | 0.070 | Contractor yards |
| `traffic-channelizer-1000` | 1.067 | 0.406 square, 0.050 thick | 0.200 to 0.100 | 8.62 | 0.100 | The tall TC-51 tube |
| `traffic-tube` | 1.143 | 0.406 octagon, 0.050 thick | 0.152 straight | 5.90 | none | Lane edges and lots |
| `traffic-marker` | 1.200 | 0.400 square, 0.060 thick | 0.200 by 0.900 panel | 13.30 | none | TC-52 |
| `traffic-barrel` | 1.000 | 0.610 octagon foot | 0.520 to 0.400 | 4.54 | 0.100 | TC-54 shell |
| `traffic-ring` | 0.100 | 0.883 outside, 0.572 bore | rubber ring | 10.89 | 0.100 | Barrel ballast |
| `traffic-cone-bar` | 0.050 tube | rings 0.127 | 1.021 to 2.012 long | 0.52 | none | Spans two cones |

- The cones are the 18, 28 and 36 inch products. The 18 and 36 inch masses, 3 and 10 lb, and widths scaled from the bulletin's shape are chosen.
- The channelizer is a chosen 3 lb tube plus the published 16 lb base, 8.62 kg. The 0.406 m base is chosen, below the drawing's 0.457 m limit.
- The tube is a chosen 3 lb body plus the published 10 lb base, 5.90 kg.
- The marker is a chosen 2 kg panel and frame plus a 25 lb rubber base, 13.3 kg, because Book 7 requires ballast without giving a mass.
- The barrel shell is a chosen 10 lb. It narrows from 0.520 to 0.400 m, above the 0.360 and 0.330 m minimums. The 0.610 m foot is chosen because it is wider than the 0.572 m bore, so the ring holds the foot down.
- The 0.100 m ring thickness and every nest pitch are chosen so that collars and rims stay clear of each other.
- The bar is the short product because its closed length fits the 1.200 m two-hand limit.

Physics already uses `cone` for an ice cream, so every kind starts with `traffic-`.

### Bodies and balance

Each upright kind is one body with two shapes: a base box and a convex body. The base holds 60% of the mass for the three cones, as the sheet measured, 84% for the channelizer, 77% for the tube and 85% for the marker. The body is a thin shell, so its centre height above the base is `H (B + 2T) / (3 (B + T))`, with H the shell height, B its foot diameter and T its top diameter.

For the 700 cone H is 0.686, B is 0.249 and T is 0.053. That gives 0.269 m, or 0.294 m above ground. The whole centre is 0.6 × 0.0125 + 0.4 × 0.294 = 0.125 m high. It tips when leaned past atan(0.170 / 0.125) = 53.7°. The sheet's 7 lb PVC cone tips at 55°.

The solver treats every shape as solid and recentres the body on the result. Shares of 60% and 40% would put this centre at 0.103 m and the limit at 58.9°. So set the body's `share` to `(C − t/2) / (S − t/2)` and the base's to the rest. C is the centre in the table, t the base thickness, and S = t + `H (B² + 2BT + 3T²) / (4 (B² + BT + T²))`. For the 700 cone S is 0.238 m and the share 0.499. `read(handle).center` must equal the table. It did for all five cones and tubes in Node.

| Kind | Centre height | Tips past | Steady push at the top to tip |
|---|---:|---:|---:|
| 450 cone | 0.085 m | 57.5° | 3.9 N |
| 700 cone | 0.125 m | 53.7° | 7.5 N |
| 900 cone | 0.158 m | 48.4° | 8.7 N |
| Channelizer | 0.100 m | 63.8° | 16.1 N |
| Tube | 0.157 m | 52.3° | 10.3 N |
| Marker | 0.138 m | 55.3° | 21.7 N |
| Barrel in its ring | 0.188 m | 66.9° | 66.8 N |
| Bare barrel | 0.470 m | 33° | 13.6 N |

A barrel in its ring is one body of 15.43 kg. Its outer edge is the ring at 0.4415 m from the middle. In collision, carry the ring shape down to the ground, chosen so the pair does not rock first on its narrower foot.

Register three physics materials. `traffic-rubber` has friction 0.80 and restitution 0.10. `traffic-pvc` has 0.50 and 0.20. `traffic-pe` has 0.40 and 0.25. They are chosen so a base grips and a shell skids. On the `road` surface of friction 0.70, a rubber base gets sqrt(0.80 × 0.70) = 0.748.

All bodies use group `solid`, the only one the walker pushes. Rolling resistance is the default 3 rad/s² for cones and 1.5 rad/s² for barrels, chosen because a bare drum rolls further.

### Rest, contact and sleep

Street instancing is a spec and not yet code, so milestone 1 stores its own records and registers each device near the player as a `sleeping` body. A contact wakes that body, and after the solver's 0.5 s quiet test it sleeps in its new pose. A tipped cone is stored and drawn tipped.

Walking contact uses the existing clearance body in the player controller. It pushes any mobile `solid` body whatever its mass, even a ballasted barrel. In Node a capsule at 1.93 m/s slid the three cones upright, leaning at most 10°. The student's speed may fall by at most 15% for 0.20 s, both chosen.

### A car meets a cone

The car body is a box from 0.16 m above ground upward, and its wheels ride on whatever lies beneath them. Soft devices are cones, channelizers, tubes and barrel shells. Markers, rings and bars are stiff.

1. **Knocked.** The front first meets the skin at 0.16 m, just above the cone's centre. For a central strike with rotation locked, a 1,480 kg car at 13.9 m/s and a 3.18 kg cone with restitution min(0.14, 0.20) = 0.14 leave the cone at 13.9 × 1.14 × 1,480 / 1,483.18 = 15.81 m/s. The impulse is 50.3 N·s, so the car loses 50.3 / 1,480 = 0.034 m/s. In Node a free 700 cone left upright at about 15 m/s and never tipped, because its centre is so low. A real rim catches on rough road, so 0.10 s after a knocked upright device leaves the chassis, if it still slides above 3 m/s, one `torque` step gives it 10 rad/s forward, once per episode. In Node that laid all five cones and tubes on their sides when the car braked at 7 m/s². Both numbers are chosen from those runs.
2. **Tucked.** A car that does not brake catches the device again and would bulldoze it for ever. When a chassis moving at 3 m/s or more has touched a soft device for 0.15 s, or hits it a second time in one episode, the device takes its pressed shape and passes beneath. Three metres per second is chosen as a brisk parking speed, below which the car simply pushes, and 0.15 s to let the knock read.
3. **Run over.** A soft device already under a car takes its pressed shape when a wheel load above 300 N rests on it. A lying cone's base is 0.34 m tall, so the chassis usually reaches it before a wheel. A resting car puts about 3,630 N on each wheel, and a person cannot trigger it.
4. **Missed.** Nothing moves.

The pressed shape lies on the ground with its tip along the direction of travel. It is at most 0.050 m thick, or twice its wall where that is more, and always lower than 0.16 m, so the chassis clears it and the wheel rides over it. Mass and velocity stay the same. Reject the change if it would touch anything except the ground and the pressing vehicle, and keep the old shape.

`replaceParts` keeps the old mass centre, so it rejects the change back from pressed to full as a deep overlap with the ground. Milestone 2 adds an optional pose to it, or removes the body and registers it again with a new handle. Make shape changes from this Thing's `update`, never inside a physics listener, where calls are only queued.

Soft devices recover. After no wheel has pressed and no chassis has covered the device for 0.10 s, test the full shape, lying on its side, with an overlap query. If it is clear, restore the collision and blend the mesh back over 0.60 s. If it is blocked, stay pressed and test again every 0.25 s. The times are chosen. In Node four devices struck at 5 to 13.9 m/s went under and recovered this way.

One draw per device and episode decides what remains. The draw is the material library `hash` of the device ID, the text `press` and the episode number, modulo 100. PVC cones, tubes and channelizers stay creased for 0 through 14. Barrel shells stay creased for 0 through 59, because stiff polyethylene keeps a fold. Rubber bases and rings never crease. All others gain scuffs only. The shares are chosen to leave evidence without ruining every device.

### Barrel and ring

The seated pair is one body until a contact on the shell gives an impulse above 60 N·s. A central strike by a 1,480 kg car on the pair gives 15.43 × 1,480 / 1,495.43 = 15.27 kg of effective mass. Without rebound, 60 N·s is 60 / 15.27 = 3.93 m/s, or 14 km/h. With the live restitution of 0.14 it is 3.45 m/s. It is chosen so parking bumps move the pair whole.

On the split, remove the pair in `update`, register the ring and `launch` the shell with the ring as its `thrower`. That call already ignores the thrower for up to 0.10 s, which lets the foot leave the bore. The shell keeps the pair's velocity and spin. A car front passes over a ring that is only 0.12 m high, so the ring keeps a quarter of the pair's velocity, chosen for the drag of the foot. Return the rest of its momentum to the car with one `impulseAt`, so the total is unchanged. At 13.9 m/s the pair leaves at 13.9 × 1.14 × 1,480 / 1,495.43 = 15.68 m/s, the ring keeps 3.92 m/s, and it slides 3.92² / (2 × 0.748 × 9.81) = 1.05 m. Both keep their own IDs. If either body fails, remove what was made and register the whole pair again.

A crew or player can seat a bare shell in a ring by lifting the ring over it. It seats when the two centres are within 0.040 m on the ground plane and the shell is within 8° of upright. The bore leaves (0.572 − 0.520) / 2 = 0.026 m each side of the body, so the final fit corrects at most 0.040 m.

### Damage and life

The [damage model](../../src/things/damage-model/thing.ts) already turns physics impacts into damage for every part bound with `registerPart`. Bind each device's body shape under one key, with kind `prop`. Use profile `steel` for resistance 4 on flexible PVC and rubber, and `metal` for resistance 2 on barrel shells and marker panels. No flexible plastic profile exists. Read the result with `readPart` and `subscribe`. Never submit damage from `impact` events as well, or each hit counts twice. When a body gets a new handle, release the binding and register the same key again, which keeps its points. When breakable-street-props ships, it registers these devices as loose instead.

A 1,480 kg car at 13.9 m/s gives floor(13.9 × sqrt(1,480 / 60)) = floor(69.04) = 69 damage points. A cone loses floor(69 / 4) = 17 of 100 condition points and stays above the 75 mark. A barrel loses floor(69 / 2) = 34 and becomes damaged. At 0.74 m/s the dose is zero.

At zero condition a device becomes permanently flattened. It stays in the world and can be carried. Springing back never restores condition points.

### Wear and look

Wear comes from the shared bucket: 0 through 19 clean, 20 through 84 used and 85 through 99 worn.

- **Clean** is full fluorescent orange with a white collar.
- **Used** has base rubber marks, bumper scuffs and light grey film.
- **Worn** adds sun fade, splatter and torn collar film.

Buckets 97 through 99 start creased on contractor stock. Public closures use only 0 through 96, by taking the bucket modulo 97, because Book 7 removes devices with punctures or badly missing film. A placed set can request a fixed bucket for tests.

A crew inspection retires a barrel when 20% of its reflective film is damaged, which is Book 7's own limit. It retires a cone below 25 condition points, chosen to match the failing stage.

### Weather

Every second, read the wind at each standing device within 120 m of the player. The force is `0.6 × area × speed²`, with a chosen drag coefficient of 1.0. A 700 cone presents 0.686 × 0.151 = 0.104 m² centred 0.294 m up, so it tips at sqrt(5.30 / (0.6 × 0.104 × 0.294)) = 17.0 m/s. A bare barrel presents 0.46 m² at 0.5 m and tips at sqrt(13.6 / 0.138) = 9.9 m/s. In its ring it needs sqrt(66.8 / 0.138) = 22 m/s. Only wake a device whose tipping moment is exceeded, and apply the force with one `forceAt` of 120 steps.

Snow, wetness and salt film come from the surface weather owner.

### Hands and stacks

Use the existing inventory limits: one hand to 5,000 g and 600 mm, two hands to 20,000 g and 1,200 mm. The student's default pack, phone and wallet weigh 600 + 180 + 120 = 900 g, which leaves 19,100 g. Anything more lowers these counts. Inventory measures only the lowest device of a stack, so this item must check the stack height itself.

| Kind | Hands | Most in one lift | Lift mass and height |
|---|---:|---:|---|
| 450 cone | 1 | 14 | 19.04 kg, 0.457 + 13 × 0.045 = 1.042 m |
| 700 cone | 2 | 6 | 19.08 kg, 0.711 + 5 × 0.060 = 1.011 m |
| 900 cone | 2 | 4 | 18.16 kg, 0.914 + 3 × 0.070 = 1.124 m |
| Channelizer | 2 | 2 | 17.24 kg, 1.067 + 0.100 = 1.167 m |
| Tube, marker, ring, bare barrel, bar | 2 | 1 | as listed |
| Barrel in its ring | 2 | 1 | 15.43 kg |

Any 450 stack of two or more needs two hands.

- **Pick up** takes the aimed device, or the top one of a ground stack. Its reach, contact and carry times are those of the existing loose prop pick-up: reach starts at 0.19 s, contact is at 0.58 s and the carry pose is complete at 1.12 s. Aim at the top of the device. From 0.80 m the resolver then accepts it at the default camera pitch of 0.20.
- **Pick up stack** takes a whole ground stack when it fits the limits. The resolver shows one interaction offer at a time, so use its hold policy: a tap takes the top device and a hold of 0.40 s, chosen as clearly longer than a tap, takes the stack. The touch button only taps, so there the stack is built one device at a time.
- **Add to stack** appears while holding a nesting kind and aiming at another of the same kind. Activity refuses a pickup with full hands, so set `exchange` on this request.
- **Set down** is a `self` offer while holding, so any aimed target outranks it. It uses clear, level ground 0.72 m ahead, chosen as the middle of 0.50 to 0.94 m, the pick-up reach. The lowest device leaves the stack. Its base touches at 0.55 s, the hands open at 0.62 s and the student is upright at 0.95 s. They mirror the pick-up and are chosen. Ground steeper than 15° refuses, chosen well below the smallest tipping angle.
- **Drop** releases the whole load. The existing drops know only phones, food, the pack and satchels, so milestone 3 releases this load itself, as a body at its shown pose.

A nest accepts the same kind only. It engages when the upper centre is within 0.120 m of the lower one on the ground plane and within 10° of its axis, then settles to the pitch within 0.15 s. Ground stacks hold at most ten, chosen because ten 700 cones reach 0.711 + 9 × 0.060 = 1.251 m, below the 1.65 m pick-up height. A creased or flattened device refuses to nest.

A stack is one body with three shapes: base box, middle column and top cone. A contact impulse above 25 N·s, or a lean past 25°, separates it, from `update`, into its members at their current velocities. Both are chosen so a walker shifts a stack and a kick spills it.

A cone bar rests its rings over the tops of two cones that stand 1.021 to 2.012 m apart. There is no joint, so knocking a cone drops that end.

### Kicks

The kick press belongs to `kick-objects` and the throw press to `carry-and-throw-street-props`. The test boot is 3 kg at 8 m/s with restitution 0.10, all chosen. On a locked 3.18 kg cone it gives 3 × 3.18 / 6.18 × 8 × 1.10 = 13.58 N·s, or 4.27 m/s. If the base then only slides, it stops after 4.27² / (2 × 0.748 × 9.81) = 1.24 m. On a ballasted barrel it gives 3 × 15.43 / 18.43 × 8.8 = 22.10 N·s, or 1.43 m/s. In Node a free 700 cone kicked at 0.12 or 0.25 m slid upright, and one kicked at 0.45 m toppled.

### Set-out plans

`planRun` turns a stretch of road into ordered device positions. Its inputs are layout, posted speed, duration class, a centre line with widths, traffic direction, work start and end, lateral offset and device kind.

Use Book 7 Table B for short and long work. A is a full lane taper, B a shoulder or partial taper, C the buffer and D the greatest spacing, all in metres.

| Speed, km/h | A | B | C | D | Fewest in a taper |
|---:|---:|---:|---:|---:|---:|
| 50 or less | 60 | 20 | 30 | 6 | 5 |
| 60 | 85 | 30 | 40 | 9 | 7 |
| 70 | 155 | 55 | 50 | 9 | 9 |
| 80 | 180 | 60 | 60 | 12 | 11 |
| 90 | 200 | 70 | 75 | 12 | 13 |

For mobile and very short work use Table A: A 60, 85, 100, 100, 110; B 20, 30, 35, 35, 40; D 6, 6, 9, 9, 12; fewest 4, 5, 5, 7, 8. The taper controlled by a flagger is 15, 20, 25, 30 and 30 m. A speed between columns uses the higher one. Above 90 km/h the planner refuses.

The number in a taper of length L is `max(ceil(L / D) + 1, fewest)`, spaced evenly. At 50 km/h, B gives max(ceil(20 / 6) + 1, 5) = 5 and A gives max(ceil(60 / 6) + 1, 5) = 11. A straight run of length L uses `ceil(L / D)` more devices after the one it starts from. Where the line turns more than 15° within D, halve D there. Book 7 says to tighten on curves, and the half is chosen.

The layouts are shoulder work (TS-4), lane encroachment (TS-7), a lane with flaggers (TS-14), a lane closed (TS-20) and a full closing line (TS-21). Sidewalk closures (TS-23) use barricades, which belong to another item, so the planner returns that owner's name.

Cones serve short daytime work, barrels and markers anything overnight or longer than 24 hours, and barrels alone freeways. An overnight cone plan changes to barrels and says so. The 450 size is refused on roads except for line painting. A plan that leaves less than 3 m for a lane is refused with the measured width.

For a closing line across width W, start with n = round(W / 1.1), at least 1. For n above 1 use the spacing min(1.1, (W − 0.883) / (n − 1)). Reduce n until the spacing is at least 0.983 m, which leaves 0.100 m between rings. This gives three at 1.100 m across 3.30 m, and three at 1.0885 m across 3.06 m. The 1.1 m is chosen so no car or bicycle passes.

### Setting out and collecting

`SetOut` runs a plan as an ordered job for any actor. Placement moves downstream and collection is the exact reverse, as Book 7 says. Each step names a device, a target, a facing and a tolerance of 0.15 m along the road and 0.10 m across it, both chosen. The job counts a step only when the device stands within 5° of upright inside that tolerance.

The actor lifts from a source stack at the upstream end, carries up to the lift limit and returns when empty. A device knocked over before the job ends becomes the next step. A lost device is replaced from the source or reported short.

## States and edge cases

- **States.** Each device is `standing`, `tipped`, `pressed`, `held`, `nested`, `seated` or `away`. Its condition is `whole`, `creased` or `flattened`.
- **Falling over while held.** A knockdown, vehicle entry, swim or fast travel drops the load at the current pose, or at the first clear of eight points at 0.6 m. If none is clear, keep it held until one is.
- **Interrupted lift.** Before contact at 0.58 s nothing moves. After contact the device follows the hand owner's release rule.
- **Failed asset.** Keep the last good level, or the authored base and body boxes in plain orange where there is none. Retry once when the page is next requested, and report the asset name. Setup must catch this itself, because one feature that throws at startup stops every feature.
- **Failed page or save.** The feature host saves one record per Thing. A failed save keeps the live pose, and `snapshot(id).status` from save-state shows that it is not stored. A restart then uses the last saved pose, never both.
- **Water.** Floating is not simulated. A device in water stops at the bed and is recovered at the next inspection.
- **Pushed ahead of a car.** A stiff device cannot stay in front of a car. If it has touched the same chassis for 2.0 s, push it towards the nearer side at 8 m/s² until it is clear. In Node this cleared a marker from an 8 m/s car in 0.8 s. The 2.0 s is chosen to allow a visible drag.
- **Pressed under a parked car.** It stays pressed for as long as the wheel rests on it, including through a save.
- **Many at once.** The solver wakes a touched body at once and has no queue, so 48 awake devices is a figure to test at, not a limit it can hold. It is nearly three 17-cone runs, chosen. Sleeping bodies also query the ground every step, at a cost nobody has measured. Milestone 1 must time 17, 48 and 120 of them before it keeps the 40 m radius below.
- **Residents.** Resident routes test fixed collision only, so today a resident walks through a device. Avoiding loose objects belongs to the crowd owner. Residents lift devices only for a job owner.
- **Traffic.** Resident drivers cannot see cones today, because the traffic planner only avoids listed obstacles. The nearest traffic lane is 190 m from the test road below. Merging around a zone belongs to `traffic-driver-ai` and `road-work-zones`. Until they ship, no plan from this item is placed on a lane with resident traffic.
- **Light contact.** Any impact above 0.75 m/s currently stuns a resident driver for up to 1.6 s, even against a 1 kg object. Skip the stun when the impact's `impulse` divided by the car's mass is below 0.20 m/s. A cone at 13.9 m/s gives 0.034 m/s.
- **Theft.** Every device has a legal owner. Inventory's `take` records the case but tells nobody, and the present witness reaction is written for bags, cars and purchases only. So a lift prepares witnesses with `ctx.city.perception.prepare('bag', point)` before contact, commits `take` at contact, then calls `ctx.city.state.incident('Traffic device taken', 18, witnesses)`. The 18 is the existing fine for a bag. Only the first lift of a device counts, never a nudge or a car strike.
- **Closed dates.** A closure is active from 07:00 on its first day to 17:00 on its last day, Toronto time. The hours are chosen. A closure with a missing, reversed or invalid date is reported and not shown.
- **Change in view.** If a closure starts or ends while either end is on screen within 120 m, wait until the player looks away or leaves.
- **Upkeep.** At 07:00 each day, displaced devices of an active public closure return home if they are more than 120 m from the player. A stolen one is replaced by a new ID from the owner's stock. The daily check is chosen.
- **Two owners.** A second claim fails and names the first owner.

## Interfaces

### Files and startup

Put code in `src/things/traffic-cones-and-drums/`, tests in `tests/traffic-cones-and-drums.test.mjs`, Blender sources and the closure tool in `tools/things/traffic-cones-and-drums/`, and exports in `public/assets/things/traffic-cones-and-drums/`. Follow the [feature module rules](feature-modules.md). The default export in `thing.ts` has the ID `traffic-cones-and-drums`. `ctx.get` works only for IDs listed in `requires`, and a listed ID that is missing stops every feature. Milestone 1 requires physics-and-ragdoll, damage-model, game-clock, save-state, world-streaming, wind-field and material-library. Milestone 2 adds audio-system and sign-face-generator. Milestone 3 adds inventory-and-ownership, held-props-and-grips, interaction-arbitration, player-activity-state and character-animation. Never list an unshipped module. Import the asset pipeline's loader directly, because that Thing has no service.

### Service

Publish `TrafficDevices` with these calls.

- `create(source, revision, records)` registers homes. A record has `id`, `kind`, `finish`, `pose`, `state`, `bucket`, `owner` and `set`. It returns a removal function. An unknown kind, finish or owner, or an old revision, returns a named refusal and registers nothing.
- `read(id)` and `near(point, radius)` return frozen snapshots.
- `claim(set, owner, revision)` moves a set to a new owner and returns a receipt. `release` hands it back.
- `planRun(input)` returns `{devices, order, removal, notes}` or a named refusal. It is pure.
- `setOut(plan, source, actor)` returns a job with `next()`, `placed(id)`, `collected(id)`, `progress()` and `cancel()`.
- `press(id, load)` and `split(id, impulse)` are queued by the physics listener, run in `update` and are exposed for tests.
- `observe(fn)` reports moved, tipped, pressed, recovered, creased, split, nested, taken, placed, retired and failed events, each with ID, revision, cause and time. Events go out once per update, and a listener that throws is reported and skipped.

### What it uses

- **Street instancing.** Not built. Its spec names `registerFamily`, `stageRows`, `revise` and `bindSolver`. Until it ships, a local provider draws one instanced mesh per kind and level and registers a passive `sleeping` body for each device within 40 m. When the service ships, the provider hands its records over and removes its own meshes and bodies in the same step.
- **Breakable props.** Not built. Its spec names `registerProp` and `observeProp`. Until it ships, bind parts to the damage model as above. Never do both.
- **Physics.** Use `registerBody`, `replaceParts`, `material`, `overlap`, `impulseAt`, `on` and `wake` from the [physics service](../../src/things/physics-and-ragdoll/service.ts). `replaceParts` rejects an overlap deeper than 0.02 m, which is why recovery tests first. `cars.wheels(car)` gives each wheel's load and support, but needs the car object, and the list of cars is private. Add `cars.pressing(handle)`, which returns the total wheel load on one body. Bodies outside loaded 256 m tiles are suspended.
- **Hands.** Pick-up-and-hold is not built. Until it is, register an owner with player activity, the offers with [interaction arbitration](../../src/things/interaction-arbitration/index.ts), a profile per kind with [held props](../../src/things/held-props-and-grips/index.ts), and the units with [inventory](../../src/things/inventory-and-ownership/index.ts), whose `take` works only for the source that registered them. `main.ts` rewrites the held load each frame from `city.propHands`, so wrap that hook and fall through to the old one. In a stack the lowest device is the parent unit, and the others sit at numbered places in its `nest` bin. Setting the lowest down moves the rest to a new parent in the same batch. Two hands hold opposite sides at 45% of a single device's height, or beneath the base of a stack.
- **Clock, wind and save.** Read time from the game clock and wind with `WindField.sample`. Save through the Thing's own `version` 1, `accepts` and `save()`, holding only devices that differ from home, and call `ctx.checkpoint()` when one settles.
- **Sound.** Publish material names and impulses with each physics event for `material-impact-sounds`. The game has no recorded impact sound today. Until that item ships, milestone 2 adds one licensed thud and one plastic skid and plays them through the audio service, at most four at once.

### Code that changes

- `heightsForecourt` in [west-heights-lot.ts](../../src/west-heights-lot.ts) builds two cones from boxes and lathes and adds two fixed circles of radius 0.134 m and height 0.586 m. Delete those meshes and both circles. Its only caller is `src/west-perimeter.ts`. Keep `tests/west-heights.test.mjs` and `tests/city-deck.test.mjs` passing, and add a check that no fixed circle remains at either spot.
- The impact listener in [cars.ts](../../src/things/physics-and-ragdoll/cars.ts) gains the light contact rule. Keep the existing stunned-driver test, which hits a fixed post.

### Who takes over what

- `road-work-zones` decides zones, dates and signs. It calls `planRun` and claims the Laurel Trail set by its feed ID, keeping the device IDs.
- `job-construction-flagger` uses `setOut` and owns pay and scoring.
- `incident-scenes` calls `create` with its own owner, and `release` when the scene clears.
- `municipal-service-fleet` and `utility-company-trucks` carry stock. A truck supplies a socket per stack of ten 700 cones or four ringed barrels, and calls `setOut` with its crew.
- `construction-signs-and-flaggers` owns signs. Each closing line gives it one empty sign point 1.0 m upstream of the middle device.
- `construction-barriers-and-hoarding` owns TC-53 barricades and concrete barriers. `event-barricades` owns crowd barriers.

## Coverage

Devices stand only where the game or a published record puts them, never at random.

| Place | What appears | Basis |
|---|---|---|
| West Heights forecourt, (626.539, 914.570) and (629.998, 912.536) | Two 450 cones, facing the lot's 0.5314 radian yaw | Existing pair, 0.521 m high on a 0.278 m base, closest to the 0.457 m product |
| Laurel Trail at Seagram Drive | Three barrels in rings | City feed, 10 December 2026 to 6 January 2027 |
| Laurel Trail at University Avenue West | Three barrels in rings | Same row |

The Seagram line crosses the middle of the last trail section, which is 3.30 m wide. The barrels stand at (558.81, 94.39), (558.14, 95.27) and (557.48, 96.14), on floors of 0.173, 0.074 and −0.013 m. The gaps are 1.100 − 0.883 = 0.217 m.

The University Avenue line is 4.0 m inside the trail's mouth, where it is 3.06 m wide. The barrels stand at (337.69, −76.31), (337.11, −75.39) and (336.53, −74.47), with gaps of 1.0885 − 0.883 = 0.2055 m.

Barrels are inferred there. The feed does not say what the city used, and Table E gives barrels for work longer than 24 hours. Record `inferred: true`, and let an observation replace it.

`node tools/things/traffic-cones-and-drums/closures.mjs` turns both feeds into a dated file. It removes exact duplicates, checks dates and classes each row as road, trail or sidewalk. On this spec's snapshot it must report 3 Waterloo rows, 76 Kitchener rows and 38 duplicates, so 41 unique closures. One lies inside the playable circle. The rest are listed as outside coverage or, for a sidewalk, under the barrier owner. A road closure waits for its zone owner, because resident drivers cannot see a bare line.

The game ships the snapshot and never calls either service.

## Art direction

Match the finish of the approved blue-capped hydrant and STOP sign. Devices should read as soft, thick moulded plastic that has lived outdoors.

- **Cones.** One orange skin with a thick, rounded open top. The hole is real. A moulding seam runs down two sides. The square base has chamfered corners, small feet and a visible step at the skin. Round edges by 2 to 4 mm.
- **Collar.** A separate sleeve 125 mm wide starting 100 mm below the top, so it ends 225 mm down, inside the upper third of 237 mm on the 700 cone. It stands 1 mm proud, with a slightly wrinkled lower edge on worn devices. The 450 cone in the lot keeps its existing white band 0.089 m high.
- **Channelizer.** Five shallow steps, a moulded loop handle and a black base of recycled rubber with visible crumb.
- **Tube.** Two white collars 76 mm high and a dark octagonal base.
- **Marker.** A flat panel with 100 mm orange and black bands on a black rubber foot.
- **Barrel.** From the top down, eight bands of 100 mm alternate orange and black, starting with orange, then a 200 mm black foot. The body steps in slightly at each band so they stack. The orange and white finish uses 150 mm bands.
- **Ring.** A cut truck tyre sidewall, matte black, with faint shapes that spell nothing.
- **Bar.** Two telescoping tubes in orange with white bands and an open ring at each end.

Start with orange `#f0591e` for clean, `#dd6a35` for used and `#d98a5e` for worn. They are chosen around the existing `#e46729`. Check them in Clear, Overcast and night captures. The collar and orange bands use the reflective film response from the sign face generator so headlights brighten them. That code serves only flat sign panels, and only its test page supplies beams, because no car in the game has headlamp beams yet. Milestone 2 exports the response from `beams.ts` for curved sleeves and reads the same beam snapshot. Register `traffic-rubber` as a finish on the plastics family with roughness 0.92, chosen because no rubber family exists.

Creases bend the body by 12 to 25° at 40 to 60% of its height, with a flat pinch at the fold and pale stress lines. A flattened cone keeps its square base and folds its skin to one side.

| Model | Full, middle, low triangles | Draws |
|---|---|---:|
| Any cone, channelizer or tube | 1,600 / 500 / 140, but 100 low for the 450 | 1 |
| Marker | 900 / 300 / 100 | 1 |
| Barrel | 2,000 / 600 / 160 | 1 |
| Ring | 400 / 100 / 40 | 1 |
| Bar | 700 / 250 / 80 | 1 |

Creased and flattened forms are morph targets on the same mesh. The asset pipeline accepts only embedded PNG maps, which are uncompressed on the graphics card. It also treats a model of 0.5 m or less as small, with 100 low triangles and 512 px maps. So all kinds share one set of three 512 px maps, 3 × 4 × (4 × 512² − 1) / 3 = 4,194,300 bytes with mipmaps. Keep geometry for all kinds below 1.5 MB, for 5.7 MB in total.

The hardest supported view is 60 barrels with rings: 6 near, 20 in the middle and 34 far. That is 6 × 2,400 + 20 × 700 + 34 × 200 = 35,200 triangles. One low shadow pass adds 60 × 200 = 12,000, for 47,200, below the 50,000 phone share. Two models in three levels plus two shadow batches make 8 draws, below 16. If a reduced model fails the pixel comparison, draw the full one.

## Milestones

```json
[
  {
    "title": "Real cones in the West Heights lot",
    "goal": "Replace the two fixed lot cones with modelled, textured cones in three road sizes that stand, tip at the measured angle, get nudged by a walker, settle and keep their new pose after a reload."
  },
  {
    "title": "Every device, and cars that scatter them",
    "goal": "Add the channelizer, tube, marker, barrel, ring and bar with all wear and damage forms, and make cars knock, tuck, press and split them in the live solver with springback and light driver reactions."
  },
  {
    "title": "Pick up, stack, set down and kick",
    "goal": "Let the player lift, nest, carry and set down devices within the real hand limits, seat a barrel in its ring, hang a bar, and give kick and throw owners bodies that respond correctly."
  },
  {
    "title": "Real work zone patterns and crews",
    "goal": "Plan Ontario tapers, tangents and closing lines from the published tables and run a worker through setting out and collecting a full lane pattern in the correct order."
  },
  {
    "title": "Published closures, coverage and cost",
    "goal": "Place the dated Laurel Trail closure from both city feeds, report every other closure and its owner, hand sets to new owners, and prove streaming, reduced detail and frame cost."
  }
]
```

## Acceptance checks

### Setup for every check

Milestone 1 supplies `node tools/things/traffic-cones-and-drums/check.mjs --through N --out DIR` for N from 1 to 5, and `registerCapture('traffic-cones-and-drums', adapter)` with prepare, ready, target, observe and dispose. On loopback only, provide `devicesQA.reset`, `advance`, `spawn`, `tilt`, `boot`, `car`, `wind`, `beam`, `clock`, `bucket`, `actor`, `failAsset`, `failSave`, `restart`, `lock` and `trace`. The solver cannot lock rotation, so `lock` swaps in boxes of the same mass and material with aligned centres and gravity off. Add calls when a milestone needs them. Fixtures use production code in an isolated store.

Use a fresh desktop run at 1280 × 720, pixel ratio 1, vertical field 56°, seed 17, Clear, 6 October 2026 at 13:00 Toronto time, with 60 updates a second and two 1/120 s physics steps in each. Put the date in the harness fields `when` and `seed`. The harness holds that minute fixed, so each stated time is its own case, and `clock` pins the game clock to cross a time. Hold wind at zero unless a check sets it. Wait for `walk`, the body, the terrain at the place, `walk.materialQA.settled()` and this module's `ready` event with named pages and models. Freeze other traffic and residents in fixtures.

Poses give east, south, yaw and pitch in radians. Forward is (−sin yaw, −cos yaw). The floors come from the map data.

- **W**, the lot, is (628.06, 917.156, 0.5319, 0.20), floor 0.499 m. It faces the cone at (626.539, 914.570) from 3.00 m. The wide camera is at (634, 6.5, 922) towards (628.2, 0.5, 913.5).
- **L**, Seagram Drive, is (562.14, 98.27, 0.9265, 0.18), floor 0.242 m. It faces the middle barrel from 5.0 m. The wide camera is at (566, 7, 106) towards (558.1, 0.4, 95.3).
- **M**, University Avenue West, is (332.88, −78.06, −2.134, 0.18), floor 2.981 m. It faces the middle barrel from 5.0 m. The wide camera is at (329, 9.5, −84) towards (337.1, 3.3, −75.4).
- **T**, Frank Tompa Drive, is (−777.22, −676.47, −1.1254, 0.18), floor 15.106 m. The road is straight, 111.674 m by 10.25 m, with no resident lanes. Station s runs from (−781.30, −675.74) along (0.902445, −0.430806). Offset o is positive to the right along (0.430806, 0.902445). The wide camera is at (−783.37, 25.4, −684.72) towards (−732.09, 15.5, −698.01).

In every isolated collision test place the device at T, station 45, offset −3, on its measured floor.

### Checks

1. Milestone 1 at W with no input shows two orange cones with white collars and dark, square bases, one straight ahead and one to the right. The wide camera shows both. Place the 700 and 900 sizes 1 m apart beside a hydrant at T and capture front, side and top, with the open hole visible. Measured heights are 0.457, 0.711 and 0.914 m within 0.005 m, and bases are 0.267, 0.340 and 0.356 m within 0.005 m. The old meshes are gone, and an outdoor collision query finds no fixed circle at either lot position.

2. Milestone 1 at T holds a 700 cone leaning on one base edge and releases it at rest. At 50° it returns upright. At 57° it falls. The limit is 53.7°. Repeat with the 450 cone at 54° and 61°, and the 900 cone at 45° and 52°. Each sleeps within 4 s. In Node all six went the right way within 2.1 s. Never use a corner, which takes a larger angle.

3. Milestone 1 at W presses W at 0 s and releases at 2.0 s. The student's 0.29 m capsule first touches the cone's sloping skin with centres 0.346 m apart, after 3.000 − 0.346 = 2.654 m. Walking reaches 1.93 m/s evenly over 0.3 s, so contact is at 2.654 / 1.93 + 0.15 = 1.525 s, within 0.05 s. The cone moves at least 0.30 m by 3.0 s. Player speed stays at or above 1.93 × 0.85 = 1.64 m/s through the touch. The other cone does not move. Then walk past on the right with 0.60 m between centres, more than 0.290 + 0.189 = 0.479 m, and require no contact and no awake body. The shuttle blocks the left side.

4. Milestone 1 at W lets the cone from check 3 sleep, checkpoints, restarts, and finds the cone in the same pose within 0.005 m and 0.5°. Reject the save once and restart: the last committed pose returns, with one cone and one body. Reject the cone model once: a plain orange form with the right collision appears, the failure names the asset, and the next page request replaces it. Compare automatic detail with forced full detail from W at 3, 10, 25 and 60 m and from the wide camera. Coverage masks are identical and colour channels within 1 of 255, including just before and after each level change.

5. Milestone 2 at T lines up all nine models, then clean, used and worn copies with buckets 0, 20 and 85, then creased and flattened ones. Heights match the table within 0.005 m. The road barrel shows four orange and four black bands above a black foot. The second finish shows orange and white. Capture the front from 2 m and a wide view. In a 21:00 case supply a low beam from 20 m with `devicesQA.beam`: collars and orange bands brighten, and plain plastic does not.

6. Milestone 2 at T uses an isolated 1,480 kg car body moving along the road at 13.9 m/s with its front 4.17 m from the skin of a 700 cone. Contact is at 4.17 / 13.9 = 0.300 s within one step. In the locked fixture the cone leaves at 15.81 m/s and the car at 13.866 m/s, each within 0.02 m/s. Momentum matches within 0.1%. Then unlock everything. With the car braking at 7 m/s² from contact, the cone topples, moves at least 3 m, never sinks more than 0.02 m into the road and sleeps on its side within 8 s. With no braking, it passes beneath the car and recovers on its side within the same limits. A staged resident driver is not stunned. A 1,000 kg target at the same speed still stuns that driver, since 13.9 × 1.14 × 1,000 / 2,480 = 6.39 m/s.

7. Milestone 2 at T lays a 700 cone across the left wheel path of a car moving at 8 m/s. It becomes pressed within 0.15 s of the chassis touching it, plus two steps. Its thickness is at most 0.050 m, and the wheel rises and falls without the car leaving its line by more than 0.10 m. Force the crease draw to 15: after 0.10 s uncovered it regains its full shape over 0.60 s. Force 14: it stays creased. Repeat a barrel shell with 59 and 60. In a fixture with a cone already beneath a car, a wheel load of 299 N leaves it whole and 301 N presses it. Park a wheel on it for 5 s and restart: it is still pressed. Block recovery with a fixed plate 0.20 m above it, and require it to stay pressed until the plate is removed, then recover within 0.25 + 0.60 s and two steps.

8. Milestone 2 at T strikes a seated barrel with the same car. At 3.8 m/s, in the locked central fixture with no rebound, the impulse is 15.27 × 3.8 = 58.0 N·s and the pair stays whole. At 4.1 m/s it is 62.6 N·s and the pair splits. Combined momentum of car, shell and ring before and after the split matches within 0.1%. In a free run at 13.9 m/s the ring slides 1.05 m within 0.30 m, the shell travels further than the ring and nothing remains under the car after 5 s. A cone loses 17 condition points and a barrel 34 at 13.9 m/s. At 0.74 m/s neither loses any. Fail the creation of the shell once: the whole pair remains.

9. Milestone 2 at T sets a steady wind across the road with `devicesQA.wind`. A 700 cone stands at 16 m/s and tips at 18 m/s, around 17.0. A bare barrel stands at 9 and tips at 11, around 9.9. In its ring it stands at 20 and tips at 24, around 22. Allow 1 s to read the wind plus 3 s to fall. A cone 130 m from the player does not wake at 24 m/s.

10. Milestone 3 stands at (626.945, 915.259), 0.80 m from the lot cone on the line from W, with yaw 0.5319 and pitch 0.20. Press the interaction key at 0 s. The cone is in one hand at 0.58 s and carried at 1.12 s, each within 0.05 s, with the palm on its surface. Walk to the second cone and add it: two are nested 0.045 m apart in two hands. Then set one down with nothing aimed at. Its base touches at 0.55 s and it stands within 5° of upright. Capture the chase view and both hands from the side. Interrupt a lift at 0.40 s: the cone is untouched. For the witness run, place a resident from `crowd.selected` at (625.42, 912.67), 3.0 m ahead and facing the student. After the lift, the newest entry in `city.state.data.incidents` reads `Traffic device taken`, its witnesses hold that resident's numeric city ID, and `reports` rises by one. With the resident turned away it has none.

11. Milestone 3 at T builds held stacks. Six 700 cones lift at 19.08 kg with the 0.90 kg of default pack, phone and wallet, for 19.98 kg. The seventh is refused, since 22.26 + 0.90 = 23.16 kg. Fourteen 450 cones lift at 19.04 kg and a fifteenth is refused. A tap on a ground stack takes one device and a 0.40 s hold takes all that fit. On the ground, ten 700 cones measure 1.251 m within 0.02 m and an eleventh is refused. A 24 N·s side impulse moves the stack whole and 26 N·s separates it into ten devices with ten different IDs. A creased cone and a 450 cone are refused by a 700 stack. Ground at 14° accepts a cone and at 16° refuses it.

12. Milestone 3 at T uses the test boot. In the locked fixture a 700 cone leaves at 4.27 m/s and a seated barrel at 1.43 m/s, each within 0.05. With the base sliding only, the cone stops after 1.24 m within 0.10 m. With everything free and the boot at 0.45 m height, the cone topples and the barrel stays within 0.5 m. Hang a bar on two 700 cones 1.60 m apart, then kick one cone: its end drops and the other ring stays on until its own cone moves. At 2.10 m apart the bar is refused, because it reaches 2.012 m. Lift a ring over a bare shell 0.035 m off centre and it seats. At 0.050 m it does not.

13. Milestone 4 at T plans a lane encroachment at 50 km/h with the taper starting at station 10, offset 4.50, and a run at offset 1.10. The taper is 20 m, the buffer 30 m, the work area runs from station 60 to 78 and the closing taper is 20 m. The entry taper has 5 cones at stations 10, 15, 20, 25 and 30. The straight run adds ceil(48 / 6) = 8, at 36 to 78. The closing taper adds 4, at 83, 88, 93 and 98. The total is 17. The first stands at (−770.34, −675.99) and the last at (−690.92, −713.90), within 0.02 m. The road left open is 5.125 + 1.10 − 0.17 = 6.055 m, or 3.03 m each way, above 3 m. At offset 0.90 it is 5.855 m, or 2.93 m each way, and is refused. Check the 60, 70, 80 and 90 km/h shoulder tapers: 7, 9, 11 and 13. At 95 km/h the plan is refused. An overnight request returns barrels.

14. Milestone 4 at T gives the plan to one staged worker, because no resident job drives this yet, with 17 cones stacked 6, 6 and 5 at station 10. Cones 1 to 17 go down in order. At 1.4 m/s the worker walks 26 + 26 + 62 + 62 + 88 = 264 m in 188.6 s. Three lifts of 1.12 s and 17 placements of 0.95 s add 19.5 s, for 208 s. Accept 195 to 230 s, chosen for turning. Every cone is inside its tolerance. Record both T views. Collection runs 17 to 1. In a second run knock over cone 4 while the worker sets cone 8, and require cone 4 to be the next step. Then drive the 1,480 kg car along offset 1.10 from station 32 to 80 at 13.9 m/s. It strikes cones 6 to 13. All 17 IDs still exist once each and sleep within 10 s.

15. Milestone 5 at L uses a case at 15 December 2026, 13:00. Three orange and black barrels in rings cross the trail at the listed positions within 0.02 m and stand level with the ground. Repeat at M. Walk straight at the 0.217 m gap: the student, 0.58 m wide, cannot pass without moving a barrel, and can walk around on the grass. At 6 October 2026 there are none. Check 10 December at 06:59 and 07:00, and 6 January 2027 at 16:59 and 17:00, with the player over 120 m away: absent, present, present, absent. With the player watching, move `clock` from 16:59 to 17:00: they stay until the player turns away. Move one barrel 10 m, leave by more than 120 m and move `clock` past 07:00: it is home. Run the closure tool on the saved feeds: 3 and 76 rows, 38 duplicates, 41 unique and one inside the circle. Reverse one row's dates in a copy and require a report and no devices. Claim the set for a test owner: IDs and poses are unchanged, and a second claim fails.

16. Milestone 5 at T creates 60 barrels with rings in three rows from station 6 to 101, 5 m apart: 20 × 3 = 60. Compare automatic and full detail in the T view, the wide view and a walk along the first 40 m, with the limits in check 4. Then follow the performance budget procedure with three runs, a control and no observer in the timed run, on desktop and on a touch profile at 844 × 390. Under its first shares, this item adds at most 32 draws, 100,000 triangles and 32 MiB on desktop, and 16 draws, 50,000 triangles and 16 MiB on touch, with at most 1 and 2 ms at the 95th percentile. The scene limits are 20 ms at the 95th percentile and 50 ms at worst on desktop, and 35 and 70 ms on touch. A recorded busy place already reached 30.6 ms, so also time an unchanged build and report its overrun separately. Drive through the middle row in a second run, record the most devices awake, and hold the same limits with 48 awake. Travel away and back ten times: bodies, meshes, listeners and memory return to the first visit's counts, with memory within 1 MiB.

At every milestone run `npm test`, which covers the west heights, city deck, inventory and damage files in `tests/`. It skips tests beside the code, so also run `node --test` in the physics, damage and player controller folders.

## Out of scope

- Road work places, dates, signs, trenches, plates and signals belong to `road-work-zones` and `construction-signs-and-flaggers`.
- Drivers' reactions to a zone belong to `traffic-driver-ai`.
- Barricades, fences, barriers and tape belong to the barrier and event items. Fixed lane posts belong to `bike-lane-separators`.
- The kick press belongs to `kick-objects`, and throwing or fighting with a cone to `carry-and-throw-street-props`.
- Crew, trucks and pay belong to the fleet, job and resident items, and impact sounds to `material-impact-sounds`.
- Floating, burning and cutting are excluded.
