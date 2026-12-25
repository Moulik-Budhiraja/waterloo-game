# Security cameras and what they record

## Summary

Real pole and wall cameras stand where Waterloo and Kitchener have them: on ION platforms, at bus terminals, parkades, campus doors, gas stations, plazas and transit hubs. Fixed plate readers stand on some roads and at the gates of some lots. Each camera sees only what its lens can see from its own mount, in the light that is there. It keeps a record of crimes, and plate readers keep a record of passing vehicles.

A crime with no witness nearby used to vanish. Now, if a working camera saw both the act and the player's face, the police find it later and the player is reported. If the camera saw only a back, it proves the crime and names nobody.

## References

All pages were read on 24 December 2026. A date below is the date of the source itself. No footage was watched, so this spec takes no timing from any video or game.

- OpenStreetMap cameras in [Waterloo](https://www.openstreetmap.org/relation/2062154) and [Kitchener](https://www.openstreetmap.org/relation/2062153), queried through Overpass on 24 December 2026 at 07:21 UTC and [licensed under ODbL](https://www.openstreetmap.org/copyright). The query returned 78 nodes, 21 in Waterloo and 57 in Kitchener. That is the same total as the locked survey copy. Take position, mount, direction and height where tagged.
- [WRPS cameras with plate recognition](https://wrps.ca/cctv) (undated page) and the [launch notice](https://wrps.ca/node/44559) (23 June 2026). The police list 15 sites, five in Waterloo and three in Kitchener. Cameras are overt and marked with signs. Officers look at past footage after an incident, and unused footage is deleted after about 30 days. Take the sites, the signs, the after-the-fact use and the 30 days.
- [CTV on highway plate readers](https://www.ctvnews.ca/kitchener/article/licence-plate-reading-cameras-coming-to-highways-in-waterloo-region/) (23 September 2026). It says highway cameras are coming. Place none until a site is published.
- [The Cord on the police camera plan](https://thecord.ca/?p=119626) (11 November 2025). It describes plate readers at entries, exits and intersections beside wider cameras. Take the pairing of a reader with a wide camera.
- [University of Waterloo camera policy](https://uwaterloo.ca/special-constable-service/closed-circuit-television-surveillance-cameras) (effective 1 January 2019). Footage is erased after about 14 to 30 days, evidence is kept 30 months and one day, notices are required in all camera areas, nobody watches continuously, and a camera left broken for 14 days is removed. Take all five rules.
- [Region of Waterloo video notice](https://www.regionofwaterloo.ca/government-and-council/transparency-and-accountability/privacy-statement/notice-of-collection-for-video-and-calls/) (undated). It gives 21 days and signs at entrances. Take both for ION platforms and terminals.
- [GRT camera policy](https://www.grt.ca/about-grt/policies/surveillance-cameras/) (undated). Vehicle recordings last 72 hours. It does not mention platforms, so it is used only as a handoff to the bus items.
- [Kitchener parking plate recognition](https://www.kitchener.ca/news/posts/new-technology-supports-smart-connected-parking-across-kitchener/) (5 December 2025) and [monthly parking](https://www.kitchener.ca/parking/pay-for-monthly-parking/) (undated). Gate cameras read plates at 15 named garages and lots. Take the facilities and the pause at the gate.
- [University of Waterloo parking rules](https://uwaterloo.ca/sustainable-transportation/about/regulations) (undated). The university uses plate recognition. The page does not say whether readers are fixed or on vehicles, so place none on its lots.
- [Region red light cameras](https://www.regionofwaterloo.ca/programs-and-services/roads-and-transportation/road-safety/red-light-cameras/) (2026). Use it to hand those nodes to `traffic-enforcement-cameras`.
- [Axis P3265-LVE data sheet](https://www.axis.com/dam/public/a6/e6/1b/datasheet-axis-p3265-lve-dome-camera-en-US-506683.pdf) (November 2025). A real outdoor dome: 149 mm wide, 104 mm tall, white, 100° to 36° wide view, 53° to 20° high, 850 nm infrared to 40 m, impact rating IK10. Take the size, the widest view, the colour and the IK10 limit of 20 joules.
- [Verkada CB52-TE data sheet](https://docs.verkada.com/docs/video-security-cb52-te-datasheet.pdf) (August 2026) and [CB52-E data sheet](https://docs.verkada.com/docs/video-security-cb52-e-datasheet.pdf). The telephoto body is 254 mm long and 85 mm wide. It sees 38° to 16° wide and 28° to 12° high and reads up to three lanes at up to 128 km/h. The wide version sees 99° by 74°. Neither records sound.
- [Verkada plate reader guide](https://docs.verkada.com/docs/license-plate-recognition-guide.pdf) (September 2026). It recommends a telephoto camera within 35 m, an angle under 30°, rear plates, and a second camera for context. It works in infrared.
- Game references for rules only: a [guide to cameras in Grand Theft Auto 6](https://www.noobfeed.com/articles/gta-6-disable-store-alarms-security-cameras) (23 November 2026). It says cameras give police evidence and that destroying one does not erase footage already uploaded. Take that rule. The guide is an outside report, not a measurement.
- In the repository: `src/stations.ts` already draws seven small dome cameras on each of the two ION platforms, taken from street walks listed in `REFERENCES.md`. [Perception](perception.md), [street furniture survey](street-furniture-survey.md), [damage model](damage-model.md) and [night light rendering](night-light-rendering.md) set the shared contracts.

No source found says how many cameras an ION platform, a parkade or a gas station has. Coverage marks every such camera as inferred.

## Player experience

The player steps onto the University of Waterloo platform. Small white domes hang from the light posts and under the canopy. A plain notice by the entrance says the area is recorded. Nothing beeps and no cone, icon or meter appears.

At noon the player punches somebody once with nobody else around. The punch lands, and the wallet history says there was no witness, as it does today. Ten minutes of game time later a new line says the player was identified on a camera, and the fine is owed. The player looks up and finds the dome three metres above the spot.

Next time the player plans. They turn their back on the only camera that covers a doorway. They choose the unlit end of the platform at night, where the camera sees two shapes but no face. They stand straight under a wall dome that points outward. Once later items add heavy throws and firearms, they can smash a camera first. That works for later, but the camera has already filmed them. On a road with a plate reader, a stolen car leaves a record of where it went and when.

Cameras never swing to follow the player and never spot a crime by themselves. The danger is quiet and arrives later, which is how local police say they use them. A player reads the risk from the world: the camera, its bullet or dome shape, the notice, the light, and a faint red glow on wall cameras at night.

## Behaviour and numbers

### Camera types

Metres and degrees below are half angles from the lens axis unless a row says full. A camera never moves by itself.

| Type | Look | View | Use |
|---|---|---|---|
| `dome` | White dome 0.149 m wide and 0.104 m tall on a 0.35 m wall arm or under a ceiling (Axis size, arm length chosen to clear a window frame) | 50° each side, 26.5° up and down (Axis full 100° by 53°) | Doors, walls, parkades, canopies |
| `post-pod` | The present ivory pod 0.126 m wide with a black lens, 0.387 m from an ION light post | 180° each side, from level to straight down | ION platforms |
| `canopy-pod` | The present ivory housing 0.242 m wide with a dark dome below | Same as `post-pod` | ION canopies |
| `bullet` | White tube 0.254 m long and 0.085 m wide with a small hood (CB52-TE size, used for both tubes) | 49.5° each side, 37° up and down (CB52-E full 99° by 74°) | Lots, plazas and road context |
| `reader` | The same tube with a darker front window, in a pair with a `bullet` | 12° each side, 9° up and down, chosen inside the CB52-TE range | Plates |

The two pod views are chosen, because a smoked dome with no visible aim can cover a full circle. The reader's 24° full width covers 2 × 20 × tan 12° = 8.50 m at 20 m, which is two 3.5 m lanes and a shoulder.

Mount heights are chosen where no source gives one: a wall dome lens at 3.40 m above the floor, a pole bullet at 3.00 m (the two tagged Hemlock Street cameras are 3 m), a reader at 5.00 m and a canopy pod at 2.50 m above the platform. A post pod lens is at 3.05 m, just under the drawn pod. A pole bullet's lens is 0.2 m in front of its pole's centre. All are out of reach of a punch. A wall dome is pitched 24.06° down (0.42 radians) and a bullet 17.19° down (0.30 radians), so a person 3 to 12 m away is in view. A reader is pitched 12° down.

**Pitch signs.** In a perception pose a positive pitch looks up. Give it −0.42 for a wall dome, −0.30 for a bullet and −0.209 for a reader. A pod uses pitch −45° with half angles of 180° and 45°. A hanging camera uses −90° with 180° and 26.5°. The capture views below use the player camera's opposite sign, where positive looks down.

### What a camera sees

A camera uses the shared `resolve` in perception, with the same rays, walls, glass, light and weather as a person's eyes. `Q` is the seen light, from 0 to 1, after weather and glass.

- It sees movement within 4 + 36Q metres and a completed action within the limits for that action's points.
- It recognizes a face within 10Q metres, when the face points within 60° of the camera.
- It never sees past 40 m, except where a rule below says so.
- Rain and snow multiply `Q` by 0.75 and fog by 0.5, as for people.
- Daylight in shade or under a roof counts as 0.5, so a shaded face is known within 5 m by day.
- It hears nothing. Both maker sheets and the local notices support silent video.

These are the limits a resident has. A camera is not a better judge than a witness. It is a witness that never leaves.

**At night.** A `dome`, `bullet`, `post-pod` or `canopy-pod` treats movement points as if their light were at least 0.5, so it sees movement to 4 + 36 × 0.5 = 22 m in the dark, and to 13 m in fog. This stands for infrared light. The Axis lamp reaches 40 m, and 22 m is chosen so a dark lot still has gaps. Faces, clothes and hand actions get no such help. A face at night needs real light: a lamp giving 20 lux or more at the face makes `Q` 1 in clear air, and 10 lux makes it about 0.5. So a lit platform names people and a dark corner does not. In the game, lamp light reaches perception only through the scene that `night-light-rendering` registers.

**Plate reader.** A reader multiplies the plate range by 7. Perception allows 5Q metres for a whole plate, so the reader gets 35Q, the maker's recommended 35 m. It treats plate light as 1, because plates reflect infrared. In rain the range is 26.25 m and in fog 17.5 m. The last two characters have a 10Q limit, so they reach the 40 m cap and can be read before the rest. From 5 m up, a plate at 0.75 m is 4.25 m below the lens. The nearest readable plate is 4.25 ÷ tan 21° = 11.07 m ahead and the farthest √(35² − 4.25²) = 34.74 m.

### What gets recorded

**Clips.** Every committed action that perception already tests is offered to the cameras within 40 m, at the same instant and with the same frozen positions. The action names are `strike`, `shove`, `projectile`, `driver` (pulled out of a car), `entry`, `crash` and `transfer` (theft). Every punch press first commits an action called `swing`, even when the punch then lands. Always drop `swing`. An unknown action name is dropped with one warning. A camera that sees any point of a kept action writes one clip:

- camera, game instant, action, place and event number;
- what was seen: the completed action or nothing, whether the face was recognized, and the clothing details seen (always an empty list today, because no action in the code carries an `appearance` point);
- the actor, only when the face was recognized;
- the victim, only when the victim is in the event record.

The station `shove` carries no face point, so a clip of it never names the player.

At most 24 cameras are tested for one event, nearest first, then by ID. Two facing platforms with 12 cameras each set that number. At most four clips are kept per event. Clips with action and face come first, then action, then nearest.

**Plate reads.** Each reader within 300 m of the player checks passing vehicles four times a second. One pass gives one read: reader, instant, vehicle, body, colour, heading and the characters seen. The same vehicle can be read again after 10 s outside the view (chosen, so a car at a red light is one read). At 60 km/h, or 16.667 m/s, a car crosses the 23.67 m reading zone in 1.42 s and gives at least 5 checks. At the maker's limit of 128 km/h, or 35.556 m/s, it takes 0.666 s and gives at least 2. Vehicles have no plate characters today. Until `ontario-licence-plates` ships, the character field is empty and the read holds the vehicle's own key. A read shows a car, never its driver.

Readers farther than 300 m record nothing, because no real vehicle is simulated there. `offscreen-city-simulation` has code but knows nothing of readers. It may later call `submitRead` for a named vehicle whose route passes one.

**How long it lasts.** Footage is stored away from the camera. Smashing a camera stops later clips and erases none.

| Operator | Kept |
|---|---|
| University of Waterloo and the other campuses | 30 days (policy upper limit) |
| ION platforms and transit terminals | 21 days (Region notice) |
| Police readers and context cameras | 30 days (WRPS) |
| City garages and lots, fuel stations, malls and shops | 14 days, chosen as the lower campus figure |
| Any clip in a review | 30 months and one day (campus evidence rule) |

The store holds at most 256 clips and 512 reads, chosen to cap the save. One clip takes at most 320 bytes and one read 96 bytes, so 256 × 320 + 512 × 96 = 131,072 bytes. Save each as a plain list without field names: a sample read took 86 bytes that way and 114 with names. Refuse and report a row over its limit. When full, the oldest one not under review goes first. If all 256 clips belong to reviews, the oldest closed review goes. If none is closed, the new clip is not kept and the event follows the witness rule alone.

### From footage to a report

Today `CityState.incident` reports a crime at once when a resident saw the action and the face, and writes "no witnesses" otherwise. Keep that. Add one case.

1. A crime commits. Residents and cameras are tested together.
2. If a resident witness exists, the report happens at once as today. The clips are linked to it as support and change no fine.
3. If no resident counts as a witness and one clip has both the completed action and the player's face, a review opens and is saved at once. The wallet history still says "no witnesses", because the player cannot know.
4. The review finishes once, in the first feature update at least 600 s of game time later. The incident gets its normal fine, the report count rises by 1, and the history gains a line such as "Assault · identified on security camera". No resident's trust changes. As today, an open report stops new delivery jobs and car shares until the fine is paid.
5. If the best clip has the action without a face, the review closes as unidentified. There is no fine. The clip stays for its normal days for later items to use.

The 600 s are chosen: long enough that the player has left and short enough to be linked to the act. The game clock runs one second for each second of play, so this is ten real minutes, or less when the player waits or sleeps. Pausing does not count. Breaking the camera, leaving the area or repairing it does not change an open review.

Every landed punch is its own incident with its own $25 today, and a fist takes three to five hits to put a healthy person down. A filmed beating therefore opens one review for each hit. Keep that, so a camera costs the player exactly what a witness would.

This is the whole effect until `cctv-and-recorded-evidence` ships. That item then owns who asks for footage, when, and recorders in shops. It turns off the 600 s rule with one call, and open reviews pass to it.

### Damage, power and repair

A camera housing takes nothing from a hit under 20 joules (IK10). From 20 to 60 joules its bracket fails and it hangs by its cable, pointing straight down. It then sees only points within 26.5° of straight down, in every direction. From the Davis Centre height that is a circle about 1 m in radius at head height. Above 60 joules, or on a second hit of 20 joules or more, the lens breaks and it records nothing. The 60 is chosen as three times the rated limit. Energy is half the mass times speed squared. A 0.6 kg object gives 19.2 J at 8 m/s, 43.2 J at 12 m/s and 97.2 J at 18 m/s. A gunshot always breaks it, once `firearms` exists.

Nothing in today's game can do this in play. The player can throw only food and drink of 0.65 kg or less. A standing throw of a 0.35 kg drink leaves at no more than 9.91 m/s, which is 17.2 J, and rises only 0.87 m above the hand. Cars knock down no posts yet. Milestone 4 therefore proves the rules with a test object. `throw-objects`, `firearms` and `breakable-street-props` make them reachable.

Before the state changes, the camera tests the person who caused it with its own lens. If they were in view it writes a clip with the action `damage`. No damage crime or fine exists yet, so this clip is only evidence. `crime-catalogue` owns the offence.

A camera on a post goes dark when the post falls and hangs from the wreck. No post can fall until `breakable-street-props` has code. A camera also goes dark when its power area is off. A power area is a name in the camera's row, such as one building. No power service exists, so only the check calls it until `power-outages` ships. Both causes must clear before it records again. Clips already stored stay.

A broken or hanging camera is replaced after 3 game days, chosen well within the campus 14-day rule. The swap waits until the player is more than 60 m away and no drawn view contains the camera. A repair job may do it earlier.

## States and edge cases

A camera is loading, working, hanging, broken, without power or removed. Only `working` and `hanging` record.

- **Loading.** A camera records from the moment its placement row is ready, even while its model loads. The old platform pods stay visible until the new model, its mount and its first drawn frame are ready together. A failed model load is caught here and retried once per visit. An error thrown from `setup` stops every feature and the map, so catch all data and model errors inside it and keep the old pods. An error thrown from this feature's `update` shuts it down with every feature that requires it, so catch those too. A result that arrives after its area was left is thrown away.
- **Crime refused.** Perception tests the scene before the action is confirmed. If the action is then refused, no clip is written.
- **Crime without an incident.** Clips are tied to an incident only within the same call. If car access is refused after the test is committed, the clips stay without an incident and no review opens. A crash the player did not cause is never committed, so it leaves no clip. The link is cleared at the next update.
- **Several cameras.** Any one clip needs both the action and the face. A face in one clip and the action in another do not add up, because perception gives no match between them. `suspect-identification` may join them later.
- **Witness and camera together.** One incident gives one fine. A second attempt to finish the same review does nothing.
- **Same instant.** `save` never finishes a review. When the page closes, the city may already be saved and later checkpoints are ignored, so a fine issued then would be lost. A review that is due during a save is stored open and finishes in the first update after the load.
- **Order of a report.** Call `identified` first, which saves the city, then close the review and call `ctx.checkpoint()`. If the page dies between the two, the review comes back open. `identified` finds the fine already set and returns false, and the review closes without a second fine.
- **Clock stopped.** While the player has set a fixed time of day, the game clock stands still. Reviews, expiry and repairs wait with it.
- **Player settles first.** Paying owed fines while a review is open does not cancel it. The later fine becomes a new amount owed.
- **Save and load.** Clips, reads, open reviews with their due instant, damage, power causes and repair instants are saved in this feature's own version 1 data. A review that came due while the game was closed runs once after the load if the clock moved past it. Data that fails its check is not used. The save store marks it as corrupt and refuses to overwrite it. All cameras then start working and keep clips in memory for that session only, a warning says so, and the city save is untouched. No old save has this data, so there is no migration.
- **New life or new game.** Death and recovery keep footage. A new game clears it.
- **Clock set back.** A due instant or clip later than the present is kept and waits. Expiry never runs backward.
- **Walls, glass and doors.** Perception stops sight at walls, roofs and closed doors, and reduces it by 0.8 through clear glass and 0.5 through tinted glass. A camera inside a building never sees the street through a wall.
- **Own mount.** The ray starts at the lens, outside the wall or post that holds it.
- **People in the way.** A crowd does not block a camera today, because the scene perception uses has no bodies in it. Keep the same rule for cameras and residents.
- **Below the camera.** An outward wall dome has a blind area at its foot. At Davis Centre a person at (18.5, −335.5), 1 m from the lens on the map, is out of view.
- **Weather and season.** Snow of 0.02 m or more may lie on a dome's arm and a bullet's hood through the surface weather layer. It never covers the lens. Leaves reduce sight only through perception's leaf layer.
- **Outside playable ground.** The row is data only. It has no mesh, records nothing and is listed by the coverage command.
- **Evidence conflict.** A newer source that shows a removed camera retires it. Two rows within 0.5 m with the same bearing are one camera. Cameras on opposite sides of one pole stay two.

## Interfaces

Put code in `src/things/security-cameras/`, Blender sources and checks in `tools/things/security-cameras/` and exports in `public/assets/things/security-cameras/`. Register through `setup(ctx)` with cleanup, `version: 1`, `accepts` and `save`. Require only features with a code folder: `perception`, `placement-data`, `street-furniture-survey`, `game-clock`, `level-of-detail`, `damage-model`, `physics-and-ragdoll`, `sign-face-generator`, `localized-text-system`, `save-state` and `night-light-rendering`. A missing entry stops every feature at startup.

### What this item provides

`SecurityCameras` has these calls. None exists today. Every returned value is a copy. A row, action, operator, cause or receipt of an unknown kind is refused with a reason and changes nothing.

- `query(bounds)` and `read(id)` give type, place, operator, lens position, bearing, state, evidence and confidence. An unknown ID gives null.
- `lens(id)` gives the pose and the full view angles, so a monitor can draw the live picture. It gives null when the camera is dark.
- `seenBy(point)` lists the working cameras that could see a standing person there now, with the best detail each could get.
- `clips(filter)` and `reads(filter)` search by place, time, vehicle, event or incident.
- `submitRead(read)` adds a plate read from another simulation. A repeat of the same reader, vehicle and instant does nothing.
- `hold(clipId, owner)` keeps a clip under the evidence rule and `release(receipt)` ends that. Both are safe to repeat.
- `setPower(area, cause, on)`, `damage(id, receipt)` and `repair(id, receipt)` change state once per receipt.
- `disable(id, owner, until)` darkens a camera for a planned job and `restore(receipt)` undoes it.
- `takeOver(owner)` stops the 600 s rule and hands over the open reviews.
- `mount(row)` adds one checked camera and returns an undo.
- `observe(fn)` reports state changes, new clips, new reads and finished reviews. Changes wait in a queue and go out in the next update, never inside a crime or a clock message, so a slow listener cannot delay a punch. A listener that throws is removed with a warning.

Hooks for the items that depend on this one:

- `cctv-and-recorded-evidence` uses `clips`, `hold` and `takeOver`. It owns recorders, shop interiors, buses, doorbells and phones.
- `heist-planning` and the jewellery, bank, tech and electronics heists use `query`, `seenBy` and `disable`. They add interior cameras as their own rows with the same types.
- `crime-store-robbery` uses `clips` for the kiosk and door cameras.
- `job-security-guard` and `job-courthouse-staff` use `lens` for screens and `observe` for faults. A guard who watches a screen is a person who perceives, so that job decides whether they notice.
- `tow-and-impound-yards` adds bullets at its gate with `mount(row)`.
- Later neighbours: `witness-reporting`, `suspect-identification` and `criminal-investigations` read clips. `ontario-licence-plates` supplies plate characters. `parking-gates-and-barrier-arms` reads the reader at its gate. `parking-structures`, `gas-stations` and `back-of-house-rooms` own their buildings and offer mount points.

### Changes to perception

Do not add cameras with `track()`. Its results go to `Accounts.record`, which looks up a resident for each ID and fails for a camera. Make two small additions that change nothing for people.

1. In `src/things/perception/senses.ts` give `Pose` an optional `lens` with `light` and `range` by detail. `light` is the least light for that detail before weather. `range` multiplies the limit before the 40 m cap. Leave both undefined for residents. Domes, pods and bullets use `light.motion` 0.5. Readers use `light.plate` 1 and `range.plate` 7. Weather and glass still multiply the result.
2. In `src/things/perception/index.ts` add `registerSensors(read, sink)`, which returns an undo. `prepare` and `emit` test these poses with the same sample and scene as residents. `prepare` keeps the results to itself and `sink` runs only when its `commit` succeeds. `sink` only stores the rows, because the incident follows in the same call. Its rows never enter `pending.facts`, `Accounts` or the witness numbers. A failing `sink` is removed with a diagnostic, and the crime goes on. Streams from `begin` are not offered, because no crime uses them today.

Set each pose's `eye` to the lens point, `camera` to true and `mic` to false. Without `eye`, `head()` adds a standing person's 1.58 m and the camera sees from too high. Compass bearing β is yaw −β.

Ask for the scene once and read the light at each event point once, then share both between cameras, because the scene is frozen. In Node on this Mac, 24 camera tests at P took a median of 1.8 to 2.6 ms without sharing the light and 1.3 ms with it, and a 95th percentile of 2.5 ms with it. The cost in the running game is not timed.

### Other changes

- `src/city-state.ts`: at the end of `incident`, call an optional `recorded(receipt, fine)` hook. Add `identified(id, fine)`, which works once for an incident with no witnesses. It returns false when the receipt is missing, has a witness or already has a fine. It sets the receipt's fine, adds 1 to `reports`, calls `money.issue(id, cents)` or adds to `owed`, and records the new line. Add no field to the receipt, so its readers in `resident-model`, `moods-and-emotions` and `damage-model` stay as they are. `reputation-and-gossip` does not read these receipts, only the Response station cases, so an identified crime starts no gossip.
- `src/things/localized-text-system/messages.ts`: add "{description} · identified on security camera" beside the two existing incident lines, with French "{description} · personne identifiée par caméra".
- `src/stations.ts` and `src/site.ts`: move the seven pod drawings per platform into their own function and draw it with `addOwned`, which returns an undo. Export the 14 lens points and mounts. This feature undoes the old drawing when its models are ready and draws it again on shutdown. Everything else on the platform stays, including the two dark boxes above each "Keep off tracks" plate, whose purpose is not known.
- `src/things/night-light-rendering/thing.ts` and `field.ts`: each lamp on an ION light post sits 3.407 m above the platform, inside its own barrier, which ends at 3.570 m. The barrier is a box of four thin sides that share one `partition` object, so the present test for a source inside a barrier never matches. `trace` then stops the light at the post and gives 0 lux on the platform below, and `link` in the shader's list has the same gap. Skip an outdoor barrier that contains the source. For a box, that means all sides with the same `partition` when the source is inside their outline and between base and top. [Pedestrian-scale lights](pedestrian-scale-lights.md) needs the same change for round posts in its milestone 1. Whoever builds first writes one shared test for both shapes, and the second reuses it.

The callers of `incident` are `src/connections.ts` (theft, bag, collision, assault), `src/cabins.ts` (driver pulled out) and `access` in `src/city-state.ts` (car theft). None needs a change. The Response station cases keep their own two witnesses. A camera there writes a clip and never touches a case.

Use `layersFor('security-cameras')`, `query` and `supportY` for placement, and submit reviewed rows only through the survey's offline tools. `street-prop-instancing` and `breakable-street-props` have specs but no code. If they exist when this is built, register the models and breakage there under the same IDs. If not, draw the instances here and keep damage in this feature's save. Register housings with `damage-model` through `registerPart` as kind `fixture` and profile `metal`, so other items can read their condition. Metal loses half of a dose. Send a dose of 100 for hanging, which leaves 50 of 100 (`damaged`), and 200 for broken, which leaves 0. The three-day swap uses that model's repair steps `booked`, `working` and `finished` with `replacement` and `clear` true. The joule rule decides, so give the part no physics binding, or the model would add its own dose for the same hit.

Keep `tests/stations.test.mjs`, `tests/damage-model.test.mjs`, `tests/night-light-rendering.test.mjs`, `tests/resident-model.test.mjs` and the tests in the perception, damage model and economy folders passing. Delete no file.

## Coverage

### Mapped cameras

Five of the 78 OSM nodes are red light cameras and belong to `traffic-enforcement-cameras`: 2206799201, 2206799202, 2206817318, 11287509620 and 12770459007. That leaves 78 − 5 = 73 here: 64 cameras and 9 plate readers. The survey holds all 78 as unresolved and publishes no active camera row, so `query` returns nothing today. Milestone 1 reviews the two Davis Centre rows and later milestones the rest. The full list with coordinates is in the survey's locked rows.

- **Plate readers.** Waterloo has King and Conestogo (13990562940), University and King (13990562941), Bridgeport and Regina (13990562942), Bridgeport and King (14141102501) and Erb and Peppler (13990562943). Kitchener has Fairway and Wilson (14078866442), Fairway and Highway 8 (14078866443) and King and Ontario (14141091303). These match the 5 + 3 police sites. Node 14365188055 near Fairway has no operator, so place it and mark the operator unknown. No reader lies on today's playable ground.
- **Central Station, Kitchener.** Each of the two platforms has three pole cameras and three ceiling cameras, 12 in all.
- **Kitchener GO station.** Four wall cameras, five on poles and two in shelters.
- **Other Kitchener rows.** The School of Pharmacy, One Victoria, the Google building, Fairview Park mall, Conestoga College and the offices around Victoria and Weber streets.
- **Two Mathematics 3 rows.** Nodes 14400047040 and 14400115416 fall 7.0 m and 11.0 m inside the building outline that the game uses. Leave them in review as indoor cameras and draw nothing.

Seven mapped cameras stand on today's playable ground, all outdoors:

| Node | Place and bearing | Position used |
|---|---|---|
| 542898429 | Davis Centre, 100° | East wall, 1.83 m from the corner at (18.015, −333.727). Lens at (17.511, 7.340, −335.521) |
| 9160823985 | Davis Centre, 180° | South-east wall, 0.76 m from the same corner. Lens at (17.627, 7.340, −332.986). The east wall faces 63.47°, so a camera there could not look south |
| 4278776944 | Schlegel Building | Nearest wall to (941.96, −337.41) |
| 9998025349, 9998025350 | OpenText Building 1 | Nearest walls to (−930.10, −771.59) and (−883.33, −740.29) |
| 12808889907 | 298 Hemlock Street lot, pole, 3 m, 245° | (713.56, −917.66) |
| 12808889908 | Same lot, pole, 3 m, 235° | (710.49, −924.95) |

A wall camera without a bearing looks straight out from its wall.

### Cameras the game already draws

The two platforms have 3 post pods and 4 canopy pods each, 14 in all. The street walks give their shape and place. That they are cameras is inferred from the shape and from the same post-and-canopy pattern at Central Station. At University of Waterloo the post lenses are at (70.209, 9.144, −355.442), (74.932, 9.132, −348.761) and (80.130, 9.119, −341.408).

### Inferred cameras

Every row below is labelled `inferred`, with its rule. Never add one where a mapped or drawn camera already covers the same door, platform or gate.

| Place | Rule (chosen) | Count today |
|---|---|---|
| ION platforms | Central Station's pattern of 3 post and 3 canopy pods on each platform without evidence | OSM has 22 platforms at 19 stops. 22 − 2 drawn − 2 mapped = 18, × 6 = 108 |
| Bus terminals | 4 domes on shelters and poles facing the bays | 6 × 4 = 24 |
| Multi-storey and underground parkades | A dome over the vehicle entry, the vehicle exit and two foot doors | 55 × 4 = 220 |
| Kitchener's 15 plate recognition facilities | One reader at the entry and one at the exit, 5 m past the arm and 1.2 m high | 15 × 2 = 30 |
| Police sites | One `bullet` beside each of the 8 readers | 8 |
| Fuel stations | Two domes under the canopy and one at the kiosk door | 60 × 3 = 180 |
| Civic squares | Two bullets on existing light poles at opposite corners | 5 × 2 = 10 |
| Malls | One dome at each of four public entrances | 7 × 4 = 28 |
| Campus buildings on playable ground | One dome over the widest public door | 65 with doors − 1 mapped = 64 |

The sum is 108 + 24 + 220 + 30 + 8 + 180 + 10 + 28 + 64 = 672. With 14 drawn and 73 − 2 = 71 mapped, the known total is 757. A gate reader sits 1.2 m high because a car stops in front of it. Its pitch is level and its near limit does not matter at 5 m, because a plate at 0.75 m is then only 5.1° below the lens.

On playable ground this gives 7 mapped, 14 drawn, 64 campus, 8 at two parking buildings, 6 at the Phillip Street Petro-Canada and Shell and 4 at the university bus station: 7 + 14 + 64 + 8 + 6 + 4 = 103.

These groups have rules but no count yet, and the coverage command must print it: strip plazas (one bullet for each 60 m of storefront, on an existing light pole), Laurier and Conestoga College buildings (one dome over the widest public door), and gas stations beyond the 60 found by this query. The gas-stations wishlist entry speaks of 76 + 41, so its reviewed list replaces the 60. Parkade levels get one dome for each 30 m of driving aisle when `parking-structures` builds them. Highways get none until sites are published. Do not place cameras at houses, parks or trails without evidence.

Put one notice sign at each door, gate or platform entrance that a camera covers, at most two for each site. Police sites have one on the camera pole.

## Art direction

Cameras are small, so shape and mounting carry them. Model five parts in Blender: the dome with its arm, the post pod, the canopy pod, the tube (with two front windows) and a pole with the notice sign, which share one mesh batch. Give the dome a separate base ring, a dark clear bubble with a lens ball inside, two screws and a cable into the wall. The tube has a hood, a flat front glass, a three-part arm and a conduit. Pod sizes and positions stay as drawn. Replace only their faceted look.

White plastic is NCS S 1002-B, slightly yellowed and streaked with grey under the seams on cameras older than five years. The bubble is smoked, with one clean highlight. Metal arms are painted white with small rust at the screws. Give each camera one of four wear sets, chosen by ID. Poles are plain grey galvanized steel, 0.089 m wide and 3.2 m tall (chosen to carry a 3 m lens), and are used only where no pole stands within 1.5 m.

At night, wall domes and tubes show a ring of eight dim red points while infrared is on. That is when light at the lens is below 0.1. They go off again above 0.2 after 5 s, so a passing headlight does not make them blink. The points add no light to the scene and cannot be seen past about 15 m. Pods show nothing, because their smoked covers hide the lamps. A broken camera has a cracked bubble and no red points. A hanging one swings for 2 s and rests.

The notice sign is 0.30 m wide and 0.45 m tall with its centre at 1.60 m: white, black text and a plain camera drawing made for this game. It reads "VIDEO SURVEILLANCE IN USE" and "SURVEILLANCE VIDÉO EN COURS", with the operator's name below. The wording is chosen. Make the face through `sign-face-generator`. Copy no real logo, phone number or maker's name.

Sound is limited to a hollow plastic knock, a crack and a cable creak from recorded sources. A working camera is silent.

**Detail levels.** At 1280 × 720 with a 56° view, one metre covers 677 pixels at 1 m.

| Level | Distance | Most triangles | Rim sides |
|---|---|---|---|
| Full | Under 20 m | 2,400 | 64 |
| Middle | 20 to 90 m | 640 | 32 |
| Far | Over 90 m | 80 | 12 |

A 32-sided rim misses the true circle by 0.0745 × (1 − cos(π/32)) = 0.36 mm, or 0.012 pixel at 20 m. A 12-sided one misses by 2.5 mm, or 0.019 pixel at 90 m. Stop drawing a camera only past 1,427 m. There 0.149 m is 0.071 pixel wide and covers less than 1/255 of a pixel. Never fade or pop one earlier. On the touch layout, 390 pixels tall, scale the three distances by 390/720 to 10.8 m, 48.8 m and 773 m.

All types share one 1024 × 1024 atlas with colour, normal and roughness maps in KTX2 (BC7 on desktop, ASTC 4×4 on phones) with mipmaps: 3 × 1,398,128 = 4,194,384 bytes. Sign faces belong to the sign generator's budget.

The worst view allowed is 8 full, 32 middle and 300 far cameras: 19,200 + 20,480 + 24,000 = 63,680 triangles. Five batches at three levels make 15 draw calls. In the touch layout allow 6, 12 and 300: 14,400 + 7,680 + 24,000 = 46,080.

## Milestones

```json
[
  {"title":"Let real cameras film a crime","goal":"Give the two ION platforms and Davis Centre real camera models at their present places, add the camera hook to perception, and keep a clip of each crime a camera could see."},
  {"title":"Turn footage into a later report","goal":"Open a review when no resident saw the crime but a camera saw the act and the face, report it once after 600 seconds of game time, and keep all of it through save and load."},
  {"title":"Film at night and read plates","goal":"Add infrared, platform lamp light, bullets, plate readers, notice signs and the record of passing vehicles, shown on a test stand and on the platform."},
  {"title":"Break, darken and repair cameras","goal":"Make cameras hang, break, lose power and return after three days, film their attacker first, and offer the calls that heists and guards need."},
  {"title":"Place cameras across Waterloo","goal":"Review every mapped Waterloo camera, place the inferred ones by rule with labels and signs, and hand the red light cameras to their own item."},
  {"title":"Place Kitchener and prove detail and cost","goal":"Finish Kitchener's stations, garages, gates and readers, and prove matching detail, flight views and cost across both cities."}
]
```

## Acceptance checks

### Setup for every check

No check here has been run in the game. Node scripts ran the current perception code on the current map data and gave the distances, clear lines, free standing room and daytime results at D, P, Q and H. The scripts set the sun by hand to 41.2° high and almost due south, close to its place at that time. Night values, camera pictures, tree shadows, costs and the live result of a punch still need the running game.

Milestone 1 delivers `node tools/things/security-cameras/check.mjs CASE OUTPUT`, using `registerCapture('security-cameras', adapter)` and the isolated session in `tools/things/performance-budget/session.mjs`. That session stops with an error on a reload, so check 5 needs its own page runner. Use Chrome with Metal on Ralph, 1280 × 720 at scale 1, seed 17, muted sound, language en-CA and time zone America/Toronto. Each trial starts with empty storage.

The harness case fields are `when` (day `2026-10-06T13:00:00-04:00`, night `2026-10-06T01:00:00-04:00`), `sky` (`Clear` unless stated), `seed` 17, `pose` and `cameras`. Never read the computer's own clock. Do not name `level-of-detail` under `fixtures`, because it accepts only seed 37. Before any capture wait for `body.ready`, settled travel, terrain, `environment-state/published`, `level-of-detail/settled`, `walk.materialQA.settled()`, `__take.drain()` and `security-cameras/ready`.

Positions are east and south in metres. Yaw 0 is north and, for these views only, positive pitch looks down. Fixed cameras have a 56° vertical view.

- **D**, Davis Centre: player at (23.4, −334.5), floor 3.937, yaw 1.399, pitch −0.17. The victim stands 1.2 m ahead at (22.218, −334.705). **Wide D** is at east 29, height 8, south −326, yaw 0.85, pitch 0.12.
- **P**, lit middle of the University of Waterloo platform: player at (73.859, −350.949), floor 6.086, yaw −2.6857, pitch −0.35. The victim stands at (74.387, −349.872). **Wide P** is at (88, 10, −352), yaw 1.94, pitch 0.10.
- **Q**, dark end of the same platform: player at (84.827, −335.435), floor 6.021, yaw 0.666, pitch −0.20. The victim stands at (84.085, −336.378). **Wide Q** is at (92, 10, −330), yaw 0.88, pitch 0.18.
- **H**, Hemlock Street lot: player at (706.31, −914.279), floor 12.071, yaw −1.134, pitch −0.15. The victim is 1.2 m ahead.

Milestone 1 delivers the adapter, because none of this exists today:

- **People.** Perception reads people from their planned paths, seats and jobs, not only from drawn bodies. Hiding a body therefore does not remove a witness. Wrap the function given to `setPopulation` so it returns only the named residents. Pin the victim standing and facing the player as an ordinary entry of `crowd.selected` with their numeric city ID and a drawn body, and take away every other person, animal and moving car within 60 m. Check 4 adds a second resident as a witness in the same way.
- **Light and weather.** The present `walk.perception.scene` changes only a separate test service. Register a scene with `registerScene` on the live service after `night-light-rendering` has attached, because the newest scene wins.
- **Time.** Drawn frames do not move the game clock in the harness. Advance it with `GameClock.skip({owner,id,reason,durationMs})`, with a new ID each time, and require the status `complete`. A skip rebuilds the crowd, so pin the people again. Then run one update with a time step above 0, because the review finishes in an update.
- **Faults.** It also sets power, damage receipts and refusals, and can draw the old pods in place of the new models.

A punch is one left click held for 0.1 s at 1.0 s after ready. It lands only when the fist touches the body, 0.13 to 0.32 s after the click and within 1.28 m. Wait for the new receipt in `city.state.data.incidents`, not for a fixed time. One punch hurts the victim and does not put them down. `L` is the light at a point before weather, from 0 to 1.

1. Milestone 1, normal and wide view. Capture D, Wide D, P and Wide P by day with no input, first with the old pods drawn and the Davis Centre pair hidden, and then with the new models. Expect two domes near the Davis Centre corner that touch the wall, and seven pods on the platform at their old places within 1 mm, with no old pod left behind. Everything else in the picture must match to within 1 of 255, except where a new camera or its shadow falls. The adapter must list 16 cameras: 14 + 2.

2. Milestone 1, what a camera sees. Punch at D by day. The Davis Centre 100° camera must write one clip with the action `strike` and the face. The face is 6.249 m away with a limit of 10 m, and the contact is 5.204 m away. The 180° camera must write nothing, because the player is outside its 50°. Repeat with the player and victim turned around, player yaw −1.743 and victim at (24.582, −334.295). Expect a clip with the action and no face or actor. Repeat at (27.5, −333.8), yaw 1.400. The face is 10.277 m away, over the limit, so expect the action only. Repeat D in rain and in fog. In rain the face limit is 7.5 m and the face is kept. In fog it is 5 m and only the action is kept.

3. Milestone 1, several cameras and edge cases. Punch at P by day. The middle post pod must have action and face at 2.844 m. The other two post pods and the two nearer canopy pods must have the action only, so five cameras saw the action. Of the two far canopy pods, the north one must have nothing and the south one only the victim's movement. Six cameras qualify, so expect four clips, with the middle pod first and no far pod among them. Stand at (18.5, −335.5) and probe the 100° camera. Expect nothing from its blind area. Punch the air at P with no victim and expect no clip, although the `swing` action was committed. Hold a model load, cancel it and deliver it late. Expect the old pods throughout. Throw an error in the clip `sink` and expect the punch, the victim's reaction and the incident to go on, with one warning.

4. Milestone 2, normal and wide view. Punch once at D by day with only the victim present. At once expect the "no witnesses" line, `reports` 0 and `owed` 0. Advance 599 s and expect no change. Advance 1 s and expect exactly one new "identified on security camera" line, `reports` 1 and a fine of $25, through `money.issue` with 2,500 cents when money is present. Advance another 600 s and expect no change. Repeat turned around and expect no fine after 1,200 s and a review closed as unidentified. Repeat with a second resident standing at (20.5, −337.5), yaw −2.373, as a real witness. They see the punch and the player's face from 4.173 m. Expect the report at once, $25 once and no second fine after 600 s. With a review open, fix the time of day by hand, run 120 updates and expect the review still open. Capture D and Wide D at the moment of the punch.

5. Milestone 2, edge case. Punch at D, advance 300 s, save and reload the page in the same storage. Expect the review with 300 s left. Advance 299 s, then 1 s. Expect one fine. Reload again and expect the same totals. Skip to the due instant, reload before any update and expect one fine after the load. Then stop the page between `identified` and the feature's checkpoint, and expect still one fine. Load a save with a broken clip list and expect a warning, working cameras, the broken bytes still stored and the city save unchanged. Fill the store with 256 free clips and 512 reads, then add one of each. Expect the oldest of each gone and saved data of at most 131,072 bytes. Skip to 21 days after a platform clip and expect it gone. A held clip of the same age stays. Make the adapter's `property.drive` refuse a car theft after its scene test and expect a clip, no incident and no review.

6. Milestone 3, night. At Q at night set `L` at the player and victim to 0.027. The nearest pod is the south-east post pod. The action points are within 22 m, so it must write the action. The face is 7.749 m away with a limit of 0.27 m, so it must not write the face. After 600 s expect no fine. At P set `L` to 1 and expect the face at 2.844 m and a fine after 600 s. Set `L` to 0.28 and then 0.29 at the face. The limits are 2.8 m and 2.9 m, so expect no face and then a face. Then remove the light override and print the live lux at both faces. With only the platform's own five lamps and the box rule above, the Node script gave 22.2 lux at P and 0.54 at Q. At P expect at least 20 lux. Without that rule both give 0. Capture P and expect the drawn lamp light on the platform too.

7. Milestone 3, plate reader. On a flat private test road place a reader 5 m up, facing the rear of cars that drive straight away from it. Give the car a test plate of 7 `plate` points at 0.75 m, made by the check because no car has one today. At 60 km/h expect one read with all 7 characters, from at least 5 checks. At 128 km/h expect one read from at least 2 checks. Hold a car's plate at 11.0, 11.2, 34.7 and 36.0 m ahead on the lens line. Expect nothing, all 7, all 7 and only the last 2, because the distances are 11.79, 11.98, 34.96 and 36.25 m and 11.0 m is below the 21° lower edge. In rain hold it at 25.8 and 26.0 m. The distances are 26.15 and 26.35 m against 26.25 m, so expect 7 characters and then the last 2. Without a plate item expect the vehicle key and empty characters. Stop a car in view for 30 s and expect one read.

8. Milestone 3, normal and wide view. On the test stand show all five types and the sign, one per second, by day and at night, from 2 m and from 10 m to the side. Every size must match the type table within 1 mm. A reviewer who has only the table must name each type from the 10 m picture. The red points must be on at night for the dome and tube only, and must add 0 lux to the wall behind. Read the sign from 3 m at 1280 × 720. All words must be legible.

9. Milestone 4, damage. At D by day, with the player facing the camera, the adapter sends a 0.6 kg test object into the 100° camera at 8, 12 and 18 m/s on arrival, on fresh copies. No throw in today's game reaches it. The energies are 19.2, 43.2 and 97.2 J. Expect no change, a hanging camera and a broken one, with 100, 50 and 0 left in `damage-model`. Hit the hanging one again at 12 m/s and expect it broken. All three keep earlier clips, and the last two write a `damage` clip with the player's face at 6.249 m. Punch at D afterwards. The hanging camera points straight down with a half angle of 26.5°, so from 7.34 m high it must not see the player 6 m away. The broken one must write nothing. Capture D and Wide D for each.

10. Milestone 4, power and repair. Punch at D, then break the camera and wait 600 s. Expect the fine, because the footage was already stored. Turn the Davis Centre power area off, repair the camera, and expect it still dark. Turn power on and expect it working. Break it again and advance 3 days while standing at D. Expect it still broken. Move to P, 58 m away, and expect it still broken. Move to H and expect it repaired once. Call `disable` and `restore` twice each and expect one change each.

11. Milestone 5, coverage, normal and wide view. Run the coverage command for Waterloo twice with the input rows in opposite order and expect identical output. Every one of the 21 Waterloo nodes must have one outcome. The playable ground must hold 7 + 14 + 64 + 8 + 6 + 4 = 103 cameras, or the command must name each added or missing one and its evidence. No inferred camera may lack its label. No camera may float more than 5 mm from its wall or have its lens inside a barrier. Punch at H by day. The first Hemlock camera, with its lens 0.2 m from the pole's centre, must have the action and the face at 8.018 m. The second must have the action only. Capture H, a camera 15 m to its side, and one campus door with its sign.

12. Milestone 6, coverage. Run the full command. The mapped nodes must add to 5 handed over + 2 in review + 71 placed = 78. The inferred table must add to 672, or the command must list each changed row. Print the counts of strip plazas and other campuses. Every Kitchener row outside playable terrain must be data only and record nothing. For Central Station expect 6 cameras on each platform, all mapped and none inferred. Show Kitchener's rows on a plain plan image and mark the live view as waiting for world streaming where there is no terrain.

13. Milestone 6, matching detail. Capture D, Wide D, P, Wide P, Q and Wide Q by day, at night and with 0.05 m of snow. Capture each view again with every camera at full detail. No colour channel of any pixel may differ by more than 4 of 255. Move a fixed camera from 15 m to 25 m and from 85 m to 95 m from the Davis Centre dome and back in 0.1 m steps. Outside the dome's own movement, no pixel may jump by more than 4 between the two detail levels at one position. Travel from D to H with the normal flight and compare every drawn frame the same way. Break the 100° camera first in one repeat. It must stay broken at every distance.

14. Milestone 6, performance. At P, Wide P and a stand with 8, 32 and 300 cameras at the three distances, record 120 updates in three runs. Take the 95th percentile, sample 114 of 120 after sorting. The limits here are chosen shares, not measurements, so record today's cost of the same views first. Require at most 32 draw calls, 100,000 triangles, 32 MiB and 1 ms for this item on desktop. In the 844 × 390 touch layout on the same Mac, require 16 calls, 50,000 triangles, 16 MiB and 2 ms. The stand must show at most 63,680 and 46,080 triangles and 15 calls. The atlas must take 4,194,384 bytes when compressed. Offer 100 punches to 24 cameras and require at most 2 ms added to the median event and 4 ms to the 95th percentile (chosen from the Node times above). With 9 readers and 20 cars in range, require at most 0.3 ms for each check. After ten trips between D and H expect the same number of buffers and listeners as after the first. This does not certify a real phone.

At each milestone also run the perception checks with `node tools/things/perception/check.mjs 3 OUTPUT`. Every result must be the same as before this item. Its station pose at (44, −425) is about 49 m from the nearest platform camera but only 5 m from a bus terminal roof. After milestone 5 terminal cameras stand within 40 m of it. They may be drawn there, but no witness, fact or number in its results may change. Run the stations, resident model, economy, damage, night light and survey tests too.

## Out of scope

- Red light cameras and their fines (`traffic-enforcement-cameras`), and the vehicle detection cameras on signals (`traffic-signal-cabinets-and-detectors`).
- How police ask for footage, shop and interior recorders, buses, doorbells, phones and destroying recordings (`cctv-and-recorded-evidence`).
- Naming a person from clothes, gait or several partial clips, and disguises (`suspect-identification`).
- Plate faces and registered owners (`ontario-licence-plates`, `vehicle-registry-and-plates`).
- Gate arms, tickets and parking payment (`parking-gates-and-barrier-arms`, `parking-payment-and-permits`).
- Monitor rooms, guard work and heist planning, which use the calls above.
- New crimes such as property damage, and any wanted level or police arrival.
- Cameras that turn to follow people, sound recording, face databases, drones and speed cameras.
