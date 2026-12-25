# ION off-street track in Waterloo and Kitchener

## Summary

ION trains leave the street twice. In Waterloo they run 4.52 km along the Waterloo Spur from Northfield Drive to Erb Street, past Research and Technology, the University and Laurier–Waterloo Park. In Kitchener they run 3.84 km from Mill to Fairway, beside the CN spur, through their own short tunnel under the Conestoga Parkway, along Hayward and Courtland avenues and through the hydro corridor.

This item builds the ground those tracks sit in: the ballast bed, ditches, retaining walls, tunnel, fence lines and openings, and the record of what is fenced off. The real ditches are about 1 m deep, and today's about 0.1 m. The real park fences stand behind the ditch or on its near bank, today's on the ballast.

Walking on the closed track is possible, quick and an offence. The corridor reports each stay as a fact that people near enough, facing the right way and in good light can see. It never fines, stops or warns the player by itself.

## References

I read these sources on 24 December 2026 and played no video. The aerial images are private references only, because the Kitchener set is CC BY-NC-ND. Never ship them or trace them into a texture.

| Source and date | What it shows | What to take |
|---|---|---|
| [City of Waterloo aerial archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44), spring 2026, 0.10 m pixels | The whole Waterloo track from above | Bed, crossings, fences, water in ditches, tie spacing |
| [City of Kitchener 2026 aerial](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer) | Mill to Fairway from above | Tunnel portals, wing walls, slabs, retaining walls, fences, tie spacing |
| [Ontario lidar ground model](https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DTM_LidarDerived/ImageServer), 0.5 m grid, flown mostly in 2018 after the track was laid, 2025 at the north end | Ground heights | Grades, ditch depths, wall heights. It draws false ground at bridges and in the tunnel |
| [OpenStreetMap](https://www.openstreetmap.org/copyright), data of 24 December 2026, 08:19 UTC, ODbL | Both track centre lines, crossings, stations | Alignment. Credit the contributors |
| [Region of Waterloo open data](https://rowopendata-rmw.opendata.arcgis.com/), ION track layer, 58 rows, edited 29 June 2018 | Official track pieces | Check on the alignment |
| [City of Kitchener Railway Lines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Railway_Lines/FeatureServer/0), 174 rows, edited December 2026 | Labels each ION piece `RAIL CORRIDOR` (1,166 m), `CURBSIDE` (679 and 740 m) or `HYDRO CORRIDOR` (1,178 m) | The names of the Kitchener sections |
| [Ion rapid transit](https://en.wikipedia.org/wiki/Ion_rapid_transit), read 24 December 2026 | Shared freight track, gauntlet rails at Spur stations, dedicated tunnel, 70 km/h off street, freight from about 23:00 to 5:00 | Freight track, and speed for context |
| [Mill station](https://en.wikipedia.org/wiki/Mill_station), read 24 December 2026 | ION and CN have separate underpasses and creek bridges | One ION tunnel beside a CN one |
| [TriTAG on ION fences](https://www.tritag.ca/blog/2016/08/15/ion-walkability-fences-and-its-never-too-late-to-fix-mistakes), 15 August 2016 | A new fence by Traynor Avenue turned a 100 m walk into 1,100 m, and informal paths existed | Why people cross the track |
| [TriTAG on the Fairway crossing](https://www.tritag.ca/blog/2017/02/16/fairway-ion-crossing-update/), 16 February 2017 | Over 1 km between crossings then | The gap before the Traynor crossing |
| [CTV Kitchener](https://kitchener.ctvnews.ca/new-pedestrian-bridge-opens-in-kitchener-1.4878833), 2 April 2020 | The Traynor crossing opened on 1 April 2020. News excerpts from 2017 describe a five-foot chain-link fence that people climbed and cut | A lawful crossing there, and a 1.524 m fence near it |
| [Trespass to Property Act](https://www.ontario.ca/laws/docs/90t21_e.doc), consolidated text with 2025 changes | Section 2: fine of at most $10,000. Section 3: enclosed land is closed without any sign. Section 9: police or the occupier may arrest on the premises | Fenced track needs no sign to be closed. Unfenced track needs one |
| [Region By-law 13-050](https://www.regionofwaterloo.ca/media/a33ncumr/by-law-13-050.pdf), 11 December 2013 | Region staff, transit security or police may direct a person to leave regional property. Fine of at most $5,000 | Who may act, for the crime owners |
| [Terrain spec](city-terrain-elevation.md) and [chain-link spec](chain-link-fences.md) | Finished dependency and neighbour specs | Ground heights and fence parts |

`railway-track-kit` has no spec yet. This spec works from its wishlist entry: 1.435 m gauge, rails, ties, ballast shoulders, gauntlet track, end frames and contact surfaces.

**What today's game does.** `src/rail-bed.ts` draws ballast, ties, rails, wires and fences from [src/rail-line.ts](../../src/rail-line.ts), clipped to the present map. The ground under them is baked in by `tools/rail-grade.mjs`. Nothing knows about trespass, and a train never touches a person: it only stops short. I compared its ground with the lidar model on both sides at 129 stations, 20 m apart. The survey has a ditch on 197 sides and the game on 14. At those 197 places the game's median low point is 0.10 m below the track.

## Player experience

I walk down to the track where the Central Promenade crosses it in Waterloo Park. Beside me a ditch runs away from the path, waist deep, with reeds and dark soil at the bottom. A black chain-link fence stands between it and the track. The ties are pale and the stone is dark. The ties on the freight track sit closer together.

The fence stops at the crossing. Nothing keeps me from turning there and walking up the middle of the track. No message appears. After a few steps I am somewhere I should not be, and anybody facing me from the trail can see it. If a train comes, I can stand clear between the tracks.

In Kitchener I follow the track into a concrete box under the Parkway. My steps ring, and I come out in the open 50 m later. Further on, the track clings to a wall above a field. Beyond Courtland it drops into a walled cut and then runs straight between two fences.

**A good version** reads as real railway from above and from the trail. Water collects where the ditch is lowest, and each fence stands where the real one does.

**A bad version** floats ballast over a lawn, puts a fence across a path, hides the tunnel wall inside a train or blocks the player with an invisible wall. It also fails if a wanted star appears the moment a foot touches a stone.

| Action | Rule |
|---|---|
| Walk, run or cycle across a crossing | Lawful. No event |
| Walk along the track | Possible anywhere the fence is open. A stay is recorded |
| Walk into a ditch | A normal slope. All ditch sides stay under 40°, the steepest the player controller walks. No slowing |
| Climb a fence | Owned by `fence-climbing`, which has no code. Until it ships, a fence is solid and the crossings are the way in |
| Jump off a retaining wall | Allowed. The highest drop is 5.6 m. The landing owner gives no damage below 9 m, but a drop of 3 m or more is a hard landing that stops the player for 0.8 s |
| Drive onto the ballast | Allowed at crossings and along unfenced streets. `src/driving.ts` refuses a slope above 0.64 m in 2.72 m, about 13°, so no car crosses a shoulder or ditch side head on. The stay is recorded with its vehicle |
| Stand in front of a train | The train owner decides braking and contact. This item says where a person is clear |
| Sleep, hide or wait in the tunnel | Allowed. Rain and snow stop at the edge of the roof |

## Behaviour and numbers

### How positions are written

A **station** is a distance in metres along the centre of the southbound track. W stations start on King Street and grow toward Uptown. K stations start on Borden Avenue and grow toward Fairway. An **offset** v is metres to the right of a southbound traveller, so negative numbers lie on the northbound side. Positions in brackets are metres east and south in the game.

| Run | From | To | Length |
|---|---|---|---:|
| Waterloo | W251 at (−127, −3,088), south crosswalk of Northfield Drive | W4770 at (1,334, 624), north sidewalk of Erb Street | 4,519 m |
| Kitchener | K837 at (5,132, 3,985), south sidewalk of Ottawa Street | K4674 at (8,143, 5,290), end of track at Fairway | 3,837 m |

`ion-street-running-track` owns everything before and after these ends. Both items use the same end frame there: position, height, direction and gauge.

Track centres are 4.7 to 5.5 m apart in Waterloo and 4.0 to 4.9 m in Kitchener. At the stations they spread to 6.7 to 8.2 m. Use the mapped northbound line, never a fixed offset.

### Grades

The surveyed height of the track centre, in metres above the game's 330 m datum, is the control profile. Every height in this spec is the **bed**, the ground at the track centre. `Track.sample(d).y` and `Track.heights` lie 0.11 m above it.

| Station | Height | Station | Height |
|---|---:|---|---:|
| W250 | 8.22 | K835 | −4.57 |
| W890 | 9.71 | K1195 | −10.45 |
| W1290 | 7.45 | K1755 | −14.43 |
| W1970 (highest) | 13.40 | K2155 | −13.31 |
| W2810 | 5.75 | K2555 | −3.92 |
| W3490 | 3.42 | K2955 | −13.39 |
| W4010 | −1.94 | K3195 (lowest) | −17.29 |
| W4330 | −4.10 | K3595 | −7.62 |
| W4770 | −6.76 | K3995 (highest) | −3.78 |
| | | K4635 | −3.83 |

Take a height every 2 m from the terrain service, then smooth over 20 m along the track. Both are chosen: 2 m matches the terrain spec's station limit, and 20 m removes tie-sized noise. The steepest 40 m is 5.4% at K2240, the climb from Hayward to Courtland. Reject any build steeper than 6.0%, chosen as a small margin above it.

The survey saw a deck or a creek at five places. Bridge these by a straight grade between the good stations on each side: the Weber Street bridge (W861 to W884), the pedestrian bridge at W3274, the Laurel Creek bridge (W4338 to W4369), the tunnel (K1395 to K1515) and the Schneider Creek bridge (K1883 to K1936). In the tunnel this gives −11.91 m at K1395 and −12.70 m at K1515, a fall of 0.66%.

Inside today's map the game's track bed and the survey differ by 0.04 m at the median and at most 0.19 m at nine stations in ten. Near Transit Plaza and Seagram Drive the difference reaches 0.3 m. Keep today's `Track` positions and heights there, because platforms, crossing panels and trains are fitted to them.

The one exception is Laurel Creek. Today's track sags to −4.91 m at W4354, while the real bed stands at about −4.1 m on both banks. Between the path crossings at W4304 and W4391, replace the sag with straight grades through −4.13 m at W4306, −4.17 m at W4369 and today's −4.56 m at W4391. The steepest part is 0.39 m in 22 m, or 1.8%. Both crossings keep their heights. `Track.heights` is built from the terrain plus 0.11 m, with one point at most every 4.391 m, so the trains follow the rebuilt ground.

Where the kept centre differs from the survey, shift the surveyed cross section by as much at the track, fading to zero at 14 m out.

### The bed

These ballast runs come from the 2026 images, within 0.5 m. Between them lie crossings, platforms and embedded slabs.

- **Waterloo:** 364–1323, 1336–1575, 1586–1679, 1703–2085, 2173–2776, 2808–3060, 3076–3084, 3171–3212, 3221–3283, 3289–3439, 3442–3482, 3515–3803, 3908–4298, 4304–4391 and 4398–4762. That is 3,958 m.
- **Kitchener:** 839–872, 967–1502, 1512–2045, 2139–2186, 2204–2232, 2299–2618, 2658–2694, 2848–3078, 3102–3222, 3235–3372, 3377–3414, 3564–3909 and 3913–4505. That is 2,992 m.
- **Embedded slab in Kitchener:** 2045–2119 and the driveway to 2139, the driveway at 2186–2204, the curve from Hayward to Courtland at 2232–2299, a paved pad at 2618–2658, the Courtland crossing at 3414–3564 and the double crossover at 4540–4574.

**Tie spacing.** In the images, ties on the Waterloo track that carries freight repeat every 0.610 m, and on the other every 0.762 m, which are 24 and 30 inches. Freight uses the southbound track until the crossover at W4530 to W4602 and the northbound after it, and the spacing swaps there. In Kitchener both tracks repeat every 0.762 m. Today's game uses 0.661 m everywhere. Pass these to the track kit.

That gives 3,958 / 0.610 + 3,958 / 0.762 = 6,489 + 5,194 = 11,683 ties in Waterloo and 2 × 2,992 / 0.762 = 7,853 in Kitchener, or 19,536. Every tie is concrete.

### The cross section

Measure the distance **o** outward from the centre of the nearer track. These target heights below the track centre hold on most of the route, where no wall, street or slab takes over.

| o | Height | Surface |
|---:|---:|---|
| 0 to 1.9 m | 0.00 m | Level ballast top, drawn by the track kit |
| 2.9 m | −0.45 m | Ballast shoulder |
| 3.9 m | −0.70 m | Pale crushed stone edge |
| 4.9 m | −0.95 m | Ditch side, thin grass and soil |
| 5.9 m | −1.00 m | Ditch bottom |
| 6.9 m | −0.65 m | Far bank |
| 7.9 m | −0.25 m | Top of bank, then the surveyed ground |

Between the tracks the ballast dips 0.20 m in the middle. The steepest part falls 0.45 m in 1 m, which is 24°.

The table is a fallback. Wherever the survey is good, use the surveyed offsets every 1 m, with extra points at each break. The finished ground must stay within 0.15 m of that shifted survey, chosen as about one seventh of a ditch's depth. Join this strip to the surrounding ground at o = 14 m or at the nearest trail, road, wall or building, with no step above 0.001 m.

A side counts as a ditch where the ground 3 to 8 m out lies at least 0.50 m below the track and rises at least 0.25 m again within 14 m. Sampled every 20 m, the survey gives:

| Side | Ditch | Middle depth | Range from 10th to 90th percentile |
|---|---:|---:|---|
| Waterloo right | 3,180 m | 0.93 m | 0.73 to 1.30 m |
| Waterloo left | 3,040 m | 1.04 m | 0.77 to 1.35 m |
| Kitchener right | 1,300 m | 0.79 m | 0.60 to 1.10 m |
| Kitchener left | 720 m | 1.38 m | 0.58 to 2.64 m |

**Water.** The images show standing water at W480–560 and W593–720 right, W929–943 right, K1140–1240 and K1945–1970 left, and in a small walled pond at K1742–1762 left. Supply these as `wet` runs with a bed and an outlet. `ditches-and-swales` and `stormwater-ponds` own the water. Until they ship, draw wet soil there and no water surface.

**Culverts.** Place headwalls at W408, W1329, W3949, K3143–3159 right and K4299–4311 left. `culverts` owns the pipes.

### Retaining edges

| Place | Side | Edge |
|---|---|---|
| K2840–3109 | Right | Concrete wall carrying a 3 m walkway and an outer railing at v +3.0 to +4.4. The drop is 5.6 m at K2900 and falls to about 3.3 m at K2944 |
| K3498–3621 | Left | Concrete wall, 2.0 m above the track at K3560, face at v −9.7 |
| K3522–3594 | Right | Concrete wall, 1.8 m above the track, face at v +4.1 falling to +3.1 |
| K4255–4375 | Right | Retained far bank of the ditch, about 1.9 m from ditch bottom to top at K4300 |
| Tunnel wing walls | Both | See below |
| Creek bridges | Both | White concrete edge beams, owned with the bridges |

The heights come from the survey and the faces from the images, within 0.3 m. The walls are 0.35 m thick with a cap 0.05 m wider, both chosen from the images. Both walls beyond Courtland carry the fence on top.

### The tunnel

The tunnel is a separate concrete box beside the CN underpass. Its portals are at K1431, near (5,536, 4,420), and K1481, near (5,570, 4,457), so 50 m is covered. A real 36.2 m train at 70 km/h is inside it for (50 + 36.2) / 19.4 = 4.4 s. Today's game train is 30.2 m long and cruises at 10 m/s, so it would take (50 + 30.2) / 10 = 8.0 s.

| Part | Value | Evidence |
|---|---:|---|
| Clear width | 11.3 m, walls at v −8.9 and +2.4 | Image, ±0.3 m |
| Soffit above the top of the ties | 4.90 m | Inferred. The road is 5.9 m above the track at the north portal, less about 1.0 m of structure |
| Wing walls | 14.7 and 11.2 m at the north-west, 12.9 and 12.3 m at the south-east | Image, ±0.5 m |
| Wall thickness | 0.60 m | Chosen as a normal cast wall |

Track centres are 4.8 m apart at K1455. The game treats 1.54 m each side of a track centre as the train's path. A person 0.60 m wide therefore has:

- 2.40 − 1.54 = 0.86 m by the south-west wall, so 0.26 m to spare
- 4.8 − 2 × 1.54 = 1.72 m between two trains
- 8.9 − 4.8 − 1.54 = 2.56 m by the north-east wall, which is the easy place to stand

Today's contact wire hangs 5.218 m up and would pass through the roof. `ion-track-and-overhead-wires` must lower it. Give that item the soffit only.

Daylight enters from both ends. Add no lamps, because none is visible or recorded. Register a sound zone with a first echo at 18 ms, a decay of 1.1 s and a wet level of 0.28. These are chosen to be longer than the game's indoor response of 16 ms, 0.9 s and 0.24. Rain and snow already stop under any roof that the game's `Shelter` draws into its height map (`src/shelter.ts`), so add the tunnel roof to its `groups` set. They stop at the roof edge. `wind-field` takes no shelter from other items, so leave the wind as it is.

### Fences and openings

This item supplies paths, openings and observed heights, and `chain-link-fences` the fence. The paths below come from the images, within 0.5 m along and 0.4 m across.

| Run | Pieces | Length | Typical offset |
|---|---:|---:|---|
| Waterloo right | 23 | 2,985 m | +7 to +11 north of Bearinger, +3.2 to +8.8 south of it |
| Waterloo left | 21 | 3,559 m | −9 to −11 north of Columbia, −9 to −17 south of it |
| Kitchener right | 8 | 1,901 m | +2.4 to +2.9 beside CN, +11 to +13 near the tunnel, +3.6 to +4.2 in the hydro corridor |
| Kitchener left | 8 | 1,784 m | −6.9 to −17 before the creek, −9.7 to −10.3 in the hydro corridor |

The total is 10,229 m. No fence shows beside Hayward and Courtland avenues, at the field side of K2299–2694, on the left of W364–885 by the depot, or on the right of W364–800. Leave these open.

Every piece ends 1.0 m from a crossing's paved edge, chosen so that a shoulder clears the post. Use the 1.289 m black `ion` family. From K3500 to K4460 submit 1.524 m as reported, because the 2017 reports concern this fence. Mark both heights `inferred` until a photo confirms them.

Today's right fence in the park stands at v +3.5 and the left one at about v −8.4, both on the ballast. The images show about +5 and −13. The observed paths replace those offsets, after any move of the fence code by the chain-link item.

### Closed ground

| State | Where |
|---|---|
| `public` | Marked crossings, platforms, footways and street slabs |
| `service` | The crossings at W565–571 and K1502–1512, for staff and railway vehicles. Chosen, because no public path leads to them |
| `closed` | Track and ditch inside the fences. Where no fence stands, the strip up to o = 2.5 m |
| `outside` | Everything else |

The 2.5 m is chosen to take in the ballast shoulder. A `closed` piece carries its `notice`: `enclosed` where fences stand on both sides, otherwise `sign`. Ask `warning-signs` for a sign at each end of a `sign` piece. Until one stands there, report `notice: none`.

Lawful crossings split the closed ground into 14 pieces in Waterloo and 10 in Kitchener. The longest are W364–1323 (959 m), W2173–2776 (603 m), K967–2045 (1,078 m, through the tunnel) and K3913–4505 (593 m).

**A stay.** For the player on foot, test the feet in the `motion` event of `PlayerController.onMotion`, which comes once per committed step of 1/120 s. Test everybody else and vehicles in the host's `update(frame)`, once per drawn frame, along the whole line since the last one. Today's residents keep to mapped paths, so only the player opens a stay until another item sends a resident here.

1. Entering `closed` or `service` ground opens a private `stray` with no event.
2. The stray becomes a stay when it has lasted 3.0 s, or the person is 5.0 m from the nearest public ground and from any open edge of the closed ground, or they came over or through a fence. These limits are chosen so that a wide step off a crossing means nothing.
3. A stay ends 1.0 s after the person reaches public or outside ground, chosen to join a foot that slips back.
4. Each stay has an ID, actor, start, end, entry and exit points, metres walked, vehicle, notice, and the piece's ID.

**Who sees it.** At the start of a stay, call `perception.emit` once. Repeat it every 30 s while the stay lasts, at most 10 times, both chosen. Do not hold a `begin` stream open. It looks for witnesses 30 times a second and can write a memory for each 0.25 m walked, and memories of the player's acts are never dropped from the save.

Each event has `world: 'waterloo'`, `revision: 0`, `owner: 'ion-dedicated-corridor'`, the next `serial`, `time` equal to `frame.elapsed`, `actor`, `place` set to the piece's ID, `action: 'rail-trespass'` and `required: ['torso']`. Without `required`, perception drops the action's name. Its points are `torso`, 1.38 m above the feet, and `face`, 1.58 m above them with `detail: 'face'` and a normal along the heading.

Perception decides who sees it. The witness must face within 55° to each side and 45° up or down. The torso is seen to 4 + 36q m and the face to 10q m. Here q is 1 in full sun, 0.5 in shadow and 0 on a dark night, times 0.75 in rain or snow and 0.5 in fog. So a walker is seen from 40 m at noon and from 4 m in the dark. Today a fence blocks any sight line below its top. `chain-link-fences` makes it see-through later.

The witness keeps a `perception` observation with the action, place and points. A face point means they could name the walker. Gossip carries only the station shove story today, so the memory stays with its witness. This item starts no police call and changes no score. No staff permission exists today. When the crime owner ships one, its holder opens no stay.

### The shortcut

| Where | Lawful way round from the middle | Straight across | Saved |
|---|---:|---:|---:|
| R+T to Columbia, W2475 | 603 + 19 = 622 m, 322 s at 1.93 m/s | 19 m, 10 s | 312 s |
| Waterloo Park, W4103 | 390 + 18 = 408 m, 211 s | 18 m, 9 s | 202 s |
| Traynor to Wilson, K4209 | 593 + 15 = 608 m, 315 s | 15 m, 8 s | 307 s |

Going straight across needs a fence climb, and going along the track does not. From Mill to Hayward it is 1,078 m through the tunnel, 186 s at a 5.8 m/s run.

`ionShortcuts()` lists such links with length, saving, fences to cross and piece IDs. Ordinary navigation must ignore them. A resident may use one only when their planner accepts trespass.

## States and edge cases

- **Loading.** A page shows today's track and fences until this item's walls, fence paths and bed for that page are all ready. Then build them in private with `railPage` and swap them in one call. There is never a page with two fences or none. The new ground comes with the map, and today's fence follows the ground, so the old parts fit it too.
- **Late or failed page.** After 45 s, chosen to match the streaming owner's own limit on a download, keep the old parts, report `ionFailed` once with the page and reason, and offer `retry`. Catch the error inside this item. If its provider let it out, world streaming would reject the whole move, including the ground. Ignore a result that arrives with an old revision.
- **Failure at startup.** A feature that throws in `setup` stops every feature and the map. So `setup` never waits for a corridor file or throws because of one. It starts with today's track and reports `ionFailed`.
- **Player on a changing page.** This matters once `stageTerrain` can change ground in play. Wait until no person or vehicle stands where the new ground differs by more than 0.10 m. After 10 s, lift them with the ground in one step if they would end up below it. Both limits are chosen.
- **Two causes at once.** A stay and a train contact are separate facts.
- **Crossing while a gate is down.** The place stays `public`. The gate item owns that offence.
- **Pushed or thrown in.** The stay still opens after 3.0 s. Add `cause: pushed` when `damage-model` sent a `resolved` event for this person, with another actor's ID, at most 2 s before they entered the closed ground. The 2 s is chosen. A ragdoll, an unconscious person or a dead body opens no stay, and its time starts when it stands up.
- **Riding.** People inside a train open no stay. A person on its outside does.
- **Fast travel.** A pin inside closed ground lands on the nearest lawful path, as `tests/travel.test.mjs` already requires. A stay ends when a trip starts. Watch the controller's `generation`, which rises at every teleport.
- **Save and load.** Save an open stay's ID and its start in game-clock milliseconds through this feature's own `version`, `accepts` and `save`. The host drops the whole record when `accepts` returns false, so check only its outer shape there. On load, close it with `cause: reload` and open no new stay until the person has left and entered again.
- **Clock jump.** Close the stay at the time of the jump, from the receipt that `game-clock` sends to `subscribe`. Never report hours of trespass from a skip.
- **Fence cut or knocked down.** The chain-link owner reports the opening. The ground stays closed, and coming through counts as entry through a fence.
- **Snow.** The weather owner adds depth. The ground of a ditch does not move.
- **Bridge, tunnel or wall damage.** The damage owner changes the part. This item marks the piece `blocked` and sends `ionChanged`.

## Interfaces

Put code in `src/things/ion-dedicated-corridor/`, sources and audit tools in `tools/things/ion-dedicated-corridor/`, and exports in `public/assets/things/ion-dedicated-corridor/`. Require `world-streaming`, `placement-data`, `ground-surfaces`, `material-library` and `level-of-detail` from milestone 1. Add `perception`, `player-controller`, `damage-model` and `game-clock` in milestone 3, and `audio-system` in milestone 4. All have code. Add `railway-track-kit`, `city-terrain-elevation` and `chain-link-fences` once each is installed. None of those three has code today, and a missing ID stops the game from starting.

### Provides

`ctx.get('ion-dedicated-corridor')` offers:

- `ionRuns()`, the ordered runs with IDs, stations, end frames, sources and revision.
- `ionSection(run, s, revision)`, the centre heights of both tracks, offsets, heights, surface kinds, walls and fences at one station. It returns null for a stale, unknown or outside station.
- `ionAt(x, z, level)`, the run, station, offset, state, piece and notice at a point, or `outside`.
- `ionRegion(bounds, level)`, clipped parts in ID order.
- `ionEdges(kind)`, paths for `fence`, `wall`, `ditch`, `wet`, `headwall` and `opening`. Any other kind throws a `RangeError` that names it.
- `ionTunnel()`, the portals, inner outline, soffit, wing walls, sound zone and shelter volume.
- `ionClearance(x, y, z)`, the free width beside each train path, and `refuge` when a person fits.
- `ionStays(filter)` and `ionShortcuts(bounds)`.
- `ionReady(keys, revision)`, `retry(key)`, `coverage()` and `stats()`.
- `observe(filter, fn)` for `ionChanged`, `ionFailed`, `stayBegan` and `stayEnded`, each sent once after the change is complete. Call each listener in its own `try`, so a broken one cannot stop the rest.

### Uses

- **Railway track kit.** It draws rails, ties, ballast top, gauntlet rails, the crossover and the buffers. Give it both centre lines, heights, tie spacing, surface runs and end frames. If the kit has not shipped, keep `rails()` in `src/rail-bed.ts`, add a spacing for each track, and stop its shoulder at o = 1.9 m. The spacing is the constant `pitch` inside it. If the kit has no per-run tie spacing, ask its owner for one.
- **City terrain elevation.** Read `terrainAt` with kind `survey`, and hand the finished strip to `stageTerrain` as ordered stations with offsets, fixed breaks, exclusions, joins and replacement IDs. It owns the commit. Until it ships, use the sampled heights in two places. `gradeTracks` in `tools/rail-grade.mjs` writes the track profile into the 2 m height grid. That grid cannot hold the ditch: at the shoulder it can miss by 0.45 × 1 × 1 / 2 = 0.23 m. So also give each strip as a `Grade`, the box, height function and facet count that `src/layout.ts` passes to `Ground.grade`. With 2 facets to a cell between o = 1 and 9 m the miss is at most 0.11 m. Its data must load with the map.
- **Ground surfaces.** Read `groundAt` and `supportsAt` for contact. A ground part has a code from 1 to 8, and today's bed is mostly code 2. Its `stageGround` only blends curb runs, so add the bed, stone edge, soil and grass as parts at build time in `tools/things/ground-surfaces/build.mjs`. The number 46 is the ballast finish on `rail-bed.ts` meshes and no ground code. Footsteps come from `floorType` in `src/sound.ts`, which plays code 2 as grass. Milestone 1 makes the bed sound as `paving`, chosen as the nearest present sound.
- **Chain link.** Call `registerRun` with owner class `protected`, the path, openings and observed fields. It owns posts, wear, damage and the way in through a hole. Until it ships, change the private function `railFence` to take the new paths in place of its fixed offsets. Join each path once before layout, as that spec asks.
- **World streaming and placement.** Register one provider, `ion-dedicated-corridor`, in layer `terrain`, so that its page data is staged before the existing `rail` provider in layer `props` draws from it. Register one placement family, `runs`. A page must not read another page's unpublished data.
- **Material library.** Its ten families include `concrete` but no ballast or crushed stone. Add cast concrete with `registerFinish` under `concrete` and attach it with `bind(mesh, descriptor, materials)`. Keep finish 46 for ballast until the library gains one. It owns wetness and dirt.
- **Perception, player controller, damage model and game clock.** Use `emit`, `onMotion`, `readMotion().generation` and the last two owners' `subscribe`, as set out above.
- **Audio system.** Install the tunnel with `profile(owner, key, contains, { delay: 0.018, decay: 1.1, wet: 0.28 })`, in seconds. Install each wall and the roof with `surface(owner, key, shape, material)`, kinds `wall` and `floor`. Remove them on dispose, because a repeated key throws.
- **Level of detail.** Call `registerPart` for the tunnel, each wall and each headwall. Each needs a level 0, and a `proof` function for every lower level.

### Who decides

- An observed place or size beats a drawing, a family value and a chosen one, in that order.
- Station and offset come from this item. Track parts come from the kit. A road or trail owner decides its own crossing width, and this item then trims the bed and fence.
- `road-bridges` owns the two creek bridges and the roads above, and `conestoga-parkway` the highway. This item owns the tunnel box. `underpasses-and-tunnels` adopts it by its ID and never builds a second one.
- `retaining-walls` lists these walls by ID and does not draw them again.
- `kitchener-rail-lines` owns the CN track. Its strip starts at the shared fence, or halfway between the two nearest rails.
- Train owners decide motion and contact. Crime owners decide what a stay means.

### Items that depend on this one

- **`laurel-trail`** reads the trail-side fence, ditch bank and crossing openings. The trail runs right of the track from W2850 to W3908 and left of it from there to Erb Street, about 9 to 17 m out.
- **`fairway-road-corridor`** reads the hydro corridor runs, K3564 to K4674, and the Wilson Avenue crossing.
- **`rail-switches-and-signals`** reads runs, crossovers near W1106–1160, W4530–4602 and W4691–4743, K1075–1125 and K4540–4574, and the free ground for huts.
- **`ion-track-and-overhead-wires`** reads both centre lines, the space between them, the soffit and the wall faces.

Others may read it: `trespass-and-bans`, `crime-catalogue` and `police-response` read stays. `utility-and-rail-corridor-vegetation` plants outside o = 3.9 m only. `ion-line-operations` and `freight-trains-waterloo-spur` read `blocked` pieces.

### Replacing today's code

- Keep `lineOfRail`, `Track`, `crossings`, `platforms` and every station value in `src/rail-line.ts`. Fill them from the new runs only after a test shows equal results inside today's map.
- Replace the shoulder and `railFence` parts of `src/rail-bed.ts` page by page. Keep `anchors`, `support` and `wires`.
- Change `railPage` in `src/things/world-streaming/rail.ts` to publish the new parts, and keep its private build, publish and dispose steps. `local.ts` beside it calls it for the track, street spans and scattered props.
- Add `corridorQA` to the `walk` object in `src/main.ts`, beside `groundQA`.
- Replace the smoothing in `tools/rail-grade.mjs` for the finished pages only. Regenerate the ground pages, grass and tree masks and aerial view in the same release.
- Keep the 4.5 m rule in `landing` in `src/travel.ts`. Milestone 3 adds closed ground to it.
- Read the callers before removing an export of `rail-line.ts`. In `src` they are `site`, `physics`, `layout`, `transit`, `ion`, `park-ion`, `shift`, `stations`, `ring-station`, `terminal`, `terminal-models`, `terminal-plan`, `buses`, `bus-interior`, `streets`, `paths`, `park-crossings`, `crowd`, `districts`, `buildings`, `grass`, `graphics`, `picnic-view`, `rail-bed` and `things/junction-control-and-signal-timing/trains.ts`. In `tools` they include `map`, `rail-grade`, `city-map`, `streets-detail`, `streets-trees`, `terminal-map` and `stations-verify`. `rail-bed.ts` is read only by `site.ts` and `world-streaming/rail.ts`.
- Keep these 13 tests in `tests` passing: `transit`, `park-transit`, `stations`, `ion-crossing`, `ion-shift`, `travel`, `park-lake`, `world-streaming`, `terminal`, `streets-trees`, `streets-uptown`, `fleet-route` and `response`. Also keep `tools/things/junction-control-and-signal-timing/rail.test.mjs`.

## Coverage

The corridor is 4,519 + 3,837 = 8,356 m long and touches 26 + 19 = 45 pages of 256 m.

| Part | Count | Data |
|---|---:|---|
| Stations at 2 m | 2,260 + 1,919 = 4,179 | Terrain service or Ontario lidar |
| Ballast | 3,958 + 2,992 = 6,950 m of double track | 2026 images |
| Concrete ties | 19,536 | Measured spacing |
| Fence | 60 pieces, 10,229 m | 2026 images |
| Ditch sides | 6,220 + 2,020 = 8,240 m | Lidar, 20 m samples |
| Retaining walls outside the tunnel | 4 | Images and lidar |
| Tunnel | 1 box, 4 wing walls | Images, soffit inferred |
| Culvert headwalls | 5 places | Images |
| Closed pieces | 24 | Crossings and fences |

There are no random variants. Only the kit's stones and the weather layer's stains vary, by their own seeds.

Today's map holds W2174 to W4770, 2,597 m, on 15 pages. The other 5,759 m lies outside it. Build all of it, and publish a page when world streaming accepts it. Until then only milestone 4's test loader can stand there, because `walk.go`, the harness and world streaming refuse a place outside `insideWorld`. This item does not enlarge the playable map.

`tools/things/ion-dedicated-corridor/audit.mjs` must list every station, piece, fence and wall with its source, date and error, and must name each unresolved one. Known gaps are the fence heights, the soffit, the fence at K1936–2040, faint in the image, and the ground under the bridges.

## Art direction

**Silhouette.** From the trail: ditch, fence, dark stone, two pairs of thin bright rails, then the same again. From above: a straight dark strip with a clean pale edge on each side.

**Colour.** Median image colours are #676760 for ballast between the tracks in Waterloo, #756f66 for the pale edge and #9d9382 for the trail beside it. The Kitchener image is brighter, with ballast at #939b94 and slab at #e9f0ec. That is the camera. Use one ballast finish, about 0.6 of the brightness of the trail.

**Materials.** Ballast is angular grey stone of 30 to 60 mm, a chosen size. Rust tints it within 0.3 m of a rail. The crushed edge is finer and paler. Ditch soil is dark, and the vegetation owner plants its reeds. Cast concrete has faint form lines every 2.4 m, which is chosen, and dark streaks below joints and drains. The tunnel is plain concrete with a brown dust line up to 0.8 m.

**Wear.** Everything opened in 2019, so draw stains, not broken edges. The graffiti owner may add graffiti.

**Destruction.** Build the tunnel as separate wall, roof, wing wall and floor parts, with a material and collision for each, and walls with a separate cap and railing. All come in 5 m lengths, which is chosen.

**Reference to render beside it.** The library's `concrete` finish and today's Central Promenade crossing.

**Detail with distance.** The outline stays the same at every level. Only hidden faces, wall undersides and duplicate points may go. The picture must match full detail within 1 of 255 in each colour channel.

| Budget | One 256 m page | Worst live window |
|---|---:|---:|
| Ground triangles for the strip | 16,384 | 11 × 16,384 = 180,224 |
| Own wall and headwall triangles | 4,000 | 44,000 |
| Tunnel triangles, one page only | 10,000 | 10,000 |
| Own draw calls | 2, or 4 with the tunnel | 11 × 2 + 2 = 24 |
| Own textures | 0 MB | 0 MB |
| Packed data | 16 KB | 176 KB |

The longest page holds 321 m of track. At 2 m stations and 27 offsets that is 161 × 26 × 2 = 8,372 triangles. As a `Grade` with 1 m facets on two 8 m strips it is 321 × 16 × 2 = 10,272. Both fit. By page keys, a 6 × 6 window holds at most 11 corridor pages. One station takes 27 × 2 + 16 = 70 bytes, so 161 stations take 11,270 bytes and the whole corridor 4,179 × 70 = 292,530 bytes. Textures come from the shared material arrays. All limits in the table are chosen, and none has been measured. Track, fence and wire costs count against their own owners.

## Milestones

```json
[
  {"title":"Rebuild the track bed through Waterloo Park","goal":"Give the track from Seagram Drive to Erb Street its surveyed ballast edge, 1 m ditches, tie spacing, observed fence lines and clean openings at every crossing, with stations unmoved, the sag at Laurel Creek removed, and a late or failed page falling back to today's track."},
  {"title":"Extend it past the University to Research and Technology","goal":"Finish the rest of the Spur inside today's map, W2174 to W3825, including the cuts beside Phillip Street, the ditches at Columbia Street and the fences beside the Laurel Trail."},
  {"title":"Make walking the track a shortcut and an offence","goal":"Add the closed ground, stays, witnesses, refuge widths and shortcut links, so that walking along the track is quick, visible to people nearby and never blocked or announced by the game."},
  {"title":"Build Mill to Hayward and the tunnel under the Parkway","goal":"Show the Kitchener rail corridor beside the CN spur, with the concrete tunnel, its wing walls, echo and shelter, and the approaches to Schneider Creek, in a new test loader for places outside today's map."},
  {"title":"Build Courtland Avenue and the hydro corridor to Fairway","goal":"Add the curbside slabs and ballast, the high wall with its walkway, the walled cut after Courtland Avenue, the fences past Traynor Avenue and the end of track at Fairway."},
  {"title":"Cover the whole corridor in both cities","goal":"Add Northfield to Research and Technology, resolve every station, fence, wall and closed piece on all 45 pages, and finish loading, failure recovery and the audit."}
]
```

## Acceptance checks

### Common setup

Nothing named `ion…` or `corridorQA` exists today. The numbers come from the code, survey and images. I did not run the game.

Run on Ralph in headless Chrome with Metal through `tools/things/capture-harness/run.mjs record SPEC --case ID --out DIR`, at 960 × 540, device scale 1, with fresh storage and a new `DIR` outside `src`. In the case, set `seed` 713, sky Clear, `when` `2026-10-06T13:00:00-04:00` and `pose` PARK-WALK unless a check says otherwise. The harness sets the clock and random numbers from those fields. `Date.now` alone does not move the game clock. Wait for `walk.things.ready`, `await ionReady(keys, revision)` and `await walk.materialQA.settled()`. Then call `walk.freeze()` and `await walk.go(x, z, yaw, pitch)`, which also updates and draws once. Check that it returns true. Where a check advances time, call `walk.update(1 / 60)` 60 times for each second, then `walk.render()`.

`walk.corridorQA` grows with the milestones:

- **Milestone 1:** `enable(on)`, `probe(run, s, v)`, `hold(key)`, `release(key)`, `fail(key)`, `advance(seconds)` and `level(n)`. `enable(false)` puts back today's bed, spacing and fences, but not the old ground. `advance` moves only this item's request clock. The streaming owner's 45 s timer runs on real time.
- **Milestone 2:** `car(x, z, yaw, speed)`, which puts the player in a parked car through `src/driving.ts`.
- **Milestone 3:** `stays()`, `person(x, z, yaw)`, `train(track, s, speed)` and `push(id)`. `person` picks a living resident's ID, because an invented one cannot store a memory. It gives perception a pose with `track`, records what `listen` sends and returns the ID. `train` sets the distance and speed of the `Run` on that track. `push` sends a `fist` contact from that resident to the player through `damage-model`.
- **Milestone 4:** `open(run, from, to)`, `go(x, z, yaw, pitch)` and `close()`. `open` builds a separate test scene of up to 1,200 m with its own `Ground`, `Plan`, `Physics` and `Track`, and moves the normal player into it. Physics stops the player outside a 1,300 m circle, so shift the run by whole 256 m pages until its middle is within 181 m of the circle's centre. `go` and `probe` take the real positions below and apply the shift.

Fixtures vanish on reload. To test saving without one, call `await walk.things.flush()`, `walk.things.stop()` and `await walk.things.restart()`. None of this is reachable in ordinary play.

Yaw 0 faces north, and a positive pitch looks down. The normal chase camera at pitch 0.06 stands 4.841 m behind the feet and 1.671 m above them. A wide view uses a fixed camera with a 56° vertical field. In today's data the Waterloo player poses are dry, outdoors and clear of solid objects. At PARK-WALK something solid stands 1.2 m ahead, so use it for looking only. Nobody has looked through these cameras. If a tree hides the target, move the camera up to 10 m along its line of sight and note it.

| Pose | Feet or camera (east, height, south) | Yaw | Pitch |
|---|---|---:|---:|
| PARK-WALK | feet (902.16, −4.657, 453.61) | 0.5386 | 0.06 |
| PARK-MIDDLE | feet (910.55, −4.054, 446.80) | 0.6813 | 0.06 |
| PARK-WIDE | camera (776.20, 21.78, 215.40) | −2.8133 | 0.2021 |
| CREEK-WIDE | camera (889.14, 8.24, 478.20) | −1.6789 | 0.2213 |
| SHOPS-WALK | feet (276.46, 3.985, −128.85) | 0.7374 | 0.06 |
| COLUMBIA-WALK | feet (−76.54, 6.005, −678.52) | 0.4180 | 0.06 |
| CAMPUS-WIDE | camera (356.49, 22.84, −37.32) | −1.9242 | 0.2001 |
| TRACK-WALK | feet (785.92, −2.658, 294.21) | −2.4533 | 0.06 |
| TUNNEL-WALK | feet (5,508.32, −11.82, 4,383.15) | −2.4260 | 0.06 |
| TUNNEL-WIDE | camera (5,528.79, 4.87, 4,352.70) | −3.0016 | 0.2555 |
| WALL-WALK | feet (6,469.91, −9.41, 5,336.56) | −2.0492 | 0.06 |
| WALL-WIDE | camera (6,439.94, −3.70, 5,352.20) | −1.6590 | 0.1144 |
| CUT-WIDE | camera (6,990.45, 8.22, 5,592.38) | −1.4631 | 0.2035 |
| HYDRO-WALK | feet (7,399.80, −5.52, 5,463.42) | −1.4030 | 0.06 |
| HYDRO-WIDE | camera (7,334.06, 13.13, 5,458.58) | −1.7192 | 0.2163 |

Set the feet on the finished ground if it differs, and keep the wide cameras fixed.

### Checks

1. **Milestone 1, player view.** Use PARK-WALK. A ditch lies beside the path on the near side of the right fence, and the fence follows the track away from me with no gap. No fence crosses the paved path. `probe` gives these heights within 0.15 m of the survey. These are ground heights, not `Track.sample`. Today's show the change.

   | Point at W4150 | Position | Today | Expected |
   |---|---|---:|---:|
   | Track centre | (813.22, 331.33) | −2.94 | −2.94 |
   | Left ditch, v −11 | (821.70, 324.32) | −3.25 | −4.14 |
   | Right shoulder, v +5 | (809.36, 334.51) | −3.18 | −3.78 |
   | Right ditch, v +10 | (805.51, 337.70) | −3.81 | −4.04 |

2. **Milestone 1, wide view.** Use PARK-WIDE. It shows trail, ditch, fence, dark bed, fence and path. The fences stand at v +5.0 and −13.0 within 0.4 m, so 18 m apart, and today's are 3.5 + 8.4 = 11.9 m apart. Count the ties on 80 m of each track from W4100. Expect 80 / 0.610 = 131 ± 1 on the southbound track and 80 / 0.762 = 105 ± 1 on the northbound. Repeat from W4605 to W4685. Expect the two counts to be swapped, because freight changes track at the crossover.

3. **Milestone 1, edge case.** Use CREEK-WIDE. The bed crosses Laurel Creek without a sag. At W4354 `ionSection` gives −4.13 − 0.04 × 48 / 63 = −4.16 ± 0.02 m, and today's bed is at −4.91 m. The water stays clear of the bed. Compare `Track.sample` every 20 m from W2180 to W4740 with a saved copy of the old build, for both tracks. In today's code, W = distance along the southbound `Track` + 1,996.34. Expect at most 0.01 m of difference outside W4299 to W4396, which leaves room for the track's 4.391 m points. Ride one train over the creek and expect its wheels on the rails throughout. Then call `enable(false)`, `hold('3_1')` and `enable(true)`. After `advance(44.9)` expect today's fences still drawn there and no event. After `advance(0.2)` expect one `ionFailed`. Call `release('3_1')` and `retry('3_1')` and expect one swap with one set of fences.

4. **Milestone 2, player view.** Use SHOPS-WALK and COLUMBIA-WALK. At the shops crossing the trail, ditch and fence are on my side, and the opening is clear for its full width. At Columbia Street the left ditch is deep and the fence stands on its far bank. At W2600 expect 6.46 m at v −10 (−131.63, −843.36) and 6.45 m at v +6 (−146.68, −837.95), each within 0.15 m. Today these are 7.45 and 7.34 m.

5. **Milestone 2, wide view.** Use CAMPUS-WIDE. Beyond the track the bank rises to about 2.4 m above it at v −17, with the fence part of the way up at v −14. The trail lies between me and the track. No trail, building or tree overlaps the bed. Apply the ditch rule under The cross section at the 129 stations from W2180 to W4740, 20 m apart. Expect 197 ± 10 ditch sides. Today's map gives 14. The 10 allows for the 0.15 m tolerance.

6. **Milestone 2, edge case.** Walk the player through each lawful crossing from W2776 to W4398, once each way on its centre line, at 1.93 m/s, with no train near and a gap in the traffic. No fence, headwall or ground step above 0.05 m stops the player. Then call `landing` from `src/travel.ts` at 200 points 12 m apart, from W2176 to W2176 + 199 × 12 = W4564, between the tracks. Expect a result every time, at least 4.5 m from both tracks and clear of every new fence and wall. In today's data all 200 succeed, the nearest at 4.55 m. Then use `car` at W4150, v +8, outside the right fence. Drive along the ditch side at 5 m/s for 3 s and expect every wheel on the ground. Turn it toward the track. It stops at the slope limit or the fence, and never falls below the ground.

7. **Milestone 3, player view.** Start at PARK-MIDDLE and hold forward for 8 s. The pose is at W4300.99 and the paved edge at W4298.44, so 2.55 m away. The 5 m limit is reached at (2.55 + 5.0) / 1.93 = 3.9 s, before the 3 s limit at 2.55 / 1.93 + 3.0 = 4.3 s. Expect one `stayBegan` at 3.9 ± 0.3 s, with `notice: enclosed`. Expect no message, score change or slowing. The walk ends 15.4 m on, short of the wire pole at 16.5 m. Then turn round and walk back. Expect one `stayEnded` 1.0 s after stepping on the crossing.

8. **Milestone 3, witnesses.** Call `person(770.81, 306.69, −0.880)`, beside the track on the right, and `person(824.03, 318.51, 1.003)`, on the Laurel Trail. Both face TRACK-WALK. Then `go` to TRACK-WALK and update. The first is √(15.11² + 12.48²) = 19.6 m away and the second √(38.11² + 24.30²) = 45.2 m. The player is about 195 m from a crossing, so the stay opens on the first step under the 5 m rule. Within 0.1 s expect one `instant` notice for the first person, with action `rail-trespass` and a torso but no face, and none for the second. The torso range is then 40 m, or 22 m in shadow. The sight line passes v +5 at −1.64 m, above the new fence's top at about −2.2 m. Today's fence at v +3.5 blocks it. Then repeat with `when` at 23:00. Expect no notice, because the live scene counts no street lamps and the range is 4 m. Expect one memory for that resident, and one record more if `trespass-and-bans` is built. Stand there for 65 s more by day and expect two more memories, not a stream of them.

9. **Milestone 3, wide view.** From PARK-WIDE overlay `ionAt` on a 1 m grid. Public ground covers the paths and nothing else. The closed ground ends at each fence within 0.4 m. `ionShortcuts` returns the W4103 link with 408 m lawful and 18 m direct, each within 3 m. Ask the `navigation` service for an ordinary walking route between the paths on each side at W4103. It uses a crossing and no shortcut. Repeat the 200 landings of check 6 and expect each outside closed ground. Today 55 of them lie between v −13 and +8.

10. **Milestone 3, edge cases.** Step 1 m off the crossing for 2 s and return. Expect no event. Put the player at W4150 on the southbound track centre, and with `train` put the middle of a train 100 m before them at 10 m/s. The train owner lets it run 100 − 18.1 − 0.32 = 81.6 m. Its rule needs 10 + 10² / 2 = 60 m, so it brakes without the emergency stop. Its middle stops 18.4 m away and its front, 15.1 m ahead of the middle, 3.3 m away. Expect no overlap and one stay. Move the player to v −2.4 at W4104. With tracks 4.76 m apart, `ionClearance` gives 4.76 − 3.08 = 1.68 ± 0.05 m and `refuge`. On the crossing, call `push`, then `walk.go` onto the track within 2 s of game time and expect `cause: pushed`. Flush, stop and restart the features and expect that stay closed once with `cause: reload`. Open another stay, then call `walk.clockQA.live().skip({ owner: 'qa', id: 'jump', untilMs: now + 21600000, reason: 'test' })`, with `now` from its `now().instant`. Expect no stay longer than the time before the jump.

11. **Milestone 4, player view.** Call `open('K', 967, 2045)` and use TUNNEL-WALK with `corridorQA.go`. The portal is 47 m ahead, square and pale, with wing walls stepping down on both sides. Walk 115 m from K1385 to K1500, keeping between the tracks. This takes 115 / 1.93 = 60 ± 2 s. The chase camera never leaves the box or shows its outside. Between the portals the audio response is 18 ms, 1.1 s and 0.28. In rain, no drop lands between K1433 and K1479.

12. **Milestone 4, wide view.** Use TUNNEL-WIDE. The box is 11.3 ± 0.3 m wide and 50 ± 1 m long, and the CN track passes outside it. A box of the train's size, 1.54 m each side of either track centre and 3.6 m high, chosen as the car body without its wire arm, sweeps through with no contact. `ionTunnel` gives a soffit 4.90 m above the ties and no more than 0.05 m of change along its length. `ionClearance` gives 0.86, 1.72 and 2.56 m at K1455, each within 0.3 m of the image error.

13. **Milestone 4, edge case.** Load the wires item, or a test wire 5.218 m high. Expect a named conflict at the tunnel and no wire through the roof. Then run this item's height compiler as a Node test on the raw survey, with its false heights inside the tunnel. The floor must follow the straight grade from −11.91 to −12.70 m within 0.02 m. From K1883 to K1936 the bed must stay level with its ends, not fall to the creek at −20.1 m.

14. **Milestone 5, player and wide views.** Call `open('K', 2299, 3109)` and use WALL-WALK, then WALL-WIDE. At K2900 the ground is −10.89 m at (6,499.38, 5,356.53) and −16.47 m one metre further out, so the wall drops 5.58 ± 0.3 m. Then call `open('K', 3414, 4505)` and use CUT-WIDE, HYDRO-WALK and HYDRO-WIDE. The cut is walled on both sides, 2.0 m on the left and 1.8 m on the right at K3560. In the hydro corridor two straight fences stand 4.2 + 10.2 = 14.4 ± 0.8 m apart, and only the Traynor crossing opens them.

15. **Milestone 5, edge case.** The walkway has a railing, so put the player with `go` on the wall cap outside it at K2900, then step off. The fall is about 5.6 m. Expect a `hard` landing on the field, no lost health and control back after 0.8 s. On Courtland Avenue walk 10 m along the road edge from K2400 at 3.5 m from the northbound track centre and expect no stay. Then walk back on the ballast at 1.5 m from it. This takes 10 / 1.93 = 5.2 s, so expect one stay after 3.0 ± 0.1 s with `notice: sign` or `none`. Milestone 5 makes `car` work in the test scene. Drive one from the street onto the ballast at K2500, at a shallow angle. It never falls through, and the stay names the car. Call `open('K', 3500, 4674)`. At K4674 the track ends at the buffers and no bed lies beyond them.

16. **Milestone 6, the audit.** Run `audit.mjs`. Expect 8,356 ± 5 m, 45 pages, 4,179 ± 4 stations, 60 fence pieces with 10,229 m ± 1%, 24 closed pieces and 19,536 ± 40 ties. Every row has a source, date, error and state. No grade exceeds 6.0%. Compare finished heights with the shifted survey at 20 m steps, leaving out the five bridged places. Expect every difference within 0.15 m.

17. **Milestone 6, player and wide views.** Call `open('W', 251, 1450)`. Stand at the path crossing at W1329 and then use a camera 20 m above and 40 m to the right of W900, looking at the track. Expect wet runs on the right at W593–720, the Weber Street bridge clear above the track, no fence on the depot side, and the service crossing at W565 marked `service`. Repeat all poses in table order and in reverse, opening each run needed. No page edge shows a step, a gap in a fence or a doubled tie.

18. **Milestone 6, edge case.** The harness cannot block a file. Use a short `playwright-core` script whose `page.route` aborts this item's data files, and start the game with `?qa`. It opens with every other feature running, today's track and fences on all pages and one `ionFailed` for each live page. Restore the file and call `retry`. Call `enable(false)` once and `enable(true)` twice, and expect one set of everything. Deliver an old revision late and expect no change.

19. **Milestones 1, 2, 3, 4, 5 and 6, reduced detail.** At each pose delivered so far, render `level(0)`, then the level that `level-of-detail` picks, then the lowest level whose `proof` accepts the view. The art rule of 1 of 255 holds. Then move the camera from PARK-WALK's eye to PARK-WIDE over 2 s and compare 21 evenly spaced frames in the same way.

20. **Milestones 1, 2, 3, 4, 5 and 6, performance.** At each pose compare `enable(true)` with `enable(false)`. Use an ordinary `?qa` page on localhost, because the harness replaces `performance.now`. Freeze, warm up with 5 frames, then time 20 around `walk.render()` and a one-pixel synchronous read. Sort them. The 10th is the median and the 19th the 95th percentile. Repeat three times, swap the order on the second run and use the middle difference. Allow 1 ms more in the median and 2 ms in the 95th percentile, chosen to match the ground owners. In test scenes compare with the same scene without this item's parts. Triangles and draw calls stay within the budget table. The stay test takes at most 0.05 ms per frame for 200 test people, chosen as 0.3% of a 60 Hz frame. One `emit` walks through everybody in the city, so milestone 3 must also time it alone. No baseline has been measured, so milestone 1 must record one.

21. **Milestones 1, 2, 3, 4, 5 and 6, old behaviour.** The 14 test files named under Interfaces pass. A changed ground or fence value in a test is accepted only with the new reading and its source beside it.

## Out of scope

- Rails, ties, ballast top, switches, gauntlet rails and buffers belong to `railway-track-kit`, and signals, switch machines and huts to `rail-switches-and-signals`.
- Track in the street belongs to `ion-street-running-track`. The Spur away from ION belongs to `waterloo-spur-line`, and CN track to `kitchener-rail-lines`.
- Crossing panels and trail approaches belong to `rail-level-crossings`. Gates, lights, bells and crossing against them belong to `rail-crossing-signals-and-gates`.
- Platforms belong to `ion-stop-platforms` and the station items. The depot belongs to `transit-depots-and-layovers`.
- Wires and poles belong to `ion-track-and-overhead-wires`, and substations to `electrical-substations`.
- Trains, speed, braking and horns belong to `ion-light-rail-vehicles`, `ion-line-operations` and `freight-trains-waterloo-spur`.
- Fence parts and damage belong to `chain-link-fences`, climbing to `fence-climbing`, and railings to `railings-and-handrails`.
- Charges, bans, calls and pursuit belong to `crime-catalogue`, `trespass-and-bans`, `witness-reporting` and `police-response`.
- Trails belong to `laurel-trail`, `multi-use-trails` and `kitchener-greenway-trails`.
- Water, pipes and plants belong to `ditches-and-swales`, `culverts`, `creeks-and-streams` and `utility-and-rail-corridor-vegetation`.
- Signs belong to `warning-signs`, graffiti to its own item, and tunnel lamps to `underpasses-and-tunnels`.
- Opening new parts of the city belongs to `world-streaming` and the city expansion items.
