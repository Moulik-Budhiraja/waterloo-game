# Porch lights, garages and backyard lights

## Summary

Every residential front door on the map gets a real lamp that lights the step, the door and the path in front of it. Some garages gain a pair of coach lamps, and some gain a two-headed motion flood that snaps on when a person, a vehicle or a large animal moves inside its zone. In summer some back yards have a string of warm bulbs on a pole, and a few front walks have low path lights. Each lamp follows its household, so the street comes on house by house at dusk, thins out at bedtime and leaves some houses dark because the people are away or asleep. The windows of a house agree with its lamps, both beside the player and across town. The lamps can be broken, stay broken over a reload and are later repaired.

## References

| Source | Date | What it shows | What to take |
|---|---|---|---|
| [City of Waterloo Property Standards Bylaw 2011-122](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/property-standards-bylaw/) | 7 November 2011 | Section 5.2.2 forbids light trespass that disturbs neighbours. Section 5.2.3 says "Sensor activated lighting shall not be triggered by activity off the property." | Most floods stop short of the sidewalk. The badly aimed ones are the exceptions that react to the player on the sidewalk. |
| [EIA 2024 RECS table HC5.1](https://www.eia.gov/consumption/residential/data/2024/hc/pdf/HC5.1_2024.pdf) | Preliminary, March 2026 | 41.68 of 82.51 million detached homes leave no outdoor bulb on all night, so 49.5% leave at least one on. For attached homes 4.76 of 8.65 leave none on, so 45.0% leave one on. 6.88 of 82.51 million detached homes, or 8.3%, leave five or more on. | Shares for all-night lamps and for path lights. |
| [EIA 2024 RECS table HC5.7](https://www.eia.gov/consumption/residential/data/2024/hc/pdf/HC5.7_2024.pdf) | Preliminary, March 2026 | In the Midwest, 43.0% of homes leave one on. | A check that the share is similar in a climate like Waterloo's. |
| [EIA article on lighting](https://www.eia.gov/todayinenergy/detail.php?id=67368) | 23 March 2026 | LEDs are now the main bulb type in US homes. | Lamps switch at once, with no warm-up. |
| [Ontario Building Code 9.34.2.1](https://www.buildingcode.online/2171.html) | Undated copy of the code | Every residential entrance needs an exterior light with an indoor wall switch. | Every front door gets a lamp. |
| [Arel wall light mounting guide](https://arellighting.com/blogs/news/how-high-to-mount-outdoor-wall-lights-us) | 2 November 2026 | Lamp centres near 66 in (1.68 m), 400 to 800 lm, 2700 K or lower, path lights 14 to 24 in high and 6 to 8 ft apart. | Heights, output and path spacing. |
| [Bulbrite 812483 string](https://bulbrite.com/products/812483) | Page seen December 2026 | 48 ft, 15 sockets 36 in apart, 1 W, 60 lm, 2700 K. | Socket spacing and bulb output. |
| [Kichler 15820AZT27 path light](https://www.kichler.com/products/landscape-lighting/path-and-spread/landscape-led-path-light-15820azt27) | Undated | 23.2 in high, 6.25 in wide, 160 lm, 2700 K. | Path light size and output. |
| [Defiant motion light, Home Depot Canada](https://www.homedepot.ca/product/heath-zenith-180-degree-motion-sensing-security-light-with-bulb-shields-bronze/1000407990) | Undated | 180° sensor, up to 70 ft (21.3 m), timer of 1, 5 or 20 min, 2,372 lm, 17 × 13 × 8.5 in. | The flood, its fan and its holds. |

The EIA figures are for the United States. No Canadian equivalent was found, and no street-level survey of house lamps in Waterloo was found. Which house has which lamp is therefore a seeded draw, and every light record this item makes sets the record field `inferred: true`. Its `evidence` is an object of strings, such as `{share: 'EIA 2024 HC5.1'}`. No gameplay footage was timed. This item adds no player action, so no feel value depends on footage.

## Player experience

The player walks along The Lions Gate at 19:00 on an October evening. One porch lamp comes on, then another a few minutes later. Each makes a warm pool on its step and catches the brick beside it. One is noticeably whiter than its neighbours. Behind most of them the windows are lit.

The player passes a driveway and a garage flood snaps on with a small click, cold white. The player walks on, and a minute after the last movement in the zone the flood goes out. The next garage has a flood too, but it is aimed at its own driveway and does nothing until the player steps onto the property.

By 23:00 some lamps have gone out just before the bedroom windows did. At 02:00 about half the porches are still lit and nearly all windows are dark. Here and there a house has no light at all because its people are away. In July a back yard glows under a loop of bulbs, and it goes dark before the people go to bed.

In a good version the player can tell a home where people are up from one where they are asleep or away. In a bad version every house lights in the same second, a flood trips through a wall or for a swaying tree, or a window is dark up close and lit from across the street.

There is no prompt, marker or text.

## Behaviour and numbers

### Draws

Every random choice is the first value of `random(seed(JSON.stringify([worldSeed, key, date, 'residential-night-lighting', slot, purpose])))`. `seed` is the 32-bit FNV-1a in `src/things/resident-model/` and `random` is the one in `src/geo.ts`. `worldSeed` is 1 until `daily-routine-planner`, which has no code yet, supplies its own. The household key is `home/BLOCK/DOORINDEX` and the garage key is `garage/BLOCK`. Permanent choices use an empty date. A nightly choice uses the local date of the evening, and any time before 12:00 belongs to the previous date. The same date therefore always gives the same night.

Use exactly these slots and purposes, because the counts under Coverage and the checks depend on them. A draw below a share is a yes. For a list, add the shares in the order given and take the first total above the draw.

| Slot / purpose | Key and date | Decides |
|---|---|---|
| `front` / `mode` | household, empty | Mode, in the order night, evening, motion, arrival |
| `front` / `cell` | household, empty | Photocell altitude |
| `front` / `kit`, `front` / `kelvin`, `front` / `finish` | household, empty | Kit, colour temperature and metal, in the order of their lists |
| `trip` / `away` | household, the Monday of that week | Away for the week |
| `trip` / `timer` | household, empty | Has a timer |
| `out` / `present`, `out` / `return`, `out` / `lamp` | household, date | Out, return time, lamp left on. Out is ignored on a trip |
| `bed` / `time` | household, date | Bed, for owls and others |
| `bed` / `owl`, `bed` / `hall` | household, empty | Night owl, hall light |
| `flood` / `present`, `flood` / `aim`, `flood` / `timer` | garage, empty | Flood, aimed well below 0.70, hold in the order 60, 300, 1,200 s |
| `coach` / `present` | garage, empty | Coach lamps |
| `path` / `present` | household, empty | Path lights, for door index 0 of a detached home |
| `string` / `present`, `string` / `kelvin` | household, empty | String, for door index 0 of a detached home, and 2200 K below 0.5 |
| `string` / `on` | household, date | String lit that night |
| `repair` / `days` | lamp key, date it broke | `7 + floor(15u)` days |

A garage belongs to the first household of its own block. A garage-only block belongs to the household with the nearest door index 0 within 30 m. One flood has no household within 30 m and still works, because a flood does not depend on people.

### Front lamps

Every front door of a home block gets one lamp. A home block is a block drawn by `homeFacade` that is not a shed and not a garage-only block.

| Kit | Share (chosen) | Size, width × height × depth | Power | Range |
|---|---|---|---|---|
| Carriage lantern | 40% | 0.17 × 0.32 × 0.20 m | 60 cd | 6 m |
| Jelly jar | 20% | 0.13 × 0.24 × 0.17 m | 45 cd | 6 m |
| Modern cylinder | 20% | 0.11 × 0.28 × 0.13 m | 45 cd | 6 m |
| Barn light with gooseneck | 12% | 0.25 × 0.30 × 0.30 m | 60 cd, spot facing down, 45° to 75° | 6 m |
| Flush dome under the canopy | 8% | 0.28 × 0.09 × 0.28 m | 45 cd | 6 m |

The kit shares and sizes are chosen to give the street variety while staying within the space of today's painted lamp. The 60 cd is an 800 lm bulb with 55% of its light leaving into 60% of a sphere: 800 × 0.55 / (4π × 0.6) = 58.4. The 45 cd is the same for 600 lm: 43.8.

The first four kits hang where `homeDoor` in `src/city-homes.ts` paints its lamp today: `w × 0.683` to the right of the door centre, 1.85 m above the door's floor and 0.141 m out from the wall. The dome hangs at the door centre, 0.304 m out, with its centre 2.164 m up. The canopy's underside is at 2.209 m, so the dome's 0.09 m height ends exactly at it. The two doors with no painted lamp, `home/1174907819/0` and `home/1182623684/0`, always get the dome. Once `porches-steps-and-stoops` is built, the dome hangs from the ceiling that its `porchCeiling(x, z, feet)` returns.

Colour temperature is chosen: 62% at 2700 K, 22% at 3000 K, 8% at 4000 K and 8% at 5000 K.
### When a front lamp is on

Each household has one permanent mode.

| Mode | Detached | Attached | Lamp is on |
|---|---|---|---|
| Night | 49.5% | 45% | From its photocell's dusk to its photocell's dawn. |
| Evening | 30% | 33% | From dusk until 10 min before bed, and from waking until dawn. While someone is out it stays on until 5 min after they return. On a trip it is off, or on from 18:30 to 23:00 with a timer. |
| Motion | 6% | 6% | For 60 s after movement within 4 m of the door in a 110° fan. |
| Arrival | 14.5% | 16% | From dusk while someone is out, until 5 min after they return. On a trip it is off. |

The night shares are the EIA figures. The other shares are chosen.

Each home's photocell switches at a sun altitude of `−1 − 5u` degrees, where `u` is a permanent draw, so between −1° and −6°. The range is chosen so that neighbours switch about half an hour apart at most. At The Lions Gate on 14 October 2026 the sun passes −1° at 18:41:28 and −6° at 19:09:18, a spread of 27 min 50 s. Every rule in the table applies only while the photocell reads dark. Lamps switch at once in one step, as LEDs do.

### The household's night

Use the first source that answers for a home. Sources 1 and 2 have specs but no code today, so this item ships on source 3.

1. `daily-routine-planner`: `current`, `next` and `occupancy` for named residents of that home.
2. `window-light-at-night`, when installed: `room(building, storey, room, instant)` for each room of the unit. If no room is lit between 18:00 and 02:00 the household is away. Otherwise bed is the time the last room goes dark. Evaluate this once per home per night.
3. The draws below.

| Fact | Value | Basis |
|---|---|---|
| Away for the whole week, starting Monday | 5%. It is 15% when the Monday is 20 December to 3 January and 10% when it is 28 June to 31 August | Chosen for holidays |
| Has a timer for trips | 35%, permanent | Chosen |
| Out for the evening | 22% of nights | Chosen |
| Return time | 20:00 plus `floor(240u)` min, so 20:00 to 23:59 | Chosen |
| Leaves a lamp on inside when out | 50% | Chosen |
| Bed | 22:30 plus `floor(60u)` min, 60 min later on Friday and Saturday | The planner wakes adults between 06:30 and 07:30 after 480 min of sleep |
| Night owl | 8%, permanent. Bed is 01:30 plus `floor(90u)` min, 60 min later on Friday and Saturday | Chosen |
| Late return | If return plus 30 min is after bed, bed is return plus 30 min | Chosen |
| Wake | Bed plus 480 min | Planner |
| Hall light all night | 12%, permanent | Chosen |

### Dark windows

Each home has a window level from 0 to 15.

| State | Level |
|---|---|
| Away, no timer | 0 |
| Away with a timer | 4 from 18:30 to 23:00, otherwise 0 |
| Out | 3 if a lamp was left on, otherwise 0 |
| Home and awake | 15, falling in the last 40 min before bed as `ceil(15 × (bed − t) / 40)` |
| Asleep | 0, or 2 with a hall light |
| After waking | 8 |

The levels are chosen.

`src/city-windows.ts` already picks about 34.7% of house bays as possible lit bays. A picked bay stays lit when `noise(x + 57, y + 11) < level / 15`, using that file's own per-bay noise and bay coordinates `x` and `y`. Level 15 looks as today. A block with several doors uses the rounded mean of its homes' levels.

Apply the rule in two places so they cannot disagree.

- **Glass.** `Batch` in `src/mesh.ts` gets a `homeIndex` value that its `add()` pushes once per vertex, as it does for its other lists. `homeFacade` sets it on entry and restores 0 in a `finally`. `geometry()` writes the attribute only when some value is not 0, as unnormalised Uint16 that the shader reads as a float and rounds. A missing attribute reads 0, which means "not a home". The window shader multiplies `occupied` by the bay test, reading 4 bits per home from a `uvec4[64]` uniform. That is 64 × 4 × 8 = 2,048 homes. The 1,602 home blocks need ceil((1,602 + 1) / 32) = 51 vectors. No geometry is rebuilt and no texture is added when a level changes.
- **Light on the ground.** `src/things/night-light-rendering/surfaces.ts` applies the same test on the CPU and multiplies the pane's `dimmer` by 0 or 1. Its `pane()` function drops a record with a dimmer of 0 today. For home bays keep the record with `enabled: true` and a dimmer of 0, so that it can switch on later. Window records exist only within 144 m of the player's 64 m grid centre. `live.ts` rebuilds them only when its `signature` changes, which a level change does not do, so each level change must call `dim` (see Used) for the panes that changed.

Indexes are fixed: home blocks sorted by block ID get 1, 2, 3 and so on. If the map ever has more than 2,047 home blocks, the later ones use index 0, which draws them as today, and `stats()` reports how many.

When `window-light-at-night` is installed it decides every window and this whole section is switched off at setup. The lamps then read its answers as described above.

### Garage coach lamps

38% of garage blocks (chosen) have a pair of coach lamps, one on each side of the opening or of the row of openings. They hang 1.75 m up and 0.28 m from the edge of the opening, where the wall has at least 0.30 m clear. If only one side is clear, one lamp hangs there. They use the household's front kit and colour. Jelly jars and domes are replaced by the lantern, because those kits are not made for wide walls. Each is 45 cd with a 6 m range, and switches together with the front lamp. In motion mode they light with the front lamp's sensor.

### Garage motion floods

24% of garage blocks (chosen) have a flood centred above the openings at the lower of 2.75 m and 0.25 m below the eave. A garage where that is under 2.50 m gets none. A coach pair with no household follows the evening mode with a bed of 23:00.

- **Light.** Two heads, 0.22 m apart, are turned 25° left and right. Each is a 4000 K spot of 600 cd with a 20 m range, an inner angle of 30° and an outer angle of 60° from its axis. Half of 2,372 lm is 1,186 lm, and over the 1.84 sr of that cone this gives 645 cd, rounded down to 600. On the axis at 8 m the light is 600 × (1 − (8/20)⁴) / 64 = 9.1 lux.
- **Aim.** 70% (chosen) are aimed well and tilted 60° down, so the edge of the cone is level and nothing shines above the horizon. 30% are aimed long and tilted 40° down, so light reaches 20° above level.
- **Zone.** The sensor covers a 180° half disc in front of the wall. Let N be the distance in metres from the sensor to the nearest edge of a road, path or sidewalk in the map data. A well-aimed zone reaches min(12, N − 0.5) m, but never less than 2.0 m or more than N. A long zone reaches min(16, N + 2.0) m. If N is under 2.0 m the well-aimed zone is N.
- **How it senses.** This item keeps its own list of bodies near each flood from `ctx.player`, `ctx.people.selected`, `population()`, the traffic cars and `ctx.city.drive`. It tests the line from sensor to body with `liveScene(...).hits` in `src/things/perception/scene.ts` and ignores the panel of the vehicle being tested. It does not use perception's `probe`, whose motion range in the dark is about 4 m.
- **What trips it.** A body that moves at least 0.20 m inside the zone within 1 s. People, moving vehicles and bicycles trip it at any distance in the zone. Animals of 4 kg or more trip it within 6 m. Wind, rain, snow, leaves and lights do not.
- **Heat.** The range is multiplied by 1 at 20 °C or below, falling in a straight line to 0.75 at 28 °C and above, because a warm background hides a warm body. This factor is chosen.
- **Timing.** The sensor samples ten times a second and switches are applied at most every 0.25 s, so the lamp starts at most 0.35 s after the 0.20 m of movement is complete. It reaches full power in 0.1 s.
- **Hold.** 60% hold for 60 s, 30% for 300 s and 10% for 1,200 s, counted in seconds of play and not in clock minutes. The three values are the product's timer positions and the shares are chosen. Movement in the zone starts the hold again. A person who stands still does not.
- **Arming.** The flood arms when the sun is below −3° and disarms above −2°.
- **Sound.** A relay click lasts 0.035 s and is heard within 4 m of the flood. No such cue exists, so milestone 3 makes the asset `home-light-relay` and registers it with `audio-system`, using `r` 1 m and `R` 4 m. `audio-system` has a gain and no dB(A) value. The builder chooses the gain so the click sits under a footstep at 2 m. If the asset fails to load the flood is silent.

The click and `lamp-on` come in the same step as the switch. A body that leaves before completing 0.20 m trips nothing.

### Path lights

8.3% of detached homes have wired path lights, the EIA share for five or more bulbs. The front walk must be at least 4 m long, measured along the door's normal from the door to the nearest road or path edge (D). Lights stand every 2.1 m from 1.5 m to D − 1 m, at most eight, on alternate sides 0.75 m from the centre line. A light is 0.589 m high and 0.159 m wide. It is a 2700 K, 25 cd spot facing down with angles of 50° and 80° and a 3 m range. 25 cd is 160 lm spread over that downward cone. A position inside a driveway, street, building or tree trunk is skipped and not moved.

They come on at −4°. They go off at 23:00, or at dawn in a night-mode household. On a trip they run as usual, because they have their own timer.

### Back yard strings

14% (chosen) of eligible rear yards have a string. A yard is eligible when the yard survey in `decks-patios-and-pergolas` accepts it. Strings hang from 15 May to 12 October inclusive and are absent for the rest of the year. The dates are chosen as the patio season.

The string is a V. Two wall anchors sit at ±min(2.4, L/2 − 0.2) m from the middle of the rear wall of length L, 2.7 m up. Both legs run to one pole 5.5 m out from the wall and 2.4 m high. Each leg sags 0.35 m and sockets are 0.914 m apart, which gives 13 or 14 bulbs at the full width. Two full legs are 2 × hypot(2.4, 5.45) = 11.9 m. Bulbs hang 0.10 m below the cable. The lowest bulb must be at least 2.05 m above the ground. If it is not, raise the pole in steps of 0.1 m up to 3.0 m, then reduce the sag to 0.15 m, and then leave the yard without a string. When `decks-patios-and-pergolas` offers a post or beam within 1 m of the pole position, use that and leave out the pole.

Each bulb is 60 lm, so 60 / 4π = 4.8 cd, rounded to 5 cd, with a 3 m range. Half of the strings are 2200 K and half are 2700 K, chosen. The cable and bulbs sway by at most 0.06 m from `wind-field`. The light itself stays still.

A string is lit on 60% of Fridays and Saturdays and 30% of other nights, chosen, when the household is at home and awake, the air is at least 12 °C and it is not raining. It goes on at −4° and off at the earlier of 15 min before bed and 23:00, or midnight on Friday and Saturday.

### Contact and damage

Front, coach and flood lamps are out of a walker's reach: they stand at most 0.30 m from the wall and the player's body keeps 0.30 m from it. A path light never stops anyone. A person moving under 3 m/s pushes it over by up to 25° and it stays leaning until the next noon. A person at 3 m/s or more, a bicycle or a vehicle snaps it off. The runner loses 0.4 m/s in the contact frame and regains it at the player's normal rate, `1 − exp(−12 dt)`. A vehicle loses nothing. No contact event exists for such small objects, so this item compares body positions and speeds with its own path lights each frame. A string pole is a solid post 0.05 m in radius and stops a walker. Add it with `physics.outdoor.circle`. There is no remove call, so a pole that breaks or goes out of season sets `breached = true` on its barrier. A vehicle at 4 m/s or more breaks it, and the string drops and goes dark.

A bullet, a thrown object or a blow with a held object breaks the one lamp, head or bulb it hits. It goes dark at once. `breakage-and-debris` has no code yet, so until it does the glass only disappears. The game has no gun, so checks deliver a `projectile` contact to the damage model directly.

Register each lamp, head and bulb with `damage-model` through `registerPart`, kind glass, with the lamp key as its key, and call `bindOwner` for its owner. Broken means `readPart(key).broken`. The damage model already saves a part's condition, so this item saves only the repair date. A broken lamp is repaired at noon after 7 to 21 days, drawn evenly from its key and the date it broke. The repair is `beginRepair`, `advanceRepair`, then `finishRepair` with `replacement: true` and `clear: true`, all by the same producer and job and authorized by the owner, with current revisions. These values are chosen.

## States and edge cases

- **Lamp states.** A lamp is absent, loading, dark, lit or broken. A flood is disarmed, armed, lit or broken. Broken always wins, then a power cut, then `force`, then `setSwitch`, then the schedule or sensor.
- **Walls and glass.** Walls, closed doors, parked vehicles and glass block the sensor, as they do for heat. An open door or garage does not. Today house doors are drawn shut, and no garage opens or has an inside, so this rule matters only when another item adds them. A person inside a closed garage does not trip its flood. A person inside a moving car trips it because the car moves. Floors above the sensor block it.
- **Several bodies.** The lamp stays on for one hold after the last body moved.
- **Clock jumps.** After sleep, travel or a clock change, evaluate the end time directly and publish one change. Do not play what happened between. All floods and motion lamps go dark.
- **Paused game.** Holds stop while play is paused.
- **Midnight and daylight saving.** A night keeps its evening's date until noon. Schedules use local civil time. On 1 November the repeated hour repeats the same state.
- **Weather.** Clouds do not change the photocells. Rain turns strings off within one minute and they come back 20 min after it ends, if still in their hours. Snow does not cover lamps. Path lights with more than 0.45 m of snow around them are drawn buried to that depth and give no light.
- **Power cut.** `supply(blocks, false)` darkens every lamp of those blocks in one step. When power returns, the lamps follow their schedule in one step and each flood lights for one 60 s hold, as real ones do.
- **Loading.** From milestone 1 `homeDoor` no longer paints lamp boxes at all. This item draws the same two boxes for every front lamp as one instanced fallback mesh, 24 triangles a lamp, until the kits are ready. The two doors with no painted lamp today have no fallback boxes. The swap touches no facade.
- **Loading fails.** If a kit does not load within 10 s or is refused, the lamps of that kit keep the fallback boxes for that session and the light still works. A kit that arrives later is released and not swapped in. If path, flood or string models fail, they and their lights are absent and `stats()` names them.
- **Restart.** Each start has a new generation number. Stopping aborts loads, disposes the light handle, the audio cue, the sensors, the capture adapter, the kits and the fallback boxes. The live game cannot restart one feature: `walk.things.stop` and `restart` act on all of them. A late result with an old generation frees its own memory and changes nothing. Stopping twice is harmless.
- **A dependency is missing.** The host has no optional dependencies. A missing ID in `requires`, or an error thrown in `setup`, stops every feature and the map, and `ctx.get` throws for an ID that is not listed. So `requires` lists only built services. An item with no code yet is not listed, and its fallback in the table under Used applies until the change that installs it adds the ID. This item catches its own failures of models, sound and sensors inside `setup`, reports them in `stats()` and runs without that part.
- **Reload.** The feature saves through its own `version`, `accepts`, `save()` and `ctx.checkpoint()`. Saved are repair dates of broken lamps, up to 512, repairing the oldest first when full, and any switch set by the player. Schedules come back from the date. Leaning path lights, holds and sensors are not saved.
- **Season.** On 13 October strings, anchors and poles disappear at noon, and the pole's barrier is breached in the same step. If the player can see the yard, wait until it is out of view.

## Interfaces

### Provided

The service is `ctx.get<HomeLights>('residential-night-lighting')`. Code goes in `src/things/residential-night-lighting/`, tools and Blender sources in `tools/things/residential-night-lighting/` and models in `public/assets/things/residential-night-lighting/`.

- `lamps(blockId)` returns the lamps of a block: key, kind (`front`, `coach`, `flood`, `path`, `string`), kit, position in metres, axis, state and `inferred`.
- `household(key, instant)` returns `{away, timer, out, back, bed, wake, level, source}`.
- `mode(key)` returns the front lamp's mode.
- `setSwitch(key, kind, on, until)` is the wall switch. It holds until the given instant or the next noon. A player's switch is saved. The wall switch itself and the press belong to `home-lighting-fixtures`.
- `force(key, kind, on)` overrides the schedule and returns a release function.
- `supply(blocks, on)` is for power cuts.
- `anchors(blockId)` returns the wall anchors, eave line and outdoor outlet.
- `on(event, fn)` reports `lamp-on`, `lamp-off`, `tripped` with the body, `broken` and `repaired`. A listener that throws is logged and removed. Events are queued and delivered after the light change, so a slow listener does not delay it.
- `setSwitch`, `force` and `supply` throw for an unknown key, kind or block. They never ignore one.
- `stats()` returns counts by kind, lit lamps, rejected positions with reasons, overflow, missing dependencies, draw calls, triangles and bytes.

### Who uses it

None of these has code today, and `holiday-lights`, `night-insect-glow-under-lights` and `power-outages` have no spec either. Their use is planned.

- `holiday-lights` reads `household`, `mode` and `anchors` for its timers and its lights on eaves.
- `everyday-pranks` listens for `tripped` and uses `force` when a resident answers the door.
- `house-numbers-and-mailboxes` check 4 expects number 264 to be readable at 20:30. That home, `home/220675428/0`, draws the motion mode, so its lamp is dark until someone comes within 4 m. That spec does not mention `force`. Whoever builds that check must call `force('home/220675428/0', 'front', true)` first.
- `night-insect-glow-under-lights` reads lit front lamps from `lamps`.
- `power-outages` calls `supply`.

### Used

Built today, and listed in `requires`: `night-light-rendering`, `game-clock`, `sun-moon-ephemeris`, `environment-state`, `wind-field`, `perception`, `physics-and-ragdoll`, `damage-model`, `audio-system`, `level-of-detail`, `performance-budget`, `resident-model`. Every other item below has no code yet and must not be listed until it does.

| From | What | If it is missing |
|---|---|---|
| `night-light-rendering` | `register('residential-night-lighting')`, then `replace`, `patch` and `dispose`. Records use gate `owner`, key `home-light/<lamp key>` and circuit `home/<BLOCK>`. | Required. |
| `night-light-rendering` | `dim(rows)`, which rewrites only the power and dimmer of existing records. It does not exist today. `window-light-at-night` specifies the same call, and whichever item is built first adds it, here in milestone 1. Lamps stay `enabled: true` with a dimmer of 0 when dark. The glow buffer skips a dimmer of 0 today, so `dim` must also keep their glow slot. | `patch` works but packs the whole field again on every call. Measure that cost first. |
| `house-exterior-services` | `lightMounts(blockId)`, with a key, position, normal and optional body. It has no spec yet and its wishlist entry places the porch and coach fixtures. | This item's own positions and kits. |
| `daily-routine-planner` | `current(person)`, `next(person, after)`, `occupancy(place, instant)`, `subscribe`. | The draws. |
| `window-light-at-night` | `room`, `on('changed')`. | The draws and the window levels above. |
| `decks-patios-and-pergolas` | The yard survey and `decorPoints(id)`. | Run the same yard query in this item's build tool, and always use a pole. |
| `porches-steps-and-stoops` | `porchCeiling(x, z, feet)`, `decorPoints(id, door)`. | The canopy that `homeDoor` draws. |
| `perception`, `physics-and-ragdoll` | `liveScene(...).hits` for sight lines, and `outdoor.circle` for string poles. Body positions come from the lists named under Garage motion floods. | Required. If a sight line call throws, sensors stay idle. |
| `game-clock`, `sun-moon-ephemeris`, `environment-state`, `wind-field` | Civil time, sun altitude, air temperature, rain, snow depth and wind. | Required. |
| `damage-model`, `audio-system`, `level-of-detail`, `performance-budget` | Hits and repairs, the click, detail choice and cost. | Required. A failed click is silent. |
| The host's own saving | `version`, `accepts`, `save()` and `ctx.checkpoint()`. `save-state` offers no store for rows. | Always present. |

When `house-exterior-services` returns a mount for a lamp, its position and body win and this item hides its own body for that lamp. This item always decides whether the lamp is lit and owns the light record.

### Existing code that changes

- `homeDoor` in `src/city-homes.ts` loses its two lamp boxes, `m.box(w*.683,1.839,…)` and `m.box(w*.683,1.85,…)`, for good. This item's fallback mesh draws them instead. Nothing rebuilds a facade when a model loads, so a painted box could not be removed later. The mailbox boxes on the other side stay. No test pins these two boxes.
- `homeFacade` writes `homeIndex`. `src/city-skin.ts` calls it and needs no change. Every other user of `Batch` leaves the attribute out.
- `src/city-windows.ts` and `surfaces.ts` gain the bay test. Shops, campus buildings and towers read index 0 and look exactly as they do today.
- `night-light-rendering` gains `dim(rows)` on the handle that `register` returns. The functions `bay` and `noise` in `surfaces.ts` stay, because `tests/night-light-rendering.test.mjs` uses them.
- `tests/albert-392.test.mjs` and `tests/city.test.mjs` call the facade code and must be run after the change.
- No file, export or saved value is deleted.

## Coverage

The counts below come from scripts run on 24 December 2026 against the current map data, `homeEntries` and the draws above, with `worldSeed` 1. They are planned positions before any is rejected for a tree, driveway or wall.

| Thing | Count |
|---|---|
| Home blocks | 1,602 |
| Front doors with a lamp | 1,679, of which 1,677 have a painted lamp today |
| Kits | 661 lanterns, 333 jelly jars, 343 cylinders, 204 barn lights, 138 domes including the two doors without a painted lamp |
| Colours | 1,080 at 2700 K, 335 at 3000 K, 135 at 4000 K, 129 at 5000 K |
| Night mode | 762 detached, 108 attached |
| Evening mode | 442 detached, 67 attached |
| Motion mode | 88 detached, 16 attached |
| Arrival mode | 179 detached, 17 attached |
| Garage blocks | 409, with 575 openings |
| Coach lamps | 159 blocks, up to 318 lamps |
| Floods | 95: 65 aimed well and 30 long. 61 hold for 60 s, 30 for 300 s and 4 for 1,200 s |
| Path lights | 119 homes, 527 lights |
| Strings | 191 yards of 1,377 eligible |

The 66 doors on sheds get no lamp. None of today's 377 static door lights is on a home block, so nothing is lit twice. Apartment buildings, towers and shops belong to other items. Of the 30 long floods, 20 reach a full 2 m past the property edge.

The homes stand in every residential street of the map. The busiest 288 × 288 m window is centred at (−1080, 584) and holds 73 front doors.

| Date and time | Front lamps on, of 1,679 | Homes at window level 0 |
|---|---|---|
| Wed 14 October 2026, 20:00 | 1,411 (84.0%) | 218 |
| 22:00 | 1,383 | 133 |
| 23:00 | 1,085 | 755 |
| 15 October, 00:00 | 915 | 1,345 |
| 02:00 | 893 (53.2%) | 1,410 (84.0%) |
| 04:00 | 870 (51.8%) | 1,496 |
| Sat 11 July 2026, 22:00 | 1,378 | 188 |

Motion lamps count as off. That October week 87 homes are away, and 24 of those have neither a timer nor a night-mode lamp, so they are fully dark. The largest change in one minute that evening is 19 front lamps, at 23:00.

On 11 July 2026, 95 strings are lit at 22:00, 99 at 23:00, 74 at 23:30 and none at midnight, if the night is dry and at least 12 °C.

## Art direction

The lantern has a cap, four bars and a visible bulb behind clear glass. The jelly jar is a ribbed glass cup in a cast cage. The cylinder is a plain tube. The barn light has a curved arm and a deep shade that is white inside. The dome is frosted glass in a thin ring. The flood has two finned heads on swivels and a sensor eye below. Path lights are a spike, a stem and a wide hat. String bulbs are clear S14 lamps with a visible filament, on a black cable with a slight twist.

Use painted metal, bare galvanized metal, glass and plastic from `material-library`. Metal is black (#1c1c1b) on 55%, bronze (#3a2f27) on 25%, white (#d9d8d2) on 12% and brushed grey (#8c8e90) on 8%, chosen. Older-looking kits, the jelly jar and the lantern, have chalked paint on top faces and up to 15% rust at seams. The glass has dust and a few dead insects in the bottom of a lantern. There is no text or logo on any lamp. The flood's sensor has a red dot 4 mm across that shows for 0.2 s when it trips.

Lit glass glows at 6.0 renderer units, a string bulb at 8.0 and the underside of a path light's hat at 3.0, all chosen so the centre is bright while the colour survives at the edges. Dark lamps glow at 0. Front, coach and flood lamps use the light system's halo. Path lights and strings have none. A house number near a lamp is lit by it and never glows.

| Model | Full | Middle | Low |
|---|---|---|---|
| Front or coach kit | 1,800 triangles | 500 | 48 |
| Flood | 1,400 | 420 | 60 |
| Path light | 600 | 180 | 24 |
| String bulb | 96 | 40 | 12 |
| Cable, one V | 720 | 360 | 120 |
| Pole with anchors | 300 | 120 | 24 |

`level-of-detail` picks the level so that no pixel differs by more than 1 of 255 per channel from the full model. If a level fails that test, use a finer one. `src/buildings.ts` draws a house only within 440 m of the player, measured by `exteriorRange`. Draw a lamp body, and the yard and walk pieces of that home, only while the house is drawn, so none hangs in the air. Its light record and glow stay at every distance, as street lights do today.

**What is measured.** Nothing below was timed. Every limit is chosen, and the triangle, record and byte figures are arithmetic. Before milestone 1 changes any code, the builder records the frame time, draw calls, light repack time and number of window panes at (−1080, 584), and puts them in the check's report. If a limit cannot be met beside that baseline, report it and do not raise the limit silently.

**Draw calls.** Instance every model. There are ten batches: five front kits, the flood, the path light, the bulb, the cable and the pole. At three levels each that is at most 30 calls. All parts share one material. The fallback boxes are one more call, but only while at least one kit's batch is missing, so the most is still 30.

**Triangles.** The worst nearby window with everything at full detail is 73 front lamps (131,400), 20 coach lamps (36,000), 5 floods (7,000), 36 path lights (21,600) and 17 strings of 14 bulbs with cable and pole (17 × 2,364 = 40,188), which is 236,188. The rest of the map at low detail, counted as if every house were drawn, is at most 1,679 × 48 + 318 × 48 + 95 × 60 + 527 × 24 + 99 × (14 × 12 + 120 + 24) = 80,592 + 15,264 + 5,700 + 12,648 + 30,888 = 145,092. The sum is 381,280 and the ceiling is 400,000.

**Light records.** Front lamps, coach lamps and two heads per flood make 1,679 + 318 + 190 = 2,187 records. Path lights add 527. Strings are registered only for yards lit that night, at most 99 × 14 = 1,386. Register a night's strings with one `patch` at noon, or on load, with a dimmer of 0, and then switch them with `dim`. The total is 4,100. A page of the light system holds 8,192 samples: a point or spot uses one and a window pane uses four. The 2,931 fixed records already there are single points, so with these it is 7,031 samples. That leaves 1,161, room for 290 window panes near the player. The pane count is not known. More panes add a page of 524,288 bytes automatically, and so does a test that lights every string.

**Textures.** One 1024 × 1024 atlas holds 4 × 4 cells of 256 pixels. Eight cells are used by the five kits, the flood, the path light and the string parts, and eight hold wear and colour variants. It has three KTX2 UASTC maps: colour with a glow mask in alpha, normal, and packed occlusion, roughness and metalness. At 1 byte per pixel plus one third for mips that is 1.398 MB each and 4.2 MB in all. The ceiling is 5 MB. Geometry takes at most 3 MB.

**Processor time.** Sensors, schedules and sway together use at most 0.15 ms a frame on average on a laptop and 0.30 ms on a phone. Only sensors within 200 m of the player run. A clock jump may use 8 ms once. These three values are chosen and not timed.

Render the kits beside the game's present concrete street light. `art-reference-set` has a spec and no code. Once it is built, use its approved street light, family `light`.

## Milestones

```json
[
  {"title": "Front doors have real lamps", "goal": "Replace the painted lamp boxes with the five kits at every front door and light each from its own photocell's dusk to dawn, with instanced copies of the old boxes as the fallback, and add dim to the light system."},
  {"title": "Lamps and windows follow the household", "goal": "Add the four modes and the household's night, and darken house windows and their light on the ground where people are out, away or asleep."},
  {"title": "Garages have coach lamps and motion floods", "goal": "Hang coach lamps and floods on the drawn garages, with sensors that trip for movement in their zone and are blocked by walls, doors and glass."},
  {"title": "Path lights and summer strings", "goal": "Place path lights along front walks and hang back yard strings in season, lit by date, weather and household."},
  {"title": "Breakage, switches and power cuts", "goal": "Let lamps break, lean and be repaired, save broken lamps, and provide the switch, force and supply controls and the mounts of other items."},
  {"title": "Every home on the map, near and far", "goal": "Finish every residential block, prove that distant and reduced versions match the full ones, and meet the performance budget."}
]
```

## Acceptance checks

These checks were worked out from the code and map data and were not run in the game. Counts, positions, ground heights and switching times come from node scripts over the current data.

Milestone 1 supplies `node tools/things/residential-night-lighting/check.mjs --case N --out DIR`, modelled on `tools/things/night-light-rendering/check.mjs`. It registers the capture adapter `residential-night-lighting`. `prepare` takes the date, time, weather, `worldSeed`, forced draws, forced household facts, actor routes and removed vehicles. `ready` offers `residential-night-lighting/applied`, which resolves after the lights and models of the current state are on the GPU, and from milestone 3 `residential-night-lighting/tripped`. `observe` returns lamp states, light values, positions, costs and the ordered events. None of this exists today, and each forced fact, route and test barrier below is work for the milestone that first uses it. The harness has no fixture that removes residents, animals or vehicles, so the adapter hides them and leaves them out of the sensors' body lists.

What exists today is the capture harness. Its `when` field sets a whole minute with the Toronto offset. To reach a second, or to change the time inside a page, use the `game-clock` fixture `{instant}` with `walk.clockQA.pin(instant, sky)`, `walk.update(0, true)` and `walk.skyQA.settled()`. A pinned clock does not advance, but play seconds do, so the floods' holds still run. Changing `Date.now` does not set the game's time. Light at one lamp is read with the `night-light-rendering` fixture field `points: [{position, ids: [id]}]`, where `id` is the record's own ID. Do not use `isolate`, which removes every other light from the picture.

Unless a check says otherwise: `worldSeed` is 1, the planner and `window-light-at-night` are switched off as sources, the weather is clear at 12 °C with no wind, residents, animals and moving vehicles are removed, driveways are empty, and the screen is 1280 × 720 with a 56° vertical field. Positions are metres east and south. Yaw 0 looks north and positive pitch looks down. Heights are absolute. Wait for `residential-night-lighting/applied` before each picture.

Houses, window records and detail follow the player and not the camera. For a fixed camera, stand the player at P for W, at (−1080, 584), ground 10.93 m, for A, S and Y, and on clear ground within 30 m of the camera for D and F, unless the check places the player. Sight lines were compared with building outlines and with tree crowns drawn as plain cylinders, not with the drawn trees.

Poses:

- **P**, the normal player camera: player on the sidewalk of The Lions Gate at (−722.95, 234.00), ground 5.46 m, yaw −0.60, pitch 0.10.
- **W**, fixed: (−729.00, 241.00), height 8.46 m, yaw −0.631, pitch 0.045. No building crosses its lines to the lamps and floods of 210 and 212, and the nearest tree crown is 4.70 m clear of them.
- **D**, fixed: (−611.06, 614.21), height 11.84 m, yaw −0.625, pitch −0.06, 14 m in front of the door of 201.
- **S**, fixed: (−1095.62, 601.65), height 12.29 m, yaw 0.190, pitch −0.134, in the back yard of number 13.
- **Y**, fixed, from the air: (−1107.00, 590.00), height 51 m, yaw 0, pitch π/2, over the yards of 13 and 15. The picture covers about 71 × 40 m at bulb height. Trees hide one yard or the other from every low camera tried. From here the tightest crown, over yard 15, is only 0.03 m clear, and an eave may hide the bulbs nearest a wall, so read each string's state from `observe` too.
- **F**, fixed: (−506.70, 588.96), height 17.33 m, yaw 1.247, pitch 0.009, in front of 189.
- **A**, from the air: (−1080, 584), height 200 m, yaw 0, pitch π/2.

1. Milestone 1, normal view. On 14 October 2026 take P at 18:59:00, 19:05:00 and 19:10:00. Number 210 has a photocell at −5.913° and switches at 19:08:49. Number 212 has one at −4.484° and switches at 19:00:53. Expect both dark, then only 212 lit, then both lit. Number 210 has a jelly jar beside the door and 212 has a dome under its canopy. Both are 2700 K. The old lamp boxes are gone at both doors and the mailboxes remain. Load the case at `when` 18:59 and pin the clock to the other two times.

2. Milestone 1, wide view and light. From W on 14 October 2026 at 20:30, probe the light system with a point that names only the record of 210's front lamp and has no normal, at (−697.565, 7.286, 208.739), 1.5 m straight below the lamp. Expect 45 × (1 − (1.5/6)⁴) / 1.5² = 19.92 lux within 0.01. The picture shows a pool on the step and light on the wall beside the lamp. With the lamp forced dark, the pool, the wall light and the glow all vanish together.

3. Milestone 1, edge case. Make the adapter refuse the jelly jar and dome kits, and load at P at 20:30. Do not break the real download, because the harness treats a failed request as a failed capture. Expect the fallback boxes at 210 and 212, working light, and `stats()` naming both kits. Then deliver the kits late and expect no change in the picture. For restart, make a second host with `createHost` in the fixture, as `src/things/sun-moon-ephemeris/thing.ts` does, holding only this item and stand-ins for what it requires. Stop it twice and start it again with the kits working. Expect one owner in its light system, one lamp per door, no fallback boxes and nothing left from the first start.

4. Milestone 2, normal view. Take P and W on 14 October 2026 and read the states with `observe`, because not every house below is in view. Require this table exactly, as lamp on or off and window level.

   | Number | 20:30 | 23:05 | 02:00 |
   |---|---|---|---|
   | 210 | on, 15 | on, 1 | on, 0 |
   | 212 | on, 3 | on, 3 | on, 0 |
   | 214 | off, 15 | off, 0 | off, 0 |
   | 216 | on, 15 | on, 15 | off, 2 |
   | 218 | on, 15 | off, 2 | off, 0 |
   | 220 | on, 3 | off, 4 | off, 0 |

   For example 210 goes to bed at 23:07, so at 23:05 its level is ceil(15 × 2 / 40) = 1. Number 212 goes to bed at 23:11, so its level is ceil(15 × 6 / 40) = 3. Number 214 is an arrival household whose person returned at 20:24, so its lamp went off at 20:29.

5. Milestone 2, a dark house. From D on 14 October 2026 at 20:30, number 201 (`home/225744940/0`) is away without a timer. Expect no lit lamp, no lit window and no window light on its lawn. Force the household home and awake. Expect its lamp on, window level 15 and light on the lawn again. For every home bay loaded within the light system's area, compare the glass result with the light record. Expect zero bays that are lit in one and dark in the other.

6. Milestone 2, wide view and counts. Evaluate all homes at the seven times in the Coverage table and require its numbers exactly. From A at 20:30 and 02:00 on 14 October 2026 the later picture must have fewer lit windows. Pin the clock to each time. For the edge case pin 23:59 and then 00:01 and require that no household redraws its night. Jump the clock from 20:30 to 02:00 and require one published change and the same state as arriving there minute by minute.

7. Milestone 3, normal view and timing. On 14 October 2026 at 21:00 stand at (−722.95, 234.00) with yaw −1.1075 and record from W. At 0 s hold forward at the 1.93 m/s walk and keep walking to (−705.70, 225.39). The flood of 212 stands at (−717.77, 8.41, 220.99) and its long zone reaches min(16, 8.517 + 2.0) = 10.517 m. The player speeds up over a lag of 1/12 s, so 0.083 s is added to each time. The player enters the zone 5.60 m along the walk, at 5.60 / 1.93 + 0.083 = 2.98 s, and leaves it 9.69 m later at 8.01 s. The 0.20 m of movement takes 0.10 s, so the flood must start between 3.08 and 3.45 s, which allows 0.35 s and one frame, and be at full power 0.1 s later. It must go out between 60.0 and 60.4 s after the last movement in the zone, so near 68 s. Exactly one `tripped`, one `lamp-on` and one `lamp-off` are reported.

8. Milestone 3, a flood that obeys the bylaw. In the same walk, the flood of 210 at (−703.26, 211.38) reaches min(12, 9.230 − 0.5) = 8.730 m, and the nearest point of the sidewalk is 10.045 m away. It must stay dark. Then place the player on the driveway at (−703.26, 216.00), 4.62 m in front of it, and walk 1 m east at 1.93 m/s. It must light. From W the driveway is white and nothing above the flood's own height is lit by it.

9. Milestone 3, edge cases. Use the flood of 212 and record from W. A player who stops inside the zone at 4.0 s sees it go dark between 60.0 and 60.4 s after stopping, and light again after moving 0.20 m. No garage opens or has an inside today, so test the blocking rule with a wall barrier that the adapter adds 2 m in front of the flood, 3 m wide and 3 m high. A person who moves 1 m sideways behind it, 3 m from the flood, does not trip it. With the barrier removed the same movement does. A 3 kg animal does not trip it at 4 m, a 10 kg dog does at 5 m and does not at 7 m. The adapter supplies these animals as test bodies with a mass. A 10 m/s wind does not trip it. At 28 °C its range is 10.517 × 0.75 = 7.89 m, so the sidewalk walk, which comes no nearer than 9.332 m, does not trip it.

10. Milestone 4, normal view of a front walk. On 14 October 2026 at 20:30 take F and then a player view from the same place. Number 189 (`home/225744943/0`) has eight planned path lights, the first at (−525.90, 581.46) and the last at (−513.56, 589.59). Each must stand on the ground there or be listed in `stats()` with its reason. Probe 0.5 m below the lens of one light with a point that names only its record and has no normal: expect 25 × (1 − (0.5/3)⁴) / 0.5² = 99.92 lux within 0.01. They are still lit at 23:30, because 189 is a night-mode household. At number 260 with its mode forced to evening they are off at 23:01.

11. Milestone 4, back yard strings. On Saturday 11 July 2026 at 22 °C and dry, take S and Y at 22:00 and 23:30. At 22:00 the strings of 13 and 15 are both lit. Number 13 goes to bed at 23:37, so its string goes off at 23:22. The string of 15 runs to midnight. At 23:30 expect 13 dark and 15 lit. From the placement data, every bulb hangs at least 2.05 m above the ground below it and a 1.8 m player walks beneath without contact.

12. Milestone 4, edge cases. From Y on 11 July 2026 at 22:00 start rain. Both strings go off within one minute of clock time, and return 20 min after it stops. The adapter supplies the rain and pins the clock to 22:01, stops the rain at 22:10, and pins 22:29 (still dark) and 22:31 (lit). At 11 °C and dry they stay dark. On 12 October 2026 the string and pole of 13 exist. On 13 October at 12:01, with the yard out of view, they are gone and a player walks through the pole's place at (−1096.26, 598.21).

13. Milestone 5, normal view of breakage. From P at 20:30 on 14 October 2026, deliver one `projectile` contact of dose 60 to the damage part of 210's lamp. The game has no gun, so the adapter calls the damage model. `readPart(key).broken` becomes true, the lamp goes dark in the same frame and it stays dark after a save and reload. Force its repair draw to 7 days. Pin the clock to 21 October at 11:59, when it is broken, and then to 20:30, when it is lit. For a path light at 189, a walker at 1.93 m/s leaves it leaning at most 25° and still lit, and a runner at 5.8 m/s snaps it. The runner's speed is 5.4 m/s in the contact frame only and then recovers, so read it in that frame.

14. Milestone 5, wide view of control. From W at 20:30 on 14 October 2026, call `supply` with the blocks of 210 and 212 and `false`. All their lamps go dark in one step and 216 stays lit. Restore power. Their lamps return, and both floods light for one 60 s hold. Call `force('home/220675428/0', 'front', true)` and expect the lamp of number 264 at (−624.93, 7.91, 705.51) (its wall position before any kit offset) to be lit until released.

15. Milestone 5, edge case with other owners. Neither other item has code, so the adapter passes stand-ins to this item directly and not through `ctx.get`. From W, provide a test mount for 210 from `lightMounts`, 0.10 m higher, with its own body. Expect one body, the light 0.10 m higher and one light record. Remove the provider and expect this item's kit back. Start the item with a test `window-light-at-night` service that reports 210 as dark all night. Expect 210 to count as away, and this item's window rule to be inactive.

16. Milestone 6, whole map. Run the placement tool over every home block. Expect 1,679 front lamps, 159 coach blocks, 95 floods, 119 path-light homes and 191 string yards before rejections, matching Coverage. Every rejected position has a reason. No lamp is inside a wall, tree or driveway. View P, D, F, S and A and the block at (−1080, 584) at 20:30 and find no old lamp box anywhere. With the kits loaded, `stats()` must report no fallback boxes.

17. Milestone 6, reduced against full detail. On 11 July 2026 at 22:00 capture P, W, Y and A, and A again from 400 m with the player still at (−1080, 584), with automatic detail and then with every model forced to full. Freeze the pose, exposure and wind. Each pair must be nonempty and differ by at most 1 of 255 in any channel at any pixel. Repeat for one house, 201, across the edge of the light system's 128 m area, and require the same lit bays on both sides. Then walk the player away from 201 past 440 m and require that its house and its lamp body leave the picture in the same frame while its light record remains.

18. Milestone 6, performance. These limits are chosen and not timed. Report the baseline recorded before milestone 1 beside every result. Put the player at (−1080, 584) on 11 July 2026 at 22:00 with every flood within 200 m forced on. Run 120 frames on the desktop layout and at 844 × 390 on the phone layout, with the item on and off. The item may add at most 30 draw calls, 400,000 triangles, 5 MB of textures and 3 MB of geometry. Its own scope in `performance-budget` averages at most 0.15 ms on desktop and 0.30 ms on phone. A jump from 20:30 to 02:00 costs at most 8 ms once. Report the number of window panes and light pages in use. On Ralph these are local figures and do not certify other devices.

## Out of scope

- Wall-mounted service equipment and, once built, the porch and coach fixture bodies: `house-exterior-services`.
- Room-by-room window light, televisions and blinds: `window-light-at-night`. Indoor lamps: `home-lighting-fixtures`.
- Year-round student strings and commercial strings: `string-and-festoon-lights`. Balcony strings: `balconies-and-balcony-life`.
- Solar stakes, bollards and step lights: `light-bollards-and-step-lights`. Pool lights: `backyard-features`.
- Christmas and other holiday lights: `holiday-lights`.
- Street lights, shop lights and campus lights: `street-light-pools`, `commercial-night-lighting` and `campus-night-lighting`.
- Insects around lamps: `night-insect-glow-under-lights`. Broken glass on the ground: `breakage-and-debris`.
- Cameras, doorbells and alarms: `alarm-and-security-hardware`.
