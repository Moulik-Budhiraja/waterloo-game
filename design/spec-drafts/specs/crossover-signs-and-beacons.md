# Pedestrian crossover signs and flashing beacons

## Summary

Every known pedestrian crossover gets its real signs: a walking person on a white plate above STOP FOR PEDESTRIANS, on both sides of the road. Where the real crossing has a push button, pressing it starts two amber lights that flash quickly above the signs on both sides. Drivers then decide whether to stop for a person waiting at the curb, and must stop for anyone already on the road if they physically can. The player can press the button or step straight out and see which drivers stop. The kit also covers overhead signs on arms, the illuminated overhead sign and round beacons, for sites that have them. A checked site list decides what stands where, so no crossing gets a beacon without evidence.

## References

I read these sources on 24 December 2026. No video was played.

| Source and date | What it shows | What to take |
|---|---|---|
| [Ontario Traffic Manual Book 15](https://ontario-traffic-council.s3.amazonaws.com/uploads/2023/01/OTM-Book-15-Pedestrian-Crossing-Facilities.pdf.pdf), June 2016 | Printed pages 46, 63 to 69, 79 and 90. Parts of each type, beacon rules and layouts, with roundabout legs in figures 28 and 29. | Types A to D, sign order on the post, 6.0 m yield row, button activation, flash duration rule. |
| [Ontario Traffic Manual Book 5](https://ontario-traffic-council.s3.amazonaws.com/uploads/2023/01/OTM-Book-5-Regulatory-Signs-Dec-2021-Final.pdf), December 2021 | Printed pages 41 and 42. Drawings and sizes of Ra-4, Ra-4t, Ra-5L, Ra-5R and Ra-10. | Sizes, colours and sheeting. The Ra-4t line prints "450 mm x 600 mm", but its drawing is wider than tall. |
| [City of Kingston crossing guidelines](https://www.cityofkingston.ca/media/k4nihpjq/transportation_guidelines_pedestriancrossing.pdf), undated copy | Pages 36 to 40. Mounting heights and offsets. | Button at 1.1 m ± 0.15 m, overhead sign at least 4.5 m up and centred on the lane. |
| [City of Toronto TTS 812.100](https://www.toronto.ca/wp-content/uploads/2025/09/8fe3-ts-specs-tcspecs-TTS-812.100-Sep2025.pdf), September 2025 | Rapid beacon specification. | Yellow housing, clear lens, side indicator, automatic night dimming. |
| [City of Ottawa beacon specification](https://documents.ottawa.ca/sites/default/files/Confederation%20Line%20Extension%20Project%20-%20Schedule%2015-2%20Part%202%20-%20Civil%20and%20Guideway%20-%20Appendix%20K%20%28Redacted%29-AODA.pdf), Appendix K, undated | Beacon at 3.0 to 4.0 m, two indicators of at least 5 cm², solar supply for 200 presses a day. | Height, indicators and solar unit. |
| [SA-SO beacon data sheet](https://static.spacecrafted.com/eefca5c1a7164d4f92d536cf67f518be/r/b7e68199a17c46dd99fed36440ada3c1/1/RRFB_Spec_TDS.pdf), 12 November 2020 | Dimensions, 600 candela by day, button force and the 800 ms flash pattern. | Housing 610 × 102 × 51 mm, lamp 178 × 76 mm, panel 605 × 343 × 25 mm, exact pattern. |
| [Carmanah beacon guide](https://www.westernsystems-inc.com/wp-content/uploads/2020/09/200831-Carmanah-RRFB-applications-guide.pdf), August 2020 | Drivers yielding before and after: 18 to 28% and 73 to 96%. All units flash in step. | Range check for yielding chances. |
| [FHWA-HRT-15-043](https://www.govinfo.gov/content/pkg/GOVPUB-TD2-PURL-gpo59256/pdf/GOVPUB-TD2-PURL-gpo59256.pdf), 2015 | Drivers were 3.7 times more likely to yield with the beacon on. Yielding reached 72 to 96%. | The 0.84 and 0.23 chances below. |
| [Region of Waterloo crossover brochure](https://www.regionofwaterloo.ca/media/sj5ehwr1/pedestriancrossover_brochure.pdf), 2016 | Drivers yield the whole roadway from 1 January 2016 and do not pass a stopped car. | The stop and release rule. |
| [City of Waterloo crossover page](https://www.waterloo.ca/roads-and-cycling/road-safety/use-pedestrian-crossovers-safely/), 2026 | Type C at University and Park, and at Regina and the Spur Line. Type D at most roundabouts. Drivers may go once people are clear, even during the flash. | Real sites, and going during the flash. |
| [Region roundabout safety pilot](https://www.engagewr.ca/roundabout-safety), updated March 2026 | Button-operated lights at Erb, Ira Needles and Erbsville, and at Franklin and Bishop in Cambridge. | Two roundabouts with beacons. |
| [UW Daily Bulletin](https://uwaterloo.ca/daily-bulletin/2016-01-18), 18 January 2016 | New "stop for pedestrians" signs at six crossovers on the east side of Ring Road. Most of the Highway Traffic Act does not apply there. UW Police enforce campus rules. | Campus sites, wording and authority. |
| [City of Waterloo 2026 spring aerial](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44), 0.10 m pixels | Ladder bars with yield triangles, or stop bars, at each Ring Road and Hagey site under Coverage. | Which crossings are crossovers. |
| [OpenStreetMap](https://www.openstreetmap.org/copyright), data of 24 December 2026, 06:47 to 06:52 UTC | 14 elements in the two cities tagged `flashing_lights=button`. | Beacon sites. Credit contributors under ODbL. |
| [Kitchener open data](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Markings/FeatureServer/0), December 2026 | 4,720 crosswalks and 383 active yield lines. | Leads for the site list. |

I saw Kitchener council minutes and notices only as search results. They describe East Avenue at Borden Avenue as Type B, and new crossovers on Queen Street at the Iron Horse Trail, which stay held.

The [game direction](../direction.md), [regulatory signs](regulatory-signs.md), [warning signs](warning-signs.md), [crosswalks](crosswalks.md) and [interaction arbitration](interaction-arbitration.md) set the shared rules. Of these items, only `interaction-arbitration` is built.

## Player experience

I walk along Ring Road and see a white plate with a black walking person at each side of a striped crossing. A smaller plate below says STOP FOR PEDESTRIANS. The back of the post has the mirrored person for the other lane.

I stop at the curb. The first driver keeps going. The second slows early, stops well back and waits. The car stays until I am on the far curb, then pulls away.

On Albert Street there is a yellow button on the post at chest height. I press E. My hand meets the button, it clicks, and a moment later the amber lights above both signs begin a fast left, right, both pattern. Drivers are now much more likely to stop, but one that is too close goes through.

I can also just step out. Drivers who can stop do stop, hard if necessary. One with no room brakes and may hit me. Nothing freezes the car or holds me at the curb.

At night the pattern is dimmer but still easy to see, with faint amber light on the wet road.

A bad version has cars that stop the instant I press E, wait for a timer after I have left, or slide through someone. Its lights alternate slowly like a rail crossing, or its sign person walks the wrong way.

## Behaviour and numbers

### What stands at each type

Ontario names four types. Level 2 covers B, C and D.

| Type | Side signs | Overhead | Lights | Button |
|---|---|---|---|---|
| D | Ra-5R and Ra-5L back to back, Ra-4t below each | None | None | None |
| C | As D | None | One rapid beacon above each side set | One per side post |
| B | As C | One Ra-5R per direction on an arm | As C | As C |
| A, Level 1 | Ra-4 with Ra-4t | One internally lit two-sided Wc-20 X | Round amber pairs beside the X | One per side post |

"Yield to pedestrians" in the wishlist is the row of white triangles before the crossing. [Crosswalks](crosswalks.md) and `lane-and-road-markings` will paint it. The game paints only the ladder or zebra today, so until then the row is a line that drivers use and nobody sees. Ontario's plate says STOP FOR PEDESTRIANS, so never print a YIELD TO PEDESTRIANS plate. I found no Type A site in either city. Build its parts because the wishlist asks for them, and place them only with evidence.

### Post and plates

All heights are to the finished ground beside the post. Values without a named source are chosen, and stay in Ottawa's 3.0 to 4.0 m beacon range.

| Part | Size | Position |
|---|---|---|
| Ra-4t tab, both faces | 600 mm wide, 450 mm high (Book 5 drawing) | 2.000 to 2.450 m |
| Ra-5R or Ra-5L | 600 mm wide, 750 mm high (Book 5) | 2.475 to 3.225 m |
| Beacon housing | 610 × 102 × 51 mm | 3.275 to 3.377 m |
| Post top | Local round post with a 0.054 m barrier radius, as on today's STOP posts | 3.450 m |
| Solar panel | 605 × 343 × 25 mm, tilted 45° to the south (chosen) | Centre 3.750 m |
| Battery and radio cabinet, grey | 300 × 250 × 150 mm (chosen) | Centre 2.900 m, on the side away from the road, behind the plates |
| Push button | 50 mm face in a yellow 100 × 150 mm housing | Centre 1.100 m |

- Request `Ra-4t` with the listed size `[450,600]`. I compiled it in Node and the face is 600 mm wide and 450 mm high, so never swap the numbers. Ra-4, Ra-5R, Ra-5L and Ra-10 compile from `[600,750]`, Wc-20 from `[400,1800]` and Wc-27R from `[750,750]`. None of them is among the 82 published faces, so milestone 1 must export them.
- The button faces the sidewalk, straight away from the road. At the east Albert post its normal is (0.84, −0.54).
- Ra-5R faces traffic arriving on that side of the road. Ra-5L is on the back of the same post and faces the opposite traffic. A driver therefore sees a person on both sides, each walking toward the road.
- On a one-way half of a divided road, fit only the faces that traffic can see. The back is bare metal.
- Set the post centre 0.73 m behind the curb line. This is chosen, and Kingston permits 0.30 to 4 m. Mapped curbs stop at many crossings, so join the two nearest curb ends on that side, or use half the road's mapped width if there are none. If that point blocks the sidewalk's clear path, move the post outward to its far edge, up to 4 m.
- Set the post 0.30 m before the crosswalk edge that traffic reaches first, measured along the road. The value is chosen from Book 15's layouts.
- If that spot is inside a side street, use the same offset past the far edge of the crosswalk. If a pole, hydrant or drain is within 0.90 m, move the post away from the crossing in 0.10 m steps, up to 3.0 m from the crosswalk edge. If nothing fits, hold the site and report it. These limits are chosen. A pole further away can still hide a plate, so `state` records which approach distances it blocks.
- Fit Ra-10, NO PASSING HERE TO CROSSING, 30 m before a Type A, B or C crossing. Omit it on a single-lane roundabout leg, as Book 15 does. Add it at Type D only from site evidence. `regulatory-signs` will own its plate and post.
- Ask `warning-signs` for Wc-27R or Wc-27L 50 m before a Type B or C crossing. That item owns the plate.

### Overhead sign and light

- A Type B arm carries one 600 × 750 mm Ra-5R centred over its lane. Its bottom edge is 5.00 m above the crown. Kingston needs 4.5 m, and the extra 0.5 m is chosen.
- The pole is 6.00 m tall and 180 mm wide at the base. The arm reaches the lane centre. With a 3.50 m lane that is 0.73 + 1.75 = 2.48 m. The sizes are chosen.
- Ordinary overhead plates have no light inside. Book 15 requires the crossing to be lit, so `street-lights` supplies a lamp. Until it does, use one 4000 K spot 8.0 m above the crosswalk centre with 1,600 cd straight down. Its cone is full to 35° from the axis and ends at 50°, with a 24 m range. That gives 1,600 ÷ 8.0² = 25 lux, or 24.7 after the light service's range falloff. These are chosen.
- A Type A sign is an 1,800 × 400 mm Wc-20 cabinet with a face on each side and a bottom edge at 5.00 m. The compiled face is a black X on yellow and has no light of its own, so the cabinet needs a lit variant or its own glowing material. The yellow area has a luminance of 150 cd/m² times `twilight` (chosen), so 0 by day.
- Type A round beacons are 200 mm across. One pair sits on each side of the cabinet. The lamps of a pair alternate every 500 ms, or 60 flashes a minute, within Book 15's 50 to 60.
- Fit a rapid beacon on the arm or an internally lit Level 2 plate only where a site record shows one.

### Flash pattern

One cycle lasts 800 ms, or 75 a minute. L is the left lamp and R the right, as seen by the driver on that face.

| Time in cycle (ms) | Lit |
|---|---|
| 0 to 50 | L |
| 100 to 150 | R |
| 200 to 250 | L |
| 300 to 350 | R |
| 400 to 450 | L and R |
| 500 to 550 | L and R |
| All other times | Neither |

Each lamp is lit for 4 × 50 = 200 ms, or 25% of the cycle. Start times are included and end times are not. The two end indicators, 25 × 25 mm each, use the L and R timing of the lamp beside them. One faces the crossing and one faces the sidewalk.

- Compute the lamp state from active game time since the flash started. All units at a crossing read the same start time, so they stay in step.
- Pulses are only 50 ms long. For each drawn frame use the fraction of that frame's time during which the lamp was lit. The host clamps a live frame to 84 ms.
- Emitted intensity on the lamp axis is 600 cd by day (data sheet) and 180 cd at night. The night value is a chosen 30%, because both cities require dimming but give no figure. Blend between them with the night light service's `twilight` (0 day, 1 night). Halve the intensity at 20° off axis and end it at 45° (chosen).
- Lamp colour is amber `#FFA000` (chosen).
- When reduced motion is on, replace the pulses with both lamps rising and falling in a triangle wave from 0.4 to 1.0 once a second. Driver rules and duration do not change. `reduced()` belongs to `settings-menu`, which is not built. Until then read `matchMedia('(prefers-reduced-motion: reduce)')`. `photosensitivity-safeguards` may replace this rule later.

### How long it flashes

Book 15 sets the least time as the crossing distance divided by walking speed, plus 5 s, with a speed of 0.8 to 1.0 m/s. Use 0.8 m/s. Round up to a whole cycle so the pattern never stops part way:

`duration = ceil((L / 0.8 + 5) / 0.8) × 0.8` seconds, where `L` is the curb-to-curb length in metres.

| Crossing | L (m) | L/0.8 + 5 (s) | Cycles | Duration (s) |
|---|---|---|---|---|
| Smallest allowed | 3.00 | 8.75 | 11 | 8.8 |
| Albert at Spring | 8.747 | 15.93 | 20 | 16.0 |
| Largest allowed | 30.00 | 42.50 | 54 | 43.2 |

Hold a site whose length is outside 3 to 30 m. For a road with a refuge island, use one stage's length and one button at each stage. Subtract 0.000001 from the cycle count before rounding up, so a length that divides exactly does not gain a cycle.

### Pressing the button

Register a provider with [interaction arbitration](../../src/things/interaction-arbitration/index.ts), and first register this item's owner ID for `interact` with `player-activity-state`, or every offer is refused. Each working button offers the verb `press-crossover` in the `interact` slot, priority 160, label "Press crossing button". The service has no default reach. Use 1.20 m and a 0.30 m height allowance, the values of the door plates that already have a "Press" action in [exterior doors](../../src/things/exterior-door-family/contact.ts). Pass the button's own post barrier as the offer's `terminal`, or the post blocks its own button. Walls, closed doors and glass still block it.

| Time after E goes down | Event |
|---|---|
| 0 s | The press begins if the button is the current winner. The hand starts to move. Walking input stays live. |
| 0.30 s | Contact. The button moves in 3 mm and clicks. `pressed` is sent. This is the point of no return. |
| 0.45 s | All units at that stage start or extend their flash. `flashing` or `extended` is sent. |
| 0.48 s | The hand is free. |

The 0.30 and 0.48 s times are the ones the door plates use. Reuse their hand solver, `choose`, `reachLayer`, `follow` and `retract` from `door-handling`, with a fixed socket in place of a door leaf. `begin` must return `'pending'`. Returning `true` would commit at 0 s. Then send `report('contact')` and `report('commit')` at 0.30 s and `report('finish')` at 0.48 s. `reach-and-press` may replace the hand motion later. The 0.15 s radio delay is chosen well inside Book 15's 1 s limit.

- Holding E, releasing early and repeated key events change nothing.
- A second press is accepted after 0.48 s. No press is buffered before then.
- If the player leaves reach, is hit, opens a menu or loses focus before 0.30 s, the press is cancelled and nothing flashes. The service handles a menu or lost focus, but this provider must check reach itself on every update. After 0.30 s nothing cancels the flash, even if the service still calls `cancel`.
- Another press while the lights flash sets the end to the new start plus one full duration. The pattern does not restart. If duration is 16.0 s, starts at 1.45 s and 10.45 s end at 10.45 + 16.0 = 26.45 s.
- Residents call the same `press` function when they reach the button. They have no pressing animation, so the button moves without a hand until `reach-and-press` exists. Until `street-crossing-behaviour` exists, 80% of them press a working dark button (chosen). They skip a button whose lights already have at least one crossing time left.

### What drivers do

**A person on the road.** A person is in the crossover when any part of their body circle is past the curb line inside the crosswalk plus 0.50 m each side. Every driver who can see them and can stop must stop. The button and lights make no difference.

**A person waiting.** A person is waiting when they stand within 1.50 m of the curb line and inside the crosswalk plus 0.50 m each side, move slower than 0.50 m/s, and face within 75° of the crossing direction, all for 0.50 s. A person who pressed this button also counts while within 3.0 m of it, until the lights stop. These limits are chosen.

A driver can choose to stop for a waiting person when the lane centre distance `D` from the car to its stopping point is long enough for a normal stop:

`D ≥ 1.25 v + v² / 5.74`

Here `v` is speed in m/s and 1.25 s is the reaction time in [traffic-driver-ai](traffic-driver-ai.md). Today's drivers react at once, so for now it only adds distance. The value 5.74 comes from the stop speed `sqrt(5.74 × limit)` in [`src/traffic.ts`](../../src/traffic.ts), a steady 2.87 m/s². For a person already on the road use the car's stronger 5.12 m/s² limit: `D ≥ 1.25 v + v² / 10.24`.

| Speed (m/s) | Normal stop (m) | Hard stop (m) |
|---|---|---|
| 3.0 | 5.32 | 4.63 |
| 8.0, Ring Road | 21.15 | 16.25 |
| 10.14, Albert lane 30 | 30.59 | 22.72 |
| 13.9, 50 km/h | 51.04 | 36.24 |

If a normal stop is possible, compare one number from 0 up to 1, drawn once for that driver and that waiting person, with the chance below. Stop when the number is lower.

| Situation | Chance | Source |
|---|---|---|
| Lights flashing | 0.84 | Middle of the 72 to 96% range |
| Signs only, or lights dark, lane speed above 9 m/s | 0.23 | 0.84 ÷ 3.7, inside the 18 to 28% range |
| Signs only, or lights dark, lane speed 9 m/s or less | 0.60 | Chosen for slow campus roads where people cross constantly |

- When the lights start after a driver has declined, compare the same number with 0.84 once if a normal stop is still possible. It is never redrawn, so pressing repeatedly cannot reroll the driver.
- Make the number from a stable hash of the game seed, the driver's numeric `id`, site ID and demand number. A demand starts when a person begins waiting and ends when they cross or leave.
- `driver-personalities-and-road-rage` may later shift the chance within 0.05 to 0.98.

**Where they stop.** The front bumper stops 0.59 m before the yield row, matching the current stop line gap. The row is 6.0 m before the near crosswalk edge along the lane. The car centre therefore stops at `row − half length − 0.59`. If the driver can no longer stop there, they aim for 1.363 m before the person, the distance used now. If even that is impossible, they brake at 5.12 m/s² and contact decides the rest.

**When they go.** Hold until nobody is on the roadway. On an undivided road that is the whole width. Beside a raised median it is the driver's own half. A person has cleared when their centre is 0.30 m past the curb line. Go 0.50 s later, even if the lights still flash. If a waiting person does not step out within 6.0 s of the car stopping, the driver goes and ignores that demand. Both times are chosen. A person stepping out always overrides them.

**Passing.** A driver never passes another vehicle within 30 m before a crossover. If a car in the next lane has stopped for one, this driver also stops unless their view of the whole crossing is clear and empty.

**Seeing.** `perception` has no driver range today. Until `traffic-driver-ai` supplies one, cast `ctx.physics.bodies.ray` from 1.2 m above the driver's road to the person's chest, within 60 m by day and 30 m by night, ignoring this item's own posts and the driver's car. Flashing lights can be seen at 60 m at any hour. All these values are chosen.

### Residents crossing

A resident may start when every approaching car is stopped or yielding below 1.5 m/s, or will arrive later than the crossing takes plus 2.0 s. At 1.30 m/s, Albert takes 8.747 ÷ 1.30 = 6.73 s, so the arrival must be over 8.73 s away. At 10.14 m/s that is 88.5 m. The 2.0 s margin is chosen.

Today residents follow timed paths and never wait at a curb. The only existing hold is for trains, in `crossingUsers` in [crowd.ts](../../src/crowd.ts), which takes `dt` off a walker's `time` and samples the path again. Add an optional `crossingHold(walker)` to `Crowd` that does the same 0.90 m behind the curb. Skip guided residents and anyone already on the road. This fallback ends when `street-crossing-behaviour` is installed.

### Sound

The click needs a new recorded button sound, because the sound manifest has none. Play it once per contact with `ctx.sound.service` on the `effects` bus, at the button. The service takes a gain and a range, not decibels. Use a 6 m range, and set the gain by measuring the mix against a target of 45 dB at 1 m. Both are chosen to be heard over normal traffic. Until the recording exists, play no sound. The beacon is silent. Do not add a spoken message or a locator tone. `pedestrian-signals-and-push-buttons` owns those.

## States and edge cases

| State | Lights | Signs | Leaves when |
|---|---|---|---|
| Held | Not installed | Not installed | The site list is approved |
| Loading | Dark | Previous complete assembly, or none | Every part and its collision is ready |
| Ready | Dark | Present | A press reaches 0.45 s |
| Flashing | Pattern | Present | End time arrives, at the end of a cycle |
| Unit failed | That unit dark | Present | Repaired |
| Down | Dark | Bent or detached with the post | Repaired |

- **Pause.** Active game time stops, so the flash and the driver's patience stop. The same pulse resumes.
- **Time skip.** Sleeping or fast travel past the end time makes the lights dark and sends one `ended`.
- **Reload.** A flash is not saved. Lights are dark after loading. Damage and repair are saved by their owners.
- **Streaming.** Pages are 256 m squares from `world-streaming`. Register one provider in its `props` layer. It refuses while an area is loading, so retry on its next `ready` event. Keep site states only for its current pages. An unloaded site drops its demand and flash. A late asset result is ignored unless its page and generation still match.
- **Load failure.** An error thrown from this module's `setup` would stop every feature and the map. Catch every asset and data error there and start with no sites. If a part fails, release every part from that attempt and keep the earlier assembly, or show no post. Send `failed` with the site and part. Retry on the next page load or by QA command. Traffic and walking continue, without this site's chances.
- **Restart.** Disposing the module removes its providers, activity owner, driver limit, crossing hold, light sources and listeners. Starting again creates one of each.
- **Power.** Each beacon has its own solar supply. Only the Type A cabinet and fallback lamp lose light in a street power cut.
- **One post down.** Its lights go dark at the moment it separates. Other units still work by radio. A post without both plates gives no sign cue on that side. An approach with no visible side sign treats the site as an ordinary crosswalk.
- **Button broken.** It offers no interaction. The other button still starts all working units.
- **Car against a post.** The post and plates are one passive body with a breakaway base. By the planned [sign hardware](sign-posts-and-hardware.md) and built [damage](damage-model.md) rules a 1,500 kg car deals `floor(20 × sqrt(1500/60)) = 100` points at 20 m/s. Sheet metal halves that to 50, which removes the 50 points in the joint. At 10 m/s it deals 50, halved to 25, and the post stays up.
- **Player or resident against a post.** The person stops at the 0.054 m radius plus their own. The post does not move. A Type B pole uses 0.090 m.
- **Falling arm.** The arm falls with its pole as one body, can hit people and cars, and stays until repaired.
- **Work zone.** If `construction-projects-and-detours` covers the plates, the site gives no cue and accepts no press.
- **Player driving.** This item reports the player's car as it reports others. It never stops that car.
- **Bicycles.** A walking cyclist counts as a person on foot. A rider does not. `cyclist-traffic-behaviour` owns the rider's choice.
- **Rain and snow.** The shared weather materials cover the faces. Snow does not cover the lamp. When `ice-and-snow-footing` lowers deceleration, the two formulas use its value.
- **Season and hour.** Beacons work at all hours and in all seasons.

## Interfaces

### What this item provides

Code goes in `src/things/crossover-signs-and-beacons/`, tools in `tools/things/crossover-signs-and-beacons/`, and assets in `public/assets/things/crossover-signs-and-beacons/`. None of the functions below exists yet.

| Function | Result |
|---|---|
| `crossoversIn(bounds)` | Site records with ID, crosswalk ID, type, evidence, status, stages, posts, buttons and yield rows |
| `crossover(id)` | One record |
| `state(id, tick)` | Dark or flashing, start and end time, working units, visible signs per approach |
| `press(id, buttonId, actor, tick)` | Accepted or a reason: `unloaded`, `broken`, `held` or `covered` |
| `demandAt(id, tick)` | People waiting and people on the road, by stage |
| `decision(driverId, id)` | `none`, `yield`, `declined` or `tooLate`, with distance, speed, chance and number |
| `limitFor(driver)` | Distance to its stopping point, or infinity |
| `coverage(bounds)` | Counts by city, type, status and evidence |
| `on(event, listener)` | An unsubscribe function |

Events are `ready`, `failed`, `pressed`, `flashing`, `extended`, `ended`, `waiting`, `entered`, `cleared`, `yielding`, `declined`, `unitFailed` and `unitRestored`. Each is sent once, after the change is committed, with site, stage, actor and tick. A successful press sends `pressed`, then `flashing` or `extended`, then one `ended`. A cancelled press sends none. Call listeners in a `try`, so that one failure cannot stop the rest.

### What it uses

A module's `requires` list may name only built modules. A missing one stops startup. Milestone 1 requires `sign-face-generator` and `world-streaming`. Milestone 2 adds `interaction-arbitration`, `player-activity-state`, `door-handling`, `character-animation`, `inventory-and-ownership` and `night-light-rendering`. Leave out every item marked "not built".

| Dependency | Hook | Fallback until it exists |
|---|---|---|
| `crosswalks`, not built | `crosswalksIn`, `crosswalkAt`, `walkBands`, `requestCrossing`, `crosswalkOccupancy` | The `cross:true` footways in `campus.json`, cut at the curb lines, with this item's own waiting and road tests |
| `regulatory-signs`, not built | `reserveSlot`, `panel`, `cueStatus` | Bind the faces directly and use this item's `state` |
| `warning-signs`, not built | `sitingFor`, `reserveSlot` for Wc-27 | Omit the advance sign and report the empty slot |
| `sign-face-generator`, built | `describeFace`, `acquireFace`, `observeFaces`. The adoption's `owner` must be the catalogue owner, `regulatory-signs`, or `warning-signs` for Wc-20 and Wc-27. | Add the seven patterns to `tools/things/sign-face-generator/panels.mjs` and publish them. That build needs Blender. |
| `sign-posts-and-hardware`, not built | `describe`, `assemble`, `revise`, `observe` | One local plain post with bolts, the same sockets and a 0.054 m barrier |
| `interaction-arbitration`, built | `register(provider)` and the handle's `report` | None needed |
| `world-streaming`, built | `register({id, layer, stage})` and `on('ready')` | If its service is undefined, install every site at once |
| `night-light-rendering`, built | `register(owner)`, then `patch` when a flash starts or ends and while `twilight` changes during one | None needed |
| `traffic-driver-ai`, not built | `registerBehaviour`, called by `stop-signs-and-crossovers` | `crossingLimits`, described below |
| `street-lights`, not built | One lamp per lit crossing | The 1,600 cd spot |
| `breakable-street-props`, `damage-repair-crews`, not built | Release and repair events | Post never breaks in play. The QA control tests the states. |

The light on the road needs a fast pulse. Do not call `patch` for every pulse. Register one `spot` per lamp pair at its mean level, 600 × 0.25 = 150 cd by day or 180 × 0.25 = 45 cd by night. Use `linearRGB` (1, 0.3515, 0), `inner` 20, `outer` 45 and `rangeM` 24. Set `gate` to `'owner'`, because `'automatic'` turns a source off by day. Place it 0.10 m in front of the housing, since the light rays stop at post barriers. The road then shows the steady mean and only the lens pulses, until `night-light-rendering` gains a `beacon` circuit that reads the shared start time.

### Changes to existing code

[`Traffic.pedestrianLimit`](../../src/traffic.ts) holds one function. [Navigation](../../src/things/navigation/thing.ts) sets it on start and clears it on stop, and `tools/things/navigation/check.mjs` reads it. Do not overwrite it. Add `crossingLimits = new Set<(d: Driver) => number>()` to `Traffic` and take the smallest result beside `pedestrianLimit` in `advance`. The module context has no traffic, so use `navigationTraffic.get(ctx.people)`, which `main.ts` fills before features start. Milestone 3 adds one function and removes it on disposal.

`main.ts` ticks traffic before it updates features. Drivers therefore react one frame late. `main.ts` also needs a `crossoverQA` getter on its `walk` object, and `crowd.ts` needs the hold described above.

The current traffic loop snaps the last speed to zero at any stopping point. In my isolated runs that was 0.2 to 1.2 m/s. All its stops share that fault, so do not tune this item around it.

No crossover sign or beacon is drawn today, so nothing is deleted.

### Which rule decides

- The smallest distance limit wins among traffic lights, stop signs, the car ahead, `yieldWalk`, `pedestrianLimit` and this item.
- `yieldWalk` keeps deciding for a person in or entering the car's own lane, including its immediate braking. This item adds the yield row, the waiting person and the hold for the rest of the roadway.
- When `stop-signs-and-crossovers` registers with the driver model, it reads `demandAt`, `state` and `decision`, and this item removes its limit in the same tick. A driver never obeys both. `traffic-driver-ai` replaces the loop that reads `crossingLimits`, so it must keep that set or require this hand-over.
- A crosswalk controlled by a stop sign or a signal is not a crossover. The control owner decides, and this item rejects the site.
- `junction-control-and-signal-timing` decides right of way inside a junction. A waiting car never reserves the junction.
- `rules-of-the-road` decides offences. On Ring Road it uses the campus rule.

### Hooks for later items

| Item | Hook |
|---|---|
| `stop-signs-and-crossovers`, `pedestrian-yielding-and-near-misses` | `demandAt`, `state`, `decision`, `yielding`, `declined` |
| `street-crossing-behaviour`, `job-crossing-guard` | `press`, `state`, button positions |
| `roundabout-signs-and-islands` | Site and post records for each leg. It owns the island and its other signs. |
| `pedestrian-signals-and-push-buttons`, `reach-and-press` | Button position, normal, travel and contact event |
| `school-zone-signs-and-beacons` | The beacon housing and lens asset. It owns its own schedule and flash. |
| `rules-of-the-road`, `traffic-enforcement` | Stop point, time on the road, visible cue and authority |

### QA controls

`walk.crossoverQA` exists only on a local page with `?qa`. Milestone 1 adds `reset`, `site`, `stage`, `state`, `events`, `coverage` and `restore`. Milestone 2 adds `press`, `clock`, `lamp` and `reducedMotion`. Milestone 3 adds `driver(lane, metresBeforeStop, speed, number)`, `person`, `resident` and `decision`. Milestone 4 adds `fixture`. Milestone 5 adds `unit`, `power`, `failLoad` and `page`. Milestone 6 adds `forceLevel` and `stats`. `driver` clears other cars within 150 m and pins this driver's number, a speed `ratio` of 1, an `acceleration` of 2 m/s², no turn and a 2.368 m half length. Unpinned, the ratio is random from 0.822 to 1.042. `restore` puts the scene back. Also call `registerCapture('crossover-signs-and-beacons', {prepare, ready, target, observe, dispose})`, whose `prepare` uses these controls.

## Coverage

Keep the site list in `tools/things/crossover-signs-and-beacons/sites.json`. Each row has a crosswalk ID, type, position, evidence links and dates, a confidence and a status of `installed`, `held` or `rejected`.

### Rules for a site

1. Fit beacons only from a direct record: an owner's page or minutes, a dated photo, or an OpenStreetMap `flashing_lights=button` or `crossing_ref` tag.
2. Infer Type D where a recent aerial shows ladder bars and a yield row about 6 m before them on each approach, and no stop bar or signal. Label it `inferred`.
3. A roundabout's circle also has a yield line beside its crosswalk. Do not count that line as the crossover row.
4. When sources disagree, record all of them. A direct feature tag can stand against an unclear aerial, but the row says `disputed`.
5. Hold every other crossing.

### Inside today's play area

OpenStreetMap has 429 crossing nodes inside the 1,300 m play circle. Of these, 175 are within 8 m of a driven lane and not tagged as signals. I viewed every site below on the 2026 aerial.

| Place, metres east and south | Type | Evidence | Posts |
|---|---|---|---|
| Ring Road (259.24, −124.13) | D | Ladder and triangles, 2026 aerial, 2016 bulletin | 2 |
| Ring Road (288.09, −78.77) | D | Same | 2 |
| Ring Road (139.16, −226.42), under the bridge | D | Same | 2 |
| Ring Road (−98.08, −541.85) | D | Same | 2 |
| Ring Road (−401.78, −168.66) | D | Ladder and triangles, 2026 aerial | 2 |
| Ring Road (−337.65, −441.28), rainbow crossing | Rejected | Stop bar and no triangles, 2026 aerial. Lane 25 has a stop line 3.46 m before it. | 0 |
| Ring Road (−293.68, −463.56), brick crossing | Rejected | Stop bar and no triangles, 2026 aerial. Lane 24 has a stop line 2.41 m before it. | 0 |
| Hagey Boulevard roundabout, centre (−496, −815), 6 crossings on 4 legs | D | Ladders and triangles, 2026 aerial | 14 |
| Hagey Boulevard roundabout, centre (−639, −1110), 6 of its 8 half-crossings | D | Same | 12 |
| Albert Street at Spring Street West (1242.77, 117.67) | C | Tag from a February 2024 survey, disputed | 2 |

That gives 5 + 6 + 6 + 1 = 18 crossings and 10 + 14 + 12 + 2 = 38 posts. At the first roundabout the north and south legs each have two crossings with a raised island 3.9 to 4.7 m wide between them, so 4 posts. The east and west legs each have one continuous ladder about 11 m long beside an island only 0.6 to 1.4 m wide, so centre one shared post there, for 3 posts. The total is 4 + 4 + 3 + 3 = 14. An east or west crossing is undivided, so drivers wait for its whole width.

At the second roundabout the halves are over 16 m apart, so each needs 2 posts. Its two northern halves, near (−653, −1160) and (−670, −1152), are 1,331 and 1,333 m from the origin, outside the play circle. The game has no traffic lanes on the east and west legs of either roundabout, so no car can yield there yet.

The bulletin names six sites without coordinates, so never claim that a row matches one exactly.

**Albert at Spring is the only mapped beacon in today's play area, and it is disputed.** The tag says survey, ladder and button. The 2025 and 2026 aerials show no ladder, triangles or curb ramps. I chose to install it because no other source speaks about the lights, and the game already paints a crossing there. A utility pole at (1237.49, 117.60) stands 0.99 m from the west post. From lane 30 it hides that post's centre between about 7 and 34 m before the crossing, and part of the plates further back. The east post is clear for lane 30, and both are clear for lane 31. If a dated street photo shows no beacon, change the row to `rejected` and move the button checks to the QA stage. The crossings at (−185, −41), (160, 133) and (100, −268) have stop bars and are rejected.

### The rest of the two cities

- All 14 button-tagged elements are 13 nodes and 1 way. The way, 886364620, runs through node 8241884470 at (2922.54, 2144.55), so they form one site. Nodes 480165853 and 1483617235 are two halves of one crossing near (1928, 1611). That makes 14 − 1 − 1 = 12 sites.
- Install Regina Street at the Spur Line, (1704.45, 614.06), and University Avenue at Park Street as Type C from the City's page. Install East at Borden as Type B from its mapped type.
- Install beacons on the legs of the Erb, Ira Needles and Erbsville roundabout from the Region's page, after matching each leg to an aerial. Cambridge is out of scope.
- Hold nodes 6091318487 and 9906879442 beside the light rail stop until a photo shows whether their lamps are rail warnings.
- Kitchener's data gives leads only. I paired its 4,720 crosswalks with 383 active yield lines between 4 and 10 m away. That found 205, 37 with rows on both sides. Review each before installing it.
- I found 92 roundabouts or small circles in the mapped data, with 501 crossing nodes near them. Review every one.

Sites outside the circle appear when `world-streaming` opens their pages.

## Art direction

The silhouette is a slim post with one tall and one wide white plate, a thin yellow bar above, and a small tilted panel on top. The bar must look bolted to the post, with a 25 mm shadow gap behind it.

- Plates are 3 mm aluminium with printed white sheeting, black figure and border, and rounded corners from the drawing.
- Use galvanized steel for the post, arm and brackets, powder-coated yellow `#F2B600` (chosen) for the beacon and button housings, clear ribbed plastic over amber LEDs, dark blue solar cells, and grey painted steel for the cabinet.
- Wear is light: 0 to 0.15 of the shared wear range by stable site ID (chosen). Add rubbed paint around the button.
- An unlit lens shows its LED grid, 2 rows of 8.

| Object, without its sign faces | Triangles L0 / L1 / L2 | Colour draws |
|---|---|---|
| Post with four plates, beacon and button | 5,000 / 1,200 / 300 | 4 shared materials |
| Post with two plates | 5,000 / 1,200 / 160 | 4 shared materials |
| Overhead pole and arm | 5,000 / 1,200 / 80 | 4 shared materials |
| Type A cabinet and lamps, extra | 3,000 / 800 / 200 | 2 |

Split the full L0 post budget as 2,000 for post and hardware, 1,600 for the beacon, 700 for the button and 700 for the panel and cabinet, or 5,000. The face generator draws every plate as its own mesh, one colour draw and one shadow draw, with no instancing. Published 600 mm wide faces of a similar kind cost up to 1,652 / 1,412 / 418 triangles. It refuses a plate whose triangles plus its share of the post exceed 8,000 / 2,000 / 500. At L2, 418 + 300 ÷ 4 = 493 fits for four plates and 418 + 80 = 498 for two or one. Measure the real counts in milestone 1. Plates stay at L0 in play until the generator has a level proof for that exact camera, so the limits below count them at L0. Keep the lamp pair and post in reduced levels. Choose post levels with the shared pixel rule in [level-of-detail](../../src/things/level-of-detail/policy.ts), and qualify each level by the comparison in check 18.

Sign faces use the face generator's shared pages. This item adds one array of two 1024 × 1024 layers for lens, housing and solar cells, in KTX2 as BC7. At 1 byte a pixel, with smaller copies, the total is 2 × 1.049 × 4/3 = 2.80 MB.

The worst mapped view is the first Hagey roundabout. Its north and south legs have 8 posts × 2 plates = 16, and the other two have 4 × 2 + 2 × 4 = 16, so 32 plates. That is 32 colour and 32 shadow draws. Instanced posts add 4 and 4 a page, or 16 over two pages, for 80 in all. Triangles are at most 2 × (32 × 1,652 + 14 × 5,000) = 245,728 with one shadow pass. The worst beacon view is a stage of 16 posts with two plates each. With 4 posts at L0 and 12 at L1 on one page it is 32 + 32 + 8 = 72 draws and 2 × (32 × 1,652 + 4 × 5,000 + 12 × 1,200) = 174,528 triangles. These are upper limits and none is measured. Allow 0.10 ms median and 0.30 ms at the 95th percentile of processor time for all sites (chosen).

Render beside the published STOP face from `sign-face-generator`, and match its sheeting, metal and bolt scale.

## Milestones

```json
[
  {"title":"Crossover signs standing at two Ring Road crossings","goal":"Export the seven sign faces, then place complete two-sided sign posts at the crossings near (259, -124) and (288, -79) from the site list, with collision, correct faces for each lane and clean failure handling."},
  {"title":"Push buttons and rapid beacons at Albert and Spring","goal":"Press either button with E, start both beacons in step with the exact pattern and duration, extend them with another press, and show the right brightness by day and night."},
  {"title":"Drivers who stop, decline or run out of room","goal":"Make drivers respond to waiting people and people on the road, stop at the yield row and hold until the roadway is clear, with or without the button. Make residents wait for a safe gap and press the button."},
  {"title":"Overhead arms, crossing light and the illuminated X","goal":"Build Type B arms and Type A cabinets with round beacons on a private test stage, with night lighting and the correct heights, ready for sites that have evidence."},
  {"title":"Knocked posts, failed units, reloads and repairs","goal":"Keep sign cues, buttons and lights correct when a post falls, a unit fails, a page unloads or an asset arrives late, and restore them after repair."},
  {"title":"Roundabout legs and the full two-city site list","goal":"Install every approved site inside the open map, including both Hagey Boulevard roundabouts, publish the reviewed list for both cities, and meet the detail and performance limits."}
]
```

## Acceptance checks

None of these checks has been run in the game, and nothing in this item exists yet, so each check needs its own milestone. I took positions, ground heights and clear sight lines from the project's map, terrain and barrier data in Node. I also ran `src/traffic.ts` alone there, without the vehicle physics that moves cars in the game, to get the stopping times below. Views, sound and frame costs still need a running game.

**Common setup.** Use the capture harness with Ralph, 960 × 540, `sky` "Clear", `seed` 713 and `when` "2026-10-06T13:00:00-04:00". Night checks use "2026-10-06T21:00:00-04:00". Replacing `Date.now` alone does not set the sky. Start with an empty-handed player and no other actors within 150 m unless a check adds them. Positions are metres east and south. Yaw 0 faces north, and forward is (−sin yaw, −cos yaw). Positive pitch looks down. Wide cameras are fixed, have a 56° field of view and use absolute height. List `game`, `fonts`, `terrain` and `pose` as waits, then wait for the item's `ready` event for the named site. Times start after that wait. Reset between checks.

| Name | Position | Yaw, pitch | Ground (m) |
|---|---|---|---|
| RING-DRIVE | (274.95, −119.43) | 0.8694, 0.06 | 3.665 |
| RING-WAIT | (262.70, −128.10) | 2.4217, 0.10 | 3.625 |
| RING-WIDE | camera (272, −112), height 17.5 | 0.8296, 0.6707 | 3.54 at target |
| ALBERT-DRIVE | (1260.61, 130.96) | 0.5743, 0.04 | 2.648 |
| ALBERT-PRESS | (1247.35, 114.67) | 2.1451, 0.10 | 2.803 |
| ALBERT-WAIT | (1247.99, 116.55) | 1.7798, 0.10 | 2.785 |
| ALBERT-WIDE | camera (1255, 131), height 16.8 | 0.7392, 0.6576 | 2.85 at target |
| ALBERT-POSTS | camera (1243, 133), height 11.0 | 0.0707, 0.3394 | 2.81 and 2.92 at posts |
| ALBERT-HAND | camera (1245.20, 113.25), height 4.20 | −2.3890, 0.1190 | 2.81 at post |
| ALBERT-WEST | (1236.20, 117.34) | −0.9874, 0.10 | 2.926 |
| HAGEY-DRIVE | (−523.50, −848.10) | −2.6808, 0.06 | 15.477 |
| HAGEY-WIDE | camera (−470, −775), height 45 | 0.5764, 0.5583 | 15.68 at centre |
| STAGE | (3, −942) | 0, −0.10 | 7.745 |

1. **Milestone 1, player view, RING-DRIVE.** The nearest post, at (263.46, −126.81), is hypot(11.49, 7.38) = 13.66 m away and 1.78 m left of the centre line. The player sees Ra-5R with the person walking left toward the road, and STOP FOR PEDESTRIANS below it in two lines. The tab is wider than tall. Its lower edge is at 3.596 + 2.000 = 5.596 m height and the top plate's upper edge is at 3.596 + 3.225 = 6.821 m, each within 0.01 m.

2. **Milestone 1, wide view, RING-WIDE.** Two posts stand on opposite sides of the ladder, at (263.46, −126.81) and (254.57, −120.95). Each is before the crossing for its own lane. Both have two plates on each side, no beacon and no button. No post stands on a driving lane or the ladder. `coverage` lists two installed sites and 4 posts after the crossing near (288, −79) also loads.

3. **Milestone 1, edge case.** Start 1.5 m north of the post at (263.46, −128.31), on the sidewalk side, facing south with yaw π. Hold W for 1.5 s. The player stops with their centre 0.29 + 0.054 = 0.344 m from the post axis, within 0.01 m, and can back away. Then call `stage` with a missing Ra-4t face. The whole old assembly stays, one `failed` event names the site and face, and no half-built post appears. Restart with the site file missing. The map and every other feature still start.

4. **Milestone 2, player view, ALBERT-PRESS.** The prompt reads "Press crossing button". The button is 1.10 m above the ground and 0.60 m from the player along the post line, inside the 1.20 m reach. The player's body may hide it in this view, so also record ALBERT-HAND, where the hand meets it. Press E at 1.00 s and release at 1.05 s. Expect `pressed` at 1.30 s and `flashing` at 1.45 s, each within one 60 Hz tick. The length is 8.747 m, so 8.747/0.8 + 5 = 15.93 s, rounded up to 20 cycles or 16.0 s. `ended` arrives at 17.45 s.

5. **Milestone 2, wide view, ALBERT-POSTS.** From ALBERT-WIDE the utility pole hides the west lamps, so use this camera. Repeat check 4 and use `clock` to stop at 12.025, 12.125, 12.425 and 12.600 s after the flash starts. Fifteen cycles take 12.000 s, so the offsets are 25, 125, 425 and 600 ms. The posts at (1246.91, 115.08) and (1236.70, 117.01) both show L, R, both and neither, with equal states in every frame.

6. **Milestone 2, edge case.** At ALBERT-PRESS press E at 1.00 s and again at 10.00 s. The end moves from 17.45 s to 10.45 + 16.0 = 26.45 s, with one `flashing`, one `extended` and one `ended`. The cycle offset is continuous across 10.45 s. Reset. Press E at 1.00 s and open the map with M at 1.20 s. No `pressed` event is sent and the lights stay dark. Reset. Hold E from 1.00 to 5.00 s. There is one `pressed` event.

7. **Milestone 2, low frame rate.** Drive the lens with 33.333 ms frames from the start of a cycle. L reads 1.00, 0.50, 0, 0, 0, 0, 1.00 and 0.50 in the first eight frames. With 60 Hz frames no pulse is missing in 20 cycles, so each lamp has 20 × 4 = 80 pulses.

8. **Milestone 2, night.** At ALBERT-DRIVE start with the 21:00 `when`. `twilight` must read 1. Peak lamp intensity is 180 cd, compared with 600 cd in the 13:00 run when `twilight` is 0. The registered mean sources are 45 and 150 cd. The plates have no emitted light in either case. Set the QA `reducedMotion` override on. The pulses stop, both lamps vary smoothly between 0.4 and 1.0 once a second, and the 16.0 s duration stays.

9. **Milestone 3, player view with the button.** Stand at ALBERT-PRESS. Place a car in lane 30 at 10.14 m/s with number 0.83, timed to be 40 m before its stopping point at 1.45 s. Press E at 1.00 s. Since 40 is more than 30.59 and 0.83 is less than 0.84, it yields. The lane meets the crossing at 580.57 m. Half the 2.25 m crosswalk is 1.125/sin(69.08°) = 1.205 m along the lane, so the yield row is at 580.57 − 1.205 − 6.0 = 573.365 m. For a 2.368 m half length the centre stops at 573.365 − 2.368 − 0.59 = 570.407 m, within 0.10 m. The traffic module alone stopped there 5.02 s after the decision, at 6.47 s. The game moves cars through the physics solver, so measure that time first, then hold it within 0.25 s.

10. **Milestone 3, wide view, crossing and release.** Continue check 9 from ALBERT-WIDE with the player moved to ALBERT-WAIT at 8.00 s. Hold W from 9.00 s. The centre starts 0.901 m behind the curb. At 1.93 m/s after a 0.30 s start, which covers 0.2895 m, it passes the curb at 9.00 + 0.30 + (0.901 − 0.2895)/1.93 = 9.617 s. It is 0.30 m past the far curb after 0.901 + 8.747 + 0.30 = 9.948 m, at 9.00 + 0.30 + (9.948 − 0.2895)/1.93 = 14.304 s. The car stays at rest until 14.804 s and starts within 0.25 s after that. The lights are still flashing, because they end at 17.45 s.

11. **Milestone 3, stepping out without the button, RING-WAIT.** Place a car in lane 24 at 8.0 m/s with number 0.99, 30 m before its stopping point, at the moment the player crosses the curb. The number is above 0.60, so the car declined while the player waited. Once the player is on the road it must stop, because 30 is more than 16.25. Release W 1.0 s later, so the player stands about 2.1 m into the road, in the car's lane. The lane meets the crossing at 297.30 m. Its half width along the lane is 1.125/sin(88.94°) = 1.125 m, so the centre stops at 297.30 − 1.125 − 6.0 − 2.368 − 0.59 = 287.217 m, within 0.10 m. The car waits while the player stands there. The player is never pushed or slowed.

12. **Milestone 3, edge cases.** At ALBERT-WAIT, lights dark, use lane 30 at 10.14 m/s and 40 m. Numbers 0.22 and 0.23 give yield and decline. With lights flashing, 0.83 and 0.84 give yield and decline. At Ring Road, 0.59 and 0.60 give yield and decline. At 30.58 m with number 0 the result is `tooLate`, and at 30.60 m it is `yield`. Decline first with 0.50 in the dark, then press. It changes to yield without a new number. Press five more times with 0.90 and it still declines.

13. **Milestone 3, no room and no crossing.** At ALBERT-WAIT let the player step out when a car is 6 m before the crossing at 10.14 m/s. The record says `tooLate`. The car does not freeze or pass through the player. Even at 5.12 m/s² it reaches the crossing at √(10.14² − 2 × 5.12 × 6) = 6.4 m/s. Any contact affects both. Reset, stop a yielding car with number 0, and keep the player still. The car goes 6.0 s after it stops and never stops again for that wait. Navigation's own `pedestrianLimit` returns the same values as before this milestone in both runs.

14. **Milestone 4, player view, STAGE.** This is open pavement in a parking lot, clear of barriers and traffic lanes. `fixture('typeB')` places a private 7.0 m crossing along x = 3 from south −946 to −953, 2.5 m wide, with two 3.5 m lanes. Each plate is centred on its lane at south −947.75 and −951.25. Each lower edge is 5.00 m above its road crown within 0.01 m. Looking north, the player sees the arms edge on, and after walking to the near button it works as in check 4. The duration is 7/0.8 + 5 = 13.75 s, rounded up to 18 cycles or 14.4 s.

15. **Milestone 4, wide view and edge case.** From a camera at (−17, −935), height 20, yaw −0.9435 and pitch 0.3494, record the stage at 21:00. The lamp gives 24.7 lux at the crossing centre within 1 lux, before other light. The Type B plate has no light of its own. Change to `fixture('typeA')`. The yellow of both faces of the 1,800 × 400 mm X reads 150 cd/m² and its paired lamps change every 500 ms. At 499 and 500 ms the lit lamp is first and second. Remove the fixture and require zero remaining objects, lights and buttons.

16. **Milestone 5, player and wide views.** At ALBERT-POSTS start a flash with `press`, then use `unit` to release the west post at 3.00 s. Its lamps are dark in that frame. The east pair continues without a phase change and ends on time. From ALBERT-WEST the west button gives no prompt. From ALBERT-PRESS the east button starts only the east pair. Lane 31 has no Ra-5R cue on its right but still sees Ra-5L on the left. Repair it. Both pairs work, with one post and one button on the west side.

17. **Milestone 5, edge case.** Start a flash and pause for 10 s of real time at offset 425 ms. On resume the offset is still 425 ms. Unload the page before it ends, reload it and require dark lights and one set of parts. Use `failLoad` to deliver the first page's faces after the second load is ready. They are released and change nothing. Save, reload the game during another flash and require dark lights. If `breakable-street-props` is installed, repeat the release with a 1,500 kg car at 20 m/s and require 100 raw points and a separated joint. At 10 m/s it stays up. Otherwise list it as not run.

18. **Milestone 6, detail comparison.** At RING-DRIVE, ALBERT-DRIVE and HAGEY-DRIVE, in day and night with the lamp clock stopped at 425 ms, capture the automatic post levels and then `forceLevel(0)` with all other scene values fixed. Coverage of the signs and lamps must match, and no colour channel may differ by more than 1 in 255 at any pixel. Repeat from HAGEY-WIDE.

19. **Milestone 6, player and wide views, Hagey Boulevard.** From HAGEY-DRIVE the player sees Ra-5R at the right curb and Ra-5L on the island before the entry crossing. From HAGEY-WIDE count 14 posts on four legs: 4, 4, 3 and 3. No post is on a lane, ramp or crossing. A person on the entry half does not stop a car on the exit half, because the raised island separates them. Lanes 4 and 5 enter and lanes 6 and 7 leave. The east and west legs have no lanes, so check only their posts.

20. **Milestone 6, coverage edge case.** Run the site audit twice with the source rows in opposite orders. Both outputs are byte for byte equal. Inside the 1,300 m circle they list 18 installed crossings and 38 posts by the table above, unless a reviewed row changed. No held or rejected site has any part, including the rainbow and brick crossings. The way 886364620 and its node make one site.

21. **Milestone 6, performance, HAGEY-WIDE and STAGE.** After 120 warm frames record 300 frames with the item on and off, using the shared performance tools. For the item with its plates require at most 80 draw calls and 245,728 triangles including shadows. Private texture memory is at most 2.80 MB. Processor time is at most 0.10 ms median and 0.30 ms at the 95th percentile. On the stage repeat with 16 two-plate beacon posts all flashing, with at most 72 draw calls and 174,528 triangles and the same memory and time limits. With no site loaded, the item makes no draw calls.

22. **Milestone 3, residents, ALBERT-WIDE.** With lights dark and the press draw forced off, use `resident` to send one mobile resident on a straight path across at 1.30 m/s, and place a car in lane 30 at 10.14 m/s with number 0.99, 60 m before the crossing. It arrives in 5.92 s, under the 8.73 s needed, so the resident holds 0.90 m behind the curb and crosses after it passes. Repeat with the car 95 m away, which takes 9.37 s, and the resident does not wait. Repeat with the resident's press draw forced on. One `pressed` event names that resident and both pairs flash.

## Out of scope

- Crossing paint and yield triangles belong to `crosswalks` and `lane-and-road-markings`.
- Advance diamonds belong to `warning-signs`. Other white signs, including roundabout yield and keep-right signs, belong to `regulatory-signs` and `roundabout-signs-and-islands`.
- Walk signals, countdowns and locator tones belong to `pedestrian-signals-and-push-buttons`. School beacons belong to `school-zone-signs-and-beacons`.
- The complete driver model and near misses belong to `traffic-driver-ai`, `stop-signs-and-crossovers` and `pedestrian-yielding-and-near-misses`.
- Residents' risk taking and group crossing belong to `street-crossing-behaviour`.
- Contact injuries, debris, ramps, repair crews and raised crossings belong to their own items.
