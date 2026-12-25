# Alarms, sprinklers and anti-theft gates

## Summary

Buildings carry the small red, white and chrome devices that real ones do, and each device works. Pulling the lever by a library exit sets every horn and strobe in the building going, and the people inside put things down and leave. A sprinkler head opens from heat or a hard knock and soaks the floor under it. A shop left locked has a keypad and a motion sensor, and goods that were never paid for make the gate posts beep.

This item supplies the models, their positions, their local behaviour and a simple default response. Fire dispatch, fines, theft charges, home alarm subscriptions and final recorded sounds belong to later items, which take over through the `govern` call in Interfaces.

## References

Sources were read or searched in December 2026. Undated pages are marked. "Search summary" means I saw the figure only in search results and could not open the source itself. No video was timed for this spec, so every hand motion below is chosen and must be judged in the running game.

- [University of Waterloo fire and evacuation poster](https://uwaterloo.ca/safety-office/sites/default/files/uploads/documents/emergency-procedure-fire-evacuation-sep2024-.pdf), updated July 2024. Pull stations are at exits. People close doors, avoid elevators and move at least 30 m from the building. Nobody returns until the Fire Department or the Special Constable Service allows it. People who cannot use stairs wait at an area of refuge in a stairwell. Take the evacuation order and distance.
- [Campus housing fire alarm procedures](https://uwaterloo.ca/safety-office/incidents-and-emergencies/fire-safety/campus-housing-fire-alarm-procedures), undated. Stations stand at stairwell exits, and a monthly test lasts under a minute with no evacuation. Take the stairwell positions.
- [Codebook Carl on pull station height](https://codebookcarl.ca/articles/how-high-do-fire-alarm-pull-stations-have-to-be), 12 June 2026. The centre of a station is 1,050 to 1,150 mm above the floor, within 1,500 mm of the latch side of the door. [Fire Alarm Academy](https://firealarmacademy.ca/glossary/manual-station), November 2026, puts one at every principal entrance and exit, worked by one hand with at most 22.2 N.
- [Hochiki B6-24 and B10-24 bells](https://www.hochikiamerica.com/img/product/description/B6_B10_BB_Rev2_04-2021.pdf), April 2021. Red metal gongs of 6 and 10 inches on a 111 mm base, 99 and 88 mm deep, 96 dB at 10 feet. Take the sizes and the plain dome.
- [Sensormatic Synergy pedestal](https://gatesecurity.se/wp-content/uploads/2025/02/sensormatic-synergy-self-contained-pedestal-2.pdf), 2015. A 1,650 × 419 × 86 mm post with sound and light, which can tell the direction of travel. Take the lamp in the head and the direction sensing.
- [Waterloo Public Library security gate policy](https://www.waterloopubliclibrary.org/policies/security-gate-policy), updated 11 May 2023. A person who sets off the gate is asked to stop while staff check the materials. [Library project notes](https://lib.uwaterloo.ca/staff/isig/progress.html) record gates installed at the Porter Library in April 2007.
- [Sprinkler placement rules](https://selvi.org/en/calculators/sprinkler-placement-rules), undated. Heads are at most 4.6 m and at least 1.8 m apart, at most half a spacing from a wall, with the deflector 25 to 300 mm below the ceiling. [A coverage calculator](https://texasfiresuppliers.com/tools/sprinkler-head-spacing-coverage-calculator/), search summary, gives 20.9 m² per head for light hazards. [A Canadian installer](https://shutgun.ca/fire-sprinkler-system-work/), search summary, says that heads open one at a time from heat, usually at 68 °C.
- [System Sensor 2351](https://www.systemsensoreurope.com/wp-content/uploads/2019/12/DS-DET-301-EN-01_Conventional_2351E.pdf), search summary. A detector 104 mm across and 38 mm high blinks every 5 s and shows steady red in alarm.
- [Temporal-three signal](https://firewize.com.au/learn/t3-temporal-evacuation-tone), search summary. Three 0.5 s tones with 0.5 s gaps are followed by 1.5 s of silence. [Firetechs' installation guide](https://www.firetechs.net/library/tools/installation_guide.asp), search summary, puts audible devices at 2.3 m or higher and strobe lenses at 2.0 to 2.4 m.
- [DSC PK5500 keypad](https://www.manualslib.com/manual/816002/Dsc-Power-Pk5500.html?page=2) and [PowerSeries reference](https://www.dsc.com/psp/eu/media/documents/en/PowerSeries_Pro_English_Reference.pdf), search summaries. The keypad is 154 × 113 × 20.5 mm. Default entry is 30 s, exit 120 s and bell cut-off 4 minutes. [DSC LC-100-PI](https://www.alarmsystemstore.com/products/dsc-lc-100-pi-motion-with-pet-immunity), undated, is a 92 × 62.5 × 40 mm motion sensor that ignores pets up to 25 kg.
- [Ontario smoke and carbon monoxide alarm notice](https://www.oafc.on.ca/about/announcements/fire-news-headlines/ontario-updating-fire-code-expand-mandatory-carbon-monoxide), search summary. Homes need a smoke alarm on every storey and outside sleeping areas.
- The game's own [map](../../public/assets/campus.json), dated 13 December 2026, and its room code supply the counts and poses. I computed them with Node from the source. No interior was surveyed on site.

## Player experience

I come up the Porter Library's main floor towards the doors and notice a small red box beside the frame at about chest height. When I face it, only the game's ordinary E prompt appears. I press E. My hand goes to the white lever, pulls it down, and it stays down. Half a second later the red bell above me starts to ring, and white lights flash together down the hall.

People do not all jump at once. One closes a laptop, another looks up and waits, then most of them head for the two doors. Someone in a wheelchair goes to the stair landing instead of the lift. I can walk out with them, stand outside and hear the bells muffled through the glass. Nobody goes back in until the alarm resets.

If I throw something at a sprinkler, only that head opens. Water falls in a cone, the floor darkens and shines, a puddle spreads to the walls, and anyone beneath it is soaked. The bells start a little later, because the panel has noticed water moving.

A book I have not checked out makes the posts beep and blink as I pass. Staff look round. The posts do not hold me. In a closed shop, opening the door starts a soft keypad beep, and after 30 s the siren goes. All of this reads from objects and people. There is no meter, map marker or special message.

## Behaviour and numbers

"Chosen" marks a game value picked for the stated reason. Times are simulation seconds and stop when the game is paused. An event scheduled at time t takes effect on the first fixed step at or after t.

### Devices

Sizes are width × height × depth in mm. Triangle counts are for full, middle and far detail, and are chosen below the asset-pipeline ceilings of 2,000, 500 and 100 because these objects appear in large numbers.

| Model | Size | Moving or lit parts | Triangles |
|---|---|---|---|
| `pull-station` | 95 × 125 × 55, chosen for a hand to fit | lever, cover | 1,800/400/80 |
| `horn-strobe` | 120 × 135 × 60, chosen to match a wall box | lens | 1,600/350/80 |
| `bell-6` and `bell-10` | 152 and 254 across, 99 and 88 deep, with a strobe plate below in the same model | striker, lens | 1,800/400/96 |
| `smoke-detector` | 104 across × 38 deep | lamp | 900/200/48 |
| `smoke-alarm` for homes and small shops | 140 across × 38 deep, chosen for its built-in sounder | lamp, test button | 900/200/48 |
| `sprinkler` pendent head | 32 across × 57 deep, chosen to read as a small head | bulb, cap | 800/160/24 |
| `keypad` | 154 × 113 × 20.5 | cover, keys, lamp | 1,500/300/60 |
| `siren` | 120 × 120 × 45, chosen as a plain square box | lamp | 900/200/40 |
| `motion-sensor` | 62.5 × 92 × 40 | lamp | 900/200/40 |
| `door-contact` pair | 60 × 13 × 13 each, chosen to clear a door leaf | magnet half moves with the leaf | 240/60/24 |
| `gate-lamp` insert for a post head | 100 × 60 × 20, chosen to sit inside a 160 mm post | lamp | 240/60/24 |
| `library-gate` post | 142 × 1,121 × 512, the present post's extents | lamp | 1,800/400/80 |

The `bell-10` also serves as the red water-flow gong on the outside wall of a sprinklered building.

### Where devices go

A surveyed position always wins. No interior survey of these devices exists, so generated rows are marked `inferred` and name this rule set, `ash-1`, and their seed. The generator applies these steps in order.

1. A building uses a **panel system** if it has no shop, has three or more levels, or has at least 1,000 m² of floor. Other shops are **small premises**. This choice separates campus and mall-size buildings from single storefronts.
2. A panel building has **sprinklers** if it has seven or more levels, is a dormitory or hotel, or is a shop of at least 1,000 m². These thresholds are chosen so tall, sleeping and large retail buildings get heads and older low campus buildings do not. A dated photograph or plan overrides them.
3. Put one pull station at each entrance and each stair on every level. Its centre is 1.10 m above the floor, the middle of the cited range. Start 0.30 m from the frame on the latch side, chosen to leave the frame clear. Slide along solid wall up to 1.5 m, then try the other side, then search to 5 m. Never mount on glass, over a door sweep, or within 0.30 m of an extinguisher rack. Set the back of the device on the near face of the wall. A barrier line in the room data is the middle of the wall, so move out by the barrier's radius plus half the device's depth.
4. Put one horn and strobe, or bell and strobe, over each station at 2.30 m to its centre, then add ceil(area / 400 m²) more on the solid walls farthest from the existing ones. Area is the count of 1 m² samples inside the floor. The 400 m² figure is chosen so a strobe is seen from most of a hall. Use bells in campus buildings whose classified era is before 1980, a chosen cut-off that gives older halls their ringing sound. `building-classification` holds records only for loaded areas and gives the era as text, so the build step reads the era and stores the choice in each row.
5. Lay detectors in the smallest grid with no more than 9.1 m between them, a chosen commercial spacing. Lay sprinklers in the smallest grid with spacing at most 4.6 m and cell area at most 20.9 m². Split both grids at every full-height partition. Omit cells outside the floor or over an open stair. Each enclosed room keeps at least one device. Deflectors hang 50 mm below the ceiling, chosen within the cited 25 to 300 mm. Take the ceiling at each point from `room.headroom(x, z, 0)`, never from the room's single height: LIB level 2 is 4.143 m high in most places but about 2.68 m under the lowered ceiling in its middle.
6. Give small premises one smoke alarm at the ceiling centre, a keypad on the first solid wall inside the entrance at 1.40 m, a contact on every outside door, and one motion sensor at 2.20 m in the corner that sees most of the entrance. These heights are chosen for reach and for looking over shelves.
7. Give homes one smoke alarm per storey and one outside each sleeping area. A seeded 30% of homes also get a keypad, siren, contacts and one motion sensor. That share is chosen so alarms are familiar but not universal.
8. Move a device up to 0.50 m to avoid lights, vents, beams and signs. If no legal position exists, record the reason in the build report and place nothing.

Worked example at LIB level 2: the floor is 41.148 m square with 1,608 area samples. Sprinklers need ceil(41.148 / 4.6) = 9 by 9, but a 4.572 × 4.572 = 20.903 m² cell is just over the limit, so one side becomes 10. The cell is 4.115 × 4.572 = 18.81 m², and 87 of 90 positions fall inside. Detectors are 5 × 5 = 25 at 8.23 m. There are 2 doors + 3 stairs = 5 stations and 5 + ceil(1,608 / 400) = 10 signals. The total is 87 + 25 + 5 + 10 = 127.

### Pulling a station

The station must be within 0.90 m of the shoulder and inside a 35° cone from the view. Both are chosen for an easy reach that still needs facing it. Walls and glass between hand and station block the pull.

| Time from E | Event |
|---|---|
| 0 s | The free hand starts. A held item stays in the other hand. If both are full, nothing moves. |
| 0.25 s | Fingers touch the lever. |
| 0.25 to 0.45 s | The lever turns 0 to 35° at a steady rate. |
| 0.25 + 0.20 × 28/35 = 0.41 s | At 28° the switch closes. This is the point of commitment. |
| 0.41 + 0.50 = 0.91 s | The panel starts all signals. |
| 0.75 s | The hand is back and the player can act. |

A tap completes the action, and holding E changes nothing. Before 0.41 s a second E, a hit, or moving more than 0.35 m cancels it. The lever springs back in 0.15 s, no alarm is raised and the hand is free 0.20 s after the cancel. After 0.41 s the alarm is raised even if the player is knocked away. The lever stays down until reset, and E on a lowered lever does nothing. These times are chosen to feel like one firm pull with no waiting.

A left click punches or uses the held item as usual. An impulse of 20 N·s or more on a station breaks its cover and closes the switch. That is chosen to be a hard hit, so brushing past does nothing: 19.999 N·s leaves it whole and 20 breaks it. Residents can use the same action when their own reasons call for it.

### Signals

All devices in one building share the alarm's start time as phase zero. Horns sound at 0 to 0.5, 1.0 to 1.5 and 2.0 to 2.5 s of each 4.0 s cycle. Bells ring steadily, since a struck gong cannot make the short pattern clearly. Strobes flash once a second for 0.10 s, all on the same step. The rate stays below three flashes a second. The game has no reduced-flashing setting today. When the browser's `prefers-reduced-motion` query matches, lenses glow steadily at 30% instead, and a later setting can use the same switch.

The nearest three signals to the listener play as positional loops. The choice is remade every 0.25 s, with a 0.15 s crossfade made by stepping both gains, and each loop starts at the alarm's current phase. Three is chosen to leave 45 of the audio system's 48 voices. Use a reference distance of 3 m and a limit of 100 m for horns and bells, 120 m for the outdoor gong, 80 m for sirens, 25 m for smoke alarms and 20 m for gate beeps. These are chosen for the size of space each serves. Walls, doors and glass muffle them by audio-system rules. Captions read `[Alarm]` or `[Alarme]`.

Until `alarms-and-security-sounds` supplies recordings, synthesise a 3,100 Hz horn with an 8% square edge, a 520 Hz struck bell at 8 strikes a second, a 2,900 Hz beep and a siren sweeping 1,200 to 2,600 Hz each second. These placeholder tones are chosen to be easy to tell apart.

### Everyone leaves

This default runs until `building-fire-alarms` governs the building. A person notices the alarm if they can hear or see a signal. Each draws u from a seeded 0 to 1 and waits 2 + 18u² s, which runs from 2 to 20 s with a middle of 2 + 18 × 0.25 = 6.5 s. This is chosen so a few react at once and stragglers remain. Staff wait 5 s longer to look for others, so they start after 7 to 25 s. People stand up, put down what belongs to the building and walk at 1.3 m/s, chosen as a brisk walk, or 0.7 m/s on stairs.

They use the closest exit by walking distance, never a lift, and spread to a second exit when more than 1 person per second per metre of clear width is queued. That flow is chosen to avoid a jam. Outside they continue until 30 m from the building, about 30 / 1.3 = 23.1 s, choosing footpath over roadway. A person who cannot use stairs goes to the nearest stair landing and waits there. Off-screen floors use the same delay and speed without drawn bodies. Their path lengths are computed by the placement build and stored per seat and exit, because navigation only knows loaded rooms. Those people appear at the exit at the computed time.

At LIB level 2 the longest patron path is 43.7 m. The latest patron would be out at 0.91 + 20 + 43.7 / 1.3 = 54.5 s without queues. The farthest reachable floor point, 48.6 m away, gives 0.91 + 20 + 48.6 / 1.3 = 58.3 s. Staff paths there are at most 20.3 m, so the last staff member is out at 0.91 + 25 + 20.3 / 1.3 = 41.5 s.

While the alarm sounds, exits open from inside, nobody leaving uses a lift, sales stop and arrivals wait outside. Recalling lifts waits for `building-elevators`. The default resets 300 s after the last active cause ends. This is chosen so a prank matters without emptying a building for the day. A pulled station's cause ends at the moment of the pull. On reset levers rise, lamps clear and people return with a new 2 to 20 s delay. A later owner can replace all of this with a real inspection.

### Sprinklers

Only the heated or struck head opens. The bulb temperature rises towards the gas temperature with a time constant of 100 s, chosen for a normal-response feel. It opens when the bulb goes above 68 °C. From 20 °C the time is −100 × ln(1 − 48 / (T − 20)):

| Gas at the head | Opens after |
|---|---|
| 68 °C or below | never |
| 69 °C | 389.2 s |
| 100 °C | 91.6 s |
| 200 °C | 31.0 s |
| 400 °C | 13.5 s |

A blow of 2 N·s or more also breaks the bulb, chosen so a thrown ball can do it but a dropped pen cannot. Below that, nothing changes.

Flow is 5.6 × √7 = 14.82 US gallons a minute, or 56.09 L/min, inside the 13 to 25 gallon range in the installer's summary. The cone reaches the floor within a 2.3 m radius, half the largest spacing. Its area is π × 2.3² = 16.62 m², so it receives 56.09 / 16.62 = 3.375 mm a minute. Full surface wetness is chosen as 1 mm and takes 60 / 3.375 = 17.8 s. A person in the cone is soaked after 10 s, chosen so running through only dampens them.

Water beyond 1 mm spreads through connected 0.5 m floor cells to 3 mm, a chosen puddle depth. At 60 s it could cover 56.09 / 3 = 18.7 m². The panel shuts the valve after 600 s, by which time 560.9 L could cover 187.0 m². Walls and closed doors stop it, open doors do not, and stairs drain it to the level below. When a room is full the depth rises. In the 63.5 m² shop the whole floor is covered at 63.5 × 3 / 56.09 = 3.40 minutes and is 560.9 / 63.5 = 8.8 mm deep at shut-off, not counting water that escapes. Standing water dries at 0.5 mm an hour, so 3 mm goes in 6 hours. This is chosen to leave signs for the rest of the day.

Water flowing for 30 s raises the building alarm and starts the outside gong. An opened head stays open and empty. It is replaced after 24 game hours unless a repair owner takes over. Spray is one instanced draw of at most 600 streaks for all visible heads. More open heads share the 600. The water continues to count when the spray is not drawn.

### Smoke

A detector or smoke alarm trips after obscuration stays at 8% per metre or more for 5 s. This is chosen so a passing puff does nothing. Any time below 8% restarts the 5 s. Extinguisher clouds use −ln(1 − 0.08) = 0.0834 per metre. With the coefficients in the extinguisher spec, that is 0.0834 / 0.033 = 2.53 g/m³ of powder, 0.0834 / 0.020 = 4.17 of carbon dioxide mist or 0.0834 / 0.002 = 41.7 of wet spray. A panel detector raises the whole building. A home or small-shop alarm sounds itself and others in the same unit, and stops 10 s after its air clears. E on one within reach silences it for 600 s, a chosen ten-minute hush.

### Shop and home alarms

An armed system sees a door contact open, a motion sensor trip or a reported glass break.

- A door opening starts a 30 s entry delay. The keypad gives one short beep a second. Motion during that delay adds nothing.
- Motion with no entry delay, or broken glass, starts the siren at once.
- The motion sensor sees 12 m in a 90° cone, blocked by walls and glass. It trips when a body has moved 0.20 m in view, and ignores animals of 25 kg or less. The range is chosen inside the cited 5 to 15 m.
- The siren sounds for 240 s, then only the keypad lamp shows that an alarm occurred. A new door or motion event can start it again.
- A person with permission presses E at the keypad. The hand arrives at 0.25 s, four keys follow at 0.15 s intervals, and the system disarms at 0.25 + 4 × 0.15 = 0.85 s. Letting go early does not matter, and a second E, a hit or a 0.35 m move cancels before then. The same action arms a disarmed system and starts the 120 s exit delay. Without permission the keypad gives one low 0.30 s tone and changes nothing.

The game has no shop opening, locking or closing work today. By default a shop therefore starts disarmed and arms only from its keypad or a test control. Once `business-open-close-states` registers its `closing` input, shops arm when their closing work ends and disarm when an authorised opener arrives. Home systems stay disarmed until `home-security-alarms` governs them. If that arming clock and a person's own action disagree, the person's action wins until the next scheduled change.

### Gates

A crossing from inside to outside is reported with its carrier and items, by the shelving item in shops and by this item at the libraries. The gate beeps when at least one item carries a live tag. Inventory has no tag field, so this item derives it: a tag is live while the shop or library still owns the item and no sale or loan has cleared it. The Davis course book, `itemId('campus', 'Davis', 1)`, stays owned by `library` with no loan grant even when it was properly borrowed. Treat it as cleared while `city.state.data.learning.owner` is `player` or its socket is `loan`. Free guide books are not in inventory and never carry a tag. No Porter book can be borrowed today, because its self-check desk is only a model. A cashier also misses a tag on a seeded 1% of paid tagged items, chosen so innocent customers sometimes get stopped. The beep starts within 0.10 s of the crossing and consists of ten beeps of 0.15 s with equal gaps, 10 × 0.30 = 3.0 s. The lamp blinks at 2 Hz for the same time. Several items in one crossing make one signal. Crossings within 2 s of the last start do not restart it.

Up to three staff within 12 m with a clear hearing path look round. These limits are chosen to keep the reaction local. The posts are solid, including Davis's four posts once this item adds their missing blockers, but the space between them never blocks anyone. What staff do next belongs to loss prevention. Coming inwards is silent.

## States and edge cases

- **States.** A building panel is normal, pre-alarm, alarm, resetting or without power. Each device is working, tripped, disabled or broken. Store causes separately, so ending one never clears another.
- **Several causes.** A second station, smoke and water flow join the same alarm and keep its phase. The 300 s countdown restarts from the last cause to end.
- **Which rule wins.** A governing owner decides first, then an active fire cause, then intrusion, then schedules. Fire unlocks exits even where a security rule would lock them. Vault doors do not change.
- **Two people.** Two hands on one lever give one contact. The first to reach 28° is recorded as the person who pulled it, and equal steps go to the lower actor ID.
- **Destruction.** A broken signal is silent and dark. Others continue. Removing the wall drops its devices as loose pieces. A broken panel detector does not raise an alarm by itself. Cutting power leaves fire devices working for 24 hours and burglar alarms for 4 hours on batteries, both chosen, then they stop.
- **No route out.** A person whose path fails looks again after 10 s and is counted as remaining. No one passes through a wall or is moved out by teleport. Someone seated or behind a counter first uses their normal way out of that place.
- **Player still inside.** Nothing pushes the player out. The game does not lock the entrance behind them.
- **Leaving and returning.** Loading a room during an alarm joins the current phase and shows only people who have not yet left. An alarm keeps running when its building is unloaded.
- **Saving.** Save panel causes, seconds since the signals began, seconds left to reset, arming state, delay remaining, changed or broken devices, opened heads, water depth by cell and seed. Save durations and never start times, because simulation time restarts at 0 on every load. Head replacement, drying and battery life count game hours through `game-clock`, which follows real Toronto time, and save their remaining game time. People who have left are saved as a count with their stage, since `crowd.guidance` is not saved. Do not save sounds, spray or a half-pulled lever. Reloading before 0.41 s returns the lever upright.
- **Late results.** Path, asset and sound requests carry the alarm's revision. A result for an older revision is released and ignored.
- **Failed model or sound.** Existing geometry stays until its replacement is ready. If a sound fails, the light, people and caption still work. If one device model fails, no unseen collider is added, and the panel logic still runs. This item must catch these failures itself, because an error that escapes `setup` stops every feature and the map.
- **Teardown.** Stop loops, release rows, handles and perception streams, and leave earlier room draws unchanged.
- **Unavailable neighbour.** Without a district power reading, treat power as on. Without a sale or loan record, use item ownership and the Davis rule under Gates. If the build finds no building era, use a horn.

## Interfaces

The module is `src/things/alarm-and-security-hardware/thing.ts` and exports a `Thing`. `ctx.get(key)` throws unless `key` is in `requires` and that feature is registered, so an adapter cannot probe for a missing service. The rule is therefore:

- **Built features go in `requires`:** the four dependencies plus `navigation`, `perception`, `door-handling`, `interaction-arbitration`, `held-props-and-grips`, `player-activity-state`, `physics-and-ragdoll`, `damage-model`, `inventory-and-ownership`, `building-classification`, `resident-model`, `game-clock` and `save-state`.
- **Unbuilt features are never named in `requires`.** They require this item and call `govern` or `provide` on its service. Until they do, the stated fallback runs.

An error thrown by `setup` stops every feature and the map, so `setup` only registers handlers. Load rows, models and sounds afterwards, catch each failure inside this item and report it through `state`. An error thrown by `update` releases this feature and everything that requires it, so one bad row must be disabled and logged instead of thrown.

The service, `ctx.get<Alarms>('alarm-and-security-hardware')`, provides:

- `devices(buildingId, level?)` with row ID, model, pose, condition and socket.
- `state(buildingId)` with panel state, causes, start, phase, armed state and revision.
- `trip(buildingId, cause)` and `clear(buildingId, causeId)`. A cause has an ID, kind, source row, actor, place and time. Kinds are `pull`, `break`, `smoke`, `flow`, `fire`, `door`, `motion` and `glass`. Repeating an ID has no effect. An unknown kind, building or row throws an error that names it, and changes nothing.
- `reset(buildingId, authority)`, `arm(buildingId, mode, actor)` and `onChange(filter, listener)`, which returns an unsubscribe function. Changes are queued and delivered after the step that made them. A listener that throws is removed and logged, and the others still run.
- `reportCrossing(event)` for a gate and `reportBreak(event)` for glass or a forced case.
- `water(point)` with film from 0 to 1 and depth in mm.
- `govern(owner, scope, policy)`, which returns a release function. Scope is evacuation, reset, dispatch, intrusion, gates or repair, and any other scope throws. One owner can hold a scope in one building, and a second request fails with the current owner's name. Release restores the default.
- `provide(owner, input, read)`, which returns a release function. Input is `power`, `gas`, `extinguisher`, `closing`, `gate-posts` or `spray`, and any other input throws. This is how an unbuilt neighbour supplies data later. A `read` that throws is released and logged, and its fallback returns.

Dependencies are used as follows.

- **asset-pipeline.** Build each recipe in `tools/things/alarm-and-security-hardware/MODEL/`. Publish to `public/assets/things/alarm-and-security-hardware/`. Use named joints for lever, cover and magnet, and sockets for lens, sound, hand and spray. Use class `small` for devices whose largest side is at most 0.5 m, and class `prop` for `library-gate`, which is 1.121 m high. Wall and ceiling devices use the breakaway anchor. The anchor stores no impulse threshold, so this item listens to the physics service's `impact` event and compares its `impulse` with 20 N·s, or with 2 N·s for a sprinkler.
- **material-library.** Use its painted metal, moulded plastic, brass, chrome and glass families, 20/65/15% clean, used and worn finishes, printed-colour and emission masks and wet film. Do not add a shared texture family.
- **audio-system.** Register up to three keyed loops per audible alarm on the effects bus with `register(owner, key, source)`. A duplicate key throws, so dispose the old handle before reusing its key. The handle has `setGain` but no crossfade, so this item steps the gains itself. The `[Alarm]` / `[Alarme]` caption already exists in `subtitles-and-captions`.
- **placement-data.** Families are `fire-devices`, `sprinklers`, `intrusion` and `gate-signals`. Inputs live in `tools/things/alarm-and-security-hardware/placements/`. IDs combine building, level, rule set, model and quantised position, and never list order.

Neighbours:

- **navigation** (built) plans each walk with `plan(request, signal)` and walks the resident with `guide(id, handle, heading)`, which writes `crowd.guidance`. Put every exit in `request.alternatives`, set `profile.stepFree` for a person who cannot use stairs, and `prohibit` every `liftId`. Navigation has interior edges only for rooms that are loaded, so other floors use path lengths stored by the placement build.
- **perception** (built) decides who notices. Use its uncommitted `prepare` and `probe` calls with a range of 120 m, spaced 0.5 s apart per person until that person notices. Do not open a 300 s stream: a stream samples 30 times a second and stores facts. Commit one event for the witnessed pull, with a known actor, `world: 'waterloo'`, `revision: 0` and consecutive serials. Put sight points 0.05 m in front of the device, since the wall's own barrier hides a point on its face. A room that is not active reads light 0, so people there can only hear. If a probe fails, everyone in the crowd's room list notices.
- **interaction-arbitration** (built) owns E. This item is one provider whose offers use slot `interact`, a localized English and French label, and a contact point on the front of the lever or key pad. Its ordinary E prompt therefore appears.
- **door-handling** (built) receives an access answer that frees exits, and `enlist` for people who walk out. It already treats `evacuating` people as urgent, but not guided ones. Automatic doors open by themselves.
- **building-elevators** (not built) will get the fire state for recall. No lift recall exists today, so the fallback only forbids lifts to people who are leaving. **business-open-close-states** (not built) will raise shutters, pause trade and report closing. Until then the fallback pauses counter service during an alarm and no shop arms itself.
- **retail-shelving-and-displays** (not built) will own shop posts, their collision and the crossing test, and give this item a head socket. This item owns the decision to beep, the lamp and the sound. Until it registers, Michaels has no posts, and a local crossing test with the same inside-to-outside rule serves Porter, Davis and the test post pair.
- **fire-extinguisher-use** (not built) will supply `concentration(point)`; until then only test smoke exists. **inventory-and-ownership** (built) supplies owner, holder and permission. It has no tag field.
- Later owners, none built yet, take scopes: `building-fire-alarms` for evacuation, dispatch and reset, `home-security-alarms` for homes, and `shoplifting-and-loss-prevention` for gate consequences. `fire-ignition-and-spread` supplies gas temperature and smoke at a point. `water-spray-and-splash-effects` can replace the 600 streaks. `power-outages` supplies power.

Existing code:

- **Keep** the scripted kitchen fire in [repairs.ts](../../src/repairs.ts), including its own evacuation and its `rooms.repair` states. An adapter reads that job and sounds the shop's local smoke alarm while the phase is `fire`, ending at `secured`. The default evacuation is disabled for building 2100280112 during that job, so the two never both steer a person.
- **Leave alone** the crowd's `evacuate` property in [crowd.ts](../../src/crowd.ts). It is one function owned by `repairs.ts`, it returns nothing, and its two calls are fixed to that shop's building and ID base. All other buildings use `crowd.guidance` through navigation's `guide`. A guided person leaves the patron list and is drawn walking, within 29 m of the player while a ground-floor room is active and 107 m otherwise (78 m on mobile). Patrons are listed only for the active room, so keep guiding each evacuee, or count them as away, until they return.
- **Replace** the `gate` builder in [furniture.ts](../../src/furniture.ts) at its two callers, [porter.ts](../../src/porter.ts) and [davis-atrium.ts](../../src/davis-atrium.ts). Keep every post position. Porter's seven posts have blockers of 0.108 × 0.463 m, 1.121 m high; keep them. Davis's four posts have none, so add the same blocker to each. Delete the old builder only after both callers use the new model. The connectivity test in `tests/davis.test.mjs` must still pass with the new blockers. No test covers Porter's gates, so add one that walks all six lanes. `library-fittings-kit` may later take over the posts through the same row IDs.
- **Add** devices through the per-room `rendered` hook in [interiors.ts](../../src/interiors.ts). Do not draw them from each building's own room code. Add meshes to the room's `group` and push their release onto `room.cleanup`, because there is no unload hook.
- **Keep passing** the kitchen-fire tests `tests/repairs.test.mjs`, `tests/repairs-play.mjs` and `tests/world-repair-fairness.test.mjs`.

The loopback-only test control `walk.alarmTest`, available with `?qa`, is delivered in milestone 1 and extended by the milestone that adds each behaviour. It does not exist today: add a getter for it to the `walk` object in [main.ts](../../src/main.ts), beside `gripQA`.

| Milestone | Controls added |
|---|---|
| 1 | `reset(seed)`, `rows(filter)`, `place(building, level, x, z, yaw, pitch)`, `approach(rowId)`, `camera(eye, yaw, pitch, fov)`, `load(n)`, `failNext(model)`, `trace()` |
| 2 | `strike(rowId, impulse)`, `interrupt('hit')` |
| 3 | `person(id, {u, v, level, canUseStairs, mass})`, `barrier(id, u, v, on)` |
| 4 | `heat(headId, gasC)`, `hours(n)`, which advances this item's game-hour timers only |
| 5 | `smoke(deviceId, obscuration)`, `powder(deviceId, gramsPerM3)` and a test smoke alarm 1.60 m up on a stand |
| 6 | `arm(building, state)`, `permit(on)`, `closing(building, workersLeft)`, `glass(building)` |
| 7 | `carry(item, tag)` with tag `live`, `cleared` or `missed`, and `posts(on)` for a test post pair |

Controls throw on an unknown argument and never replace the E press. Test people, barriers, smoke and carried items are not saved, so a check that reloads must create them again. Alarm causes, arming and water that a control starts are saved like real ones.

## Coverage

Every building with a room on the map gets devices by the rule set, in Waterloo and Kitchener. The current data has 211 visitable buildings with 346 floors: 92 use panels and 119 are small premises.

| Device, first whole-floor pass | Count |
|---|---|
| Sprinkler heads | 4,142 |
| Smoke detectors and small-premises alarms | 8,260 |
| Pull stations | 1,045 |
| Horns, bells and strobes | 2,613 |
| Total | 16,060 |

Splitting grids at partitions will raise these counts, so the milestone 8 report is the authority. Twelve buildings meet the sprinkler rule: LIB, STC, V1, PSE, UTD, RSH, T&T Supermarket, Michaels, Waterloo Central Supermarket, Linden Square and the buildings with map IDs 43250600 and 382872689. If every floor had heads the first pass would need 28,960, which is why the rule matters. The fullest building is PSE with 1,353 + 369 + 82 + 151 = 1,955 devices.

The 119 small premises each get a keypad and motion sensor, and one contact for each outside door. Home blocks number 991 with 1,665 storeys. Homes receive alarms when their interior generators create a room, through the same rule function. Do not place unseen devices in homes that have no interior. Outside, each sprinklered building gets one gong within 5 m of its main entrance, on solid wall 2.5 m up, chosen to be visible and out of reach.

Gates exist at Porter with seven posts and six lanes, at Davis with four posts and three lanes, and at Michaels through the shelving item. Add gates at other shops only where the shelving or shop-interior owner has placed posts. New buildings and new districts run the same generator during their data build. The build report gives every candidate one outcome: placed, "no legal wall" or "owner excluded", with none left unexplained. Placed rows use placement-data's own confidence words, `observed`, `interpreted` or `inferred`.

## Art direction

These are ordinary, slightly dusty building parts. The approved visual reference is `campus-bench`, supplied through the art reference set. That set is not built. Until its approved pictures exist, compare with the game's current bench model, label the comparison provisional, and repeat it when they arrive. Match its edge softness, material response and restrained wear.

- Pull stations are deep red painted metal with a white lever and a raised white "FIRE" and "FEU". Put a softened 2 mm edge on the box and a shadow gap behind the lever. The lowered lever must read from 3 m.
- Horns are red or white with a clear lens. Choose one colour per building from the seed. Bells are a plain red dome with an off-centre rim highlight.
- Sprinklers have a satin chrome frame, a toothed deflector, a white ceiling ring and a tiny red bulb. An opened head has no bulb.
- Detectors and motion sensors are warm white plastic, slightly yellower on worn examples. Their lamps are small and never light the room.
- Keypads have a flip cover, rubber keys and a green or red lamp. Print only plain labels. The posts are grey or cream with a band of light in the head.
- Lettering is part of the printed colour and uses the game's own type. Use invented maker names or none. Do not copy a real badge, serial label or product face.
- Strobes brighten the nearby wall for their 0.10 s flash without whitening the screen. Limit light-casting flashes to the nearest two. Others use emission only.
- Wet floors darken and reflect. The puddle edge follows floor cells but is smoothed across 0.25 m, so no square steps show.

All devices except gate posts use L0 within 4 m, L1 to 12 m and L2 beyond, chosen because most are under 0.15 m wide. Posts use 8 m and 25 m. Choose the level by projected size as well, so zooming never shows L2 at more than 24 pixels. At each switch the matched views must differ by at most 2/255 in every colour channel.

The performance case holds 2,000 devices, above the 1,955 in PSE. With 12 at L0, 60 at L1 and 1,928 at L2, using the highest station and bell counts, the total is 12 × 1,800 + 60 × 400 + 1,928 × 96 = 21,600 + 24,000 + 185,088 = 230,688 triangles. Batch by model and level. Six models in one view with 4, 2 and 1 draws at their three levels make 6 × 7 = 42 draws. One spray draw and one puddle draw bring the cap to 44. Ten shared 512-pixel texture sets use 10 × 1.048656 = 10.49 MB compressed. These are budgets worked out on paper. Nothing about this item has been measured. The whole scene must stay within the project laptop limits of 20 ms at the 95th percentile, 50 ms at worst, 1,500 draws, 5,000,000 triangles and 2,048 MiB, which are ceilings chosen in `performance-budget`. Before milestone 1 changes anything, the builder measures each performance view without this item and records it. If a view already exceeds a limit, the check requires no added cost beyond this item's budget and reports the existing excess.

## Milestones

```json
[
  {
    "title": "Fit the devices in the library and one small shop",
    "goal": "Build all listed models and place them by rule on LIB level 2 and in shop 2100280112, with test controls, clean loading and reduced detail."
  },
  {
    "title": "Pull a fire alarm",
    "goal": "Make any station work with E or a hard hit, start phased horns, bells and strobes, reset by default and survive cancel, save and reload."
  },
  {
    "title": "Empty the building",
    "goal": "Send everyone in an alarmed building to safe exits by varied delays, handle stairs, refuge and blocked paths, and bring people back after reset."
  },
  {
    "title": "Soak a room from one sprinkler",
    "goal": "Open single heads from heat or a blow, spread and dry real water, wet people and floors, and raise the alarm from water flow."
  },
  {
    "title": "Detect smoke",
    "goal": "Trip panel detectors and local smoke alarms from sustained smoke, link extinguisher clouds and the existing kitchen fire, and allow a hush."
  },
  {
    "title": "Guard a closed shop",
    "goal": "Connect keypads, door contacts, motion sensors, glass breaks and the siren with entry and exit delays, permission and a closing signal that business hours can later supply."
  },
  {
    "title": "Beep at the gates",
    "goal": "Give the Porter and Davis gates, and Michaels once its posts exist, working lamps and beeps for live tags, replace the old library posts and make nearby staff notice."
  },
  {
    "title": "Cover every building",
    "goal": "Generate and account for devices in all visitable buildings, homes with interiors and new districts, with outside gongs and the full performance case."
  }
]
```

## Acceptance checks

### Shared setup

None of these checks has been run. Poses come from room geometry and must be confirmed in the game. Use the capture harness on Ralph in Chrome with Metal at 960 × 540, scale 1, sound context active and storage empty. Its case fields are `when: 2026-10-06T12:00:00-04:00`, `seed: 421` and `sky: Clear`; replacing `Date.now` alone does not set the game clock. Wait for `body.ready`, `walk.things.ready`, this item's rows and its models, for at most 90 s. Then call `walk.freeze()`, `walk.alarmTest.reset(421)` and `walk.alarmTest.place(...)`, and advance only with `walk.step(1/60)`. `place` must run `walk.go` first and enter the level second, because `walk.go` resets the rooms and returns the player to the ground. Positions are metres east and south, and heights are metres. Positive pitch looks down. "Wide" and "detail" views use `walk.alarmTest.camera`, independent of the player, with a 60° vertical field.

- **W** is the stair station at LIB level 2, centred at (−32.762, 36.016), height 7.888. Stand at (−32.205, 35.738), yaw 2.0342, pitch 0.50. The detail camera is at (−31.533, 33.167), height 8.40, yaw 2.7343, pitch 0.16.
- **F** is the front-door station at (−10.472, 46.925), inside the vestibule, between the outer wall and the inner glass. Stand at (−10.768, 46.333), yaw −2.6782, pitch 0.50.
- **H** is the wide hall camera at (−19.459, 34.958), height 9.388, yaw −2.6782, pitch 0. It is 0.08 m below the lowered ceiling and looks towards the higher one.
- **S** is the sprinkler at (−15.319, 38.640), deflector height 10.881. The player views it from (−21.249, 38.088), yaw −1.6636, pitch −0.39. The wide camera is at (−14.765, 44.351), height 8.40, yaw 0.0967, pitch 0.
- **G** is a Porter gate lane. Walk from (−16.328, 40.101) through (−15.017, 42.724) to (−14.093, 44.574), yaw −2.6782. Return with yaw 0.4634.
- **K** is shop 2100280112. The keypad is at (499.287, −636.534). Stand at (499.996, −636.915), yaw 2.0644. The smoke alarm is at (503.961, −634.506), height 16.329, seen from (501.133, −635.710), yaw −1.9733, pitch −0.57. The outside camera is at (498.004, −641.521), height 14.40, yaw −2.6480, pitch 0. It is 4.09 m from the door, which opens by itself when the player is within 3.65 m.

Every numbered performance limit uses 600 rendered frames after 120 warm-up frames, unfrozen and outside the capture harness, because the harness replaces `performance.now`. Compare each with the baseline recorded before milestone 1.

### Checks

1. **Milestone 1, player view.** At W and F, take a normal first-person view and the W detail view. A red station sits on solid wall at 1.10 m, beside the opening and clear of the doors. The lever, cover and lettering are readable from W's detail camera, which is 3.14 m away. Neither station is on the vestibule glass.
2. **Milestone 1, wide view.** At H, list LIB level 2 rows. Require 87 sprinklers, 25 detectors, 5 stations and 10 signals, 127 rows in all, before any added partition splits. Report each split row separately with its room. The picture shows even ceiling rows, no floating device and none through a light or beam. At K require one smoke alarm, one keypad, one contact and one motion sensor.
3. **Milestone 1, edge case.** Unload and reload LIB level 2 twenty times, including five unloads before the models finish. Row IDs and transforms match exactly each time, and listener, geometry and texture counts return to their first settled values. Call `failNext('pull-station')` and load again. The room still opens with no invisible collider at W.
4. **Milestone 1, detail and performance.** For each model compare each pair of levels at its switch distance from the same camera. No channel differs by more than 2/255. At H call `load(2000)` with 12, 60 and 1,928 devices at the three levels. Require at most 230,688 added triangles, 42 added draws, 10.49 MB of added textures and the project laptop limits.
5. **Milestone 2, player view.** At W tap E for one step at 0 s. The trace shows touch at 0.25 s, contact on step ceil(0.41 × 60) = 25, and signals on step ceil(0.91 × 60) = 55. The hand is free at 0.75 s. The lever is still down at 5 s. Repeat holding E for 2 s and require the same trace.
6. **Milestone 2, wide view.** At H record 8 s from the first signal. Horn or bell choice matches the row data. All visible strobes light on the same steps, eight times in 8 s. LIB is expected to use bells, so also pull one station in PSE, which uses horns. Its trace gives tones starting at 0, 1, 2, 4, 5 and 6 s. At most three alarm loops play. Walk out to (−9.178, 55.532), 8.3 m from the doors so that they close, and require the sound to be muffled but audible and its phase unchanged. With the browser reporting reduced motion, no lens changes brightness.
7. **Milestone 2, edge cases.** At W, run separate cases with a second E at 0.20 s, `interrupt('hit')` at 0.35 s, and a second E at 0.45 s. The first two leave the panel normal and the lever upright. The last still alarms. Apply 19.999 and 20 N·s to the station with `strike`, resetting between them. Only the second alarms. Pull at W, then F 10 s later, and require one alarm, one phase and a reset 300 s after F's contact.
8. **Milestone 2, saving and performance.** Pull at W, call `walk.things.flush()` at 20 s, reload and return to H with `place`, without calling `reset`. The alarm resumes at the saved phase with the lever down. It resets after the saved remainder, 300 + 0.41 − 20 = 280.41 s of simulation, give or take one step. During the alarm at H stay within the laptop limits, with no more than two light-casting flashes.
9. **Milestone 3, player view.** Pull at F and stay there facing the hall through the inner glass with yaw 0.4634. All 26 patrons notice and leave through the two doors. The 22 visitors start 2 to 20 s after the signal, and the 4 counter staff 7 to 25 s after it. The no-queue estimate for the last is 54.5 s. Allow queues and require all with a route to be outside by 75 s after the press. No one overlaps, passes through the vestibule glass or uses a lift.
10. **Milestone 3, wide view.** From H record the same seed for 75 s, then use an outside camera at (−4.823, 67.589), height 12, yaw 0.4634, pitch 0.20. First movements are spread out. People gather at least 30 m from the building and off the roadway. No arrival enters. After reset they return with varied delays.
11. **Milestone 3, edge cases.** Repeat with one patron who cannot use stairs on level 3. They reach the nearest stair landing and stay there. Block both routes from one patron with test barriers. That patron retries every 10 s, remains counted and never passes a barrier. The patrons at local (7.1, 5.9) and (2.7, −15.7) first leave their counter and seat. Leave LIB at 10 s and return at 40 s. The remaining count matches the trace of an uninterrupted run.
12. **Milestone 3, performance.** Run check 9 with every LIB level's people counted. Only the active level has bodies and live path requests; the others use stored path lengths. Each path request starts a worker, so start at most one per step. No frame exceeds 50 ms, the 95th percentile stays within 20 ms and all departed people are released from their room.
13. **Milestone 4, player view.** At S call `heat` with 400 °C gas. The head opens at 13.5 s, within one step of the formula, and its neighbours stay closed. Water falls from the head, the bulb is gone, and the floor reaches full wetness 17.8 s later. A person at (−15.319, 38.640) is soaked after 10 s in the water.
14. **Milestone 4, wide view.** From S's wide camera take pictures at 0, 18, 60 and 600 s after opening. Total water at 60 and 600 s is 56.09 and 560.9 L within 1%, including water drained by stairs. The puddle grows without square edges or water passing through walls. The building alarm starts on the panel's own 0.50 s delay after 30 s of flow. Flow stops at 600 s.
15. **Milestone 4, edge cases.** Heat a fresh head at 68 °C for 1,000 s and it stays closed. At 69 °C it opens at 389.2 s. Strikes of 1.999 and 2 N·s leave it closed and open it. Save at 120 s and reload. The litres, wet cells and open head match. In an isolated 63.5 m² closed room, full cover occurs at 3.40 minutes and final depth is 8.8 mm. After `hours(6)`, a 3 mm puddle is gone.
16. **Milestone 4, performance.** Open 20 heads around S and view from H for 600 frames. Use at most 600 streaks and 2 extra draws beyond the devices, and stay within the laptop limits.
17. **Milestone 5, player view.** At K's smoke-alarm view set obscuration to 8% for 4.9 s, clear it, then set it for 5 s. Only the second trips. The lamp turns steady red, the local sound starts and the LIB panel is unaffected. Clear the air and it stops after 10 s.
18. **Milestone 5, wide view.** Set `when` to 19:00, minute 1,140 of the 1,140 to 1,199 in which the fire can start. The fire starts only when the player orders inside the shop, so stand at (502.4886, −633.3394), yaw −1.8362, pitch 0.14, and press E, as `tests/repairs-play.mjs` does. Then walk out and record from K's outside camera. The shop alarm sounds from `fire` until `secured`. Customer paths, delays, notices, broken glass and random results match a recording from before this item with the same seed.
19. **Milestone 5, edge cases and performance.** At one LIB detector use `powder` to hold 2.52 and then 2.54 g/m³ for 6 s each. Only the second raises the building alarm. At 7.99% obscuration nothing trips after 60 s. Trip the test smoke alarm on its stand, press E and require 600 s of hush. With all 25 detectors on LIB level 2 sampled, the added update time is below 0.5 ms at the 95th percentile, a chosen limit that leaves the frame to the crowd.
20. **Milestone 6, player view.** Start at (498.004, −641.521), yaw −2.6480, with the door closed, and arm K with `arm`. Walk in and go to the keypad. The door opens by itself and starts the entry delay, and the keypad beeps each second. With permission, E at 10 s after it opened disarms after 0.85 s and there is no siren. Without permission the same press gives the low tone, and the siren starts 30 s after the door opened.
21. **Milestone 6, wide view.** From K's outside camera watch the second case. The entry beep is faint and the siren is plainly heard through the glass. It ends 240 s after it starts, while the keypad lamp still shows red. No smoke alarm or library strobe is involved.
22. **Milestone 6, edge cases and performance.** Keep the player at (498.004, −641.521) so the door stays closed, and arm K. Place a person inside and walk them from (501.132, −635.709) to (501.985, −634.124). The siren starts once they have moved 0.20 m in clear view. A 25 kg animal on the same path does not trip it, and a 25.1 kg one does. Movement seen only through glass is ignored. `glass` starts the siren at once. Reload with 12 s of entry delay left and require the siren 12 s later. `closing(K, 1)` leaves the shop disarmed and `closing(K, 0)` arms it. This stands in for `business-open-close-states`, which is not built. With 119 copies of K's panel logic and no added geometry, idle systems add less than 0.5 ms at the 95th percentile when idle.
23. **Milestone 7, player view.** At G call `carry` for one test library book with a live tag and walk the lane. The lamp and sound start within 0.10 s of crossing the plane, ten beeps last 3.0 s and the player is not slowed by the space between posts. Return inwards and require silence. Cross with a `cleared` book and require silence. At Davis, borrow the real course book through its normal steps, leave by the lane in check 24 and require silence.
24. **Milestone 7, wide view.** From H record a carried book crossing. Seven new posts stand at the old positions, only the used lane blinks and exactly one staff member looks round, the one at local (7.09, 5.94), 9.61 m away. Repeat at Davis, building DC level 1, walking from (−10.337, −295.975) to (−12.571, −300.449), yaw 0.4630. Its four posts now block a body and its lanes stay open. If `retail-shelving-and-displays` is registered, repeat at Michaels from (426.264993, 1021.551793), yaw 2.252376, pitch 0.14, and require its posts, blockers and shelving to be unchanged. Otherwise use `posts(true)` and report Michaels as waiting.
25. **Milestone 7, edge cases and performance.** At G step onto the plane and back, walk parallel to it, and spawn outside. None beeps. Carry three live items across once and require one signal. Cross again after 1.9 s and 2.1 s in separate runs. Only the second restarts it. Break a post head and require that lane to be silent. Carry a `missed` paid item and require one beep with ownership still the customer's. With the level's 26 patrons sent through the lanes by `person`, stay within the laptop limits.
26. **Milestone 8, player view.** At the main entrance of one sprinklered building, one low campus hall, one small Waterloo shop and one Kitchener room, use `approach` and take a normal view. Stations, gongs or keypads match the rule and can be reached or seen without passing through furniture.
27. **Milestone 8, wide view and map report.** Run the generator twice. The files match byte for byte. Report all 211 current visitable buildings and 346 floors plus later additions, with zero unexplained candidates. Before partition splits, totals are 4,142 heads, 8,260 detectors and alarms, 1,045 stations and 2,613 signals. Take a wide view of one floor in each of the 12 sprinklered buildings and confirm that rows follow the ceiling and rooms.
28. **Milestone 8, edge cases and performance.** Add a room with all-glass entrance walls and one with a sloped ceiling. The first gets the closest solid wall within 5 m or a recorded reason. The second has every head 50 mm below the local surface. Load each PSE level in turn, sound its alarm, then run the 2,000-device case. Require at most 44 added draws and the laptop limits. Repeat ten full visits to PSE and require resource counts to settle at the first visit's values.

## Out of scope

- Fire trucks, police dispatch, false-alarm fees, criminal charges and floor-by-floor inspection belong to `building-fire-alarms` and the crime owners.
- Fire growth, heat, smoke movement and fire damage belong to `fire-ignition-and-spread`. Test controls supply those inputs here.
- Home alarm codes, monitoring companies and resident habits belong to `home-security-alarms`.
- Chasing, searching or banning a suspected thief belongs to `shoplifting-and-loss-prevention`.
- Final recordings belong to `alarms-and-security-sounds`. Cameras, extinguishers, emergency lights, exit signs, standpipes, vaults and product tethers belong to their own items.
- Alarm panels as readable screens, wiring diagrams, voice evacuation messages and inspection paperwork are not included.
