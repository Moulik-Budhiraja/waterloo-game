# Wanted level, search area and losing the police

## Summary

When this item is finished, the police want the player at one of five levels. Offences that officers see, or that residents finish reporting to 911, add heat, and heat sets the level. The level decides which units come: one or two cruisers at level 1, three at level 2, a roadblock, a spike strip and a drone at level 3, the tactical team at level 4 and every free unit at level 5. Police search a zone around the last seen position. The level clears after 30 to 82.5 seconds out of sight. Slipping indoors, changing clothes or switching vehicles helps only when no officer saw it. The rules work across the map and survive a reload.

## References

Game timings. I resampled the videos to 30 frames per second and counted frames.

- [GTA V, losing a 3 star wanted level](https://www.youtube.com/watch?v=ZeoMcDNqbsQ), uploaded 11 August 2020, 29.97 fps. The radar alternates red and blue while police see the player, about 16 frames per colour (240.5 to 241.6 s). The stars start to flash at 248.23 s and disappear at 288.27 s, 1,201 frames or 40.0 s. The half period of the flash grows from 6 frames at the start to 13 at the middle and 34 at the end. The radar tint lasts until 250.1 s, so the flash starts slightly before it ends here. Take the length and the slowing flash.
- [GTA V, How to Lose Your Wanted Level](https://www.youtube.com/watch?v=yT4iCYsdwTk), uploaded 17 September 2013, 29.97 fps, two stars. The radar tint stops at 22.4 s, the white and grey flash starts at 36.17 s and the stars disappear at 69.00 s. The flash lasts 985 frames or 32.8 s.
- [Dispatch.meta, GTAMods Wiki](https://gtamods.com/wiki/Dispatch.meta), last edited 13 March 2025, and [a full copy of the file](https://pastebin.com/7HbhkjPh), undated. They agree on the level thresholds (50, 180, 550, 1200, 3800), search radii (145, 227.5, 340, 510, 850 m) and evasion times (30, 37.5, 45, 56.25, 82.5 s). The copy also gives spawn delays (10 to 30 s), order distances (200 m on foot, 350 m in a vehicle), immediate detection at 25 m and the officers sent per level. Both are community copies. The two measured flashes are 4.7 and 5.0 s shorter than the listed times for two and three stars, so this spec splits the listed time into 5 s of steady stars and the flash. The split is an inference. Neither video shows a plain 5 s steady phase: the second has 13.8 s of stars blinking on and off.
- [Wanted Level in GTA V, GTA Wiki](https://gta.wiki/wiki/Wanted_Level_in_GTA_V), read 22 December 2026. One or two cars at one star, at least three at two, and fleeing an arrest raises one star to two. Take the rules, not timings.

Waterloo sources.

- [O. Reg. 397/23, Vehicle Pursuits](https://www.ontario.ca/laws/regulation/230397), consolidated 31 July 2024, current to 9 December 2026. Section 11 forbids deliberate contact except to protect life or pin a stopped car, and allows officers to position cars to hold a vehicle in place. Roadblocks here are parked cars, never rams.
- [Report of a spike strip stop in Waterloo](https://ca.headtopics.com/news/waterloo-regional-police-use-spike-strip-to-stop-fleeing-90885818), 19 December 2026. Police combined a rolling block and a tire deflation device near King and Northfield on 26 November.
- [WRPS remotely piloted vehicle](https://wrps.ca/programs-and-initiatives/remotely-piloted-vehicle), read 22 December 2026. Police use it for searches and large gatherings. The air unit is this drone, not a helicopter.
- [WRPS release on a shooting and kidnapping](https://wrps.ca/news/waterloo-regional-police-continue-investigate-shooting-and-kidnapping-incident), 2026. The canine unit and the Emergency Response Team found a suspect who ran from a traffic stop.
- [Stop Stick product page](https://stopstick.com/product/stop-stick/), read 22 December 2026. Sticks are 3 ft long with 36 hollow quills, four fill a 12 ft (3.7 m) sleeve, and the cord is 80 ft (24 m). Take the sizes and slow leak, not the name or logo.

## Player experience

The player shoves someone outside the Davis Centre while an officer stands 30 m away. Half a second later the officer shouts and comes over, and a cruiser is on its way. The player walks around the corner. The officer runs to that corner, looks around, then checks the paths beyond it. The siren stops. If the player stays out of view for 30 seconds, the officers return to patrol.

At level 3 cruisers block the road ahead and a drone hums overhead, so trees, roofs and underpasses matter.

In a good version the player always knows why police found them: a sight line, a caller or a car they recognised. In a bad version officers walk straight to a hidden player, cars appear in view, the level clears while an officer is looking, a costume change in front of a cruiser works, or the level clears before anyone arrives.

This item draws no stars or map cones. `wanted-display-and-search-radar` draws them from the state below. Until then, the player reads the situation from the police.

## Behaviour and numbers

All times are active game seconds, so pausing stops them. Values without a source are marked "chosen".

### Heat and level

Each offence belongs to one class. Heat, caps and classes are chosen to give levels like the wiki's examples on GTA V's thresholds.

| Class | Heat | Highest level it can feed | Offences |
| --- | --- | --- | --- |
| None | 0 | 0 | Anything only bylaw or campus officers answer: noise, nuisance party, parking |
| Petty | 50 | 1 | Theft and mischief under $5,000, refusing to leave, public intoxication |
| Minor | 60 | 2 | Assault without injury |
| Moderate | 110 | 3 | Weapon shown, vehicle theft, break and enter, theft and mischief over $5,000, dangerous or impaired driving |
| Serious | 190 | 3 | Assault causing bodily harm, assault on an officer, unarmed robbery, flight from police in a vehicle |
| Grave | 550 | 5 | Armed robbery, a gun fired, arson, a person killed |
| Extreme | 1200 | 5 | Shooting at or killing an officer, an explosion near people |

Running from an officer on foot is a special entry with 180 heat that feeds up to level 2 and counts once per episode. Flight in a vehicle also counts once per episode.

For level L, `H(L)` is the total heat from offences whose cap is at least L. The level is the largest L with `H(L) >= T(L)`, where T is 50, 180, 550, 1200, 3800. Total heat stops at 10,000.

| Input | Result |
| --- | --- |
| No offence, or only class None | Level 0 |
| One petty theft, H(1) = 50 | Level 1 |
| One hundred petty thefts, H(1) = 5000, H(2) = 0 | Level 1 |
| Two or three assaults, 120 or 180 | Level 1 or 2 |
| Petty theft, then running, H(2) = 180 | Level 2 |
| Car theft and flight, 300 | Level 2, and level 3 after three dangerous driving entries, 630 |
| One shot fired, 550 | Level 3 |
| Officer shot at once, 1200 | Level 4 |
| Three extreme offences, 3600 | Level 4, and level 5 after one more grave offence, 4150 |

This item keeps a table from offence ID to class. For an offence missing from it, use the maximum penalty in years, which survives any rescaling of severity: under 5 is petty, 5 to under 10 minor, 10 moderate, over 10 but short of life serious, and life grave. An officer as victim raises the class by one. A gun fired or a death makes it at least grave. An offence police do not answer is always None.

- An offence an officer saw counts 0.5 s later (chosen, so the act and the response connect).
- An offence event ID counts once, however many people saw it. The same act on the same victim within 5 s counts once (chosen, for combinations). Dangerous driving and trespass count at most once per 30 s (chosen).
- Reported heat counts toward levels 1 to 3 only, until an officer has seen the player in this episode. Then it counts in full.
- The level only rises or clears to 0.

Fleeing means moving away at over 2 m/s for 3 s after an officer's command, or not stopping within 6 s of a cruiser signalling from within 40 m (chosen).

### Sight

Check each officer five times a second, spread across frames. An officer sees the player when `perception` reports a clear line to the head or chest inside the cone and range below. Ranges are chosen around GTA V's 25 and 45 m detection distances.

| Observer | Day | Night, lit | Night, unlit | Cone |
| --- | --- | --- | --- | --- |
| On foot | 60 m | 35 m | 18 m | 120 degrees |
| In a cruiser | 80 m | 50 m | 40 m, headlights | 120 degrees forward |
| Drone, 60 m up | 120 m across the ground | 120 m | 90 m, thermal | All round, downward |

Fog multiplies range by 0.5 and heavy rain or snow by 0.7 (chosen). Recognition range is the table value times weather times the look multiplier, with a floor of 8 m.

Recognition takes 0.2 s up to 25 m, then rises in a straight line to 1.5 s at the edge of the range (chosen). When the range is 25 m or less, it takes 0.2 s everywhere. Partial recognition drains at the rate it fills. Once an officer has recognised the player, that officer keeps them to 1.25 times the range.

### The hiding clock

| Level | Search radius | Hidden time to clear |
| --- | --- | --- |
| 1 | 145 m | 30 s |
| 2 | 227.5 m | 37.5 s |
| 3 | 340 m | 45 s |
| 4 | 510 m | 56.25 s |
| 5 | 850 m | 82.5 s |

- The first 5 s are steady and the rest flash.
- `hidden` starts at 0 when the last officer loses sight and grows by the clock rate. The rate is 1, or 0.5 while a building is contained, or 0 while the player waits for the first unit.
- Any officer's recognition sets `hidden` to 0 and moves the zone centre to the player. A new offence that counts also sets it to 0.
- A resident's completed 911 sighting moves the centre to the reported place and lowers `hidden` to half the time if it was higher. It counts at most once per 20 s (chosen).
- The clock runs at the same rate inside and outside the zone.
- `cooling = clamp((hidden - 5) / (time - 5), 0, 1)`. The display's flash half period is `0.2 + 0.93 * cooling^2` s: 0.20 s at 0, 0.43 s at 0.5 and 1.13 s at 1. These match the first video.
- If recognition and the end of the clock land in one update, recognition wins.

### Units

| Level | Cruisers and officers | Roadblocks | Others | Most officers |
| --- | --- | --- | --- | --- |
| 1 | 1 cruiser below 100 heat, 2 from 100, two officers each | 0 | None | 4 |
| 2 | 3, six officers | 0 | None | 6 |
| 3 | 4, eight officers | 1 | 1 drone, 1 canine handler | 11 |
| 4 | 4, eight officers | 2 | 1 drone, 1 canine handler, 1 tactical vehicle with six officers | 19 |
| 5 | 5, ten officers | 3 | 2 drones, 1 canine handler, 2 tactical vehicles with four officers each | 25 |

Each roadblock adds two officers and one to three cruisers. Officer counts follow GTA V's 4, 6, 8 and peak of 24. Level 5 takes these numbers from all free units but leaves two cruisers for the rest of the city (chosen). If fewer are free, send what exists and record the shortfall.

- Ask for the first unit to arrive within 45 s at level 1, 30 s at level 2 and 20 s from level 3 (chosen).
- A unit that is not already on the streets nearby may enter only out of the player's view and at least 200 m away by road, or 350 m when the player is in a vehicle.
- Replace a lost unit after 20 to 30 s at levels 1 and 2 and after 10 to 20 s from level 3, drawn from the episode seed.
- The drone arrives 20 s after level 3 starts, flies at 15 m/s and stays 60 m above ground and 80 m to one side of the player or search point. It cannot see through roofs, tree crowns or bridges. It does not fly in thunderstorms, freezing rain or gusts over 12 m/s. One more cruiser comes instead (all chosen).

### Searching the zone

The first officer goes to the exact last seen point. For the next 10 s the others take points within 60 degrees either side of the direction the player was moving. After that they spread over the whole zone. Points are at least 40 m apart and snapped to roads for cars and to paths for officers on foot. An officer pauses 4 s at a point and turns to look. A cruiser passes at 30 km/h or less with lights on and siren off. A visited point rests for 30 s. All are chosen.

The search code never receives the player's position. It gets only the last seen point, heading, description, zone and seed.

### Indoors

If no officer saw the player enter, police do not go in unless a caller inside reports the player.

If an officer saw the entry or saw the player through the door, the building is contained. The centre moves to that door, two officers go in, and the others cover up to four exits. They sweep public rooms nearest the door first, 8 s per room and at most six rooms (chosen). The clock runs at half rate until the sweep ends, then at full rate with the normal radius. Officers do not enter private homes at levels 1 and 2. They hold the exits for the time six rooms would take, 48 s.

### Changed looks

Police hold a description: top, bottom, headwear, covered face, and vehicle colour, model and plate.

| What differs from the player's look | Range multiplier |
| --- | --- |
| Nothing | 1 |
| Outer clothing or headwear, or a vehicle police do not know | 0.4 |
| Both | 0.16, so 9.6 m by day on foot |

A witness description of quality q from 0 to 1 multiplies range by `0.4 + 0.6q`. Any multiplier below 1 also triples recognition time. Sprinting in view doubles a changed-look multiplier, to at most 1. All are chosen.

A change counts as seen if any officer or drone had the player recognised at any time from 1 s before it starts until 1 s after it ends. A seen change updates the description at once and gives no benefit. A resident who saw it updates the description only when their call finishes. An officer within 15 m of an abandoned known car moves the centre there and learns that the player left it.

### Roadblocks and spike strips

A block needs level 3, the player in a vehicle, a sighting in the last 10 s and a speed over 5 m/s. It goes on the likeliest road ahead at `clamp(14 s * speed, 250 m, 600 m)` by road: 250 m at 5 m/s and 600 m at 43 m/s, the speed one car reached on Phillip Street in today's game. At least 45 s pass between blocks (chosen).

The road must be 5.5 to 20 m wide. Cruisers are 5.05 m long and 2.0 m wide, turned 30 degrees, so each covers 5.37 m with 1 m between them. Use `ceil((width - 1) / 6.37)` cruisers: one at 5.5 m, two at 12.6 m, three at 20 m. The gap at each curb is never over 1.0 m, so a car must slow down and mount the curb to pass. No block stands within 25 m of an ION crossing, 15 m of a junction or crosswalk, or in front of a hospital or fire station.

One officer stands at the curb 40 m before the block. When the player is `clamp(3 s * speed, 40 m, 130 m)` away, the officer pulls a 3.7 m strip across the player's lane in 0.6 s. The strip leaves about 8.8 m of a 12.5 m road clear. Each tyre that crosses goes flat over 20 s. The officer pulls the strip back in 1.5 s, starting 0.5 s after the player passes. If another vehicle is closer to the strip than the player, the officer waits. No strip goes down when road snow is deeper than 3 cm. These values are chosen.

A block packs up in 10 s once the player has been over 200 m away for 20 s, or when the level clears.

## States and edge cases

| State | Enter | Leave |
| --- | --- | --- |
| Clear | Start, or an episode ends | Offence counted |
| Responding | A report describes the player and no officer has seen them, or a reload | Recognition goes to Seen. First unit in the zone, or 240 s, goes to Search |
| Seen | Any officer recognises the player | Last officer loses sight goes to Lost |
| Lost | Last officer loses sight | Recognition goes to Seen. 5 s pass goes to Search |
| Search | Officers work the zone | Recognition goes to Seen. Time reached goes to Clear |
| Held | An arrest starts | Escape adds the running offence and goes to Seen. A completed arrest goes to Clear. In any state, a knockout goes to Clear |

A crime in front of an officer: contact at 0 s creates the offence event, 0.5 s counts it, and the same update sends `wanted:changed`, then `wanted:seen`, then the unit request. A swing cancelled before contact produces nothing.

A report: the call finishes at `t1`, the level and unit request follow in that update, the first unit enters the zone at `t2`, and the level clears at `t2` plus the hidden time if nobody finds the player. A call stopped before `t1` produces nothing. A report with no usable description of the player goes to investigators and leaves the level at 0.

- If the only officer who saw the act is knocked out within the 0.5 s, the act does not count yet. After 20 s without a radio answer, a report goes out for that place with no description.
- Fast travel, waiting and sleeping are refused at level 1 and above with "You can't do that while police are looking for you."
- Every episode has a number. A unit, route or placement result with an older number is dropped and its unit released.
- If a unit request fails, retry after 5, 10 and 20 s, then every 20 s. The 240 s limit still starts the clock.
- If a cruiser cannot reach a block point in time, cancel the block and try again after 45 s.
- On teardown, release every unit, remove blocks and strips, and lift the travel lock.
- Save when the level or state changes and at most once per second otherwise. Keep the episode number, seed, offences, last seen point and heading, description, state and `hidden`. On load, every level resumes in Responding with `hidden` at 0 and asks for its units again, so the clock waits for police and a reload is never an escape. `arrest-and-custody` restores an arrest. Blocks are not saved. Data that fails validation loads as level 0.
- On a bus or train, the player counts as being in a vehicle police do not know, unless an officer saw them board.
- Darkness, weather and season act only through sight, the drone and the strip rule.

## Interfaces

None of the three dependency specs exists on 22 December 2026. The assumed contracts come from their wishlist entries. Bind them all in `src/things/wanted-level/ports.ts`.

**Uses**

| From | Assumed contract | If it is missing |
| --- | --- | --- |
| `crime-catalogue` | Offence entries with ID, responder and penalty range, and an event with ID, offence, place, time and victim | Read `CityState.incident` as described below |
| `witness-reporting` | A completed call with offence event ID, place, clothing, build, vehicle, partial plate, direction and quality | Treat quality as 0.5 |
| `police-response` | A list of officers with pose, vehicle and state, the command and arrest events, and calls to request, send and release units | See the hooks below |
| `perception` | A line of sight test with light level | `clear()` in `src/response.ts`, which measures 0.16 ms for 60 m |

Hooks beyond what those entries promise, each owned by `police-response`:

- **Hold an officer at a pose**, for checks. Until it exists, use a stand-in built from `models.street[1]` that only watches.
- **Enter out of view at a minimum distance.** Until it exists, wait for real travel under the 240 s limit.
- **Park a pair of cruisers at a point.** Until it exists, this item places two parked fleet vehicles there while the point is out of view.

`tyres-wheels-and-mechanical-damage` owns flat tyres. Until it offers a puncture call, limit the vehicle to 14 m/s over 20 s. `change-clothes` and `vehicle-framework` own the change events. Until they exist, the QA call `look()` makes the change.

**Provides**

- `state()` returns level, state, heat, centre, radius, hidden, cooling, flash half period, contained building, episode and whether an officer sees the player now.
- `observers()` returns ID, position, heading, range and cone for each officer and drone.
- Events, in the order sent within one update: `wanted:changed`, `wanted:seen`, `wanted:lost`, `wanted:search`, `wanted:units`, `wanted:strip`, `wanted:cleared`. The last has a reason (`evaded`, `arrested` or `incapacitated`) and the record `criminal-investigations` needs: offences, description and last seen point.
- `locked()` for fast travel, waiting and sleeping.
- `walk.wanted` under `?qa`: `reset(seed)`, `officer(id, x, z, heading)`, `offence(id, {seen})`, `report(id, x, z, quality)`, `look(change)`, `block(lane, s)`, `level(n)`, `units(on)`, `light(kind)`, `state()`, `log()` with game times and `stats()`.

**Existing code**

- `src/response.ts`, `src/response-view.ts` and `src/custody.ts` run one scripted incident at a station. `police-response` and `arrest-and-custody` replace them, so this item does not edit or delete them. Their callers are `src/main.ts` (offer, action, place title, `go()`, restore, custody hold), `src/crowd.ts:260` and `src/city-state.ts`. `tests/response.test.mjs`, `tests/custody.test.mjs`, `tests/response-play.mjs` and `tests/custody-play.mjs` cover them and must still pass. The two play scripts need Node 24, because Node 26 removed the transform mode they use. While that code exists, its officer does not count as an observer, so one shove cannot cause two arrests.
- `CityState.incident()` in `src/city-state.ts` adds to `reports` and `owed`. It is called from `src/connections.ts` (shoplifting, bag taken, collisions, assault), `src/cabins.ts` (assault on a driver) and `access()` (car theft). Keep the money and trust effects. If the catalogue has not replaced it, add one optional callback there and map its text to classes: "Shoplifting" and "Bag taken" petty, "Assault" minor, "Car theft" and "Vehicle collision" moderate, "Fatal collision" grave. Count it as a finished report when it has witnesses. Paying restitution does not change the level.
- `travel()` in `src/main.ts` checks `locked()` first. `go()` does not, because the hospital, reload and QA use it.
- The save key `waterloo.city.1` stays as it is. This item saves under `wanted-level` in `save-state`.

## Coverage

The rules cover the whole streamed map with no placement list and at most one episode. Search points, exits and blocks come from the `navigation` graph at run time, so new districts work when they load.

Roadblocks use any driving lane that meets the width and exclusion rules. Today that means the 41 lanes in `campus.json` `drives`, which cover 15 named streets. On campus paths, cruisers stop at the nearest drivable point and officers continue on foot. Kitchener uses the same graph and radii. Cut the zone at the edge of the loaded map and keep at least one search point per officer inside.

Nothing is placed permanently.

## Art direction

The one asset is the spike strip, because no wishlist item owns one.

- **Shape:** four sticks 0.914 m long with a triangular section 45 mm on a side (section chosen), in one black fabric sleeve 3.7 m long. A 24 m cord 4 mm thick runs to a hand reel 0.18 m across. The quills stay hidden inside.
- **Material:** black woven nylon from the material library with dusty scuffs, and yellow reflective end caps 40 mm long. No text, name or logo.
- **Animation:** the strip slides out flat in 0.6 s and back in 1.5 s, and follows the road crown within 5 mm.
- **Detail levels:** 1,200 triangles to 25 m, 200 to 80 m, hidden beyond 80 m. One 512 px texture set and two draw calls.
- **Source and export:** `tools/things/wanted-level/spike-strip.py` and `public/assets/things/wanted-level/spike-strip.glb`. Render it beside the approved sedan.

## Milestones

```json
[
 {"title": "Offence heat, five levels and saved state", "goal": "Offences add heat by class, set levels 1 to 5, count once per event and survive a reload, with QA calls and an event log."},
 {"title": "Officer sight and the hiding clock", "goal": "Officers recognise the player by range, cone, light and time, and the level clears only after the listed time out of sight."},
 {"title": "911 reports and waiting for the first unit", "goal": "Finished calls start or refresh an episode, and the clock waits for the first unit or 240 seconds."},
 {"title": "Cruisers for levels 1 and 2 and the zone search", "goal": "One to three cruisers go to the last seen point and search the zone without knowing where the player is."},
 {"title": "Hiding indoors and contained buildings", "goal": "An unseen entry hides the player, and a seen entry brings a door guard, a room sweep and a half-rate clock."},
 {"title": "Changing clothes and switching vehicles", "goal": "Unseen changes shorten recognition range and seen changes update the description."},
 {"title": "Spike strip model and pull animation", "goal": "One Blender strip with two detail levels, a cord and a reel slides across a lane and back."},
 {"title": "Roadblocks and strip deployment", "goal": "At level 3 cruisers block the road ahead by the width rule and an officer pulls a strip that flattens tyres."},
 {"title": "Drone, canine and tactical units for levels 3 to 5", "goal": "The listed units join at each level, and the drone cannot see through cover."},
 {"title": "Endings, travel lock, old incidents and whole-map coverage", "goal": "Every ending cleans up, old incident calls feed the level, and it runs on every street inside its budget."}
]
```

## Acceptance checks

**Common setup.** Open the game with `?qa`, call `walk.freeze()`, set the sky to Clear and the minute to 780, then call `walk.wanted.reset(7)`. Advance only with `walk.update(1/24)`, where 24 updates are one second. Lettered officers are held at fixed poses. Coordinates are metres east (x) and south (z). Camera entries give position, then target, with height as the second number. Stand the player within 130 m of any camera target, because farther ground is not loaded. Wait for the named events, not for frame counts. The poses, walks, sight lines, cameras and drive below were rehearsed in the game on 22 December 2026. Each milestone adds the `walk.wanted` calls its checks use.

**Fixture D, Davis Centre.** Player at (21.41, -319.976), yaw 1.833, pitch 0.05. Officer A is at (42.6, -298.8), heading 0.785, 30 m away. Officer B is at (36, -324), heading 1.840, 15 m away. Holding W walks into the building at 1.93 m/s and crosses the door between 10 and 11 s. Officer A's line breaks between 6 and 7 s. Officer B's line never breaks. Wide camera DW: (90, 45, -250) to (30, 4, -320).

**Fixture P, University Shops Plaza.** Player at (268.4, -239.2), yaw 1.44, pitch 0.12. Officer C is at (268.4, -209.2), heading 0. Holding W breaks the line between 2 and 3 s. Wide camera PW: (300, 28, -190) to (262, 7, -238).

**Fixture S, Phillip Street.** The player drives a sedan placed on lane 16 at s = 120, (409.3, -334.0), heading 0.497. The forced block is at s = 400, (275.9, -580.2), where the road is 12.56 m wide. Wide camera SW: (232, 34, -548) to (276, 7, -580), with the player standing at (314, -509.8).

1. Milestone 1, player camera. D with officer A. Call `offence('assault', {seen: true})` and advance 1 s. The log shows one `wanted:changed` to level 1 at 0.5 s (within 0.05 s). The player faces the red entrance and the HUD is unchanged.
2. Milestone 1, wide. D with camera DW. Reset before each row of the heat example table and enter its offences with `seen: true`, each with a new victim. Every row gives the listed level.
3. Milestone 1, edge. D with officer A. Send the same assault event ID three times, then a second hit on the same victim 2 s later. Heat is 60. Reload the page. Level 1 and heat 60 return, in state Responding with `hidden` at 0.
4. Milestone 2, player camera. D with officer A at level 1. Hold W for 13 s, then release. `wanted:lost` comes between 6 and 7 s, `wanted:search` 5.0 s later and `wanted:cleared` 30.0 s after `wanted:lost`, each within 0.25 s. The player is inside the atrium when it clears.
5. Milestone 2, wide. D with camera DW, both officers held and level 3 set. Stand still for 60 s. The state stays Seen and `hidden` stays 0. Remove both officers. The level clears 45.0 s later (within 0.25 s), and at 25.0 s the flash half period is 0.43 s (within 0.01 s).
6. Milestone 2, edge. D with officer A at level 1. Walk until `wanted:lost`, release W, wait 29.5 s, then move officer B to (14.0, -318.0), heading 1.833, 5 m behind the player and facing them. `hidden` returns to 0 within 0.45 s and the level stays 1.
7. Milestone 2, edge. D at minute 1380 with `light('unlit')`. Hold an officer on foot at (35.55, -305.83), 20 m away, then at (32.02, -309.37), 15 m away, both heading 0.785. The first never recognises the player in 10 s. The second does within 0.45 s.
8. Milestone 3, player camera. P with no officer. Call `report('theft-under', 268.4, -239.2, 1)`. Level 1 and state Responding start in that update. Stand still for 100 s with units disabled. `hidden` stays 0.
9. Milestone 3, wide. P with camera PW. Repeat check 8, then hold an officer at (300, -330), inside the 145 m zone and facing away with heading 0. State Search starts in that update and the level clears 30.0 s later (within 0.25 s).
10. Milestone 3, edge. P. Report one extreme offence at quality 1. The level is 3. Place officer C. The level becomes 4 within 1.9 s. Reset, disable units and report one theft. The clock starts at 240 s and the level clears at 270 s (within 0.5 s).
11. Milestone 4, player camera. P at level 1 with 60 heat and real units. One cruiser enters out of view and arrives. Its first position is at least 200 m away by road and outside the view cone. Its officers walk toward the player and are visible from the player camera.
12. Milestone 4, wide. P with camera PW at level 2 with 180 heat. Wait for three arrivals, then move the player with `walk.go(21.41, -319.976, 1.833)`. The first officer goes to within 2 m of the last seen point. Every assigned point lies within 227.5 m of the centre and at least 40 m from the others.
13. Milestone 4, edge. Run check 12 twice with seed 7, sending the player to Davis the first time and to (57.8, 58.1) the second. The search point lists for the first 30 s are identical.
14. Milestone 5, player camera. D with officer B at level 1, 120 heat and two real cruisers. Hold W for 16 s. The building is contained, two officers come through the red entrance into the atrium, and the clock rate is 0.5 once the player is out of sight.
15. Milestone 5, wide. D with camera DW. Repeat check 14. Two officers enter, and the others stand within 5 m of different exits.
16. Milestone 5, edge. D with officer A. Hold W for 16 s. No building is contained, no officer enters during the search and the clock rate is 1.
17. Milestone 6, player camera. P with officer C at level 1. Hold W for 5 s, then call `look('coat')`. The change is unseen. Hold an officer on foot at (284.9, -225.5), heading 1.047, 30 m away with a clear line. The player is not recognised in 10 s. From (276.2, -230.5), 20 m away on the same heading, recognition takes 0.6 s (within 0.25 s).
18. Milestone 6, wide. P with camera PW. Hold W for 5 s with officer C, remove the officer, then call `look('vehicle')`. The description keeps the old look and the multiplier is 0.4. Call `look('coat')` as well. The multiplier is 0.16 and the day range on foot is 9.6 m.
19. Milestone 6, edge. P with officer C and the player standing still. Call `look('coat')`. The change is seen, the description updates in that update and the multiplier stays 1. Repeat with the change starting 0.5 s after `wanted:lost`. It still counts as seen.
20. Milestone 7, player camera. Stand at (314, -509.8), yaw 0.496. Place the strip 5 m ahead across the lane and play it out and back. It takes 0.6 s and 1.5 s, stays within 5 mm of the asphalt and reads as a black sleeve with yellow ends.
21. Milestone 7, wide. Same strip with camera SW, then the standard rig beside the approved sedan. The strip is 3.7 m long. The two detail levels have at most 1,200 and 200 triangles.
22. Milestone 7, edge. Cancel the pull after 0.3 s and play it back. The strip returns to the reel without a jump, and after removal no mesh, collider or texture remains in `renderer.info`.
23. Milestone 8, player camera. S at level 3 with `block(16, 400)`. Hold W. The strip starts out when the car is 3 s or 40 m away, whichever is farther. Wait for `wanted:strip`. Both front tyres are flat 20 s later, or the 14 m/s limit applies.
24. Milestone 8, wide. Camera SW with the same block. Two cruisers stand 30 degrees across the road with 1 m between them and 0.3 to 0.5 m at each curb. Nothing overlaps the curb or trees.
25. Milestone 8, edge. S at level 3. Request a block at the ION crossing of University Avenue near (326, -103), then one with 5 cm of road snow. The first is refused. The second has no strip. Clear the level and the remaining block packs up in 10 s.
26. Milestone 9, player camera. D at level 3 with real units. The drone arrives 20 s after the level starts (within 1 s), 60 m above ground. Turn toward it with the camera pitched fully up. It is visible against the sky. Walk inside, and it loses sight at the roof edge.
27. Milestone 9, wide. D with camera DW. Set levels 3, 4 and 5 in turn and wait for each roster. Counts match the unit table. With only four free cruisers at level 5, two are sent, two stay free and the shortfall is 3.
28. Milestone 9, edge. D at level 3 in a thunderstorm. A fifth cruiser comes instead of the drone.
29. Milestone 10, player camera. P at level 1. Open the map with M and press 1. The game shows the lock message and the player stays put. Finish an arrest. The log ends with `wanted:cleared` and reason `arrested`, and pressing 1 then travels to the Arts Quad.
30. Milestone 10, wide. Camera SW, then DW and PW with the player at each fixture. Run an episode at level 2 in each place and clear it. Every unit is released, and no block, strip or officer hold remains 15 s later.
31. Milestone 10, edge. Call `CityState.incident('Assault', 25, [], 17)`. The level stays 0. Call it with one witness ID. The level becomes 1 and $25 is owed. Knock the player out. The reason is `incapacitated`. A unit result with the old episode number is then dropped.
32. Milestone 10, coverage. For every one of the 41 lanes, ask for a block every 100 m. Each request gives a valid block or one named reason for refusal, and none throws.
33. Milestone 10, performance. D at level 5 with 25 officers for 60 s on the reference laptop. `stats()` shows a mean of at most 0.5 ms and a 99th percentile of at most 2 ms per frame for this item, and at most 125 officer sight tests plus 10 drone tests per second. For comparison, a whole `walk.update` averages 0.65 ms at D and 0.90 ms at S today on an Apple laptop.

## Out of scope

- Stars, radar tint, map blips and sight cones: `wanted-display-and-search-radar`.
- How officers drive, speak, use force and arrest, and the drone body: `police-response`.
- Cuffs, booking and seizure: `arrest-and-custody`. Courts: `criminal-court-process`.
- What counts as an offence and its penalty: `crime-catalogue`. Who calls 911 and what they say: `witness-reporting`.
- Detectives: `criminal-investigations`. Naming the player: `suspect-identification`. Radio: `police-radio-and-dispatch`. Music: `dynamic-score`. Cruisers: `police-vehicle-fleet`.
- Residents who commit crimes: `police-response`, without a level.
