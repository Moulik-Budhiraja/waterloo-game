# Wanted level, search area and losing the police

## Summary

The player carries a wanted level from 0 to 5. An offence an officer sees raises it at once, and a completed 911 call raises it when the call ends. The level sets how many cruisers, canine units, drones, roadblocks, spike strips and tactical officers police-response is asked for. When officers lose sight, they search a zone that grows from the last seen position, and if the player stays unseen for the whole search time (frame-counted from GTA V, shorter for minor offences) the level clears at once. Changing clothes, switching vehicles or hiding indoors helps only when no officer or drone saw the change. The item draws nothing and publishes state and events for the HUD, music, police and investigation items.

## References

- GTA V five-star escape, no commentary: https://www.youtube.com/watch?v=HVzls1KewNs, uploaded 2013-09-22, analysed 2026-12-19 from the 480p stream at 29.97 fps by sampling the five star centres every frame. The search starts at frame 19288 (10:43.58), when the stars first blink off. They flash without a break and vanish at frame 21768 (12:06.33): 2,480 frames, so 82.75 s unseen clears five stars. The flash half-period grows from 7 frames (0.234 s) to 40 frames (1.335 s). An earlier search, from frame 14592 (8:06.89), ends when police see the player at frame 16125 (8:58.04). The next search, from frame 17957 (9:59.17), restarts at the 7-frame half-period, so a sighting resets the whole timer. Take: the five-star time, the full reset and the flash slowdown.
- GTA V maximum-wanted escape: https://www.youtube.com/watch?v=Zf3V1-YGJdw, uploaded 2026-12-03, recorded at 60 fps, analysed from the 29.97 fps 480p stream. Hiding in a storm drain at five stars, the search starts at frame 15358 (8:32.46) and clears at frame 17801 (9:53.97): 2,443 frames, 81.52 s. The half-period grows from 5 or 6 frames to 40. Take: it confirms 82 s within 1.3 s.
- Wanted Level in GTA V, gta.wiki: https://gta.wiki/wiki/Wanted_Level_in_GTA_V, last edited 2026-10-22. One or two cars at one star, at least three at two, four plus a helicopter, roadblocks and spike strips at three, five vehicles, two helicopters and the tactical team at four, everything at five. Five injured pedestrians at one star give two. Take: the response ladder and escalation by offences police see.
- Wanted Level in GTA V, Grand Theft Wiki: https://www.grandtheftwiki.com/Wanted_Level_in_GTA_V, revision of 2016-10-04. Police check the last known position, a vehicle swapped out of sight works while police look for the old colour and model, and a save while wanted resumes in the search. Take: those rules, and the 30:45:60:75:90 ratio between levels. Its absolute times are not used.
- Wanted system, RDR2.org: https://www.rdr2.org/wiki/wanted-system/, updated 2023-01-09. A witness who saw only part of an act reports an unknown suspect, and a known outfit skips that stage. Take: police recognise the description they hold, and an unseen change makes it stale.
- WRPS locations: https://wrps.ca/node/148, read 2026-12-19. North Division at 45 Columbia Street East, Waterloo, and Central Division at 200 Frederick Street, Kitchener. Take: the two bases in the map.
- CBC, WRPS drone: https://www.cbc.ca/news/canada/kitchener-waterloo/wrps-waterloo-police-drone-unmanned-aerial-vehicle-1.4582447, April 2018. WRPS flies a drone and has no helicopter. Take: the level 3 air unit is a drone.
- Transport Canada drone safety: https://tc.canada.ca/en/aviation/drone-safety, read 2026-12-19. Drones fly below 122 m. Take: the 60 m search altitude.
- Criminal Code s. 320.17, flight from a peace officer: https://laws-lois.justice.gc.ca/eng/acts/c-46/section-320.17.html, read 2026-12-19. Take: fleeing police in a vehicle is an offence of its own.

## Player experience

The player shoves a student on Ring Road while an officer stands 20 m away. In that frame the officer turns, the wanted indicator shows one level and the cruiser lights come on. The player runs into the Student Life Centre. For two seconds the level stays solid while the officer heads for where the player vanished, then the indicator flashes. Two units walk and drive to points around the building, mostly in the direction the player ran. If an officer comes through a door and sees them, the indicator turns solid and the search starts over. If nobody does, the flashing slows and the level clears 16 s after the flashing began. Officers turn their lights off and return to patrol, in view and unhurried.

