# Giant parking lot snow piles

## Summary

Every parking lot of 400 m² or more that has room gets one to six large snow piles, pushed into its corners and along its edges. The piles start with the first snowfall big enough to be plowed, grow with each clearing through winter and stand up to 4.5 m tall. They begin white, turn grey and then black as grit collects on the melting surface, and the big ones last well into April, weeks after the lawns are bare. The player can walk up the sloped front, slide down the steep back and stand on top, and children climb them after school. Piles are solid to cars, take up parking stalls, and hide the road from people driving out of some lots. When a pile is gone it leaves a patch of grit and litter that is swept up on 1 May.

## References

Sources marked "read" were opened and read for this spec. Sources marked "search summary" could not be opened, so only the search engine's summary was seen, and no number below depends on one alone.

- [LSRCA and GHD, Parking Lot Design Guidelines to Promote Salt Reduction, Appendix A](https://www.lsrca.on.ca/wp-content/uploads/2023/07/Parking-Lot-Design-Guidelines-to-Promote-Salt-Reduction-Appendix-A.pdf), Ontario, plotted 12 December 2022, read. It puts piles at low-traffic outer edges, away from walkways, entrances, catch basins and sight lines. Plow trucks pile to 3 m, and specialised equipment goes higher. It uses 500 kg/m³ for plowed snow, 500 m³ of stored snow per hectare in an average year and 1,500 m³ at most, and 3% to 8% of the paved area for storage. Litter collects in piles, they are broken up in spring, and the ground is swept afterwards. Take the density, the 3 m limit for truck-built piles, the locations and the spring sweep. Its cross-section is labelled 2:1 but its dimensions give a much steeper side, so do not copy the section.
- [City of Waterloo site plan review guidelines](https://media-002-ca.cdn.govstack.com/waterloo-013-ca/media/qxfjdr4x/site-plan-review-guidelines.pdf), undated file fetched 24 December 2026, read in part. Snow must be stored on site and any surplus is hauled away at the owner's expense. A driveway has a 3.0 m by 3.0 m daylight corner. Take the hauling rule and the daylight corner.
- [insauga, police warning about snow piles](https://www.insauga.com/fun-winter-activity-can-turn-dangerous-ontario-police-warn/), 21 February 2025, read. Ontario police warn that children play on roadside piles and that drivers and plow operators may not see them. Take the fact that children climb piles beside traffic.
- [CP24, Toronto snow pile in July](https://www.cp24.com/local/toronto/2026/07/06/toronto-snow-pile-continues-to-stand-despite-heat-wave/), 6 July 2026, read. A municipal dump pile is brown, full of debris and drains steadily. Take the late-stage look only, because a dump is far larger than a lot pile.
- [The Cryosphere 13, 3367](https://tc.copernicus.org/articles/13/3367/2019/), 17 December 2019, read as a summary of the page. Stored piles started above 500 kg/m³ and reached about 600 kg/m³ in May. They were covered, so take only the rise in density.
- [CBC Kitchener-Waterloo, storm cleanup](https://www.cbc.ca/news/canada/kitchener-waterloo/aftermath-weekend-winter-storms-weeks-to-clean-up-1.7462021), February 2025, search summary. The city stores snow in parking lots and at recreation centres, and December snow was still there in February.
- [News 12 New Jersey, Haddonfield station lot pile](https://newjersey.news12.com/2026/04/07/from-peak-to-puddle-haddonfield-snow-mountain-finally-melts-away/3hkQm6UdklpxxumV9XJrQQ), 7 April 2026, search summary. A lot pile well south of Waterloo finished melting on 31 March 2026. It supports large lot piles lasting into April here.
- [Angle of repose of snow](https://www.researchgate.net/publication/357176951_Angle_of_repose_of_snow_An_experimental_study_on_cohesive_properties), 2021, search summary. Loose snow rests at 41° ± 3°. Pushed snow is denser and holds steeper faces.
- [UW seasonal weather information](https://uwaterloo.ca/plant-operations/services/campus-services/grounds-services/seasonal-weather-information), undated, search summary. Overnight parking is prohibited in lots from 3:00 for snow removal. It supports clearing stalls as well as aisles.
- `design/specs/snow-cover-accumulation.md` in this repository supplies the weather forcing, the clearing calendar and the snow on every other surface.
- `public/assets/campus.json`, generated 13 December 2026, supplies the lots, stalls, streets, buildings, trees and props used for placement.

No reference game was timed. This item has basis place, and its only player movement is the existing walk and slide of `player-controller`.

## Player experience

In early December a plaza lot is clear asphalt. After the first real storm there are clean white heaps in the far corners, about waist to chest high, with a ramp-like front where the plow drove up and a steep back over the curb. After each clearing they are bigger. By mid-February the largest are over 4 m tall and hide a delivery van. New snow falling on them makes them white again for a few days.

In March the lawns go bare. The piles are now lower, grey, pitted and streaked, with lumps of ice and bits of litter showing. By April the few that remain are low black mounds in empty sunny lots, each inside a patch of sand and wrappers. One day the pile is gone and only the patch is left.

Walking into the front of a pile carries the player up it at the normal slope speed, with no prompt and no button. From the top the player sees over parked cars. Stepping onto the back or an end slides the player to the bottom in a few seconds. Children climb up, stand on top and slide down on school-day afternoons and at weekends.

A driver leaving a lot past a pile cannot see approaching cars until the nose of the car is near the road. The player has the same view from the driver's seat, because the pile really is in the way.

A good version looks like tonnes of plowed snow. The front, ends and back have different slopes, the surface has clods and scrape marks, the toe meets the asphalt with no gap, and no two neighbours look alike. A bad version is a smooth white cone or a scaled boulder, sits on top of parked cars, floats over a sloping lot, stays white in April, disappears on the same day as the lawn snow, or blocks a lane or a shop door.

## Behaviour and numbers

### The three sizes

L is the length along the lot edge, W is the depth into the lot and H is the height, all at full size. All sizes are chosen. The 3 m height of size M is the LSRCA limit for plow trucks. Size L stands for piles stacked by a loader.

|Size|L|W|H|Full volume|Full footprint area|
|---|---|---|---|---|---|
|S|9.0 m|5.0 m|1.8 m|38 m³|43 m²|
|M|14.0 m|7.8 m|3.0 m|146 m³|104 m²|
|L|22.0 m|11.5 m|4.5 m|508 m³|240 m²|

Let v run from 0 at the rear edge to W at the front, and u run from −L/2 to L/2. The basic shape is `h = min(H, v·tan 55°, (W − v)·tan 34°, (L/2 − |u|)·tan 45°)`, and never below 0. The front is 34° so that it stays under the 40° limit that `player-controller` can walk. The ends at 45° and the rear at 55° are steeper than loose snow because pushed snow is packed. All three angles are chosen. The flat crests are 5.4 × 1.07 m, 8.0 × 1.25 m and 13.0 × 1.68 m.

Round the footprint corners and crest edges so that the volume is 0.92 of the sharp shape and the footprint is 0.95 of L × W. That gives the table: 0.92 × 41, 159 and 552 m³. The exported shape must match each table volume within 3%.

Add clods and hollows of up to ±0.05 m on the front and crest, where people walk, and ±0.10 m on the ends and rear, at full size. Features are 0.3 to 1.5 m wide. On the front face, no 1 m wide patch may be steeper than 38°.

### Size from volume

A pile keeps its volume V in m³. Its scale is `k = (V / full volume)^(1/3)`, from 0 for no snow to 1 at full volume. Length, width and height all scale by k, so the slopes never change. V is never above the full volume, so k is never above 1.

Keep `kPeak`, the largest k since 1 September. The rear edge stays on its line while the pile grows. When it melts, it shrinks toward the ground under its crest. For local depth v at full size, the drawn depth is `kPeak·c + k·(v − c)`, where c is the depth of the crest centre: 1.80 m, 2.73 m and 3.99 m for S, M and L. At k = kPeak this is k·v, so the rear edge is at 0 and the two rules meet without a jump.

When height falls below 0.25 m the pile ends. Set its volume to 0 and leave its residue patch. The limit is chosen because lower remains look like slush.

### Which snow goes into a pile

Each lot has a demand volume of 0.08 m³ for every m² of lot. This is chosen from the LSRCA range of 0.05 to 0.15. Each pile is fed by the share of the lot area `lot area × pile full volume / sum of the lot's full volumes`.

When the lot is cleared, the pile receives `removed water in mm × share in m²`, which is a mass in kg. It is packed at 500 kg/m³. Anything beyond the full volume is hauled away and counted, as the city guideline requires.

Until `snow-clearing` owns clearing, compute one removed depth for the whole map. Run two columns of the snow cover model in open sun, `dark0` for stalls and `street` for aisles, with the provisional calendar for aisles and stalls. That calendar clears 16 h after snow ends, needs 8 cm of new snow since the last clearing and leaves 8 mm of water. The lot value is 0.55 × stalls + 0.45 × aisles. The shares are chosen because an aisle serves two rows of stalls and lots also have end spaces.

For seed 17 the season has eleven clearings. Five of them move snow: 4.9 mm on 22 January, 3.6 mm on 29 January, 12.9 mm on 1 February, 2.9 mm on 7 February and 4.9 mm on 12 February 2027. The other six come after the snow on dark asphalt has melted below 8 mm and move nothing. The sum is 29.2 mm, which is 0.058 m³ for each m² of lot. That is close to the LSRCA average of 0.05.

### Hourly step

Each pile also keeps its mass M in kg, its fresh cover F in mm of water and its surface grit D in kg/m². Use the hourly T, sun, rain and snow that `snow-cover-accumulation` uses, with full sun and no shade. Shade is left out on purpose so that every pile of the same size and share behaves the same and one calculation serves them all. In this order, for each hour:

1. If the lot was cleared, add the received mass and volume. Let `s = min(0.8, added volume / (0.25 m × new footprint area))` be the part of the surface that is freshly covered. Set `D = D·(1 − s) + 0.03·s` and `F = F·(1 − s)`.
2. If it snowed, add the new water to F, add `water × footprint area` to M and the same mass / 500 to V. Limit V to the full volume.
3. Work out the look. Grit cover is `g = 1 − exp(−D / 0.15)`. Snow cover is `n = 1 − exp(−F / 3)`. Albedo is `n·0.75 + (1 − n)·(0.55·(1 − g) + 0.12·g)`, so it always lies between 0.12 and 0.75.
4. Work out melt in mm: `0.05·max(0, T) + 0.0088·(1 − albedo)·(beam + diffuse) + 0.0125·rain·max(0, T)`. Leave out the sun term at or below −0.5 °C. These factors are from `snow-cover-accumulation`.
5. Take the melt from F first. The melt left over uncovers grit: `D = D + 0.002 × leftover mm`.
6. Remove `melt × footprint area × 1.35` from M, never more than M. The footprint area is the full area × k². The 1.35 is the true area of the sloping faces compared with their plan area, between 1/cos 34° = 1.21 and 1/cos 55° = 1.74.
7. In an hour with melt, move the density toward 600 kg/m³ by the fraction 1 − exp(−0.002). Set V to M / density.

The grit values are chosen. Two grams of grit per kg of melted snow makes a pile clearly grey after about 75 mm of melt and black after about 300 mm. The largest value in the seed 17 season is 4.27 kg/m², which is a layer of 2 to 3 mm and far too thin to insulate. A cold hour with no sun gives zero melt. In the hottest hour, melt is limited by the mass left.

### Results to match

The season from 1 September 2026 was computed with the project's own weather, temperature and sun code. The reference piles below have a share that would exactly match the 0.08 demand: 477, 1,831 and 6,348 m². Local times are given.

|Size, seed 17|First|1 Feb 13:00|Highest|14 Mar 13:00|1 Apr 13:00|15 Apr 13:00|Ends|
|---|---|---|---|---|---|---|---|
|S|22 Jan|1.47 m|1.64 m, 15 Feb|1.24 m|0|0|31 Mar|
|M|22 Jan|2.44 m|2.72 m, 15 Feb|2.27 m|1.18 m|0|13 Apr|
|L|22 Jan|3.66 m|4.07 m, 15 Feb|3.59 m|2.48 m|1.37 m|27 Apr|

The open lawn last has 1 cm of snow on 8 March 2027 in that season, so M outlasts it by 36 days and L by 50 days.

|Seeds 17 to 26|First pile|Highest|Last day|
|---|---|---|---|
|S|4 Dec to 22 Jan|0.83 to 1.80 m|11 Mar to 8 Apr|
|M|4 Dec to 22 Jan|1.39 to 3.00 m|20 Mar to 23 Apr|
|L|4 Dec to 22 Jan|2.08 to 4.50 m|31 Mar to 6 May|

M and L both reach April in nine of the ten seasons. Seed 25 is the mild exception.
### Colour and surface

|Part|Linear albedo|sRGB|
|---|---|---|
|Fresh cover|0.75|#E1E4E6|
|Settled clean snow|0.55|#C4C6C5|
|Hollows in a dirty pile|0.35|#A09F9C|
|Grit crust|0.06|#45423D|

Use the grit value as a threshold against a noise mask, so dirt arrives as streaks, pits and bands instead of an even grey tint. At g = 1 the crust covers 80% of the surface and hollows 20%, which averages 0.12. Fresh cover lies on faces by their upward normal and leaves the 55° rear last covered and first exposed.

Roughness is 0.75 for fresh snow, 0.55 for settled snow, 0.85 for crust and 0.25 for icy patches. Icy patches cover up to 10% of the surface in an hour with melt and fade over 2 h after melt stops. All are chosen.

### Residue and litter

The residue patch covers the footprint at kPeak plus 0.4 m, with a ragged edge that fades over 0.6 m. It is sand and fine grit, sRGB #6B655B, at 70% cover in the centre. It is drawn wherever the pile has receded from. In an hour with melt, the patch and a ring 1.2 m wide around the pile are dark and wet.

Each pile holds litter: 4 pieces for S, 10 for M and 24 for L, all chosen. The pieces are plain paper cups, cup lids, torn bags and broken curb chips, with no brand names. Each has a fixed place and depth from the pile's seed, between 10% and 90% of full height. It shows when the shrinking surface passes it, then drops to the ground below. Litter and residue go at 06:00 on 1 May, when the owner sweeps the lot. If a pile is still there on 1 May, its patch goes at 06:00 on the day after it ends.

### Climbing, sliding and hitting

- The player walks up the front under the existing slope rules. The ends and rear are too steep to stand on, so `player-controller` slides the player down. No jump, press or prompt is added.
- The surface is a static body. It pushes the player and residents out and does not move. Its material is named `snowpile`, with friction 0.35 and restitution 0.05, both chosen for packed snow.
- A car hitting a pile stops in it. Its chassis is a box 0.16 m above the ground whose nose is about 1 m ahead of the front axle, so the box meets the slope before any wheel does. While a lower corner of the box is below `heightAt` plus 0.05 m, or a wheel's support is a pile, apply a drag of 12 m/s² with `forceAt` in `beforeStep`. It is chosen for a car ploughing into deep snow. Apply it only against motion toward higher snow, and never more than stops the car in that step. A drag in both directions would trap the car, because reverse gives only 4.6 m/s².
- On the 34° face gravity adds 5.5 m/s² and friction on the box about 4.0 m/s² (0.49 × 9.81 × cos 34°). With no throttle, a car from 8 m/s stops within 64 / (2 × 21.5) = 1.5 m along the slope and rises at most 0.8 m. From 15 m/s the limits are 5.2 m and 2.9 m, so it can reach the crest of an M pile but not fly over it. The first contact also takes away the speed into the slope, which leaves cos 34° = 0.83 of it and shortens both. These are sums, not a run of the solver. The car takes the ordinary impact damage. The pile keeps its shape and throws 20 snow clods that melt in 5 s.
- A person falling on a pile takes the existing fall rules with impact speed multiplied by 0.6, chosen because the crust gives slightly. The drop used for damage is multiplied by 0.36, since it goes with the square of the speed.

### Children

A child is a town resident with duty `school` aged 6 to 13. `population.json` has 289 of them. They are records only: they have no numeric city ID, nobody walks the streets as one, and every body model is an adult one. This item makes its own bodies, as `fleet-world.ts` does: `new Person(model, seed).resident(['town', id])`, posed with `pose(state, floor, true, action)`. Scale the group to `0.62 + 0.045 × (age − 6)` of adult size, 0.62 at 6 and 0.94 at 13, chosen until a child model exists. Pick children by hash among those not already in a session, and make at most 12 bodies.

Because their group is visible and bound to a resident, `perception` lists them as people without a change. They are not in `crowd.selected`, so the player cannot talk to them or start the crowd's fight reactions with them. They say nothing. Gossip and resident memory get nothing from a session.

A climbing session needs a pile at least 0.9 m tall, daylight, temperature above −15 °C, no freezing rain, and less than 5 mm of rain in the last 3 h. Sessions start between 15:30 and 17:00 on school days and between 10:00 and 16:00 at weekends.

At each half hour in those windows, a pile gets a session with probability 0.06 in apartment lots, 0.03 in plaza and other lots and 0.01 on campus. All are chosen, with apartments highest because children live there. One, two or three children come with chances of 40%, 40% and 20%. A session lasts 8 to 20 minutes, spread evenly. The draw uses the pile id, the date, the half hour and the world seed.

One round has fixed steps. The child walks from the front toe to the crest at 0.7 m/s, stands on top for 4 to 12 s, sits and slides down an end at up to 2.5 m/s, then walks back to the front at 1.3 m/s. Walking uses the `walk` action and sliding the existing `seated` action, tilted to the slope by the group's pitch. With several children, start each 3 s after the last and keep them 0.8 m apart. All are chosen.

A session ends when it is dark, when a vehicle comes within 6 m of the pile footprint at more than 1 m/s, when `perception.listen` tells a child of a `gunshot` or `explosion`, when `crowd.encounters.active` has a person within 30 m, or when the player pushes against a child. The children then leave by the side away from the danger, walk at least 25 m along a clear `navigation` route and are removed when they are off screen. Nothing gives them a next activity today. At most 4 sessions run within 300 m of the player and at most 12 children take part.

### Growing in view

Volume changes at the hour. If a pile grows while its bounds are on screen within 120 m, wait to draw the growth until it is out of view. After 10 real minutes, grow it over 8 s. When a visible plow does the pushing, the crew item sends each blade load separately, and every load is drawn over 1.5 s. Melt in one hour lowers a pile by less than 3 cm, so draw it at once.

## States and edge cases

- **None.** Before the first clearing that moves snow, the site is ordinary parking. Cars use the stalls.
- **Growing, standing, melting.** These are the same state with different hourly numbers. A pile can melt in January and grow again in February.
- **Residue.** The pile has ended and the patch remains until 1 May. If a late clearing arrives, the pile starts again from the rear edge with `kPeak` set to its new scale.
- **New season.** On 1 September all values return to zero.
- **Somebody is in the way.** The drawn shape and the body only grow when the new body overlaps no person, vehicle or loose object. Test the player, `crowd.selected`, `traffic.cars`, `drive.map` yourself, and loose objects with `service.overlap(shape, pose, filter)`. Check once a second and keep the old shape until it is clear. The mass is counted at once, so nothing is lost. A refusal from `replaceParts` also means wait, but no refusal does not mean clear, because the service does not hold the player, residents or untouched parked cars. Draw the new shape only after the body has changed.
- **Parked cars.** A stall is closed when it touches the footprint at `kPeak` plus 0.4 m, from the first push until the pile ends. Empty cars placed by the game in closed stalls are removed before the first frame on load. Later they are removed only when they are off screen or more than 206 m away, which is where `motors.update` stops drawing parked cars. Growth waits until then. A car in `drive.obstacles`, or whose key is in the city state's `keys` or `taken`, belongs to the player's story. It is never removed, and the pile stays small until it leaves.
- **Cars in motion.** Nobody may choose a closed stall. A resident already heading there picks another.
- **Time skip.** Sleeping or a date change replays the missing hours in order, then shows only the end result.
- **Going back in time.** The committed game clock never runs backwards. A previewed or pinned time changes no volume, so step only from the clock's committed instant. Only the test `replay` can choose an earlier date. It resets to 1 September of that season and replays.
- **Reload.** Save per pile V, M, F, D, kPeak and hauled volume, the instant, the world seed and a hash of the site file. On load continue from the instant. If the hash or seed differs or a value is not a finite number, `setup` reports once, discards the save, replays the season and saves again. A stored row that is not valid JSON never reaches this item. `save-state` reports it, protects it and drops every later write, so the item starts with nothing saved and replays the season on each load. The result is then the same as an uninterrupted game unless `take` or `receive` changed it.
- **Snow dug out or stolen.** `take` lowers V. It does not leave a hole.
- **Dependency not ready.** Until `snow-cover-accumulation` has finished its own replay, show no pile. When it is ready, replay once. If it is not installed, the item runs only forced sizes, as Interfaces explains.
- **A load fails.** If the shape file fails, draw nothing, register no body, keep all stalls open and report one error. The hourly state keeps running and a retry follows after 30 s. If the site file fails, the item stays off for the session.
- **Stopped while loading.** A result that arrives after teardown is disposed and changes nothing. A second start uses a new generation number, and results of the old one are ignored.
- **Teardown.** Remove bodies, meshes, listeners and the height hook, reopen the stalls and put the removed cars back in the same places.
- **Manual weather.** A sky chosen by hand changes the light and falling snow, never the volume. Only the weather plan feeds piles, as in `snow-cover-accumulation`.
- **Night.** Piles are lit by the lot lights and cast shadows from the sun and moon like other ground objects.
- **Fire and explosions.** Snow does not burn. No explosion system exists today. When `explosions-and-blasts` is built, it calls `take` with 5% of the mass for a blast within 4 m, and this item throws 60 clods for that cause.
- **Indoors.** Piles never exist under roofs. Seen through glass they use the ordinary render.

## Interfaces

Code goes in `src/things/parking-lot-snow-piles/`, the tool and the Blender script in `tools/things/parking-lot-snow-piles/`, and generated files in `public/assets/things/parking-lot-snow-piles/`. Install one `thing.ts` that requires `weather-system`, `temperature-and-comfort`, `sun-moon-ephemeris`, `game-clock`, `physics-and-ragdoll`, `perception`, `resident-model`, `material-library`, `surface-weather-layer`, `level-of-detail` and `save-state`. All of these are installed today.

`snow-cover-accumulation` is a spec only. The host throws when a `requires` id is missing, and then no feature and no map starts. Milestone 1 therefore leaves the id out and draws forced sizes only. Milestone 2 adds the id, and cannot start before that item is installed with its hourly forcing, column step and provisional calendar. `ctx.get` works only for ids in `requires`, so there is no optional lookup.

`accepts` checks only that the save is a plain object. `setup` validates the rest and never throws, because a throw stops every feature. A throw in `update` releases this item and everything that requires it, so catch errors in each part and report them once.

### Provided

|Hook|Result|
|---|---|
|`piles()`, `pile(id)`|Frozen records: id, lot, lot class, size, place, yaw, height, volume, mass, grit cover, albedo, kPeak, state and revision|
|`heightAt(x, z)`|Height of the pile surface above the ground in metres, 0 outside a pile. It uses the drawn shape|
|`crosses(a, b)`|The id of the first pile that blocks a straight line between two points, or null|
|`receive(lotOrPile, kg, at, crew)`|Adds snow. Returns kg accepted and kg to haul away|
|`take(id, kg, cause)`|Removes up to that mass and returns the amount removed|
|`closedStalls(lot)`|Stall centres that are closed now|
|`climb(id)`|Route points for front toe, crest and slide end, or null under 0.9 m|
|`subscribe(owner, fn)`|Events `started`, `grew`, `ended`, `swept`, `sessionStarted`, `sessionEnded`, with id, instant and revision. None is sent during a replay|

No wishlist item lists this one as a dependency. These hooks serve the items that touch it:

- `snow-clearing`, `snow-clearing-fleet`, `landscaping-and-snow-contractor-rigs` and `job-snow-clearing` call `receive` with the water returned by `clear`. Once an owner registers with `ownClearing`, the shared provisional value stops and only `receive` adds pushed snow. That item then decides when lots are cleared.
- `hobby-winter-play` may use `take` for snowballs and forts and `climb` for its own sessions. If it registers a climbing activity, this item stops starting sessions.
- `parking-manoeuvres` and `surface-parking-lots` read `closedStalls`.
- `spring-melt` and `slush-and-dirty-snow` read `piles` for melt water and dirty edges.
- `sledding` may use `climb`.

### Used from dependencies

- **snow-cover-accumulation.** It has a spec and no code yet. Its module must export the hourly forcing, the column step, the provisional calendar and `ownClearing` before milestone 2 starts. Use the forcing and the step for the two columns. Its `clear` returns the water removed only to the caller, and its notices do not carry it. The two columns above are therefore the way to get the provisional amount. Do not use `reference().meltMm`, because it is 0 once the lawn is bare.
- **surface-parking-lots.** It has no spec yet. This item needs lot outlines with a stable id, stall rectangles, aisles, entrances and accessible stalls. Until it exists, read `areas`, `parking` and `streets` from `campus.json`, as Coverage explains. When it ships, run the tool on its data.
- **physics-and-ragdoll.** Register one static body per pile within 60 m of the player or a moving vehicle, with `registerBody`, and change it with `replaceParts` when k has changed by 0.01 or more.
  - **Shape.** The service takes only spheres, capsules, boxes and convex hulls. The rounded shape without its clods is convex, and it stays convex when it is scaled and tilted. Use one hull of at most 64 vertices, on a plane fitted to the 6 × 5 ground samples, with its base 0.3 m below the ground. The tool writes the largest distance between that plane and the samples. Where it is above 0.05 m, cut the pile across its length into 2 to 4 hulls with their own planes. A uniform grid of triangles does not work: on the sharp shape, 10 × 5 cells cut the creases by up to 0.54, 0.84 and 1.31 m for S, M and L. The hull may differ from the drawn surface by 0.08 m on the front and crest and 0.15 m elsewhere.
  - **Group.** Use group `solid` and `accepts: ['actor', 'car', 'solid', 'thrown']`. Leave out `world`, because the service refuses a body more than 0.02 m deep in the terrain.
  - **Material.** Call `material('snowpile', …)` before the first body and remove it after the last one. The service refuses an unknown material and refuses to remove one in use. It mixes friction as the square root of the product, so 0.35 on `road` (0.7) acts as 0.49.
  - **Overlap.** The service refuses an overlap with bodies it holds. The standing player, residents and parked cars that have not been touched are not among them. This item tests those itself, as States describes.
- **player-controller.** Walking needs no change. `floorAt` accepts bodies whose owner is not `world`, and a face over 40° slides the player.

### Existing code that changes

Do not add piles to `phys.outdoor`. `src/things/physics-and-ragdoll/world.ts` turns those barriers into solid walls, and the player could then not climb. Add one optional field `phys.mound` with `at(x, z)` and `crosses(a, b)`. When it is missing, every caller below behaves exactly as today.

|File|Change|
|---|---|
|`src/physics.ts` `armLimit`|Keep the camera at least 0.23 m above `height + mound.at`, as it does for terrain|
|`src/driving.ts` `step`|The older car path treats a probe point where `mound.at` is above 0.16 m as blocked. The physics car path uses the body instead, so only one of them decides|
|`src/things/perception/scene.ts` `liveScene`|`hits` adds one layer `{id: 'snow/' + pile id, kind: 'wall'}` when `mound.crosses` returns an id. That kind stops all sight and takes 16 dB from sound|
|`src/things/navigation/index.ts` `Navigation.clear`|An outdoor walking point where `mound.at` is above 0.20 m is blocked, except for a child in a session. `rooms.ts` tests indoor sections only and needs no change|
|`src/things/player-controller/controller.ts`, where it calls `hardLanding`|Multiply the speed by 0.6 and the drop by 0.36 when the landing body's owner is this item|
|`src/stalls.ts`|No change. Find the cars in closed stalls by position in `drive.map`, which is the same `Grid` as `motors.map`|
|`src/driving.ts` `unstore`, `store`|No change. `unstore(car)` takes a parked car and its walls out, and `store(car)` puts them back. Call `motors.update(player.x, player.z)` afterwards, because the car meshes are redrawn only then|

`store` also adds the car to `drive.obstacles`, the set of cars that have been driven or moved. After putting back an untouched car, delete it from that set. Cars on parking decks have no `parking` record, and `unstore` cannot take them. Do not add piles before `populate` places the cars, because that would change which cars fit.

`crosses` finds piles whose bounds touch the line, then compares the line with `ground + heightAt` every 0.25 m inside them. Eyes and targets both above the pile see over it. `liveScene` also serves `environment-state`, `night-light-rendering` and `reputation-and-gossip`, so lamps and witnesses are hidden too. Its daylight test uses the same hits, so a person in the shadow of a pile counts as shaded and is seen from less far.

Perception decides what a resident sees, up to 40 m. The ambient drivers of `src/traffic.ts` do not use perception, so they do not react to a hidden road. `traffic-driver-ai` does not exist yet and should read perception when it is built. Ambient walkers follow fixed strolls and do not avoid piles. The 1.5 m path distance in Placement keeps their way clear.

### Test controls

Provide `walk.snowPilesQA`, only on a `?qa` page:

- `ready` resolves when sites, shapes and the first replay are done. The capture harness waits on `parking-lot-snow-piles/ready`.
- `replay({seed, through})` runs a season to an instant and holds it there. It is the only way back in time. `advance(through)` steps on from the present state.
- `set(id, {heightM, grit, freshMm, kPeak})` forces one pile, and `set('all', …)` forces every pile. `release()` returns to the season.
- `state(id)`, `list()` and `stats()` return the records, counts, bodies, draw calls, triangles and bytes.
- `session(id, count, seed)` starts climbing now. `sessions(false)` prevents all others.
- `cars(false)` leaves parked cars out within 30 m of a pile, so views are clear.
- `detail('full' | 'auto')`, `show(false)`, `growNow()`, `fault('shape' | 'sites' | 'save')`, `save()` and `load(data)`.

Register the same settings through `registerCapture('parking-lot-snow-piles', adapter)`. The harness cannot call `walk`, change the date or move the player once a take has begun. It calls `prepare(params, seed)` once, before the first tick, so the adapter must offer everything else:

- `prepare` takes `{commands: [...]}`, an ordered list. Each entry names one control above with its arguments, and may have a `tick`. Entries without one run at once, and the others run in the first `observe` at or after that tick. An unknown command throws.
- Four more commands, also offered on `snowPilesQA`: `resident` places a resident body at a point and facing, `vehicle` places a car, may seat the player in it and may give it a path and speed, `sight` runs perception probes, and `rays` runs lists of `mound.crosses` lines.
- `observe(tick)` returns plain finite values: the records of named piles, the player's feet and speed, session members, named cars, closed stalls, probe and ray results, counts and `stats()`.
- `target` names a pile, a child or a car, so a `follow` camera can use it.
- The harness steps no features while it waits for `ready`, so `ready` runs the rest of the replay itself.
- The host prepares fixtures in order of id, so this item is prepared before `weather-system`. `replay` therefore uses its own `seed`, never the one held by that service.

## Coverage

A build tool, `tools/things/parking-lot-snow-piles/place.mjs`, reads `campus.json` and writes `sites.json`. Each record has the id `lot/index`, the lot id, the class, the size, the centre, the yaw, the rear overhang, a corner flag, the feeding share and 6 × 5 ground heights over the full footprint from `plan.terrain.finished`. The lot id is the area's `lot` field. Three of the 370 parking areas have none, so give them `area-` plus their position in `areas`. Accessible stalls are the banks with `access`.

### Placement rules

All distances are chosen unless a source is named. Yaw is the direction the front faces, with front vector (sin yaw, cos yaw) in (east, south).

1. Take every area of type `parking` of 400 m² or more, holes taken off. Skip a lot when buildings cover more than half of it. Reject any place inside or within 0.3 m of `lotAYard` from `src/city-lot-plan.ts`, the fenced aggregate yard in Lot A. It takes about 1,160 m² of lot 1581001099 and 350 m² of lot 30689463. The rest of both lots holds parked cars.
2. Class the lot by nearby buildings. Add up footprint area / (1 + distance / 15 m) for buildings within 60 m. University, college, dormitory, school and sports kinds count as campus. Retail, commercial, hotel, supermarket, office and industrial kinds count as plaza. Apartments, residential and terrace kinds count as apartment. The largest total wins, and a lot with none is other.
3. The demand is 0.08 m × area. Place piles until the remaining demand is under 19 m³, or four piles are placed, or six for a lot above 10,000 m². At each turn try L, then M, then S. L and M are allowed when their volume is at most 1.5 times the remaining demand.
4. Try rear edges parallel to each lot edge of 3 m or more, every 1 m along it. Try the rear 0.3 m inside the lot edge first, then 1.5 m outside, then 3.0 m outside. Outside means pushed over the curb onto grass. An overhang may not enter another lot, water, woods, a garden or a sports pitch.
5. Reject a place that comes within these distances of the full footprint: 6 m from any point where a road, service lane, aisle, driveway or approach crosses the lot edge, which is a 3 m half lane plus the city's 3 m daylight corner; 3.2 m from the centre of an aisle or lane; half the width plus 1 m from the centre of a road; 1.5 m from a path or steps; 2.5 m from a building; 3 m from an entrance in `plan.nearEntrance`; 0.5 m from a tree; 1.5 m from a prop or light mast; 2.8 m from the centre of an accessible stall; 0.3 m from a fence, wall, hedge or hole; and 8 m from another pile. Leave out the last 8 m of an aisle that ends without joining another lane, because plows use dead ends.
6. Score each place that is left. Add 2 when a lot corner turning more than 45° is within 4 m of a rear corner, plus the overhang. Add distance to the nearest building / 30 m, up to 1. Add 0.5 when the centre is within 18 m of a road edge, and another 2.5 when it is also within 9 m of a lot exit. The last term puts some piles where they hide the road, as the want line asks. The highest score wins, and the first found wins a tie.

`bank.p` is the start of a row in `campus.json`, not its middle. Stall j is at `local(p, a, (j + 0.5)·w, side·d/2)`, as in `src/stalls.ts`.

### Result on today's data

A prototype of these rules, without the 3 m entrance test, was run on the file of 13 December 2026 and gave:

|Class|Lots|400 m² or more|With piles|S|M|L|
|---|---|---|---|---|---|---|
|Plaza|86|71|67|83|83|5|
|Campus|106|68|64|72|70|0|
|Apartment|142|76|73|85|23|0|
|Other|36|19|19|17|17|8|
|Total|370|234|223|257|193|13|

That is 463 piles, 318 of them at a corner. By rear edge, 258 are inside the lot, 117 overhang by 1.5 m and 88 by 3 m. They hold 83% of the demand (42,580 of 51,237 m³). They cover 934 of the 13,771 stall positions in the bank records, or 6.8%, which fits the LSRCA range of 3% to 8% of paved area. The eleven larger lots without piles are one roofed lot and ten with no clear space.

Of 335 places where a lane meets a road, the prototype found 13 different piles that hide some of the road between 10 and 60 m away from a driver 4 to 12 m back from the road edge. This used full-size footprints on flat ground.

Lots under 400 m² keep their snow in the banks of `plowed-banks-and-windrows`. When `surface-parking-lots` adds the remaining Waterloo and Kitchener lots, the same tool places their piles.

### Variety

Each size has 6 different shapes from different noise seeds, and each can be mirrored, which makes 12. Neighbours within 40 m never use the same one. Choose by the hash of the pile id. Grit streaks are placed in world space, so mirrored shapes still differ.

## Art direction

**Silhouette.** A long heap with a level, slightly broken crest. From the lot it reads as a ramp, from the side as a leaning wedge and from behind as a steep bank over the curb. Blade marks run up the front as shallow parallel grooves 2.4 m wide and 0.04 m deep.

**Materials.** Use the snow of `surface-weather-layer` and `material-library` for fresh cover, so that a white pile matches the ground snow. The pile adds one set of three textures: a mask with grit, clod and ice channels, a normal map, and a height and roughness map. Project them in world space at 3 m per repeat, and mix two scales, 3 m and 7.3 m, so that no repeat shows.

**Detail and wear.** Clods of 0.1 to 0.4 m sit in the crust and gather at the toe. Late piles have pits up to 0.15 m deep facing the sun. The bottom edge is irregular and wet when melting. There is no text on anything.

**Fitting the ground.** Each vertex height is the ground height at that point, interpolated from the 6 × 5 samples, plus the pile height. Continue the mesh 0.4 m below the ground at the toe. No gap may show from any side.

**Source.** `build.py` in the tools folder makes the 18 shapes in Blender from fixed seeds and exports one GLB, plus the height grids of 65 × 41 values that `heightAt`, the collision hulls and the mesh all use.

**Level of detail.** Full mesh 64 × 40 cells or 5,120 triangles, middle 32 × 20 or 1,280, far 16 × 10 or 320. Switch where the difference is under half a pixel at the current screen size, through `level-of-detail`, and move the lost shape into the normal map. Beyond the far level, piles stay in the instanced draw to the edge of view, including in the fast-travel flight. Never swap in a flat picture.

`registerPart` parts that share a `batch` and choose different levels all fall back to level 0. Give each pile its own batch, whose `apply` moves that pile's instance between this item's instanced meshes for the three levels.

**Budgets.** All limits here are chosen. None has been timed in the game. At most 57 piles lie within 300 m of any pile and 8 within 60 m on today's data. The most at each level is 8 full (40,960 triangles), 57 middle (72,960) and 398 far (127,360), together 241,280 if the whole map were in view. With one shadow pass over the nearest 57, add 113,920. The limit is 360,000 triangles in any view.

|Resource|Limit|
|---|---|
|Draw calls|16: 9 for three sizes at three levels, 3 for shadows, 1 for residue, 1 for litter and 2 spare. The six shapes of a size share one draw, with their height grids in an array texture|
|Textures|4.0 MB as KTX2 in BC7 or ASTC 4×4: three of 1024 × 1024 at 1.33 MB each with mipmaps|
|Height grids and ground samples|0.2 MB as 32-bit floats: 18 × 65 × 41 × 4 bytes is 0.19 MB, and 463 × 30 × 4 bytes is 0.06 MB, so store the grids as 16-bit values, 0.10 MB|
|Hourly step|1 ms for all piles|
|Season replay|A fixed number of hours per frame, not a time slice, because the harness holds `performance.now` still within a frame. Milestone 2 measures one hour on Ralph first, then sets the number for at most 4 ms a frame|
|Frame time|0.4 ms added at the 95th percentile on Ralph|

Piles with the same size and the same share per full volume have the same season, so compute each different pair once.

**Compare with.** Render beside the approved Snow capture of `surface-weather-layer` at the view Q used by `snow-cover-accumulation`. Fresh cover on a pile must match its colour within 5 of 255 in each channel under the same sky.

## Milestones

```json
[
  {"title":"Shapes and sites","goal":"Build the placement tool, sites.json, the Blender shapes and height grids, and draw every pile at a forced size, seated on the ground, with the test controls."},
  {"title":"Volume through the season","goal":"Once snow-cover-accumulation is installed, require it, feed piles from cleared lots, step them each hour, and handle growth, melting, hauling, time skips, saving, loading and failures."},
  {"title":"Snow turning grey and black","goal":"Add fresh cover, grit streaks, ice, wet edges, residue, litter and the 1 May sweep, all driven by the hourly state."},
  {"title":"Solid piles, climbing and closed stalls","goal":"Register bodies, let the player climb and slide, stop cars, keep the camera out, close covered stalls and wait for anything in the way."},
  {"title":"Blocked sight lines","goal":"Make piles hide people and vehicles from residents, and lamps and witnesses from the other liveScene callers, using the drawn shape. Ambient drivers do not read perception and stay as they are."},
  {"title":"Children on the piles","goal":"Make this item's own scaled bodies for school-age residents and run climbing sessions, with routes, timing, limits and safe endings."},
  {"title":"Whole map, detail levels and budget","goal":"Turn on every site across the map, add matched detail levels and meet the frame, triangle, call and memory limits."}
]
```

## Acceptance checks

**Common setup.** Use the capture harness in Chrome at 960 × 540, scale 1, seed 17, `sky: 'Clear'` and a 56° vertical field for fixed cameras. Wait for `game`, `fonts`, `terrain`, `pose` and `parking-lot-snow-piles/ready`. The fixture commands begin with `sessions(false)` and `cars(false)` unless the check says otherwise. A case has one start time in `when`, one pose and one list of fixtures, so make one case for each date, forced state or player pose. Several cameras may share a case. From milestone 2 the commands include `replay` with seed 17 to the case's `when`, and `weather-system` gets the fixture `{seed: 17}`, because the case's own `seed` sets only random numbers. Milestone 1 needs neither, since it draws forced sizes. Positions are metres east and south. Camera heights are above `phys.height(x, z)` at the camera. The harness takes absolute heights in `at`, so the case author adds the ground height first. Yaw 0 looks north, and positive pitch looks down. Times are local. The game has not been run for this spec, so the first run of each view must confirm that nothing stands between the camera and the pile.

**Test piles.**

|Name|Lot|Size|Centre|Yaw|Share|
|---|---|---|---|---|---|
|A, campus Lot L|133945967|M|(−154.41, −516.95)|0.468|1,783 m²|
|B, Westmount Place|155037331|L|(559.13, 930.31)|0.540|6,190 m²|
|C, apartments|219946704|M|(78.28, 940.26)|2.073|not needed|

**Views.** Player views use the normal follow camera with pitch 0.10.

|View|Position|Height|Yaw|Pitch|
|---|---|---|---|---|
|A player|(−149.9, −508.0)|feet on ground|0.468|0.10|
|A wide|(−146.3, −500.9)|8 m|0.468|0.36|
|B player|(565.3, 940.6)|feet on ground|0.540|0.10|
|B wide|(574.55, 956.04)|11 m|0.540|0.29|
|C player|(87.0, 935.4)|feet on ground|2.073|0.10|
|C wide|(97.56, 929.67)|9 m|2.073|0.34|
|Driver|(−140.7, −519.7)|1.15 m|1.510|0|

1. Milestone 1, data. Run the placement tool twice on `campus.json` of 13 December 2026. The two files are byte-identical. The counts are within 5% of 463 piles, 257 S, 193 M and 223 lots, and L is 13 ± 1. A, B and C exist within 1 m of the table. A separate script confirms that no footprint breaks a distance in rule 5. If the entrance test removes one of the three, choose the nearest pile of the same size and record it.
2. Milestone 1, player view. Set all piles to full height with grit 0 and 30 mm of fresh cover, at 13:00 on 15 February 2027. Capture A, B and C player. Each pile has a sloped front, a level crest and different neighbours. The crest is 3.0, 4.5 and 3.0 m above the ground, within 0.15 m by `heightAt`.
3. Milestone 1, wide view. With the same state capture A, B and C wide. Each pile stands along its lot edge, no lane or building is covered, and no ground shows under a toe.
4. Milestone 1, edge case. In `sites.json` find the site with the largest difference between its ground samples. Set it to full height and capture four fixed cameras, 12 m from the centre and 1.6 m up, one on each side. No gap is visible at the toe. In two more cases set it to 0.26 m and 0.24 m. The first draws a pile and the second draws none.
5. Milestone 2, season numbers. On an ordinary `?qa` page call `replay` with seed 17 for each time and read `state`. Heights are within 0.05 m and dates within one day. The removed water on 1 February is 12.9 mm ± 0.3.

   |Pile|29 Jan 13:00|1 Feb 13:00|15 Feb 13:00|14 Mar 13:00|1 Apr 13:00|15 Apr 13:00|Ends|
   |---|---|---|---|---|---|---|---|
   |A|1.77 m|2.42 m|2.70 m|2.24 m|1.16 m|0|13 Apr|
   |B|2.66 m|3.63 m|4.04 m|3.55 m|2.45 m|1.34 m|26 Apr|

   As a cross-check, A receives 1,783 m² × 29.2 mm / 500 = 104 m³ over the season. Its highest volume is 107 m³, because snow also falls on it.
6. Milestone 2, player view. Capture B player at 13:00 on 29 January, 15 February, 14 March, 1 April and 15 April 2027, in five cases. The pile grows between the first two and shrinks in each later one. On 14 March the lawns in view have no continuous snow and the pile still stands 3.55 m tall.
7. Milestone 2, wide view. Add B wide as a second camera in the five cases of check 6. The rear edge stays on the same line in the first two. In the later ones the pile draws in toward its crest.
8. Milestone 2, hauling. Lot C, 232461252, has a demand 2.10 times its capacity of 876 m³. Replay to 13:00 on 15 February. Every M pile there is 3.00 m ± 0.05 tall, and none is above 3.05 m. The hauled volume of each is above 0.
9. Milestone 2, edge case. On a `?qa` page, `replay` to 13:00 on 1 February and keep the result of `save()`. Open a new page, `load` it and `advance` to 14 March. The heights equal those of an uninterrupted replay within 0.001 m. Then `load` one save with a wrong site hash and one whose V is null. Each gives one report and the same values after a replay. For a damaged row, close the game, cut the text of `localStorage` key `waterloo.thing.1.parking-lot-snow-piles` in half and open the page. `save-state` warns once with `corrupt`, the damaged text stays unchanged, and this item replays the season on that load and the next. With `fault('shape')` no pile, body or closed stall exists, the frame loop keeps running, and piles appear after the fault is cleared and 30 s pass.
10. Milestone 3, player view. In three cases capture A player at 13:00 on 1 February, 14 March and 1 April. Grit cover is 0.18, 0.95 and 1.00, within 0.03. Albedo is 0.66, 0.14 and 0.12, within 0.03. The pile is white with a few marks, then dark with light hollows, then black with litter showing.
11. Milestone 3, wide view. Capture B wide at 13:00 on 1 April. The pile is nearly black, lies inside a wider patch of pale grit, and has a wet edge if the last hour had melt. No tile repeat is visible.
12. Milestone 3, edge case. In three cases set A to 1.5 m with grit 1 and fresh cover 0, 3 and 15 mm. The snow cover values are 0, 0.63 and 0.99 (1 − e^−1 and 1 − e^−5). At 15 mm the pile is white. A fourth case at 13:00 on 20 April, after A has ended, shows the patch and 10 pieces of litter on the ground. A fifth at 06:00 on 1 May shows neither.
13. Milestone 4, climbing. At 13:00 on 15 February start at A player, hold W and film from A wide. The crest centre is 10.0 m ahead. In a first take read the tick at which the feet are 2.5 m above the starting ground, at most 20 s. In a second take release W at that tick and wait 5 s. The player walks up without jumping, moves less than 0.05 m while standing, and has the feet within 0.08 m of the drawn snow.
14. Milestone 4, sliding and camera. Start as in check 13, but keep holding W over the crest and off the rear, then release it on the rear face. The player reaches the toe within 4 s of leaving the crest, and walks at once when W is pressed again. The harness has no teleport, and it refuses a pose that slides. In a second case stand 1 m in front of A with the back to it and use `look` inputs to turn the camera through a full circle in 8 s. The camera never enters the snow.
15. Milestone 4, wide view with a car. Set B to full height. Use the `vehicle` command to seat the player in the ordinary sedan 15 m from the front, facing the middle of the pile along its yaw, moving at 8 m/s with no throttle. Film from B wide. The car stops in the snow and rises no more than 1.2 m. It does not pass through or come out behind. B keeps its volume within 0.1 m³. Then hold S. The car backs off the pile, because the drag acts only toward higher snow.
16. Milestone 4, edge case. On an ordinary `?qa` page set all piles to 0 and call `cars(true)`. Use `vehicle` to place one player-owned car and one game car on two stalls that A's full footprint covers. If A covers fewer than two stalls, use the nearest M pile that does. Stand more than 206 m away, where parked cars are not drawn, and `advance` to 13:00 on 1 February. The game car is gone and its stall is in `closedStalls`. The player's car, whose key is in `keys`, is still there, and the drawn pile does not touch it while its volume is 77 m³ ± 4. Go back, drive the car away, look away from the pile and wait 2 s. The pile is now 2.42 m ± 0.05 tall.
17. Milestone 5, sight lines. At 13:00 on 1 February 2027 use the `rays` command, which calls `mound.crosses` only. Perception cannot serve here, because its sight ends at 40 m. Test lines from the Driver position at 1.15 m to points 1.2 m above the centre line of Ring Road, every 2 m from 10 to 60 m west of (−148.0, −534.2), 26 points in all. The points at 20, 30 and 40 m are (−166.2, −526.0), (−175.3, −521.8) and (−184.4, −517.6). Pile A blocks 19 of 26, from 24 to 60 m. Repeat for 1 April, when the pile is 1.16 m tall, and it blocks 0. These come from flat-ground arithmetic, so allow ± 4 on the first and ± 2 on the second, and first replace both heights by heights above the ground at each end.
18. Milestone 5, player and wide views. With the 1 February state of check 17 capture the Driver view and A wide, both as fixed cameras, and repeat with `show(false)` as a second case. In the Driver view the pile fills the right-hand or left-hand side of the exit where the ray test reports a block, and the road behind it cannot be seen. With `show(false)` the same road is visible unless a building or tree covers it.
19. Milestone 5, edge case. Use `resident` to stand one resident body on Ring Road at (−175.3, −521.8) and an observer at the Driver position facing them, 34.7 m apart. With A at 2.42 m the pile stands 0.72 to 1.28 m above every line from a 1.58 m eye to points 0.1 to 1.75 m up, on flat ground. The `sight` command runs the perception probe and the ray `hits`. The resident is hidden and `hits` holds a `snow/` layer. In a second case the observer's feet are on the crest of A, about 21 m away, and `hits` holds no `snow/` layer. Judge that case by the layer and not by `seen`, because light and trees also decide sight. With `phys.mound` removed, `hits` returns exactly what it returned before this item.
20. Milestone 6, player view. Set C to 2.5 m at 15:45 on Tuesday 16 February 2027 and give the command `session(C, 2, 1)` at tick 0. Film C player for 3,600 ticks, which is 60 s. Two children climb the front, stand on the crest for 4 to 12 s and slide down an end. Their feet stay within 0.08 m of the snow. The second starts 3 s after the first.
21. Milestone 6, wide view and rate. Film the same from C wide. Then run the pure session draw in Node, without the game, for all 108 apartment piles over 1,000 school-day half hours. The rate is 6.0% ± 0.5.
22. Milestone 6, edge case. In the case of check 20, use `vehicle` with a path and a timed command to send a car toward C at 5 m/s. When it is 6 m away the session ends, and all children leave the pile and its closed stalls without passing through the car. In two more cases, one with C at 0.8 m and one at 21:00, `session` returns null.
23. Milestone 7, whole map. On an ordinary `?qa` page `replay` to 13:00 on 15 February and call `list()`. It has as many piles as `sites.json`, all above 1.2 m (the lowest computed is 1.51 m). Then fast travel from A to B on the map and record the screen by hand, because the harness cannot start that flight. No pile appears, disappears or changes shape in a visible step.
24. Milestone 7, reduced detail. At A wide, B wide, and 150 m above A looking straight down, capture `detail('auto')` and `detail('full')`. No pixel differs by more than 8 of 255 in any channel in more than 0.1% of the frame, and none by more than 24.
25. Milestone 7, player view and performance. In an ordinary `?qa` page, not the harness, because the harness freezes `performance.now`. Stand at (140.2, −709.7), near the site with 57 piles within 300 m, or at the nearest free outdoor point. Turn a full circle in 12 s with all piles full, three times with `show(true)` and three with `show(false)`. The 95th percentile of frame time rises by at most 0.4 ms. `stats()` shows at most 16 calls, 360,000 triangles and 4.4 MB for this item, and at most 1 ms for an hourly step.
26. Milestone 7, edge case. On an ordinary `?qa` page `replay` to 1 February, `advance` to 1 June 2027 and `replay` to 1 February again. In June there are no piles, patches or closed stalls. Back in February the values equal check 5. No frame replays more hours than the fixed number set in milestone 2, and the number of bodies, meshes and listeners after teardown is the same as before setup.

## Out of scope

- Snow on lots, lawns, roads and roofs, and its clearing times: `snow-cover-accumulation` and `snow-clearing`.
- Banks along curbs, windrows, cul-de-sac piles and lots under 400 m²: `plowed-banks-and-windrows`.
- Plows, loaders, drivers and visible pushing: `snow-clearing-fleet`, `landscaping-and-snow-contractor-rigs` and `job-snow-clearing`.
- Lot layout, stalls, islands and access: `surface-parking-lots` and `uw-parking-lots`. Light masts belong to `parking-lot-lights`, and carts and corrals to `parking-lot-fixtures`.
- Snowballs, forts, tunnels and digging: `hobby-winter-play` and `snowballs`. Sleds: `sledding`.
- Slush, puddles and running melt water: `slush-and-dirty-snow` and `spring-melt`.
- Slipping and winter tyre grip on the ground: `ice-and-snow-footing` and `winter-driving-traction`.
- How drivers react when their view is blocked: `traffic-driver-ai`. How cars park: `parking-manoeuvres`.
- Drifts made by wind: `blowing-snow-and-drifts`.
