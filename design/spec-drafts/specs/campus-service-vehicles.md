# University of Waterloo service vehicles and carts

## Summary

This item puts the University of Waterloo's own working fleet on campus: white pickups and vans, the Central Stores mail minivan and box trucks, electric carts, Special Constable SUVs, grounds tractors and the Lot X shuttle. It has 170 numbered vehicles, the count in the university's 2026 transport plan, each with a base, an age, a department name and a job for the day. On Ring Road they obey the same rules as other traffic. On the paths they creep through students, stop for anyone in the way and never push. The player can drive them.

## References

All read on 24 December 2026.

### The university

- [Shift:Mobility plan](https://uwaterloo.ca/sustainable-transportation/sites/default/files/uploads/documents/shiftmobility_compressed_secure_aoda_april-29-2026.pdf), 29 April 2026, pages 16, 25 and 26: 170 vehicles, two thirds of them vans and trucks, 10% electric or hybrid, a mean age of 8.9 years and carts for short trips.
- [Fleet Plan](https://uwaterloo.ca/sustainability/operations/transportation/fleet-plan), 2026: the departments in the roster. It says "over 180 vehicles", but the shares and ages above are for 170.
- [Campus traffic and parking rules](https://uwaterloo.ca/sustainable-transportation/about/regulations): 40 km/h, and no vehicle on a path or lawn "except service vehicles where other means of access are unavailable".
- [Central Stores hybrid van](https://uwaterloo.ca/central-stores/news/central-stores-unveils-hybrid-service-vehicle), 16 January 2018, two photographs: 1-1 on the front fender, three blue stripes at handle height, "UNIVERSITY OF WATERLOO" in black over a gold shield on the front door, "Central Stores" on the rear quarter, silver wheel covers, and a charger at East Campus Hall.
- [Central Stores](https://uwaterloo.ca/central-stores/), banner photographs: a white cab-forward box truck with five amber roof lamps and small blue "CENTRAL STORES" at the top front of the box, and a black and yellow gas cylinder truck.
- [First fully electric fleet car](https://uwaterloo.ca/sustainability/news/waterloo-launches-fleet-ev-incentive), 10 January 2022: a black hatchback with a small mark on the front fender.
- [Sustainability transport page](https://uwaterloo.ca/sustainability/operations/transportation): two Level 2 fleet chargers in the Facilities lot.
- [Daily Bulletin](https://uwaterloo.ca/daily-bulletin/2021-09-03), 3 September 2021, one photograph: a white Special Constable SUV without stripes, with black lower trim, black steel wheels with small bright caps, a clear roof bar, name and shield above "SPECIAL CONSTABLE SERVICE" on the front door, and a red flag on the rear quarter.
- [Employee permits and shuttle](https://uwaterloo.ca/sustainable-transportation/permits/employee), with the [spring update](https://uwaterloo.ca/sustainable-transportation/news/spring-updates-sustainable-transportation) of 3 April 2025: Lot X, Davis Centre, South Campus Hall and Needles Hall, about every 25 minutes, Monday to Friday, 7:00 to 9:15 from Lot X and 15:45 to 17:30 from Davis. No vehicle is named, so the bus is chosen.
- [Seasonal weather information](https://uwaterloo.ca/plant-operations/services/campus-services/grounds-services/seasonal-weather-information): main roads, then main walkways, and other walks 24 hours after a storm.
- [Facilities services](https://uwaterloo.ca/plant-operations/services): trades, custodial, grounds and vehicle repair. "Facilities" is today's name for Plant Operations.
- [Lot list](https://uwaterloo.ca/parking/about/our-parking-lots), May 2026: Lot X as an open employee and visitor lot.

### Machines

- [Utility cart sheet](https://cdn.shopify.com/s/files/1/0266/5834/0899/files/COMM0070_-_Carryall_502_-_xLR.pdf), undated: size and masses in the table, 1.196 m high without canopy, bed 1.12 × 1.21 × 0.27 m, bed load 363 kg, total load 544 kg, 8 to 27 km/h and a 3.02 m turning radius.
- [Compact tractor data](https://www.tractordata.com/farm-tractors/009/1/1/9113-kubota-bx2380-dimensions.html) and [brochure](https://www.kubotausa.com/docs/default-source/brochure-sheets/bx-series-brochure.pdf): size, a loader that lifts 335 kg to 1.804 m, and a belly mower deck.
- [Small shuttle bus sheet](https://forestriverbus.com/brochures/Starcraft-Allstar-Brochure.pdf): the 24-foot body and 6,577 kg gross.
- [Box truck data](https://www.hino.com/assets/hino_195_2020.pdf), read through a search excerpt: 3.80 m wheelbase and 8,850 kg gross.
- [Hybrid minivan data](https://www.autoblog.com/buy/2017-Chrysler-Pacifica+Hybrid-Platinum__Front_Wheel_Drive_Passenger_Van/specs/) and [patrol SUV data](https://www.jdpower.com/cars/2016/ford/explorer/utility-4d-police-awd-v6/specs), excerpts: masses, and the SUV's size.
- [Illinois campus vehicle policy](https://cam.illinois.edu/policies/fo-45/), an excerpt: 10 mph (16 km/h) on walkways, people first. Waterloo publishes no cart speed, so this is the upper limit here.
- [GTA V Caddy](https://gta.wiki/w/Caddy): a two-seat cart tied to one kind of place that can be taken for a drive. This item adds working staff and giving way to crowds.

### In this project

The [vehicle framework](vehicle-framework.md), [Ring Road](ring-road.md), [cargo vans](cargo-and-trade-vans.md), [pickups](full-size-pickups.md), [minivans](minivans.md), [police fleet](police-vehicle-fleet.md) and [snow fleet](snow-clearing-fleet.md) are specs without code. `vehicle-catalogue` has only its wishlist entry. The [campus building registry](campus-building-registry.md) is built.

The code today has four car bodies, 6,663 parked cars in the Node test world, a push mower in four private yards (`src/yard-life.ts`), a fixed catering van (`src/plaza-van.ts`) and a fixed box van (`src/west-dock.ts`), but no university vehicle. [offscreen-city-simulation](offscreen-city-simulation.md) is built and also has units, orders and a `registerOperator`, but only seven kinds of unit, `police` to `repair`, and a driving network of the 41 traffic lanes and the bus legs. This item therefore keeps its own plan and network, and its `registerOperator` is a different call.

## Player experience

At 9:10 a white minivan with three blue stripes turns off Ring Road into busy William Tutte Way. It drops to walking pace behind two students and taps the horn once, and they step aside. It stops with its lamps flashing, and a worker carries out a grey mail tub.

A small cart hums along Path 1 West with rakes in the bed. By the library an orange tractor cuts stripes. At night a white constable SUV stops beside a dark lot. At 7:00 a little bus waits at Lot X.

A numbered van seen in the yard at 7:00 is the same one seen outside Physics at 10:00.

The player can take a cart down the paths. It is slow and keeps its load. A worker shouts, and the constables hear of it.

It fails if a van drives through a person, a cart glides sideways, a vehicle appears from nowhere, a van uses a path with a road beside it, all vans share a number, or the shuttle runs on a Sunday.

## Behaviour and numbers

### The vehicles

Use body numbers from 200, because other specs use up to 180. Lengths leave out mirrors and hitches.

|Body|Name|Length, width, height, m|Wheelbase, m|Empty mass, kg|Seats|Source of size|
|---|---|---|---|---|---|---|
|200|Work pickup, regular cab, 8 ft bed|5.794, 2.030, 1.958|3.594|1,985|3|row `a3` work trim in full-size-pickups|
|201|Medium-roof van|5.982, 2.065, 2.573|3.749|2,360|2|row `ta-m` in cargo-and-trade-vans|
|202|Minivan, hybrid or petrol|5.189, 2.022, 1.777|3.089|2,242 hybrid, 1,964 petrol|2 with cargo floor, 7 with seats|row `d2` in minivans; masses from the excerpt|
|203|Box truck|6.90, 2.44, 3.35|3.80|4,700|3|wheelbase sourced, the rest chosen from the banner photograph|
|204|Constable SUV|5.006, 2.004, 1.778|2.860|2,104 + 95 of equipment = 2,199|5|excerpts; height and equipment mass chosen|
|205|Shuttle bus|7.315, 2.438, 2.946|4.013|4,550|24 and driver|sheet; empty mass chosen|
|206|Utility cart|2.997, 1.277, 1.90 with canopy|1.983|632 electric, 411 petrol|2|sheet; canopy height chosen|
|207|Compact tractor|2.42, 1.145, 2.11|1.40|654|1|data page|

A full shuttle weighs 6,425 kg, under its limit. The box truck carries 4,150 kg. A cart with two people and a full bed carries 513 kg of its 544.

The other cars use present bodies with a unit number and a small fender mark: two electric hatchbacks on `hatch` in black, six cars on `sedan` or `hatch`, and three plain SUVs on `utility`.

**Van kinds.** The medium van has four fittings: trades (ladder rack and shelves), custodial (open floor with bins), food (white insulated lining and trolleys) and parcel (shelves on one side). The electric one has a closed grille and a charge flap.

**Cart kinds.** The cart has three beds: a flat drop-side bed, a closed box 1.12 × 1.21 × 0.95 m, and a second bench facing back with 2 more seats. All have a canopy and a windscreen. From November to March half have clear side curtains (chosen).

**Tractor tools.** One each at the front, below and behind: a loader with a 1.22 m bucket that lifts 335 kg to 1.804 m and adds 0.88 m of length, a 1.524 m mower deck, a 1.52 m angled snow blade, a salt spreader for 180 kg, and a tipping trailer of 2.4 × 1.3 m. Sizes not on the data page are chosen.

### The roster

The roster is a data file of 170 rows. Unit numbers are department, dash, count. "1-1" is real and the other prefixes are chosen.

|Prefix|Department on the side|Pickups|Vans|Minivans|Box|Cars|SUVs|Carts|Tractors|Bus|Total|
|---|---|---|---|---|---|---|---|---|---|---|---|
|1|Central Stores|0|4|2|3|0|0|0|0|0|9|
|2|Facilities|40|34|4|2|2|0|22|14|0|118|
|3|Food Services|0|5|0|1|0|0|1|0|0|7|
|4|Campus Housing|4|4|1|0|0|0|3|0|0|12|
|5|Special Constable Service|0|0|0|0|0|5|0|0|0|5|
|6|Print and Retail Solutions|0|1|0|0|0|0|0|0|0|1|
|7|IST|0|0|2|0|0|0|0|0|0|2|
|8|Safety Office|0|0|1|0|0|1|0|0|0|2|
|9|Science, Engineering|4|0|1|0|2|2|0|0|0|9|
|10|Sustainable Transportation|0|0|0|0|4|0|0|0|1|5|
||**Total**|**48**|**48**|**11**|**6**|**8**|**8**|**26**|**14**|**1**|**170**|

Vans and trucks are 113, or 66.5%, the plan's two thirds. The split inside each class is chosen.

**Electric and hybrid.** Exactly 17 of 170, or 10%: 11 carts, two hybrid minivans (1-1 and one custodial van, 2-75), two hatchbacks and two parcel vans (1-3 and 6-1). A petrol cart goes out only when all 11 electric ones are out.

**Age.** On 29 April 2026 there are 9 vehicles of each age from 0 to 4 years, 8 of each from 5 to 9, 12 of each from 10 to 14 and 5 of each from 15 to 19. The mean is 1,515 ÷ 170 = 8.91 years. Unit 1-1 is from 2018, the other electric units are 0 to 5 years old, and the constable SUVs are from 2016 to 2019.

Age sets wear, in chosen steps. From 10 years there are stone chips and dull lamps, and from 15 up to three rust spots of 20 to 60 mm on the sills and wheel arches.

### Where they park

These places are kerbside rectangles beside real lanes in `campus.json`. In Node each one clears the collision data and every other place, for a 2.10 × 5.98 m vehicle.

|Base|Places|Distance along the row, m|Lane left|
|---|---|---|---|
|`facilities`, the General Services Complex loop|FAC1 to FAC14, row 457, 1.7 m left of centre|2.3, 9.5, 16.7, 23.8, 31.7, 38.9, 46.1, 69.0, 76.2, 83.4, 90.6, 97.8, 105.5, 113.0|3.45 m|
|`commissary`, the drive beside the Commissary|COM1 to COM13, row 471, 2.8 m right|7.9, 14.2, 20.5, 26.8, 33.1, 41.1, 49.6, 58.1, 64.4, 70.7, 76.9, 83.2, 89.5|5.65 m|
|`stores`, the yard at East Campus Hall|ECH1 to ECH9, row 1462, 4.4 m right|3.6, 10.6, 17.2, 23.8, 30.4, 37.0, 50.2, 63.4, 70.4|8.9 m|

On these bends an even 6.6 m would make neighbours overlap by up to 1.4 m. The loop has no places from 50 to 66 m, where a wall stands 2.0 m from its centre line. A box truck fits at ECH1, ECH7 and ECH8, with vans beside it.

The loop runs one way in the row's own direction, in from row 471 and out by row 463. FAC1 and FAC2 have the two chargers. FAC13 and FAC14 hold two carts each, end to end, centred at 103.8, 107.2, 111.0 and 115.0 m. The five constable SUVs use COM9 to COM13, Food Services COM1 to COM4 and Central Stores ECH1 to ECH8. This loop is chosen, as no outline of the "Facilities lot" is published.

There are 36 places and 38 units fit. The other 132 are indoors, in the Vehicle Shop or off the map, with the state `stored`. A stored unit's round starts at the first free place of its base, out of view. Each bay added with `registerBase` takes the longest stored unit that fits.

### The working day

Rounds run from Monday to Friday, unless the game clock's record for the day has `closed` true. Its `holidays` list lacks the Civic Holiday and the university's extra closing days. Other days have only the constables, one Food Services van at 8:40, one trades van and two custodial carts.

|Round|Units|Leaves|Stops|Stay at each|
|---|---|---|---|---|
|Mail and parcels|1-1|ECH 9:05, 11:05, 14:05|Commissary, William Tutte Way, Davis stalls, South Campus Hall|5 to 9 min|
|Moves and gas cylinders|two box trucks|ECH 10:00, 13:30|two of PHY, ESC, EC2, EC4, REV|15 to 35 min|
|Food|two vans|COM 6:40, 8:40, 10:40, 13:40|two of SLC, SCH, V1, REV, UC|8 to 15 min|
|Trades|eight vans|7:30 to 8:30|two or three stops from the van list|25 to 90 min|
|Grounds and masonry|six pickups|7:30 to 8:30|two or three stops, once around Ring Road|10 to 40 min|
|Custodial|four carts|6:00 to 6:30|four cart stops|10 to 25 min|
|Grounds|six carts|7:00 to 7:30|four cart stops|10 to 45 min|
|Mowing or snow|two tractors|see below|lawns or walks|see below|
|Patrol|two SUVs|all day in three shifts from 7:00, 15:00, 23:00|see below|1 to 6 min|
|Print parcels|6-1|13:00|SCH, SLC|5 to 9 min|

The mail times, the six pickup loops and their stays come from the Ring Road spec. The rest is chosen. Everyone but patrol is back by 16:00.

Read the time from `ctx.clock.current()`, which follows a pinned clock, unlike the clock service's `now()`. Seed draws from the day, unit and round, so a reload gives the same day. At 10:30 on a weekday 2 box trucks, 8 trades vans, 6 pickups, 10 carts, 2 tractors and 2 SUVs are out, 30 in all. No two units take the same stop at once.

A driver doesn't leave with too little energy or fuel, while `storm` is true, or with a flat tyre. The next sound unit of that class takes the round. With none, it is cancelled and named in `read`.

### Stops

Each stop is a clear rectangle at a lane's edge near a real building. Positions are east and south in metres, headings in radians.

|Stop|Van position, heading|Cart position, heading|
|---|---|---|
|SLC and PAC|−309.2, −170.1, −1.847|−353.3, −295.3, −1.878|
|SCH|170.5, 51.1, 0.830|132.0, 65.2, 0.512|
|DC|Ring Road stalls|5.3, −315.4, 2.034|
|TUTTE (Mathematics side)|−178.9, −303.5, 2.064|−194.1, −215.0, −2.752|
|LIB|−63.4, 31.0, 0.444|same|
|ML and AL|−41.0, 84.6, 0.479|0.7, 107.9, −1.090|
|NH|−125.0, 10.4, −2.583|same|
|PHY and RCH|58.3, −108.5, 0.626|82.6, −45.1, 1.999|
|ESC|−42.3, −157.8, 0.441|same|
|CPH|225.3, −125.9, −2.660|same|
|E5|132.5, −353.5, −2.673|same|
|E6|265.2, −364.6, 2.046|same|
|EC2|76.0, −517.6, 0.452|same|
|EC4|192.4, −519.9, 2.032|same|
|BMH|−253.8, −451.7, −1.699|same|
|UC|−432.5, −242.4, −2.680|same|
|FED|−558.3, −344.9, −2.515|same|
|V1|−673.1, −208.5, −2.667|same|
|REV|−944.6, −12.1, −1.011|−1,001.9, 5.9, −2.983|
|HH and TC|92.3, 141.1, −2.665|78.7, 108.7, 3.019|
|EV3|−120.7, 182.3, 2.006|same|
|QNC|van uses ESC|−204.3, −126.8, 2.025|
|OPT|none|−308.5, −644.1, −2.637|

"Same" means the van's place, with the smaller body up to 0.5 m nearer the kerb. A cart and a van never use one place together.

`CampusRegistry` answers only for loaded areas, so the compiler stores each building's name, ID and entrance point from the registry's released files. These have one `service` entrance today, near (−331.0, −210.0). Elsewhere the worker uses the nearest entrance of kind `exterior`, or stays at the vehicle if none lies within 60 m, as at EC2.

### The route network

Compile the network from `campus.json` streets, never at run time. Every vehicle takes `service`, `aisle` and `road` rows, vans and pickups also `foot` rows at least 3.3 m wide, and carts and tractors `foot` and `bike` rows at least 2.0 m wide. Leave out steps and bridges between buildings.

Not all rows share end points. Join a row's end to another when it lies within half that row's width plus 1.6 m. Then test every 0.5 m. Drop a piece where a circle of half the vehicle's width meets a wall, or where the ground (`Ground.at`) changes by more than 14% for carts and tractors or 10% for the rest, between points 5 m apart along the row. Near campus carts lose short pieces of 34 rows, such as all of row 4259. In a Node prototype 97.1 km for carts and 31.3 km for vans join the yard, with every stop above.

Route cost is length, multiplied on foot rows by 4 for vans and 1.3 for carts, and on Ring Road by 20 for carts and tractors, which only cross it. No unit crosses grass except a tractor at work or the 0.35 m rule below.

Routes from the prototype:

|Route|From, to|Length|Of it on paths|Narrowest row|Steepest 5 m|
|---|---|---|---|---|---|
|R1, van|FAC7 to the west end of William Tutte Way|399 m|0 m|4.45 m|5.6%|
|R2, cart|FAC7 to LIB|794 m|477 m|2.0 m|6.9%|
|R3, cart|FAC7 to Alumni Lane, AL below|457 m|268 m|2.25 m|10.0%|
|R4, cart|FAC7 to SLC, by row 2111|855 m|497 m|2.0 m|8.7%|
|R5, pickup|Ring Road at Path 1 West to (−12.0, 120.0) below ML|168 m|79 m|5.4 m|5.8%|
|R6, van|ECH6 to Ring Road by Transit Plaza Road|504 m|0 m|7.8 m|7.9%|

R1 leaves the yard at Ring Road station 1,892.8 and enters William Tutte Way at 1,962.2. These are centre line stations from the Ring Road spec. `Traffic` uses each drive's own distance, so find `s` by the nearest point on drive 25: 1,883 and 1,953 m.

### Speed among people

|Place|Vans, trucks, SUVs, bus|Carts|Tractors|
|---|---|---|---|
|Ring Road|traffic lane speed, 8.0 m/s|only to cross|only to cross|
|Service lanes and lots|5.5 m/s|5.5 m/s|4.0 m/s|
|Paths, William Tutte Way and Transit Plaza Road beside the station|2.8 m/s|4.2 m/s|2.8 m/s|

4.2 m/s is 15 km/h, under the policy's 16. The other speeds are chosen.

On a path the wanted speed also falls with people: `v = max(1.1, free − 0.5 × n)`. Here n counts people within 12 m ahead on the route and 2.5 m to either side. A cart does 3.2 with two people, 1.2 with six and 1.1, a slow walk, from seven on. A van does 1.3 with three and 1.1 from four on.

Two more limits hold, and the lowest wins:

- **Stopping.** `v ≤ √(2 × 1.5 × (gap − 1.0))`, where gap is the free path to the nearest person, vehicle or object in the swept body plus 0.35 m each side. A gap of 6.88 m gives 4.2 m/s, 2.0 m gives 1.73 and 1.0 m gives 0. Someone crossing counts where they will be 1.5 s later.
- **Curves.** `v ≤ √(1.5 × R)` for a curve of radius R. At 3.02 m that is 2.13 m/s.

Speed rises by at most 1.0 m/s² and falls by 1.5, or 5 when a person steps inside the stopping distance. On snow or ice wanted speeds are multiplied by 0.6 and braking by 0.4. These are chosen.

**What walkers do.** Today a walker (`Stroll`) follows a fixed line at 1.11 to 1.64 m/s and never sees a vehicle. Only the player moves one aside, and `clearCoach` in `src/boarding.ts` holds one beside the relief bus. Milestone 2 adds a set `crowd.slow` with each near unit's pose and size, and these chosen rules in `Crowd.tick`:

- A walker notices a unit within 12 m ahead and 55° to either side. From behind they notice an electric cart at 6 m and other units at 14 m. Three in ten, by walker ID, don't notice from behind until the horn.
- They then move up to 0.9 m to the freer side over 1.2 s and back afterwards, if the ground there passes the same tests as for the player: free, dry and outside buildings.
- With no free side they wait, by `clearCoach`'s time shift, until the unit has passed or backed away.

Only the 43 people of `crowd.selected` near the player have a body. These rules and the stopping gap apply to them, station and home residents, people in encounters and the player. Elsewhere count `n` from `crowd.walks.grid` and `sample`, and use the wanted speed alone.

**Courtesy.** These times are chosen.

1. A blocked unit waits. At 4 s the driver taps the horn once for 0.15 s, or waves if the person faces the cab, and again no sooner than 20 s later. No car horn exists today, so milestone 2 adds the recording and a perception event of kind `horn`, with a range of 64 m.
2. At 12 s it passes at no more than 1.1 m/s, if the free width is at least the body plus 0.5 m on each side.
3. At 60 s it takes another route, reverses to the last wide place at 1.0 m/s, or gives up the round.

No step ever allows contact. If a person walks into a unit, its walls move them, through `phys.vehicles.adjust`, and the unit stays still.

**Narrow paths.** A cart keeps 0.1 m from the right edge, which leaves 0.87 m free on a 2.25 m row. If a person comes the other way and less than 0.9 m is free, it puts its right wheels up to 0.35 m onto level grass and stops, leaving 1.22 m. If there is a wall, slope over 8% or planting there, it waits at the last place at least 2.6 m wide. Anyone wider than 0.6 m always gets that wait. The crowd has no wheelchairs or strollers yet.

**Single lanes.** William Tutte Way beyond its first 47 m is 4.45 m wide, too narrow for two vans. One unit at a time holds it, and others wait on the 7.8 m part. Carts may pass a standing van there, with 1.108 m to spare.

At most 12 units (chosen) move on paths at the same time. The rest wait at their stops.

### Moving between Ring Road and the paths

On Ring Road and city streets a unit is an ordinary `Traffic` driver whose drawing and size are replaced. Elsewhere this item's route follower moves it. Like today's cars it stops at the 12 stop positions, six in each direction, and brakes for people ahead. The five yield crossings have no rule until Ring Road's `crossingLimit` exists.

**Joining.** The unit stops 3.0 m before the lane edge. It waits until nobody is within 2 m of the mouth's crossing, and `traffic.clear(lane, s, 12)` is true for the lane it needs, or for both when it turns across. That call tests only cars. Then `spawn` makes a driver at that station, and for 1.5 s the drawn pose blends from the follower to the lane, wheels turned to match.

**On the lane.** Today `spawn` draws body, speed ratio, turn and more from `traffic.rng`, which would change every later car. Give it an optional record with these values, and draw nothing when it is present. `guidance` holds one entry per driver, so never add a unit that `navigation` is driving. Its `before(time)` returns a distance limit in metres. Set `driver.desired` there to limit speed. A guided driver chooses no turns, and one without a turn is deleted at its lane's end. So `before` must set `driver.turn` to the planned turn, or to `lane.tail` to pass station 0.

**Leaving.** The entry slows the driver to 2.5 m/s at the mouth, with the indicator on from 30 m before. There `take(driver)` removes the driver and gives the pose and speed to the route follower. If a person is on the mouth's crossing it stops in the lane.

Neither hand-over may overlap a car or person.

**Delays.** When a queue holds a unit, its stops shift later. A round that would end after 17:30 drops its last stop.

### Working at a stop

The unit stops within 0.15 m of the rectangle and 0.03 radians of its heading. Four-way lamps flash at 1.5 Hz. A worker gets out in the framework's 0.34 + 1.30 s, takes one real item from the load door, walks to the entrance at 1.3 m/s, is inside for the stay, and comes back.

|Unit|What is carried|
|---|---|
|Mail minivan|grey 9 kg mail tub 0.62 × 0.42 × 0.30 m, or up to 4 parcels|
|Box truck|hand truck with boxes, or one gas cylinder 1.45 m tall and 60 kg, chained upright|
|Food van|insulated trolley 1.70 × 0.60 × 0.80 m|
|Trades van|toolbox, ladder, paint tins or a door, chosen by the job|
|Pickup|cones, bags of soil in spring, or salt in winter|
|Custodial cart|bin bags, mop bucket|
|Grounds cart|rake, blower, green bin, watering can|

Item sizes are chosen. Two cones stand 1.5 m behind any van or truck parked on a path for more than 10 minutes.

Workers wear a yellow vest over dark clothes, and grey winter jackets below 5 °C. A worker is a `Person` bound to a role from the resident model, as in `src/yard-life.ts`. Such a body can't be talked to and isn't a witness, until `Crowd.guests`, planned by the Ring Road and personal records specs, exists and workers join it.

### Special Constable SUVs

Two of five units are out at any time, on a simple patrol until `campus-special-constables` takes over with `registerOperator`.

Each patrol is one clockwise lap of Ring Road at up to 8.0 m/s, then one of eight halts in turn: lots X, N, H, D and L, the Commissary, the SLC stop and William Tutte Way. A halt lasts 1 to 6 minutes. From 22:00 to 5:00 it lasts 3 to 6, and the unit does at most 5.5 m/s on service lanes with one side lamp on the nearest building. With an empty lap of about 355 s, from the Ring Road spec, a unit makes about 6 laps an hour. The other three stand on their COM places.

The roof bar has 4 red, 4 blue and 2 white heads (chosen) and stays dark on patrol. Its sockets go to `emergency-lights-and-sirens`. The car prints no telephone number, because the real one would ring a real dispatcher.

### The Lot X shuttle

The bus runs Monday to Friday except on `closed` days.

|Run|Lot X|Davis Centre|South Campus Hall|Needles Hall|Back at Lot X|
|---|---|---|---|---|---|
|Morning|7:00, 7:25, 7:50, 8:15, 8:40, 9:04|+5 min|+8 min|+11 min|+15 min|
|Afternoon|starts empty 5 min before|15:45, 16:10, 16:35, 17:00, 17:19|+3 min|+6 min|+10 min|

The bus stands at Lot X from 6:50 and 15:35 and is `stored` outside service. The exact minutes are chosen, within the published hours.

**Route.** Lot X's stop is on street row 546 between its two halves, 12 m from the west end and 2.4 m right of centre: (−344.216, −777.830), heading −0.9739. The bus uses rows 546, 545, 27 and 670 to Hagey Boulevard and joins drive 4 near s = 469. That drive crosses Columbia Street and its `tail` leads onto drive 25 at 1,531.8, station 1,537.9, after 682 m. It goes 2,614 m clockwise to the Davis bay (1,972.3 to 2,106.3), the South Campus Hall bay (2,544 to 2,572) and the Needles Hall bay (861.9 to 900.3), all stations, and leaves drive 25 at 1,527.4 by its turn to drive 6. The return, about 431 m, uses drive 6 to s = 241, Wes Graham Way and rows 1687, 543, 544, 606 and 546. A full trip is about 3,727 m. The bus sets both turns itself, as described under On the lane.

**Time.** Lot X to Davis takes at most 105 + 25 + 68 = 198 s, inside the 5 minutes shown. The bus never leaves early. When late it goes as soon as boarding ends. A trip over 25 minutes late is cancelled.

**Passengers.** The door opens 1.2 s after the bus stops, takes 1.6 s and stays open for at least 20 s. One person boards every 2.5 s and one leaves every 1.8 s. These times are chosen. There are 24 seats and nobody stands. Riders are residents whose workplace is on campus and whose car is in Lot X. Until that link exists, draw 4 to 18 per morning trip, seeded by date and trip: 40% leave at Davis, 35% at South Campus Hall and 25% at Needles Hall. Afternoon trips reverse this. A ramp folds out at the door and one seat pair folds for a wheelchair.

Riders near the player need bodies from `Crowd.guests`. If no other item has built that hook, milestone 5 does. The player boards through the same door, picks a seat, is carried as on the trains in `src/transit.ts`, and can get off at any stop. The ride is free.

### Mowing and grounds work

From 1 May to 15 October, on dry weekdays above 8 °C, one tractor mows from 9:00 to 11:30 and from 13:00 to 15:00. It drives at 1.7 m/s and cuts 1.42 m per pass, the 1.524 m deck less 0.10 m of overlap. A turn takes 6 s. These values are chosen.

|Lawn|Rectangle: x, z|Largest slope over 2 m|Passes|Time|
|---|---|---|---|---|
|L4, north-east of the PAC|−278 to −250, −356 to −324|0.175|20 of 32 m|491 s|
|L5, east of the library|39 to 57, −12 to 24|0.245|13 of 36 m|347 s|
|L3, west of Needles Hall|−262 to −234, 40 to 76|0.160|20 of 36 m|538 s|
|L1, north of University College|−504 to −464, −432 to −388|0.280|31 of 40 m|909 s|

In Node these rectangles have no tree, post, wall or path within 0.9 m of the tractor's centre line. Passes run north to south, except on L1, which falls to the west, where they run east to west. The slope across a pass must stay under 0.25 (chosen). If anyone is within 6 m, the driver stops the blades and does another part, or after 10 minutes the next lawn. Cut strips differ by 6% in brightness for five days.

The second tractor hauls a trailer or works the loader at the grounds stops.

### Snow

When at least 20 mm (chosen) of new snow lies on the main paths, or at 5:00 after a night of snow, snow work replaces the tractors' day. Two pickups with a 2.29 m blade clear Ring Road, one per direction. Two tractors with 1.52 m blades and spreaders clear the main walks, foot rows at least 3.3 m wide.

A blade angled 30° clears 1.32 m, so wider rows take several passes. The 213 rows, without bridges, whose middle lies in x −560 to 300 and z −560 to 400 are 5,007 m long and need 16,841 m of passes. Two tractors at 2.5 m/s need 56 minutes, plus travel after a 5:00 start. Other cart rows are cleared from 24 hours after the last snowfall. `surface-weather-layer` lets only one owner write `snowDepthM`, so this item must not claim it. The snow fleet's surface service receives each cleared strip. Until that exists the snow doesn't change and check 21 stays not run.

### Energy, sound and lamps

- A cart holds 7.2 kWh and uses 120 Wh/km, so it goes 60 km at 20 °C and 36 km at −20 °C. Four R2 trips there and back are 6.35 km. It charges at 1.0 kW. These values are chosen.
- Parked engines go off after 60 s. Box trucks and the bus keep running below −15 °C.
- The cart has tyre noise, a whine that rises from 180 to 620 Hz with speed, a relay click on starting and a bed rattle. At 2 m/s it reaches 48 dBA at 7.5 m, a petrol cart 62 (both chosen).
- Box trucks, vans, the bus, carts and tractors beep in reverse at 1 kHz, 0.5 s on and 0.5 s off. Pickups and tractors use one amber roof beacon at 1.2 Hz when mowing, plowing or halted on a path over 10 minutes. Snow work adds blue, as the snow fleet's spec says.
- Carts have two white 700 lm front lamps and two red rear lamps.

### The player

From milestone 7 any unit can be entered through the framework. Until then units are closed. Today the player can pull the driver out of any car in traffic slower than 0.85 m/s (`eligibleDoors` in `src/cabins.ts`), so milestone 3 makes that function skip dressed drivers. Carts on rounds have the key in the switch on 1 of 3 stops, seeded by unit and stop (chosen). Other units need their keys, which are indoors at base.

- With the ordinary controls the cart reaches 27 km/h at most and 10 km/h in reverse, on paths too.
- At 27 km/h a full turn needs 18.6 m/s² of grip. The tyres give about 7, so the cart slides wide. It tips past 35° (chosen).
- Taking a unit raises `taken` with the unit, place and witnesses. A worker within 40 m with a clear line shouts and calls the constables. The code already records "Car theft" with 48 points in `city.state.access` when there is no key, and "Assault" with 15 for pulling out a driver. Keep both and add no other penalty.
- Cargo belongs to the department in `inventory-and-ownership`, so taking it is theft.
- The player can't use the blades, plow or loader until the framework's work controls exist. Then E picks the tool and the shoulder keys raise and lower it. Blades stop when the seat is empty.
- A unit left away from its base goes back after 30 minutes, once the player is out of sight.

## States and edge cases

- **Unit states.** `stored`, `parked`, `rolling`, `traffic`, `stopped`, `working`, `leased`, `taken`, `disabled`, `retired`. A unit has exactly one state, place and mover at a time.
- **Loading.** A unit isn't drawn until its model is ready, and then at its present place. If a model fails to load, its units stay `stored`, their rounds are cancelled and one error is reported. Catch this inside the item: a throw in `setup` stops every feature and the game doesn't start, and a throw in `update` removes this item until reload.
- **No pop-in.** Units appear only where the player can't see their bounds plus 5 m, or more than 274 m away. After a time skip, units stand where the plan has them.
- **Leaving the area.** Only areas of 256 m within about 480 m of the player are loaded. `Traffic` freezes drivers in unloaded areas (`parkDistant`), so take a unit out of traffic at 400 m. Beyond that its plan advances on the clock with stored travel times.
- **Physics.** Within 32 m of the player a drawn unit adds walls to `phys.vehicles`, and a car-shaped record to `traffic.obstacles`, so cars stop behind it. `Transit.tick` empties `phys.vehicles` every frame, so add the walls again each time, after `traffic.tick` and before `crowd.tick`. The solver body is `driven` while the follower moves it, and registered again as a free body after a hit. A hit moves both by mass and speed. A unit that can't drive becomes `disabled`, and the Vehicle Shop collects it within 24 hours while it is out of sight.
- **Blocked places.** If a parked car, bike or dropped object is in a stop, the unit uses the next stop within 60 m or skips it. If its base place is taken, it uses another there.
- **Two units nose to nose.** The lower number reverses to the last wide place.
- **Player in the bed.** The driver stops within 5 m and calls the constables after 120 s.
- **Ambulance or fire truck.** None drives on campus today. `yield(owner, rows)` lets their item clear rows. Units leave by the nearest wide place, William Tutte Way and the fire routes first.
- **Events.** `events-calendar` has no path closures today. `closeRows(owner, rows)` takes rows out of the network until released. A unit inside leaves at 1.1 m/s.
- **Trains.** At the crossing Transit Plaza in `src/rail-line.ts`, on R6, a unit stops 4 m before the slab while `transit.closed(index)` in `src/transit.ts` is true, and enters only when its whole length plus 2 m is free beyond. The network crosses the tracks only at a crossing in that list or on a bridge.
- **Weather.** Mowing stops in rain, below 8 °C and for 30 minutes after `storm` was last true. Carts leave the paths while it is true. In freezing rain only patrol, food and snow units go out.
- **Night.** Parked units are dark. Charging units show one 20 mm green light.
- **Clock changes and term dates.** Rounds follow local time, and a repeated hour in autumn repeats no round. Outside teaching terms food vans make only the 8:40 and 10:40 rounds.
- **Saves.** Until milestone 8 a reload puts each unit where the plan has it. Then save each unit's state, place, mileage, energy, condition, load counts, owner, lease and last finished stop, under 120 bytes per unit or 20 KB in all. A lost or unknown unit number loads as `stored`. If the saved place is blocked, use the unit's base.
- **Feature stop and restart.** Stopping removes bodies, walls, obstacles, guidance entries, sounds, handlers and this item's drivers in traffic. Restarting gives the same units at their planned places.

## Interfaces

### Files and start

Put code in `src/things/campus-service-vehicles/` (`thing.ts`, `index.ts`, `rows.ts`, `roster.ts`, `network.ts`, `follow.ts`, `rounds.ts`, `shuttle.ts`, `livery.ts` and tests), Blender scripts and the network compiler in `tools/things/campus-service-vehicles/`, and exports in `public/assets/things/campus-service-vehicles/`, with the network and stops in a versioned `routes.json`. The compiler stores a checksum of `campus.json` and fails the build when they differ.

Require only built features: `world-streaming`, `campus-building-registry`, `game-clock`, `weather-system`, `resident-model`, `physics-and-ragdoll`, `asset-pipeline`, `material-library`, `surface-weather-layer`, `perception`, `inventory-and-ownership`, `sound-asset-pipeline` and `save-state`. `ctx.get` throws for any service not in this list. Reach `Traffic` through the `navigationTraffic` map in `src/things/navigation/thing.ts`. Take no numbers from `traffic.rng`.

### What it offers

- `list(filter)`, `read(unit)`, `plan(unit, date)`: state, place, round, load, energy and reason for a delay.
- `lease(owner, request)`, `command(lease, order)`, `release(lease)`. Orders are `go` to a stop or point, `follow` a route, `wait`, `load`, `tool` and `return`. Every call returns `ok` or `none`, `in-use`, `blocked`, `unreachable`, `loading`, `stale`, `disabled` or `unknown`, and a refusal changes nothing. An unknown class, order, department or event kind throws. A throwing listener is removed and reported.
- `registerOperator(owner, department)`, from milestone 4 with `lease`: the owner replaces this item's rounds for one department. Units on the road finish their stop first. When the owner leaves, the rounds return next morning.
- `registerBase(id, places)`, `registerStop(id, place, class)`, `closeRows(owner, rows)` and `yield(owner, rows)`.
- `route(from, to, class)`: a path, its length and its narrowest width, for other slow vehicles.
- `dress(driver, unit)`: draw a unit at a `Traffic` driver out of view.
- `on(kind, fn)` for `departed`, `arrived`, `delivered`, `boarded`, `cleared`, `taken`, `blocked` and `disabled`.

### What it uses

|Service|Use|Until it exists|
|---|---|---|
|`vehicle-framework`|provider `campus`, eight definitions, doors, seats, sockets, places|whole bodies, no way in; milestone 7 waits for it|
|`vehicle-catalogue`|make names, prices, theft appeal by body number|`rows.ts` with no make name|
|`full-size-pickups`, `cargo-and-trade-vans`|bodies `a3` and `ta-m`, `body(k)`, `dress`|own bodies 200 and 201 with the same sizes, deleted when theirs ship|
|`minivans`|body 43, row `d2`|body 202 with the same size, deleted when 43 ships|
|`ring-road`|bays, mouths, `ringTrips`, crossings|the stations above and the present `Traffic`. If its table exists, units 1-1 and six pickup loops replace its `standin` rows for the Central Stores van and Plant Operations pickup, never added to them|
|`traffic-driver-ai`, `traffic-population-mix`|`registerProfile`, `registerTripSource`|`spawn` with a record, `guidance` and `take`|
|`vehicle-handling-physics`|`register(row, values)`, `setLoads`|`Driving.step` and `handling` with rows for bodies 200 to 207|
|`snow-clearing-fleet`|strip and spreader service, its `command` names|as stated under Snow|
|`emergency-lights-and-sirens`, `vehicle-lights`, `vehicle-audio`|sockets, lamps, engine sounds|dark roof bar, present lamps, own cart and beeper recordings|

`golf-carts-and-go-karts` may reuse body 206.

### What dependents receive

- `plant-and-service-buildings` calls `registerBase` for its three buildings and reads arrivals for its docks.
- `campus-special-constables` calls `registerOperator` for department 5, leases SUVs and receives `taken` and `blocked`.
- `campus-operations-staff` supplies names, shifts and people for rounds and can change stops and stays.
- `snow-clearing-fleet` stops sending its plain white truck to Ring Road once milestone 6 is installed.
- `uw-food-services-outlets`, `job-campus-food-services` and `mail-and-parcel-delivery` read `delivered`. `uw-parking-lots` gives the shuttle's shelter and stall links. If `campus-walkways` replaces path rows, compile the network again.

### Changes to existing code

- `src/traffic.ts`: `spawn` takes the optional record, and `take(driver)` removes a driver from `cars` or from the frozen `away` list and returns pose and speed. `residentSpawn` becomes an ordered list with the resident model first, as the police spec also asks.
- A dressed driver's size and mass must replace the four-body tables in `traffic.ts`, `road-contact.ts`, `stalls.ts`, `cabins.ts`, `connections.ts`, `driver-contact.ts`, `driving.ts`, `streets-beams.ts` and, under `src/things/`, in `world-streaming/local.ts`, `night-light-rendering/vehicles.ts`, `surface-weather-layer/vehicles.ts`, `damage-model/world.ts`, `ambient-light-and-occlusion/motion.ts`, `perception/cabins.ts`, `perception/population.ts` and the car, lane, road and wheel files of `physics-and-ragdoll`. An unknown body gives `NaN` there today. Use the shared `body(k)` from the pickups spec, or create it with bodies 0 to 3 and 200 to 207. `src/junctions.ts` sweeps one fixed car size, so give it the real one.
- `src/motors.ts` skips a dressed driver in all its meshes. `src/cabins.ts` skips it in `eligibleDoors` and `update` until milestone 7.
- `src/crowd.ts` gets `slow` and its rules.
- `src/main.ts` adds this item's walls just after `traffic.tick` and a `campusFleet` getter in the fixed `walk` object.
- Keep `src/yard-life.ts`, `src/plaza-van.ts` and `src/west-dock.ts`. Tests that count drivers, such as `tests/traffic.test.mjs`, `tests/free-roam.test.mjs` and `tests/world-streaming.test.mjs`, must pass unchanged.

### Lab

`walk.campusFleet` exists only on localhost with `?qa`. Milestone 1 gives `reset(options)`, `spawn(unit, pose)`, `view(eye, target, fov)`, `detail(level)`, `wear(unit, values)`, `failNext(kind)`, `step(seconds)`, `record()`, `roster()` and `dispose()`. Milestone 2 adds `route(unit, name, options)`, `people(list)` with `stay`, `pace`, `width` and `notice` for each person, `clearWalkers(on)` and `traffic(on)`. Milestone 3 adds `stop(unit, stop)`, `day(date)`, `rate(speed)`, `holdLane(station, seconds)` and `closeCrossing(name, on)`. Milestone 5 adds `riders(stop, count)`. Milestone 6 adds `tool(unit, name, down)` and `snow(mm)`. Milestone 7 adds `seat(actor, unit, place)`. `reset` fixes the seed, stops all rounds and hides other walkers and cars. An unknown name throws. `dispose` restores the world.

## Coverage

- **Pickups and vans of Plant Operations:** bodies 200 and 201, 74 Facilities units, trades and grounds rounds.
- **Electric carts on the walkways:** body 206, 26 units, 11 electric, cart network and people rules.
- **Special Constable vehicles:** body 204, a patrol.
- **Mail and food services vans:** 1-1, the parcel vans and five food vans.
- **Grounds tractors:** body 207, 14 units, mowing, trailer and snow.
- **Lot X shuttle:** body 205, timetable, passengers and player as rider.
- **Slowly through crowds:** the speed formula, courtesy steps and walkers who step aside.
- **Places without cover:** OPT and CIF have no van stop, and EC2 no entrance point within 60 m. The audit lists each gap by name.

## Art direction

**Shape.** Compare every body with `sedan.glb` and `utility.glb` at the same scale and light. The box truck has a flat face and a cab lower than its box. The bus has a van nose and one folding door. The tractor has a narrow hood, a rollover bar and wheels 0.66 m across behind and 0.46 m in front.

**Colour and marks.** Fleet white is `#eef2ef`. The three stripes run from front wheel to tail at handle height in `#1f5fa8`, `#3f86c6` and `#8ab6dc`, 60, 45 and 30 mm high with 12 mm between. The front door reads "UNIVERSITY OF WATERLOO" in black capitals 55 mm high above a plain gold shield of 140 mm, `#e4b429`. The department name is 70 mm high on the rear quarter, the unit number 60 mm high on both front fenders and the tail. Colours and sizes are chosen by eye from the photographs. The shield is this project's own shape, without lions, chevrons or any copied crest.

Stripes go on minivans, vans and pickups up to 12 years old. Older ones have only the door mark and department name. Carts have the mark on the front cowl and the number on the bed side. Tractors are orange `#d9601f` with a number only. The gas truck is black with a yellow slash and "GAS CYLINDERS". The constable car follows its photograph. The bus has the door mark and reads "LOT X SHUTTLE" on a white-on-black board. No maker name or team logo appears.

**Materials.** Use the library's `metals`, `plastics`, `glass` and `fabric`, with paint and film added. Roughness is 0.28 for new paint and 0.46 at 15 years, 0.62 for black plastic, 0.80 for cart seats and 0.55 for galvanized steel.

**Wear.** Bed floors have scratches, tailgates have dents of 5 to 12 mm, and driver seats are worn on the outer edge. Dirt grows to 0.35 of full over a week and drops to 0.05 at the Friday wash. These values are chosen.

**Text.** Bake words from a licensed typeface into the shared colour map, and draw numbers from one glyph strip.

**Detail.** Every body has four levels. The pipeline takes exactly three files, `l0` to `l2`, so the distant one is a separate shared file.

|Level|Triangles, at most|Parts|
|---|---|---|
|Full|22,000|separate wheels, steering, doors, interior|
|Middle|4,000|wheels turn, flat interior|
|Far|900|one piece|
|Distant|250|one piece|

Change level when the geometric error is under 0.5 pixel, with a 15% margin before changing back.

The worst planned view is the yard with all 29 units of the loop and Commissary. A laptop draws 2 full, 8 middle and 19 far, 93,100 triangles of 100,000. A phone draws 1 full, 4 middle, 8 far and 16 distant, 49,200 of 50,000.

Draw calls use instances by body and level, with one opaque and one glass material. With the yard's four kinds a laptop needs 28 of 32 calls: 4 full, 8 middle, 4 far, 8 shadow and 4 lamp. A phone needs 2, 6, 3, 1 distant and 3 shadow, 15 of 16.

**Memory.** Three shared 2048² maps in KTX2 take 16.78 MB on a laptop, and 1024² versions 4.19 MB on a phone. Eight bodies of 27,150 triangles take about 7.8 MB. The totals are 24.6 of 32 MB and 12.0 of 16 MB. Ship textures as `.ktx2.bin`, loaded as in the material library, because the pipeline's `loadLevel` can't read compressed ones.

**Time.** Allow 0.25 ms of update on a laptop for 12 moving units and the plan of 170, inside the item's 1 ms, and 2 ms in all on a phone. These shares are chosen and not timed, and the triangle, call and memory figures are plans. Before milestone 1 merges, measure the FAC4 wide view without the feature, and before milestone 3 the follower with 12 units and 43 people.

## Milestones

```json
[
  {"title":"Central Stores minivan and work pickups at the campus yards","goal":"Build minivan 1-1 and the white work pickup with marks and wear by age. Park the first units at the three bases, with the lab."},
  {"title":"Electric carts that thread the walkways between people","goal":"Compile the network and stops, build the three carts, and drive them with the people speed, courtesy and narrow path rules. Teach walkers to notice a unit, step aside or wait."},
  {"title":"Vans and box trucks on delivery and repair rounds","goal":"Add the medium van in four fittings, both box trucks and the small cars. Move units between Ring Road and William Tutte Way, and let workers unload real items by the daily plan."},
  {"title":"Special Constable SUVs on patrol day and night","goal":"Build the constable SUV and run two units on laps, halts and slow night checks. Add leases and the operator call."},
  {"title":"Lot X employee shuttle with timetable and riders","goal":"Build the 24-seat bus and run the published morning and afternoon service, with boarding residents and the player as a rider."},
  {"title":"Grounds tractors that mow, haul and clear snow","goal":"Build the compact tractor with its tools. Mow four lawns in season and clear Ring Road and the main walks in winter."},
  {"title":"Getting in, driving and taking university vehicles","goal":"Bind all eight bodies to the vehicle framework with doors, seats, keys, cargo, energy, damage and tools, and raise `taken`."},
  {"title":"Full roster of 170, saving, operators, detail and coverage","goal":"Save every unit, lease, added base and stop, finish weekend, storm and event rules, pass detail and speed checks and list every place without cover."}
]
```

## Acceptance checks

### Setup for every check

None of these checks has been run, and `walk.campusFleet` doesn't exist until milestone 1. Positions were worked out in Node. A check that needs an item not installed is reported as not run.

Run on Ralph at 960 × 540, scale 1, fresh storage, in the page with `?qa`. D is `2026-06-16T10:00:00-04:00`, Clear, a Tuesday. S is `2026-12-14T21:00:00-05:00`, Snow.

1. Wait for the body class `ready` and for `walk.things.ready`. Call `walk.freeze()` and `walk.clockQA.pin(Date.parse(D), 'Clear')`.
2. Await `walk.go(east, south, yaw, pitch)`, which must return true, then `walk.streaming.drain()`.
3. Call `walk.campusFleet.reset({seed: 317})`, set up the check, then `walk.step(1/60)`. `walk.update(0, true)` isn't enough, because it skips every feature.

The pinned clock stands still, so the lab's `step(seconds)` pins the next second after each 60 steps. "In Node" means a test built like `tests/world.mjs`, with a real `Traffic` and this item's plan and follower, and no drawing. A wide view uses the lab's `view(eye, target, 55)`.

Yaw 0 looks north and positive pitch looks down. In Node every player position is free, faces the unit and has a clear line to it, and no wide view is blocked, leaving out tree crowns.

|Name|Unit's centre, heading|Player poses: east, south, yaw, pitch|Wide camera eye|
|---|---|---|---|
|FAC4|−103.890, −409.534, −3.0304|LEFT −96.934, −410.311, 1.6820, 0.1055. FRONT −98.668, −403.473, 0.7112, 0.0883. REAR −109.112, −415.595, −2.4304, 0.1459|−80.463, 20.396, −394.199|
|COM12|−81.301, −488.492, −1.0827|LEFT −84.583, −494.675, −2.6535, 0.1431. RIGHT −78.018, −482.309, 0.4881, 0.1268. FRONT −77.587, −495.578, 2.6589, 0.1046|−70.844, 22.269, −514.466|
|ECH6|325.469, −404.221, 2.0601|LEFT 328.759, −398.043, 0.4893, 0.0853. REAR 329.174, −411.312, 2.6601, 0.1430|315.044, 22.117, −378.234|
|TW, William Tutte Way|−62.992, −362.036, 2.0247|LEFT −59.923, −355.745, 0.4539, 0.0868. FRONT −66.946, −355.081, −0.5169, 0.0773|−74.331, 19.801, −336.434|
|AL, Alumni Lane|−196.503, −215.034, −2.7519|LEFT −190.028, −217.693, 1.9605, 0.0799. FRONT −189.816, −210.643, 0.9897, 0.0717|−170.948, 17.910, −203.589|
|P1, Path 1 West|23.595, 45.316, −2.9915|LEFT 30.591, 45.105, 1.6009, 0.1023. FRONT 29.048, 51.168, 0.7501, 0.0909|44.633, 21.494, 63.792|
|LX, Lot X stop|−344.216, −777.830, −0.9739|LEFT −348.713, −784.447, −2.5447, 0.0822. RIGHT −340.281, −772.041, 0.5969, 0.1089. FRONT −340.929, −786.208, 2.7677, 0.0308|−316.365, 26.786, −774.949|
|LAWN, L4|−263, −340, 0|LEFT −270, −340, −1.5708, 0.1025. FRONT −267.517, −346.603, −2.5416, 0.1114|−281.038, 22.768, −361.416|

Wide cameras look at the unit's centre 1 m up.

1. Milestone 1, player view. D. Put 1-1 at ECH6. LEFT shows "UNIVERSITY OF WATERLOO" on the front door, "Central Stores" on the rear quarter and three blue stripes, and REAR "1-1". There are no lions, chevrons or maker names.
2. Milestone 1, player and wide view. D. Put a 2-year-old pickup at FAC4, then use `wear` to set 15 years. Take LEFT, FRONT, REAR and the wide view of each. The older one has the wear stated above. Both have the table's size within 0.005 m, and the tyres meet the ground within 0.01 m.
3. Milestone 1, wide view of the yard. D. Fill FAC1 to FAC14, with two carts each on the last two, and COM1 to COM13, using plain boxes of the table's sizes for bodies not yet built. All units lie inside their places within 0.05 m, no two are closer than 0.2 m, and a 2.10 m wide test body drives row 457 without contact. The lane beside a van at FAC4 is 3.47 m within 0.05.
4. Milestone 1, edge case. D. Call `failNext('load')` and `reset`. No minivan is drawn, its units read `stored`, the pickups stay, one error is reported, and `walk.things.ready` stays true. In Node, `body(208)` throws.
5. Milestone 2, player and wide view. D. Put an electric cart at AL and then P1. Take LEFT, FRONT and the wide view at each. See hands on the wheel, tools in the bed and a number on its side. On the route, the cart keeps 0.10 m from the right edge within 0.05.
6. Milestone 2, speed with people. D. Run a cart on row 1672 through P1. `people` places n = 0, 2, 6 and 7 people 4 to 10 m ahead and 2.0 m to the side, and `pace` moves them at the cart's own speed. The steady speeds are 4.2, 3.2, 1.2 and 1.1 m/s, within 0.05.
7. Milestone 2, stopping and courtesy. D. A person with `stay` set, who never steps aside, stands on the cart's line with 20 m of free path at 4.2 m/s and nobody else near. The person counts from 12 m, so speed first falls to 3.7 m/s. Braking starts at a gap of 1.0 + 3.7² ÷ 3 = 5.56 m, and the cart rests 1.0 m away, within 0.1. One horn tap comes 4 s later, within one step, and the next no sooner than 20 s after. With a free width of 2.277 m the cart passes from 12 s at 1.1 m/s or less. With 2.2 m it stays, and at 60 s takes another route or reverses. `record` lists no contact. A walker 0.6 m wide without `stay`, coming toward the cart, moves aside within 12 m and passes without stopping it for 4 s.
8. Milestone 2, edge case. D. On a 2.25 m row a person comes toward the cart. It puts its right wheels 0.35 m on the grass and stops, leaving 1.223 m. With a wall on that side, or a person given a `width` of 0.75 m, it waits at a place at least 2.6 m wide.
9. Milestone 2, network. Run the compiler in Node. All van stops connect to FAC7 by van and all cart stops by cart. R1 and R6 have the table's lengths within 2 m and the others within 5%, since equal ways can swap. Only listed crossings pass over the tracks. No piece uses steps or row 4259, is over its class's grade limit, or has a wall within half the body's width.
10. Milestone 3, player view. D, with the built crowd (`clearWalkers(false)`). Send a van along R1 and take TW LEFT, FRONT and the wide view as it passes at 2.8 m/s or slower among walkers. The four fittings at COM12 RIGHT show ladder rack, bins, insulated lining and shelves.
11. Milestone 3, timing. D, `traffic(false)`, no people. Start a parcel van at FAC7 on R1. The straight run needs 106.6 s and speed changes about 10.6 s. It arrives between 117 and 136 s, stops 3.0 m before the lane edge within 0.2, and never moves more than 0.15 m between updates.
12. Milestone 3, edge case. D. Hold the ring lane full at station 1,892.8 for 80 s. The van waits and joins when 12 m are clear. With a person on the mouth's crossing it doesn't enter. With the Transit Plaza crossing held closed, a van on R6 stops 4 m before the slab and goes after the gates open. A second van on William Tutte Way waits on the 7.8 m part until the first has left. A dressed van driven round drive 25 past station 0 is still the same driver. Beside a van stopped on Ring Road, the offer to open a driver's door doesn't appear. No car, van or person overlaps in `record`. In Node, the first 50 later `traffic.spawn` draws are equal with and without this item.
13. Milestone 3, unloading and day plan. D. At the TUTTE stop the worker carries one tub to the stored entrance and the count in the van falls by one. In Node, `day` for 16 June 2026 has the mail round leave at 9:05, 11:05 and 14:05 and lists 30 units out at 10:30. For Sunday 14 June it lists 1 food van, 1 trades van, 2 carts and 2 SUVs.
14. Milestone 4, player and wide view. D. Put 5-1 at COM12 and take all poses and the wide view. See "SPECIAL CONSTABLE SERVICE" on both front doors, a red flag, black wheels, a clear dark roof bar, no stripes and no telephone number.
15. Milestone 4, patrol. In Node, simulate an hour from 10:00 on 16 June and one from 22:00 on 14 December with `Traffic` running. Each of two SUVs makes 5 to 7 laps by day with halts of 1 to 6 minutes, and 4 to 7 at night with halts of 3 to 6. In the page, S, one halt at the SLC stop: the side lamp points at the building. Edge case: after `registerOperator` for department 5 during a halt, the SUV finishes the halt, no second plan moves it, and another caller's `lease` gets `in-use`.
16. Milestone 5, player and wide view. `2026-06-16T06:58:00-04:00`, Clear. The bus stands at LX. Take all three poses and the wide view. Read "LOT X SHUTTLE". The folding door is on the right and is open 2.8 s after a stop, within 0.05.
17. Milestone 5, timetable. In Node, run 16 June from 6:55 to 9:25 and from 15:35 to 17:35 with `Traffic` running. The bus never leaves Lot X before a listed time, and is within 3 minutes of each listed stop time. Nothing runs on 14 June, on 1 July 2026, a holiday, or on 3 August 2026, which is `closed` but not in `holidays`. In the page, watch the 7:00 departure from LX.
18. Milestone 5, edge case. D. `riders` puts 26 people at Davis. 24 board in 60 s and two stay. The bus weighs 6,425 kg. On a trip with 23 riders the player takes a seat, rides to Lot X and gets off, never outside the walls of the bus.
19. Milestone 6, player and wide view. D, dry. Put a tractor with its deck down at LAWN and take LEFT, FRONT and the wide view. Run the lawn. It makes 20 passes 1.42 m apart in 491 s within 20. Strips differ by 6% in brightness within 1%.
20. Milestone 6, edge case. A person sits down 6 m from the next pass. The blades stop before 6 m and it works elsewhere. Pin `Rain`: it lifts the deck and leaves. On L1 all passes run east to west within 0.1 radians.
21. Milestone 6, snow. Needs the snow fleet's strip service, which isn't built. `2026-12-15T05:00:00-05:00`, `snow(60)`. Two tractors clear the 213 rows in passes of 1.32 m within 0.03, before 7:00. Take P1 LEFT at 4:55 and at 7:00. Until then run only the plan in Node: every row gets its passes before 7:00.
22. Milestone 7, player view. D. At AL, take the cart with E, drive 100 m and stop. It reaches 27 km/h on level ground within 0.5 and never more, and turns in 3.02 m at 1.5 m/s within 0.1. The tools stay in the bed. Take LEFT with the player driving.
23. Milestone 7, wide view and theft. D. Take a cart at AL while its worker is 30 m away. `taken` fires once with unit, place and witness. The worker shouts. "Car theft" is recorded once in `city.state`. Take the wide view. In the lab, hit a 632 kg cart at 8 m/s with a 1,500 kg car. Momentum is kept within 0.5% and the cart is `disabled` below its damage limit.
24. Milestone 7, edge case. Load the cart to 544 kg. One more kilogram is refused. Leave the seat with the mower on: the blades stop within 0.5 s.
25. Milestone 8, roster. In Node count 170 units with different numbers, the department table's totals, 113 vans and trucks, 17 electric or hybrid units, and ages with sum 1,515. Print the 132 units without a bay and the buildings without a van stop.
26. Milestone 8, saving and a refusal. D. Lease 2-1, put a cart at P1 with 40% energy and two tubs, call `walk.things.flush` and reload. Position within 0.01 m, energy, load, lease and state are the same. A second owner's lease of 2-1 returns `in-use`, and an invented unit `unknown`. Stop and restart the features twice: handlers, walls and obstacles return to the same counts.
27. Milestone 8, live player and wide view. 16 June at 11:20 with the built crowd, 10 minutes each at P1 FRONT, TW FRONT and the TW wide view. Record how many people were near, as no class change rush exists. No unit touches a person, appears in view or slides sideways. At most 12 units move on paths.
28. Milestone 8, performance. D and S, FAC4 wide view with 29 units in range, 17 parked and 12 moving on nearby lanes. Compare with a run with the feature off. On Ralph this item adds at most 1.0 ms of processor time (95th percentile over 60 s), 32 draw calls, 100,000 triangles and 32 MB. With the phone profile it adds at most 2 ms, 16 calls, 50,000 triangles and 16 MB.
29. Milestone 8, detail pictures. D and S, frozen. From LEFT, REAR and the wide view, compare full detail with each reduced level for all eight bodies at the switching distance. No more than 0.1% of pixels may differ by over 2 of 255 in any channel and none by over 8, and a person can't tell them apart. If a distance fails, move the switch farther out and repeat check 28.

## Out of scope

- Constables' decisions and arrests: `campus-special-constables`.
- Staff names, shifts, talk and indoor work: `campus-operations-staff`. Yards, docks and workshops: `plant-and-service-buildings`.
- Other carts: `golf-carts-and-go-karts`. City trucks: `municipal-service-fleet`. Heavy plows and the snow itself: `snow-clearing-fleet`.
- Couriers and waste trucks: `mail-and-parcel-delivery`, `delivery-vehicles` and `waste-collection-trucks`.
- Bus shelters, permits and gates: `uw-parking-lots` and the transit items.
- Dashboards, engine sound and light patterns: `vehicle-interiors`, `vehicle-audio` and `emergency-lights-and-sirens`.
- Penalties, chases and towing.
