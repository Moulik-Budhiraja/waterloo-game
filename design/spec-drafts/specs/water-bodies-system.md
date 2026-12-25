# Water depth, flow, shorelines and ice

## Summary

Every creek, pond, lake and river in Waterloo and Kitchener becomes a water body with a bed, a surface height, a flow direction and a speed. One function, `waterAt`, answers how deep the water is and where it is going at any point. The ground is cut down to the bed, and a real water surface meets it at the shore. The player wades in shallow water and swims in deep water. Loose objects float and drift downstream, and a car that drives in floats, floods and sinks. In a cold spell still water freezes and carries people once the ice is thick enough.

## References

All pages were read on 23 December 2026 unless noted. No timing was counted from footage. Every feel timing below is marked "chosen" and is listed for confirmation at the end of Acceptance checks.

**Depths of the real water**

- [Worrall, A comparative analysis of 4 shallow urban impoundments, University of Waterloo MSc thesis, 2010, pages 5 and 6](https://www.uwspace.uwaterloo.ca/bitstreams/02eaec76-28e7-4f07-aa16-4545f576d641/download). Columbia Lake averages about 1.3 m and reaches about 4 m, and is drawn down 0.5 m each year. Clair Lake averages 0.6 m and stays under 1.2 m. Laurel Creek Reservoir averages about 1 m, reaches about 3 m and is drained to its channel from autumn to mid-spring.
- [Yu and Stone, IAHS publication 337](https://iahs.info/uploads/dms/14990.17-99-105-337-17-Yu---Stone.pdf). The rebuilt Columbia Lake has flats, shallows, a shelf and a deep zone, so depth grows gently from the shore.
- [Silver Lake environmental assessment addendum, Stantec, 4 June 2018](https://www.waterloo.ca/media/zoencsjd/environmental-assessment.pdf). It plans deepening but gives no finished depth, so Silver Lake's depth here is inferred.
- [Hydrogeology memo, 5 October 2017](https://www.waterloo.ca/media/cw3mfuhh/appendix-a5.pdf). Laurel Creek in Waterloo Park carried 208 to 235 L/s in June 2017 and 93 to 130 L/s in September 2017.
- [Victoria Park Lake geocache page](https://www.geocaching.com/geocache/GC54FD0_vicpark-if-you-build-a-lake-they-will-come). Secondary source: 3 m at its deepest.

**Flow**

- [Water Survey of Canada station 02GA024, Laurel Creek at Waterloo](https://api.weather.gc.ca/collections/hydrometric-daily-mean/items?STATION_NUMBER=02GA024). 10,069 daily means from 1 January 1991 to 31 December 2025. The median is 0.357 m³/s, the 95th percentile 1.99, the 99th 3.80 and the maximum 14.7 on 3 April 2025.
- [Water Survey of Canada station 02GA048, Grand River near Doon](https://api.weather.gc.ca/collections/hydrometric-daily-mean/items?STATION_NUMBER=02GA048). 7,163 daily means from 23 May 2006 to 31 December 2025, with a median of 15.1 m³/s and an October median of 13.2.
- [Manning's n table after Chow, 1959](https://drainagecalculators.com/reference/mannings-n/). A clean winding stream with pools and shoals has n from 0.033 to 0.045, normally 0.040.

**Where the water is**

- [City of Waterloo open data services](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/). `WaterFeatures_Creeks` has 318 lines totalling 76,404 m (edited 27 September 2017), `WaterFeatures_WaterBodies` has 187 polygons, and `Stormwater_Ponds` has 83 ponds (edited 22 September 2026), 52 of them with a permanent pool depth from 0.21 to 7 m.
- [City of Kitchener open data services](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/). `Storm_Stream_Reach` has 466 reaches totalling 135,226 m, `Storm_Facilities` has 169 facilities and `River_Creeks_Ponds_and_Lakes` has 125 features.

**People, cars and ice in water**

- [UNSW Water Research Laboratory technical report 2014/07, September 2014](https://www.unsw.edu.au/content/dam/pdfs/engineering/civil-environmental/water-research-laboratory/publications/WRL-TR2014-07-Flood-hazard.pdf). For adults, depth times speed is a low hazard below 0.6 m²/s and extreme above 1.2 m²/s. A small car becomes unstable in 0.3 m of still water, a large car in 0.4 m and a four-wheel drive in 0.5 m.
- [Giesbrecht, sinking vehicles, 2016](https://cdn.emergencydispatch.org/AEDR/pdfs/AEDR-2016-v4.1-Giesbrecht-Sinking-Vehicle-1.pdf). A car floats for about one to two minutes until the water reaches the side windows, and the whole sinking takes roughly two to four minutes.
- [White, US Army CRREL technical note 04-3, June 2004](https://erdc-library.erdc.dren.mil/server/api/core/bitstreams/81b728f8-711f-4ef8-e053-411ac80adeb3/content). Ice thickness grows with the square root of accumulated freezing degree-days. In inches and Fahrenheit the coefficient is 0.5 to 0.7 for an average lake with snow and 0.12 to 0.15 for a river.
- [Canadian Centre for Occupational Health and Safety, working on ice](https://www.ccohs.ca/oshanswers/hsprograms/work_ice.html). It quotes the Red Cross figures of 15 cm of ice for walking or skating and 20 cm for larger groups.

**Reference games**

- [Fortnite Chapter 2 guide, 15 October 2019](https://comicbook.com/gaming/2019/10/15/fortnite-chapter-2-how-to-drive-boats-swim). Walking into water starts swimming with no extra press, and falling into water does no damage.
- [GTA forums thread on cars in water](https://gtaforums.com/topic/607342-cars-shutting-down-in-water/) (search summary only). Cars cut out in deep water.

## Player experience

**Walking up to a creek.** On the bank behind Needles Hall the ground falls to Laurel Creek. The water has its own flat surface about 0.20 m above the bed in October. The bed shows clearly at the edge and turns darker toward the middle, and a damp band runs along the bank just above the water. It must not look like blue paint on the grass, show a hard polygon edge or hover over the bank.

**Wading.** The player walks in without a pause. The shoes go under, the legs follow the bed, and the pace drops a little as the depth grows. In knee-deep water the drop is about 8 percent, and at the chest it is half. The pace returns as soon as the player climbs out. There is no invisible wall at the bank, which every creek and pond has today.

**Swimming.** At Columbia Lake the player walks west from the shore. The water rises over the knees and waist, and at 1.35 m deep the body tips forward and swims. No key is needed. Coming back, the feet find the bottom at 1.25 m and the player stands up walking. In fast water the player is carried downstream and can still steer across.

**Things that fall in.** A thrown cup or ball bobs up and moves off with the current, slower where the creek widens. A dense object sinks and stays on the bed.

**Driving in.** A shallow creek can be forded. In Columbia Lake the car's tyres lose grip as it lifts, and it slides forward and settles nose or tail down according to its load. The engine dies. The cabin fills over about two minutes. The player can get out and swim at any time, and is put out at the surface if they wait until the roof goes under. The car ends on the bed and stays there.

**Winter.** After a week or two of hard frost the ponds turn solid. Moving creek water stays open. Once the ice is 15 cm thick the player walks on it. Before that they go through it into the water.

**What the player can read.** Depth shows in the water's colour and on the body, flow in what drifts past, and ice in the surface. No meter or number appears on screen.

## Behaviour and numbers

Metres are used throughout. x runs east, z runs south and y runs up, with y equal to the CGVD2013 height minus 330 m. Water has a density of 1,000 kg/m³ and gravity for physical bodies is 9.81 m/s².

### The body record

Every water body has one record:

| Field | Meaning |
|---|---|
| `id` | stable text, such as `columbia-lake` or `laurel-creek/3` |
| `kind` | `creek`, `river`, `lake`, `pond`, `pool` or `reservoir` |
| `outline` or `centreline` | polygon with holes, or stations every 2 m |
| `level` | summer surface height, or the height at each station |
| `bed` | height grid with 2 m cells for areas, or centre height and half-width per station |
| `bankfull` | the highest level the bed data supports |
| `flow` | discharge source, share and grid |
| `evidence` | for level, bed and flow separately: `published`, `surveyed` or `inferred`, with source and date |
| `links` | the bodies upstream and downstream |
| `owner` | the item allowed to set level, flow and ice |

`tools/things/water-bodies-system/bake.mjs`, which this item adds, bakes the records into 256 m tiles, the same tiles the terrain uses. A station takes 16 bytes: position, centre bed, surface, half-width and discharge share. The 6,463 m of campus creek need about 3,232 stations, or 52 kB. A 2 m bed grid over the 202,611 m² of campus water needs about 50,650 cells of 2 bytes, or 101 kB.

### Creek shape

1. **Direction.** All 27 stream lines in `campus.json` are ordered downstream. In the elevation model the smoothed channel falls from start to end on 26 of them. The 292 m Laurel Creek reach below Laurel Lake, from (−123.9, 426.1) to (28.1, 613.8), rises about 0.2 m up to a 50 m gap in the mapped line beside a road. The next reach starts lower, at about −2.9, so the order is still right and rule 5 keeps its bed level. The bake must fail if any other line rises.
2. **Centring.** The mapped line can lie 8 to 12 m to one side of the real channel. At each station the bake searches across the line, 12 m each way in 0.25 m steps, takes the lowest ground, limits the change to 0.5 m sideways per 2 m station and smooths over 10 m. Where a mapped bridge crosses and no low point at least 0.15 m deep exists, the section is `covered`: it carries flow, has no visible surface and keeps its ground. The Laurel Creek campus reach has two, at stations 100 to 106 m under the cycleway and 326 to 332 m under the foot bridge. An indistinct channel without a bridge is interpolated from its neighbours and listed in the bake report.
3. **Slope.** Slope is the fall in ground minimum over 100 m, clamped to 0.0005 to 0.03 (chosen, so survey noise never gives zero flow, nor a weir a jet).
4. **Section.** The bed is a parabola fixed on the survey day, with that day's centre depth T0 and wet width W0 (0.88 of the mapped width). It continues upward on the same curve to bankfull. The centre depth is 1.5 times the mean depth, which is exact for a parabola.
5. **Bed height.** The elevation model shows the water surface on the survey date and never the bed. The bed centre is the ground minimum, taken as a running minimum downstream outside covered sections, minus T0. The survey date for the campus is 24 October 2014, when the gauge read 0.569 m³/s.
6. **Banks.** From the wet edge outward the cut blends into the untouched ground over 1.0 m (chosen, because it is half a terrain cell and keeps the mapped trees where they stand).
7. **Bankfull.** The bankfull level is the lower of the two ground heights 3 m outside the wet edges. The level is never drawn above it. Discharge above it is reported as `overflow` for `seasonal-water-levels`, which owns floods.

### Creek depth and speed

For discharge q in m³/s, slope S and n = 0.040, with q0 the discharge on the survey day:

- survey day: mean depth D0 = (q0 × n / (W0 × √S))^0.6 and T0 = 1.5 × D0
- any day, on the same bed: centre depth T = T0 × (q / q0)^(6/13) and wet width W = W0 × √(T / T0)
- mean speed V = q / (W × D), with D = T / 1.5
- speed at a point with depth h is 1.17248 × V × (h / T)^(2/3), so the average across the section is V

The gauge flow Q is the straight line between monthly medians, each placed at 00:00 on the 16th of its month, in America/Toronto time.

| Jan | Feb | Mar | Apr | May | Jun | Jul | Aug | Sep | Oct | Nov | Dec |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.400 | 0.370 | 0.637 | 0.537 | 0.402 | 0.265 | 0.205 | 0.159 | 0.171 | 0.378 | 0.484 | 0.401 |

Each reach takes a share of Q. The Laurel Creek campus reach takes 0.875. The Clair, Maple Hills and unnamed lines take 0.125 each. These shares are chosen, because no gauge splits them. A tributary may never raise the total below its junction above 1.0 of Q.

The reference station on Laurel Creek is 146 m along the campus reach at (−203.66, 16.01), flowing toward (0.3259, 0.9454). There W0 is 6.688 m, T0 is 0.2622 m and S is 0.0029705. The bed centre is −1.8698 − 0.2622 = −2.1320 m.

| Gauge flow, m³/s | When | Centre depth, m | Centre speed, m/s |
|---|---|---|---|
| 0.05 | smallest tested | 0.085 | 0.236 |
| 0.159 | August median | 0.146 | 0.337 |
| 0.3127 | 6 October, 13:00 | 0.199 | 0.415 |
| 0.569 | survey day | 0.262 | 0.499 |
| 0.637 | March median, the largest baseline | 0.276 | 0.517 |
| 1.99 | 95th percentile | 0.467 | 0.734 |
| 2.89 | bankfull | 0.555 | 0.823 |

The bankfull level here is −1.577 m, so the centre depth cannot exceed 0.555 m.

The Grand River uses the Doon gauge, a chosen width of 70 m where no polygon exists, a slope of 0.0008 and n of 0.035. At the median this gives a mean depth of 0.42 to 0.45 m and a mean speed of about 0.45 to 0.48 m/s. All of it is marked `inferred`.

### Lakes, ponds and pools

Depth grows from the shore as maximum depth × (c / cmax)^p. Here c is the distance to the nearest shore and cmax is the largest such distance in that body.

| Body | Surface y, m | Maximum depth, m | p | Evidence |
|---|---|---|---|---|
| Columbia Lake | 2.57 | 4.0 | 0.904 | published depth, inferred shape |
| Clair Lake | 5.84 | 1.2 | 0.527 | published depth, inferred shape |
| Laurel Lake | −2.89 | 1.5 | 0.9 | inferred |
| Strauss Lake | −1.73 | 1.0 | 0.9 | inferred |
| Silver Lake | −6.267 | 1.8 | see below | inferred |
| Laurel Creek Reservoir | terrain | 3.0 | 1.0 | published depth, inferred shape |
| Victoria Park Lake | terrain | 3.0 | 0.9 | secondary source |
| Stormwater wet ponds | terrain | municipal pool depth, else 1.0 | 0.9 | surveyed or inferred |
| Reflecting pools | terrain edge − 0.10 | 0.3, flat | 0 | inferred |
| Other mapped water | terrain | 1.0 | 0.9 | inferred |

- For Columbia Lake, p reproduces both published numbers: the average over its area is 1.3 m and the deepest point is 4 m, at (−1080.1, −510.8), 90.7 m from shore. At c = 0 the depth is 0. At 1 m it is 0.068 m, at 10 m 0.545 m and at 27.3 m 1.35 m.
- An inferred depth of 1.0 m is chosen because it can be waded everywhere, so a guess never traps or drowns anyone. Laurel Lake's 1.5 m is chosen as the middle of the campus impoundments. The reservoir exponent of 1.0 is chosen because a cone averages one third of its maximum, which matches the published 1 m and 3 m.
- Silver Lake keeps its present steep edge, level and swim ramp from `park-lake-plan.ts` until `surface-swimming` replaces them. Its record reports depth as 1.8 m times the existing ramp, `smooth(0, 1.32, coveClearance)`, so the record and the swimmer never disagree.
- Where the municipal data gives a pool depth above 5 m, the bake uses 5 m and reports the pond, because one recorded value of 7 m is an outlier (chosen).

**Flow in lakes.** A steady flow field runs from inlet to outlet. The bake solves for a potential on a 4 m grid, with depth as the conductance and closed shores. The result is stored for 1 m³/s and scaled by the present discharge. A body with no inlet has zero flow. Flow speed in a lake is capped at 0.5 m/s, chosen so that a narrow inlet cell cannot shoot an object out. Wind drift is added only to floating things, at 2 percent of the wind speed (chosen, a common figure for surface drift).

### The query

`waterAt(x, z, y?)` returns the body at that point, or `undefined` on land:

`{body, status, surface, bed, depth, flow: [vx, vz], speed, ice, hazard, evidence, revision}`

- `surface`, `bed` and `depth` are in metres. `depth` is surface minus bed and is never negative.
- `status` is `ready`, `covered` or `pending`. A pending body has an outline and no terrain yet, and its depth and flow are `undefined`. It is never reported as zero.
- `hazard` is depth × speed in m²/s. Below 0.6 it is `low`, to 0.8 `moderate`, to 1.2 `high` and above that `extreme`.
- With `y`, the query looks for water at that level. A person on a bridge deck more than 0.25 m above the surface is not in the water. Without `y` it returns the water under the deck.
- Points inside a building return `undefined` unless the building's own item registers a pool.
- Where a creek meets a lake, the lake answers inside its outline. Three pairs of mapped outlines share an edge with no area in common: Silver Lake with its spillway and with an unnamed pond, and that pond with the Sediment Catchment Cell. The larger body answers on that edge. Any overlap fails the bake.
- One query must allocate nothing when the caller passes a result object, and should average under 2 µs on Ralph (chosen, so that 1,000 queries per frame cost 2 ms at most). Milestone 1 measures it first.

### The drawn water

- The ground is cut to the bed. The water is a separate mesh at the surface height. The creek ribbon has 8 cells across and one row per 2 m, about 25,850 triangles for the campus. Lakes and ponds use a 4 m grid with a clipped shore ring of 1 m cells, about 25,300 triangles for the campus plus the rings.
- Opacity is 1 − e^(−κd), where d is depth. κ is 3 per metre for creeks and ponds and 1.2 for lakes (chosen, so the creek bed shows in October and the lake bed fades by chest depth). For κ = 3 the opacity is 0.45 at 0.20 m and 0.98 at 1.35 m.
- Reflection fades in over the first 0.02 m of depth, so the edge has no bright line.
- A damp band on the ground reaches 0.15 m above the surface. It multiplies the ground colour by 0.7 and fades to nothing at its top (chosen, matching the height of small ripples).
- The surface normal pattern moves with the flow at the queried speed. Where speed is under 0.02 m/s it does not travel.
- The mesh is the same at every distance.
- Raindrops, wind waves, foam and seasonal colour belong to `water-surface-weather`. This item supplies the mesh, depth, normal inputs and flow.

### Wading and swimming

| Depth at the player | What happens |
|---|---|
| under 0.10 m | normal walking |
| 0.10 to 1.25 m | wading, with pace falling smoothly |
| 1.35 m and deeper | swimming starts |
| 1.25 m and shallower | a swimmer stands |

- The pace factor is 1 − 0.5 × smooth(0.10, 1.25, depth). It gives 0.989 at 0.20 m, 0.916 at 0.4 m, 0.75 at 0.675 m, 0.561 at 1.0 m and 0.5 from 1.25 m. A 5.8 m/s run becomes 5.31 m/s at 0.4 m and 2.90 m/s at the deepest wading, which joins the present swim speed of 2.75 m/s. A 1.93 m/s walk never drops below 1.35 m/s. The factor and limits are chosen.
- The factor applies to the speed the gait owner requests. It reads the present depth only, so it is 1 again on the first frame out of the water. `wading-and-mud` may later replace the curve.
- Swimming starts at 1.35 m because a swimmer's feet ride 1.29 m below the surface today, and 0.06 m of clearance is needed (chosen).
- The change between standing and swimming blends over 0.2 s (chosen). Horizontal velocity carries over unchanged.
- Current pushes a wader at 0.5 × smooth(0.30, 1.35, depth) × flow velocity: nothing at 0.30 m, 0.19 of the flow at 0.75 m and half of it at 1.35 m. A swimmer moves with the whole flow velocity added to the stroke. The push goes through ordinary collision, so nobody is pushed through a wall.
- A jump works in water up to 0.6 m deep. Deeper than that the jump press is held for the water-entry item and does nothing (chosen, because legs under water to the thigh cannot launch a jump).
- A fall into water at least 1.0 m deep does no damage, as in Fortnite. A fall into shallower water uses the ordinary landing rules at the bed.

**One timeline for entering the water.** The sequence starts with the player already holding a movement key.

1. *Press and hold.* Walking continues. At the first frame with depth over 0.10 m, `waterEntered` fires with depth and speed.
2. *Contact with deep water.* At depth 1.35 m the walker asks for support. If the swim position is clear, swimming becomes final on that frame and `swimStarted` fires.
3. *Release.* A wader stops with ordinary friction. A swimmer floats in place and drifts with the flow.
4. *Cancel.* Turning back is always allowed. At 1.25 m `swimEnded` fires and the player stands.
5. *Miss.* If the swim position is blocked, for example under a low deck, the player stays wading at 1.35 m and is stopped at that edge. The test repeats each frame.
6. *Buffered jump.* A jump pressed within 0.15 s before the player leaves deep water fires on the first supported frame, using the walker's existing buffer.
7. *Recovery.* At a depth under 0.10 m `waterLeft` fires and full pace returns.

### Floating and drifting

This item is the only source of buoyancy and water drag for physics bodies. It works in the physics service's `beforeStep` at 120 steps per second.

- A body is divided into cells: 30 for a car (5 by 2 by 3), an exact formula for spheres, and 1 to 8 boxes for other shapes. Each submerged cell gets an upward force of 9,810 N per m³ at its centre, so the body tips and rights itself.
- Drag is ½ × 1,000 × Cd × A × u², where u is speed relative to the water and A is the submerged frontal area. Cd is 0.47 for spheres, 1.0 for boxes and people and 0.9 for cars (chosen from ordinary shape tables). Spin is damped with a time constant of 0.8 s while fully submerged (chosen, so a floating box settles in two or three rocks).
- The drag impulse in one step may not exceed the impulse that stops the relative motion.
- Water pushes on the body and the body does not lower or push the water level. The opposite force is reported only in the `splash` event.
- **Sleep.** Today the solver puts a body to sleep after 60 quiet steps (0.5 s) under 0.03 m/s and 0.05 rad/s, only if something solid supports it, and every `forceAt`, `torque` or `setMass` call restarts that count. Water applied each step would therefore keep everything awake. Milestone 4 adds one call to `solver.ts`, `waterLoad(handle, loads)`. It does not wake the body, restart the count or re-arm impact events, and it counts as support. A sphere held against a bridge can then sleep, while one drifting faster than 0.03 m/s stays awake. A sleeping body gets no water force. It wakes when its water level changes by more than 5 mm or its flow by more than 0.02 m/s.
- An object with average density above 1,000 kg/m³ sinks and rests on the bed with ordinary contact.
- An object that supplies no volume uses its collision shape's volume. The three existing products of 0.35, 0.15 and 0.65 kg therefore float or sink by their own shapes.
- At a culvert mouth, a grate or a bridge that is still solid ground, the object stops against it.

The reference float is a sphere of 0.2 m radius and 8 kg. It sits 0.127 m deep, with 0.0343 m² of its front under water. Its closing speed with a current v follows u = v / (1 + kvt), with k = 1000 × 0.47 × 0.0343 / 16 = 1.0085 per metre. From rest in 0.415 m/s it moves at 0.281 m/s after 5 s and has travelled 2.52 m after 10 s. In 1.067 m/s it has travelled 8.23 m after 10 s.

### Cars in water

| | Sedan | Utility | Hatch | Sport |
|---|---|---|---|---|
| Mass, kg | 1,480 | 1,980 | 1,150 | 1,380 |
| Water depth that lifts it, m | 0.375 | 0.426 | 0.350 | 0.363 |
| Time to fill to the window sill, s | 60.7 | 53.7 | 59.3 | 63.4 |
| Time to fill to the roof, s | 124.6 | 150.7 | 130.5 | 125.1 |

- The hull is the car's box filled to 0.8, starting 0.16 m above the tyre contact (chosen fill). The lift depths agree with the Australian limits of 0.3 to 0.5 m.
- Water enters through a leak of 0.05 m² with a flow factor of 0.6 (chosen). These give 0.058 to 0.069 m³/s and total times inside the published two to four minutes. Water inside is added as load, at the low end of the cabin. It drains at the same rate once the outside level is lower.
- The engine stops after the intake, 0.55 m above the tyre contact, has been under water for 1.0 s without a break (chosen). A sedan that floats level reaches this after about 1.2 m³ of water, near 20 s. It can be started again after 10 s out of water.
- When full, a car keeps only the lift of its steel, mass / 7,850 m³. For a sedan that is 0.19 m³, so it sinks to the bed.
- The exit action works at any time in water. The player appears beside the car, standing if the depth there is 1.25 m or less and swimming if it is deeper. The side test uses the present door order. If both sides are blocked the player leaves over the roof.
- If the roof goes under with the player inside, they are released to the surface within 0.5 s and take no harm (chosen, because there is no breath mechanic until `diving-and-breath`).
- A crash into water damages the car by ordinary impact rules only where it hits the bed or bank.
- Parked and traffic cars follow the same rules once physics owns them. Route planners keep treating mapped water as closed.

### Ice

Ice thickness is worked out from dates and daily mean temperatures, each the average of the low and high that `anchors(date)` gives, so it is the same after a reload or a time skip.

- Freezing degree-days F are the sum of the amounts by which each daily mean lies below 0 °C since 1 October. Thickness in centimetres is 2.0 × √F on still water and 0.46 × √F on water moving at 0.05 to 0.30 m/s. Both are the published coefficients in metric units: 0.6 × 2.54 × √1.8 = 2.04 and 0.135 × 2.54 × √1.8 = 0.46.
- Water moving at 0.30 m/s or more stays open. Laurel Creek at the reference station carries 0.517 m/s in March and 0.337 m/s in August, so it is open all winter.
- Each degree-day above 0 °C removes 0.5 cm (chosen, between published melt rates for bare and snow-covered ice). When a thaw is followed by frost, F restarts from the value that matches the present thickness, F = (thickness / 2.0)².
- Still-water thickness is 6.3 cm at F = 10, 14.1 cm at 50, 20 cm at 100 and 49 cm at 600. Thickness never exceeds the local depth.
- Ice carries people at 15 cm and stops carrying them below 12 cm. It carries cars at 30 cm (chosen, the usual guidance figure for a mid-size car) and stops below 27 cm.
- Its top lies at 0.083 of its thickness above the water, because ice weighs 917 kg/m³. For 20 cm that is 1.7 cm.
- Thinner ice is drawn pale and still and has no strength. Breaking and falling through belong to `falling-through-ice`.
- A change between solid and open waits while the player or any occupied car is on the body or within 60 m of it. After a time skip it applies at once and anyone standing on the ice is moved to the nearest bank.

### Changing a level

An owner calls `setLevel(id, level, source)`. The surface moves toward the target at no more than 0.05 m/s while anyone within 200 m can see it (chosen, slow enough for the shore to creep and not jump), and at once otherwise. Levels are clamped between the lowest bed and bankfull. A creek's surface is passed downstream once and never rises along the flow.

## States and edge cases

**Body states.** `pending` becomes `ready` when its record, its terrain tiles and its mesh have all loaded. `ready` becomes `frozen` and returns by the ice rules. `ready` becomes `failed` if a record is damaged. A failed or pending body keeps painted water, lying on the cut bed, and a wall at its edge.

**Loading.** All beds are cut once. `Ground.grade` runs in the `Plan` constructor, before any feature starts, and replaces its whole list, so a cut cannot be made, retried or undone for one tile. The bed file is read and its checksum and record shapes tested before `Plan` is built. If that test fails, no bed is cut and every body is `failed`. Only the water meshes load by tile, through `WorldStreaming.register`. There, a `stage` that rejects cancels the whole page, and one failure while registering removes the provider from every tile. This item's `stage` therefore never rejects for a water fault. It publishes an empty batch, marks the body failed and retries by itself after 5 s, at most 3 times. A cancelled or outdated result is discarded with its buffers released.

**Stopping and restarting.** An error in `setup` stops the whole feature host, so setup catches its own data errors and marks bodies failed. Cleanup removes the meshes, force callbacks, stream provider and event handlers, and gives `Physics` back its old water wall. Bodies already floating are left to the solver and rest on the bed. After a restart, a body that starts in water does not fire `splash`.

**Saved state.** This item saves the flooded volume of each player or parked car under its parking key, and any level or ice value set by an owner. `Cars.save()` already stores the pose and velocity but no volume. Temporary `driver/` traffic cars are never saved. Creek level, flow and baseline ice are calculated from the date. A car on the bed is there after a reload. Nothing saves the player's position today, so a reload returns a swimmer to the normal start. If a later item restores a position, it loads as swimming where the depth is 1.35 m or more, wading where it is less, and at the nearest standing point within 40 m if that place is blocked.

**A save from before this item.** Cars load with zero flooded volume.

**Bridges and decks.** The elevation model holds a single height, so the campus bridges stand on solid ground today. The Laurel Creek foot bridge at (−200.64, 188.73) has its deck at −1.07 m and the channel on either side is near −2.3 m. The ground within half the deck width plus 0.25 m, the margin `Physics.wet` uses, stays uncut. Flow passes through, the player walks over dry, and a floating object stops at the upstream face. When `footbridges` registers a deck on its own level, that strip is cut and the object passes under.

**Walls, glass, doors and floors.** Water exists only outdoors and on its own level. A wall between two points does not affect a query, and movement and forces still respect it. An indoor pool registers its own body and its room is its limit. Splashes and forces never pass through a floor.

**People and animals.** Residents keep avoiding mapped water. A resident knocked into deep water by physics floats and drifts. Today `falls.ts` can only stand a resident up on a support, so milestone 4 adds a step there that moves them to the nearest `shore` point after 5 s afloat (chosen). Perception, conversation and gossip receive nothing from this item. Animals read the depth and use their own profile.

**Weather and time.** Rain, wind and season reach this item only through `setLevel`, the clock and the daily temperatures. `temperature-and-comfort` exists and is required, so daily temperatures are always present.

**Map edge.** The existing barrier stays. A drifting object that reaches it is stored by the physics service with its velocity.

**Two events in one frame.** The order is level change, ice change, player movement, car occupancy, then physics forces.

## Interfaces

The code lives in `src/things/water-bodies-system/`, with `thing.ts` as its entry. Tools are in `tools/things/water-bodies-system/` and baked records in `public/assets/things/water-bodies-system/`. It requires `world-streaming`, `material-library`, `physics-and-ragdoll`, `game-clock` and `temperature-and-comfort`, which all have code. It must not require `city-terrain-elevation`, which has none: an unknown id stops every feature at startup.

### What it provides

`ctx.get('water-bodies-system')` returns:

- `waterAt(x, z, y?, out?)`, `body(id)`, `bodies(bounds)` and `ready(keys, revision)`.
- `shore(x, z, radius)`: nearest shore point, outward direction, bank slope and bank height.
- `section(id, station)`: bed profile, width, slope, discharge and speed. `flowLine(id, from, metres)` gives points downstream.
- `register(record)` for a body made by another item, such as a pool. It throws on an unknown `kind`, a repeated `id` or a damaged outline, and returns an idempotent remover.
- `claim(id, owner, fields)`: gives one owner the right to set `level`, `flow`, `ice` or `look`. A second claim on the same field is refused and names the holder. Releasing it returns the field to the baseline.
- `setLevel`, `setFlow`, `setIce(id, {thickness, solid, holes})` for the holder.
- `immersion(handle)` for a physics body: submerged fraction, waterline, flooded volume and flow.
- Events `waterEntered`, `waterLeft`, `swimStarted`, `swimEnded`, `splash` (point, speed, mass, area, force), `carAfloat`, `carStalled`, `carSubmerged`, `levelChanged`, `iceChanged` and `bodyReady`. They are queued and delivered once per frame after the step, each listener inside its own error guard. The existing `waterEntry` event of `jump-and-landing` stays.

### What it uses

- **Ground.** Bed cuts are `Grade` entries built from the bed file and added to the `terrain.grade` list in `src/layout.ts`, beside `creekGrades`. The `at` function returns y unchanged on and beyond the edge of its box. `grade` tests up to 81 points in every 2 m cell of a box, so boxes follow the shape in short strips, and milestone 2 measures the added startup time first. `LocalGround` throws `Missing height query` for ground outside the loaded pages unless `tools/things/world-streaming/pack.mjs` recorded it, so that tool must be run again after every bed change. Creek corridors use `fine` 2, which adds about 87,000 ground triangles over 34 tiles. Using 8 would add 1.86 million and is not allowed. Lakes use 1 and add none. When `city-terrain-elevation` ships, `stageTerrain` replaces this list.
- **material-library.** `openMaterials`, `bind` and `registerFinish` for the bed and the damp band. `surfaceAt` keeps reporting the ground below, so footsteps can ask whether it is wet.
- **physics-and-ragdoll.** `beforeStep`, `read`, `wake`, `on` and the new `waterLoad` through `ctx.physics.bodies`. The physics lab swaps that service on reset, so this item attaches again whenever the object changes. `Cars.owns`, `handle` and `wheels` identify cars. This item registers the water forces which that spec waits for.
- **game-clock.** `now()`, `at(t)` and `subscribe(owner, fn)`. A time skip arrives through `participate(owner, participant)`.
- **temperature-and-comfort.** `anchors(date)`, for the daily low and high.

### Existing code and its new owner

| Today | After this item |
|---|---|
| `phys.wet(x,z)` in cabins, crowd, cycles, dog-walk, driver-contact, encounters, grass, paths, site, stalls, streets, trail-host, travel, `navigation/index.ts` and `walk.info().wet` | unchanged: it still means "inside mapped water", used to avoid and place things |
| `Physics.move` treats water outside Silver Lake as a wall | asks `waterAt`; ready bodies can be entered, pending and failed ones cannot |
| `swimmable` tests for the name `Silver Lake` | true wherever depth is 1.35 m or more, or in Silver Lake as today |
| `Walker.swimDepth`, `swimSurface`, `acceptSwim` and the dive limits in `Walker.tick` use `coveClearance` and `silverLevel` | keep their signatures and take depth and surface from the body; Silver Lake keeps its values |
| `player-controller/step.ts` has its own swim entry, which sets `swimDepth` from `coveClearance` | reads the same body, so both entries agree |
| Swim callers: `player-controller/controller.ts`, `falls.ts`, `throws.ts`, `orders.ts`, and `arc.ts`, `flight.ts`, `landing.ts` and `qa.ts` in `jump-and-landing` | keep calling `swimmable` and `acceptSwim`, and are tested outside Silver Lake |
| The `driving.ts` probe stops a car at water, but only while physics does not control the car | drives in where the body is ready |
| `driving.ts` `landing` refuses an exit in water and height differences over 0.4 m, and `park` refuses above 0.55 m/s | in water, both use the exit rule under Cars in water |
| `player-controller/sweep.ts` stops a step from land into water that is not swimmable | uses the same `waterAt` test as `Physics.move`, so both routes agree |
| `physics-and-ragdoll/world.ts` adds `waterline` barriers that keep cars dry | kept everywhere until milestone 5, then left out for ready bodies and kept for pending and failed ones and at the Silver Lake quay walls |
| `held-props-and-grips` `impact.ts` and `loose.ts` refuse a prop over water | hand the prop to its physics body, which floats or sinks; a sleeping prop on the bed is saved like one on the ground |
| `Physics.grab` refuses wet targets | allowed where depth is under 0.6 m |
| Creek and pond paint in `graphics.ts` | removed for ready bodies, kept for pending ones |
| `silverMirror` in `park-water.ts`, spillway, sprays and fountains | kept; the lake record only supplies depth and level |
| `wind-field/water.ts` (`lake`, `spray`), whose `waterFlow` attribute holds wind drift | kept; body flow is a separate input |
| `submerged` in the audio mix, water in `sound.ts` | read `waterAt` with `silverLevel` as the fallback |
| Camera limits over Silver Lake in `camera.ts` | use the surface of the body under the camera |
| Map, HUD and place text in `aerial.ts`, `hud.ts`, `districts.ts`, `reading.ts` | unchanged, since outlines do not move |
| Pools in `city-wmrc-pool`, the PAC and Engineering fixtures | unchanged until `public-swimming-pools` registers them |

`tests/creek-deck.test.mjs`, `park-lake`, `park-spillway` and the other park tests, `terrain`, `wind-field`, `city-wmrc`, `recovery`, `eng-physics` and the driver plays must pass. Expected heights change only inside creek corridors. `creek-deck` keeps its deck heights because decks are not cut. The physics item's own cars, falls, throws and streaming tests and `player-controller/ownership.test.mjs` run both with and without this item. Many other tests and `tools/things/*/check.mjs` scripts read `wet`, which keeps its meaning. The `waterline` test in `cars.test.mjs` changes to expect entry at a ready shoreline.

**Who decides.** For the player's support, `waterAt` decides inside a ready body and the terrain decides elsewhere. For avoiding and placing, `wet` decides. For force on a physics body in water this item alone decides, and `sports-equipment-physics` leaves out its own air drag for the submerged part. For the pace of a wader, the lowest single factor among injury, mud and water applies, and they do not multiply.

### Hooks for dependent items

- **Swimming:** `surface-swimming`, `diving-and-breath`, `water-entry-and-exit`, `wading-and-mud` and `waterline-camera` use `waterAt`, `shore` and the enter, leave and swim events. `public-swimming-pools` uses `register`.
- **Ice:** `lake-and-pond-ice` claims `ice` and `look`, and takes over growth, thaw and breaking. `falling-through-ice` uses `holes`. `ice-skating`, `ice-and-snow-footing` and `sport-ice-fishing` read `ice`.
- **Vehicles:** `vehicles-in-water` claims flooding and can replace the leak area by the state of windows and doors. `small-watercraft` uses `immersion`, buoyancy cells and `flowLine`.
- **Places:** `creeks-and-streams`, `stormwater-ponds`, `clair-lake`, `small-lakes-and-ponds`, `major-lakes-and-dams`, `victoria-park-lake`, `victoria-park-kitchener`, `grand-river-edge`, `dams-and-weirs`, `wetland-ground` and `shorelines-and-docks` replace bed, bank or look by body ID and keep the ID. `footbridges` supplies levels over covered strips.
- **Levels and weather:** `seasonal-water-levels` claims `level` and `flow`, and receives `overflow`. The 0.5 m autumn drawdown of Columbia Lake and the winter draining of the reservoir are its work. `water-surface-weather` claims `look`. `water-spray-and-splash-effects` listens to `splash`.
- **Life and sound:** `wetland-vegetation`, `wildlife-population-and-habitat`, `canada-geese`, `ducks-and-waterfowl`, `herons-and-raptors`, `turtles-frogs-and-snakes`, `bats`, `fish` and `wetland-mammals` query depth, speed, ice and shore. `animal-rigs-and-locomotion` replaces its `silverLevel` fallback with `waterAt`. `ambience-parks-and-water` uses speed and slope for loudness. `sport-running` reads `hazard` and depth on fords.

### Test control

`walk.waterLab` is new. Milestone 1 delivers it, for the `?qa` page on a local address only. It offers `tank({depth, speed, length, width})`, a straight channel away from the map; `setGauge(m³/s)`; `setLevel`; `setIce`; `freezing(dailyMeans)`; `calm()`, which holds the wind that this item reads at zero; `failMesh(tile)`; `enabled(false)`, which hides the meshes and stops the forces; `place(fixture)`; `trace()`; and `reset()`. `place` can also move the player's real car. Cars in a tank come from the physics lab's `CarFixture`, which are trial cars and are never saved. `registerCapture('water-bodies-system', adapter)` supplies `prepare`, `ready`, `target`, `observe` and `dispose`. The camera is set in each case file.

## Coverage

- **Campus map today:** 54 water areas totalling 202,611 m² without their holes and 27 stream lines totalling 6,463 m across 34 tiles. These include Columbia Lake (119,514 m²), Silver Lake (24,939), Laurel Lake (7,514), Clair Lake (7,464), the Sediment Catchment Cell (3,938), three Stormwater Retention Ponds, Strauss Lake (2,393) and three Perimeter reflecting pools. Ten mapped street crossings lie over streams and all are bridged.
- **Waterloo:** 318 creek lines, 76,404 m, of which 117 lines and 12,957 m are intermittent; 187 water polygons; 83 stormwater facilities, of which 63 are wet, 16 dry and 4 impoundments.
- **Kitchener:** 466 reaches, 135,226 m, of which 342 are natural or mixed, 28 rehabilitated, 61 channelized and 31 concrete; 169 stormwater facilities; 125 other features, including the Grand River.
- **Total:** 211,630 m of creek gives about 105,815 stations, or 1.7 MB before compression, loaded by tile.

Features that describe the same water in two sources are merged when they overlap by more than half of the smaller one. The newer source keeps the outline and both source IDs are recorded. Dry facilities have a record with depth 0 and hold water only when a level owner fills them. Intermittent creeks have zero flow from 16 June to 15 September and a share of 0.02 otherwise (chosen, because no gauge covers them). Concrete channels use n = 0.015 and a flat bed.

There are no random variants. Bodies outside the loaded terrain are `pending` and become `ready` by themselves when their tiles arrive. The present ground covers about 3.6 km square, so city bodies outside it stay `pending` until a later item supplies terrain there.

## Art direction

Water is quiet, clear at the edge and dark green-brown with depth. The deep colour is linear RGB (0.025, 0.055, 0.045) for creeks and ponds. Lakes keep the present (0.025, 0.112, 0.139), so Silver Lake and Columbia Lake match (both chosen). The bed uses the material library's gravel for creeks and silt or soil for ponds, with no text or markings. The model to set beside it is the present Silver Lake with `silverMirror`, in clear light.

The campus worst case is all 34 creek tiles and every lake in view: about 51,150 water triangles plus shore rings, with a chosen limit of 80,000. The chosen limit is 12 draw calls, with bodies batched by look and tile group. One tiling normal map of 512 × 512 in BC5 or ASTC 4×4 with mipmaps takes 0.35 MB. The chosen limit for textures and records together is 2 MB.

## Milestones

```json
[
  {"title":"One query for every campus creek, pond and lake","goal":"Bake bed, level, flow and evidence for all 54 areas and 27 stream lines and answer waterAt, shore and section for any point, with the test tank and its controls."},
  {"title":"Water that lies in its bed and meets the shore","goal":"Cut the beds into the ground and draw a separate water surface with depth colour, a damp band and moving flow, replacing the painted water in every ready campus body."},
  {"title":"The player wades and swims by depth","goal":"Let the player walk into ready water, slow with depth, swim from 1.35 m, stand again at 1.25 m and be carried by the current, with Silver Lake unchanged."},
  {"title":"Objects float, drift downstream or sink","goal":"Apply buoyancy, drag and flow to every physics body in water, with sleep, waking, obstruction at solid bridges and safe cleanup."},
  {"title":"Cars that drive in float, flood and sink","goal":"Let cars ford shallow water and float, stall, fill and sink in deep water, with exits by wading or swimming and the wreck saved on the bed."},
  {"title":"Changing levels, ice and handover to later items","goal":"Move levels safely, grow and thaw ice from daily temperatures, carry people on thick ice and let one owner at a time claim level, flow, ice or look."},
  {"title":"All open water in Waterloo and Kitchener","goal":"Import and merge the municipal creek, pond, lake and river data for both cities, activate each body as its terrain loads and meet the budgets everywhere."}
]
```

## Acceptance checks

**Shared setup.** Use Ralph, Chrome with Metal, 1440 × 900 at pixel ratio 1 and the capture harness's 56° vertical field of view. Each case file sets `seed` 713, `when` `2026-10-06T13:00:00-04:00` and `sky` `Clear`, because replacing `Date.now` alone does not set game time. Call `waterLab.calm()`. Residents and traffic are frozen unless named. Wait for `waterLab` to report `ready` for the named bodies and for the capture harness to report the view ready. Never wait for a number of frames. Yaw 0 faces north, π/2 faces west, and a positive pitch looks down. Positions are (east, south) in metres. The observer is a `fixed` camera and ignores the player's aim. Tolerances are 0.02 m for heights, 0.02 m/s for speeds and 0.05 s for times unless stated.

The expected numbers were worked out from the map data, the elevation grid and the rules above. The poses and observer views of checks 2, 3, 6, 8, 9, 13, 14, 16 and 17 were visited in the running game at revision `d59661e5`: each stands on the ground or deck and shows its water. A spruce covers part of the creek to the left of check 2's pose. Today a wall stops the player 4.66 m from that pose and 1.62 m from check 8's.

1. **Milestone 1, creek numbers.** Call `waterAt(−203.66, 16.01)`. The gauge value is 0.171 + 0.207 × 20.5417 / 30 = 0.3127 m³/s and the reach takes 0.875 of it, 0.2736. Expect bed −2.132, surface −2.132 + 0.199 = −1.933, depth 0.199, speed 0.415 and flow (0.135, 0.392), which is 0.415 × (0.3259, 0.9454). The wet width is 5.83 m. At 1.672 m to the side, expect depth 0.133 and speed 0.318.
2. **Milestone 1, player view.** Place the player at (−196.10, 13.40), yaw 1.9029, pitch 0.31, and turn on the lab's query overlay. It draws the edge, depth and flow arrows on today's painted water. The creek lies ahead with its centre 8.0 m away and every arrow within 6 m points to the left, downstream. No arrow points up a bank.
3. **Milestone 1, wide view.** Put the observer at (−1169, −360), 600 m above the lake, looking straight down with north up, overlay on. The lake is 531 m from north to south and the view covers 2 × 600 × tan 28° = 638 m. Columbia Lake's outline matches the painted lake within 2 m along the whole shore, the deepest marker is at (−1080.1, −510.8) within 4 m and reads 4.0 m. The island hole near (−1008, −414) reports no water.
4. **Milestone 1, edge case.** Run the bake report. It lists 54 areas, 27 lines, one rising channel (the known reach), the three known pairs that share an edge, each with the larger body answering, no overlaps, and covered sections on the campus reach at stations 100 to 106 m and 326 to 332 m within 4 m. Stations 222 to 297 m are open. At (−200.64, 188.73), on the bridge deck, `waterAt` with y = −1.07 returns `undefined`. The same call without y returns the creek with status `covered`. A point in an unloaded tile returns `pending` with undefined depth.
5. **Milestone 2, player view.** Use the pose of check 2 with the overlay off. The surface line is at −1.933 ± 0.02 and the bed is visible at the near edge. In the middle, water opacity is 1 − e^(−3 × 0.199) = 0.45 ± 0.03, read from the material's debug output. The damp band is present and ends 0.15 m above the water. No blue paint remains on the bank.
6. **Milestone 2, wide view.** Put the observer at (−950, −480), just inside the east shore, at y = 14.6, 12 m above the water, yaw π/2, pitch 0.2. The lake reaches its shore without a gap, a floating edge or a triangle of land showing through beyond 1 m from the shoreline. Move the observer 200 m back along the same line of sight, to (−754, −480) at y = 54.3. For every tile loaded in both views, the mesh revision and triangle count are identical.
7. **Milestone 2, edge case.** Call `failMesh` once for the tile holding (−203.66, 16.01), then load it. The page still loads, the cut bed shows painted water, and the wall stays, with no hole. After 5 s the second attempt draws the water and the body becomes `ready` on that frame. Then drop the tile during loading, and expect zero remaining buffers from the late result. In a node test, damage one byte of the bed file: `Plan` is built, no bed is cut and every body is `failed`. Run `pack.mjs` and start the streamed game: no `Missing height query` appears. The foot bridge at (−200.64, 188.73) still has its deck at −1.07 ± 0.02.
8. **Milestone 3, player view.** Start at (−968, −509.2), yaw π/2, pitch 0.2, and hold forward at walking pace. The shore is at x = −969.6. Depth is 0.39 m at 10 m from it, 0.80 at 20 m, 1.19 at 30 m and 1.60 at 40 m. `swimStarted` fires once, 33.9 m from shore at x = −1003.5 ± 0.7, after 25.8 ± 1.0 s. That time is distance divided by walking pace times the pace factor, summed along the line. Hold back until standing: `swimEnded` fires at x = −1001.1 ± 0.7.
9. **Milestone 3, wide view.** Repeat check 8 with running and the observer at (−985, −495), 6 m above the water, yaw 0.9, pitch 0.25. Swimming starts after 8.6 ± 0.5 s. The body stays connected to the surface, the feet touch the bed until the change, and the change takes 0.2 s without a jump in height above 0.05 m in one frame.
10. **Milestone 3, creek crossing.** From (−196.10, 13.40), yaw 1.9029, hold forward at walking pace for 16 m, with the depth never over 0.22 m. The crossing takes 8.3 ± 0.4 s, `swimStarted` never fires, and the speed 0.5 s after `waterLeft` is 1.93 ± 0.02 m/s.
11. **Milestone 3, edge case.** In a tank 1.5 m deep and 20 m long with a current of 1.0 m/s along it, place a swimmer with no input for 5 s. They move 5.0 ± 0.3 m downstream after reaching the current's speed. At depth 1.30 m, approached from land and from deep water, the player stays wading and stays swimming in turn, with no change of state in 10 s. In Silver Lake at (1087.094, 376.925) the existing park-lake test passes with its old values.
12. **Milestone 4, tank.** Place the 8 kg sphere at rest at its floating height in a 2 m deep tank. At 0.415 m/s, expect 0.281 ± 0.01 m/s after 5 s and 2.52 ± 0.05 m after 10 s. At 1.067 m/s, expect 8.23 ± 0.15 m after 10 s. Its bottom sits 0.127 ± 0.005 m below the surface. A 40 kg sphere of the same size, whose density is 40 / 0.0335 = 1,194 kg/m³, reaches the bed and stays there.
13. **Milestone 4, player view.** Stand at (−194.47, 18.13), yaw 1.9029, pitch 0.31, and place the sphere at (−201.54, 22.16), left of the player's shoulder. It drifts to the left. After 10 s its travel matches the sum of the recorded `waterAt` flow along its path, put through the drag rule, within 5 percent, and it is still between the wet edges.
14. **Milestone 4, wide view and edge case.** Put the observer at (−190, 180), 5 m above the ground, looking at the bridge at (−200.64, 188.73). Release the sphere 10 m upstream along `flowLine`. It stops against the upstream side of the uncut strip, does not pass through or climb onto the deck, and sleeps. Raise the lab level by 10 mm and it wakes. Restart the feature host, which clears test spheres, and place one at the last recorded pose: it stays within 0.01 m and no `splash` fires.
15. **Milestone 5, flooding.** Use `waterLab.place` to put the player's real sedan level and at rest at (−1020, −509.2), where the depth is about 2.03 m, with its tyres 0.375 m below the surface. It floats within 0.03 m of that height. The engine stops at 20 ± 4 s. Water inside reaches 3.74 m³ at 61 ± 3 s and 7.68 m³ at 125 ± 6 s. It then rests on the bed with its roof 2.03 − 1.49 = 0.54 ± 0.15 m under.
16. **Milestone 5, player view.** Start the player's sedan at (−955, −509.2), yaw π/2, at 5 m/s with full throttle, in the normal driving camera. The car enters without a stop at the shoreline. The wheels carry less than 5 percent of its weight once it is in 0.45 m of water, and `carAfloat` fires once. Press the exit action 5 s after that. The player is beside the car, swimming if the depth is over 1.25 m and standing otherwise, and never inside the hull.
17. **Milestone 5, wide view.** Record check 16 from (−985, −490), 8 m above the water, yaw 0.6, pitch 0.3. The hull tips and settles without a vertical jump above 0.1 m in one frame. No water is drawn above the window line inside the cabin before the flooded volume reaches it.
18. **Milestone 5, edge cases.** Drive a hatch at 3 m/s through a tank 0.18 m deep: it crosses and its engine keeps running. Repeat check 15 with no exit: the player is at the surface within 0.5 s of `carSubmerged` with unchanged health. Save and reload with that real car, since lab cars are never saved: the wreck is within 0.05 m of its saved pose and holds the same volume.
19. **Milestone 6, ice numbers and player view.** Feed `freezing` 20 days at −5 °C. F is 100 and still ice is 2.0 × √100 = 20 cm. The player walks from (−968, −509.2) onto Columbia Lake at normal pace, 1.7 cm above the open-water level, with no `waterEntered`. Add 5 days at +4 °C: 20 − 0.5 × 20 = 10 cm, and with the player over 60 m away the lake opens. At 13 cm while thawing it is still solid.
20. **Milestone 6, wide view.** Use the observer of check 6 with 20 cm of ice. The whole lake is pale and still. From the pose of check 2, on 6 October's flow, the middle of the creek moves at 0.415 m/s, above 0.30, and is open.
21. **Milestone 6, edge cases.** Hold the player on the lake while the ice falls to 10 cm: the surface stays solid. Skip a day: the lake opens and the player stands on the nearest bank. Lower Columbia Lake by 0.5 m to 2.07 with the player on the shore: the surface falls at no more than 0.05 m/s and takes at least 10 s. A second claim on `level` is refused and names the first holder. A target of 100 m is clamped to bankfull.
22. **Milestone 7, map data.** Run the city bake report. Its inputs are 318 Waterloo lines (76,404 m), 187 polygons and 83 facilities, and 466 Kitchener reaches (135,226 m), 169 facilities and 125 features, or the current counts with the new download date. Every input is `ready`, `pending`, dry or merged, and none is missing. Every inferred value is labelled. The Grand River has a median mean depth of 0.42 to 0.45 m where the inferred width of 70 m applies.
23. **Milestone 7, player and wide views.** For five bodies in each city chosen by the report as the first of each kind with loaded terrain, take one player view from the nearest standable shore point, facing the water at pitch 0.31, and one observer view 40 m above it, looking straight down. The surface meets the ground on all sides. Bodies whose terrain is not loaded are listed as pending and do not fail the check.
24. **Milestone 7, edge case.** Load a pending tile inside the present ground while the player is moving toward its water. The page publishes its cut ground and its water mesh in one frame, and the body becomes ready. A failed record leaves painted water and a wall, and all other bodies keep working.
25. **Performance, milestones 2, 5 and 7.** Run this on an ordinary `?qa` page, because the capture harness replaces `performance.now` with its own tick time. Use the view of check 6, then the pose of check 2. In each, time `walk.render()` followed by a one-pixel readback with `performance.now`, 5 warm-up and 20 measured frames, and take sorted samples 10 and 19. Compare with `waterLab.enabled(false)` in the same view. The added time is at most 1.0 ms at sample 10 and 1.5 ms at sample 19. With 40 floating spheres and 4 floating cars, the added time per physics step is at most 0.25 ms. One million queries on the campus average under 2 µs. The limits are chosen from a 16.7 ms frame. Today's painted water, measured this way on another Mac, takes 7.9 and 8.4 ms at check 6 and 22.3 and 22.7 ms at check 2, so record the disabled figures on Ralph first. Water adds at most 80,000 triangles, 12 draw calls and 2 MB.

**Values to confirm by feel in the running game:** the wading curve, the 1.35 and 1.25 m depths, the 0.2 s blend, the current push, the engine and flooding times, the two water colours and κ, the damp band, and the 0.05 m/s level rate.

## Out of scope

- Swim strokes, dives, breath, climbing out and mud: `surface-swimming`, `diving-and-breath`, `water-entry-and-exit` and `wading-and-mud`.
- Underwater view and sound: `waterline-camera` and `underwater-and-swimming-audio`.
- Rain rings, wind waves, foam and sprays: `water-surface-weather` and `water-spray-and-splash-effects`.
- Floods, drawdown and draining schedules: `seasonal-water-levels`. Weir and dam structures: `dams-and-weirs`.
- Ice appearance, cracks, breaking and rescue: `lake-and-pond-ice` and `falling-through-ice`.
- Window, door and electrical behaviour, towing and recovery of sunken cars: `vehicles-in-water`.
- Boats and docks: `small-watercraft` and `shorelines-and-docks`.
- Bank plants, reeds and the detailed look of each named water: their own place items.
- Puddles and wet roads: `surface-weather-layer`.
