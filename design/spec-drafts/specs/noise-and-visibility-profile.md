# How loud and visible the player is

## Summary

The game keeps one live profile of the player that says how far their latest sound carries, in metres, and how easy their body is to see, from 0 to 1. Gait, ground, posture, shoes, load and skill set the sound. Clothing against its background, posture and movement set the visibility, and the existing light, weather and cover rules do the rest. Every resident who looks for or listens to the player uses this profile, so stealth, theft and escape agree with one another.

Each nearby resident also builds up notice over about 0.4 to 2 seconds instead of spotting the player in a single frame. While the player is sneaking or doing something they would want to hide, a small mark points towards anyone who has started to notice. A small readout shows how loud and how visible the player is at that moment.

## References

No footage was timed for this spec. The computer it was written on cannot play video, and a search for downloadable clips that could be counted frame by frame found none that showed a detection sequence. Every timing below is therefore marked "chosen" or cites a written source. A person with footage must count the intervals listed at the end of this section before milestone 4 is tuned.

1. [GTA Wiki, Radar](https://gta.fandom.com/wiki/Radar), revised 21 October 2026. GTA V has a sound indicator for stealth. It is blue when the player sprints or talks loudly, and red after a gunshot or an explosion. Take the idea that the player sees their own noise as a reach.
2. [GTA Wiki, Skills in GTA V](https://gta.fandom.com/wiki/Skills_in_GTA_V), read 24 December 2026. Stealth skill rises by staying undetected in stealth mode, and one tap of sprint makes the stealth walk a little faster. Take skill as a reducer of noise.
3. [Tommy Thompson, "Endure and Survive: the AI of The Last of Us"](https://www.gamedeveloper.com/design/endure-and-survive-the-ai-of-the-last-of-us), 17 June 2020. A hunter needs the player in view for one to two seconds, and less in combat. The player's noise radius grows with movement speed, and walls are tested by ray casts. Take the one-to-two-second range and the shorter time for alerted people.
4. [Nicholas Perell, study of detection in The Last of Us](https://nicholasperell.vercel.app/posts/tlou-ai-study), 16 December 2020. This is a third-party analysis. Awareness rises while the player is in view and falls while they are not. A loud sound triggers awareness at once and quieter noise accumulates. Take the rising and falling level.
5. [Dan Amoroso, "Assassin's Creed Shadows' Enemy Detection Explained"](https://gamerant.com/assassins-creed-shadows-enemy-detection-explained/), 5 March 2025. Distance, stance and light change how fast the meter fills. Standing is fastest, crouching slower and prone slowest, and sprinting is loud. Take the order of stances and the three stages.
6. [Splinter Cell Wiki, Stealth Meter](https://splintercell.fandom.com/wiki/Stealth_Meter), read 24 December 2026. A marker moves along a bar of three to five sections to show how lit the player is, and Chaos Theory adds a sound meter beside it. Take a small stepped readout for each of the two values.
7. [Factors affecting pedestrian conspicuity at night](https://www.sciencedirect.com/science/article/abs/pii/S0925753521001028), Safety Science, 2021. The full paper was not readable from here. A search summary that appears to describe this work says that people in white, grey or black clothes were noticed at 17 to 50 m and people in reflective vests beyond 200 m. Take only the rough factor of three between the hardest and easiest ordinary clothing.
8. The project's own specs and code, read 24 December 2026: [perception](perception.md), [environment-state](environment-state.md), [ground-material-behaviour](ground-material-behaviour.md), [locomotion-gaits](locomotion-gaits.md), `src/things/perception/`, `src/things/night-light-rendering/`, `src/people.ts`, `src/sound.ts` and `src/connections.ts`.

Intervals still to count from footage, with the video, timestamp, frame rate and frames for each: from entering a guard's view to the first awareness mark, from the first mark to full detection at close and at long range, and from leaving view to the mark disappearing. Count them in Assassin's Creed Shadows or Ghost of Tsushima. In GTA V, count from the start of a sprint to the blue radar pulse and from the last step to its end.

## Player experience

The player crouches behind someone on a paved path. Two small marks fade in at the bottom of the screen, an ear and an eye, each with five ticks. Crouch-walking lights two ear ticks on pavement and none on library carpet. A tap of sprint lights a third. Stepping onto gravel at a run lights all five.

A person ahead turns their head. A thin half-open eye appears on an invisible ring around the middle of the screen, in that person's direction. It opens as they notice more. If the player steps behind a hedge, the eye narrows and closes over a few seconds. If the player stays in view, the eye opens fully, turns amber, pulses once and fades. That person now knows the player is there.

At night, a player in a white jacket under a path lamp is noticed from across the lawn. The same player in a black jacket can stand much closer. Behind the hedge, the black jacket is not seen at all. In snow the advantage reverses, because black stands out and white does not.

A good version gives the player time to react, always has a visible cause, and stays quiet during ordinary life. Walking to class shows no marks. A bad version has any of these faults:

- Residents spot the player in one frame.
- Marks appear for every passer-by.
- The readout disagrees with what residents do.
- Darkness is counted twice.
- The mark reveals someone who has not sensed the player.

Nothing here adds a key press, and nothing slows or stops the player.

## Behaviour and numbers

### Noise

Noise is a reach `R` in metres, in the same units as perception. A step is heard when the distance from ear to foot, plus perception's losses, is at most `R`.

`R = gait × ground × posture × shoes × load × skill`, limited to 0 to 40 m.

**Gait.** Interpolate in a straight line between these speeds. The 6 and 12 m values are perception's walk and run. The others are chosen to continue the same line.

| Ground speed, m/s | Gait reach, m |
|---:|---:|
| below 0.30 | 0, no step |
| 0.30 to 1.93 | 6 |
| 3.0 | 8 |
| 5.8 | 12 |
| 7.0 and above | 14 |

`Walker` in `src/physics.ts` settles at only two speeds on foot today, 1.93 m/s walking and 5.8 m/s running. It passes through the speeds between them. The 3.0 and 7.0 rows are reached only through the test control until `locomotion-gaits` is built.

**Ground.** Use `loudness` from `ground-material-behaviour`. Its spec gives gravel and steel 1.5, wood 1.3, bed 1.2, stone dust and litter 1.1, asphalt, concrete, pavers, mud and tile 1.0, dirt 0.8, grass and turf 0.7, sand 0.5 and carpet 0.4. As conditions or as kinds, snow is 1.1 and ice 0.9, and slush is 1.2. That service is not built yet. Until it is, call the existing `floorType` in `src/sound.ts`, which returns only `asphalt`, `paving`, `grass`, `carpet` and `tile`. Use 0.4 for `carpet`, 0.7 for `grass` and 1.0 for the other three. The fallback never reports gravel, sand or wood, and it reports `carpet` only in the building with reference `LIB`. Every other room is `tile`.

**Other factors.** All are chosen.

| Factor | Value | Reason |
|---|---|---|
| Standing | 1.0 | It is the reference. |
| Crouched | 0.40 | A crouch-walk on pavement carries 2.4 m, close to perception's 2 m quiet step. |
| Crouched, quickened by a sprint tap | 0.70 | The wishlist asks for a little more speed at the cost of noise. |
| Prone | 0.30 | Crawling is quieter than crouching. |
| Bare feet, soft soles, ordinary, hard soles | 0.75, 0.85, 1.0, 1.2 | The spread stays smaller than the ground's. |
| Load of `kg` | `1 + 0.15 × min(1, kg / 20)` | A full load is 15% louder. |
| Stealth skill `s`, 0 to 1 | `1 − 0.4 × s` | Full skill still makes some noise. |

Unknown shoes count as ordinary, unknown load as 0 kg and unknown skill as 0.

Worked values:

- Running on gravel: 12 × 1.5 = 18 m.
- Walking on asphalt: 6 m.
- Crouch-walking on asphalt: 6 × 0.4 = 2.4 m.
- Crouch-walking on carpet: 6 × 0.4 × 0.4 = 0.96 m. A standing resident's ear is 1.48 m above the sound, so they never hear it.
- Loudest step: 14 × 1.5 × 1.2 × 1.15 = 28.98 m, which is inside the limit.
- Quietest step, with bare feet, full skill and prone on carpet: 6 × 0.4 × 0.3 × 0.75 × 0.6 = 0.324 m.

**Steps.** Noise belongs to a foot contact. A step is a change of `floor(phase / π)` while grounded and moving at 0.30 m/s or more. Fix `R` on the contact frame. The audible step in `src/sound.ts` keeps its own 0.275 m/s threshold, and muting the game does not silence the step to residents.

**Landings.** Read the `landing` event from the player controller's `onMotion`. Its `origin − floor` is measured from the launch height, so it is 0 for a jump on the flat. Use the speed of the fall instead: `h = landing.speed² / (2 × 15.8)` metres, where 15.8 m/s² is the game's gravity. A landing has a gait reach of `max(gait, 6 + 4 × min(h, 6))`, with the same factors. The maximum is 30 m before factors and 40 m after them. A standing jump leaves the ground at 5.55 m/s, so on the flat `h` is 5.55² / 31.6 = 0.975 m and the reach is 9.90 m on asphalt. A landing replaces the step on that frame.

**Other states.** Standing still makes no noise. When `sprint-and-stamina` exists and reports the player winded, breathing has `R` = 4 m at the face once every 1.5 s (chosen, so a person who has just sprinted cannot hide silently beside someone). While swimming, foot steps stop. Above 0.30 m/s a stroke has `R` = 8 m once every 1.2 s, and treading water has 2 m once every 2 s (all chosen, with the reaches either side of a walk). In a vehicle the player makes no step noise, because the vehicle owns its own sound. Speech, doors, glass and tools keep the ranges perception already gives them.

### Visibility

Perception multiplies light `L`, weather `W` and cover by a source visibility `V`. This item supplies only `V`, so it never reads darkness into `V`.

`V = clothing × posture × movement`, limited to 0 to 1.

**Clothing.** Let `Y` be the linear relative luminance of the visible clothes, averaged by visible area. Let `S` be the largest linear colour channel minus the smallest, averaged in the same way. Let `B` be the background reflectance. Then:

- `k = √Y − √B`. When `k` is negative, replace it with `−k / 2`. Dark clothes on a mid-grey ground read as shadow, so they count half.
- `clothing = min(1, 0.35 + 1.1 × k + 0.4 × S)`.

The constants are chosen. They give about a factor of two between black and white by day, inside the rough factor of three in reference 7. The lowest possible value is 0.35, where the clothes match the background.

`B` is 0.10 on asphalt, 0.08 on grass, turf, dirt, mud and litter, 0.30 on concrete, pavers, gravel, stone dust, wood, steel and ice, 0.35 on sand, bed and any indoor floor, and 0.80 on snow. With the `floorType` fallback, `paving` uses 0.30. Blend from the ground's value towards 0.80 by snow cover, `clamp(snowDepthM / 0.03, 0, 1)`, which is the ground spec's own ramp. `environment-state` reports `snowDepthM` and not a cover, so work it out here until the ground service supplies `cover`. Unknown ground uses 0.10. These are chosen, rounded values for ordinary dry materials.

| Clothes | `Y` | `S` | On asphalt | Indoors | On snow |
|---|---:|---:|---:|---:|---:|
| White `#e2dddb` | 0.7300 | 0.0521 | 0.9628 | 0.6599 | 0.3929 |
| Starting orange `#d96e34` | 0.2615 | 0.6595 | 0.8285 | 0.6579 | 0.8245 |
| Black `#1e2021` | 0.0142 | 0.0022 | 0.4593 | 0.6107 | 0.7773 |

Until `clothing-layer-system` is built, use the top's colour alone. The starting model's top is the first entry of `original` in `src/people.ts`, `#d96e34`. When that system exists, use `outfitFor`, and weight each visible family by its area. Include a hat, a bag and an open umbrella. Recompute only when the outfit revision, ground kind or snow cover changes.

**Posture.** Standing 1.0, seated 0.8, crouched 0.6 and prone 0.35. These are chosen in the order that reference 5 gives. Blend over the posture change, using the player controller's own progress.

**Movement.** `0.7 + 0.3 × min(1, speed / 3.0)`. A still person has 0.7, a 1.4 m/s walk has 0.84 and anything from a jog upwards has 1.0. The floor of 0.7 is chosen so that standing still in the open never hides anyone.

**Body points.** Send perception two points. The torso uses detail `motion` and `V`. The face uses detail `face` and the posture factor alone, because skin and features do not depend on the jacket or on speed. Standing heights stay at 1.38 and 1.58 m. When the posture owner gives no heights, use 0.65 and 0.90 m for crouched, 0.95 and 1.15 m for seated, and 0.20 and 0.25 m for prone (chosen to fit under a 1 m hedge).

**Sight reach.** Perception's rule then gives `4 + 36 × L × V × W` metres. The 4 m floor belongs to perception and still applies, so only cover, facing or distance hides the player at arm's length. Perception's face rule is separate and shorter: `10 × L × faceV × W` metres, and the face must be turned to within 60° of the observer.

**Light indoors.** `environment.at(point).light` is the larger of daylight and lamplight. Indoors daylight counts as 0. The light comes from the room's baked light map, or from live lamps in rooms whose bulbs `night-light-rendering` has converted to light sources. It reads 0 where neither exists, for example before the map image has loaded. There the sight reach is 4 m and a face is never recognised, however bright the room looks. That is today's behaviour for every witness. It belongs to `night-light-rendering`, and this item must not hide it by raising `V`.

| Case | `V` | Reach, m |
|---|---:|---:|
| White, walking 1.4 m/s on asphalt under a lamp, `L` 0.8 | 0.8088 | 27.29 |
| Black, the same | 0.3858 | 15.11 |
| Black, crouched and still on grass, `L` 0.05 | 0.1852 | 4.33 |
| Starting orange, standing still on asphalt, `L` 1 | 0.5799 | 24.88 |
| White, running on asphalt, `L` 1 | 0.9628 | 38.66 |

**A carried light.** A torch or phone light adds its own point with detail `motion`, `V` 1, `L` 1 and the lamp's position. The point is its own light source, so it does not read the light around it, and it is seen from up to 40 m on an unlit trail. It does not raise the body's `V`.

**Limits set by other items.** An item may cap `V` or multiply `R` through `modify`. Multipliers are limited to 0.25 to 2.0. A hiding spot may cap `V` at 0. The lowest cap wins, and multipliers are combined and then limited again to the same range.

### Starting to notice

Each observer has a notice level `n` from 0 to 1. Observers are the conscious residents that perception returns within 40 m of the player, up to the 16 nearest. Perception never sees beyond 40 m, and no player sound reaches further, so nobody outside that range could notice anything. Sleeping residents take part through hearing only, using perception's own rule.

Refresh the list of observers and their poses in one call, ten times per second of game time. Then probe each observer ten times per second. Spread the probes evenly, with at most 6 in one frame. When a frame owes more, carry the debt forward and drop anything older than 0.3 s. Each probe passes both body points and the loudest step since that observer's last probe.

Perception's answer, `Facts`, says what was seen and heard but not how far away or at what cost. `Perception.probe(observer, sample, time, debug)` fills the optional `debug` array with one row for each point, `{role, d, limit, seen, …}`, and one for the sound, `{d, cost, R, heard, …}`. Read `d`, `limit`, `cost` and `R` from those rows, so the level uses perception's own numbers. A debug probe also skips the early rejection by range and angle, so it costs more than a plain one. Make a plain probe first and repeat it with `debug` only when something was seen or heard.

**Seen.** Let `u = d / limit` for the nearest visible point, limited to 0 to 1. The time from nothing to fully noticed is `T = 0.4 + 1.6 × u` seconds. It is 0.4 s at touching distance and 2.0 s at the edge of sight. The level rises by `dt / T`. The upper end comes from reference 3. The lower end is chosen, because it is long enough to see the mark appear.

**Heard.** Each heard step adds `0.15 + 0.35 × (1 − cost / R)`, where `cost` is perception's distance plus losses from the sound row. The result lies between 0.15 and 0.50. Sound alone stops at 0.90, because hearing footsteps does not tell anyone who made them.

**Neither.** After 0.5 s with no cue, the level falls by 0.25 per second. A fully noticed observer keeps the player at 1 for 3 s after the last cue, then falls by 0.10 per second. These are chosen so that hiding takes effort but does not take minutes.

**Alertness.** `gaze-and-attention` or `police-response` may supply an attention factor from 0.5 to 2.0. It divides `T` and multiplies the heard amount. A searching officer uses 2.0, a person absorbed in a phone uses 0.5, and everyone else uses 1.0.

| Stage | Enters | Leaves |
|---|---|---|
| `unaware` | below 0.10 | at 0.15 |
| `noticing` | 0.15 | below 0.10, or at 0.60 |
| `curious` | 0.60 | below 0.50, or at 1.00 |
| `noticed` | 1.00, by sight only | below 0.50 |

At `curious`, publish the direction of the cue so the resident can look that way. At `noticed`, the resident knows the player is there. It does not mean they know who the player is or that they saw a crime. Recognition and crime reports remain perception's separate facts.

### The indicator

Marks appear only when there is a reason to care:

- The player is crouched, prone or in a hiding spot.
- Another item holds a `watch`, for example during a theft, a trespass or a police search.
- A followed resident's existing timer is running, which means that `Connections.tracking` in `src/connections.ts` holds an entry. Only that resident's mark is allowed for this reason. The map is keyed by city number, so turn each key into a resident ID with `residents.resolve('city', number)`.

Otherwise the levels still update, but nothing is drawn. A setting called "Awareness marks" offers `Off`, `When sneaking` and `Always`. The default is `When sneaking`. Crouching, crawling and hiding spots do not exist yet, so until they do, play reaches the marks only through the follow timer, a `watch` or `Always`.

**Direction mark.** Place each mark on an ellipse around the screen centre. Its radii are 30% of the safe area's width and 34% of its height. The angle is the bearing from the player to the observer, relative to the camera, with straight ahead at the top. First merge marks closer than 12° into one that shows the highest level. Then show at most three, highest level first, with ties broken by observer ID. The safe area is `safe` from the UI framework's `read()`. If a mark would come within 16 px of the aim rectangle (`read().aim` from `hud-core-readouts`) or of any rectangle in the framework's `occupied`, move it outwards along its own angle in 4 px steps until the gap is 16 px. If it reaches the edge of the safe area first, move it inwards from its starting place instead. If neither direction has room, do not draw that mark.

| Stage | Mark, inside a 28 × 28 px box |
|---|---|
| `noticing` by sight | White outlined eye. The gap opens from 2 to 9 px as the level goes from 0.15 to 0.60. |
| `noticing` by sound alone | White ear outline with one arc. |
| `curious` | The same shape with a solid pupil, or with a second arc for sound. |
| `noticed` | Solid amber `#ffcf36` eye, 12 px open. It grows to 1.15 times over 160 ms, holds for 600 ms and fades over 300 ms. |

Every mark has a 1.5 px `#172222` outline. Marks fade in over 120 ms and out over 300 ms. All these values are chosen. Shape carries the meaning as well as colour. With reduced motion, `noticed` does not grow.

A mark never appears for someone who has not sensed the player. It shows a direction but no name, distance or outline through walls.

**Own readout.** While marks are allowed, show an ear and an eye 56 px above the bottom of the safe area, centred, each with five ticks 4 px wide and 8 px high. The group is 104 × 20 px. Reserve its rectangle with the framework's `reserve` while it is shown. If the place is already occupied, raise the group in 4 px steps until it has a gap of 8 px.

- Ear ticks light when the last step's `R` is at least 1, 2, 4, 8 and 16 m. They hold for 0.6 s after the step and then fade over 0.2 s.
- Eye ticks light when the clear-air sight reach `4 + 36 × L × V × W` is at least 6, 10, 16, 24 and 32 m.

Crouch-walking on carpet (0.96 m) lights no ear ticks, on asphalt (2.4 m) it lights two, and running on gravel (18 m) lights five. The readout uses the same numbers as residents do. It does not know about cover, so it reads as "how visible I am to someone with a clear view".

This item adds no sound. `interface-sound-set` may attach one to the stage event.

## States and edge cases

- **Order in a frame.** `src/main.ts` first handles input, then calls `city.before(dt)`, which runs the follow rule, and only later calls `host.update`. In `host.update` the controller moves the body, then the profile updates, owed probes run, stage events are sent and the marks are drawn. The follow rule and any crime started by input therefore read the profile from the previous frame, at most one frame old. A step reaches the notice levels up to 0.1 s after it lands.
- **Snap updates.** `walk.update(0, true)` does not call `host.update`, so nothing in this item changes during one.
- **Teleport, reload and travel.** Clear every notice level, the last step and all marks. `Walker.teleport` sets the speed to 0 and marks the body as grounded. Do not treat the jump as movement or landing. Nothing in this item is saved except the marks setting, which `settings-menu` saves. Residents' memories remain perception's.
- **Pause.** Levels, fades and probes stop with game time.
- **Observer leaves the population or the 40 m range.** Remove their level and send `lost`. An observer who returns starts at 0. A police search keeps its own last-seen position.
- **Observer goes unconscious or dies.** Remove them at once. Waking starts at 0.
- **Doors, walls and glass.** Perception decides these. An opaque layer blocks sight, a pane passes 80% and costs 4 m of hearing, and a wall costs 16 m. The level begins to fall 0.5 s after the player goes behind cover.
- **Hedges.** The mapped hedges are outdoor barriers that perception reads as walls longer than 1 m. They block sight below their 1 m top, so on level ground a crouched player close behind one is hidden and a standing one is not. The top follows the ground under the hedge, so a slope changes the height that hides the player. They also cost 16 m of hearing, which is more than real leaves would. That value belongs to perception, and this item does not change it.
- **Mixed cover.** If the torso is hidden and the face is visible, the observer sees the face only within the face range. If only the torso is visible, use the torso.
- **Weather.** Rain, snow and fog already reduce sight, and rain and snow cost 2 m and 1 m of hearing. Do not repeat these losses in `V` or `R`.
- **Night and power cuts.** `L` changes through `environment-state`. A lamp that goes out lowers the player's reach on the next probe.
- **Vehicles.** In a vehicle, `V` returns 1 for the body points so existing cabin behaviour is unchanged. The own readout is hidden. On foot again, the profile resumes with no step.
- **Ragdoll, carried or cutscene.** Use posture `prone` for a ragdoll. During a cutscene, hold levels and hide the marks.
- **A dependency that is not built yet.** Use the fallback named for it and say so once in `walk.presence.read().fallbacks`.
- **A required feature that fails.** There is no fallback. The feature host in `src/things/feature-modules/index.ts` rejects the whole startup if a required feature is missing or any `setup` throws. It then stops every feature, and the map does not start. This item's `setup` must therefore not throw for anything optional, such as a missing colour or an absent provider. If a feature throws later, during `update`, the host releases it and every feature that requires it. If that is perception, this item is released too, its marks are removed and `Connections` falls back to its own rules.
- **A provider that throws.** Attention, beacon and factor readers belong to other items. If one throws or returns an invalid value, use its neutral value for that frame, drop that reader and report it once. Never let the error escape from `update`.
- **Bad input.** A value that is not finite becomes that factor's fallback. `R` and `V` are never sent as non-finite, because perception's `validate` rejects the whole sample and nobody would sense anything.
- **Stop and restart.** The host stops and restarts all features together. It has no way to stop one. This item's teardown removes listeners, marks, modifiers and watches, and releases its hook in perception, whose callers then use their old defaults: `V` 1 and the kinds `walk` and `run`. Handles and late results from an older start carry an old generation number and do nothing.

## Interfaces

Put the code in `src/things/noise-and-visibility-profile/`. The feature requires `perception`, `player-controller`, `environment-state` and `resident-model`, and from milestone 5 also `hud-core-readouts` and `ui-framework`. Requiring `player-controller` makes this item update after the controller has moved the body.

The host has no optional requirement: `ctx.get(id)` throws unless the ID is in `requires`. An unbuilt item therefore cannot be listed or looked up. When it is built, it requires this feature and registers itself through `provide`, `modify`, `beacon` or `attention` below.

### Provides

- `current()` returns a frozen profile: `{revision, time, posture, noise: {R, kind, at, serial}, visibility: {V, faceV, clothing, posture, movement, light, reach}}`.
- `points()` returns the torso and face points with `V` for perception.
- `sound()` returns the last step or landing as a perception sound with its `R`. While the player keeps moving at 0.30 m/s or more, it stays available until the next step replaces it. After the player stops, it stays for 0.6 s and then returns nothing. A fixed 0.6 s limit alone would leave gaps, because at 0.65 m/s steps are 1.25 s apart and one probe without a cue clears the tail timer.
- `notice(id)` returns `{level, stage, cue, since}`. `cue` is `sight`, `sound` or `both`. IDs are resident-model IDs, so a caller that holds a city number converts it with `residents.resolve('city', number)`. An ID with no current level returns level 0 and `unaware`. A number or an empty string throws.
- `provide(owner, field, read)` registers a reader for one of `posture`, `ground`, `clothing`, `shoes`, `load`, `skill` or `winded`, and returns a release function. An unknown field throws, and so does a second provider for the same field.
- `watch(owner, {reason, ids?})` allows marks for everyone, or only for the given IDs, and returns a release function.
- `modify(owner, {noise?, cap?})` applies a noise multiplier or a visibility cap and returns a handle with `set` and `remove`.
- `beacon(owner, read)` adds a carried-light point and returns a release function.
- `attention(owner, read)` registers an attention factor for a resident ID. Only `police-response` and `gaze-and-attention` may use it. The larger factor wins.
- `subscribe(owner, fn)` sends `{id, from, to, level, cue, direction, time, serial}` once per stage change, in observer ID order. `lost` is sent as `to: 'lost'`. Events are queued and sent after the probes of that update. A listener that throws is dropped and reported once. Listeners must only record the event and do their work in their own update.

Every registration call throws at once for an empty owner, an unknown option or a number that is not finite, so a misspelt field cannot be ignored silently.

### Uses

- **`perception`**: `probe` and the population. The provider passed to `setPopulation` is private today, so add one read-only method, `poses(sample, time)`. It wraps the private `capture`, which calls the provider, merges the tracked station residents and gathers everyone within 40 m of the sample's points or within its sound's range. It returns their `Pose` rows. When no provider is set, build poses from `crowd.selected`, as `Actions.audience` does. Pass the returned `Pose` objects to `probe`, never string IDs, because a string ID scans the whole population again for each probe. Use `probe` and never `emit` or `begin` for the constant profile, because those write to residents' memories. Also add an optional `L` from 0 to 1 to its `Point`. When present, `light()` in `senses.ts` is skipped for that point, and `validate` rejects a value outside 0 to 1. Only `beacon` and the test control's forced light send it, and existing callers are unaffected.
- **`resident-model`**: `resolve('city', number)` for IDs.
- **`environment-state`**: `at(point).light`, which already includes street lamps through `night-light-rendering`, and `snowDepthM`.
- **`player-activity-state`**: the body states that exist today, which are seated, driving, riding, swimming and down.
- **`ground-material-behaviour`**, which has a spec but is not built: `onStep` and `at(contact)` for `loudness`, `kind` and `cover`. Until then use `floorType` and the phase rule.
- **`crouch-and-sneak`**, which has no spec yet: posture (`standing` or `crouched`), blend progress, body heights, and whether the crouch is quickened. Until it exists, only the test control can make the player crouch.
- **`locomotion-gaits`**, which has a spec but is not built: actual ground speed and its step events, which replace the phase rule. Until then use `Walker.speed`, `phase` and `grounded`.
- **`hud-core-readouts` and `ui-framework`**: suppression, the aim rectangle and occupied rectangles. The marks are their own layer inside `#hud` with `pointer-events: none`, because readout rows accept only text.
- **`settings-menu`**, which has a spec but is not built: `settings(ui).register` for the marks setting, in its Gameplay section. Until then the default applies, nothing is saved and only the test control can change it.

### Who decides

- This item alone decides the `R` of a player's step. The ground spec plans to scale the sound inside `following()` itself. That line must read `sound()` from here instead, so the loudness is applied once.
- Perception alone decides whether a probe sees or hears. This item turns those answers into a level.
- `following()` in `src/things/perception/actions.ts` takes its two points and its sound from here. When `sound()` returns nothing, it sends no sound. The tail rule in `src/connections.ts` keeps its 4 m, 0.65 m/s and 8 s limits, its flight and its message. It continues to use one probe and does not read the notice level.
- `prepare()` in the same file takes the torso and face `V` from here. Hands, objects, contacts and doors keep `V` 1. A crime at night in dark clothes is therefore witnessed from a shorter distance, as intended. The callers in `src/cabins.ts`, `src/connections.ts` and `src/recovery.ts` need no edits, because they go through these two functions.
- `stationActions()` in the same file is a separate path that also senses the player. Its `shove` and `sees` are called by `src/response.ts` for a push at the police station and for an officer's pursuit within 10 m. Its torso and face points also take their `V` from here, while the `contact` and `other` points keep `V` 1. A player in dark clothes at night can therefore lose a pursuing officer sooner. `src/response.ts` needs no edit.
- Perception is created before this feature, because this feature requires it. Add `setProfile(reader?)` to the `Perception` class, beside `setPopulation`. This item's `setup` installs the reader and its teardown removes it. `Actions` and `stationActions` read it from the service they are given. While no reader is installed, they use `V` 1 and the old walk and run sounds, so a test that makes its own `Perception` sees no change.
- `Actions.sees()`, which reports an injured resident, is not about the player and does not change.

### Hooks for other items

None of these items is built today. Each row is what this item offers, and the other item makes the connection.

| Item | What it uses |
|---|---|
| `pickpocket-and-snatch` | `notice(id)`. The attempt starts clean while the stage is `unaware` or `noticing`. |
| `sneak-takedown` | "Has not noticed the player" means a stage below `curious`. |
| `hiding-spots` | `modify` with a `cap` of 0, and `subscribe` to know whether anyone was `noticed` on entry. |
| `prone-crawl` | Supplies posture `prone` and its heights. |
| `fitness-skills` | Supplies skill `s`. It earns practice from time spent crouched with an observer in range and nobody `curious`. |
| `wanted-level`, `police-response` | `subscribe` for `noticed` and `lost`, `attention`, and `watch` during a search. |
| `wanted-display-and-search-radar`, `minimap-radar` | `current().noise.R` for a noise ring in metres. |
| `handheld-light` | `beacon`. |
| `resident-recognition-and-disguise` | `faceV`. It owns masks and recognition. |
| `gaze-and-attention`, `reactions-to-player` | The direction in the `curious` event, and `attention`. |
| `sprint-and-stamina` | Supplies the winded state. |
| `crime-burglary`, `lock-picking` | `watch` while the act is in progress. |
| `animal-behaviour-framework` | `points()` and `sound()` for its own probes. |

### Existing tests

`tools/things/perception/check.mjs` probes with its own points, so its expected values stand. Its live cases that go through `following()`, `prepare()` or `stationActions` must call `walk.presence.neutral(true)`, which returns `V` 1 and the default sounds. Run that script before and after milestone 3 and require the same results.

`tools/things/perception/accounts.test.mjs` calls `stationActions` directly with no profile, so it must pass unedited. Also run `tools/things/perception/perception.test.mjs`, `tests/response.test.mjs`, `tests/sound.test.mjs` and `tests/hud-core-readouts.test.mjs` after every milestone.

## Coverage

The profile applies to the player everywhere on the map, indoors and out, on foot and swimming. There is one profile, at most 16 observers, at most three direction marks and one readout. It places nothing in the world and needs no map data of its own.

The ground kinds come from the ground service once it is built, and this spec has a noise value for all 18 that it names. Until then the map has only the five kinds that `floorType` returns. The current map has five mapped hedge lines in `public/assets/campus.json`, all 1 m high: two between Tatham Centre and South Campus Hall, two near 1,340 to 1,380 m west, and one near 1,033 to 1,070 m west. The Arts Quad hedge is built separately in `src/arts-quad.ts`.

Residents who are not the player do not get a profile. Animals and cameras may read the player's.

## Art direction

The only visible parts are the direction marks and the readout. They are flat interface shapes in the same style as the existing body strip: white, `#ffcf36` amber and a `#172222` outline, with rounded 1.5 px strokes. Use no glow, gradient, text or red.

Draw them as inline SVG with at most 40 path points per shape. The whole layer holds at most 3 marks and 1 readout, uses no textures and adds no WebGL draw calls. In forced-colours mode use `CanvasText` for shapes and `Highlight` for `noticed`. Compare them beside the body strip from `src/things/hud-core-readouts/`. They must look like the same family and weigh less on the screen.

## Milestones

```json
[
  {"title": "Measure the player's noise", "goal": "Compute one step and landing reach in metres from gait, ground, posture, shoes, load and skill, with fallbacks and the walk.presence test control."},
  {"title": "Measure the player's visibility", "goal": "Compute body visibility from clothing contrast, posture and movement without counting light twice, and show the resulting sight reach in the test control."},
  {"title": "Residents sense the real profile", "goal": "Feed the body points and step sound to the existing following, witness and police station checks, and add the optional point light, keeping their thresholds and messages unchanged."},
  {"title": "Residents start to notice", "goal": "Give each nearby resident a notice level that rises with sight and sound, falls after cover, and sends one event per stage change."},
  {"title": "Marks and readout on screen", "goal": "Draw the direction marks and the ear and eye readout only when the player has a reason to care, clear of aiming and other readouts."},
  {"title": "Hooks, whole map and budget", "goal": "Finish modifiers, watches, beacons, attention and cleanup, check every ground kind and real places, and meet the frame budget."}
]
```

## Acceptance checks

**Test control.** None of this exists today. Milestone 1 adds `walk.presence`, available only on a loopback address with `?qa`, through a getter in `src/main.ts` beside `walk.perception`. It delivers `force`, `step`, `land`, `advance` and `read`. Milestone 3 adds `neutral`, `tail` and `probe`, with `observer`, `population` and `clear`. Milestone 4 adds `level`, and milestone 5 adds `marks`.

- `force({speed, posture, quickened, ground, top, light, sky, snow, shoes, kg, skill, winded})` fixes any inputs. `top` is a hex colour, `light` is sent to perception as the body points' `L`, and `sky` calls `walk.waterloo.set({sky})`. Unset inputs stay live. `force(null)` clears all. An unknown field throws. A forced speed changes only the profile. It does not move the player, change `Walker.speed` or make steps.
- `step()` makes one contact now, and `land(h)` makes a landing with a fall height of `h` metres.
- `observer(id, {x, z, yaw, stance})` pins a test observer on the ground. It lives only in this item's observer list, not in the city's population. `clear()` removes them and all levels. `population(false)` leaves only the pinned observers.
- `probe(id)` probes a pinned observer once and returns perception's debug rows.
- `level(id, n)` sets a test observer's notice level as if by sight, and enters the stage that belongs to it.
- `tail(id, metres)` keeps the real player that distance behind a routed resident each frame, facing them. Before `city.before(dt)` runs, it sets `Walker.speed` to 1.4 m/s and advances the step phase at the normal stride. `tail(null)` ends it.
- `marks(value)` sets the marks option.
- `advance(seconds)` freezes the live loop and calls `walk.update(1/60)` for the given game time, with no movement keys held.
- `read()` returns the profile, the fallbacks in use, all notice levels, the follow timers, events, marks with their screen rectangles, and CPU samples.
- `neutral(on)` returns perception's old defaults.

**Common setup.** Use desktop Chrome on Ralph at 1152 × 720 CSS pixels, scale 1, with empty storage and `?qa`. Start through the capture harness, whose `prime` and `settle` steps in `src/things/capture-harness/browser.mjs` read these case fields: `when: '2026-10-13T13:00:00-04:00'`, `sky: 'Clear'`, `seed: 73`, `pose` and `wait`. For a check at 21:00 use `when: '2026-10-13T21:00:00-04:00'`. Do not replace `Date.now` or `Math.random` by hand, because that alone does not set the game's date or clock. Block the live weather route `**/conditions`, as `tools/things/perception/check.mjs` does. Positions are metres east and south, and yaw and pitch are radians. Travel between places with `walk.go(x, z, yaw, pitch)` and wait until `walk.things.ready`, which is a boolean, is true. From milestone 3, call `population(false)` except where a check needs the normal population.

PLAYER means the normal following camera. WIDE means an entry in the harness's `cameras` list, fixed at the stated position, with its height above local ground, aimed at the stated point. Those captures contain only the 3D view, so read marks and the readout from `read()` or from a page screenshot.

Places used. These places were checked against the map and collision data, not seen in a running game.

- LOT: `(−20, −952, −1.5708, 0.18)`, asphalt.
- GRAVEL: `(244, −482, 0, 0.18)`, in the East Campus Gravel Lot, a car park. Heading yaw 0 stays inside it for 21.75 m. `floorType` does not know gravel and reports `asphalt` for about the first 9 m and then `grass`.
- LAMP: player at `(96.0, 110.5, 0.62, 0.18)`, about 2.0 m from the surveyed lamp at `(94.29, 111.49)`.
- HEDGE: player at `(102.52, 89.80, 2.035, 0.18)`, 0.65 m east of the hedge that runs from `(99.43, 85.08)` to `(104.45, 95.10)`.

1. **Milestone 1, player view, steps.** At LOT, force ground `asphalt`, standing. Call `step()` at speeds 1.4, 3.0, 5.8 and 7.0. `R` is 6, 8, 12 and 14 m, within 0.01. Force speed 5.8 and ground `gravel`: 12 × 1.5 = 18 m. Force speed 1.0, crouched, ground `carpet`: 6 × 0.4 × 0.4 = 0.96 m.
2. **Milestone 1, wide view, live running.** At GRAVEL, WIDE at `(256, 5, −482)` looking at the player. Clear all forced inputs. Hold forward and run for 3 s. Each foot contact adds exactly one noise serial. Three seconds of running covers at most 5.8 × 3 = 17.4 m, so the player stays in the lot. At full running speed with today's `floorType` fallback, `R` is 12 m on steps where it reports `asphalt` and 12 × 0.7 = 8.4 m where it reports `grass`, within 0.5 m, and `read().fallbacks` names the ground service. If `ground-material-behaviour` is built by then, every full-speed step is 12 × 1.5 = 18 m instead.
3. **Milestone 1, edge case, limits.** Force speed 7.0, gravel, hard shoes and 20 kg. `R` is 14 × 1.5 × 1.2 × 1.15 = 28.98 m. Call `land(6)` with the same inputs: 30 × 1.5 × 1.2 × 1.15 = 62.1, limited to 40 m. Force speed 0.29: `step()` adds nothing. Force speed to `NaN`: the live speed is used and one report is logged.
4. **Milestone 2, player view, jackets.** At LOT, force asphalt, light 0.8, speed 1.4. With top `#e2dddb`, `V` is 0.9628 × 0.84 = 0.8088 and the reach is 27.29 m. With `#1e2021`, `V` is 0.4593 × 0.84 = 0.3858 and the reach is 15.11 m. Allow 0.001 on `V` and 0.05 m on reach.
5. **Milestone 2, wide view, a real lamp.** At LAMP at 21:00, WIDE at `(84.4, 3, 94.2)` looking at the player. The lamp is visibly lit and the player stands in its pool. With the light not forced, `current().visibility.light` equals `environment.at` at the torso within 0.001. It is higher there than at HEDGE at the same time. `V` is the same at both places when the ground, top and speed are forced to the same values, which proves that light is not counted twice.
6. **Milestone 2, edge case, snow and posture.** Force speed 1.4, standing, snow 1. White clothing is 0.3929 and black is 0.7773, so black is now easier to see. Remove the snow, then force asphalt, light 1, black, prone and speed 0. `V` is 0.4593 × 0.35 × 0.7 = 0.1125 and the reach is 8.05 m.
7. **Milestone 3, player view, bright and dark at 20 m.** At LAMP, pin an observer at `(84.4, 94.2)` with yaw −2.523. The distance is 20.0 m. Force light 0.8, asphalt and speed 1.4, and make no step. A probe sees the white top, because 20.0 is less than 27.29. It does not see the black top, because 20.0 is more than 15.11.
8. **Milestone 3, wide view, the hedge.** At HEDGE, WIDE at `(96, 6, 100)` looking at `(102, 1, 90)`. Pin an observer at `(93.0, 94.57)` with yaw −1.106. The observer is 10.65 m away and the hedge is between them. Force asphalt, light 1, speed 0 and the black top. The ground falls 2.41 m from the player (8.106 m) to the observer (5.692 m), so the observer looks up over the hedge, whose tops are at 8.97 and 9.03 m. Traced through the mapped barriers, every point up to 1.08 m above the player's feet is hidden. Crouched, the torso at 0.65 m and the face at 0.90 m are both hidden, so the observer does not see the player. Standing, the torso at 1.38 m is clear. `V` is 0.4593 × 0.7 = 0.3215 and the reach is 15.57 m, so the player is seen. First confirm both ground heights within 0.05 m.
9. **Milestone 3, edge case, old behaviour.** Run `node tools/things/perception/check.mjs 3 ../proof` before and after the change, with `neutral(true)` for live cases. The results are identical. Then, with `neutral(false)`, `population(true)` and asphalt forced, choose a resident in `crowd.selected` who is walking a route at more than 0.5 m/s, and call `tail(id, 3)`. The player cannot hold 1.4 m/s with the keys, because walking settles at 1.93 m/s. Each step has `R` 6 m, so it is heard at 3 m in the open, and the follow timer in `read()` rises without returning to 0. After 8 s they still flee for 14 s, and their trust and the message change only if they recognised the player. If the route stops or goes behind a wall before 8 s, choose another resident and start again.
10. **Milestone 4, player view, time to notice.** At LAMP with the observer, light and speed of check 7 and the white top, call `advance`. The level reaches 1 at 0.4 + 1.6 × 20.0 / 27.29 = 1.57 s, within 0.12 s. The events are `noticing`, `curious` and `noticed`, once each and in that order.
11. **Milestone 4, wide view, sound behind someone.** At LOT, WIDE at `(−8, 4, −952)` looking at the player. Pin an observer 15 m ahead of the player at `(−5, −952)` with yaw −1.5708, facing away. Force speed 5.8, gravel. Call `step()` and `advance(0.2)`, five times. The observer's ground is 0.265 m lower, so the ear is 1.58 − 0.10 − 0.265 = 1.215 m above the sound. The cost is √(15² + 1.215²) = 15.05 m and `R` is 18 m, so each step adds 0.15 + 0.35 × (1 − 15.05 / 18) = 0.207. The stage is `curious` after the third step (0.62) and the level stops at 0.90 after the fifth.
12. **Milestone 4, edge case, carpet, cover and forgetting.** At LOT, pin the observer 1 m ahead at `(−19, −952)` with yaw −1.5708, facing away. Force crouched, speed 1.0 and carpet, and make ten steps. The ground there is 0.02 m lower, so the cost is √(1² + 1.46²) = 1.77 m, more than 0.96 m, and the level stays 0. Next, call `level(id, 0.60)` with no cue. It holds for 0.5 s and reaches 0 after a further 0.60 / 0.25 = 2.4 s, within 0.12 s. Then call `level(id, 1)`, which enters `noticed`. It holds for 3 s and drops below 0.50 after a further 5 s.
13. **Milestone 5, player view, marks while sneaking.** Repeat check 10 crouched, with light 1, white top, speed 0 and asphalt. `V` is 0.9628 × 0.6 × 0.7 = 0.4044 and the reach is 18.56 m, so move the observer to 10 m along the same line. A half-open eye appears within 0.5 s in the observer's direction, within 3°. It becomes a solid amber eye at 0.4 + 1.6 × 10.0 / 18.56 = 1.26 s, within 0.15 s, then fades. The step readout lights no ear ticks. The eye lights three ticks, because 18.56 m is at least 16 and less than 24.
14. **Milestone 5, wide view, ordinary life.** At LOT with the normal population shown, WIDE at `(−20, 8, −935)` looking at the player. Call `population(true)` and pin one observer 10 m ahead at `(−10, −952)` with yaw 1.5708, facing the player, so that somebody always senses them. Force standing, asphalt, light 1, speed 1.4 and top `#e2dddb`, then call `advance(60)`. The player stays in place and `Walker.speed` stays 0, so no follow timer starts. The pinned observer reaches `noticed`, but no mark or readout is ever drawn with the default setting. Call `clear()`, pin the observer again, call `marks('Always')` and repeat: that observer's mark appears unless three others rank above it, every mark belongs to someone who has sensed the player, and there are never more than three.
15. **Milestone 5, edge case, crowded screen.** At LOT, facing east, pin five observers 10 m from the player at bearings 0, 8, 90, 180 and 270° clockwise from straight ahead: `(−10, −952)`, `(−10.10, −950.61)`, `(−20, −942)`, `(−30, −952)` and `(−20, −962)`. Hold a `watch`. Use `level` to set them to 1.0, 0.9, 0.7, 0.3 and 0.2 in that order, and render one frame without advancing. The two at 0 and 8° merge into one mark at 1.0. Three marks are then drawn, at 0, 90 and 180°, in the stages `noticed`, `curious` and `noticing`. The fourth, at 270°, is left out because its level is lowest. No mark is within 16 px of the aim rectangle or another occupied rectangle. Suppress the HUD: all marks disappear on the next frame. Capture once in greyscale: the three stages are still different by shape.
16. **Milestone 6, player view, ticks on every ground.** At LOT, force standing and speed 1.4, and hold a `watch` so the readout shows. Step on each of the 18 ground kinds that the ground spec names, through `force({ground})`. Every kind returns a finite `R` equal to 6 × its loudness, from 2.4 m on carpet to 9 m on gravel. This uses the table in this spec, so it does not need the ground service. Then clear the forced ground: the live kind is named, from the ground service if it is built and otherwise from the five that `floorType` returns. The ear ticks match the thresholds 1, 2, 4, 8 and 16 m. Report the table.
17. **Milestone 6, wide view, a carried light.** At HEDGE at 21:00, WIDE as in check 8. Stand the player up with the black top and light forced to 0. The observer at 10.65 m does not see them, because the reach is 4 m. Register a beacon at chest height, 1.2 m: the observer sees it, because its reach is 40 m and every point above 1.08 m clears this hedge from there. Release it: the player is unseen again on the next probe.
18. **Milestone 6, edge case, stop and restart.** Hold a `watch`, two modifiers and a beacon with an observer at `curious`. Call `walk.things.stop()`, which stops every feature, because the host cannot stop one alone. The marks layer is gone from the page. Await `walk.things.restart()`: all levels are 0, no profile reader is installed twice, and the old handles do nothing. Call `neutral(true)`: the `following()` sample has `V` 1 on both points. Call `neutral(false)` and pin the observer again. Teleport during `noticing`: the level clears and no landing is recorded.
19. **Milestone 6, performance.** At LOT, PLAYER, call `population(true)`, pin 16 observers on a 10 m circle around the player, all facing them, and hold a `watch`. Force speed 5.8 and call `step()` every 0.33 s for 60 s after a 10 s warm-up. The player stays in place, because running for 60 s would leave the car park. Time the `poses` call, the profile update, probes and marks inside the feature with `Performance.prototype.now.bind(performance)`, because the harness replaces `performance.now()` with a virtual clock. At most 6 observers are probed in a frame. The median is at most 0.80 ms and the 95th percentile at most 1.60 ms.

    Both limits are chosen, and nothing here has been timed. Perception's live check allows a median of 0.2 ms for a pair of probes, so about 0.10 ms each. Sixteen observers at ten probes per second make 160 per second, or 2.7 per frame at 60 frames per second. Each one that senses the player is probed again for its debug rows, which gives 5.3 probes and 0.53 ms. The rest is for `poses`, the profile and the marks. The cost of `poses` with the normal population and of a debug probe is unknown, so the builder must measure both at LOT before milestone 4 is built and report them with this result. If the limits then fail, reduce the refresh of the list to five times per second first. There are no added WebGL draw calls.

## Out of scope

- Crouching, crawling and hiding places: `crouch-and-sneak`, `prone-crawl` and `hiding-spots`.
- View cones, hearing losses, weather and light in sensing, and what witnesses remember: `perception`.
- Lamps, darkness and the torch beam: `night-light-rendering`, `environment-state` and `handheld-light`.
- Ground loudness and footstep audio: `ground-material-behaviour` and `surface-footstep-foley`.
- Clothing itself, masks and being recognised: `clothing-layer-system` and `resident-recognition-and-disguise`.
- What a resident does after noticing: `gaze-and-attention`, `reactions-to-player` and `police-response`.
- Earning and saving stealth skill: `fitness-skills`.
- Reflective vests lit by headlights, which would need a reflectance that the clothing spec does not provide.
- Noise and visibility of vehicles, residents and animals.
