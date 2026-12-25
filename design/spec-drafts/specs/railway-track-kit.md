# Railway track kit

## Summary

Every railway track in the game is built from one set of parts with one gauge, one rail height and one contact surface. It holds tee and grooved rail, concrete and timber ties, plates and clips, jointed and welded rail, ballast, street track, switches, frogs, guard rails, gauntlets and buffer stops. The two existing ION tracks are rebuilt with it, including three gauntlets, two crossovers and one freight turnout that are missing or simplified today. Train wheels touch the rail head at each axle instead of sinking 23 mm into it. The ground is shaped to the track, so ballast sits in its bed and street rails lie level with the road. An assignment table covers all 246 active track segments mapped in the region.

## References

No video was watched. Numbers called computed come from the project's track, terrain and cover code run in Node. The places were visited in the game at d59661e5.

- [Wirth Rail 115RE data sheet](https://wirthrail.com/wp-content/uploads/2024/06/115RE-TR57.pdf), filed June 2024. Take every tee rail dimension.
- [ArcelorMittal 59R2 grooved rail](https://rails.arcelormittal.com/types-rails/tram-rails/tram-grooved-rails/rail-59r2-ri59n), undated, read on 23 December 2026 as a search summary only. Take the grooved section: height 180, base 180, head 113, running head 55.80, groove 42.50 and web 12 mm.
- [GO Transit Track Standards RC-0506-02TRK](https://assets.metrolinx.com/image/upload/Documents/Engineering/GO_Transit_Track_Standards_Revision_01.pdf), May 2018, marked superseded. Take tie spacing, ballast shoulders, spikes, clips, joints, turnout numbers, bridge guard rails and frog flangeway depth.
- [Transport Canada Rules Respecting Track Safety](https://www.railcan.ca/wp-content/uploads/2017/05/Rules-Respecting-Track-Safety-Dec-15-2021.pdf), 15 December 2021. Take the minimum guard check gauge for each class.
- [Harmer Steel catalogue, page 53](https://www.harmersteel.com/v2/wp-content/themes/kayjayone/catalog/53.pdf), 2014. Take timber tie sizes and the switch point length, lead and tie count for No. 6, 8 and 10 turnouts.
- [Sound Transit standard drawings](https://www.soundtransit.org/sites/default/files/documents/civil-track-structural-standard-drawings-202403.pdf), March 2024. Take the 2 1/2 inch groove formed beside 115RE in a street slab.
- [PATH concrete tie specification](https://www.panynj.gov/content/dam/port-authority/pdfs/goods-and-services-pdfs/BIDDOC_60932.pdf), undated, partly read. Take the 1:40 inward rail seat.
- [ION King Street crossover under construction](https://transittoronto.ca/photos/images/grt-king-crossover-20170114.jpg), 14 January 2017. It shows that ION street track is booted tee rail with concrete cast level with the head.
- [Seagram gauntlet](https://transittoronto.ca/photos/images/grt-seagram-gauntlet-20160820.jpg), 20 August 2016. Match the gauntlet to it: four rails on long pale ties, points at both ends, no frog, ducts and dark stone nearly level with the ties.
- [University station southbound track](https://transittoronto.ca/photos/images/grt-uw-station-sb-20170115.jpg), 15 January 2017. Four rails beside the platform, brown rail sides and paving level with the rail.
- [Waterloo Spur and ION track in snow](https://transittoronto.ca/photos/images/grt-waterloo-spur-prow-20170204.jpg), 4 February 2017. Take the ducts and the brown rail sides on a ballasted curve.
- [ION at Queen station](https://transittoronto.ca/photos/images/grt-ion-queen-stn-20190710.jpg), 10 July 2019. Street rails are thin dark lines level with pale concrete.
- [Sean Marshall on ION](https://seanmarshall.ca/2026/01/19/ion-an-ontario-lrt-that-somehow-works/), 19 January 2026. The newest evidence: wide dark grooves in jointed brown-grey concrete.
- [Ion rapid transit](https://en.wikipedia.org/wiki/Ion_rapid_transit), [Waterloo Spur](https://en.wikipedia.org/wiki/Waterloo_Spur_Line) and [Gauntlet track](https://en.wikipedia.org/wiki/Gauntlet_track), read on 23 December 2026. They give the 1,435 mm gauge, freight running from 23:00 to 05:00, and about one extra foot of gauntlet clearance.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) through Overpass, snapshot 2026-12-24T05:05:36Z, box 43.36 to 43.54 north and 80.63 to 80.37 west.

No dated photograph of the Kitchener main line, the Huron Park Spur or timber-tied Waterloo Spur track was found. Infer their appearance from the GO standards and label it "inferred" until the item that owns each line supplies a photograph.

## Player experience

I step from the bank beside the campus ION line onto grey crushed stone. Two rails run ahead on pale concrete ties. Each has a brown web, a foot held by clips, and a thin bright band where wheels run. The stones lie just below the tie tops and spill into the grass. My feet rise over each rail and never sink into it.

At a station I see four rails on longer ties. The extra pair slides out over 12 m, runs past the platform and slides back, so freight cars clear the platform. There is no frog.

At Caroline Street the stone ends at a clean concrete edge. The rails continue in the road with a dark slot beside each one. The road is level with the steel. When a train passes, each wheel sits on the bright band through the curve and into the street.

On a freight siding, dark timber ties lie closer together, steel plates and spikes hold browner rails, and a bolted joint appears every 11.887 m. The siding ends at a steel bumping post.

A bad version has flat ribbon rails, a kink every 4 m, wheels cutting into the head, ties floating over stone, or stone that repeats like wallpaper.

The player takes no new action.

## Behaviour and numbers

### Datum and gauge

Heights are measured from TOR, the top of rail, on the track centre line. A track point is `q` from `Track.sample(d)` in `src/rail-line.ts`. Set TOR = `q.y` + 0.003 m.

The reason is the train. `wheels` in `src/light-rail.ts` puts a wheel of radius 0.278 m with its centre at 0.281 m, so the tread bottom is at 0.281 − 0.278 = 0.003 m above `q.y`. The drawn head is at 0.136 − 0.110 = 0.026 m, so wheels sink 0.023 m today. The 15-sided tyre has no vertex at its lowest point, so its drawn bottom is really 0.0045 m above `q.y`. Rebuild the tyre with 16 sides, which puts a vertex exactly at 0.003 m. Lower the rail by 0.023 m. Raising the train would break the 0.01 m platform step limit in `tests/ion-crossing.test.mjs`.

Gauge is 1.435 m between the inner faces of the two heads, measured 0.016 m below TOR. The gauge drawn today is 2 × (0.751 − 0.0365) = 1.429 m. With a head 0.06906 m wide, each head centre is 1.435 / 2 + 0.06906 / 2 = 0.75203 m from the track centre. The gauge is constant in curves. Its tolerance is 0.001 m.

### Rail sections

| Property | 115RE tee rail | 59R2 grooved rail |
|---|---|---|
| Height | 0.16828 m | 0.180 m |
| Base width | 0.13970 m | 0.180 m |
| Head width | 0.06906 m | 0.113 m overall, 0.0558 m running |
| Web | 0.01588 m | 0.012 m |
| Groove | formed beside it in the street | 0.0425 m wide, 0.047 m deep (depth chosen for a common tram flange) |
| Head depth | 0.04286 m | 0.047 m (chosen to match the groove) |
| Base depth | 0.02858 m | 0.012 m at the edge (chosen as the web width) |
| Mass | 56.80 kg/m | 59 kg/m, from its name |

The 115RE head has corner radii of 14.29 and 9.53 mm and a side slope of 1:40. The full section has 26 outline points, the middle section 16 and the far section 8 (chosen to keep the corner radius within 1 mm in the full section).

Use 115RE for all tee rail. On freight lines it is chosen, to keep one height across every joint.

On concrete ties and canted plates the rail leans 1:40 inward, which is 1.432 degrees. It turns about the point where the wheel meets the head, so TOR and gauge do not move. The base centre moves outward by 0.16828 / 40 = 0.0042 m, to 0.756 m. Rails stand upright in streets, turnouts and gauntlet ends. Ease between the two over 6 m (chosen so the twist is not visible).

The bright running band is 0.045 m wide and centred on the head (chosen). The rest of the rail is brown.

### Path

`Track` divides its line into chords of up to 4.391 m. Over any 20 m the tightest curve has a mean radius of 33 m, at South 2803.5. The sharpest joint, computed, turns 11.9 degrees at South 2813.24, (1368.2, 645.2).

Keep the points, `metres`, `heights` and the public methods of `Track`. Change only the horizontal position and heading that `sample` returns near a bend. A bend is a point where the chords turn by more than 0.5 degrees. The two tracks have 59 and 49.

Many points lie between bends on one straight mapped line, so a curve through every point would swing out and back. Computed, a Hermite curve with averaged tangents reverses its bending 120 and 97 times. So round each bend instead. Its leg `h` is the shorter of its two sides, where a side is the whole chord if the chord's other end is straight and half the chord if it is another bend. From `h` before the bend to `h` after it, follow the quadratic curve whose control point is the bend. Everywhere else keep the chord. Compute `h` for every point in the constructor and slice it in `section` with `metres`, because one extra chord cannot show the next bend.

Neighbouring curves meet on a chord with the same direction, and the line never bends the wrong way. It passes inside a bend that turns by φ by h × sin(φ / 2) / 2, at most 0.143 m southbound at 2813.24 and 0.148 m northbound at 2911.50. The smallest radius is h × cos²(φ / 2) / sin(φ / 2) = 2.756 × 0.9892 / 0.1037 = 26.3 m. A curve is at most 0.6 percent shorter than its two legs, so the distance scale stays. Heights stay linear between points. `nearest` keeps using the straight chords, so its distance can differ slightly from the curve.

The rail mesh divides each curve until neighbouring faces turn by no more than 0.5 degrees. At 26.3 m radius that is one face each 0.229 m. A straight chord is one face. Rules below that depend on a curve's radius use the mean over the 20 m around the point (chosen).

### Ballasted track

Depths are below TOR.

| Layer | Concrete tie | Timber tie |
|---|---|---|
| Rail height | 0.1683 m | 0.1683 m |
| Pad or plate under the rail | 0.0065 m pad | 0.0190 m plate (chosen, 3/4 inch) |
| Tie top at the rail | 0.1748 m | 0.1873 m |
| Ballast top | 0.1998 m | 0.2123 m |

Ballast is 0.025 m below the tie top (chosen from the Seagram photograph).

**Concrete tie.** It is 2.515 m long, 0.222 m wide on top, 0.264 m wide at the bottom, 0.216 m deep at the rail seat and 0.171 m deep in the middle. The top width is the existing game value and the bottom width is chosen. Each rail has two spring clips, two insulators and one pad.

**Concrete tie pitch.** ION uses 0.661 m, the existing game value, labelled inferred. Other concrete track uses 0.609 m, and 0.508 m on curves under 300 m radius, both from the GO standard. The 300 m limit is chosen.

**Timber tie.** It is 2.591 m long, 0.229 m wide and 0.178 m deep, the 8 ft 6 in by 9 by 7 inch size in the Harmer catalogue. Pitch is 0.533 m, chosen between the GO sharp-curve value of 0.457 m and its concrete value of 0.609 m. On curves under 300 m radius use a 2.743 m tie at 0.457 m pitch. Each tie turns by a random angle up to 1.5 degrees and shifts along its length by up to 0.025 m (chosen).

**Tie plate.** It is 0.356 m by 0.197 m, inclined 1:40, with four 6 inch cut spikes (chosen). Spike heads stand 0.012 m above the rail foot.

**Bays at a slab.** As `sleepers` does now, the end tie clears a crossing slab by 0.050 m at its nearest corner, and the remaining bays stretch evenly to fit. Bays between crossings start at whole multiples of the pitch from the line origin, so separately built pages agree.

**Ballast profile.** The top is flat out to a half width `s`. Beyond `s` it falls at 2 horizontal to 1 vertical until it meets the ground. For welded rail `s` is half the tie plus 0.305 m, which is 1.2575 + 0.305 = 1.5625 m on concrete. For jointed timber track it is 1.2955 + 0.152 = 1.4475 m. The current ION beds are wider. Keep their traced outer edges of 2.82 m, or 2.75 m beside the service walk, and their inner edges as `rails` computes them now, including the pale centre strip. The kit minimum applies wherever a traced edge is absent. In the ground rules below, `s` is the edge actually drawn on that side.

Stones are 25 to 64 mm across. At most one loose stone lies on a tie top for each 4 ties, and six lie on each metre of shoulder (all chosen).

### Ground under the track

Terrain is about 0.11 m below `q.y` along the line, which is 0.113 m below TOR. The ballast top is 0.1998 m below TOR, so the ground must drop by about 0.087 m. Terrain also rises as much as 0.131 m above `q.y` within 2.8 m of the northbound centre line.

Add one `Grade` that handles both tracks. For each point it applies the bed rule first and the street rule to that result.

- **Bed rule.** For lateral distance `v`, the limit is P = ballast top − 0.020 m for |v| ≤ s, and P = ballast top − 0.020 + (|v| − s) / 2 beyond it. The result is the lowest of the terrain and the P of each ballasted track. The deepest computed cut is 0.353 m, at North 22, and every cut closes within 1.30 m of `s`. The rule stops 1.5 m past `s`. Where terrain is below P the ground stays put and the ballast slope reaches down to it.
- **Street rule.** Each embedded track wants the height T = TOR − 0.012 m with weight w = `smooth(4.0, 1.5, |v|)`. The target is Σ(w × T) / Σw and the result moves from the ground to the target by the larger w. The road is the terrain itself, coloured by the cover map, so it ends 0.005 m below the slab top (chosen so the faces do not flicker). The computed lift is 0.094 to 0.107 m, with a steepest slope of 1.5 × 0.107 / 2.5 = 6.4 percent.
- **Slab ends.** The change from bed to street takes the first 1.0 m inside the slab end (chosen), hidden under the slab. Where no crossing slab spans the bed, widen the kit slab to both bed edges for that metre.
- Transit Plaza and Engineering 5 keep their own floors from `plazaFloor` and `exteriorFloor`. The street rule does not apply there.
- Skip bridges and mapped streams, easing over 1.0 m. `Physics` does not exist yet when `Plan` grades, so read the stream shapes from the campus data. Computed, a stream lies within 4 m of the tracks at South 2346 to 2372 and North 2344 to 2368. The build report lists each skipped length.

Set `fine` to 4 facets per 2 m cell for the bed and 2 for the street (chosen, giving 0.5 m and 1 m facets).

Rail height must never read this grade, or each load would lower the track again. Add an optional `track:true` flag to `Grade` and a method `Ground.formation(x, z)` that applies every grade except flagged ones. `Track` reads `formation` instead of `at`. In the `Plan` constructor, `src/layout.ts` line 124, call `terrain.grade` with today's list, build two `Track` objects, then call it again with that list plus the track grade. Two calls are needed because `grade` clears the old list. Every later `new Track(data, plan.terrain, south)` then keeps its current heights. No existing grade moves ground within 4 m of a track (computed).

`Ground.grade` tests up to 81 points in every cell of a box. A Node prototype that tested only blocks near track took about 3 s, too slow for start-up. Give `Grade` an optional `cells` list and let `grade` use it instead of the scan. The prototype found 11,144 cells of 2 m. Measure the start-up time before and after.

`tools/build.mjs` runs `legacy()` in `tools/things/world-streaming/queries.mjs`, which builds `Plan`, `Physics` and the rails in Node and records each `raw` and `surface` read for the first boot. New height or cover reads must go through those two methods during that construction, or `LocalGround` throws `Missing height query` or `Missing cover query` and the game does not start.

Mast feet, side poles and fence posts read `terrain.at` in `src/rail-bed.ts` and will follow the new ground. Extend their footings to reach it and keep all heights above the foot.

### Street track

The default is booted 115RE. From the gauge face inward there is a groove 0.0635 m wide and 0.050 m deep. The width comes from the Sound Transit drawing and the depth is chosen. A black rubber boot edge 0.012 m wide shows on both sides of the head (chosen from the photograph). Its top is 0.007 m below TOR.

The slab top is 0.007 m below TOR, equal to the existing slab at `q.y` − 0.004 m. The track slab is 2.60 m wide (chosen) with a saw-cut joint each 4.5 m (chosen). At crossings the crossing's own slab replaces it. `marking` in `src/streets.ts` lifts paint up to 0.024 m, which would cover the rail. Within 1.5 m of embedded track, limit its lift to 0.008 m above the ground. Paint then lies 0.004 m below TOR. Cut it out over each head, boot and groove.

At Engineering 5 the stair slab is 0.009 m above `q.y`, or 0.006 m above TOR. Keep the existing 0.262 m wide dark channel there. It spans 0.620 to 0.882 m from the centre, and the tyre spans 0.649 to 0.841 m, so no wheel touches the slab. The channel surface is 0.007 m below TOR.

59R2 is a complete second section with the same TOR and gauge. No dated photograph shows it here, so it appears only through the test control. A joint between 115RE and 59R2 is a 0.60 m cast transition (chosen) with a continuous head and groove.

Track is embedded when it lies in a listed crossing or in a listed street stretch. The only street stretch is the southbound track with x > 1362, as in `rails` now. Do not derive this from the cover map. Its code 2 means rail bed or gravel (`#ad00a2` in `tools/surfaces.mjs`) and lies under both rails along almost the whole route. Asphalt is code 5. The northbound track east of the Caroline Street crossing lies on code 2 between strips of grass, so it stays ballasted.

### Gauntlet track

A gauntlet is a second pair of rails on the same ties, shifted 0.386 m away from the platform. This is the existing game value and it is inferred. Nine mapped points along the gauntlets average 3.528 / 9 = 0.392 m on that side. The four head centres are at −0.752, −0.366, +0.752 and +1.138 m. The closest rail bases are 0.386 − 0.1397 = 0.246 m apart.

Ties are 2.515 + 0.386 = 2.901 m long and their centres are shifted 0.193 m to the same side.

| Gauntlet, southbound track | Start d | End d | Length |
|---|---|---|---|
| Research and Technology | 81.92 m | 184.49 m | 102.57 m |
| University of Waterloo | 1,078.12 m | 1,181.29 m | 103.17 m |
| Laurier – Waterloo Park | 1,797.68 m | 1,918.64 m | 120.96 m |

These are the mapped switches. The current code uses the platform half length plus 11 m, omits the first gauntlet and starts Laurier's about 20 m late. The game has no Research and Technology station, so that gauntlet is plain track. From each switch the shift is 0.386 × smooth(0, 12, distance) m. Two blades 3.353 m long form the end. There the shift is 0.386 × (3 × 0.2794² − 2 × 0.2794³) = 0.0736 m, wider than the 0.0691 m head, so a full rail can begin. There is no frog.

### Turnouts and crossings

| Frog number | Angle | Blade | Lead | Entry slope α | Curve β per metre | Curve radius | Ties |
|---|---|---|---|---|---|---|---|
| 6 | 9.527° | 3.353 m | 14.478 m | 0.0304 | 0.00475 | 105 m | 41 |
| 8 | 7.153° | 5.029 m | 20.726 m | 0.0130 | 0.00271 | 184 m | 57 |
| 10 | 5.725° | 5.029 m | 24.003 m | 0.0193 | 0.00169 | 297 m | 68 |
| 12 | 4.772° | 6.706 m (chosen) | 27.280 m (chosen) | 0.0217 | 0.00113 | 442 m | 79 (chosen) |

The angle is 2 × atan(1 / (2N)). No. 6, 8 and 10 come from Harmer. The No. 12 lead is 24.003 + 3.277 = 27.280 m.

The diverging track's offset at distance `u` from the blade tip is α × u + β × u². It reaches 1.435 m at the frog with the frog's own slope. For No. 8 that is 0.0130 × 20.726 + 0.00271 × 20.726² = 1.434 m. Store the coefficients at full precision. Past the frog the track is straight for 3 m and then eases onto the mapped line over 6 m (chosen).

- Blades are 0.0032 m wide at the tip (chosen, 1/8 inch). The open blade stands 0.121 m from its stock rail (chosen, 4 3/4 inch).
- The frog flangeway is 0.0476 m wide and 0.048 m deep (chosen, 1 7/8 inch). A guard rail 3.962 m long (chosen, 13 ft) faces each frog with the same gap. Guard check gauge is 1.435 − 0.0476 = 1.3874 m, above the 1.3843 m Class 5 minimum. Guard face gauge is 1.435 − 0.0952 = 1.3398 m, below the 1.349 m maximum.
- The tread crosses the frog gap without dropping, because a tyre 0.192 m wide always rests on the wing rail or the point.
- Long ties grow in 0.305 m steps from the normal length to 4.877 m. They sit at 0.356 m pitch under the blades (14 inches, from the Sound Transit drawing). Under the rest of the turnout they are spaced evenly to reach the tie count in the table.
- A diamond has two end frogs and two centre frogs at the mapped crossing angle, with guard rails at each.

No source gives frog numbers. Every assignment is labelled inferred and follows this order.

1. For a crossover between tracks `t` metres apart, compute 2 × lead + (t − 2.870) × N for each N. Pick the N nearest the mapped length. If two differ by less than 0.5 m, pick the smaller N. Centre the crossover on the mapped middle.
2. For a single turnout with at least 40 m of mapped diverging line, pick the N with the smallest root mean square offset from the line over its first 40 m.
3. Otherwise use No. 6 on light rail, No. 8 in freight yards and industrial spurs, and No. 12 on main lines. All three are chosen.

At the Erb and Caroline approach the tracks are about 5.36 m apart. No. 6 gives 28.956 + 2.49 × 6 = 43.90 m and No. 8 gives 41.452 + 19.92 = 61.37 m. The mapped length is 46.70 m, so it is No. 6 and each end moves inward 1.40 m. For the crossover from (1160.7, 573.7) to (1109.3, 564.3), 52.19 m long with about 5.3 m between tracks, No. 6 gives 43.54 m and No. 8 gives 60.89 m. The differences, 8.65 and 8.70 m, are within 0.5 m, so it is No. 6 and each end moves 4.33 m. An end may move at most 5 m. A larger move is a build error naming the crossover.

### Guard rails

- Heavy rail bridges carry two inner tee rails whose near faces are 0.254 m from the running rails (chosen, 10 inches). They extend 2.5 m past each end, converge to a point over that length, and have two spikes per tie and no plates. Extension and fastening follow the GO standard.
- Ballasted curves under 100 m radius carry a restraining rail along the inner running rail with a 0.050 m gap. The gap is from the GO range and the 100 m limit is chosen.
- ION bridges get no inner guard rails until a dated photograph shows them.

### Rail joints

Welded rail has no visible joint and is used on ION and on the main lines. Jointed rail is used on the Waterloo Spur, industrial spurs and freight yards. Lengths are 11.887 m (39 ft, chosen). Joints on the two rails are staggered by half a length, 5.944 m. Each has a 0.005 m gap and a pair of six-hole bars 0.914 m long (gap and length chosen). 

### Buffer stops

| Variant | Use | Size |
|---|---|---|
| Bumping post | Freight and passenger ends | Steel A-frame bolted to both rails, 2.6 m long, face centre 0.876 m above TOR, face 0.60 m wide |
| Light rail frame | ION ends | Steel frame 1.8 m long, beam 1.6 m wide and 0.25 m deep, centre 0.55 m above TOR |
| Wheel stops | Yard tracks | Two curved castings, 0.45 m long and 0.30 m high |

The post face is at standard North American coupler height. Other sizes are chosen. The rail ends 0.50 m behind the stop. Wheel stops appear only on yard tracks.

### Wheels on the rail

`centre` in `src/transit.ts` blends three track samples for each body. Computed with it, today's wheels stand up to 0.020 m off the track in height (North 1039.5) and 0.19 m off to the side (South 2803).

Separate the three trucks from their bodies in `src/light-rail.ts`. Place each truck from the track positions of its two axles, 0.815 m either side of its centre. The body keeps its current placement. The trucks join the train's group, so `Lrv.step` still hides them beyond 288 m. The tyre covers 0.649 to 0.841 m from the centre and the head covers 0.7175 to 0.7866 m, so the head stays under the tyre with at least 0.054 m to spare.

### Walking and driving over track

The walking surface is the tie top between the outer edges of the ties. Within 0.35 m of a rail centre it rises with `smooth` to TOR. A foot climbs 0.175 m in 0.35 / 1.93 = 0.18 s at the game's walking speed. The steepest slope is 1.5 × 0.175 / 0.35 = 0.75, or 36.9 degrees, under the controller's 40-degree limit, and the rise is under its 0.2 m step limit. Between gauntlet rails the higher rise wins. On rubber platform panels the surface is the panel top at `q.y` − 0.006 m. Beyond the ties it follows the ballast top and slope. On embedded track it is the road or slab. The groove does not lower a foot.

Rails and ties do not block a walker or a vehicle. Walkers and bicycles read `Physics.height`, so they get this surface. Cars in `src/traffic.ts` read the compiled terrain, so they ride the graded road 0.005 m below the slab. Buffer stops block both through `physics.outdoor`.

## States and edge cases

**Loading.** Three places build track and cannot wait for a download: the Node build step, `bind()` in `src/things/world-streaming/local.ts` before features start, and `railPage`. So bundle the piece geometry as plain modules and build every page synchronously in plain colours. Textured finishes load afterwards and replace the plain ones in one step. If a finish fails, the page keeps its plain colours and `trackFailed` names the asset. Retry after 2 s, 8 s and 30 s (chosen), and then on the next visit. Number each attempt and dispose a late result from an old one.

**Failures.** Catch every asset error inside the kit. A provider that throws in `stage` fails the whole destination, and a feature that throws in `setup` stops every feature and the map. A bad line, family or turnout is a build error and never a start-up error. `lay` rejects an unknown family or stop by throwing in the build and in tests.

**Page joins.** Ties, joints and stones are numbered from the line origin. The page containing a part's centre is its one owner. Rail ends at a page border share the same computed points.

**Joins between families.** Where concrete meets timber, the rail stays continuous, five timber ties at 0.508 m pitch follow the last concrete tie, and the ballast top eases by 0.0125 m over 3 m (all chosen). Where ballast meets a slab, the slab shows a vertical concrete face down to the ballast.

**Switch position.** Each turnout has a state from 0 for the main route to 1 for the diverging route, and starts at 0. This item only draws the blades. At gauntlet ends 1 means the freight rails.

**Missing or conflicting data.** A line without a family uses the assignment rule and is reported. A gauge tag other than 1435 is a build error. A turnout whose curve would overlap another turnout is a build error naming both. A mapped line shorter than one tie pitch is reported and draws rail without ties.

**Damage.** Rails, ties, clips, plates, ballast, slabs and stops are separate parts. Until the [damage model](damage-model.md) supplies a rule for them, they cannot be broken. Removing a part leaves the track graph intact and the train operator decides whether to stop. The part returns on reload unless the damage model saves it.

**Contacts.** A buffer stop never moves. A walker who reaches it is moved out, a vehicle stops or rebounds by the vehicle item's rule, and the train item stops a train. An object on the rail rests on the support surface.

**Weather and season.** Wetness and snow reach the kit's bound materials through the library's shared environment, which only sky and atmosphere may set. Snow depth comes from `sample(hit)` in the surface weather layer. That is an estimate of 0 to 0.05 m drawn as a cover blend, so snow has no thickness yet. The kit masks snow off the running band for 6 hours after a train passes, using train positions it sees while the page is loaded, and starts bare on reload. The groove stays dark where trains run. These rules are chosen. Rain never changes the support height.

**Reload.** The kit saves nothing. Everything comes from data and fixed seeds, and switches return to 0. A forced test stretch is lost.

## Interfaces

### What the kit provides

The functions live in `src/things/railway-track-kit/kit.ts`, a plain module, because `Plan`, `Physics` and `rails` run before features start. `thing.ts` offers them as `ctx.get<TrackKit>('railway-track-kit')`. A feature that calls it must list the kit in `requires`.

- `frame(line, s)` returns x, TOR height, z, heading, grade, rail inclination, family and radius.
- `axle(line, s, route)` returns the wheel contact points on both rails, including the frog and the gauntlet route. `truck(line, s, half, route)` returns a full placement from two axles.
- `lay(layout)` accepts lines, families, turnouts, crossings and stops for one page. It returns `publish`, `rollback`, `snapshot` and `dispose`.
- `profile(line, s)` returns the ballast top, edges `s`, slopes and cut limits.
- `grooves(box)` returns each groove as a centre line with width, depth and direction.
- `supportAt(x, z)` returns height, normal, surface kind (`ballast`, `tie`, `rail`, `slab`, `panel`) and part identity. It returns undefined away from track.
- `turnouts(box)` and `setPoints(id, value)` read and set blade positions from 0 to 1.
- `joints(line, from, to)` returns joints, frogs and family changes as distances.
- `parts(page)` returns part identities, masses and collision shapes.
- Events are `trackReady`, `trackChanged` and `trackFailed`, each with the page key and revision. A listener that throws is caught and logged.

`railway-track-kit/1` is the versioned extension in the asset manifest. It holds gauge in metres, two end frames per piece, the rail contact line and the groove line.

### Hooks for items that use the kit

| Item | Hook |
|---|---|
| `ion-street-running-track` | `lay` with the street family. `grooves` gives the slot that catches a bicycle wheel. It owns the fall and the slab finish. |
| `ion-dedicated-corridor` | `lay`, `profile` for ditches, and duct sockets beside the tie ends |
| `rail-level-crossings` | `frame`, `profile` and slab cut lines. It owns the crossing surface and gates. |
| `waterloo-spur-line`, `kitchener-rail-lines` | `lay` with timber, jointed and welded families, sidings and guard rails |
| `rail-switches-and-signals` | `turnouts`, `setPoints` and machine sockets at the blade tip. It owns the machines and their timing. |
| `kitchener-go-via-station`, `go-train-layover-shirley-avenue`, `cn-kitchener-yard` | `lay`, stops and `frame` for platform distance |
| `kitchener-line-train-operations` | `axle`, `truck`, `joints` and stop positions |
| `ambience-rail-yard-and-mainline` | `joints` for wheel sounds, with rail family and radius for squeal |
| `utility-and-rail-corridor-vegetation` | `profile` edges. Plants stay outside `s` + 0.3 m on ION and may enter timber track. |

### What the kit uses

- [Asset pipeline](asset-pipeline.md): `asset.mjs build`, `check` and `review`, `loadLevel`, `socketsFor`, `shapesFor`, `costFor`, and its 0.001 m tolerance. `loadLevel` uses a plain `GLTFLoader` and cannot read KTX2 textures, so ship maps as separate files.
- [Material library](material-library.md): `bind` and `registerFinish`. `registerFinish` only adjusts one of ten existing families and cannot add maps. Register `track-rail` on metals and `track-timber` on wood. Ballast and far ties need the kit's own maps in the kit's own material.
- [City terrain elevation](city-terrain-elevation.md): it reads track centre, left and right profiles and the kit supplies cuts, ballast limits, grade breaks and declared crossings. Its `stageTerrain` is not in the code. Until it is, use the `Grade` above. When it exists, it applies the same limits and the grade is removed in the same change.
- [Level of detail](level-of-detail.md), [world streaming](world-streaming.md), [performance budget](performance-budget.md) and [capture harness](capture-harness.md): `registerPart`, `register`, `registerCost` and `registerCapture`. All four exist. World streaming already has the provider `rail`, so extend it and do not register a second one.

`Physics.height` decides in this order: decks, buses, stairs, station and patio floors, interiors, the train floor from `carFloor`, `plan.floor` with the Transit Plaza and Engineering 5 floors, then the kit's `supportAt`, then `parkFloor` and the ground. Add the kit call directly after `plan.floor`.

### Existing code

| Code | Decision |
|---|---|
| Rail bars, ties, plates, ballast, flangeway strips and gauntlet in `src/rail-bed.ts` | Replace with kit pieces and delete once milestones 1 to 4 have replaced each part |
| `anchors`, `support`, `wires`, `railFence`, platform panels and service walk in the same file | Keep. Their wire heights come from `q.y`, which does not change. Their feet follow the rule above. Cut a 0.172 m slot in the rubber panels at each of the four gauntlet rails. |
| Crossing slabs, red Transit Plaza finish | Keep with their current owner until `rail-level-crossings` replaces them |
| `lineOfRail`, `platforms`, `railCrossings`, station positions | Keep unchanged |
| `rails(site, track, page)` | Keep the name and arguments as an adapter that calls the kit, so `src/site.ts` line 294, `railPage`, the Node build step and the tests still work. It stays synchronous. |
| `tools/rail-grade.mjs` | Keep. It smooths the baked ground before the grade. |
| `src/grass.ts` | Keep. It reads `lineOfRail`, which does not change. |
| Other readers of `Track`: `ion`, `transit`, `park-crossings` and `stations` in `src/`; `cabins` and `population` in perception; `trains` in junction control; `tools/signage.mjs` and `tools/stations-verify.mjs` | Keep. The fields they read do not change. |

These tests change with the code.

- `tests/ion-crossing.test.mjs` finds parts by colour. Give the adapter piece names and test those. Keep the 0.04 to 0.06 m tie clearance, the platform step below 0.01 m, the platform gap and the 0.001 m joint limit.
- `tests/terminal.test.mjs` expects head centres at 0.751 m and rails 0.030 m above the red finish. The new values are 0.752 m and 0.003 + 0.004 = 0.007 m. Its rule that ballast stays above the ground up to each slab end stays.
- `tests/world-streaming.test.mjs` compares cells, masts and disposal. Keep it and add kit pieces to the comparison.
- `tests/park-transit.test.mjs` uses only `anchors` and needs no change.
- Run unchanged: `transit`, `stations`, `ion-shift`, `fleet-route`, `streets-uptown`, `streets-trees` and `travel` in `tests/`, and `rail.test.mjs` in the junction control tools.

Curb and surface builds read the ground through `Plan`. Run them again after the grade is added, and require no change beyond the 2 m cells that the grade lists. No saved value refers to track, so no save conversion is needed.

### Test controls

Milestone 1 adds `walk.track` to the `walk` object in `src/main.ts`, which exists only with `?qa` on localhost. It also registers the capture adapter `railway-track-kit`, whose fixture runs `train`, `force`, `setPoints` or `level`.

- `settle()` resolves on `trackReady`, with textured finishes, for all pages in view.
- `info()` returns levels, piece counts, triangles, draws, texture bytes and revision.
- `slice(line, s)` returns every surface height across the track.
- `force({south, from, to, family, stop, points})` replaces a stretch, and `clear()` restores it.
- `level(n)` forces a detail level, and `level(null)` returns to normal.
- `train({south, d})` freezes one train with its centre at `d`, and `train(null)` hides all trains. Both must hold through `Lrv.step` and `walk.render()`, which re-show trains today.
- `fail(name)` makes one named asset fail until `clear()`, and `delay(name, ms)` makes one arrive late.

## Coverage

### Current map

The playable tracks are 3,034.51 m southbound and 2,941.95 m northbound, 5,976.46 m in total. They come from `public/assets/campus.json`, which holds 33 rail lines and 13,052.16 m. The tracks cross 18 terrain pages of 256 m. Placement includes:

- three gauntlets with six blade sets, 326.70 m in total;
- two crossovers: 46.70 m mapped from (1304.6, 620.9) to (1261.4, 603.1), and 52.19 m mapped from (1160.7, 573.7) to (1109.3, 564.3);
- one freight turnout at (1387.4, 640.0) and about 129 m of freight track east to x = 1,515, which no code draws today. It is ballasted on concrete ties (inferred), because the cover map records rail bed under it;
- all 13 southbound and 11 northbound crossings in `railCrossings`.

The current map has no confirmed timber-tied track or buffer stop. 

### Whole region

The snapshot holds 246 active rail and light rail ways with 123,146 m of track. All ways with a gauge tag say 1435. It holds 113 switches, 27 buffer stops and 2 derails. Two buffer stops are on abandoned or disused track, which leaves 25 to place. Five of those are on light rail. Two light rail diamonds are at (8025.9, 5314.6) and (992.0, −3189.1).

Store the extract in `public/assets/things/railway-track-kit/track.json` with its snapshot time. Assign families in this order.

| Rule | Family |
|---|---|
| Light rail outside streets | Concrete ties, welded |
| Any track in a listed street stretch or crossing | Embedded 115RE |
| CN Guelph Subdivision and Metrolinx Guelph Subdivision main tracks | Concrete ties, welded (inferred) |
| ION and Waterloo Spur shared track | Concrete ties, welded |
| Waterloo Spur north of the shared track, CPKC Waterloo Subdivision, Huron Park Spur, sidings, spurs and yards | Timber ties, jointed (inferred) |
| Abandoned, disused or razed track | None. The owning trail or land item decides. |

The kit draws a line wherever its map page exists. Pages outside the current map stay in the table with the status `waiting for page`.

## Art direction

**Colours in sRGB.** ION ballast is #777977 and concrete ties are #B9AFA0, both existing values. Rail sides are #6B4A36, the running band is #C2C9CA, timber ties are #4A3D32, plates and spikes are #5A4335, and boots are #1E1E1D. Main line ballast is #6B6660 and spur ballast is #746B5F. New colours are chosen, or inferred for freight track. Each tie varies in lightness by up to 6 percent and each 20 m of ballast by up to 4 percent (chosen).

**Wear.** Rust stains the ballast within 0.20 m of rails on timber track. Dark grease marks extend 6 m from each set of blades. Timber has end cracks up to 0.20 m long.

**Repetition.** The ballast texture covers 1.22 m. Blend three randomly turned copies per hexagonal cell so that no patch repeats within 20 m. Choose stones and tie variants with seed 713 plus line and tie number. There are six concrete tie variants and eight timber variants.

**Text.** Concrete ties carry a raised year and maker block without readable text or logos.

**Ducts.** Black and grey corrugated ducts of 0.11 m diameter (chosen) run beside ION ties at gauntlets and turnouts.

### Detail levels

| Piece, triangles | Full | Middle | Far |
|---|---|---|---|
| Rail face pair per division | 52 | 32 | 16 |
| Concrete tie with fastenings | 340 | 120 | 12 |
| Timber tie with plates and spikes | 420 | 140 | 12 |
| Ballast, 2.4 m of one track | 1,960 | 490 | 24 |
| Loose stone | 20 | none | none |
| Turnout | 16,000 | 8,000 | 2,000 |
| Buffer stop | 4,000 | 1,000 | 250 |

Full detail is used within 60 m on a laptop, middle detail beyond that, and far detail only in the flight at 72 m or higher. At 60 m one metre covers 864.4 / 60 = 14.4 pixels in the 900-pixel view. The 0.015 m ballast relief then covers 0.22 pixels. The far tie has its clips baked into its texture, because a 0.10 m clip still covers 1.2 pixels at 72 m.

If a pair of levels fails check 21, move that boundary outward in 10 m steps until it passes. On a laptop it may move to 150 m at most. On phones it starts at 30 m and may move only while the kit stays under 680,000 triangles. If a pair still fails there, improve the middle mesh.

### Budgets

The counts below are computed from the route and the chosen piece sizes, not measured. `src/site.ts` builds a 56 m cell when its centre comes within 182 m and removes it beyond 211 m. The most track held at once is 950 m, near (−142.9, −845.3), in at most 14 cells.

| Part of the worst walking view | Laptop, full to 60 m | Laptop, full to 150 m | Phone, full to 30 m |
|---|---|---|---|
| Track at full detail | 244 m | 610 m | 124 m |
| Rails | 28,300 | 28,300 | 28,300 |
| Ties, 1,438 in all | 253,740 | 375,620 | 213,920 |
| Ballast | 343,409 | 567,584 | 269,909 |
| Loose stones, 120 per full metre | 29,280 | 73,200 | 14,880 |
| Five turnouts, one or all full | 48,000 | 80,000 | 48,000 |
| Finer ground within 410 m | 74,046 | 74,046 | 74,046 |
| **Total** | **776,775** | **1,198,750** | **649,055** |
| **Triangle limit** | **800,000** | **1,300,000** | **680,000** |

In flight, all 5,976 m at far detail is 108,504 for ties, 59,760 for ballast, about 43,600 for rails and 12,000 for turnouts. That totals 223,864, under a limit of 250,000. Finer ground adds at most 252,624.

Walking draws are 14 cells × 4 materials = 56, and shadows double that to 112. Flight merges each page, so 18 pages × 3 materials = 54, or 108 with shadows. The limit is 120 in every case.

The [performance budget](performance-budget.md) measured at most 3,673,369 triangles on a laptop and 3,315,163 on a phone. Adding the kit gives 3,673,369 + 1,300,000 = 4,973,369, under 5,000,000, and 3,315,163 + 680,000 = 3,995,163, under 4,000,000. The highest measured flight view gives 3,603,651 + 250,000 + 252,624 = 4,106,275. These sums still count the old track.

This kit needs more than a new item's 100,000 triangles, 32 draws, 1 ms and 32 MiB on a laptop, or 50,000, 16, 2 ms and 16 MiB on a phone. Before milestone 2 the builder measures the old track's cost and requests a new ledger version, with a measured combined case, for the limits here. Until it is granted, milestone 7 is not finished.

Textures are KTX2 with the compressed formats in the asset pipeline. Ballast and timber each use three 1,024-pixel maps at 4.194384 MB. Rail and far ties each use three 512-pixel maps at 1.048656 MB. The total is 10.48608 MB. The far tie atlas holds 14 tie tops of 32 × 256 pixels in one row of 504 × 260, with 2 pixels of padding on every side. Geometry memory is limited to 24 MB.

Render pieces beside `campus-bench` once it is approved. `review --calibration` accepts only its two court benches, so until then build the sheet from capture stills and label it "Calibration only".

## Milestones

```json
[
  {"title":"True rail, smooth path and wheels that touch it","goal":"Both playable ION tracks use the full 115RE section at 1.435 m gauge with top of rail at q.y + 0.003 m, curves are smooth, and every truck is placed from its two axles so each wheel meets the rail head."},
  {"title":"Concrete ties and ballast in a shaped bed","goal":"Ballasted ION track has moulded concrete ties, clips, stone shoulders and a ground cut that holds them, and the walking surface follows ties, stone and rails without changing rail height."},
  {"title":"Rails level with streets and crossings","goal":"Embedded track has a formed groove, rubber boots and road ground raised to the rail at every road crossing and along Caroline Street, with 59R2 grooved rail working through the test control."},
  {"title":"Three gauntlets with four rails","goal":"The Research and Technology, University of Waterloo and Laurier gauntlets run between their mapped switches with four rails on long ties, blades at both ends and no frog."},
  {"title":"Turnouts, frogs, guard rails and crossovers","goal":"No. 6, 8, 10 and 12 turnouts and diamonds are built from shared parts, and the two crossovers and the freight turnout in the current map are placed and can show either route."},
  {"title":"Timber track, joints, bridge guard rails and buffer stops","goal":"Timber ties, plates, spikes, bolted joints, inner guard rails and all three buffer stops work on any stretch of line and join concrete track at the same rail height."},
  {"title":"Matching detail at every distance within budget","goal":"Full, middle and far pieces look the same at their switching distances, pages load and fail safely, and the kit stays inside its triangle, draw and memory limits on foot and in flight."},
  {"title":"Every mapped track assigned and all current pages laid","goal":"All 246 active mapped ways have a family, turnouts, stops and joints in the track table, every existing map page draws its track from the kit, and the old rail geometry is gone."}
]
```

## Acceptance checks

### Shared starting state

Record stills with `node tools/things/capture-harness/run.mjs record SPEC --case ID --out DIR`. Each case uses device `desktop`, viewport 1,440 × 900, `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear`, `seed` 713, waits `game`, `fonts`, `terrain`, `pose` and `railway-track-kit/settled`, and the `railway-track-kit` fixture `{"train":null}` unless a check says otherwise. Readings from `walk.track` use the same pose in a local game with `?qa`: call `walk.freeze()`, `walk.waterloo.set({sky:'Clear', minute:780})`, `walk.track.train(null)`, await `walk.go(x, z, yaw, pitch)` and `walk.track.settle()`, then call `walk.update(0, true)` and `walk.render()`. Milestone 1 delivers `walk.track`, the fixture and the `settled` gate. 

The player view, called C, is the normal chase camera with pitch 0.38. The wide view, called W, is a `fixed` harness camera with pitch −0.394 rad, 9 m above TOR. It is 18 m back and 12 m to the side of the track point. The harness runs 60 ticks a second. Positions are metres east, height and south. Yaw 0 faces north. Capture C at 0 s and W at 1 s. Start the named action at 2 s.

Rows were computed from the project's track, terrain and building data. In the game every player point is dry and every view is clear. The playable edge crosses South at d 178 and 2,810 and North at 177 and 2,806. S and F stand 5 m inside it, and C at S sees the street stretch from its north end.

| Place | Track and d | Player x, z | Player yaw | W position | W yaw |
|---|---|---|---|---|---|
| B, open ballast | South 339.25 | −232.434, −1088.134 | −2.812 | −224.640, 19.514, −1109.821 | 2.883 |
| E, Engineering 5 | South 1220.30 | 116.243, −285.084 | −2.484 | 114.736, 14.603, −306.659 | −3.072 |
| P, Transit Plaza | South 1071.80 | 30.623, −406.405 | −2.541 | 10.548, 14.865, −414.469 | −1.953 |
| S, Caroline Street | South 2850.00 | 1363.517, 642.584 | −2.4149 | 1388.606, 1.921, 654.816 | 3.092 |
| R, north gauntlet end | South 184.49 | −258.892, −1240.728 | 0.069 | −269.495, 20.928, −1258.046 | −2.485 |
| G, University gauntlet end | South 1185.00 | 93.501, −312.207 | 0.624 | 75.363, 14.662, −321.338 | −1.930 |
| L, Laurier gauntlet start | South 1797.68 | 555.744, 87.818 | −2.260 | 551.135, 9.493, 65.111 | −2.848 |
| X, crossover | North 2691.38 | 1262.130, 600.608 | −1.855 | 1247.487, 3.027, 586.539 | −2.443 |
| F, freight turnout | North 2822.68 | 1369.044, 631.612 | −1.9994 | 1373.553, 2.036, 623.406 | −2.448 |

### Checks

1. Milestone 1. At B capture C and W. `slice` at South 339.25 gives TOR 10.511 + 0.003 = 10.514 m within 0.001 m. The inner faces 0.016 m below it are 1.435 m apart within 0.001 m. C shows a brown side, a foot and a bright band on each rail.
2. Milestone 1. At S use a fixed camera 12 m above the rail at (1368.2, 645.2), with pitch −1.571. Neighbouring rail faces turn by at most 0.5 degrees, counted from the mesh. The two rails show no corner and no wave. The path passes 0.143 m inside the point at South 2813.24 and through every point that is not a bend, both within 0.001 m. Between South 2794 and 2819 every face turns the same way.
3. Milestone 1, edge case. Call `train({south:true, d})` for d = 339.25, 1041, 1851.81 and 2803. At every axle the tread bottom equals TOR within 0.001 m and the head lies under the tyre. Repeat northbound at 1039.5 and 2901.5. The odd distances are where today's wheels are farthest from the track, computed. At 1851.81 the platform step stays below 0.01 m and the gap stays between 0.10 and 0.12 m.
4. Milestone 2. At B capture C and W. `slice` gives a tie top at 10.514 − 0.1748 = 10.339 m, ballast at 10.514 − 0.1998 = 10.314 m and ground at 10.294 m, each within 0.002 m. Between d 300 and 360 there are 91 ties, numbers 454 to 544, because 300 / 0.661 = 453.9 and 360 / 0.661 = 544.6.
5. Milestone 2. At B, 2 s after the start, hold `KeyW` for 3.0 s with yaw −2.812 + 1.571 = −1.241, which faces across the track. At 1.93 m/s that is 5.8 m, which crosses both southbound rails. The body height follows the support surface within 0.005 m each step. It peaks at TOR on each rail and never drops below the ballast top minus 0.02 m. Repeat backward. Nothing stops or throws the player.
6. Milestone 2, edge case. Build the page twice in the same session and once after a reload. All `Track.heights` match the values recorded before this item within 0.0001 m. Sample the terrain every 1 m along both lines 1.5 m past `s` and require no change. Run `npm run build` and boot the result, and require no new `Missing height query` or `Missing cover query`. Today's weather code already reports one near the playable edge. At E the nearest tie corner clears the slab by 0.04 to 0.06 m.
7. Milestone 2. Compare a C capture at B with the Seagram photograph for tie proportion, stone level and colour. Both go in one review sheet. No 20 m patch of ballast repeats visibly in W.
8. Milestone 3. At S capture C and W. `slice` gives TOR −7.082 + 0.003 = −7.079 m, slab −7.079 − 0.007 = −7.086 m and road −7.079 − 0.012 = −7.091 m, each within 0.002 m. The groove is 0.0635 m wide and 0.050 m deep within 0.001 m. No road covers a rail.
9. Milestone 3. At P and E capture C and W. At P the rail stands 0.007 m above the red finish within 0.001 m. At E the slab is 0.006 m above TOR and the dark channel reaches from 0.620 to 0.882 m from the centre. A frozen train at each place has no wheel vertex inside a slab.
10. Milestone 3, edge case. At S call `force` with family `59R2` from 2840 to 2860. The rolled groove is 0.0425 m wide. TOR and gauge stay within 0.001 m through both 0.60 m transitions. After `clear()` the original capture returns pixel for pixel.
11. Milestone 3. At Columbia Street, South 796.6, sample the ground every 0.25 m across both tracks, from 5 m outside the southbound centre to 10 m on the other side. The northbound centre is at 5.91 m, so its blend ends at 9.91 m. The steepest slope is at most 7 percent, where the prototype gave 5.8 percent, and the value at each end equals the terrain without the grade.
12. Milestone 4. At R, G and L capture C and W. Each shows four rails, long ties and blades, with no frog. At South 120, 1130 and 1850, in the full part, the head centres are at −0.752, −0.366, 0.752 and 1.138 m within 0.001 m.
13. Milestone 4. Read the gauntlet ends from `walk.track.info()`. Lengths are 102.57, 103.17 and 120.96 m within 0.05 m. At 6 m from each switch the shift is 0.386 / 2 = 0.193 m, and at 12 m it is 0.386 m, within 0.001 m.
14. Milestone 4, edge case. Freeze a train at University station, South 1114.88. Its wheels use the main rails, no wheel meets a freight rail and the four slots in the rubber panels stay open. Call `setPoints` with 0, 0.5 and 1 at G. The blades move and no other rail moves.
15. Milestone 5. At X and F capture C and W. The crossover at X is No. 6 and labelled inferred. Its length is 43.90 m within 0.3 m, allowing for the change in track spacing along it. Every frog faces a guard rail.
16. Milestone 5. For each of No. 6, 8, 10 and 12, measure the exported asset from `asset.mjs check`. The angles are 9.527, 7.153, 5.725 and 4.772 degrees within 0.01. The frog flangeway is 0.0476 m, the guard check gauge is 1.3874 m and the guard face gauge is 1.3398 m, all within 0.001 m.
17. Milestone 5, edge case. At X step `axle` along both routes every 0.05 m, through blades and frogs. TOR changes by at most the track grade plus 0.001 m per step, so no wheel drops into a gap. Give the builder a test crossover whose ends must move 5.1 m and require an error that names it.
18. Milestone 6. At B call `force` with family `timber` from 300 to 360 and capture C and W. TOR stays at 10.514 m, the tie top becomes 10.514 − 0.1873 = 10.327 m, and joints on one rail are 11.887 m apart with the other rail offset 5.944 m. Plates, spikes and brown rails are visible in C.
19. Milestone 6. At B force bridge guard rails from 320 to 340. They run from 317.5 to 342.5 m, sit 0.254 m from the running rails and converge at both ends.
20. Milestone 6, edge case. At B force each of the three buffer stops at 350. Walk into the post for 2 s from 3 m away. The player stops at its surface, the stop does not move, and no foot enters it. TOR at 350 is 10.396 + 0.003 = 10.399 m, so the post face centre is at 10.399 + 0.876 = 11.275 m within 0.002 m.
21. Milestone 7. At B, X and S record full and middle detail, forced with `level`, from the same pose with the nearest reduced piece at 60 m, or 30 m on the phone profile. From above X, at 72 m and 202 m over the ground, record middle and far detail. Within each pair the covered pixels are identical and no colour channel differs by more than 2 of 255. Move a boundary as Detail levels describes until all pairs pass, and record the final distances.
22. Milestone 7. With the player on the nearest dry ground to (−142.9, −845.3), arrive on foot from 40 m away and read `walk.track.info()` in C and W. The kit stays within 800,000 triangles, or 1,300,000 if check 21 moved the laptop boundary, and within 120 draws, 10.49 MB of textures and 24 MB of geometry. On the phone profile it stays within 680,000 triangles and the whole scene stays under 4,000,000. In flight at 202 m the kit's track stays within 250,000 triangles and 120 draws. Confirm that the accepted ledger grants these amounts.
23. Milestone 7. In the same view time `walk.render()` followed by a one-pixel readback for 300 frames, with the kit shown and then hidden. The kit adds at most 1.5 ms at the 95th percentile on Ralph (chosen, above the 1 ms given to a new item, so the ledger must grant it). Run this outside the capture harness, which controls the frame clock. The complete frame stays within the performance budget's 20 ms.
24. Milestone 7, edge case. Call `fail('ballast')`, travel from the campus court to B and wait for `trackFailed`. The journey finishes, every other feature runs, and the track shows its full shape in plain colours with the heights of check 4. Call `clear()` and wait for `trackReady`. The capture then matches check 4. Next, call `delay('ballast', 5000)`, leave B after 1 s and return. The late first result is disposed and piece counts do not double.
25. Milestone 8. Rebuild `track.json` from the stored snapshot. It lists 246 active ways and 123,146 m within 1 m, 113 switches, 25 placed stops and two light rail diamonds. Every way has a family and a stated or inferred source. Repeat the build and require identical bytes.
26. Milestone 8. Visit d = 200 to 2,800 in steps of 200 m on both tracks and capture C, then record the whole route in W at each named place. No gap, doubled rail or old flat strip appears. Search the source for the deleted bar, plate and strip code and find none. All 18 pages report `trackReady`.
27. Milestone 8, edge case. At each page border on both tracks compare rail ends, tie owners and joints. Ends match within 0.001 m and no tie appears twice or is missing. A line outside the current map reports `waiting for page` and draws nothing. Run every test named under Existing code and require all to pass.

## Out of scope

- Street slab finishes and bicycle falls: `ion-street-running-track`. Ditches and corridor fences: `ion-dedicated-corridor`.
- Crossing panels, gates, bells and road humps: `rail-level-crossings`.
- Switch machines, throw timing, heaters, derails, signals and huts: `rail-switches-and-signals`.
- Laying and dressing the freight lines, sidings and yards: `waterloo-spur-line`, `kitchener-rail-lines`, `cn-kitchener-yard` and `go-train-layover-shirley-avenue`.
- Train movement, freight schedules and stopping at a buffer belong to the train operation items.
- Overhead wire, masts and fences stay in `src/rail-bed.ts` until their own items replace them.
- Bridge decks and direct-fixation plinths belong to the bridge items.
- Breakage rules: `damage-model`. Wheel and squeal sounds: `ambience-rail-yard-and-mainline` and the train items.
