# Aiming and shooting

## Summary

Holding right click with a gun raises it over the shoulder, and left click fires at the crosshair. The gun is ready in about a fifth of a second, each shot pushes the view up and opens the crosshair, and a reload stops the player shooting or sprinting for one to three seconds. Bullets hit the body part, window, car or wall in the way. G puts the player's back to a wall or parked car, from which they can lean out or fire blind. Every shot is heard across blocks, frightens those who hear it, and is a crime. A gun held in the open can clear a street and bring armed police.

## References

All links were read on 24 December 2026. This computer could not play video, so no timing below was measured from footage. Every timing is chosen, and milestone 1 counts the clips named here.

- [Wanted Level in GTA V, gta.wiki](https://gta.wiki/wiki/Wanted_Level_in_GTA_V). Pointing a gun at a civilian in sight of police gives one star, firing within hearing of police two, and hurting or killing an officer three. This is the pattern for the severity table.
- [weapons.meta explained, fivem-tools.com](https://fivem-tools.com/blog/weapons-meta-explained). It gives the stock GTA V pistol as 26 damage, 12 rounds, 120 m range and 0.37 s between shots.- [weapons.meta field guide, fivem-weapons.com](https://fivem-weapons.com/guides/fivem-weapons-meta-explained). It gives 0.5 for the single-player limb multiplier, and damage falling between 47.5 m and 120 m to 0.3 of its start. We take the halved limbs and the falloff shape. Camera shake is only visual there, but here the view really climbs, because the request asks for it.
- [GTA V headshot multiplier, gtatracker.gg](https://gtatracker.gg/guides/gta-5-headshot-multiplier). Story mode uses a very large head multiplier and online uses 1.0 to 2.5. We follow story mode: one close pistol shot to the head kills.
- [Taking cover in GTA V, gameskinny.com](https://www.gameskinny.com/tips/how-to-take-cover-in-gta-5/) and [Cover System, gta.fandom.com](https://gta.fandom.com/wiki/Cover_System), read as search extracts only. Cover is one key near a wall or vehicle. Holding aim leans out, and firing without aiming is safe but very inaccurate.
- Clips for the builder to count, not watched: [all weapon reloads](https://www.youtube.com/watch?v=bbx-jcZULYA), [GTA 5 Enhanced weapons and reloads](https://www.youtube.com/watch?v=6LhMzxnVEsk) and [third and first person reloads](https://www.youtube.com/watch?v=Sun_NsaQaYU). Skip clips that show mods.
- [Gunfire locator, Wikipedia](https://en.wikipedia.org/wiki/Gunfire_locator). In a city a handgun can carry about one mile by day and two by night.
- [RCMP, maximum magazine capacity](https://rcmp.ca/en/firearms/classes-firearms/maximum-permitted-magazine-capacity), read as a search extract. Most semi-automatic centrefire rifle magazines hold at most 5 rounds and handgun magazines 10. Rimfire rifles have no limit.
- [Public Safety Canada, handgun freeze](https://www.publicsafety.gc.ca/cnt/trnsprnc/brfng-mtrls/prlmntry-bndrs/20250402/53-en.aspx), read as a search extract. Individuals cannot buy or transfer handguns since 21 October 2022, with narrow exceptions.
- [Criminal Code section 87](https://laws-lois.justice.gc.ca/eng/acts/C-46/section-87.html) and [section 244.2](https://laws-lois.justice.gc.ca/eng/acts/c-46/section-244.2.html), read as search extracts. Pointing a firearm at a person without lawful excuse, loaded or not, is an offence. So is firing it recklessly.
- [Glock 17](https://us.glock.com/en/products/law-enforcement/pistols/g17) and [Colt Canada C8](https://en.wikipedia.org/wiki/Colt_Canada_C8). Search extracts gave about 375 m/s and 17 rounds for the pistol, and 870 m/s, 2.68 kg and 30 rounds for the carbine, used for scale only.

Built systems this rests on are [damage-model](damage-model.md), [perception](perception.md) and [physics-and-ragdoll](physics-and-ragdoll.md). [third-person-camera](third-person-camera.md), [fight-or-flight-response](fight-or-flight-response.md), [touch-body-controls](touch-body-controls.md), [held-item-use](held-item-use.md) and player-hit-reactions had specs but no code on 24 December 2026. firearms, aim-mode, crouch-and-sneak, crime-catalogue, panic-and-crowd-flight and police-response had only wishlist entries. Each gets a fallback in built code.

## Player experience

The player holds a pistol low. They hold right click, the camera closes in over the shoulder, the gun comes up, and a small crosshair settles mid-screen. A left click fires at once. The gun cracks, the view jumps and a case spins away. Holding the button keeps firing, and the view climbs until the player pulls the mouse down.

An empty magazine clicks and a reload begins. For two seconds the player can walk but cannot shoot or sprint, so they look for shelter. G beside a parked car drops them against it. Right click rises to aim over the bonnet. Left click alone fires wildly over it.

A person shot in the arm flinches and runs. Four shots in the chest put them down. One close shot to the head kills. A window breaks and the bullet carries on. A brick wall stops it.

People who see the gun back away, run or beg. A shot sends everyone near it running, and people two blocks away turn their heads. Someone calls 911. Armed police come quickly, and they shoot if the player aims at them.

## Behaviour and numbers

Angles are in degrees, distances in metres, times in milliseconds of simulation time, and damage in the damage points (DP) of damage-model. "Chosen" values are the author's.

### What counts as a gun

The firearms item owns models, licences, storage and acquisition. This item needs one row per type. Until firearms supplies rows, use this table. Damage rows other than the pistol are chosen to order the types. Rates are chosen, and magazines keep to the legal limits above, except for police.

| Type | Interval | Rounds | Torso DP | Head DP | Arm or leg DP | Full to | Lowest at | Lowest factor | Longest reach |
|---|---|---|---|---|---|---|---|---|---|
| Pistol | 370 | 10, police 17 | 26 | 130 | 13 | 25 | 75 | 0.5 | 120 |
| Patrol carbine | 180 | 5, police 30 | 32 | 160 | 16 | 60 | 200 | 0.6 | 300 |
| Hunting rifle, bolt | 1,400 | 4 | 100 | 200 | 50 | 150 | 400 | 0.7 | 400 |
| Shotgun, pump | 900 | 5 | 15 a pellet | 25 a pellet | 8 a pellet | 10 | 40 | 0.25 | 60 |
| Sport rifle, .22 | 300 | 10 | 12 | 60 | 6 | 50 | 150 | 0.5 | 150 |

The pistol's 26 DP, 120 m and 370 ms come from the reference. At 26 DP a 100 HP person falls at the fourth torso hit (4 × 26 = 104). It is also below 30 DP, where damage-model knocks a person down, so pistol torso hits make people stagger, not drop. The shotgun fires 8 pellets, chosen as close to common buckshot.

Damage at distance d is `round(row × f)`, with half rounded up and a minimum of 1. `f` is 1 up to "full to" F, falls in a straight line to the lowest factor m at L, and stays there until the longest reach. `f = 1 − (1 − m) × (d − F) ÷ (L − F)`. For the pistol to the torso this gives 26 at 0 and 25 m, 20 at 50 m (19.5 rounded up), 13 at 75 m and 13 at 120 m. At 120.001 m nothing is hit. A pistol head shot gives 120 DP at 33 m (130 × 0.92 = 119.6) and 118 at 34 m (130 × 0.91 = 118.3). Damage-model treats 120 as at once fatal, so 33 m is the last whole metre for that.

### Aim, ready and fire

The desktop controls are right mouse held to aim, left mouse to fire, R to reload and G for cover. held-item-use owns choosing and putting away the gun, and its draw time applies. With none, use 400 ms, chosen so a draw is quick but visible.

Time zero is the press of right mouse with a gun held low.

| Time | What happens |
|---|---|
| 0 | `aim-start`. Movement drops to walking speed. The camera starts to close in, and the body turns to the aim point at up to 720° a second. |
| 200 | `ready` for the pistol. Carbine and sport rifle take 260, the shotgun 280 and the hunting rifle 320. |
| Left press when ready | `shot` in the same simulation step. The ray, damage and sound all belong to that step. |
| Left press before ready | One shot is stored and leaves at `ready`. Further presses before then are ignored. |
| Left held | The next shot leaves one interval after the last, for every type. |
| Left press in the last 120 ms of an interval | One shot is stored and leaves when the interval ends. Earlier presses are ignored. |
| Left release | Firing stops. A shot already stored by a press still leaves. |
| Right release | `aim-end`. The gun lowers over 200 ms and a stored shot is dropped. |

Ready times are chosen to look like a movement yet feel immediate, and the 120 ms store to forgive an early click.

A left click with the gun held low and no aim fires from the hip. The gun comes up over the ready time, fires at the centre of the ordinary view, and stays up for 1,000 ms after the last shot. That is chosen so a second click needs no new wait. The player may jog but not sprint. Shift does nothing while aiming. At the hip it lowers the gun and sprints.

Shots are timed from the simulation clock with the remainder carried over, so the rate is the same at 30 and 120 frames a second. One update may release at most 3 shots, chosen so a stall cannot empty a magazine. The rest are dropped.

Until aim-mode exists, use this temporary framing: boom 1.90 m, shoulder 0.50 m, vertical field 40°, blended over 200 ms with S(u) = u²(3 − 2u), and mouse speed × 0.6. All are chosen to show the player from the waist up.

`Chase.tick` in `src/camera.ts` recomputes the shoulder and field of view on every tick, and its `lookAt` aims near the player's head, so values set from outside are lost and the lens does not point along `yaw` and `pitch`. Milestone 1 therefore adds an optional `aim` hook inside `Chase.tick`, like its `lawn` hook. While set, it supplies the boom, shoulder and field, keeps the existing `viewCast` and ceiling limits, and turns the lens to exactly (−sin yaw × cos pitch, −sin pitch, −cos yaw × cos pitch). Positive pitch looks down, so recoil lowers `pitch`. The existing limits stay: 0.38 rad (21.8°) up and 1.22 rad down. The hook clears itself on release and in `Chase.place`.

Mouse turning today is 0.004 rad a pixel sideways and 0.0036 up and down. Aiming makes these 0.0024 and 0.00216.

### Where the bullet goes

1. Cast from the camera through the crosshair, starting at the depth of the player's chest so nothing behind the player counts. The offset for spread is applied here. The first solid within the longest reach is the aim point. With none, use the point at the longest reach.
2. Cast from the muzzle to the aim point, extended by 0.05 m. The first solid on this line is hit. The muzzle line always decides.
3. If the muzzle line is blocked more than 0.50 m before the aim point, draw a small cross at the blocked point.
4. If a solid is inside the first 0.60 m from the shoulder to the muzzle, the gun lowers, no shot leaves and no round is used.

`physics.ray(from, to, filter)` returns an array sorted by fraction, empty for a miss. It includes the shooter's own body, so filter that out and use the first entry. The solver walks every 2 m ground cell in the ray's bounding box, so cast in lengths of 20 m, chosen to keep each box small, and stop at the first hit. Measure this before relying on the time budget.

**Who can be hit today.** Rays meet the player and the people in `crowd.selected`: at most 43 bodies within 107 m on desktop, and 26 within 78 m on mobile. Beyond that a rifle meets only scenery. A ray goes through seated people, car occupants, the station's officer and residents, people in homes and yards, pets and activity bodies. Milestone 3 adds `target(provider)`, which supplies capsules with a body key and zone for people without a physics body, tested beside the ray. The built-in provider covers seated people in `crowd.selected`: a head sphere of radius 0.12 m at 1.15 m above the feet and a torso capsule of radius 0.17 m from 0.50 to 0.95 m, chosen from perception's seated eye height. The others are missed until their owner adds a provider.

The bullet arrives in the same step. This is chosen because at 375 m/s a 25 m shot takes only 67 ms.

Spread is a cone. The offset angle is `s × √u₁` and its direction is `360° × u₂`, with both numbers from a generator seeded by shooter, gun and shot number. This spreads shots evenly over the disc.

| Type | First shot s | Added per shot | Largest s | Recoil up | Recoil sideways |
|---|---|---|---|---|---|
| Pistol | 0.30 | 0.35 | 2.5 | 0.90 | ±0.25 |
| Patrol carbine | 0.20 | 0.15 | 2.0 | 0.55 | ±0.20 |
| Hunting rifle | 0.05 | 1.00 | 2.0 | 3.50 | ±0.50 |
| Shotgun | 2.20 for pellets | 0 | 2.2 | 3.00 | ±0.60 |
| Sport rifle | 0.10 | 0.10 | 1.0 | 0.30 | ±0.10 |

Spread waits 100 ms after a shot, then closes at 0.5° a second. All these values are chosen. A held pistol gains 0.35 − 0.27 × 0.5 = 0.215° a shot, so its sixth shot has 0.30 + 5 × 0.215 = 1.375°. At 25 m the first shot lands within 0.13 m.

Multiply s by 1.5 while walking, 3 from the hip and 0.7 when crouched. Blind fire uses 4 × s with a minimum of 4°. Multiply first, then apply the minimum. The largest s limits only the growth from shots.

### Recoil that climbs

Each shot turns the real view up by the table value times `min(1.6, 1 + 0.15 × (n − 1))`, where n counts shots since the last recovery. It also turns sideways by a seeded value within the range. The turn takes 60 ms. Six held pistol shots climb 0.90 × (1 + 1.15 + 1.30 + 1.45 + 1.60 + 1.60) = 7.29°.

Recovery starts 450 ms after the last shot, longer than the pistol's interval, so held fire keeps climbing. It takes 400 ms and returns 60% of the climb, less any downward turn the player has already made, and never less than zero. With no correction the six shots leave the view 2.92° high. n returns to 1 when recovery starts. The view stops at the camera's upper limit and extra climb is lost, not stored.

Turning off camera shake leaves recoil on. An extra shake of 0.15° for 80 ms obeys that setting and never moves the shot.

### Reload

| Type | Rounds left | Empty | New rounds count at |
|---|---|---|---|
| Pistol | 1,600 | 2,000 | 70% |
| Patrol carbine | 2,200 | 2,700 | 70% |
| Sport rifle | 2,000 | 2,400 | 70% |
| Shotgun and hunting rifle | 400, then 550 a round, then 300 | the same | the end of each 550 |

Times are chosen until the clips are counted. R starts a reload if the gun is not full and spare rounds exist. A left press on an empty gun gives a dry click, and starts a reload if there are spare rounds. A full five-round shotgun load takes 400 + 5 × 550 + 300 = 3,450 ms.

During a reload the player can turn the camera and walk. They cannot fire, aim or sprint. Sprinting, jumping, putting the gun away, a knockdown or entering a car cancels it. Before 70% a cancel changes no counts and the old magazine stays. From 70% the new rounds are in, and only the closing movement is cut. With a shell-by-shell gun, a left press finishes the current round, closes for 300 ms and fires. Right mouse held through a reload aims again when it ends, with the full ready time.

Part-full magazines return to the bag. Rounds are never created or lost.

### Cover

G takes cover when a suitable face is within 1.20 m of the player and within 60° of the way they are looking or moving. The face must be solid, upright within 15° and at least 0.60 m wide.

- **Low cover** has a top 0.95 to 1.30 m above the player's feet. The player crouches with the head at 0.90 m, and aims over the top or round an end. A standing muzzle is at 1.45 m.
- **Tall cover** is above 1.30 m. The player stands if it is at least 1.80 m and crouches if it is lower. They can aim only round an end.
- Anything under 0.95 m gives no cover offer, because a crouched head would show.

All limits are chosen. Entering takes 350 ms. The player slides along the face at 1.6 m/s and stops 0.35 m from an end. Holding right mouse leans or rises for 250 ms, and the gun is ready when the lean ends. Releasing returns in 250 ms. Left click without right mouse is blind fire: only the hands and gun go past the edge, in 200 ms. A reload in cover keeps the body down.

G again, jumping, sprinting, or moving straight away from the face for 250 ms leaves cover. Cover gives no hidden bonus: a bullet that reaches the body does full damage. If the face moves more than 0.05 m, breaks or drives off, cover ends in the next step and the player stays crouched.

### Bodies and materials

The part struck gives the zone. A person's hit has the owner `rig/` plus a part name. Head is the head; Spine and Hips are the torso; Arm, Fore and Hand are that side's arm; Thigh, Shin and Foot are that side's leg. Send one contact per person per shot to damage-model as an explicit dose, with cause projectile, the zone, point and normal. For a shotgun, add the pellets that struck one person, cap the sum at 200, and use the zone that took the most. On a tie use head, then torso, then legs, then arms. Eight pellets in a torso at 3 m give 120 DP, which kills. At 25 m a torso pellet is worth 9 DP (15 × 0.625 = 9.4).

Also give the struck part the bullet's push: 3.0 N s for the pistol, 3.5 for the carbine, 8.0 for the hunting rifle, 1.4 a pellet and 0.9 for the sport rifle. These are typical bullet mass times speed, such as 8 g × 375 m/s = 3.0. That moves a 75 kg person at 0.04 m/s, so bullets do not throw people. Physics `impulseAt` refuses a standing person's body, which follows the animation, so send the push only to loose objects and people who have already fallen. damage-model has no stagger, so this item gives a standing person a short flinch of the struck part, 80 ms out and 240 ms back, chosen. Falling comes from damage-model's own rule.

The physics `material` cannot decide what a bullet does, because glass, brick, drywall and doors are all `wall`. Ask `damageModel.surface(handle, part, point)` for a part key, then read `readPart(key).profile`.

| First thing hit | Bullet afterwards |
|---|---|
| Profile `glass`, `tempered` or `laminated` | Goes on with 0.9 of its damage |
| Profile `drywall`, or `wood` up to 40 mm thick | Goes on with 0.6 |
| Profile `metal` on a vehicle | Goes on with 0.5 |
| `masonry`, `steel`, `plastic`, `upholstery`, other `metal`, thicker wood, a person, an animal or the ground | Stops |
| Any solid with no damage part, which today includes doors | Stops |

These factors are chosen. No thickness is stored, so measure wood by casting back along the same line from 0.30 m past the entry and taking the gap between the two hits on that part. If the back cast does not meet the part, the bullet stops. A car is one physics body and so one layer, and its engine cannot be told apart. A bullet may pass at most two layers, then stops at the third solid. Each layer is a new cast from the hit point that ignores the body just crossed, and a separate contact, as damage-model requires.

Only glass and vehicle parts receive damage from a bullet, at the torso row for that distance. Other parts get a mark and no contact. Otherwise a pistol would remove a masonry wall part in 17 shots (26 ÷ 4, rounded down, is 6 of 100 points) and a drywall one in 2. The pistol's 26 DP breaks an ordinary pane, which fails at 20. A laminated windscreen needs 40, so one pistol shot leaves 100 − 65 = 35 points with a visible hole. A pistol shot through a car door gives a torso 13 DP.

### Noise

Each shot is one perception event with sound kind `gunshot`, which already carries 512 m. A listener always gets the kind and a direction and distance band, and gets the `subtype` only within a hearing cost of 256. So every shot must carry the subtype `pistol`, `rifle` or `shotgun`, and a heard `gunshot` without one is only a bang. Cost is distance plus 16 a wall, 8 a door, 24 a floor or hill, 32 when asleep, 2 in rain and 1 in snow. So a shot 400 m away in the open is heard as a bang, and one 500 m away behind one wall (516) is not heard. No quieter or suppressed gun exists here.

Call `prepare(sample, poses, time)`, which returns `{numbers, facts, commit}`. Read who saw and heard from `facts`, then call `commit` once. `emit` returns only a status, so it cannot name witnesses. A sample needs `world: 'waterloo'`, `revision: 0`, `points` and `actor`, and it can hold one sound, so the shot and the impact are two samples. Give the gun a point with role `gun` and detail `appearance`, seen within 20 m in full light, and the act a point with detail `action`, seen within 10 m. Shade halves these, and rain or snow gives three quarters. Perception's serials restart on reload, so never use them as shot numbers. A shot probes everybody in reach and stores an observation for each hearer, which must be timed.

The player hears it too, through audio-system. Use R = 512 m and r = 8 m, the largest R it accepts, and delay the start by distance ÷ 343 m/s: 0 ms at the gun and 1,166 ms at 400 m. Its `delay` is in seconds, so pass 1.166. gunfire-and-explosion-sounds later supplies the reports. Until then use three original layers: a crack under 100 m, a body under 250 m, and a low thump at any distance. The impact is a separate event: `impact` at 16 m, or `glass` at 32 m.

### Crime, panic and police

Each event is recorded once, with its place, time and witnesses. The severity order follows the GTA V reference.

| Event | Severity | Interim fine |
|---|---|---|
| Gun in hand in public and seen | 1 | $20 |
| Gun pointed at a person | 1 | $60 |
| Shot fired | 2 | $80 |
| Person hurt by a shot | 2 | $100 |
| Officer hurt by a shot | 3 | $160 |
| Person killed | 3 | $160 |

Fines are chosen to sit between the shipped assault at $25 and the fatal collision at $160. Every shot is sent to crime-catalogue as its own record. Until that exists, keep the records in this feature and call `CityState.incident(description, fine, witnesses, victim)` once per group, when the group closes, at the highest severity reached. A group closes after 10 s without a gun event, so one magazine is one fine.

`incident` stores no place or time and takes one victim, so pass the first person killed, or else the first hurt, or nobody. It charges no fine when the witness list is empty, and it lowers each witness's trust. The list holds only residents who saw both the act and the player's face, within 10 m in full light. A shot heard by many and seen by none therefore brings police but costs nothing. The group joins the witnesses of all its events. Gossip cannot spread any of this, because it carries only the station shove story. A shot at a range or on a permitted hunt raises no crime. The place owner answers `lawful(actor, gun, place)`, and with no owner the answer is no.

**Panic.** Anyone the gun is pointed at within 25 m gets `threaten(id, {kind: 'gun', by, at, seen})` from fight-or-flight-response. This happens once per person per raise, after the crosshair has been on them for 150 ms, chosen so a quick sweep across a crowd threatens nobody. Others who see the gun get the same call the first time. Until that service is built, the person runs from the gun for 20 s as below.

For shots, panic-and-crowd-flight decides. Until it exists use the heard facts, which give a distance band but no cost. With a subtype and a band of 64 m or nearer, run away from the sound for at least 20 s. With a subtype and the farthest band, stop, turn and walk away. With no subtype, turn the head for 2 s. These are chosen.

`crowd.flee` only speeds up people already walking a route. So the stand-in moves each person through `crowd.guidance.set(id, {x, y, z, a, phase, moving})`, at 3.55 m/s running and 1.4 m/s walking, both chosen, along the clearest of eight directions away from the sound tested with `Physics`, and deletes the entry when done. It moves only people in `crowd.selected` who are standing, not down, and not guided by another owner. Seated people turn their heads and stay.

**Police.** witness-reporting, emergency-dispatch, police-response and wanted-level own calls, travel, force and stars. Until they exist this item supplies a small stand-in. If at least one person saw or heard the event, a report lands 6 s after it. A 12 s dispatch wait follows, the same value the station case uses in `src/response.ts`. Two armed officers then drive at 14 m/s (50 km/h) by road from 45 Columbia Street East, the North Division station, because no patrols exist. Total time is held between 30 and 90 s. A 600 m route takes 6 + 12 + 42.9 = 60.9 s. They never appear within 80 m or in view. If a stand-in officer already on the scene sees or hears a new act, the 18 s are skipped.

The game has no police car or armed officer to reuse. The one station officer is unarmed, tied to two benches and cannot be hit by a ray. So the stand-in uses two adult residents not in `crowd.selected`, chosen by the seed, shown through `crowd.guidance` and registered with `encounters.register(id)`. This gives them hittable bodies and 60 to 100 HP. They wear a plain dark vest made for this item. Their car is an ordinary fleet sedan moved with `bodies.drive`. Ask navigation for a route with profile mode `drive` and use its `metres`. With no route within 2 s, use the straight distance times 1.4, both chosen, and start the officers on foot at the nearest free point at least 80 m away and out of view. Delete their crowd entries when they leave.

Officers stop behind their car 15 to 25 m away and shout to drop the gun. If the player puts it away or drops it within 5 s and stays, the officers take every gun carried, the interim fine applies and they leave. If the player aims at anyone or fires, the officers shoot. If the player runs, officers search the last seen place for 60 s. Officers fire only at a lethal threat, as the wishlist entry for police-response requires.

Other people shoot through the same path. An officer takes 700 ms to aim, fires every 800 ms and has a cone of 2.5°. At 10 m that is a 0.60 m² circle, and a 0.28 m² torso takes nearly half the shots. Four torso hits put a full-health player who stands still down in about 7 s. The player wakes under damage-model's rules without the guns.

## States and edge cases

The gun is in one state: stowed, drawing, low, raising, ready, reloading, lowering or blocked. Cover is a second state: none, entering, held, leaning, blind or leaving. Every timer belongs to one numbered action, and results with an old number are ignored.

- **Blur, pause, menu or lost pointer lock.** `Controls.clear()` runs, and interaction-arbitration separately cancels its own action on blur, page hide and hidden tab. The gun acts on whichever comes first and ignores the second. Aim and held fire end, a stored shot is dropped and a reload is cancelled under the 70% rule. No shot leaves while paused. After resuming, the player must press again.
- **First click with a free cursor.** It only takes the pointer back, as today, and never fires.
- **Ctrl or Alt held.** The existing handlers ignore these clicks, and so does firing.
- **Knocked down, restrained, swimming, climbing, driving or seated.** Aim, reload and cover end and the gun cannot fire. A knockdown keeps the gun in the hand. player-ragdoll-and-get-up decides if it falls. If it does, it is a normal owned object on the ground.
- **Gun removed or sold mid-action.** All its actions end in that step, with no later mark, round or sound.
- **Both hands full.** A bag or a carried person blocks aiming. Long guns need both hands. A pistol can be fired from the hip with one hand while the other holds the satchel, with spread × 1.5, chosen as the walking penalty.
- **Target dies or leaves between cast and contact.** This cannot happen inside one step. If damage-model refuses a stale contact, send no injury.
- **People close together.** The first body stops the bullet, friend or bystander. Each is tested in its present pose, even on the ground.
- **The shooter's own body and gun** are ignored by their own ray. Cover held by the shooter is not.
- **Children.** Hits on people under 13 follow damage-model's ordinary rules. The shield rule arrives with fight-or-flight-response.
- **Doors and floors.** Doors have no damage part today, so a closed door of any thickness stops bullets. Once a later item registers doors as `wood`, the 40 mm rule applies. An open door is tested where it stands. Floors and stairs stop bullets.
- **Unloaded areas.** A ray stops at the edge of loaded collision and reports a miss. Terrain is tested with the ray, or against `Physics.height` every 1 m when terrain bodies are missing.
- **Death and unconsciousness.** Rounds left stay with the gun. Critical people may still be hit.
- **Weather, night and season.** Rain, snow and dark change no damage or spread. Perception applies them to sight and hearing. A shot into snow gives a white puff.
- **Saving.** Inventory saves rounds once firearms registers guns and magazines. Until then this feature's own `save` holds the test gun and its rounds. It also holds the last shot number and any open crime group, with `scope: 'world'` and an `accepts` test that refuses a damaged save. An open group closes at the first update after loading. Marks, casings, officers and people in flight are not saved. Reloading the page puts the gun low, out of cover, with a cancelled reload. No shot, fine or call repeats.
- **Late or failed parts.** A missing sound, casing or flash never stops a shot. If a call to perception throws or is refused, the shot still hurts and the crime is recorded with no witnesses, so the fine is 0. If `applyBatch` refuses, keep the mark and log the reason once. If a physics call throws, no shot leaves and no round is used. Catch each of these calls here, because an error that escapes `update` releases this feature and everything requiring it.
- **A required service is missing.** In `src/things/feature-modules/index.ts` a missing dependency or an error in `setup` stops every feature and the start of the game. So load models, sounds and effects after `setup`, and play without any that fail.
- **Start, stop and restart.** Starting registers one owner in each service and undoes it through `onCleanup`. Stopping ends aim, clears the camera hook, removes marks and casings, deletes this feature's guidance entries and removes the stand-in officers. Starting twice adds nothing.

## Interfaces

Code goes in `src/things/shooting-and-gunplay/`: `ballistics.ts` for pure damage, spread and recoil sums, `index.ts` for the state machine, `cover.ts`, `effects.ts`, `alarm.ts` for the temporary panic and police rules, and `thing.ts`. Tools go in `tools/things/shooting-and-gunplay/`, assets in `public/assets/things/shooting-and-gunplay/`. It provides the service `shooting-and-gunplay`. Its `requires` list names damage-model, perception, physics-and-ragdoll, player-activity-state, interaction-arbitration, audio-system, navigation, save-state and resident-model, because `ctx.get` throws for a service that is not listed.

- `register(type, row)` adds or replaces a gun row and returns a remover. firearms uses it.
- `read(actor)` returns a frozen view: gun, state, rounds, spare rounds, spread, cover and action number.
- `fire(actor, {gun, aim, spread})` lets an officer or an armed resident shoot by the same path. It returns `fired`, `blocked`, `empty` or `denied`.
- `subscribe(listener)` delivers `drawn`, `aim-start`, `ready`, `aimed-at`, `shot`, `hit`, `miss`, `dry`, `reload-start`, `reload-commit`, `reload-end`, `reload-cancel`, `cover-enter`, `cover-leave`, `aim-end` and `stowed`. Each has a consecutive number, actor, place and time.
- `lawful(provider)` lets a range or a hunting ground permit shooting.
- `target(provider)` supplies capsules for people who have no physics body.
- `register`, `claim` and `target` throw on an unknown name or a duplicate owner. Listeners of `subscribe` run after the step's work, each inside its own error guard, so a slow or broken one cannot delay or undo a shot.
- `claim('panic' | 'police' | 'sound' | 'crime', owner)` turns off the matching stand-in and returns a release. A claim and a stand-in never run together.

| Need | Source | Fallback now |
|---|---|---|
| Gun models, sockets, rows, ownership | firearms, no spec | The table above, a plain untextured pistol made for tests, and `walk.gun.give` in QA only |
| Aim camera | aim-mode, no spec | The temporary framing |
| Choice, draw and stow | held-item-use, inventory-and-ownership | A 400 ms draw of the test pistol |
| Hands and poses | held-props-and-grips `begin`, `read`, `release`; character-animation `playLayer`, `readSocket` | The arm reach in `src/gestures.ts` |
| Hits | physics `ray(from, to, filter)`, which returns an array of `{body, part, point, normal, material, level, fraction}` | None, it is built |
| Damage | damage-model `bindOwner`, then `applyBatch` with the owner's `next` serial, the target's current revision and a whole dose from 0 to 200. Resident keys come from `encounters.register(id)`. Read the revision just before each batch | None, it is built |
| Witnesses | perception `prepare` and `commit`, with separate draw, shot and impact samples | None, it is built |
| Threatened people | fight-or-flight-response `threaten`, spec only | The stand-in run in `alarm.ts` |
| Officers' road route | navigation, profile mode `drive` | Straight distance × 1.4 |
| Player reactions to being shot | player-hit-reactions, spec only | damage-model's knockdown |
| Crouch pose | crouch-and-sneak on C | This item's own cover crouch |

Shared code to change:

- `src/camera.ts` gains the `aim` hook described above.
- `src/input.ts` ignores every mouse button but the left. Add one `secondary` callback on `Controls` with `down`, `up` and `cancel`, and release it in `clear()`. When the body-input registry of [touch-body-controls](touch-body-controls.md) is built, that callback becomes its `secondary` provider. Add a turn factor to `relative` that aiming sets to 0.6.
- `src/things/player-activity-state/index.ts` denies `fight` when an item is equipped. Add the intents `aim`, `shoot`, `reload` and `cover` to its `intents` list, all with free movement, and register this feature as an owner with a `use` rule. Do not loosen `fight`. Do not hold aim as an activity operation, because an open operation would deny `shoot`. Keep aim in this feature and ask `can('aim')`.
- `src/main.ts` decides what is in the hands each update. Wrap the `city.propHands` hook, which is read first there, to return the gun as a `prop` load owned by this feature with 1 or 2 hands, or the earlier result when no gun is out. `reconcile()` clears any other load.
- `src/things/interaction-arbitration`: offer `shoot` in the `primary` slot with priority 10, above eating and fists, which are 0. Its `item` must equal the activity's hand load ID, or the offer is dropped. Give it a `policy` so it receives `release`; commit on the first shot and keep firing until `release` or `cancel`. A low gun also wins primary, so a click never punches with a gun in hand. There is no slot for aim or cover, so they do not go through it.
- `tools/things/capture-harness/schema.mjs` allows a fixed list of keys that leaves out G. Milestone 4 adds `KeyG` and extends `schema.test.mjs`.
- `src/cycles.ts` uses R and F while its panel is showing. Let R reload only when that panel is hidden, and hide the panel while a gun is up. Q belongs to held-item-use, so cover uses G, which no source file or spec used on 24 December 2026.
- `src/connections.ts` and `src/city-state.ts`: use `incident` as it is. Do not route bullets through `Connections.hit`, which would add a second assault.
- `src/response.ts` does not change.
- The control list in help-and-controls-reference gains right mouse, R and G, with English and French labels.

One wishlist item depends on this one: panic-and-crowd-flight, which uses `subscribe` and `claim('panic')`. Others will use it too: resident-combat-behaviour and police-response call `fire`, sport-target-shooting and the two gun clubs call `lawful`, and crosshair-and-target-feedback calls `read`.

QA adds `walk.gun` on a loopback page with `?qa`. It feeds the real input functions and never injects a hit. Milestone 1 delivers all of it except where noted:

- `reset(seed)`, `give(type, rounds, spare)`, `advance(ms)`, `trace()`, `cost()`, `feature(on)` and `aimAt(east, up, south)`, which sets the aim yaw and pitch.
- `target(id, east, south, facing)` stands a resident there through `crowd.guidance` and returns only when `physics.ray` meets that body. Alex and Kiran have seat IDs, and a seated copy has no body to hit.
- `block(shape, profile, east, south)` adds a physics box and registers it as a damage part with that profile and a new key each time. `vehicle(east, south, facing)` (milestone 3) does the same for a parked car, and `seat(id, east, south, facing)` (milestone 3) sits a resident there with no physics body, as real seats do.
- `clear(from, to)` returns the first solid on the line, or none.
- `listen(cost)` (milestone 5) passes invented listener poses to perception's `prepare` and commits nothing.
- `shooter(east, south, type)` (milestone 4) stands a resident who fires through `fire`. `officers(on)` and `route(metres)` arrive in milestone 6.
- `refuse(service)` makes the next call to `perception`, `damage-model` or `physics` throw inside this feature's own guard.

Fixtures do not survive a page reload, so a check that reloads must place them again. For the capture harness, call `registerCapture('shooting-and-gunplay', …)` from `src/things/capture-harness/thing.ts`. Its `prepare(params, seed)` runs a list of these calls, `ready(name)` answers `placed`, `target(name)` gives a camera target, and `observe(tick)` returns the trace.

Put unit tests in `tools/things/shooting-and-gunplay/`. Run `npm test`, which covers `tests/*.test.mjs`, then `src/things/damage-model/*.test.mjs`, `src/things/physics-and-ragdoll/*.test.mjs`, `tools/things/perception/*.test.mjs` and `npm run check`. Bicycles have no unit test, only the browser scripts `tests/cycle-contact.mjs`, `cycle-geometry.mjs` and `cycle-ride.mjs`.

## Coverage

It works everywhere a player can stand, indoors and out, in both cities. Downtown Kitchener answered "Unavailable destination" to travel on 23 December 2026. Everything with a physics body can be hit, plus people supplied by a `target` provider.

A script lists every damage profile in use and fails when one has no row in the pass-through table. It also reports, without failing, the solids that have no damage part and the kinds of people and animals that have neither a body nor a provider.

Cover is found from geometry, so every wall, car, planter, counter and desk of the right size works. The script samples 200 seeded parked cars and street props and prints how many offer low cover, tall cover or none.

Touch has the same rules. The `secondary` and `lower` cells belong to touch-body-controls and are not built. Until they are, this item adds two buttons in the style of the existing `#primary`, called `#gun-aim` and `#gun-cover`, shown only with a gun in hand. Aim is the `secondary` cell and toggles. `primary` reads Fire and repeats while held. The `lower` cell offers Cover when a face is in reach, with priority 10, above crouching. Tapping the round counter reloads. A scene tap never fires. Mouse aim gets no help. On touch only, turning speed falls to 0.6 within 2° of a person, chosen because a thumb is less exact.

The round counter shows rounds in the gun and spare rounds, near the crosshair's lower right, only while a gun is in hand.

## Art direction

- **Pose.** Pistol: both hands, arms almost straight, body turned slightly side-on. Long guns: stock in the shoulder, cheek down, front elbow under the barrel. Low: muzzle 45° down, finger outside the trigger guard. Feet keep moving under a steady upper body.
- **Shot.** The slide or bolt moves, the wrists or shoulder give, and it settles within 200 ms. The flash is a small uneven star of warm white, 0.25 m across for the pistol and 0.40 m for long guns. It lasts 50 ms, turned at random and barely visible at noon. One shared light reaches 6 m for that time. Thin grey smoke fades in 600 ms.
- **Cases.** Brass or red plastic, thrown right and slightly back, bouncing with a small ring. Keep at most 24 for 20 s. They are drawn as one instanced batch.
- **Marks.** Brick gives orange-grey dust and a pale chip, wood gives splinters, metal a dark dent with a bright rim, and glass a hole with cracks. Marks are 20 to 60 mm. Keep the newest 64. A person shows a small dark spot on the clothing and no spray, chosen to avoid gore.
- **Crosshair.** Four short white lines with a dark outline and a centre dot. The gap shows the true spread: `(height ÷ 2) × tan s ÷ tan(field ÷ 2)`, at least 4 px. At 540 px high and a 40° field, 0.30° is 3.9 px and draws at 4, and 1.375° is 17.8 px. It has no hit sound, no damage numbers and no colour change on people.
- **Budget.** At most 6 more draw calls, 6,000 triangles and 2 MB of textures with everything on screen, without counting the gun model, which firearms owns. These limits and the time limits in check 23 are chosen, not measured, so record the baseline first. Beyond 60 m drop cases and smoke but keep the flash. Everything is original work, with nothing copied from GTA V or any maker.

## Milestones

```json
[
  {"title":"Aim and fire one pistol","goal":"Right mouse raises the test pistol, left mouse fires to the crosshair, the view climbs and recovers, and spread opens and closes. Includes the pure sums, the walk.gun control and capture fixture, the camera aim hook, the input, hands and activity changes, and frame counts of the named reference clips."},
  {"title":"Five gun types, magazines and reloads","goal":"All rows work with their own ready time, rate, recoil and reload. Rounds are counted exactly through reloads, cancels, empty clicks and saving."},
  {"title":"Hits by body part and material","goal":"Shots hurt the part they strike, fall off with distance, break glass, pass thin layers with less damage and stop at solid ones, with marks and pushes that match. Seated people can be hit, and walls are marked but never demolished."},
  {"title":"Cover, leaning out and blind fire","goal":"G takes low or tall cover on any suitable face, right mouse leans out, left mouse fires blind, and cover ends when its face moves or breaks."},
  {"title":"A shot heard across blocks","goal":"Each draw, shot and impact reaches perception once, sounds right near and far with travel delay, shows its flash and cases, and is recorded as a crime unless the place permits it."},
  {"title":"Panic and armed police","goal":"People who see or hear a gun react by distance, a report brings two armed officers within the stated time, and officers challenge, shoot back or take the guns. Each stand-in can be claimed by its later owner."},
  {"title":"Everywhere, on touch and within budget","goal":"All materials, both cities, interiors, night, rain, snow and touch are covered, reduced detail matches full detail, and time and drawing budgets are met."}
]
```

## Acceptance checks

None of these has been run. They were worked out from code and data. There are two ways to run a check.

*Capture case*, for every check that asks for images. Use device `desktop`, viewport 960 × 540, `when: '2026-09-17T17:03:00-04:00'`, `sky: 'Clear'`, `seed: 12345` and the place as `pose`. `wait` holds `game`, `fonts`, `terrain`, `pose` and `shooting-and-gunplay/placed`. The fixture runs the `walk.gun` calls. The harness settles the game itself and one tick is exactly 1/60 s. Mouse buttons are `buttonDown` and `buttonUp`, 0 left and 2 right, turning is `look`, and every input must be released before the end. A check's other time or weather goes in `when` and `sky`.

*Ordinary page*, for other step rates, exact milliseconds, timing, reloads and the `blur` event, which a case cannot do. Open `?qa`, wait for the `ready` class on the body and `walk.things.ready`, then call `walk.freeze()`, `walk.streaming.drain()`, `walk.clockQA.pin(1789678980000, 'Clear')`, `walk.go(…)`, `walk.gun.reset(12345)`, `walk.update(0, true)` and `walk.render()`. Step with `walk.update(1/60)` unless the check says otherwise.

Times have a tolerance of one step (17 ms) and angles of 0.02°.

**Place P** is the soccer pitch in Waterloo Park, 588.2 m east and 172.3 m south, feet at −2.1355 m, yaw 0 (north), pitch 0.18. A point d metres ahead is (588.2, 172.3 − d). That pitch angle looks 10.3° down, so a check that hits something first calls `aimAt` for the named point. **Place A** is the Arts Quad: `walk.go(45.899, 42.648, 5.341593, 0.22)`, where a point d ahead is (45.899 + 0.8085d, 42.648 − 0.5885d).

Player views use a player camera. Wide views use a fixed camera, which the harness always renders at 56°. At P it stands at (598.2 east, 6.8645 up, 181.3 south) with angles (0.6947, 0.4883), which looks at the feet plus (0, 0.7 up, 3 north). At A it stands at (53.57, 10.54, 49.16) with angles (0.7854, 0.3840), which looks at (46.57, 6.54, 42.16). Positive pitch looks down. Before each shot `walk.gun.clear` must report a free line, or the check fails as badly placed. Alex is resident 100064, with 100 HP, and is always placed with `target`.

1. **Milestone 1, player view.** At P, `give('pistol', 10, 20)`. Right down at 0, left down at 100 ms and up at 150. Expect `ready` at 200 and one `shot` at 200. Right down again after recovery and click 300 ms later: the shot is in the same step as the click. Images at 0, 200, 217 and 260 ms show the gun low, up, flashing and kicked upward, with the crosshair within 1 px of the centre.
2. **Milestone 1, wide view.** At P, aim until ready and hold left for 2,000 ms. Expect shots at 0, 370, 740, 1,110, 1,480 and 1,850 ms, six in all. The view rises 7.29° in total. The sixth shot's cone is 1.375° and its crosshair gap is 17.8 px, within 1 px. Recovery runs from 2,300 to 2,700 ms and leaves 2.92°. In an ordinary page repeat with `walk.update(1/30)` and `walk.update(1/120)`, and expect the same times within one step of that rate.
3. **Milestone 1, edge case.** In an ordinary page repeat check 2 and turn the mouse 59 pixels down between 1,910 and 2,300 ms, by calling `walk.controls.relative(0, 59)`. That is 59 × 0.00216 rad = 7.30°, just over the climb. Recovery must not move the view. In a new trial send the window `blur` event at 500 ms of held fire: exactly two shots leave, aim ends, and nothing fires on return until a new press. Put a masonry `block` 0.40 m from the shoulder: no shot leaves and no round is used.
4. **Milestone 1, reference count.** Open the three named clips at their real frame rate. For the stock pistol record link, time stamp, frame rate and frames for aim to first shot, and for both reloads. If a count differs from a chosen time by over 100 ms, change that value and note the count in the data file.
5. **Milestone 2, player view.** At P with `give('pistol', 10, 20)`, fire 3 and press R. `reload-commit` comes at 1,120 ms (70% of 1,600) and `reload-end` at 1,600. The gun then holds 10, and 17 rounds are spare (20 + 7 − 10). Left clicks during the reload fire nothing.
6. **Milestone 2, wide view.** Empty a five-round shotgun at P by holding left. Shots come 900 ms apart. The next press gives `dry` and starts a reload. All five rounds are in by 3,150 ms and the reload ends at 3,450. In the wide view the player walks while loading and cannot sprint.
7. **Milestone 2, edge case.** Cancel a pistol reload by sprinting at 1,119 ms and expect the old counts. In a new trial cancel at 1,121 and expect the new counts. Use exact `advance` steps in an ordinary page here. Interrupt a shotgun reload with a click after two shells: the third finishes, and the shot leaves 300 ms later. Save, reload the page and expect the same total of rounds and no shot.
8. **Milestone 3, player view.** At P put Alex 8 m ahead, at (588.2, 164.3), facing the player, with a fresh reset for each zone and spread pinned to 0. Before each shot call `aimAt` on the present position of the Spine, a hand, a shin or the Head of that body. Torso shots leave 74, 48, 22 and 0 HP. An arm or leg shot leaves 87. A head shot is 130 DP and is at once fatal. The wound in `readBody` names the struck zone, and the image shows the mark there.
9. **Milestone 3, numbers.** With the pure functions, the pistol torso gives 26, 20, 13 and 13 DP at 25, 50, 75 and 120 m, and no hit at 120.001. The head gives 120 at 33 m and 118 at 34. Eight shotgun pellets in one torso at 3 m give one contact of 120. The carbine torso gives 26 at 130 m (32 × 0.8 = 25.6). Over 100,000 seeded offsets at 1°, 25% ± 1% fall within 0.5°, because the disc is even.
10. **Milestone 3, wide view and edge case.** At P put a `glass` block 4 m ahead and Alex at 8 m. One pistol shot breaks the pane and gives Alex 23 DP (26 × 0.9 = 23.4). In fresh trials, a car from `vehicle`, side on and hit in a door, gives 13. A `drywall` block gives 16 (15.6). A `wood` block 40 mm thick gives 16 and one of 41 mm gives 0. A `masonry` block gives 0, and so do three drywall sheets. Fire 20 pistol shots at the masonry block: it still has 100 points and shows marks. The wide image shows holes on one straight line. Place Kiran, resident 100063, between them: only Kiran is hit. Call `seat` to sit Alex at 8 m with the line clear, aim at the torso capsule and expect 26 DP.
11. **Milestone 4, player view.** At P, add a `masonry` `block` 2.0 m wide, 1.10 m high and 0.40 m thick with its near face 0.80 m ahead. Press G at 0. Cover is held at 350 ms with the head below 1.10 m. Right down at 1,000 is ready at 1,250 and the shot clears the block. Release and expect the head below the top 250 ms later.
12. **Milestone 4, wide view.** From the same cover, have a `shooter` with a pistol, 10 m beyond the block, fire 10 shots at the crouched player: 0 hits and 10 marks on or past the block. Repeat while the player leans, and every hit reported must lie on a part visible above the block in the wide image. Blind fire 10 shots: the cone is 4° and the head stays below the top.
13. **Milestone 4, edge case.** Blocks 0.94, 0.95, 1.30 and 1.31 m high give none, low, low and tall. Move the block 0.06 m during cover: `cover-leave` comes in the next step. At Lester Street, `walk.go(461.62, -688.55, -0.32, 0.17)`, put a car from `vehicle` 1.5 m ahead of the player on the first free level spot that `clear` reports, take cover at it and capture both views with no body part inside the car. The parked cars there change with the clock. The wide camera is fixed 10 m east, 9 m up and 9 m south of the player, as at P.
14. **Milestone 5, player view.** At P fire once at 23:00. The flash is visible for 50 ms, lights the ground within 6 m, and one case lands. `trace()` shows exactly one shot sample and one impact sample committed, with consecutive numbers.
15. **Milestone 5, numbers.** With `listen`, which needs no resident at that distance, and Clear weather, costs of 256 and 256.1 give a known gunshot and a plain bang. Costs of 512 and 512.1 give a bang and silence. A listener 500 m away behind one wall (516) hears nothing. The audio start delay at 400 m is 1,166 ms.
16. **Milestone 5, wide view and edge case.** Stand Alex 6 m ahead at (588.2, 166.3), facing the player, inside the 10 m at which a face and an act are seen in full light. Fire 10 shots at the ground beside Alex in one group. Expect 10 shot records and, 10 s after the last, one `CityState` incident of $80 with Alex among the witnesses. Fire again 10.1 s after the last shot and expect a second. In a fresh trial with everybody more than 40 m away, expect the incident with a fine of $0. Register `lawful` for P, repeat, and expect no incident. Call `refuse('perception')` and fire at Alex: the shot hits, and the incident has no witnesses and no fine.
17. **Milestone 6, player view.** At A put Alex 8 m ahead, at (52.367, 37.940), facing the player. Draw and aim at Alex. `aimed-at` comes 150 ms after the crosshair settles, exactly once, and Alex runs away from the player within one step of it. Hold for 3 s and expect no second event. If fight-or-flight-response is installed by then, expect instead one `threaten` of kind `gun`, an act that matches `decide` for the same inputs, and no stand-in run.
18. **Milestone 6, wide view.** At P stand residents 20, 63 and 65 m away on lines that `clear` reports free, facing the player. Fire once at the ground. The first two run and the third walks away. The images at 0, 1 and 3 s, from the player's wide camera and from one 10 m behind the farthest person, show them leaving. Residents have no bodies beyond 107 m, so use `listen` with costs of 256, 257, 512 and 513 in the open for the rest. The rule must return walk away, turn the head, turn the head and nothing.
19. **Milestone 6, police.** At A, with Alex 8 m ahead as the witness, call `route(600)`, which fixes the length used for the arrival time. Officers arrive at 60.9 s, within 0.5 s. Routes of 50 m and 3,000 m arrive at 30 and 90 s. Neither officer appears within 80 m or in view. Put the gun away within 5 s: it is taken, one fine is made and no officer fires. In another trial aim at an officer: the first shot leaves after 700 ms and later ones 800 ms apart.
20. **Milestone 6, edge case.** Claim `panic` and `police` with recording owners and repeat checks 18 and 19. The stand-ins do nothing and each owner gets each event once. Release the claims and the stand-ins work again.
21. **Milestone 7, across the map.** Repeat checks 1 and 8 in player and wide views at Lester Street, Waterloo Park `walk.go(388.976, 421.801, 1.570796, 0.2)`, and the east side `walk.go(1404, 415, 0, 0.17)`. At each, try the player's facing plus 0, 30, 60 up to 330° and use the first direction where `clear` reports a free line of 8 m for Alex. If none is free, the place fails. In the Dana Porter arcade stand the player at (1.623, 44.306), yaw 0, with Alex 0.90 m ahead at (1.623, 43.406), because the window behind Alex leaves no room for 8 m. One torso shot leaves 74, or, if `clear` finds Alex inside the first 0.60 m from the shoulder, the gun reads `blocked` and uses no round. Try downtown Kitchener with `walk.go(3840, 2050, 0, 0.17)` and report it if it is unavailable. Use one place in `Rain`, one in `Snow` and one at 23:00. Damage and times are the same everywhere. The profile script reports no missing row.
22. **Milestone 7, touch edge case.** With a `phone` case at 390 × 844, tap `#gun-aim`, or the Aim cell if it exists. Wait for `ready`, hold `#primary` for 1,000 ms and lift. Shots come at 0, 370 and 740 ms. A scene tap fires nothing. In an ordinary page send `lostpointercapture` to `#primary` during fire: fire stops and aim stays on.
23. **Milestone 7, performance.** Time this in an ordinary `?qa` page, because the capture harness replaces the clock. `walk.info().ms` is a rolling average and the page's timer steps in whole milliseconds, so time `walk.update(1/60)` in 60 blocks of 10 frames and divide each block by 10. At A, 1,440 × 900, first record the baseline with the feature off, then fire the carbine for 600 frames with refills. The mean over all 600 frames rises by at most 0.5 ms and the 95th percentile block by at most 2 ms a frame. Time 200 shotgun shots of 8 pellets together: at most 400 ms, or 2 ms each. If a limit fails, record the measured cost and shorten or thin the casts before changing the limit. The feature adds at most 6 draw calls and 6,000 triangles in `walk.info()`. After 1,000 shots there are no more than 64 marks and 24 cases.
24. **Milestone 7, reduced detail.** At P stand a `shooter` 61 m ahead on a line that `clear` reports free. Pause in the step of a shot and render it from the player camera with full and then reduced effects. At least 99.9% of pixels differ by no more than 8 of 255, and the mean difference is at most 1. The flash is present in both.

## Out of scope

- Gun models, licences, shops, ranges, storage, prices and the criminal market belong to firearms, firearm-licensing-and-sources and the club items.
- The final aim camera belongs to aim-mode, and final gun sounds and ear ringing to gunfire-and-explosion-sounds and hearing-stun-effects.
- Stars, search, tactical teams, arrest and court belong to wanted-level, police-response and the custody items.
- Panic that spreads between people belongs to panic-and-crowd-flight, and how residents fight with guns to resident-combat-behaviour.
- Shooting from vehicles, suppressors, automatic fire, explosives, home-made and thrown weapons, hunting game, first-person sights, scopes and gamepads are not included.