Later the player steals a car on University Avenue West and rams a cruiser in front of its officer. The level jumps to 3. Within a minute a drone hovers over the zone, and two cruisers park angled across the road a few blocks ahead, with a spike strip on the approach. The player turns off unseen, leaves the car and walks away in another jacket and hat. Passing officers do not react. Had the drone watched them leave the car, the new jacket would have been recorded and the walk would not help.

A good version is fair and readable: every raise has a visible cause, the search leans toward where the player was heading without knowing where they are, and breaking line of sight is the skill. Avoid each of these: stars with no officer sighting and no completed call; police converging on a hidden player; the level dropping one step at a time; the timer running while an officer looks at the player; units appearing or vanishing in view; roadblocks behind the player or in sight; a disguise working after a drone saw the change.

## Behaviour and numbers

### Episode and level

An episode runs from the level first rising above 0 until it returns to 0. Only the player can be wanted; residents' crimes go straight to police-response. The level is an integer from 0 to 5 and never drops within an episode except by clearing to 0.

level = min(5, max(highest base level of the episode's offences, points level)).

Only offences an officer or drone saw add points. A civilian report raises the level to the base level and adds no points.

### Offence table

The item keeps its own table keyed by crime-catalogue offence id, so its values do not move when the catalogue rescales severity. All values are chosen from the GTA V ladder, scaled to a smaller force:

| Offence (catalogue id) | Base level | Points when seen |
|---|---|---|
| trespass, public-intoxication, nuisance-party, noise | 0 | 0 |
| assault, theft-under-5000, mischief | 1 | 1 |
| vehicle-theft, resist-or-obstruct (fleeing an officer on foot after an order to stop) | 1 | 2 |
| assault-bodily-harm, theft-over-5000, mischief-over-5000, break-and-enter, impaired-driving, dangerous-driving, flight-from-peace-officer (in a vehicle) | 2 | 3 |
| assault-peace-officer, unarmed | 2 | 4 |
| robbery, weapons-possession shown or pointed, assault-peace-officer-armed, discharge-firearm, aggravated-assault | 3 | 6 |
| causing-death (any offence that kills someone) | 4 | 10 |
| causing-officer-death (any offence that kills a police officer) | 4 | 15 |

Level 0 offences never start an episode; bylaw and campus officers handle them through police-response. An id missing from the table maps by the catalogue's severity rank, split into fifths: base 0 to 4 and points 0, 1, 3, 6 and 10 (chosen, so a new offence behaves like its neighbours).

Points level: 0 to 4 points gives 1, 5 to 11 gives 2, 12 to 24 gives 3, 25 to 44 gives 4, and 45 or more gives 5 (chosen). Edges: four seen assaults stay at level 1, five give level 2 (GTA V's five injured pedestrians), three officers killed give 45 points and level 5, and one death gives level 4 from its base.

An episode is minor while every offence in it has base level 1 or lower. A minor episode searches 0.6 times as long (chosen, so a level 1 shove clears in 16 s).

### Sight and recognition

Every police observer (officer on foot, officer in a vehicle, drone) is sampled at 4 Hz, staggered so each is tested every 250 ms. A sample asks perception whether the observer sees the player and with what clarity from 0 to 1. It is a recognised sighting when clarity is at least 0.5 (chosen) and the player matches the description (see Disguise), so a real sighting registers within 250 ms. An offence event is tested in its own frame against every observer within 60 m.

### Phases and timers

- seen: a recognised sighting in the last 250 ms. The zone centre is the player. The timer is full and does not run.
- lost: up to 2.0 s with no recognised sighting (chosen: a lamppost should not start a search). The level shows solid and the centre still follows the player, as officers head for where they last saw them. A sighting returns to seen.
- search: 2.0 s after the last sighting, or at once when a report starts or raises an episode. The zone stops following the player and the timer counts down in simulation seconds, so pause stops it. A sighting returns to seen and refills the timer, as measured.
- clear: the timer reaches 0. The level drops straight to 0 and the episode ends with reason escaped.

Search time T: 27 s at level 1, 41 s at 2, 55 s at 3, 68 s at 4 and 82 s at 5. Level 5 is measured. The rest scale the wiki ratio to it (chosen). A minor episode uses 0.6 T: 16.2, 24.6, 33.0, 40.8 and 49.2 s, so the range is 16.2 to 82 s. A raise during search restarts the timer at the new T.

The item publishes escape progress p = 1 − remaining / T (0 outside search). It recommends a flash half-period of 0.234 s × e^(1.74 p) to the display item: 0.234 s at p = 0, 0.56 s at 0.5 and 1.33 s at 1, matching 7, 15 and 40 frames in the footage.

### Search zone

- At search start the item stores c0 (last recognised position), heading h, speed v and mode (foot or vehicle).
- Radius r(t) = min(rMax(level), r0 + g t), t in seconds since the search began. Foot: r0 = 30 m, g = 2.0 m/s. Vehicle: r0 = 60 m, g = 8.0 m/s (chosen: a brisk walk allowing for hiding, and 29 km/h of urban car progress). rMax = 120, 200, 300, 400 and 500 m for levels 1 to 5 (chosen: a few blocks to a neighbourhood).
- Centre c = c0 + h × min(v × min(t, 4 s), 0.8 r(t)). The 0.8 r cap keeps the last seen point inside the circle at every t.
- Checks: level 1 on foot at 27 s gives r = 84 m, under 120. Level 5 by car at 82 s gives 716 m, capped at 500. A 25 m/s car at t = 4 s drifts min(100, 73.6) = 73.6 m inside a 92 m circle.
- A report uses the reported position, direction (or none) and mode, with v = 6 m/s by car and 2 m/s on foot.

Search points: every 15 s and when a unit arrives, the item samples 2 navigation points per searching unit inside the zone, at least 8 m apart, 60 percent from the half ahead of h. Officers on foot get walkable outdoor points and vehicles drivable ones. Interior points are used only for a building officers saw the player enter.

### Response demand per level

The item asks police-response for these counts while the level holds. Police-response picks units, which drive from where they are. Counts are chosen from the GTA V ladder within the performance budget.

| Level | Cruisers (officers each) | Canine | Drones | Roadblocks | Spike strips | Tactical team | Provincial cruisers |
|---|---|---|---|---|---|---|---|
| 1 | 1 if reported only, 2 if seen (1) | 0 | 0 | 0 | no | 0 | 0 |
| 2 | 3 to 4 (1) | 0 | 0 | 0 | no | 0 | 0 |
| 3 | 4 to 6 (2) | 1 | 1 | 1 | yes | 0 | 0 |
| 4 | 6 to 8 (2), unmarked allowed | 1 | 1 | 2 | yes | 1 vehicle, 4 officers | 0 |
| 5 | 8 to 10 (2), unmarked allowed | 2 | 2 | 3 | yes | 2 vehicles, 8 officers | up to 2 when the zone touches Highway 85, Highway 7/8 or Highway 401 |

Police people peak at 10 × 2 + 8 = 28 at level 5, under a cap of 32 police agents in the streamed world (chosen). Levels 1 and 2 use single-officer cruisers, as Canadian patrols commonly do (chosen). The lower count of a range is requested at once, and the higher after 20 s of total sighting in the episode (chosen, so a long chase grows). Spike strips need the player last seen in a vehicle, and a canine unit needs them last seen on foot. Drones get search-point tasks at 60 m altitude, under the 122 m limit, and their sight comes from perception. In a thunderstorm, heavy rain, heavy snow or wind of 40 km/h or more, drones are not requested and each one is replaced by an extra cruiser (chosen, from drone operating limits). While the weather state offers only the current sky names (Clear, Overcast, Fog, Rain, Snow), Rain and Snow count as grounding weather.

On a clear every requested unit gets its patrol task back. The item never deletes a unit.

### Roadblocks and spike strips

From level 3, while the player was last seen in a vehicle, the item follows the road graph from the player (seen) or the zone centre (search) along h and picks intersections or mid-block points 200 to 400 m ahead by road. A site must be over 120 m from the player, out of the player's view where perception can say so, and reachable by a unit whose ETA is under the player's ETA minus 2 s. Failing that, the search extends to 800 m, then retries after 10 s. A roadblock is a line (point, heading across the road, full carriageway width of that direction) held by 2 cruisers at 30 to 45 degrees. When spikes are allowed, a strip goes across the approach lanes 25 m before it. Sites are replanned every 20 s while seen. A roadblock is released when the player is over 600 m away, 120 s pass without the player coming within 150 m, it falls behind the player's heading, or the level drops below 3.

### Disguise

The description holds the outer top, headwear and legwear (clothing-layer-system ids and colours), the vehicle (id, colour family, body class, known plate characters), whether the player was on foot, and whether an officer saw the face within 15 m. Every recognised sighting records it. A civilian report seeds it when no officer has seen the player.

A person on foot matches when at least 2 of the 3 outfit slots match (chosen: a hat alone is no disguise). A vehicle matches by id, or by colour family and body class within 30 m.

The item watches outfit-change, vehicle-enter and building-enter events. One within 0.5 s of a recognised sighting, by an officer or a tracking drone, updates the description or records the building. Otherwise the description goes stale, and police recognise the player only when the player commits an offence in view, sprints over 4.5 m/s within 25 m of an officer who sees them (walking is 1.93 m/s and running 5.8 m/s), drives over 1.5 times the limit or through a red light within 40 m of one, or stands 3 s within 3 m of an officer's stop check after an officer has seen their face. A drone in thermal recognises a vehicle or silhouette it tracked without a break but never records outfit fields.

A building the player was seen entering becomes the zone centre, and from level 2 two officers search its public interior. A building entered unseen changes nothing.

### Raises and the existing code

The item listens for the crime-catalogue offence event. Each offence instance raises an episode at most once, by sighting or report. Police-response reports fleeing a stop order as resist-or-obstruct or flight-from-peace-officer.

Existing code is kept and nothing is deleted. `src/response.ts`, `src/response-view.ts` and `src/custody.ts` run a scripted ION platform incident with its own follow (10 m, 12 s) and search (7 s) phases. It emits no catalogue offences, so it never starts an episode. Its follow and search map to police-response pursuit and to this item's seen and search phases once police-response replaces it. `CityState.incident()` in `src/city-state.ts` turns witnessed acts into fines. It is called from `src/cabins.ts` (assault) and `src/connections.ts` (shoplifting, bag taken, vehicle and fatal collision, assault). If those callers still do not emit catalogue offences when this item is built, `src/things/wanted-level/legacy.ts` treats each call with witnesses as a report. Assault maps to assault, shoplifting and bag taken to theft-under-5000, vehicle collision to dangerous-driving and fatal collision to causing-death. It skips a call whose victim produced a catalogue offence within the last 1 s. Fines, the saved `reports` and `owed` values, restitution and the response and custody tests stay as they are and must still pass.

## States and edge cases

Transitions: clear to seen on an offence an officer saw, or to search on a report. Seen to lost after 250 ms without a recognised sighting. Lost to seen on a sighting, or to search after 2.0 s. Search to seen on a sighting, or to clear when the timer ends. Any state to clear on arrest, custody, knockout or an allowed time skip.

Offence timeline from one act. The catalogue emits the offence when the act becomes final (punch contact, a completed theft, a crash). In that update the item tests every observer within 60 m. If one recognises the player, the level and points apply and `wanted:changed` fires in the same frame, so police, the display and the score react before the next frame. If none does, nothing happens until witness-reporting completes a call at t1. The level then rises to the base level in search, centred on the reported position. A call stopped before completion never arrives. A report more than 300 s after its offence is ignored and left to criminal-investigations (chosen). A report of an offence an officer already saw changes nothing. A report arriving after its episode cleared starts a new episode in search, if still within 300 s.

Late results: every request to police-response carries the episode id and a generation that rises on every level change, clear and load. A unit arrival, ETA or roadblock confirmation with an old generation gets the patrol task and is otherwise ignored.

Failures: with no free unit, the demand stays open and is retried every 5 s. The level and search never wait on units. A destroyed or disabled unit is replaced after 20 s while under the cap. With no search points (outside the map, on a roof), officers go to the centre and the zone still times out.

Arrest, custody and knockout clear the episode with that reason. Units return to patrol, and police-response and arrest-and-custody own the player. No episode starts while the player is in custody.

Travel and time skip: fast travel is refused while the level is above 0. A time skip is refused while seen or lost and during search at level 3 or above. At level 1 or 2 in search, a skip longer than the remaining time clears with reason skip (chosen, porting GTA V's two-star safehouse rule). The asking item shows any refusal.

Save and reload: the episode saves on every phase or level change and every 5 s in search. It holds the version, episode id, level, points, minor flag, phase, remaining time, zone (c0, h, v, mode, t), description and stale flag, the building seen entered, offence instance ids with time and seen flag, and total time seen. Loading from seen or lost resumes in search with a full timer, as GTA V does. Loading from search keeps the remaining time. Units are not saved; police-response re-dispatches against the restored demand. An unknown version, a non-finite number or a level outside 0 to 5 is discarded with one console warning, and the player loads unwanted.

Teardown releases every unit and roadblock to patrol, unsubscribes and saves. Setup restores, raises the generation and re-sends demand. Two restarts in one frame leave one subscription and one demand.

Indoors, perception's walls decide sight. Campus special constables are observers that can raise the level but take no tasks. Night and fog lower clarity through perception, with no extra rule. Season changes nothing.

Other items read this one: the wanted display (phase, level, progress, zone), dynamic-score (level, progress), criminal-investigations (the episode record on an escaped clear) and heists (the level). Residents see only police behaviour.

## Interfaces

Provided, from `src/things/wanted-level/` through feature-modules:

- `wanted.state()` returns level, phase, remaining time (s), T (s), progress p, minor, episode id, generation, zone (centre, radius, heading, mode) and description stale flag.
- `wanted.demand()` returns the current counts, flags and roadblock lines.
- `wanted.canTravel()` and `wanted.canSkipTime(seconds)` return yes or no.
- Events: `wanted:changed` (episode, level, previous, cause), `wanted:seen` (observer), `wanted:lost`, `wanted:search` (zone), `wanted:description` (stale or updated) and `wanted:cleared` (episode, reason escaped, arrest, custody, knockout or skip, and the record of offences, description and last zone).
- Saved state under the save-state key `wanted-level`, version 1.
- QA handle, only with `?qa`, at `walk.things['wanted-level']`, or as `walk.wanted` in the QA object in `src/main.ts` if feature-modules has no registry (the one shared-file change). It offers `seed(n)`, `offence(id,{seen,at:[x,z],time})`, `report(id,{at:[x,z],heading,mode,description,offenceTime,instance})`, `officer(x,z,yaw,free)` (a police-response officer that holds still, or takes this item's tasks when `free`, with `remove()`), `drone(x,z)`, `car(x,z,yaw,speed)` (the player driving a vehicle-framework car at that speed in m/s), `noUnits(on)` (unit requests answer none free), `advance(seconds)` (1/30 s updates), `once(event)` and `state()`.

Used. None of these specs exist yet, so each line is an assumption taken from the wishlist entry, with a fallback:

- crime-catalogue: an offence event with offence id, instance id, actor, victim, position and time, and a severity rank per id. Fallback: the legacy adapter above. Ids are matched by the names in this spec. Any unmatched id uses the severity-rank mapping.
- witness-reporting: a completed-report event with offence instance id, offence id, time of offence, reported position, direction of travel, mode and description (clothing, build, vehicle colour, partial plate). Fallback: the legacy adapter.
- police-response: a list of police observers (id, kind, position, facing); unit requests by kind (cruiser, unmarked, canine, drone, tactical, provincial) with an ETA answer; task assignment (respond, search point, interior search, hold line, spike strip, return to patrol); release; and arrest and resist events. If police-response does not offer a hold-line or spike-strip task, the roadblock asks for respond-to-point with heading and logs the strip as unfilled. The strip model and tyre damage belong to police-response and vehicle-framework.
- perception (through police-response): a sight query from an observer to the player returning visible and clarity.
- navigation: walkable and drivable points within a circle, and path distance along roads.
- clothing-layer-system and change-clothes: outfit slots, colours and an outfit-change event. Vehicle-framework: vehicle id, colour, body class, plate and enter and exit events. Building entry: the physics current-building change (`phys.current`).
- save-state, feature-modules, game-clock (simulation time and skip requests) and the weather state. Without a weather API, drones always fly.

## Coverage

The system runs everywhere the player can go in Waterloo and Kitchener, indoors and out, at any hour, with one episode at a time for the player only. Police-response bases units at North Division (45 Columbia Street East) and Central Division (200 Frederick Street), plus whatever is on patrol. Roadblock sites can be any segment or intersection of the navigation road graph in both cities: arterials such as University Avenue, King, Weber, Columbia, Erb and Victoria Streets, residential streets, and the Conestoga Parkway (Highway 85) and Highway 7/8. On city streets about 60 percent of sites are intersections and 40 percent mid-block. On highways all are mid-block before an exit ramp (chosen). Provincial cruisers appear only at level 5 within 500 m of a provincial highway. On campus the zone uses campus paths and Ring Road. The item has no placements or art.

## Milestones

```json
[
 {
  "title": "Level model, offence table and events",
  "goal": "Wanted state, offence table, points, minor flag, generation, events, QA handle and episode save and load. Injected offences and reports raise the level exactly as the tables say."
 },
 {
  "title": "Sight, phases and search timer",
  "goal": "4 Hz staggered sight sampling, the seen, lost and search phases, the 2.0 s grace, T per level with the 0.6 minor factor, full reset on sighting and the clear."
 },
 {
  "title": "Search zone and search points",
  "goal": "Zone centre, drift and radius for foot and vehicle, report zones, search points biased ahead, unit tasks and release to patrol."
 },
 {
  "title": "Response demand per level",
  "goal": "Unit requests per the demand table, growth after 20 s seen, canine and drone rules, weather substitution, the 32-agent cap, retries and generation checks."
 },
 {
  "title": "Roadblocks and spike strips",
  "goal": "Roadblock sites ahead on the road graph with the distance, view and ETA rules, hold-line and spike-strip requests, replanning and release."
 },
 {
  "title": "Description, disguise and hiding",
  "goal": "Description recording, outfit and vehicle matching, stale descriptions, suspicious-behaviour recognition, stop checks, drone rules and seen building entry."
 },
 {
  "title": "Reports, clears, travel and persistence",
  "goal": "Report deduplication and the 300 s limit, the legacy adapter, arrest, custody and knockout clears, travel and skip answers, teardown and reload."
 },
 {
  "title": "Whole-map coverage and performance",
  "goal": "Roadblock sites on every road, the highway and provincial rule, map-edge search points, and the level 5 performance budget with 28 police agents."
 }
]
```

## Acceptance checks

Common setup: load with `?qa`, wait for `body.ready`, `walk.freeze()`, sky Clear at minute 780 (13:00) through `walk.waterloo.set`, `W.seed(7)` on the QA handle W, and step only with `W.advance`. Positions are metres east and south (x, z). Yaw is in radians: 0 faces north and π/2 faces west. The player is placed with `walk.go(x, z, yaw, pitch)` at pitch 0.18 unless stated. "Player camera" is the chase camera. "Wide camera" is set after every update with `walk.chase.camera.position.set` and `lookAt(player)`, independent of aim. Waits are on named events. Places loaded in the game on 2026-12-19: Ring Road (−322, −141), the SLC Great Hall (−262, −175), an SLC room by the west wall (−300, −165), University Avenue West (304.8, −27.4), Columbia Street West (−112.3, −637.9), the Erb Street edge of the loaded ground (1700, 520) and empty ground outside the map (3000, 3000). Sight lines were tested with physics occlusion: From (−322, −121) the player at (−322, −141) is visible and the SLC Great Hall is blocked. From (−262, −169) the Great Hall point is visible. From (−97.3, −637.9) the Columbia Street point is visible.

1. Milestone 1, player camera. Player at Ring Road (−322, −141), yaw π/2. `W.offence('assault',{seen:true})`. Expected: `wanted:changed` in the same update with level 1 and cause assault, and `state()` gives level 1, points 1, minor true, phase seen. The view shows Ring Road with nothing new drawn.
2. Milestone 1, escalation edges. Same pose. Four seen assaults give level 1 with 4 points, and a fifth gives level 2 with 5 points. Then `offence('robbery',{seen:true})` gives 11 points, level 3 and minor false. Two seen `causing-officer-death` give 41 points and level 4. One seen `assault-peace-officer-armed` gives 47 points and level 5. One more seen assault keeps level 5.
3. Milestone 1, wide camera and edge cases. Wide camera at (−322, 60, −101) (the middle value is metres above the ground). `offence('noise',{seen:true})` then `report('trespass',{at:[−322,−141]})`: level stays 0 and no event fires. Start a level 2 report episode with `report('break-and-enter',{at:[−322,−141]})`, advance 10 s, reload the page and read `state()`: level 2, phase search and remaining time within 0.1 s of the value saved at the last 5 s save. Write a save with level 7 and reload: the player loads unwanted, with one console warning.
4. Milestone 2, player camera. `W.officer(−322,−121,π)` (20 m north, facing south). Player at (−322, −141), yaw 0. `offence('assault',{seen:true})`: phase seen. `walk.go(−262,−175,0)` puts the player in the SLC Great Hall, out of the officer's sight. Expected: `wanted:lost` within 0.25 s, `wanted:search` 2.0 s (±0.25) later, and `wanted:cleared` with reason escaped 16.2 s (±0.1) after the search began.
5. Milestone 2, reset edge case. As check 4, but with `offence('assault-bodily-harm',{seen:true})` (level 2, not minor, T = 41 s). At 30 s into the search, `walk.go(−322,−141,0)` for 1 s, then back to (−262, −175). Expected: `wanted:seen`, progress back to 0, and the clear 41.0 s (±0.1 s) after the second `wanted:search`.
6. Milestone 2, wide camera. Wide camera at (−300, 50, −110). Officer and player as in check 4, then three seen `causing-officer-death` give 45 points and level 5, and the player moves into the Great Hall. Expected: progress 0.50 (±0.01) at 41.0 s into the search, and the clear at 82.0 s (±0.1 s).
7. Milestone 3, player camera. Player in the SLC Great Hall (−262, −175), yaw 0. `W.officer(−322,−141,0,true)`. `report('theft-under-5000',{at:[−262,−175],heading:0,mode:'foot'})`. Expected: phase search, zone centre at (−262, −175), radius 30 m at t = 0 and 50 m (±0.1) at t = 10 s. The officer's first two search points lie inside the zone, at least 8 m apart, and at least one has z < −175 (ahead, to the north).
8. Milestone 3, wide camera, vehicle zone. Wide camera at (304.8, 80, 12). `W.car(304.8,−27.4,0,25)` on University Avenue West heading north, `W.officer(304.8,−7.4,π)`, `offence('dangerous-driving',{seen:true})`, then the officer handle's `remove()` takes the officer away so sight is lost. Expected once the search starts: r(0) = 60 m, r(4) = 92 m, the centre drift at t = 4 s is 73.6 m (±0.5) along the stored heading, and the last seen point stays inside the circle at every 0.5 s sample until the clear.
9. Milestone 3, edge case. Player at (3000, 3000), empty ground outside the map. `report('assault',{at:[3000,3000]})` with one free officer from `W.officer(−322,−141,0,true)`. Expected: no search points, the officer task is respond to the centre, no console errors, and the clear at 16.2 s.
10. Milestone 4, player camera. Columbia Street West (−112.3, −637.9), yaw 0. `W.officer(−97.3,−637.9,π/2)` 15 m east, facing west, then `offence('assault',{seen:true})`. Expected: `demand()` gives 2 cruisers with 1 officer each and no drone, canine, roadblock or tactical unit.
11. Milestone 4, wide camera, growth. Wide camera at (−112.3, 70, −597.9). Same officer, then `offence('robbery',{seen:true})` with the player on foot. Expected at once: 4 cruisers with 2 officers each, 1 canine, 1 drone and spike strips false. After 20 s of total sighting: 6 cruisers.
12. Milestone 4, edge cases. Check 11 with sky Rain: no drone, and 7 cruisers after growth. `W.noUnits(true)`: the level holds and the request repeats every 5.0 s (±0.1). After `W.noUnits(false)` and a clear, a unit answer stamped with the old generation gets the patrol task.
13. Milestone 5, player camera. `W.car(304.8,−27.4,0,15)` on University Avenue West heading north, `W.officer(304.8,−7.4,π)`, `offence('robbery',{seen:true})`. Expected within 1 s: one roadblock line at 200 to 400 m of road distance ahead along University Avenue West, more than 120 m from the player, a spike-strip request 25 m before it on the approach, and a cruiser ETA under the player's ETA minus 2 s.
14. Milestone 5, wide camera. Wide camera 150 m above the roadblock point from check 13, looking down. Expected: the line spans the full northbound carriageway, with cruiser hold headings 30 to 45 degrees across it.
15. Milestone 5, edge cases. From check 13, turn the car to yaw π so the roadblock lies behind: released within 20 s. `W.car(3000,3000,0,8)` on empty ground at level 3: no road within 800 m, no roadblock, and a retry 10.0 s later. Clear the level: every roadblock unit gets the patrol task and police-response's unit count is unchanged.
16. Milestone 6, player camera. Player in the SLC Great Hall (−262, −175), yaw 0. `report('break-and-enter',{at:[−262,−175]})` describing the current outfit starts level 2 in search. Change the outer top and headwear through change-clothes: `wanted:description` with stale true. `W.officer(−262,−169,π)`, 6 m north facing the player: no `wanted:seen` over 5 s of walking. Hold Shift and W for 1 s (5.8 m/s): `wanted:seen` fires.
17. Milestone 6, seen change. As check 16 but with the officer placed before the change. Expected: the description updates with stale false, and the next sighting is recognised. Then, with the officer removed, change only the headwear: stale stays false (2 of 3 slots match).
18. Milestone 6, wide camera and hiding. Wide camera at (−300, 60, −125). `W.officer(−322,−121,π)`, player at (−322, −141), `offence('assault-bodily-harm',{seen:true})`, then at once `walk.go(−300,−165,π/2)` into the SLC room: the entry counts as seen, the zone centre moves to the Student Life Centre and 2 interior search tasks go out. From a report episode with no officer, the same entry gives no interior tasks. With `W.drone(304.8,−27.4)` above `W.car(304.8,−27.4,0,0)`, swapping into a second spawned car is recorded, not stale, and leaves the outfit fields unchanged.
19. Milestone 7, player camera. Ring Road (−322, −141). `offence('assault',{seen:true,instance:'a1'})`, then `report('assault',{instance:'a1'})`: no change. After the clear, `report('assault',{offenceTime:now−301})`: ignored. `report('assault',{offenceTime:now−30})`: a new episode in search.
20. Milestone 7, travel and skip. Level 1 in search: `canTravel()` is false. With 10 s remaining, `canSkipTime(20)` is true, and performing the skip clears with reason skip. Level 3 in search: `canSkipTime(20)` is false. Level 2 seen, then police-response's arrest event: clear with reason arrest, and every requested unit gets the patrol task.
21. Milestone 7, edge cases and wide camera. Wide camera at (−322, 60, −101). `walk.city.state.incident('Assault',15,[id])` with a resident witness and no catalogue offence starts level 1 in search. The same call within 1 s of a catalogue assault on that victim adds nothing. Teardown then setup twice in one frame leaves one subscription and one demand. Reloading while seen resumes in search with the full T. The response and custody tests still pass.
22. Milestone 8, player camera, every road. For each lane in `walk.plan.data.drives` at build time (41 lanes on 15 Waterloo roads on 2026-12-19, plus Kitchener roads once loaded), `W.car` at the lane midpoint along it at 15 m/s and level 3 gives a roadblock line on a road, or "no site" only where the lane ends within 800 m. Take a player camera view at University Avenue West.
23. Milestone 8, wide camera, highway rule. Wide camera 200 m above Columbia Street West (−112.3, −637.9), level 5 in a car there: 0 provincial cruisers, since no motorway or trunk road lies within 500 m. A level 5 zone touching any motorway or trunk segment in the graph at build time requests up to 2. The 2026-12-19 map has none, so that part applies once Highway 85 or Highway 7/8 loads.
24. Milestone 8, performance. Columbia Street West (−112.3, −637.9), level 5, 28 police agents. Over 600 updates the item's own update averages under 0.3 ms and never exceeds 1.5 ms. Average `walk.info().ms` rises at most 1 ms over the same view at level 0.
25. Milestone 8, edge case. Player at the Erb Street edge of the loaded ground (1700, 520). `report('break-and-enter',{at:[1700,520],mode:'foot'})` with one free officer: every search point lies on loaded navigation, and the clear comes at 41.0 s.

## Out of scope

- The wanted indicator, flashing, radar blips and sight cones: wanted-display-and-search-radar.
- Music that follows the level: dynamic-score.
- Officer behaviour, pursuit, force, dispatch, bases, the drone, canine and tactical units, roadblock parking and the spike-strip model: police-response, police-vehicle-fleet, emergency-dispatch and offscreen-city-simulation. Tyre deflation: vehicle-framework.
- Who witnesses and what they report: witness-reporting. Offence definitions and penalties: crime-catalogue.
- Arrest and booking: arrest-and-custody. Hospital and arrest outcomes: wasted-and-busted-outcomes.
- Follow-up after an escape: criminal-investigations. Naming the suspect: suspect-identification. Residents recognising the player: resident-recognition-and-disguise.
- Bribes and respray shops: not wanted.
