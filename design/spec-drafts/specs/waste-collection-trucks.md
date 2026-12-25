# Garbage, green bin, recycling and yard waste trucks

## Summary

This item builds the trucks that empty the carts, boxes, bags and bins of Waterloo and Kitchener. A side loader hugs a black or green cart with an automatic arm, tips it over the hopper and sets it back. A front loader lifts the big bins of apartments, plazas and campus over its cab. A recycling truck and a rear loader are worked by hand, because the Region of Waterloo still collects blue boxes, yard waste and bulky items that way. On collection day the trucks crawl from house to house while cars queue and pass. The player can watch, get in the way, steal any truck and work its lift. Plain stand-ins serve until the items for real carts, bins, schedules and crews exist.

## References

I read these sources on 24 December 2026, by fetching known pages, because no search was possible. I have not run the game, a browser or Blender, and I timed no footage. Statements about the game come from its code, its data and small Node scripts.

**How the Region collects**

- [Background on carts](https://www.regionofwaterloo.ca/programs-and-services/garbage-and-organics/curbside-collection/background-information-on-carts/). Cart collection began in March 2026 for about 161,000 homes. The driver stays inside.
- [Information kit for carts](https://www.regionofwaterloo.ca/media/i5ggnrfc/information-kit-for-carts.pdf), fall 2025. Cart sizes, volumes and limits, 0.6 m of clearance, arrows toward the street, collection from 7 a.m. to 6 p.m., and yard waste and bulky items by hand. The green cart's lid lock opens when the truck turns it over. Its drawing shows a black body, lime green tail and yellow gripper.
- [Collection requirements](https://www.regionofwaterloo.ca/programs-and-services/garbage-and-organics/waste-collection-requirements/). Set out from 17:00 the day before until 07:00, and back in by 09:00 the day after. Each material has its own truck and time. Carts behind parked cars or snowbanks are left.
- [Downtown kit, January 2026](https://www.regionofwaterloo.ca/media/xrdhm5wc/designated-downtown-collection-infromation-kit-january-2026.pdf) and [downtown page](https://www.regionofwaterloo.ca/programs-and-services/garbage-and-organics/garbage/designated-downtown-areas-waste-collection/). 360 L black and blue carts, out by 06:00, on Monday, Wednesday, Friday and Saturday, or Monday and Thursday in Belmont Village. Cardboard goes by hand.
- [Yard waste](https://www.regionofwaterloo.ca/programs-and-services/garbage-and-organics/organics-and-compost/yard-waste/). Bags, cans and bundles up to 23 kg.
- [Landlords page](https://www.regionofwaterloo.ca/programs-and-services/garbage-and-organics/garbage/landlords-and-property-managers/) and [questions about carts](https://www.engagewr.ca/carts). The Region serves buildings of up to six units. Larger ones hire a private hauler. Three to six units share two green carts and have one garbage cart each.
- [Council report, 7 October 2025](https://media-003-ca.cdn.govstack.com/regionofwaterloo-018-ca/media/aw4lnyr3/ees-wms-25-003-curbside-waste-collection-changes-implementation-update.pdf). One contractor collects garbage and organics.
- [Circular Materials, Waterloo Region](https://www.circularmaterials.ca/resident-communities/waterloo-region/). A second contractor collects home recycling every second week from blue boxes, paper apart from containers.
- [2026 calendar](https://www.circularmaterials.ca/wp-content/uploads/2026/02/Waterloo-Region-2026-140142-2026-Waste-collection-calendar-and-sorting-guide-FinalAccess.pdf) and [2027 calendar](https://www.regionofwaterloo.ca/media/k3cdl1t2/2027-waste-collection-calendar.pdf). Tuesday to Friday, in zones A1, A2, B1 and B2.
- [Collection address layer](https://utility.arcgis.com/usrsvcs/servers/895b161eda6a4eddb09b12a908769597/rest/services/OpenData/OpenData/MapServer/70) and [collection area layer](https://utility.arcgis.com/usrsvcs/servers/9a58bf50af82457db81c892f2f9e7ccd/rest/services/OpenData/OpenData/MapServer/69), open data. They give service, zone, day and units.
- [University of Waterloo waste page](https://uwaterloo.ca/sustainability/operations/waste). It names no hauler and no bin places.

**Sizes and times of the machines.** Never show these makers' names or shapes of badges in the game.

- [Automated side loader sheet, 31 March 2026](https://labrietrucks.com/app/uploads/sites/2/2026/03/aurh-trifold-web-03312026.pdf). Reach 3.658 m, lift 454 kg, every arm time, and an average of 180 pick-ups an hour.
- [Recycling side loader sheet, October 2024](https://labrietrucks.com/app/uploads/sites/2/2024/10/top-select-trifold-web-10022024.pdf), [rear loader sheet, June 2026](https://leachtrucks.com/app/uploads/sites/3/2026/06/2riii-trifold-web-06112026.pdf) and [front loader brochure](https://wittketrucks.com/app/uploads/sites/4/2022/05/wittke-vbinz-brochure.pdf) with its [web page](https://wittketrucks.com/front-loaders/starlight), which gives 14 s for a full lift.
- [Cab-over chassis sheet](https://d3w5dxa1iffln.cloudfront.net/media/2763/acx-spec-6x4.pdf). Wheelbase 5.334 m, bumper to axle 1.778 m, frame 1.064 m high, gross mass 29,937 kg.
- [Plastic front-load bins](https://www.toter.com/product/plastic-front-end-load-dumpsters-fels/). The 4 cubic yard bin is 2.090 × 1.524 × 1.793 m, weighs 142 kg and holds 909 kg.
- [GTA Wiki, Trashmaster](https://gta.wiki/w/Trashmaster). The garbage truck of GTA IV carries two workers on its back and is slow and heavy, but its lift can't be used. Here the working lift is the point.

**In the game**

- [vehicle-framework](vehicle-framework.md), [vehicle-lights](vehicle-lights.md), [vehicle-handling-physics](vehicle-handling-physics.md) and [snow-clearing-fleet](snow-clearing-fleet.md) are specs without code. `vehicle-catalogue` has only a wishlist entry. [offscreen-city-simulation](offscreen-city-simulation.md) is built and has the unit class `garbage`. It knows no carts: `cart-empty` is only a name that its test uses for a work call.
- `src/traffic.ts` drives 41 directed lanes. A car moves sideways only around a parked car, and only into a parallel lane of the same direction. It knows four car bodies. Nothing drives a machine away from these lanes.
- The game has litter stations but no curb carts, no dumpsters and no trucks of this kind. The street survey has no dumpster row, and [OpenStreetMap](https://www.openstreetmap.org/node/1572269115) has only three waste container points in a box of 5.7 × 5.8 km around the campus.

**What I could not source.** Truck counts and models, who serves the campus and where its bins stand, empty cart masses, typical fill, share of homes that set out, and Ontario's height and axle limits. The wishlist asks for arms for every stream. The sources show them only for garbage, organics and downtown carts, so homes keep blue boxes here.

## Player experience

It is a Wednesday morning in October on Albert Street. Black carts stand at the curb with their arrows to the road. A dark truck with a lime tail and amber beacons crawls along the right side, brakes sigh, and it stops with its arm beside a cart. Yellow fingers close with a thump. The cart rises, turns over, shakes twice, and its lid claps against the hopper. Bags tumble in. The cart comes down a little crooked, the arm folds, and the truck rolls to the next house. The driver never leaves the cab.

Cars queue behind it until one passes through a gap. If the player walks into the arm's space, it freezes and the driver honks.

Later a green cart truck comes, in other weeks a recycling truck, whose driver tips boxes into a bucket, and a rear loader with two workers on its steps. On campus a front loader lifts a bin over its own roof.

The player can enter any truck with E, drive with WASD and press 1 to empty the nearest cart. The arm helps with the last centimetres. A stolen truck can empty the whole street, spill bags, knock carts over and be chased. Nobody ever has to wait for a truck: walking past, crossing and driving around it always work.

## Behaviour and numbers

Values with a named source come from that page. All other values are chosen, with the reason beside them or at the head of their part.

### Trucks

All four use the cab-over chassis sheet. Axes are +x right, +y up and −z forward from the ground under the middle of the whole length. Empty mass is chosen so that a full truck stays under the 29,937 kg of the chassis.

|Row|Work|Length × width × height|Axles, z|Empty mass|Payload|
|---|---|---|---|---|---|
|`side-cart`|arm for garbage, organics and downtown carts|9.754 × 2.591 × 3.680 m|−3.099, +1.549, +2.921 m|16,300 kg|11,000 kg, 22.2 m³|
|`front-bin`|forks for bins|9.220 × 2.591 × 4.061 m, forks add 1.905 m when down|−2.832, +1.816, +3.188 m|16,600 kg|10,600 kg, 27.5 m³|
|`box-recycler`|bucket for blue boxes|9.703 × 2.591 × 3.655 m|−3.074, +1.574, +2.946 m|14,500 kg|4,536 kg, 32.1 m³|
|`rear-hand`|yard waste, bulky items, cardboard|9.627 × 2.591 × 3.426 m|−3.036, +1.612, +2.984 m|15,400 kg|11,340 kg, 19.1 m³|

Lengths add the 2.388 m from bumper to body, which is 1.778 + 0.610, to the body lengths of 7.366, 6.832, 7.315 and 7.239 m. Heights add the 1.064 m frame. The full side loader with a 75 kg driver weighs 16,300 + 11,000 + 75 = 27,375 kg.

Top speed is 90 km/h, enough for the road to the landfill. Steering reaches 40°, so the outer front corner follows a 10.45 m radius. Best acceleration is 1.0 m/s² empty and 0.8 m/s² full, because the 283 kW engine gives about 0.83 m/s² at 10 m/s with 80% reaching the wheels. Full braking is 5.0 m/s².

The `box-recycler` has a second, low control place on the right with an open doorway, as on the sheet. The `rear-hand` has two steps and grab bars at the tail, 0.45 m above the road, one easy step up.

### Carts, boxes and bins

|Kind|Size, depth × width × height|Volume and limit|Empty mass|Used for|
|---|---|---|---|---|
|`black-240`|0.69 × 0.68 × 1.11 m|240 L, 90 kg|15 kg|garbage|
|`black-120`|0.62 × 0.48 × 0.96 m|120 L, 45 kg|9.5 kg|garbage|
|`green-100`|0.62 × 0.48 × 0.98 m|100 L, 38 kg|10 kg|organics|
|`black-360`, `blue-360`|0.85 × 0.74 × 1.11 m|360 L, 135 kg|20 kg|downtown|
|`blue-120`|0.62 × 0.48 × 0.96 m|120 L, 45 kg|9.5 kg|downtown|
|`blue-box`|0.50 × 0.40 × 0.35 m|60 L, 23 kg|2 kg|home recycling|
|`bin-3`|1.285 × 2.090 × 1.654 m|2.29 m³, 909 kg|127 kg|small sites|
|`bin-4`|1.524 × 2.090 × 1.793 m|3.06 m³, 909 kg|142 kg|apartments, plazas, campus|

Sizes, volumes and limits of carts are the Region's and of bins the maker's, except that the limit of `bin-3` and the size and limit of `blue-box` are chosen. Empty cart masses are chosen and only affect how carts fall.

A full set-out uses one garbage cart for each unit, one green cart for a single home, two for a duplex (chosen) and two for three to six units. On ordinary days 85% of homes set out garbage, 65% organics, 75% recycling, 30% yard waste and 5% bulky items. Mean contents are 15 kg of garbage in 168 L and 9 kg of organics in 40 L. Each home draws from its own seed, so it keeps its habits. These shares and means are chosen, because no local figure was found.

### The arm

The arm stands on the right, 1.74 m ahead of the truck's middle, just behind the cab. Its grabber hangs 0.429 m above the road. Closed, it ends 0.889 m beyond the truck's side when in and 3.581 m when fully out, after 2.692 m of travel.

D is the distance from the truck's side to the middle of the cart. Travel is D − 0.469 m. The arm accepts D from 0.70 to 3.10 m, which leaves 0.06 m of travel, and a cart up to 0.15 m fore or aft of its middle.

|Phase|Time|What happens|
|---|---|---|
|settle|0.40 s|brakes hold, chosen|
|reach|0 to 3.3 s|2.2 s for the first 1.473 m of travel, 3.3 s for all of it|
|grip|1.75 s|fingers close, contact at 1.45 s, `gripped` at the end|
|lift|3.3 s|cart rises 0.3 m, then the arm folds while it rises. It passes 100° at 2.6 s and ends at 135°|
|shake|0.6 s|two jerks of 12°, lid claps at 0.15 and 0.45 s|
|lower|2.75 s|cart returns upright while the arm reaches out again, wheels touch at the end|
|release|1.75 s|fingers open, `emptied` at 0.30 s when the cart stands free|
|fold|0 to 3.0 s|2.0 s for the first 1.473 m of travel|

The sheet gives 3.0 to 3.6 s for lifting, 2.5 to 3.0 s for lowering and 1.5 to 2.0 s for each grabber movement. The shake is chosen. At D = 1.0 m travel is 0.531 m, reach 0.793 s and fold 0.721 s. The arm cycle is 0.793 + 1.75 + 3.3 + 0.6 + 2.75 + 1.75 + 0.721 = 11.66 s, or 12.06 s with settling.

Contents leave the cart between 100° and 135° as 6 to 14 lumps and fall into the hopper. The lid hangs open by its own weight. The green cart's lock opens at 100°. No part of a cart rises more than 4.30 m above the road, chosen to stay clear of wires.

The cart is set down within 0.12 m and 8° of where it stood. Its lid stays open in 30% of cases. Once in 400 lifts the grabber loses the cart, which falls and spills. These four values are chosen so that a street looks used.

After every eighth cart the packer runs for 13 s, the middle of the sheet's 12 to 14 s, also while driving.

### Reaching a crooked world

|Situation|What the truck does|
|---|---|
|Car within 0.6 m of the cart or in the arm's path|passes, `missed: blocked`|
|D over 3.10 m, or cart behind a snowbank of 0.30 m or more|passes, `missed: reach`|
|Cart lying down|passes, `missed: fallen`|
|Two carts closer than 0.45 m|takes neither, `missed: spacing`|
|Contents over the cart's limit|lifts 0.30 m, stops 0.5 s, sets it back, `missed: heavy`|
|Frozen organics below −8 °C, 10% of carts|shakes four times, half the load stays, `partly: frozen`|
|Grip meets nothing|opens again after 1.75 s, tries once more 0.15 m further, then `missed: empty grip`|
|Extra tagged bag|driver steps out, throws it into the hopper and returns, 14 s|

The 0.45 m, 0.30 m, 0.5 s, −8 °C, 10% and 14 s are chosen so that a glance explains them.

A miss is finished work, never a refusal. The simulation suspends a unit while its `validateWork` returns a reason. So write every miss into the receipt's `delta` as `{missed: reason}` and drive on.

### The front loader

Two arms run along the sides and carry forks 0.965 m left and right of the middle. The driver stops 4.0 m before the bin, lowers the forks and creeps in at 0.5 m/s, which takes 8.0 s. The forks fit within 0.06 m to the side and 3° of turn. All four values are chosen for a careful approach.

|Phase|Time|
|---|---|
|arms up over the cab, peak 5.509 m|6.1 s|
|two shakes, bin at 125°|2.8 s|
|arms down, bin on the ground|5.1 s|

This is 14.0 s. The brochure gives 12 to 14 s up and 10 to 12 s down at 700 engine turns a minute. At 1,500 turns 13 × 700 ÷ 1,500 = 6.1 s and 11 × 700 ÷ 1,500 = 5.1 s, which leaves 2.8 s for shaking. The bin's lids open past 90° and bang shut on the way back. It returns within 0.10 m of its place. The arms lift 3,629 kg, so a bin with 909 kg is easy. A bin over 3,629 kg stays on the ground and the truck's nose dips by 0.05 m, chosen as a warning. The packer pushes out in 5.5 s after each second bin and returns in 5.5 s.

Before lifting, the truck needs 6.0 m of free height over bin and cab, chosen as peak plus 0.49 m. Under a lower roof or branch it reverses 6 m with the bin at 0.4 m height and lifts there.

### The recycling truck

The driver stops with the doorway beside the boxes, steps down, tips paper into the front half of a 2.4 m bucket and containers into the back half, and puts each box back. One home takes 14 s: 1.0 s down, 1.1 s to the boxes, two boxes with 0.8 s to pick up, 1.1 s to carry, 1.6 s to tip and 1.1 s to return each, 1.5 s for setting both down and 1.2 s back up. That is 4.8 + 2 × 4.6 = 14.0 s, all chosen.

The bucket hangs 0.378 m above the road when down. After 12 homes or when it holds 0.9 m³ it rises, tips over the roof edge at 4.925 m and returns in 16 s, the middle of the sheet's 15 to 17 s. Paper takes 40% of the body and containers 60%, chosen. A day of 1,000 homes, two loads, follows the sheet's "500+" homes for each route.

### The rear loader

Two workers ride the steps between stops up to 20 km/h and 200 m. On longer stretches they sit in the cab. At a stop both step off in 0.8 s, carry one bag each and throw it from 1.5 m. A bag takes 3.0 s, a branch bundle 4.0 s and a two-person sofa 12 s. The sill is 0.947 m high and the opening 2.03 × 1.46 m. The packer sweeps for 24.5 s, the middle of 23 to 26 s, after every tenth item or for each large one. Times and limits of the workers are chosen.

### The crawl down a street

The truck stops with its arm, doorway or tail beside the next home. Between homes it speeds up at 1.0 m/s² and brakes at 1.5 m/s², never above 20 km/h (5.56 m/s) while the next stop is under 60 m away. Over a distance d that means 1.826 × √d seconds for up to 25.8 m and d ÷ 5.56 + 4.63 s up to 60 m. On longer legs it reaches 10 m/s, chosen just under Albert Street's 10.2, which takes 1.826 × √d up to 83.3 m and then d ÷ 10 + 8.33 s. It shifts right inside its lane over 11 m of travel, today's length for a lane change, until D is 1.0 m, but keeps 0.35 m from the curb. A cart stands with its middle 0.45 m behind the curb. On streets with a bike lane it shifts only until D is 2.9 m, and checks for bicycles within 12 m behind. In winter carts stand 1 m from the road edge.

The test stretch of Albert Street, lane 31 from 1,637 to 1,845 m, has 13 real addresses of zone B1, collected on Wednesday. A full set-out puts out 20 black and 16 green carts. Curbs there lie 2.02 to 2.77 m from the lane's middle, so D is 1.0 m everywhere after the shift. In a Node script the 19 drives between black carts take 103.1 s. The pass takes 103.1 + 20 × 12.06 = 344 s, or 209 carts an hour. The green pass takes 95.1 + 16 × 12.06 = 288 s.

The placer slides a cart up to 3 m along the curb until no tree or post is within 0.6 m. On this stretch mapped trees move the first black cart of number 115 by 1.10 m, of 105 by 0.65 m and of 109 by 0.15 m.

**Traffic around it.** Following cars stop behind it as behind any car. A car that has stood for 8 s passes when no one comes for 34.5 + 4.9 × v metres, where v is the speed limit of the other lane in m/s. That is the way to pull out, pass 9.75 m of truck and return, 34.5 m at 7 m/s in 4.9 s. For 10.14 m/s it is 84.2 m. The car moves 2.6 m left of its lane's middle, partly into the oncoming lane, whose middle lies 4.1 to 5.5 m to the left on Albert Street. This rule is new. Today such a car waits forever. Cars don't pass within 15 m of a junction, a crosswalk or a person on the road. The truck waits up to 6 s before it moves while a car is beside it. The truck passes a parked car the same way, 1.75 m left of its lane and with twice the clear distance, because it is slower. These values are chosen, except the lane speed from `campus.json`. With two lanes each way cars change lanes as today.

### People near the arm

The guarded space is 2.4 m long and reaches from the truck's side to 3.6 m out while the arm moves, and 2 m around the front loader's arms and bin. If a person, animal or bicycle enters it, the machine stops within 0.15 s, wherever it is. The driver honks once after 2 s. It goes on 1.0 s after the space is clear. The arm pushes a person it already touches, and never passes through them. Hopper and packer never close while a body is inside. After 60 s of waiting the driver sets the cart down by itself when that is safe, and drives on with `missed: person`. These times are chosen. While the machine is held, call the simulation's `pause(order, revision)` and later `resume`, or its work time runs on.

### Lights and sounds

Two amber beacons at the front and rear flash 75 times a minute, on for 0.25 s and in opposite phase, while the truck collects. A white lamp lights the arm or tail between sunset and sunrise. Reversing gives a beep of 0.5 s every second. No blue or red light is used. All chosen.

|Cue|Clear until|Silent beyond|
|---|---|---|
|arm slide, grip thump, hydraulics|30 m|120 m|
|lid claps, bags, glass, cans, thuds by contents|35 m|150 m|
|packer groan|25 m|120 m|
|air brakes|20 m|90 m|
|front bin on forks, shake and lid bang|50 m|230 m|
|reversing beep|40 m|180 m|
|cart wheels on asphalt, set-down knock|15 m|70 m|

Distances are chosen. Contents decide the clatter: glass and cans ring, garbage thuds, organics slap. Use at least five real, licensed recordings of each short sound through `sound-asset-pipeline`. Never repeat one directly. Caption the big ones, such as "[Cart lid claps]".

### Who drives where and when

The calendar rule matches all four zones for 2026 and zone B2 for 2027. Count from the Tuesday of a week.

|Stream|Weeks|
|---|---|
|organics|every week|
|garbage, zones A|every 14 days from 10 March 2026|
|garbage, zones B|every 14 days from 3 March 2026|
|home recycling|the weeks without garbage|
|yard waste, zones A|every 14 days, 31 March to 24 November 2026|
|yard waste, zones B|every 14 days, 7 April to 1 December 2026|
|bulky items|every 28 days from 10 March (A1), 17 March (B1), 24 March (A2) and 31 March 2026 (B2)|

In the week of 3 March 2026 all zones had garbage. Later years continue the same count, with yard waste in the nearest matching weeks, both inferred. When 25 December or 1 January is a collection day, that day's work moves one day later. For other holidays the calendar table decides.

Trucks work from 07:00 to 18:00, downtown from 06:00. One truck collects for 8 of the 11 hours, chosen to leave time for unloading and breaks. At 180 carts an hour that is 1,440 stops a day.

**Stand-in crew.** Until `garbage-collection` calls `registerOperator`, a small crew service sends trucks along today's lanes on the right days. Milestone 3 runs it for the carts of Albert Street, 5 and 6 add their streams there, and 8 adds the other lanes. Its order for Albert Street is garbage from 10:00, recycling from 11:30, organics from 13:20 and yard waste or bulky items from 14:30. With one black cart for each unit the garbage truck of lane 31 has 88 carts, reaches 1,637 m about 10:19 and ends about 10:27, by the times above in Node.

Each truck and lane is one job in `offscreen-city-simulation` with an ID such as `waste:2026-10-14:garbage:31`. Register one owner for each truck, with a driver, a pace of 10 m/s and support `lane:31`. That service sets these rules.

1. The adapter needs `gate`, `readTarget`, `validateWork`, `draftEffect` and `applyReceipt`, or `submit` throws. `gate` answers `{open: true}`, or trucks would wait at the first signal forever.
2. Each cart is a call with a target, a revision, a service date and a whole number of milliseconds. A cart's revision changes only with the service day, never when someone moves or fills it. Otherwise the job stops as "target changed".
3. The service drives unseen trucks at a constant pace. So a call lasts 12.06 s plus what the next leg d takes above d ÷ 10. With d = 16 m that is 12.06 + 7.30 − 1.60 = 17.76 s. The receipt comes at the end of the call, so write the true `emptied` time, 0.40 + 9.49 s after arrival, into its `delta`.
4. Orders of one owner count from 1 and the service saves them all until the owner is gone. After each job call `retire(owner)`, the hook planned by snow-clearing-fleet, and register the owner again with the next generation at its next lane. Whichever ships first adds it.
5. `snapshotLive` must report the point on the lane's middle within 0.001 m, not the shifted body. While a call works, return `undefined`. `refresh` puts a seen truck where the plan has it after a skip.
6. While a route isn't loaded the unit is `suspended`. Try `resume` once a second, chosen.

Stand-in carts appear after 17:00 the day before and vanish after 09:00 the day after, only while no one looks. Trucks enter at the start of a lane and leave at its end. 16 of the 41 lanes continue into another, as lane 31 does into Caroline Street, so a truck of the crew keeps `turn` empty and is removed at the end of its own lane.

### The player at the controls

The player enters by the left door, or by the right doorway of the recycler. E enters and leaves, WASD drives and digits work the tools. Driving code uses no digit today.

|Key|Side loader|Front loader|Recycler|Rear loader|
|---|---|---|---|---|
|1|empty the nearest cart in reach, press again to stop and put it back|lower forks, or lift, shake and lower|bucket up and down|step off with a worker's grip on the next item|
|2|packer|packer|packer|packer|
|3|beacons|beacons|beacons|beacons|
|4, held 1.0 s|unload|unload|unload|unload|

When a cart comes within reach a prompt reads "1 Empty cart", with a small bar for its place fore or aft. The truck must be slower than 0.3 m/s. The arm corrects 0.15 m by itself, and for the player up to 0.35 m by rolling the truck gently, which any drive key cancels. If the arm is still out at 10 km/h it folds by itself. `interaction-arbitration` has places only for E and the main action, so draw this prompt as its own line. Touch players get four round buttons, a new role in `touch-hud-layout`, which has nine fixed ones. The chase camera needs a zoom of up to 14 m for these trucks, twice today's 7.2 m.

Unloading opens the tail in 21 s, raises the body in 35 s, lowers it in 20 s and closes in 26 s, 102 s in all from the side loader sheet. The front loader pushes its load out in 40 s and the recycler and rear loader use the same 102 s, chosen. It works only below 0.3 m/s. The load falls as a pile for `street-cleaning-and-litter`, and until that item exists disappears when unseen for 10 minutes.

## States and edge cases

**Truck states.** A unit is `stored`, `travelling`, `collecting`, `waiting`, `full`, `unloading`, `stopped`, `taken` or `broken`. A lift is `in`, `reaching`, `gripping`, `lifting`, `shaking`, `lowering`, `releasing`, `folding`, `held` or `bent`. A truck of the crew moves only when its lift is `in`.

**Interruption.** Each phase has a safe way out.

- During `reaching` or `gripping` the fingers open and the arm folds.
- During `lifting` or `shaking` the cart comes down first and keeps what hasn't fallen.
- If the driver is pulled out, the lift stops as `held`. The next driver can finish it.
- A hanging cart drops when `damage-model` takes 25 of a truck part's 100 condition points in one hit, chosen as a heavy crash.
- A late `cart-empty` answer from the simulation for a cart that is already empty, moved or taken changes nothing and returns `stale`.

**Bodies on both sides.** Truck, arm, forks, bucket, bins and carts are solid. The arm stops at walls, poles and cars. A pole hit at 3 m/s or more with the arm out makes it `bent`, and it needs repair. A cart hit by a car, a truck or a running person falls, rolls and spills by its own mass. A cart never passes through a window or wall, and a window breaks only by `damage-model`. A car can shove a bin. Fingers never close on a person.

**Full truck.** At 95% of payload or volume the crew finishes the current home, records `full`, leaves at the lane's end and returns after 60 minutes, chosen until `waterloo-region-landfill` gives a real queue.

**Late or missed.** Work left at 18:00 continues until 19:30. After that the rest is `missed: late` and is tried first the next working day. Both times are chosen.

**Weather.** Rain and snow don't stop collection. With 25 cm of snow in 24 hours, chosen, the stand-in crew moves all work one day later.

**The curb is busy.** If a bus, siren or plow stands behind it, the truck folds its lift, drives to the next gap of 15 m and lets it pass.

**Same cart twice.** A cart with `emptied` for this service day is skipped. If the player refills it, it's garbage for the next service.

**Missing models or items.** One failed feature setup stops every feature. So load models after setup, catch each failure and try again after 30 s, at most three times. A `stageLive` that fails also stops its street from loading. So give the adapter its live methods only when the model is ready. Until then work goes on unseen. If the cart owner is missing use stand-ins, and never draw both.

**Areas that load and unload.** A truck, its lift phase, load and carts come back within 0.25 m. A cart is never both hanging and on the curb.

**Skipping time.** Work out carts and loads by event times, not by frames, so `skip` and play give the same result. A seen truck that waited for a red light or a person may run late.

**Saving.** Save each unit that differs from its plan, its load by stream, the lift phase and time, the held cart, and for each cart moved or emptied today its state. Keep the receipt number of each cart until its job is retired, because the simulation asks for it again. At most 80 units × 220 bytes and 1,500 carts × 40 bytes make 77,600 bytes. Allow 85,000. These are estimates, so measure them first. The simulation saves open orders apart, at about 300 bytes a call. No save today holds a truck taken from the road, so save its place, row and lift here. Ignore an unknown cart ID with one report.

**Stop.** Stopping frees models, sounds, bodies, crews, prompts and listeners.

## Interfaces

### Files and start

Put code in `src/things/waste-collection-trucks/` with `thing.ts`, `index.ts`, `rows.ts`, `arm.ts`, `forks.ts`, `bucket.ts`, `tail.ts`, `containers.ts` (stand-ins), `calendar.ts`, `crew.ts`, `mover.ts`, `controls.ts`, `lab.ts` and tests. `mover.ts` moves a truck along points away from the lanes, such as the service lane of the front loader. It uses `PhysicsService.drive` and stops where `phys.blocked` or a body is in the way. Snow-clearing-fleet plans one too, so share it. Put recipes, `addresses.mjs` and `audit.mjs` in `tools/things/waste-collection-trucks/` and exports in `public/assets/things/waste-collection-trucks/`. Require `offscreen-city-simulation`, `navigation`, `world-streaming`, `environment-state`, `weather-system`, `physics-and-ragdoll`, `damage-model`, `resident-model`, `asset-pipeline`, `material-library`, `sign-face-generator`, `audio-system`, `sound-asset-pipeline`, `subtitles-and-captions`, `localized-text-system`, `touch-hud-layout`, `interaction-arbitration`, `save-state` and `game-clock`, which all exist. Never use `Math.random` or `traffic.rng`.

`addresses.mjs` downloads the address layer once at build time and writes `addresses.json` with ID, position, lane, metre along the lane, zone, day, downtown flag and units. It lists each address it could not join.

### What other items call

`WasteFleet` exposes:

- `list(filter)` and `read(unitId)`. Records are immutable and hold ID, row, livery, state, owner, pose, lift phase, load in kg and m³ by stream, and job.
- `registerOperator(owner)`, `lease(owner, request)`, `command(lease, control, value)` and `release(lease)`. Controls are `collect`, `pack`, `beacon`, `unload` and `drive-to`. Answers are `ok`, `in-use`, `none`, `reach`, `blocked`, `full`, `held`, `unbuilt`, `stale` or `unknown`.
- `bindContainers(provider)`. The provider gives `near(bounds)`, `read(id)`, `grab(id, unit)`, `follow(id, pose, lid)`, `empty(id, kg)` and `put(id, pose)`. A container record holds ID, kind, stream, pose, lid angle, contents in kg and litres, tag, and owner. Stand-ins use it too.
- `calendar(address, date)` returns the streams of that day until `garbage-collection` replaces it.
- `on(kind, fn)` for `gripped`, `emptied`, `partly`, `missed`, `dropped`, `tipped`, `full`, `unloaded`, `taken` and `passed`. `emptied` and `missed` carry unit, container, stream, kg, reason and time. An error in one listener stops no other.
- `stations(unitId)` returns the rear steps, right doorway and hopper openings as places for people and jobs.

### Services it uses

- `vehicle-framework`: four definitions with doors, seats, steps, equipment sockets for arm, forks, bucket and tail, their envelopes and loads. Milestones 1 to 6 run with trucks that only the crew drives. Milestone 7 uses it with `vehicle-enter-and-exit`, or, while those aren't built, the changed `cabins.ts` and `driving.ts` below.
- `vehicle-catalogue`: names, prices and theft appeal by row key. Until it ships use `rows.ts`.
- `vehicle-lights` for lamps, `vehicle-handling-physics` for motion, `vehicle-audio` for the engine. Until then use plain lamps, the values above and a recorded diesel engine that this item brings.
- `offscreen-city-simulation`: a work call with operation `cart-empty` for each cart, zone, stream and litres in its `payload`, and the live methods `stageLive`, `snapshotLive` and `releaseLive`, as described under the stand-in crew.

### What dependents receive

- `garbage-collection` receives the operator role, `calendar`, addresses with lanes, and `emptied` or `missed` for each cart. `leaf-and-yard-waste` gets the rear loader through it.
- `job-garbage-collection` receives leases, rear steps, throwable items, `collect`, and the reasons used for tags.
- `curbside-collection-containers` and `dumpsters-and-donation-bins` call `bindContainers`. Their carts must keep the sizes above and bins need fork pockets at ±0.965 m.
- `waterloo-region-landfill` receives `full`, loads in kg for its scale, `unload` and truck sizes. The longest truck needs a place of 11.2 × 3.5 m, 6.0 m high.
- `municipal-service-sounds` receives cue names and phases, `street-cleaning-and-litter` spills, and `raccoons-and-skunks` open lids. `service-lanes-and-loading` gives the front loader its ways.

### Changes to existing code

- `traffic.ts` and `physics-and-ragdoll/lane.ts`: an optional `side` value on `Driver` that moves a body within its lane. In the game the solver moves cars through `progress` in `lane.ts`, which reads only `d.pass?.side`. `Traffic.advance` has its own copy for plain Node tests, which also stops a shifted car when the player is within 2.8 m. Don't apply that to `side`.
- `traffic.ts`: add the rule for passing a working truck through the oncoming lane, and skip these trucks in `parkDistant`. A truck looks for people across its full 2.59 m width and the shift, not only 1.52 m to each side.
- Stop at a metre through an entry in `traffic.guidance`. Its `before` returns the metres left from the car's middle. Traffic brakes at 2.87 m/s², so `before` also lowers `d.desired` to √(3 × metres left) for 1.5 m/s². Set `d.acceleration` to 1.0.
- `residentSpawn` gives a driver their identity and has one slot, taken by `resident-model`. Call it for each truck that the crew builds. IDs run from 120,000 to 120,199, clear of the plows. Run `tests/traffic.test.mjs`, `traffic-clock.test.mjs`, `response.test.mjs` and `junction-control-and-signal-timing.test.mjs`, and `cars.test.mjs` beside the physics code.
- `offscreen-city-simulation/index.ts`: `retire(owner)`, if snow-clearing-fleet hasn't added it. Run its `work`, `simulation` and `handoff` tests in `tools/things/offscreen-city-simulation/`.
- **Size and mass.** `traffic.ts`, `road-contact.ts`, `connections.ts`, `cabins.ts`, `driver-contact.ts`, `driving.ts`, `stalls.ts`, `motors.ts`, and in `src/things/` `world-streaming/local.ts`, `perception/population.ts` and `cabins.ts`, `surface-weather-layer/vehicles.ts`, `junction-control-and-signal-timing/adapters.ts`, `night-light-rendering/vehicles.ts` and `physics-and-ragdoll/cars.ts` and `wheels.ts` know four car bodies. Use the shared reader `outline.ts` planned by [police-vehicle-fleet](police-vehicle-fleet.md). Whichever item ships first adds it.
- `physics-and-ragdoll/cars.ts` takes exactly four wheels and looks for bodies 2.9 m around a contact. Take both from the row, and call `setMass` when the load changes by 100 kg.
- `cabins.ts` and `driving.ts`: entry works only within 2.41 m of a car's middle. A door here is 3.7 m ahead of it, so take door, seat and exit from the row.
- `camera.ts` gets the longer zoom, `touch-hud-layout/layout.ts` the role for tool buttons and `main.ts` a `wasteLab` getter on `walk`.

### Lab

`walk.wasteLab` exists only on localhost with `?qa`. In the capture harness nothing moves by itself.

- Milestone 1: `reset(options)` fixes the seed, calls `walk.clockQA.live()` and `walk.clockQA.unpin()`, stops other trucks, and removes cars and stops new ones unless `traffic` is true. Residents stay off the road unless `people` is true, because cars and trucks stop for them. With `live: false` every job stays unseen. `step(seconds)` calls `__take.advance(tick)` 60 times a second and counts on from the last tick. `spawn(row, pose or lane and metre, speed)`, `clear(lane, from, to)`, which removes cars there, `model(name, pose)`, which only draws a model, `reverse(unit, seconds)`, `beacon(unit, time)`, `sounds()`, `failNext(kind)`, `view([east, above, south], [east, above, south], fov)` with heights above the ground at each point, `detail(level)`, and `dispose()`, which restores the world.
- Milestone 2: `cart(kind, pose, kg)`, `air(celsius)`, `cycle(unit)`, `state(id)`, `person(pose)` and `obstacle(pose, size)`.
- Milestone 3: `setOut(lane, from, to, stream, options)`, `run(unit, lane, from, to)`, `car(lane, metre, parked)`, whose parked car stands 0.30 m from the curb, and `until(event, limit)`, which steps until an event.
- Milestone 4: `bin(kind, pose, kg)` and `drive(unit, points)` with the mover. Milestone 5: `boxes(pose, kg)`. Milestone 6: `items(pose, list)`.
- Milestone 7: `actor(name, unit)`, `press(actor, control)`, `replay(path)`. Milestone 8: `calendar(date)`, `roster()` and `skip(hours, unit, metre)`, which can end early when a truck reaches a metre. A gate or a loading route can interrupt a skip of the game clock, so it asks again for the rest with a new request ID.

## Coverage

The address layer has 102,559 addresses with a collection day and 4,210 downtown ones in the two cities, 106,769 in all.

|Day|A1|A2|B1|B2|Total|
|---|---|---|---|---|---|
|Tuesday|4,971|0|2,634|0|7,605|
|Wednesday|3,786|11,096|10,729|3,639|29,250|
|Thursday|11,848|4,226|11,477|4,444|32,039, with 44 without zone|
|Friday|11,132|7,590|11,521|3,422|33,665|

Friday is the busiest. Organics need 33,665 ÷ 1,440 = 23.4, so 24 side loaders. Garbage in an A week needs 18,722 ÷ 1,440 = 13.001, so 14. Two more serve downtown, 40 in all. Recycling needs 18,722 ÷ 1,000 = 18.7, so 19 trucks. Yard waste with 30% of 18,722 homes gives 5,617 stops, or 10 rear loaders at 600 a day. Two more take bulky items, 576 homes at 300 a day, and one takes downtown cardboard, 13 in all. Eight front loaders belong to the private hauler. The roster is 40 + 19 + 13 + 8 = 80 trucks. Only the address counts are sourced. The eight are a guess.

On today's 41 lanes, 305 served addresses lie on the right side within 45 m: 97 on Albert Street, 65 on Erb Street West, 43 on Columbia Street West, 28 on Hickory Street West, 22 on Lester Street, 19 on Sunview Street, 16 on University Avenue West, 11 on Seagram Drive and 4 on Father David Bauer Drive and Caroline Street North. Of these, 220 are in zone B1, 41 in A2, 31 in A1 and 13 downtown.

The map area holds 7,559 served addresses. The rest lie on streets without traffic lanes. Until `traffic` has lanes there no job drives there, and the roster counts their carts as emptied at the right hour from the calendar alone.

The front loader's first stop is a chosen stand-in place, a `bin-4` at the end of the service lane beside Davis Centre at (8.15, −221.53). The mapped lane is 5.6 m wide and runs straight for 44.3 m from (29.37, −181.15). In Node a strip 1.8 m to each side of its middle is free for the whole way. The mapped service lanes there share no points with Ring Road, so the builder must trace the way by hand for `mover.ts`. The layer lists 59,852 address records with more than six units and no Regional service. Many buildings have one row for each unit.

`node tools/things/waste-collection-trucks/audit.mjs` lists every address of both cities with zone, day, streams, truck and lane, or the reason for a gap, and all 80 trucks. The last milestone covers all 305 lane addresses live and the rest unseen.

## Art direction

**Shapes.** All cabs are tall, flat and wide-windowed, with a low step. The side loader has a smooth body, a hopper with a raised lip behind the cab and a curved lime tailgate. Its yellow arm is a box beam on rails with two curved, rubber-lined fingers. The front loader has two bent arms, a ribbed body and a dented cab guard. The recycler has a box body, a low doorway and a long side bucket. The rear loader has a deep open tail with a curved blade, steps and bars.

**Colours and names.** All names are invented. The builder must check each against Ontario business names before release.

|Livery|Rows|Colours|Name on the doors|
|---|---|---|---|
|garbage and organics|`side-cart`, `rear-hand`|graphite #2A2D30, lime tail #86B93C, yellow gripper #E8B21E|MILLRACE CURBSIDE|
|recycling|`box-recycler`|white #ECEDEA, blue band #2B6CA3|TWO BRIDGES SORTING|
|private bins|`front-bin`|orange #CF5B24, grey arms #5B6064|HARTLEY BIN SERVICE|

Letters are 0.18 m high, and unit numbers on door, body and tail 0.20 m. Side loaders carry one line, "KEEP CARTS 0.6 M APART". Draw only original badges, no Regional crest or real contractor's mark.

**Wear.** Hopper lips are bright worn steel, the lower third carries road dust, and juice streaks run under the tail. Roughness is 0.35 for paint, 0.30 for worn steel and 0.85 for rubber, chosen, from `material-library`. Carts have scuffed wheels, a faded lid and a white address strip on one 512² map.

**Contents.** Bags sag, organics clump, paper flutters and cans bounce. At most 60 lumps are in the air for one lift and 24 lie on a street from one spill, both chosen. Lumps in the hopper vanish behind the packer.

**People.** Crews wear orange or lime vests with silver bands, gloves and boots, from `resident-model`. `municipal-and-parks-workers` may replace the clothes.

**Budgets.** Each truck stays within the pipeline's limits for vehicles: 48,000 triangles and 24 colour draws near, 16,000 and 12 at the middle and 4,000 and 6 far. Carts use 1,200, 300 and 60 triangles and bins 3,500, 700 and 120, in shared instanced draws. Trucks share two 2048² maps, four 1024² maps and the 512² cart map, 2 × 5.592 + 4 × 1.398 + 0.350 = 17.13 MB in BC7 or ASTC 4×4. Uncompressed they take 68.5 MB, which counts until a compressed upload works.

The worst planned view has 4 near, 4 middle and 6 far trucks, 192,000 + 64,000 + 24,000 = 280,000 triangles and 180 draws, and 160 carts, 20 near, 60 middle and 80 far, with 46,800 triangles. Allow 0.15 ms of update time for all 80 trucks, 0.10 ms for each of at most six working lifts, and 1.0 ms of graphics time for one near truck with cart and lumps. These are chosen shares of a 16.7 ms frame, not measured. Render each truck beside `public/assets/utility.glb` in the same light.

## Milestones

```json
[
  {"title":"Side loader truck on the road with its own livery, beacons and sound","goal":"Build the cart truck in real size and mass with its arm at rest and drive one along Albert Street with beacons, air brakes and reversing beep."},
  {"title":"An arm that grips, lifts, tips and sets back carts","goal":"Move the arm through reach, grip, lift, shake, lower and fold with solid black and green carts, lids, falling contents and clatter, and stop safely for people and misses."},
  {"title":"Collection day crawl down Albert Street with cars around it","goal":"Set out stand-in carts at 13 real addresses, run the stop-start pass for garbage and organics, shift to the curb, and let cars queue and pass."},
  {"title":"Front loader that lifts bins over its cab","goal":"Build the second truck and stand-in bins, slide the forks in, lift, shake and lower within 14 seconds, check height and serve the campus bin beside Davis Centre."},
  {"title":"Recycling truck with a driver who sorts blue boxes by hand","goal":"Build the third truck with right doorway and lifting bucket, animate the driver's work at each home and ring glass and cans into two compartments."},
  {"title":"Rear loader with two workers for yard waste and bulky items","goal":"Build the fourth truck, let two workers ride its steps, throw paper bags, bundles and a sofa, and run the packer in the open tail."},
  {"title":"Stealing, driving and working the trucks","goal":"Let the player enter every truck, work it with keys or touch, unload, be interrupted, and hit people, cars, poles and carts correctly."},
  {"title":"Full roster, calendar, saving, detail and coverage of both cities","goal":"Run all 80 trucks by the real calendar and addresses, seen and unseen, save them, pass the detail and speed checks and list every gap in both cities."}
]
```

## Acceptance checks

### Setup for every check

None of these checks has been run. All expected values are worked out from code, data and the sources above.

Use the capture harness on Ralph at 960 × 540, scale 1, with fresh storage and `seed` 411. D sets the case fields `when` to `2026-10-14T10:00:00-04:00` and `sky` to Clear. N sets `2026-10-14T20:00:00-04:00` and Clear. R sets D's time and `sky` to Rain. Wait for `body.ready` and `walk.things.ready`, call `walk.freeze()` and await `walk.streaming.drain()`. Then call `walk.wasteLab.reset()`, set `walk.chase.distance` to 2.7 and await `walk.go(east, south, yaw, pitch)`. Move time only with the lab. For each picture call `walk.update(0, true)` and then `walk.render()`, or `view`. Yaw 0 looks north and positive pitch down.

STREET is lane 31 of Albert Street from 1,620 to 1,860 m, southbound, with no signal. YARD is 22 × 40 m of open road around (360, −150) on University Avenue West, where a truck stands with yaw 0 across the lanes. Node finds no solid object there. In Node all points below are free. No pose was seen in the running game.

|Name|`walk.go` values|What it shows|
|---|---|---|
|MEET|1267.30, 165.23, 0.406, 0.08|from the walk, truck and arm coming at number 87|
|SIDE|1257.48, 154.93, −0.987, 0.10|from the lawn behind the cart of number 87|
|AFTER|1250.64, 140.27, −2.371, 0.08|from the walk behind the truck|
|ACROSS|1270.33, 146.45, 2.155, 0.08|from the other side of Albert Street|
|LEFT|352, −150, −1.571, 0.10|left side in YARD|
|RIGHT|368, −150, 1.571, 0.10|right side and arm|
|FRONT|352, −160, −2.356, 0.10|nose and forks|
|REAR|360, −133, 0, 0.10|tail|

WIDE on STREET is `view([1274.5, 14, 143.7], [1262, 1, 152], 60)`. WIDE in YARD is `view([378, 12, -130], [360, 1, -150], 56)`.

1. Milestone 1, player view. D. `spawn('side-cart')` at YARD. Take LEFT, RIGHT, FRONT and REAR. Find a graphite body, lime tail, yellow arm on the right only, one unit number on door, body and tail, and "MILLRACE CURBSIDE" readable from 3 m. No real name or crest appears. Use `model` to put `utility.glb` beside it in RIGHT. Paint and glass match in the same light.
2. Milestone 1, wide view and size. D, YARD, WIDE. The model measures 9.754 × 2.591 × 3.680 m with axles at −3.099, +1.549 and +2.921 m, each within 0.01 m. All ten tires touch the ground within 0.02 m. The shared reader returns 9.754 m and 16,375 kg with driver to followers and the solver.
3. Milestone 1, live drive and edge case. D, `reset({traffic: true})`, ACROSS. `clear(31, 1640, 1860)`, `spawn` the truck on lane 31 at 1,700 m at 10.2 m/s and `step` 12 s. Its middle passes 1,802 m after 102 ÷ 10.2 = 10.0 s, within 0.5 s. No car overlaps it. `reverse` it for 3 s. Three beeps play and stop within 0.2 s of the gear change. Repeat with `failNext('load')`. No truck, shadow or invisible body appears and other features keep running.
4. Milestone 1, beacons at night. N, YARD, FRONT. `beacon` at 0.10, 0.30 and 0.50 s shows front lit, none lit and rear lit, since a flash lasts 0.25 s and the period is 60 ÷ 75 = 0.80 s with the rear 0.40 s later. No blue or red light shows except tail lamps.
5. Milestone 2, player view of one lift. D, YARD, RIGHT. Put `cart('black-240')` with 15 kg at (362.295, −151.74), which is 1.0 m from the side at x = 361.295 and 1.74 m ahead of the middle. Start `cycle`, `step` in parts and take pictures at 0.5, 2.9, 5.3, 6.4, 8.0 and 11.5 s after settling. They show the arm reaching, the cart gripped, bags falling from the open lid, the shake, the cart coming down and the arm nearly in. `gripped` comes at 0.793 + 1.75 = 2.54 s, wheels touch at 9.19 s, `emptied` at 9.49 s and the arm is in at 11.66 s, each within 0.05 s.
6. Milestone 2, wide view and result. Continue with WIDE. The cart stands within 0.12 m and 8° of its start, empty. The truck holds 15 kg more. During the lift no part of the cart was above 4.30 m, inside the body wall or below the road.
7. Milestone 2, limits. In a Node test D of 0.69 and 3.11 m are refused with `reach` and 0.70 and 3.10 m accepted. At D = 3.10 m travel is 2.631 m, reach 3.25 s and fold 2.95 s, within 0.01 s. A cart of 240 L with 91 kg is lifted 0.30 m, put back and reported `heavy`. After eight carts the packer runs 13 s. A green cart that its seed marks as frozen keeps half its load at −9 °C and none at −7 °C, set as the unit's air temperature in the test and with `air` in the game.
8. Milestone 2, edge cases with bodies. D, YARD, a new reset each time. A `person` steps 2 m from the side beside the arm at 1.0 s, at 4.5 s and at 8.5 s. The arm stops within 0.15 s each time, honks after 2 s and goes on 1.0 s after the person left. After 60 s with the person there it ends as `missed: person`, never moving through them. An `obstacle` 0.3 m from the cart gives `blocked` and a cart lying down `fallen`. A forced drop makes the cart fall and spill at most 24 lumps, and none passes the truck or the ground.
9. Milestone 2, sound. D, RIGHT. During the cycle `sounds()` lists slide, thump, two lid claps 0.30 s apart, contents, knock and slide in that order. In ten cycles no recording follows itself. Then a person listens to a lift in the ordinary game. It must sound like plastic on steel, with no click or loop.
10. Milestone 3, player view of the crawl. D, `setOut(31, 1637, 1845, 'garbage', {full: true})`, `run` a side loader from 1,620 to 1,860 m. With the player at MEET call `until('gripped')` for number 87, whose cart stands at (1260.69, 152.81) within 0.05 m. Take MEET, SIDE, AFTER and ACROSS. The truck's right side is 0.55 m from the curb within 0.05 m, the cart hangs or stands between fingers and the sidewalk stays open.
11. Milestone 3, wide view and numbers. Continue to the end and take WIDE when number 87 is `emptied`. 20 black carts at 13 addresses are emptied. From first alignment to the last arm in it takes 344 s within 10 s, which is 20 × 12.06 + 103.1. The load is the sum of the carts. Speed never exceeds 5.56 m/s between carts, and the truck never moves with its arm out. Repeat with organics at R. It empties 16 green carts in 288 s within 10 s, and no black cart.
12. Milestone 3, cars and an edge case. D, `reset()` and the same run. Put a parked `car(31, 1802, true)` in front of number 87. Its cart ends as `missed: blocked` and stays full, the job goes on to number 85, and the truck passes the car with at least 0.4 m of room. Start again without it, and when the truck stops at number 87 add `car(31, 1760)` behind it. The car stops with at least 1.3 m of gap. After 8 s it passes only with 84.2 m free on lane 30, keeps 0.6 m from truck and arm, and returns. With cars on lane 30 every 40 m it doesn't pass. No pass has any part between 1,746 and 1,783 m, 15 m to each side of the crosswalk at 1,761 m and Spring Street West at 1,768 m. A second truck for the other stream follows the first and never overlaps it. Take ACROSS during a pass.
13. Milestone 4, player view. D, YARD. `spawn('front-bin')` with a `bin-4` of 245 kg at (360, −155.72), one bumper gap of 0.35 m ahead of the nose at −154.61. Take FRONT and LEFT with forks in, at the peak and at rest. The arms clear the cab in every frame. Up takes 6.1 s, shaking 2.8 s and down 5.1 s, 14.0 s in all within 0.1 s. The peak is 5.509 m within 0.05 m.
14. Milestone 4, wide view and edge cases. Take WIDE at the peak. The bin returns within 0.10 m. Put an `obstacle` roof at 5.0 m over the bin. The truck backs 6 m with the bin at 0.4 m and lifts there. With 3,700 kg the bin stays down. A person within 2 m of the arms stops them within 0.15 s. Then place the truck at (29.37, −181.15) with yaw 0.484. `drive` moves its middle 39.9 m to the bin beside Davis Centre, 45.6 m to the bin's middle less 4.61, 0.35 and 0.76 m, and it empties the bin without touching a wall. Take `walk.go(18.0, -212.0, 0.987, 0.10)`, a free point in the data, 4.3 m from the truck's middle line.
15. Milestone 5, player view. D with `when` `2026-10-21T11:30:00-04:00`, zone B1's recycling week. `setOut(31, 1637, 1845, 'recycling', {full: true})`. `run` a recycler and take MEET, SIDE and AFTER at number 87. The driver steps out on the right, tips paper and containers into different halves and puts both boxes back. One home takes 14.0 s within 0.5 s. Glass or cans ring only from the container half.
16. Milestone 5, wide view and edge case. YARD, WIDE, RIGHT. The bucket cycle takes 16 s within 0.2 s and reaches 4.925 m within 0.05 m. It starts after 12 homes. Walk an actor between driver and doorway. The driver goes around or waits, never through. Remove the driver while the bucket is up. It stays `held`, and the next driver lowers it. Load stops at 4,536 kg.
17. Milestone 6, player view. D with `when` `2026-10-21T14:30:00-04:00`, zone B1's yard waste week. `setOut(31, 1637, 1845, 'yard', {full: true})`, `run` a rear loader, player at AFTER. Two workers ride the steps, step off in 0.8 s and throw bags that land behind the 0.947 m sill. Hands touch bags and bars within 0.03 m.
18. Milestone 6, wide view and edge case. YARD, REAR and WIDE with `items` of nine bags and a sofa. The sofa takes 12 s with two people, and the packer then sweeps 24.5 s within 0.2 s. A person standing in the tail opening keeps the packer still. A worker hit by a car falls and is not teleported back, and the other stops work. Above 20 km/h nobody stands on the steps.
19. Milestone 7, player at the controls. D, `setOut` garbage. `spawn` an unlocked side loader at 1,740 m, enter by the left door with E, drive with W and stop beside number 87. The prompt "1 Empty cart" appears within reach below 0.3 m/s. Press 1. The cart is emptied by the same phases as in check 5. Take a driving picture and WIDE. After a new reset `replay` the path as a crew run. Loads and cart states are equal. Repeat with 1, 2, 3 and 4 on the other three trucks and with touch buttons.
20. Milestone 7, forces and edge cases. D, YARD and STREET. Drive at 5 m/s into a cart, a standing actor, a parked car and an `obstacle` 0.2 m wide and 4 m high, each on a new reset. The cart falls and spills, the person is pushed or falls, the car is dented where touched, and the pole stops the truck. With the arm out at 3 m/s the pole makes it `bent`, and key 1 gives only a short whine. At 10 km/h the arm folds itself and W still works. Press 1 again in every phase. The cart always ends on the ground, on its wheels, with the rest of its load.
21. Milestone 7, theft and unloading. N, STREET. Pull the driver out during `lifting`. The cart stays in the grabber as `held` and the unit is `taken`. Enter, press 1 and the lift ends. Hold 4 for 1.0 s. Tail and body move for 21 + 35 + 20 + 26 = 102 s within 1 s, and the load on the ground equals the load removed within 1%. At 0.4 m/s it is refused. Take AFTER and WIDE.
22. Milestone 8, calendar. In a Node test Wednesday 14 October 2026 gives B1 garbage and organics, 21 October gives B1 organics, recycling and yard waste, and 28 October gives B1 garbage, organics and bulky items. Zone A2 has garbage on 7 and 21 October. Friday 25 December 2026 moves to 26 December and Friday 1 January 2027 to 2 January. No home stream runs on a Monday. Downtown has work on Monday from 06:00.
23. Milestone 8, save, skip and handover. D, `reset({live: false})`, `setOut` by calendar on all lanes. From 10:00 use four times `skip(0.25)` and, from the same start, one `skip(1)`. Emptied carts, loads and reasons are identical and times differ by at most 1 s. In a third run with `reset()` and the player at MEET, `skip` until the garbage truck of lane 31 is at 1,620 m, `step(60)` and skip to 11:00. Carts, loads and reasons are the same, and times on lane 31 differ by at most 10 s, chosen for the seen part, which has no signal. In a fourth run `skip` to 1,740 m, `step` until a cart hangs, save with `walk.things.flush`, reload with the same storage and continue. The harness allows no second page load, so do this in a script of its own, as `tools/things/offscreen-city-simulation/traffic.mjs` does. The cart exists once and the truck stands within 0.25 m. This item's save is under 85,000 bytes, and the simulation keeps no order of a retired job. `registerOperator` stops the stand-in with every cart on the ground, and a second caller gets `in-use`. Use `walk.things.stop` and `restart` twice. No model, sound, body or person remains after the last stop.
24. Milestone 8, coverage. Run the audit command. It lists 106,769 addresses with zone, day, streams and truck or a reason, 80 trucks with different numbers, and 305 addresses on today's lanes: 97 + 65 + 43 + 28 + 22 + 19 + 16 + 11 + 4. Then D, `reset({traffic: true})` without placement, player at ACROSS. `skip` until the garbage truck of lane 31 is at 1,600 m, planned for about 10:19, and `step` up to 600 s. It comes by itself and empties number 87. Take ACROSS and WIDE while it works.
25. Milestone 8, near and far. D, then N and R, all light frozen. Compare full detail with each reduced level from the same camera for all four trucks, carts and bins, lift in, half and out, from side, rear and above, at the proposed switching distances and at half and double those. Every colour value may differ by at most 1 of 255. Distances that fail keep full detail. A cart that changes level while it hangs doesn't jump.
26. Milestone 8, speed and memory. On Ralph time with `Performance.prototype.now.call(performance)`, because the harness replaces `performance.now`. Time 20 groups of 30 updates with 80 trucks, drop the first group and take the median. It is at most 0.15 ms, and each of six working lifts adds at most 0.10 ms. One near truck with cart and 60 lumps takes at most 1.0 ms of graphics time, from 60 frozen frames with and without it. A view with 4 near, 4 middle and 6 far trucks and 160 carts draws at most 326,800 triangles and 180 truck draws, plus any extra from check 25. Textures take 17.13 MB compressed.

## Out of scope

- Real carts, boxes, tags and their homes belong to `curbside-collection-containers`, and fixed bins, enclosures and donation bins to `dumpsters-and-donation-bins`.
- Bylaws, missed-collection calls, residents who roll carts out and the final schedule belong to `garbage-collection` and `leaf-and-yard-waste`.
- The paid job with its scores belongs to `job-garbage-collection`, and pushing carts by hand to `push-wheeled-things`.
- The landfill, scales and transfer station belong to `waterloo-region-landfill`.
- Street litter belongs to `street-cleaning-and-litter`, sweepers and city pickups to `municipal-service-fleet`.
- Police reactions and prices belong to the theft and shop items.
- Roll-off trucks for building sites, septic trucks, recycling plants, Cambridge and the townships are not built here.
