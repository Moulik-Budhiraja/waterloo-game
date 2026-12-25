# Hands up, cuffed and escorted

## Summary

The player can raise their hands to an officer, and an officer can take hold of them, put them against a car or on the ground, and close steel handcuffs on their wrists behind their back. The officer then walks them by the arm to the rear seat of a cruiser. A cuffed player has no use of their hands, walks at a 1.10 m/s shuffle and can run badly at 3.20 m/s if they get loose. The camera stays in ordinary third person from the first command until the cruiser door shuts, with no cut, fade or title card. One restraint service owns this sequence and replaces today's instant arrest, while the existing custody review still decides what follows.

## References

The computer used to write this spec could not play video or run the game, so no footage was timed for it. The one counted interval below is credited to another spec. All other timings are marked chosen and must be compared with footage when Milestones 1 to 4 are built.

- [Busted, GTA Wiki](https://gta.wiki/w/Busted), last edited 10 December 2026. It says that in GTA V pressing sprint or run makes the character stop surrendering, and that the player can break away while held at gunpoint. Take the rule that standing still surrenders and running cancels it. It gives no timings. Do not copy its grey screen or title card.
- [Online player raising hands, Tenor](https://tenor.com/view/gta-gta-v-hands-up-victory-gif-14411123), 25 June 2019, 40 frames at 50/3 frames per second. The counts are those recorded in [fight-or-flight-response](fight-or-flight-response.md). The arms start down at frame 5 (0:00.30), reach shoulder height at frame 8 (0:00.48), are highest at frame 15 (0:00.90), start down at frame 25 (0:01.50) and rest at frame 36 (0:02.16). Take 0.18 s to the shoulder, 0.60 s to the top and 0.66 s to lower. The clip shows a gesture on a modified character, so it supports the arm movement and not the arrest.
- [Surrender guide for Red Dead Redemption 2](https://gamewiki.blog/serve-jail-time-rdr2), undated, read 24 December 2026. It describes choosing Surrender while focused on a lawman, after which a cinematic takes over. Take the deliberate surrender to one officer. Reject the cinematic, because the want line keeps the arrest on the body.
- [Los Angeles Police Department Use of Force Directive 10, Handcuffing](https://lapdonlinestrgeacc.blob.core.usgovcloudapi.net/lapdonlinemedia/67576fe68378c-67576fe68378dUse-of-Force-Directive-No.-10-Handcuffing-November-2023.pdf.pdf), December 2023. Hands are cuffed behind the back with palms together or back to back. Cuffs are pressed onto one wrist and then the other in one fast motion, and are double-locked before transport. Page 3 says a person on the ground is moved upright or onto their side as soon as practical, and that some people slip their cuffs over the hands or under the legs. Take the order, the short time face down and the slipping rule. No public Waterloo Regional Police Service procedure was found.
- [Cuffs on, cuffs off, Police1](https://www.police1.com/police-training/articles/cuffs-on-cuffs-off-Ze8MDtyhX7PLdYv2/), 12 September 2024. The person stands with feet apart, backs of the hands together and thumbs up. The officer comes from behind and to the right. Take these positions.
- [Peerless 700C handcuffs, 911 Supply, Calgary](https://www.911supply.ca/products/peerless-model-700c-handcuffs), read 24 December 2026. It lists nickel-finished carbon steel, 283 g, an opening of at least 2.0 in and an inside perimeter of 5.9 to 8.3 in. [Retail listings of the same model](https://www.handcuffwarehouse.com/peerless-model-700c-nickel-finish-handcuffs/) give 2.0 in between cuffs and 8.9 in overall. Take the dimensions, but omit the maker's name and markings.
- [Arm movement and running speed, Southern Methodist University](https://www.smu.edu/news/research/arm-movement-and-running-speed), 20 April 2022. Sprinters with restricted arms were 1.6 % slower over 30 m and turned their trunks more. Take the extra trunk rotation. The much slower cuffed run here is a game choice.
- [player-activity-state](player-activity-state.md), [player-controller](player-controller.md), [character-animation](character-animation.md), [vehicle-framework](vehicle-framework.md), [third-person-camera](third-person-camera.md) and [player-hit-reactions](player-hit-reactions.md) supply the interfaces used below. `break-free` and `vehicle-enter-and-exit` had no spec on 24 December 2026, so their [wishlist entries](../wishlist/player-mechanics.json) are used.

## Player experience

An officer a few metres away shouts for the player to stop. If the player stands still, their hands come up beside their head, palms forward, and the crosshair and camera keep working. They can take slow steps with their hands up. If they press run, jump or attack, the hands drop at once and the officer reacts. The player can also look at an officer who has not shouted and press E to give up.

With hands up the player's body turns its back to the officer. The officer walks in, takes the right wrist and the left shoulder, and moves the player to the nearest car. The chest meets the door with a dull thud and the head turns to one side. With no car near, the officer takes the player down to the ground. A person who gave up is lowered through the knees. A person who fought or fled is pushed down faster. One arm is drawn behind the back and a ratchet closes, then the other. The officer turns a key in each cuff, and pulls the player upright.

The officer now holds the player's upper right arm and walks them to the cruiser. The body leans slightly forward, the steps are short, and the shoulders are pulled back by the cuffs. Pushing the movement keys against the officer visibly drags the pair and slows them. At the cruiser the rear door opens, a hand goes on the player's head, they sit sideways, swing their feet in and the door shuts. The view stays outside behind them the whole time.

If the player gets loose, they can run with their hands still behind them. The trunk rolls from side to side, sharp turns make them stumble, and running into something puts them on the ground.

A good version keeps the officer's hands on the player, shows both wrists inside the cuffs, lets the camera turn freely and moves at a steady pace. A bad version teleports either person, slides the feet, floats the cuffs, passes an arm through the trunk, cuts to a staged camera, or leaves the player waiting with nothing happening. The slowdown must read as cuffs, not injury, and ends when they come off, as [the direction page](../direction.md) requires.

## Behaviour and numbers

All times are active simulation seconds. Pause stops them. "Chosen" values without another reason were picked to keep the whole arrest short while each contact remains readable.

### Raising the hands

1. A **challenge** is an officer's arrest command. It names the officer, the case and the force level, `complied` or `resisted`. `arrest-and-custody` issues it. Until that item exists, the current `Response` case issues it once on entering `follow`, with force `complied`, and changes the force to `resisted` after a `resisted` event.
2. During a challenge the hands rise automatically after the player has given no movement, jump or attack input and has stayed below 0.30 m/s for 1.00 s. The speed is the limit in the current `Response`. The time is chosen. Any of those inputs resets it.
3. The player can surrender without a challenge. Register an `interaction-arbitration` offer in the `interact` slot with the label "Raise hands" on a visible on-duty officer within 8.0 m, chosen as speaking distance. A wall or closed opaque door between them removes the offer. A barrier tagged as clear glass does not. Today neither `clear()` in `interaction-arbitration/geometry.ts` nor `liveScene` in `perception/scene.ts` knows about glass, so every pane blocks. Milestone 1 adds an optional `clear` flag to `Barrier` in `src/physics.ts` and makes both read it. Existing map glazing goes on blocking until its owner tags it. Touch shows the same offer as a context button. Give the offer priority 60, chosen below talking at 100 and standing at 80. The service ranks directly aimed offers first and uses priority only within a rank, so aiming straight at the officer still selects it.
4. The hands reach the shoulders 0.18 s after the start and the top at 0.60 s, from the counted clip. Hold the wrists 0.18 m outside and 0.10 m above the head joint, with elbows bent 95° and palms forward. These pose values are chosen to give a clear silhouette from behind.
5. At the start, put down whatever is held. A one-handed item is released at 0.12 s and a two-handed load at 0.26 s through the release for its current owner: `held-props-and-grips` for a grip and `encounters.drop` for a resident's satchel. `encounters.drop` returns false when no clear dry spot is beside the player. In that case the item stays in the hand until the officer takes it at grip. The later time matches the drop time in `fight-or-flight-response`. The item falls as a normal world object and keeps its owner.
6. With hands up, movement is limited to 1.20 m/s, chosen as a cautious walk, by the restraint profile described under Interfaces. Pressing run, jump, primary attack or E on another target cancels. While the hands-up `use` action is active, `player-activity-state` denies jump, attack and most E actions, and `input.ts` drops Space. Milestone 1 must therefore see the raw press first, finish the action, and then pass the same press on. The arms lower in 0.66 s, but movement and attacks are available on the same step as the press. During a challenge this emits `resisted` once.
7. With no challenge and no approach, the hands stay up until the player cancels, or until 6.0 s after the last officer loses sight of them. The 6.0 s is chosen.
8. When the hands reach the top during a challenge, turn the body away from the officer over 0.80 s, chosen as an unhurried half turn. The camera does not turn. If the player moves, stop turning the body and let movement set the heading.

### Approach and grip

The officer starts walking when the hands reach the top, at the shipped 1.93 m/s walk. The target is 0.60 m directly behind the player's feet. If the officer cannot reach it within 8.0 s, emit `approachFailed` and return control to the case owner. The player keeps their hands up and can still cancel until the grip.

**Grip** is the instant both officer palms are within 0.005 m and 0.05236 rad (3°) of their targets on the player's right wrist and left shoulder. Those are the limits `fitContact` already applies. Before grip, everything can be cancelled by the player. At grip the sequence takes the body, `restraint` becomes `escorted`, movement input is refused and `break-free` receives a police hold. A runner who has been caught can be gripped directly with force `resisted`. The system that catches them, `police-response` or `shove-and-tackle`, reports the contact.

While paired, the two standing capsules ignore each other but both still collide with everything else. The officer's reaction to every push is taken by the feet, so neither body gains speed from the other. On release, separate the capsules to at least 0.58 m between centres, which is twice the 0.29 m capsule radius, by moving the officer backward along a clear sweep.

### Choosing where to cuff

Choose once, at grip, in this order.

| Site | Conditions, all required |
|---|---|
| Car | A stationary road vehicle, speed at most 0.10 m/s, has a closed side panel within 4.0 m. A player capsule can be swept to a point 0.55 m from the panel. The panel point is at least 0.50 m from each wheel arch and not on the side facing a live traffic lane. The lean rule below gives 8° to 35°. |
| Ground | A clear box 1.90 m long, 0.60 m wide and 0.45 m high lies ahead of the player. The slope is at most 20°. The ground is not water, a stair, a rail bed or a live traffic lane. |
| Standing | Always available. The player stays where they are. |

The 4.0 m limit is chosen so that the walk lasts at most 4.0 / 1.4 = 2.86 s. If the only car is behind a wall or fence, the sweep fails and the ground is used. If a car starts moving before chest contact, drop to the next site.

For a car, face the panel. The physics car is one box of the full half width up to the roof, but the drawn side narrows above the belt line, by 0.10 m on the utility and 0.18 m on the sedan at chest height. Use the box for the standing sweep and the drawn side for the lean. Milestone 2 stores, for each shape, the drawn half width at heights 0.80, 0.90, 1.00, 1.10, 1.17, 1.25 and 1.35 m, read from the car GLBs.

For each height `y`, let `D` be the horizontal distance from the foot centre to the drawn side. The trunk touches at `atan(D / y) − asin(0.12 / √(y² + D²))`, where 0.12 m is the chosen chest depth. Lean by the smallest angle, which is the first contact. With the feet 0.55 m from the box and 0.40 m behind the car's centre, the models give 23.8° for the sedan, 21.7° for the utility, 23.3° for the hatch and 25.6° for the sport. For the utility at 1.10 m high the drawn half width is 0.949 m, so D = 0.55 + 0.965 − 0.949 = 0.566 m and the lean is 27.23° − 5.57° = 21.7°. The standing capsule stays outside the box, and only the posed trunk leans past it.

### Contact and cuffing timeline

`S` is arrival at the site and `K` is chest contact, or `S` itself when standing.

| Time | Event |
|---|---|
| Grip to `S` | The pair walks to the car at 1.40 m/s, chosen between a walk and a shove. Ground and standing begin at once, so `S` equals grip. |
| Car: `S` + 0.30 | Chest and one cheek meet the panel. This is `K`. |
| Ground, complied | Knees touch at `S` + 0.50, hands at `S` + 0.85 and chest at `S` + 1.10. Chest contact is `K`. |
| Ground, resisted | Knees touch at `S` + 0.25 and chest at `S` + 0.55. Chest contact is `K`. |
| `K` to `K` + 0.50 | Feet are moved apart to 0.45 m, or the officer kneels at the right hip. |
| `K` + 0.50 to 0.95 | The right arm is drawn behind the back. |
| `K` + 1.00 | The first cuff closes on the right wrist. |
| `K` + 1.05 to 1.30 | The left arm is drawn behind the back. |
| `K` + 1.35 | The second cuff closes. The cuffs become final here. Emit `cuffed`. |
| `K` + 1.85 and 2.00 | Two small clicks mark the double lock. |
| `K` + 2.15 | The lock is done. |
| Rising | From a car, 0.60 s. From the ground, 1.60 s, made of 0.40 s onto the side, 0.50 s to the knees and 0.70 s to standing. Standing needs 0 s. |

The total from `S` is therefore 0.30 + 2.15 + 0.60 = 3.05 s at a car, 1.10 + 2.15 + 1.60 = 4.85 s on the ground when complying, 0.55 + 2.15 + 1.60 = 4.30 s when resisting and 2.15 s standing. The body is face down for 2.15 s after chest contact, which follows the directive's advice to keep it short. The officer's knee never rests on the neck or the spine. It rests on the ground beside the hip with a hand on the shoulder blade.

A push to a car or the ground does no damage and takes no health. Injuries from resisting belong to `player-hit-reactions` and `damage-model`.

If `break-free` reports success before the first click, the hold ends, `restraint` becomes `free` and `resisted` is emitted. The 0.35 s between the two clicks is atomic. A success in that interval is held until the second click, and the player then leaves the grip cuffed. A success after the second click also leaves the player loose and cuffed.

### Cuffed movement

| Value | Amount | Source |
|---|---|---|
| Shuffle speed at full stick or key | 1.10 m/s | Chosen as 57 % of the shipped 1.93 m/s walk |
| Shuffle step length | 0.42 m, giving 1.10 / 0.42 = 2.62 steps per second | Chosen to look short without tiny steps |
| Run speed | 3.20 m/s | Chosen as 55 % of the shipped 5.80 m/s run |
| Time to reach full speed, and to stop from it | 0.30 s and 0.20 s | The player-controller curve |
| Greatest turn rate while running | 3.5 rad/s | Chosen so a half turn takes 0.90 s |
| Trunk roll while running | 9° to each side at step rate | Chosen to show the missing arm swing |

The shuffle speed scales with stick magnitude under the controller's rule, so half stick gives 0.55 m/s. The turn limit is new code in `target` in `drive.ts`, where the direction of travel now follows input at once. While running loose, limit heading and travel to 3.5 rad/s, except during a stumble.

The controller advances one stride cycle over 1.62 m when walking and 3.79 m when running. It blends the two by `smooth(2.3, 5.4, speed)`, which is only 0.204 at 3.20 m/s. Set the profile's `walkSpan` to 2 × 0.42 = 0.84 m. For a cycle of 2.10 m at 3.20 m/s, chosen as two 1.05 m steps or 3.05 steps per second, set `runSpan` to 0.84 + (2.10 − 0.84) / 0.204 = 7.02 m. Shorten the leg swing in `character-animation/base.ts` by the same ratios, or the soles will slide. Take the minimum of these speeds and every other active cap, including snow, mud and a winded limit. The officer's shipped chase speed is 3.40 m/s, so a 2.0 m lead closes at 0.20 m/s and lasts 10 s on open ground. `police-response` owns the chase and may change the officer's speed.

A **stumble** happens when the player is running at 2.50 m/s or more and the wanted direction differs from the velocity by more than 60°. Exactly 60° does not count. The target speed is at most 1.10 m/s for 0.60 s, reached under the ordinary braking curve in at most 0.22 s, the trunk pitches 18° forward, and the player keeps steering. Another stumble cannot start for 1.50 s. These are chosen to punish a sharp turn without taking control.

A **fall** happens when the player hits a solid at 2.50 m/s or more along its surface normal. Below that speed they stop. Send the fall through `player-ragdoll-and-get-up`, which decides when movement returns. Its own rules apply to a tripped resident. The struck object receives the solver's ordinary equal reaction. Closed glass counts as a solid, an open door does not, and a closing door that touches the player stops against them.

While cuffed the player cannot jump, climb, crawl through openings, pick up, carry, throw, punch, block, use an item, use the phone, open a closed door by hand, drive, ride a bicycle or enter a vehicle alone. They can look, walk, run, use stairs and push an unlatched door with the body. They cannot start a conversation, because `interaction-arbitration` offers nothing while `restraint` is not `free`. Steps up to 0.20 m and slopes up to 40° work as usual. `Connections.review()` returns at once when there is no custody receipt, so a loose player sees no custody review.

### Getting the cuffs off

An officer can remove the cuffs with `release`, which takes 1.40 s, chosen as 0.70 s for each wrist. Movement returns when the second cuff opens.

A loose player must not stay slow for ever. After 20.0 s in which no on-duty officer has seen them, the wrists begin to work inside the cuffs as a visible sign. Once the player has also given no movement input for 1.00 s, they pull one hand through over 2.40 s and the cuffs drop to the ground. Still time before the 20.0 s mark counts towards the 1.00 s. Moving, being hit or being seen stops the attempt and restores the cuffs. Being seen also resets the 20.0 s. The shortest time from last sight to free hands is 20.0 + 2.40 = 22.4 s. Every number here is chosen. No key press is added.

Sight is whatever `perception` reports. An officer sees 55° to each side and 45° up and down. The range is the smaller of 40 m and 4 + 36q metres, where q is light × weather × transmission. It is 40 m in full daylight, 22 m in daytime fog and 4 m in darkness. A room whose light is not loaded reads as dark.

The dropped cuffs are an ordinary 0.283 kg object. They cannot be used on residents in this item.

### Escort

The officer stands 0.52 m to the player's right and 0.30 m behind, holding the upper right arm with the left hand. Their centres are √(0.52² + 0.30²) = 0.600 m apart. Where a sweep 1.15 m wide does not fit, the officer moves directly behind at 0.59 m over 0.40 s and holds the same arm. The narrow position fits any opening that lets one 0.58 m wide capsule through.

The pair moves at 1.10 m/s. The officer chooses the route and the player supplies no steering. Compare the raw movement direction with the route. Input more than 120° away from it reduces the pair to 0.80 m/s, makes the player's trunk pull 8° back and is passed to `break-free`. At exactly 120° or less the speed stays 1.10 m/s. Input never stops the escort by itself.

Choose the nearest vehicle that offers a free secure rear place within 60 m of walking distance. At 1.10 m/s that is at most 54.5 s. Prefer the rear door on the side away from traffic. If the route is blocked for 4.0 s, choose another door or vehicle once. If none works, or no cruiser exists, finish with reason `noCruiser` where the pair stands and hand over to custody. The player is never held waiting for a car.

The grip breaks if the officer is knocked down, or if the two bodies are pushed more than 1.20 m apart for 0.50 s. The player is then loose and cuffed.

### Into the back seat

`D` is arrival at the point beside the rear door. Use the vehicle's own door point and sweep. For the current utility shape that point is 1.61 m to the side and 0.90 m behind the car's centre. The first number is the existing landing distance. The second is the 0.04 m front seat position plus the 0.86 m rear row offset inferred in `vehicle-framework`. No rear door opens today: each car is one mesh, and `src/driver-contact.ts` cuts out front leaves only. If `vehicle-framework` has not supplied rear leaves, Milestone 4 cuts one for each side of the utility by the same method.

| Time | Event |
|---|---|
| `D` to 0.34 | The officer opens the rear door. The time matches the shipped exit door. |
| 0.34 to 0.80 | The player is turned with their back to the seat. |
| 0.80 to 1.80 | The player sits. The officer's right palm stays 0.02 m above the head until it is below the roof edge. |
| 1.80 to 2.30 | The feet swing in. |
| 2.30 to 2.68 | The door shuts in the shipped 0.38 s. Emit `seated` when it latches. |

The player sits with the trunk turned 15° and 0.10 m forward of the seat back, chosen to leave room for the hands. The rear door cannot be opened from inside. If anything blocks the door or seat before 1.80 s, reverse the motion and stand the player up outside. After 1.80 s wait for the obstruction to clear, for at most 4.0 s, then reverse.

### Camera

Keep the player's follow camera, chosen distance, shoulder and look control through every phase. Today the follow point is 1.38 m above the feet, and only a physics fall replaces it, through `physics.bodies.falls.focus`. Milestone 2 adds the same kind of focus for the ground site, so that the follow point tracks the hips while the player is down and eases back over the rise. Do not request a cinematic view. `src/camera.ts` has no first-person view today. When `third-person-camera` adds one and it is active, return to third person with that camera's 0.20 s blend at the start of the hands-up motion or at grip, whichever is first, and refuse first person until `restraint` is `free`. In the cruiser use the ordinary driving distance of 7.15 m. Only `driving.enter` sets it now, so save the player's distance when seated and restore it afterwards, as `park` does. Ordinary camera collision still applies.

### Sound and words

Each closing cuff is a ratchet of 11 clicks over 0.12 s, at 62 dB at 1 m. Each double-lock click is 48 dB. Chest contact with a car is a 68 dB panel thud. The chain makes a 40 dB rattle on each running step. These levels are chosen to sit under speech. `audio-system` sources take a linear `gain`, not decibels, so the builder sets gains that keep these differences and records them. Call its `register(owner, key, source)` with owner `restrained-and-escorted`. Record or synthesise the sounds through the sound asset pipeline. No caption for handcuffs exists. Add a message with channel `sound` to `localized-text-system` in English and French, "Handcuffs click" in English, and pass its name as the source's `textKey`.

This item owns four handling lines, spoken by the officer and captioned: "Turn around.", "Hands behind your back.", "This way." and "Watch your head." They play at the top of the hands-up motion, at `K`, at the start of the escort and at `D` + 0.80. The arrest command, the caution and the right to counsel belong to `arrest-and-custody`. Until a voice exists, show the captions alone.

## States and edge cases

The service has one phase at a time.

| Phase | `restraint` | Leaves to |
|---|---|---|
| `free` | `free` | `raising`, or `moving` after a direct grip |
| `raising`, `up`, `lowering` | `free` | `free`, or `moving` at grip |
| `moving`, `down`, `cuffing`, `rising` | `escorted` | `escorting`, `loose`, or `free` before the first click |
| `escorting`, `seating` | `escorted` | `seated`, `loose` or `secured` |
| `loose` | `cuffed` | `moving` when caught, `slipping`, or `free` on release |
| `slipping` | `cuffed` | `free` or `loose` |
| `seated`, `secured` | `detained` | `free` when custody ends |

A player caught while `loose` is already cuffed. Skip the cuffing part, play `S` to `K`, rise and start the escort.

**Event order.** A completed arrest emits `challenged`, `handsUp`, `gripped`, `contact`, `cuffed`, `escortStarted` and `seated`. A run before grip emits `challenged`, optional `handsUp`, then `resisted`. An escape before the first click emits `gripped`, optional `contact`, `brokeFree` and `resisted`. An escape after it emits the events through `cuffed`, then `brokeFree` and `loose`. With no cruiser the last event is `secured`. Each carries the case ID and a serial, and each is sent once.

**Buffered input.** An E press during another action is not kept. Keys that are physically held when the player becomes loose take effect at once, although a restraint change empties `controls.keys` and a held key does not register again. Save the held movement and Shift keys before the change and put back those still down, as `take()` in `falls.ts` does. Jump and attack presses made during an arrest are discarded.

**Player hit or knocked down.** Before the second click a down releases the grip, and the officer must grip again. After it the cuffs stay on through the fall and get-up, and the escort resumes if the officer is within 1.20 m. During a ragdoll keep the wrists together with a `rope` joint from `physics-and-ragdoll`, `length` 0.12 m, chosen as the 0.09 m wrist spacing plus 0.03 m of play. A fall resets the controller and drops animation layers, so put the restraint profile and the cuffed arm layer back when movement returns. `falls.ts` never throws the player while a custody receipt exists. The station officer is drawn by `response-view.ts` and is not in `crowd.selected`, so existing resident hits and falls cannot reach them. Until `player-hit-reactions` covers that body, only the lab can knock them down.

**Death or collapse.** End the sequence with reason `incapacitated`. The knockout owner takes over. The cuffs stay until custody or the hospital calls `release`.

**Water.** The site choice never uses water. A loose player is stopped at the edge of water they would have to swim in. If something else puts them in it, `surface-swimming` floats them on their back to the nearest bank at 0.50 m/s, a chosen speed. Until that hook exists, place them at their last dry standing point after 3.0 s.

**Vehicles and riding.** A player in a vehicle, on a bicycle, on a bus or on a train cannot be gripped. Their hands can still rise while seated in a stopped car. Getting a driver out belongs to `pull-driver-out`, which then calls the grip.

**Moving floors.** On a bus or a lift, use only the standing site, relative to that floor.

**Several officers.** One officer owns the hold. Others may stand near but cannot grip. If the owner is lost, the nearest officer within 3.0 m can take over with a new hold ID.

**Stairs.** Do not start a car or ground site on stairs. The escort uses the narrow position on them.

**Crowds.** Residents on the route are asked to move by their ordinary avoidance. The pair waits for up to the 4.0 s blocked limit.

**Travel and menus.** Fast travel and the map's travel choices are refused from the start of a challenge until `free`. The `wanted` fact in `controls.reconcile` does this only for `follow`, so extend it to every challenge. Opening the map or pausing freezes the sequence. The phone closes at grip.

**Weather and time.** On wet, icy or snowy ground the ground site is still allowed. The sequence is the same at night.

**Reload.** `thing.ts` declares `version: 1`, `accepts` and `save`. The host calls `save` at every checkpoint and on leaving the page, so `save` always returns a plain record: `{phase: 'free'}` before the second click and after release, `{phase: 'loose', caseId}` while loose or slipping, and `{phase: 'held', caseId, intake}` from the second click until custody begins.
`Response` does not save its cases. They survive only inside a custody receipt. `intake` is therefore the full `Intake` that `Response.change(c, 'custody')` builds today: case index, pose, officer, trail, bag, owner state and the other case. On loading `held`, call `custody.start(intake)` before `Response` restores and finish as `secured`, so that reloading is not an escape. If a receipt was already saved, the receipt wins and the record becomes `free`. On loading `loose`, restore the cuffs and start the 20.0 s count from zero. The game does not save a loose player's position, so they start at the ordinary starting place with no chasing officer. On loading `free` the station cases begin again. If a record is refused or its version is unknown, the host reports it, passes `undefined` and leaves the old record untouched for that session. Start `free` then.

**Partial failure.** An error thrown from any feature's `setup` stops every feature and the map, and an error thrown from `update` releases this feature and everything that depends on it. Load the cuffs after `setup` returns and catch any error. If the model fails, continue with the poses and sounds and report the fault once. If a paired animation is refused or a palm misses the `fitContact` limits for 0.20 s, use the standing site. If that fails too, finish as `secured` with reason `poseFailed`. If the vehicle or door unloads, choose again under the blocked route rule. Every phase has a limit of its planned time plus 4.0 s, so none can hang.

**Stop and restart.** Stopping the module removes the hold, layers, joint, sounds, offers and cuffs, returns the officer to its owner and separates the bodies. If a custody receipt exists, publish `detained`, otherwise `free`. Every callback carries the hold ID and session, and a late one with an old value is ignored.

## Interfaces

### Provided

Put the code in `src/things/restrained-and-escorted/`, starting at `thing.ts`, with version 1 of the saved state above. Register all cleanup with `ctx.onCleanup`. Export this service.

- `challenge({caseId, officer, force})`, `withdraw(caseId)` and `raiseHands(cause)` start or stop a surrender. `emotes-and-gestures` calls `raiseHands` for its hands-up gesture so that there is only one such animation.
- `grip({caseId, officer, force})` begins the hold directly after a catch.
- `release(caseId, reason)` removes the cuffs, and `finish(caseId)` clears the state when custody ends.
- `read()` returns phase, restraint, case ID, hold ID, officer, site, phase age, cuffed flag and pull direction.
- `subscribe(listener)` delivers the events listed above. `register(cruiserSource)` adds vehicles with secure places.

Every command returns accepted or refused with a reason. An unknown force, cause, reason or officer is refused, never ignored silently. Listeners run after the step that made the event, each inside its own error guard. A repeated command with the same case ID has no second effect.

[arrest-and-custody](../wishlist/city-systems.json) is the only wishlist item that depends directly on this one. It issues the challenge, plays its caution after `cuffed`, does its pat-down between `cuffed` and `escortStarted`, and starts transport on `seated`. Give it `hold(caseId, seconds)` to pause upright after rising for its caution and search, with a limit of 20 s. With no such call the pause is zero.

### Used

In the code on 24 December 2026 there is no `src/things/` folder for `vehicle-framework`, `third-person-camera`, `player-ragdoll-and-get-up`, `player-hit-reactions`, `break-free`, `vehicle-enter-and-exit`, `police-vehicle-fleet`, `police-response`, `arrest-and-custody` or `work-uniforms`. The first four have specs and the rest have only wishlist entries. Use the fallbacks given here until each one ships. `ctx.get` throws for a feature that is not in `requires`, and a missing required feature stops the game at startup, so add each to `requires` only in the change that starts using it.

- **player-activity-state** (built). Publish `restraint` with `sync('custody', {restraint})`. Begin the hands-up pose as a `use` action for owner `restrained-and-escorted` with `hands: 2` and `movement: 'free'`. Publish no load. `begin` fails while another action is active, so end or refuse that action first. It already allows movement for owner `custody` in `cuffed` and refuses it for every owner in `escorted`. No permission rule changes there.
- **player-controller** (built). Milestone 1 adds three things to it.
  - A restraint profile in `Profiles` in `requests.ts`, holding walk, run, `walkSpan`, `runSpan` and turn rate. It replaces the nominal gait while bound, and coating caps still apply on top by minimum. Today `bind` accepts only `locomotion-gaits` and `apply` accepts only `ice-and-snow-footing` and `wading-and-mud`. Teleports and falls clear the coatings, and they must not clear this profile. `Walker.pace` is not a substitute. `Recovery.limit()` sets it to infinity before every controller read, and a cap keeps the ordinary walk's acceleration and stick scaling.
  - A movement permit that follows restraint. The callback in `thing.ts` asks only as `walker`, which is refused while cuffed. Make it ask as `custody` when `restraint` is `cuffed`. When it is `escorted`, `can()` refuses everybody, so make it ask this service whether its current hold is active.
  - A ground motor for this owner, returning velocity and heading for each solver step, used only while `escorted`. The existing `groundMove` belongs to `jump-and-landing`, and `requestMove` needs a new token on every step. Like `groundMove`, the motor goes through the ordinary sweep and validation with a 1.8 m/s limit. Player input is read for resistance only.
- **break-free.** Give it the hold ID, officer, limb `rightArm`, class `police`, start time, raw movement direction and a release callback. It owns the effort, stamina, strength, escape time and the crime. This item never decides whether an escape succeeds. If no provider is registered, a hold cannot be broken, and the lab forces that outcome for tests.
- **vehicle-enter-and-exit** and **vehicle-framework.** When they exist, ask for a passenger entry to a named rear place, led by an officer, with hands unavailable, through the framework spec's `passages`, `access`, `reserve`, `commit` and `cancel`. The vehicle commits the seat at 1.80 s and `transport` publishes passenger support. Until then vehicles are the cars in `src/driving.ts`, `src/cabins.ts` and `src/motors.ts`, with no rear places or reservations. Milestone 4 supplies one lab cruiser with a rear leaf, one rear place and its own reservation, and plays the body motion around it.
- **character-animation** (built). Play the pair with `pairBodies`, whose two requests must both be kind `paired`, share one `start` and give targets with a `sweep` function on both bodies. Play the cuffed arms as a `held` layer on masks L and R and the hands-up pose as a `gesture` layer. A new `held` layer is refused while a `paired` layer owns the arms, so start it when the pair ends. Pose the officer after the player's final pose in the same frame. Otherwise the hand lags by up to 1.10 / 60 = 0.018 m, outside the 0.005 m limit. The arm reach limit is 0.576 m, and the officer leans 25° at the hips to stay inside it while cuffing.
- **physics-and-ragdoll** supplies sweeps, rays and the wrist joint. **player-ragdoll-and-get-up** supplies the fall. If it is absent, use `bindRig` and `knockDown`.
- **third-person-camera.** Refuse first person through its lease rules. Until it exists there is no first person to refuse.
- **perception** (built) supplies the officer's sight for the 6.0 s and 20.0 s rules. For the station officer use `station.perception.sees('unit', p)`, which tests the player's torso. That officer has a tracked pose only while `station.onFoot`. Officers added later go through `service.probe`.
- **police-vehicle-fleet** supplies cruisers with a partition and secure rear places. Until it ships, the lab uses the current utility car as a stand-in. Live play uses `noCruiser`, because a plain white utility must not pose as a police car.

### Existing code to keep, replace and move

| Existing behaviour | Change |
|---|---|
| `Response.tick` in `src/response.ts` changes `follow` to `custody` when the officer is near, the case has grounds and the player is slow | Remove that one call when this service is bound. `challenge` is issued on entering `follow`. The case moves to `custody` on `seated` or `secured`, through the same `change(c, 'custody')`, which also moves the bag to the officer and starts the receipt. While a phase other than `free` is active, the 12 s and 10 m rules that begin a search are suspended. On `resisted` or `loose` they resume with a new age of zero. |
| `Response` moves its officer during `follow` | `Response` keeps the 3.40 m/s chase until the hands reach the top. This item moves that officer from the start of the approach to release, and `Response` does not. |
| `src/main.ts` passes `detained()?'detained':'free'` in `controls.reconcile` and again in the world loop | Both would overwrite `cuffed` and `escorted`. Read one function that returns this service's restraint, or `detained` when a custody receipt is held. |
| The loop cancels cabins, cycles and satchel moves on detention, and closes the phone and clears food on first custody | Run the same code when `restraint` first leaves `free`. |
| `Custody` review, 20 s time, courier stamp escape, history and saved receipt | Keep unchanged. `arrest-and-custody` will replace them. An authorised escape there calls `finish`. |
| The officer drawn by `src/response-view.ts` | Keep the model. Skip its pose while this item owns the body. |

Bind this service to `Response` in live play only in Milestone 5. Until then live arrests stay instant, the lab issues the challenges, and "Raise hands" works live as a gesture. Before Milestone 4 a lab arrest ends as `secured` after rising, so no milestone leaves the player held with nowhere to go.

If this service and `Response` could both decide that an arrest is complete, this service decides. If a custody receipt exists, custody decides whether the player is free.

Keep `tests/custody.test.mjs`, `tests/response.test.mjs`, `tests/custody-play.mjs`, `tests/response-play.mjs`, `tools/things/player-activity-state/owners.mjs` and `src/things/player-activity-state/checks.mjs` passing. The two pure tests run without this service, so keep the instant change as the path when `Response` has no restraint service bound. `tests/custody-play.mjs` exports `replay` and is run by `node tests/response-play.mjs --custody`. It already waits for the `custody` state for up to 40 × 240 / 24 = 400 s, so the longer sequence fits. Change only steps that press keys during the arrest.

These also read restraint or custody and must keep their results: `tools/things/interaction-arbitration/check.mjs`; the features `interaction-arbitration`, `movement-test-courses`, `physics-and-ragdoll`, `held-props-and-grips`, `inventory-and-ownership`, `offscreen-city-simulation`, `messaging-backend` and `phone-network-and-numbers`; and `cabins`, `recovery`, `supply`, `repairs`, `shifts`, `learning`, `city-state` and `connections` in `src/`. No file, selector or saved key is deleted.

## Coverage

The mechanic works at every place the player can stand, outdoors and indoors, across the loaded map of Waterloo and Kitchener. It has no placed instances and needs no survey data.

There are four current road vehicle shapes: sedan, utility, hatch and sport. The ground site has two versions and the car and standing sites one each, so there are four cuffing sequences. The rules above pick the site, so none has a fixed share.

In the current game the live arrest happens only in the two incident cases near the station, at about 39 to 58 m east and 418 to 433 m north. After this item every one of those arrests uses the sequence. Other arrests appear when `police-response` and `arrest-and-custody` issue them. Allow for four pairs of cuffs visible at once, so that dropped pairs and later resident arrests fit the budget.

## Art direction

**Handcuffs.** Model a generic chain-linked pair. Each cuff has a fixed double strand, a swinging single strand with teeth, a pivot rivet, a keyhole and a lock body. When closed on the player, the inside perimeter is 175 mm, between the source's 150 and 211 mm, which gives a mean inside diameter of 175 / π = 55.7 mm. The cuffs are 51 mm apart on two links and 226 mm long overall when open. Strands are 9 mm wide and 3 mm thick, chosen. Omit the maker's name, serial number and logo.

Use the material library's `metals` material tinted to nickel, colour `#C1C5C8` as it is defined there, with roughness 0.33 and light scratches on the outside of the strands. Add no new texture, so the added texture memory is 0 MB. Vertex colour supplies darker grime around the rivet and teeth.

**Fit.** Each cuff sits 0.03 m above the hand joint on the forearm. Backs of the hands face each other and thumbs point up. The wrists stay 0.09 m apart and at least 0.02 m clear of the clothing. With a coat or a backpack, move the hands back until clear. If they need more than 0.08 m, the officer takes the backpack off first and sets it down as an owned object, using 0.60 s of extra time before `K` + 0.50.

**Bodies.** Use the existing skeleton. Check the poses on the player and on every officer body the resident model offers. Cloth creases, knee dirt and wet marks belong to clothing items. Officers wear what `work-uniforms` supplies. Until it exists, keep the current officer model.

**Budget.** Build one GLB with a reproducible Blender script in `tools/things/restrained-and-escorted/` and export it to `public/assets/things/restrained-and-escorted/`. The full pair has at most 2,400 triangles in three rigid meshes. The second level has 600 triangles and is used only when a cuff covers fewer than 12 pixels. Below 1 pixel it is not drawn. Four full pairs are 4 × 2,400 = 9,600 triangles, and 4 × 3 = 12 draw calls plus 12 for shadows, 24 in all. This is under the chosen caps for a new item in the `performance-budget` spec: 1 ms, 32 calls and 100,000 triangles on a laptop. The phone caps are 16 calls and 50,000 triangles, so on a phone instance the three meshes, and four pairs cost 3 calls plus 3 for shadows. These counts are calculated, not measured. The GLB is at most 120 KB with Meshopt compression.

Render the cuffs beside the approved player in the character animation court, at the wrist and in the hand, with the `metals` sample from the material library in the same frame.

## Milestones

```json
[
  {
    "title": "Raise hands to surrender",
    "goal": "The restraint service, its single restraint source and the QA lab work. The player raises hands under a challenge or with E, walks slowly with them up, cancels by running and turns away from the officer."
  },
  {
    "title": "Pushed to a car or the ground and cuffed",
    "goal": "An officer walks in, grips the player, picks a car, ground or standing site and closes modelled handcuffs behind the back on the stated timeline while the ordinary third-person camera keeps working."
  },
  {
    "title": "Cuffed shuffle, bad run and slipping free",
    "goal": "A loose cuffed player shuffles, runs with stumbles and falls, has no use of hands, and recovers full movement after release or after slipping the cuffs out of sight."
  },
  {
    "title": "Escort to the back seat",
    "goal": "The officer walks the player by the arm to a rear door and seats them. Resisting slows the pair, the hold connects to break-free, and a missing cruiser hands over to custody."
  },
  {
    "title": "Every arrest on the map uses the sequence",
    "goal": "The live station cases use the full sequence with reload and failure recovery. It works on all vehicle shapes, floors and streets that are loaded, inside the performance budget and with matching reduced detail."
  }
]
```

## Acceptance checks

These checks have been worked out from the code and data. None has been run.

**Setup R.** Milestone 1 delivers `walk.restraintLab` in the local QA build, on top of `walk.bodyLab`. `reset({seed, officer, vehicle, obstacles})` calls `walk.bodyLab.reset('F', seed)`, stops ordinary traffic, residents and random events, and waits for the player, field and cuffs to load. It also provides `input(time, change)`, `force(name)`, `advance(seconds)`, `wait(event, limit)`, `trace()`, `record(view)` and `dispose()`. `force` can set the phase or site, a break-free result, officer sight, a knocked-down officer, a refused pose, a missing cruiser, or a custody receipt through `response.change`. Forcing a grip first puts the officer 0.60 m behind the player. Forcing `escorting` puts the pair in the escort position. Each milestone adds the forces its checks use.

Today `walk.bodyLab` freezes the walk, sets Clear and 12:00, hides residents and the ordinary motor group, replaces `physics.bodies` and does not set the date. The new lab must therefore read `ctx.physics.bodies` afresh, show its own vehicles and supply its own animated officer. Body lab boxes are physics bodies only and block neither offers nor sight, so each obstacle also adds a `Barrier` with `physics.outdoor.box`. `Bounds` has no removal, so `dispose` marks those barriers `breached`.

Run each check as a capture-harness case with `when: "2026-12-19T12:00:00-05:00"`, `seed: 17`, `sky: "Clear"` and a 960 × 540 viewport, unless it says otherwise. `when` sets the game date and clock. Replacing `Date.now` does not. The player's feet start at **O**, 588.2 m east, 172.3 m south, −2.1355 m high, on the open pitch, facing north with yaw 0. Local positions are (east, up, south) from O. The officer starts at local (0, 0, −4) and moves at a constant 1.93 m/s in the lab. The normal view is the ordinary follow camera at yaw 0 and pitch 0.18. The wide view is a separate fixed camera at 595.2 m east, 3.8645 m up, 177.3 m south looking at (588.2, −1.1355, 170.3), with a 55° field of view. Neither recording changes the player's aim. Capture both at every named event. Time tolerance is 0.03 s, distance 0.03 m and speed 0.03 m/s.

1. Milestone 1, automatic surrender. Setup R. Issue a `complied` challenge at 0 s and give no input. The hands start at 1.00 s, reach shoulder height at 1.00 + 0.18 = 1.18 s and the top at 1.00 + 0.60 = 1.60 s. The body faces south at 1.60 + 0.80 = 2.40 s. The camera yaw stays 0. In the normal view both hands are visible above the shoulders.
2. Milestone 1, cancel. Repeat check 1 with the officer held still. Press W and Shift at 2.60 s. `resisted` is emitted once on the next simulation step, the player moves on that step, and the arms are down by 2.60 + 0.66 = 3.26 s. The player reaches 5.80 m/s. Repeat with W alone. The hands stay up and speed never exceeds 1.20 m/s.
3. Milestone 1, edge case. Setup R without a challenge and with an opaque wall 3 m high and 4 m wide at local (0, 1.5, −2). "Raise hands" is not offered. Replace it with a panel of the same size whose barriers carry the new `clear` flag and the offer appears. Move the officer to 8.1 m without a panel and it disappears. At 7.9 m it returns, and pressing E raises the hands. The reported restraint stays `free` throughout.
4. Milestone 1, restraint source. Setup R. Force `cuffed`, advance 1.00 s through the ordinary world loop, then force `escorted` and advance 1.00 s. Each value remains in `player-activity-state` for the full second. Start an ordinary custody receipt and require `detained`. End it and require `free`.
5. Milestone 2, car. Setup R with a stationary utility at local (2.5, 0, 0), yaw 0. Force grip at 0 s. Its near side is 2.5 − 0.965 = 1.535 m east, so the standing point is 1.535 − 0.55 = 0.985 m east. Arrival `S` is 0.985 / 1.40 = 0.70 s and contact is 1.00 s. The clicks come at 2.00 and 2.35 s, the lock ends at 3.15 s and the player is upright at 3.75 s. The lean equals the lean rule for the stored utility widths, 21.7° at the 0.40 m station, within 1°. No body part enters the drawn car by more than 0.01 m, and the car does not move.
6. Milestone 2, ground. Setup R with no vehicle. Force grip at 0 s with `complied`. The knees touch at 0.50 s, the chest at 1.10 s, and the clicks come at 2.10 and 2.45 s. The player is upright at 4.85 s. Repeat with `resisted` and require chest contact at 0.55 s, clicks at 1.55 and 1.90 s and upright at 4.30 s. Health does not change. The wide view shows both bodies whole at every event.
7. Milestone 2, camera and hands. During both runs in check 6 rotate the look by 0.50 rad per second from 0 to 4 s. The camera yaw changes by 2.00 rad, there is no cut, fade or letterbox, and the follow distance changes only through the ordinary collision rule. In a close recording 1.0 m behind the wrists, both cuffs surround the forearms, the wrist joints are 0.09 m apart within 0.01 m, and no arm passes through the trunk.
8. Milestone 2, edge cases. Setup R. Place a box wall at local (0, 1.0, −1.0), 4 m wide and 2 m high, so that the ground box does not fit, and use no vehicle. Standing is chosen and ends at 2.15 s after grip. Next force a break-free success 0.10 s after the first click. The second click still happens 0.35 s after the first and the player is then loose and cuffed. Force it 0.10 s before the first click and the player is free with no cuffs.
9. Milestone 3, speed. Setup R with no officer. Force `loose`. Hold W for 5.00 s from rest. Speed is 1.10 m/s after 0.30 s and distance is 1.10 × (5.00 − 0.15) = 5.34 m. Reset and hold W and Shift. Speed is 3.20 m/s after 0.30 s and distance is 3.20 × (5.00 − 0.15) = 15.52 m. The hands stay behind the back in both views, and the soles slide no more than 0.02 m during contact.
10. Milestone 3, bad running. Setup R with no officer. Force `loose`, run north for 2.00 s, then hold D and Shift without W. This is a 90° change, so one stumble starts on that step. The velocity change is √(3.20² + 1.10²) = 3.38 m/s and the braking rate is 3.20 / 0.20 = 16 m/s², so speed is at or below 1.10 m/s from 0.21 s until 0.60 s after the press. Turning again 0.80 s after it starts causes no second stumble. Reset and put a fixed box 2 m high at local (0, 1, −8). Running straight into it causes one fall. The wrists stay together, and running works again, still cuffed, once `player-activity-state` reports body `idle`. Shuffling into it causes no fall.
11. Milestone 3, no hands. Setup R with no officer. Force `loose` and try jump, primary attack, a pickup, the phone, an unlocked parked car and a bicycle from the lab. No E offer appears, `can()` gives reason `restraint` for each action, and nothing changes. Look and movement still work.
12. Milestone 3, slipping free. Setup R with no officer. Force `loose` with officer sight false and give no input. The attempt starts at 20.0 s, because the player has already been still for 1.00 s, and the hands are free at 20.0 + 2.40 = 22.40 s. Hold W and Shift and the player reaches 5.80 m/s. Repeat with W pressed at 21.0 s for 0.50 s. The attempt stops, starts again 1.00 s after release at 22.50 s and finishes at 24.90 s. Dropped cuffs rest on the ground.
13. Milestone 4, escort and seat. Setup R with the lab cruiser at local (6, 0, −4), yaw 0. Force `escorting` at 0 s. The left rear door point is local (6 − 1.61, −4 + 0.90) = (4.39, −3.10). The straight distance is √(4.39² + 3.10²) = 5.37 m, so arrival is at 5.37 / 1.10 = 4.89 s and `seated` is at 4.89 + 2.68 = 7.57 s, with a tolerance of 0.35 s for turning. The officer's palm stays within 0.005 m of its target on the arm. The normal view stays outside the vehicle. The wide view shows the head pass below the roof edge without touching it.
14. Milestone 4, resistance. Repeat check 13 and hold movement directly opposite the route from 1.00 to 3.00 s. The pair moves at 0.80 m/s for those 2.00 s, so arrival is later by 2.00 × (1.10 − 0.80) / 1.10 = 0.55 s. `break-free` receives one hold ID. Force its success at 3.50 s while Shift and the opposite key are still held. The player is loose and runs at up to 3.20 m/s without pressing the keys again.
15. Milestone 4, edge cases. Repeat check 13 with a gap 0.90 m wide between two walls halfway along the route. The officer moves behind, the pair passes, and neither body touches a wall by more than 0.01 m. Repeat with no cruiser and incident case 10 active in `Response`. The sequence ends once as `secured` and custody begins with no wait. Repeat with the officer knocked down at 2.00 s, and the player is loose.
16. Milestone 5, live case. At the station place the player at 43.05 m east, −420.62 m south, which is `path[8]` in `src/response.ts` and 4.28 m from the nearest resident, the owner in case 10. Take the height from the ground there. Through a lab control, set `response.active` to case 10, `driver` to undefined and `returning` to −1, set its `grounds` to a report of kind `assault`, and place its officer 3.00 m back along the path at (40.61, −418.90). Then call `change(c, 'follow')`. Give no input. The events appear in the stated order through `cuffed` and then `secured`, because no police vehicle exists there. The custody receipt begins once and its 20 s review runs unchanged. Record the follow camera and a wide camera 7 m east, 6 m up and 5 m south of the player. If a building hides the wide view, use the clear mirrored position 7 m west and record that.
17. Milestone 5, reload and failure. Start as in check 16. Checkpoint, reload the page at 0.10 s before the first click, 0.10 s after the second click, during the escort and while loose. The results are free, custody, custody and cuffed, the last at the ordinary starting place. For the escort and loose cases, use the lab to hold the pair in that phase before the save. Then use Setup R. Refuse the paired pose and require the standing site. Unload the cruiser during the escort and require one new choice, then `secured`. Stop and restart the module in every phase. No cuffs, layers, holds, sounds or offers are duplicated, and a late event from the old session has no effect.
18. Milestone 5, coverage. Use the lab to run grip to finish against each of the four vehicle shapes on both sides, which is 8 car runs. Then, with the lab's officer, run the live world at the Arts Quad (57.8 m east, 58.1 m south), at the station point of check 16 and in one loaded public room and one loaded stairwell chosen by the first valid floor in the room registry. Record the names of the last two places. Every run ends as `seated` or `secured`, with no body below the floor by more than 0.02 m. List any map tile that is not loaded in the current build as not tested. Do not count it as passed.
19. Milestone 5, reduced detail. Setup R with a cuffed player facing away. Place a fixed camera behind the wrists at the distance where a cuff covers 11 pixels, so that the second level is in use. Capture the second level and the full level from the same pose with the same shadows. Then do the same at 0.9 pixels with the cuffs hidden and shown. No pixel may differ by more than 2 of 255 in any sRGB channel.
20. Milestone 5, performance. Setup R at 1920 × 1080 on Ralph with four cuffed pairs in view, one of them in the check 13 escort. After loading, record 600 frames with this item on and 600 with it off, from the same pose. Use a CPU timer around this item's update and the renderer's own counters. The update takes at most 0.25 ms at the 95th percentile, a chosen limit that nobody has measured, and the item adds at most 24 draw calls and 9,600 visible triangles, or 19,200 including the shadow pass. The whole frame stays within the shared 20 ms limit at the 95th percentile, or adds at most 1 ms if the baseline already exceeds it.

## Out of scope

- Deciding to arrest, the arrest command, the caution, counsel, search, transport, booking and release belong to `arrest-and-custody`.
- Patrols, the chase, the force ladder and weapons belong to `police-response`.
- The effort needed to escape a hold, and the crime for doing so, belong to `break-free`.
- Cruisers, partitions and rear cages belong to `police-vehicle-fleet`. Ordinary car entry belongs to `vehicle-enter-and-exit`.
- Tackles belong to `shove-and-tackle`. Holding and marching other people, including cuffing residents, belongs to `grapple-and-holds` and the later police items.
- Detention by shop guards belongs to `private-security-and-bouncers`, which can request the grip and the standing site without handcuffs in its own spec.
- The gesture wheel belongs to `emotes-and-gestures`. Arrest screens belong to `knockout-and-arrest-screens`, and any such screen must wait until `seated` or `secured`.
- Uniforms, station interiors, cells and courts belong to their own items.
