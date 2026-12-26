# Camera feel: sprint, impacts, landings and shake

## Summary

The follow camera reacts a little to what happens to the player's body. In a sprint it widens and sinks. It kicks for about a tenth of a second when a punch lands or is taken, and dips on a hard landing. It leans with a moving bus and trembles when a heavy truck passes within a few metres. One comfort setting scales everything to 100%, 40% or nothing, and the device's reduced-motion setting always means nothing. No effect ever changes where the player aims, steers, punches or throws.

## References

I could not run the game, play video or search the web while writing this spec. Everything said about the present game was read in its source code and not seen running. I opened the web pages below on 24 December 2026 unless another date is given. "Counted" means an earlier spec in this project decoded the clip and counted its frames. Every number without a source here is marked "chosen", and check 5 asks a person with the running game to compare the main ones with footage.

- [Xbox Accessibility Guideline 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117), updated 2 December 2026. It says to avoid camera shake and camera bobbing or give an option to turn them off, and to avoid repeated side-to-side or up-and-down movement. It shows Halo Infinite with screen shake on a scale from 0 to 100%, and Cyberpunk 2077 with a level for "additive camera motions". This is the basis of the single setting and of having no walking bob.
- [Game Accessibility Guidelines on camera and controller movement](https://gameaccessibilityguidelines.com/avoid-or-provide-option-to-disable-any-difference-between-controller-movement-and-camera-movement/), undated. It names camera shakes, tilting and changes of view without the player's input as problems that can stop people playing, and asks for an option to turn them off.
- [GTA V camera shake names](https://raw.githubusercontent.com/citizenfx/natives/master/CAM/ShakeGameplayCam.md), Cfx.re native reference, undated. The game has separate named shakes, each with an intensity, for vehicles at speed, road vibration, high falls, explosions, drunkenness and weapon recoil. It shows that the benchmark game treats these as separate small effects. It gives no sizes or times.
- [Camera Shakes in Unreal Engine](https://dev.epicgames.com/documentation/en-us/unreal-engine/camera-shakes-in-unreal-engine), version 5.9. It describes full strength inside an inner radius, nothing beyond an outer one, fade-in and fade-out times, and a "single instance" option that restarts a shake instead of stacking a second. The truck shake uses all four ideas.
- [Juicing Your Cameras With Math](https://www.gdcvault.com/play/1023557/Math-for-Game-Programmers-Juicing), Squirrel Eiserloh, GDC 2016. I could open only the overview, which covers smoothed motion and camera shake. No number here comes from it.
- [Red Dead Redemption 2 wall flinch](https://media.tenor.com/oLmB5OHKgBwAAAAM/john-marston-rdr2.gif), 3 February 2021, counted in [player-hit-reactions](player-hit-reactions.md): peak at 0.10 s and reset by 0.40 s. That clip shows a body and not a camera. It is why a kick here is over sooner than the body's reaction.
- [GTA V landing](https://media.tenor.com/y11zXiakEZYAAAAM/landing-super-jump.gif), 18 June 2019, counted in [jump-and-landing](jump-and-landing.md): 0.20 s from touch to the lowest pose, at 10 frames a second. The dip here reaches its lowest point at the same time.
- [GTA V parkour](https://media.tenor.com/ivKyA2ALZx4AAAAM/parkour-gta5.gif), 21 May 2022, counted in the same spec: 0.40 s of recovery. The dip here returns in 0.30 to 0.50 s.

Current game, read at revision 89bf1f55: `src/camera.ts` (`Chase.tick`), `src/main.ts` (`update`, `render`, `travel`, `go`), `src/connections.ts` (`resolveStrike`), `src/encounters.ts` (`strike`, `damage`, `step`), `src/buses.ts` (`site.route13`), `src/ion.ts`, `src/transit.ts`, `src/traffic.ts`, `src/map-settings.ts`, `src/things/jump-and-landing/`, `src/things/damage-model/`, `src/things/game-clock/`, `src/things/feature-modules/` and `src/things/capture-harness/`.

## Player experience

1. The player holds Shift and W on an open path. Over about half a second the view widens and the camera sinks, so the ground rushes by and the student stands taller against the sky. When they let go it settles back in under a second.
2. A jab lands on a chin. The picture nudges once, to the left for a right hand and to the right for a left hand. A miss gives nothing, so the player can feel the difference with the sound off.
3. Someone punches back. The view kicks away from the blow, a little harder than for the player's own hits, and returns at once.
4. The player drops from a 3 m wall. The camera follows them down, sinks a hand's width past its usual height as the knees bend, then rises. Stepping off a kerb does nothing.
5. The player stands in a bus as it pulls away. The view tips up slightly, trembles with the road, then nods forward as the bus brakes.
6. A garbage truck passes at 50 km/h beside the kerb. The picture shivers while the truck is alongside and stops soon after it has gone.
7. A player who gets motion sick opens the settings, picks Off under "Camera movement effects", and none of this happens again. The game plays the same.

## Behaviour and numbers

All sizes below are for the Full setting. They are multiplied by the comfort scale `c`. All times are simulation seconds from the update in which the event is reported. Heights are in metres and turns in degrees. "Pixels" means a picture 540 pixels high with a 55° field and the usual 4.85 m arm, where 1° of turn is 9.05 pixels and 0.10 m at the player is 10.7 pixels.

### Two kinds of movement

**Lift and field.** `lift` moves both the point the camera turns around and the point it looks at up or down by the same amount, so the viewing direction does not change. The horizon stays still and the player moves up in the picture when the camera sinks. `field` adds to the vertical field of view. Both go in before the camera's wall and ceiling checks, so those checks still apply to the final eye position.

**Turn.** `turn` is a small yaw, pitch and roll about the eye. It is added to the drawn camera at the very end of the update and taken off again at the start of the next. The eye does not move, and the near plane is only 0.052 m away, so a 2° turn moves its corners by under 3 mm and needs no new wall test. The camera's stored yaw and pitch, the aim direction, prompts, punches, throws and steering all use the view without the turn.

Lift and field are part of the clean view, as the running rise and widening are today. Prompts are tested through that lens. A punch aimed by touch also turns the tapped point into a direction with the lens's field, so the tap still matches the picture. A mouse punch goes straight along the stored yaw at every field.

| Limit | Value | Reason |
|---|---|---|
| Lift, all sources added | −0.30 to 0 m | Chosen. The turning point never falls below 1.08 m (`1.38 − 0.30`), still above the waist |
| Field, all sources added | 0 to 6° | Chosen. The widest case is 68 + 5 + 7 + 6 = 86°, indoors in portrait with a short arm, inside the 35° to 95° limit in [third-person-camera](third-person-camera.md) |
| Turn, `√(yaw² + pitch² + roll²)` | 2.0° | Chosen. It fits the largest hit kick, 1.8°, with a little sway. If the sum is larger, all three are scaled down together |

### Sprint

Today a run raises the camera by 0.06 m and widens the field by 4°. The wish is for it to drop, so this item replaces both.

- `running` is the existing 0 to 1 value, 0 at 2.3 m/s and 1 at 5.4 m/s. Its rise of 0.06 m becomes 0 at every comfort setting. Its widening stays at 4° and is now multiplied by `c`.
- `w` is the sprint weight. Its target is `T = smooth(0.84, 0.97, v ÷ vtop)`, where `v` is the walker's ground speed `p.speed`, `vtop` is the fastest speed in the gait profile in use, and `smooth` is the project's `t²(3 − 2t)` step.
- `w` moves towards `T` by `(T − w) × (1 − e^(−k·dt))`, with `k` = 6 per second going up and 4 going down (chosen: 95% is reached in 0.50 s and lost in 0.75 s, so a turn on the spot does not flicker).
- The sprint adds `lift = −0.14 × w` and `field = 2 × w` (both chosen).

`vtop` ignores every temporary cap. If it followed an injury's cap or an empty stamina meter, a limping or jogging player would count as sprinting.

Today Shift gives the only fast speed, 5.8 m/s (`legacy.run` in `src/things/player-controller/drive.ts`), so `vtop` is 5.8. The effect starts at 4.87 m/s and is full at 5.63. When `locomotion-gaits` adds a run of 5.8 m/s and a sprint of 7 m/s, `vtop` is 7. The effect then starts at 5.88 m/s and is full at 6.79, so a plain run gives exactly 0 and only a sprint sinks the camera. A walk (1.93 m/s) and a jog (3 m/s) always give 0.

When stamina runs out, `sprint-and-stamina` drops the player to a jog and the effect fades by itself. This item never reads the meter to decide.

| | Standing | Sprint, Full | Sprint, Reduced | Sprint, Off |
|---|---|---|---|---|
| Field | 55° | 61° (`55 + 4 + 2`) | 57.4° (`55 + 1.6 + 0.8`) | 55° |
| Height of the turning point | 1.38 m | 1.24 m | 1.324 m | 1.38 m |
| Player's height in the picture | 192 px | 170 px | 183 px | 192 px |

From a standing start on level ground, with today's constant gain of 5.8 m/s in 0.30 s, stepped at 60 updates a second:

| Time from the key | 0.20 s | 0.30 s | 0.50 s | 1.00 s |
|---|---|---|---|---|
| Speed | 3.87 m/s | 5.80 | 5.80 | 5.80 |
| `w` | 0 | 0.20 | 0.76 | 0.99 |

After the keys are released the player stops in 0.20 s, and `w` is 0.70 at 0.10 s, 0.31 at 0.30 s and 0.02 at 1.00 s.

There is no walking or running bob. The wish does not ask for one, both accessibility sources advise against repeated up-and-down movement, and [exertion-feedback](exertion-feedback.md) already adds a tired bob with its own setting. That spec says that a bob for a rested player belongs here. The answer is none.

### Punches landed

One kick per stroke, on the update where `resolveStrike` marks the stroke connected. A miss, a swing at the air or a second contact in the same stroke gives none. Today a stroke can connect with a resident in `crowd.selected`, or with a world, solid, car or home surface that the damage model knows. A dog or other animal cannot be punched yet, and will use the first row when it can be.

| Contact | Size | Yaw | Pitch down |
|---|---|---|---|
| Ordinary punch on a person | 0.40° (3.6 px) | 0.32° | 0.24° |
| Punch on a wall, car or other solid | 0.50° | 0.40° | 0.30° |
| Heavy or charged punch, once `melee-punching` reports one | 0.70° (6.3 px) | 0.56° | 0.42° |

A right hand (styles 0 and 2) turns the view left and a left hand (styles 1 and 3) turns it right. The split is 0.8 and 0.6 of the size, so the two together give the size exactly. The kick rises along `smooth` for 40 ms and returns along `smooth` for 100 ms, so it ends at 140 ms. A solid surface feels harder than a body, so it kicks more. All sizes and times are chosen. They stay below the kick for a punch taken, so the player can tell the two apart.

At 60 updates a second the drawn share is 0, 0.38, 0.93, 0.97, 0.83, 0.60, 0.35 and 0.14, then 0.01 and 0. The next stroke starts at 0.48 s, so two of the player's own kicks never overlap.

### Punches taken

[player-hit-reactions](player-hit-reactions.md) owns these sizes, times and directions. This item draws them and applies the comfort scale. The values are repeated here so both can be tested:

| Reaction | Size | Pixels |
|---|---|---|
| Flinch: 1 to 24 damage points from the front | 0.6° | 5.4 |
| Stagger: 25 to 29, or from behind, or a shove or kick | 1.2° | 10.9 |
| Knocked down: 30 or more, or any blow that leaves the body down | 1.8° | 16.3 |

The peak is 50 ms after contact for a punch, 75 for a kick, 25 for a thrown object, 100 for a bite, 125 for a shove and 150 for a car. The kick is over at twice that time. A blow from the front lifts the view, one from behind dips it, and one from the right turns it left. There is no roll.

**Until that item is built** this one listens to the damage model's `resolved` events. It acts only when the target is the player, `loss` is above 0, the event carries a real contact direction, and the cause is `counter`, `bite`, `fist`, `shove`, `kick`, `runningPunch` or `charged`. `counter` matters most, because `src/encounters.ts` reports every punch from a resident under that name and never as `fist`. Counters and bites are the only two of these that reach the player today, and both carry the direction from the attacker to the player. The size comes from `dose` and the table above. Cars, thrown objects and falls all arrive as `impact`, so they give no kick until player-hit-reactions can tell them apart. An event with the default direction (1, 0, 0) at point (0, 0, 0), a landing, a slip or hunger gives no kick.

The damage model calls its listeners while a change is being committed and refuses writes from them, and a slow listener would delay every blow in the city. So this listener only copies the event's direction, dose and state into a waiting slot. The feature's next `update`, which runs in the same game update, starts the kick. When player-hit-reactions calls `claimTaken()`, this listener stops for good, so a blow never kicks twice.

**When kicks meet.** Kicks replace each other and never add. A new kick starts from whatever turn the old one has at that moment: the old value fades by `1 − smooth(t ÷ rise)` while the new one grows, so the turn never exceeds the larger of the two and never jumps. A landed punch reported while a taken kick is active is ignored. A taken kick always replaces a landed one.

### Landings

The dip uses the `landingResolved` event of [jump-and-landing](jump-and-landing.md), which already sorts landings by height and speed.

| Outcome | When | Dip | Return |
|---|---|---|---|
| `soft` | Drop under 0.75 m, including a jump on level ground | 0 | none |
| `crouch` | Up to 3 m | 0.05 m | 0.30 s |
| `roll` | A roll was performed | 0.08 m | 0.50 s |
| `hard` | 3 m or more at 7 m/s or faster | 0.16 m | 0.50 s |
| `injury` | 9 to 12 m | 0.20 m | 0.50 s |
| `down` | The body falls | 0 | none, because the camera already follows the falling body |

The dip goes down along `smooth` for 0.20 s, the time of the body's deepest knee bend, and returns along `smooth`. Sizes and return times are chosen. The largest dip is shallower than the drop of the body, so the player stays in the picture.

The camera already trails a falling player, because its base height follows with a rate of 16 per second. After a 3.2 m drop the player lands at 10.06 m/s (`√(31.6 × 3.2)`) and the camera is still about 0.4 m high. The two movements add up. Stepped at 60 updates a second, the camera's height above its resting place is as follows. The first three columns depend on where in an update the foot touches and can differ by up to 0.10 m. The others hold within 0.005 m.

| Time from touch | 0 | 0.05 s | 0.10 s | 0.20 s | 0.25 s | 0.40 s | 0.60 s | 0.70 s |
|---|---|---|---|---|---|---|---|---|
| 1.5 m drop, `crouch` | +0.257 | +0.108 | +0.027 | −0.040 | −0.042 | −0.013 | 0 | 0 |
| 3.2 m drop, `hard` | +0.400 | +0.155 | +0.001 | −0.144 | −0.148 | −0.103 | −0.017 | 0 |

So a hard landing sinks 0.148 m past the resting height, about 16 pixels, at 0.25 s, and a crouch sinks 4 pixels. A second landing during a dip starts from the present value, in the same way as a kick.

The player controller stops the player at once on a `hard`, `roll`, `injury` or `down` landing. The sprint weight therefore fades at 4 per second while the dip grows, and the 4° widening of the run ends on that update, as it does today. A hard landing at full sprint is lowest at about 0.20 s with `−0.14 × e^(−0.8) − 0.16 = −0.22 m`.

### Moving buses and trains

The view leans the way a standing passenger would. It needs the vehicle's horizontal velocity and works out the rest.

1. Take the change of velocity over the update, divided by `dt`, and smooth it with a 0.10 s time constant. This is the acceleration `a`. If one update implies more than 8 m/s² or the clock has jumped, use 0 for that update. An ION train that meets an obstruction sets its speed to 0 within one update, so that stop gives no lean.
2. The passenger feels `f = −a`. Let `h` be the view's level forward direction and `r` its level right.
3. The wanted turn is 0.35° of downward pitch for each m/s² of `f · h`, limited to 0.5°, and 0.45° of clockwise roll for each m/s² of `f · r`, limited to 0.8° (chosen).
4. The turn follows that target as a spring of 1.1 Hz with damping 0.55 (chosen: one small overshoot and then still).
5. Road tremble adds roll of `0.25° × min(1, speed ÷ 6) × (0.6 sin(2π·0.8t) + 0.4 sin(2π·1.3t + 1))`, with half as much in pitch from the same formula with 2 added to both phases. It is 0 when the vehicle stands still.

The coach has a trap for step 1. Its position is a function of the transit clock `shift.now`, and the game clock advances in whole milliseconds. At 60 updates a second its steps are 16 or 17 ms, so dividing the change of position by `dt` gives a false jitter of about 13 m/s² at full speed. The 8 m/s² rule would then throw away most real samples. Divide the coach's change of position by the change of `shift.now` instead. If that clock did not move, the velocity is 0. An ION train reports its speed directly and has no such trap.

After step 4 the leaning turn is limited to 0.9° in total. Because step 3 uses the view's directions, looking forward on a braking bus nods the view and looking sideways rolls it. A left turn throws the passenger right, so the view rolls clockwise.

Trains run on smooth rail, so all of this is multiplied by 0.4 aboard an ION train (chosen). An ION train gaining 1.118 m/s² gives 0.16° of pitch. A seated passenger gets 0.6 of the standing values (chosen, because the seat holds them).

| Case, facing forward | Result |
|---|---|
| Route 13 coach leaving, 23 m in 10 s, up to 1.135 m/s² and 3.61 m/s | View tips up, most at 0.65 s (0.43°, 3.9 px), 0.30° at 2.5 s, level at 5 s, then 0.26° down at 7.5 s and 0.40° at 10 s. Level again by 11 s. Tremble up to 0.15° of roll |
| City bus braking at 1.2 m/s² | 0.42° down while it brakes, 0.46° at the first overshoot |
| Emergency stop at 3 m/s² | The target would be 1.05° and stops at the 0.5° limit |
| Bus turning left at 6 m/s round a 15 m radius, 2.4 m/s² | The target would be 1.08° of roll and stops at 0.8° |

The spring's target is limited, not its output, so an overshoot may pass a limit by up to 13%, but never the total of 0.9°.

Cars, cycles and the player's own driving give 0. `driving-controls-and-camera` owns those views.

### Heavy vehicles passing close

A road vehicle of 4,500 kg or more shakes the view of a player who is on foot and outdoors. Trucks, garbage trucks, fire engines and full-size buses qualify. The limit is chosen to leave out cars, pickups and vans. ION trains are left out (chosen, because they pass each platform all day and the shake would tire people).

Strength is `0.35° × M × S × G`:

- `M = √(mass ÷ 15,000 kg)`, held between 0.5 and 1.2. A 7,500 kg box truck gives 0.71, a 13,000 kg bus 0.93, and 21,600 kg or more 1.2.
- `S = smooth(3, 14, speed in m/s)`. It is 0 at walking pace, 0.48 at 30 km/h, 0.83 at 40 and 1.00 at 50.
- `G = 1 − smooth(1.5, 6, gap in metres)`. The gap is the level distance from the player's centre to the nearest edge of the vehicle's box. It is 1 at 1.5 m or less, 0.50 at 3.75 m and 0 from 6 m.

Vehicles more than 3 m above or below the player's feet give 0, so a truck on a bridge does nothing. The strength rises with a time constant of 0.08 s and falls with 0.25 s. With several vehicles only the strongest counts. They never add.

The shake is roll of `strength × (0.6 sin(2π·7t) + 0.4 sin(2π·11t + 1.3))` and pitch of half that size with 2 added to both phases. `t` is the simulation clock, so a repeated run gives the same picture. If an update is longer than 0.04 s the 11 Hz part is left out, because it could not be drawn properly. All values are chosen.

A 15,000 kg truck 9 m long that passes at 50 km/h with a gap of 1.5 m starts the shake when its bumper is 5.8 m away. The strength is about 0.33° when the bumper reaches the player, stays between that and 0.35° for the 0.65 s that the truck is alongside, and falls below 0.05° 0.73 s after the tail has gone. With a gap of 3 m it peaks at 0.26° and with 4.5 m at 0.09°. At 30 km/h and 1.5 m it peaks at 0.17°.

The roads have only four car bodies today, of 1,150 to 1,980 kg, and no single car can exceed 2,435 kg after its own variation (`src/road-contact.ts`). Until trucks exist this effect is proved with a test vehicle and is never seen in normal play.

### Shakes from other items

`shake({strength, seconds, rise, fall, source})` offers the same tremble to other items, for example `explosions-and-blasts`. Strength is at most 1.5° (chosen). The largest of all shakes and the truck strength is used, not the sum. This item has no use of its own for it.

### Comfort setting

There is one row in the settings that open from the paused map. Today these are the page behind `#cc-open`, headed Accessibility, which `subtitles-and-captions` owns.

| Text | English | French |
|---|---|---|
| Row | Camera movement effects | Effets de mouvement de caméra |
| Help line | Sprint, hits, landings, buses and passing trucks | Sprint, coups, atterrissages, autobus et camions |
| Values | Full, Reduced, Off | Complets, Réduits, Désactivés |

`c` is 1, 0.4 or 0. Full is the default. The value 0.4 is chosen because it keeps a hard landing visible at 6 pixels while a jab falls below 2. When the device asks for reduced motion, `c` is 0 whatever the row says, and the help line says "Off because this device reduces motion" ("Désactivés, car cet appareil réduit les mouvements"). A Reduce motion row in the game, once [settings-menu](settings-menu.md) has one, decides in place of the device.

A change moves `c` to its new value evenly over 0.15 s of simulation time, so the picture does not jump. The game stands still while the map is open, so the change is seen after the map closes. The choice is saved for the device and not with a game slot. An unknown saved value counts as Full. A French speaker who knows game settings must check the wording.

## States and edge cases

| Situation | What happens |
|---|---|
| Aim mode is active | All turns are 0, so the crosshair and the aim agree. Lift and field follow the aim camera's own rules |
| Phone, map, settings, a conversation close view, photo mode, a story scene or any other exclusive view | Turns become 0 on that update. Kicks and dips end and do not resume later |
| Game paused | The clock stops. The present offset stays until play goes on or a view above opens |
| Chase views that exist today: a close look at a display (`chase.detail`), the lawn game (`chase.lawn`), a table (`chase.table`), an open book (`life.reading`), the dish return, the elevator panel | The same. None of these calls `quiet` today, so this item reads them itself, as described under Interfaces |
| Driving the Route 30 bus on duty, or the scripted car trip in `src/fleet-world.ts` | All effects are 0. Duty replaces the camera, and the trip hides the player |
| Ground pages are still loading, so `session.supported` stops the update | The world stands still and the last turn stays drawn |
| Page hidden, long stall, clock skip or rest | All movement is cleared. Events more than 0.25 s old when they arrive are ignored |
| Fast travel, `go`, respawn, new game | The turn is removed before the flight copies the camera. All weights start at 0 |
| Player is knocked down or falls as a body | The kick plays once. Sprint, dip and truck shake go to 0 and the existing fall camera has control |
| Swimming, climbing, mantling | Lift, field and shake target 0. A taken kick still plays |
| Player enters a car or cycle | Everything fades at the falling rates. No new effect starts, not even from a truck |
| Player steps off a bus | The spring's target becomes 0 and it settles to within 0.05° in about 0.7 s |
| Bus holds still in the middle of a ride | Lean and tremble are 0 |
| Indoors | Sprint, kicks and dips work. Truck shake is 0 |
| Arm shortened by a wall | Lift is multiplied by `smooth(0.7, 1.7, arm)` using the last update's arm, so the camera does not sink behind the backpack. At 1.7 m or more it is full |
| Low ceiling, stairs, steep bank | The existing checks run after the lift. They win |
| Sprint into a wall | Ground speed falls to 0, so the view recovers at 4 per second |
| Punch lands and is answered on the same update | Only the taken kick is shown |
| Two blows on the same update | The larger one. If they are equal, the first in the damage model's order |
| Hard landing at the end of a sprint | About −0.22 m in play, because the player stops at the touch. An injury landing gives −0.26. Only forced test input keeps `w` at 1, and it is held at −0.30 |
| Input held or released during an effect | No effect. Nothing here waits for or blocks input |
| A number is missing or not finite | That effect counts as 0 for the update and one warning is written for each source |
| The item stops, or its update throws | The drawn camera gets its clean view back. The 0.06 m rise and the 4° widening of today return. An error in `update` stops only this feature and the ones that require it |
| Setup throws | The feature host stops every feature and the game does not start. So setup must not throw for a bad save, a missing carrier or a missing settings page. It logs one warning and runs without that part |

Low frame rates only change how often the curves are sampled. Kicks are evaluated by their age and not stepped, so a picture is never drawn with more than the full size. At 30 updates a second a landed kick still shows 0.93 of its size. At 10 it shows 0.35, and a taken punch can be missed altogether. The springs are stepped in parts of at most 1/240 s.

On foot the player's movement is solved inside the feature host, and the camera is placed after it in the same update. When the player is seated, swimming, climbing or in a vehicle, `Chase.tick` runs before the feature host, so lift and field are one update late. Both are 0 or fading there, so this cannot be seen. The turn is never late.

Nothing here is drawn at reduced detail or at a distance, and residents have no camera, so no comparison of near and far is needed.

## Interfaces

All code goes in `src/things/camera-feel-effects/`, and its test tool in `tools/things/camera-feel-effects/`. The feature requires `player-controller`, `jump-and-landing`, `damage-model`, `ui-framework`, `subtitles-and-captions` and `localized-text-system`. A service can be read only from a feature in this list. A name in `requires` that does not exist stops every feature, so add a name such as `player-hit-reactions` only when it is built. Read the trains and the coach's clock through `links.get(ctx.city)?.transit` from `src/things/game-clock/thing.ts`, as `perception` does, and the coach's position from `route13` in `src/terminal-plan.ts`.

The feature declares `scope: 'device'`, `version: 1` and the data `{level: 'full' | 'reduced' | 'off'}`. Its `accepts` must allow any text as `level` and setup must turn an unknown one into Full. If `accepts` refused it, the store would protect the old record and silently drop every later choice.

### What it offers

| Call | For |
|---|---|
| `offsets()` | `{lift, field, turn: {yaw, pitch, roll}, scale}` for this update. Read only |
| `landed({hand, heavy, solid})` | One landed punch or kick |
| `taken({size, away, peakMs})` | One taken blow. `away` is a level world direction |
| `claimTaken()` | Player-hit-reactions takes over the taken kick. Returns a release |
| `shake(...)` | Other items, as above. Returns a stop |
| `setCarrier(read)` | The owner of rides supplies `{id, kind: 'bus' or 'train', velocity, seated}` or nothing |
| `setHeavy(read)` | The owner of vehicles supplies up to eight heavy vehicles within 30 m: `{id, mass, half size, position, yaw, speed}` |
| `quiet(owner, on)` | An exclusive view asks for no movement. Nothing calls it today |

`shake`, `landed` and `taken` reject an unknown field value or a number that is not finite with one console warning for each caller. They never ignore it silently.

### Changes to existing code

- `src/camera.ts`. `Chase` gets one optional field, `feel`, with `lift`, `field`, `clean()` and `present()`. Setup fills it and cleanup empties it. In `Chase.tick` the turning height `y` takes `−0.06 × running` out and adds the lift. The look target needs care, or the view would tilt. `focus` already contains `y` by the share `1 − smooth(0.7, 3.8, d)`, so add only `lift × smooth(0.7, 3.8, d)` to it. The swimming target is separate, and lift is 0 there. That method already has a local value called `lift` for seated views, so use another name. `normal` uses `4 × c × running + 2 × w × c` in place of `4 × running`. The table view and `lawn` view keep their own field. With no `feel` the numbers of today are used, so the many unit tests that build a `Chase` alone do not change.
- `src/main.ts`. A pair of calls, `clean()` and `present()`, surrounds the drawn turn. `clean()` runs first in `update`, before `Aerial.stream` in `travel`, and in `go`. `present()` runs after the last `controls.arbitration.present` in `update` and again before each of its three early returns: the laboratory, the wait for ground (`session.supported`) and the isolated test branch. Prompts, trees and residents have then used the clean view. `render` draws the sky and detail with the turned camera, which is right because that is the picture. `present()` ends with `camera.updateMatrixWorld()`, because `Chase.tick` has already done that for the clean view.
- `src/main.ts` also passes `present()` one flag that is true during duty (`run`), the dish return (`dishDrop.playing`), the car trip (`fleet.moving`) and the elevator panel (`lift.visible`), which a feature cannot see. The feature reads `chase.detail.blend`, `chase.lawn`, `chase.table` and `city.life.reading?.opened` itself. While an item is handed over, `Chase.tick` multiplies the lift by `1 − blend` of its own orbit. The `walk` object gets a getter for `feelTest` beside `jumpTest`, filled through a `WeakMap` in the same way.
- `src/connections.ts`. One line beside `s.connected = true` in `resolveStrike` calls `landed` with the hand, `!((s.style ?? 0) % 2)` for the right, and with `solid` true when `target` is undefined. The isolated laboratories never reach that line, so real contacts can be tested only in the live game.
- `src/map-settings.ts` holds one section today, the Audio page, and a second call to `section` throws. A section is a button and a page with open, cancel and command functions. There are no rows yet. [damage-feedback-overlays](damage-feedback-overlays.md) and exertion-feedback plan the same change: an ordered list of sections with sound first. Whichever is built first makes it and the others join. `back`, `current`, `takeSection` and `settingsCommand` must then handle the whole list. The six texts join `src/things/localized-text-system/messages.ts`. When settings-menu exists the row registers there, and `control-and-comfort-options` may move it but must keep the saved value.

### Other items

| Item | Relation |
|---|---|
| `third-person-camera` (dependency, specified, not built) | Lift and field go through its `submitFrame(owner, serial, values)`, last in the order base, group, aim, effects, before safety. It keeps the rise of 0.06 m and the 4° in its own spec. This item sends −0.06 and `4c − 4` to replace them. The turn stays outside, after safety. "Final ray" in that spec means the ray before the turn. If it is not built, use the changes to `Chase.tick` above |
| `sprint-and-stamina` (dependency, no spec yet) | The drop to a jog. The new top speed comes from `locomotion-gaits`, through the player controller's `bindGaits` profile. If neither is built, `vtop` is 5.8 |
| `player-hit-reactions` | Calls `claimTaken` and `taken` in place of its own drawing code. Its rule of zero under reduced motion is kept by `c` |
| `melee-punching`, `kicks` | Call `landed`, with `heavy` for charged blows |
| `moving-platform-riding` | Calls `setCarrier`. Until then a small reader takes the boarded train's speed and direction from `transit.trains`, and the change of position of `route13` over the change of `shift.now` while `shift.aboard` is set. The train's heading vector is `dir × (cos a, −sin a)` from its pose |
| `vehicle-framework` and the truck items | Call `setHeavy` with mass and size. Until then the reader returns an empty list |
| `exertion-feedback` | Its tired bob runs inside `Chase.tick` and keeps its own setting. The two do not scale each other |
| `damage-feedback-overlays` | Its hit marker must match the drawn camera within 0.5°, so its callback moves after `present()` |
| `stumble-and-balance`, `vehicle-impacts-with-street-objects`, `explosions-and-blasts` | May call `shake`. None is needed here |
| `aim-mode`, `photo-mode`, scenes | Call `quiet` |
| `gamepad-support` | Owns rumble. It may read `offsets().scale` but this item sends no rumble |

No wishlist item depends on this one.

### Tests affected

Unit tests that build a `Chase` alone keep today's numbers. Five scripts in the running game both read the camera and hold Shift: `tests/play.mjs`, `tests/return-view.mjs`, and the `check.mjs` of `damage-model`, `jump-and-landing` and `ui-framework` under `tools/things/`. Run them before and after, and correct only the values that the rise and widening explain. Under reduced motion `c` is 0, and then a run has 0.06 m less height and 4° less field than today. Tests must read the view after `clean()` when they compare aim. Recording cameras are set after `update` and are not touched.

### Test control

`walk.feelTest` exists only with `?qa` on a local address, like the other test controls. It offers `level(name)`, `device(true, false or null)` for reduced motion, `landed`, `taken`, `landing(outcome)`, `carrier(points, kind)` with a list of time and velocity, `heavy(list)`, `trace()` with one row per update, `cost(count, now)` with the real clock passed in, `fault(name)` and `clear()`. The first milestone delivers `level`, `device`, `trace`, `fault`, `clear` and a `taken` that sets a turn directly. Each later milestone adds its own calls. Nothing set here is saved, so every value is gone after a reload. `heavy` also draws a plain grey box of the stated size, so the pass can be seen. It is not collidable and is removed by `clear()`.

## Coverage

**The player.** Every way the player moves is listed in the table of states. The player is the only person with a camera, so residents, animals and vehicles are not changed.

**The map.** Sprint, kicks and landings work wherever the player can walk, indoors and out. The final milestone samples 200 walkable places with seed 138, at least 40 of them indoors, plus stairs, a tunnel, a bridge, a bus stop and a train platform.

**Vehicles.** The route 13 coach at the University of Waterloo terminal is the only bus that carries the player as a passenger today, and ION trains are the only other ride. The Route 30 bus on duty is driven by the player and gives 0. City buses gain the sway when `setCarrier` reports them. Heavy vehicles gain the shake when `setHeavy` reports them. There is no list of vehicle names here, so a new truck needs no change to this item.

**Every part of the wish.** Widens slightly and drops lower when sprinting: milestone 1. Turned down or off by a comfort setting: milestone 1, and checked again for each effect. Kicks on punches landed or taken: milestone 2. Dips on hard landings: milestone 3. Sways on a moving bus: milestone 4. Shakes when a truck passes close: milestone 5. All small: the table of limits.

## Art direction

- The movement should feel like a person carrying the camera on their shoulders, not like a machine. A viewer should notice when an effect is missing and not when it is there.
- The player must stay whole in the picture in every effect, and an attacker in reach must stay in view.
- No motion blur, edge darkening, colour split, speed lines or zoom pulses. Those would make the effects feel larger than they are and belong to no part of the wish.
- Roll is used only for buses, trains and trucks, where the ground itself moves. Fists and landings never tilt the horizon.
- Kicks are quick and end still. There is no ringing after a punch.
- There are no models, textures or sounds. Impact and truck sounds belong to their own items and set most of the weight.

## Milestones

```json
[
  {"title":"The camera widens and sinks in a sprint, with a comfort setting","goal":"Replace the running rise and widening with the sprint framing, add the clean and present calls, the saved Full, Reduced and Off row in English and French, reduced motion, and the test control."},
  {"title":"The view kicks when a punch lands or is taken","goal":"Draw one small kick per connected punch and a stronger one per blow taken, in the right direction, with replacement rules, the interim damage listener and its handover to player-hit-reactions."},
  {"title":"The camera dips on hard landings","goal":"Lower the view with the knees for crouch, roll, hard and injury landings, join it to the existing fall lag and the sprint, and keep level jumps still."},
  {"title":"The view sways on a moving bus","goal":"Lean the view with the acceleration of the route 13 coach and ION trains, add road tremble, and offer the carrier connection to later buses."},
  {"title":"Trucks shake the view, and every effect works together everywhere","goal":"Add the heavy vehicle shake and its connection, then prove the limits, interruptions, all places on the map, comfort levels and cost with every effect present."}
]
```

## Acceptance checks

Nothing below has been run. The expected numbers come from the formulas above and from reading the code. A person or agent with the running game must do every check.

**Setup.** Milestone 1 delivers `tools/things/camera-feel-effects/check.mjs`, modelled on `tools/things/player-controller/check.mjs`. It runs on Ralph at 960 × 540 and 60 updates a second. Before the page loads it saves the real clock as `wallClock` and installs the capture harness's `prime` with `when: '2026-06-16T12:00:00-04:00'`, `seed: 138` and `sky: 'Clear'`, and it answers `/conditions` with the same instant. Replacing `Date.now` alone does not set the game's date. Call `walk.freeze()`, then step with `__take.advance(1)`, `(2)` and so on, which moves the date, the timers and one update of 1/60 s. `prime` also pins the time of day, so the coach cannot leave under it (see check 14). The harness's own `run.mjs` cannot run these checks, because it cannot call `feelTest` and stops on a reload.

Time 0 is the update that first reads the key or reports the event. Unless stated, emulate `reducedMotion: 'no-preference'`, because `reduce` would hide everything. Wait for named events such as `landingResolved`, never for a fixed delay. "The difference" means the player camera in a run at Full minus the same run at Off, with the same inputs. The runs differ in nothing else, so it equals the offset.

- **F** is the Waterloo Park field from `walk.controllerTest.reset('F')`: feet (588.2, −2.1355, 172.3), yaw 0, pitch 0.18. The marked pitch in `src/park-plan.ts` reaches at least 34 m north of it, and the longest sprint here covers 29 m. **Live F** is the same place through `walk.go(588.2, 172.3, 0, 0.18)`, without the laboratory.
- **Wide F** is a recording camera at (595.2, 3.8645, 177.3) looking at (588.2, −1.1355, 170.3) with a 55° field. Set it on the live canvas. Do not use `record()` of `controllerTest` or `jumpTest` for the player's view, because both force the field to 55° and would hide this item.
- **Quad** is `walk.go(45.899, 42.648, 5.341593, 0.22)` with Alex, resident 100064, 0.83 m in front. Use `when: '2026-10-06T13:00:00-04:00'` and seed 713, the conditions in which the damage-model checks found him. Fail the setup if `walk.crowd.selected` lacks him. As in those checks, set `crowd.find` to an empty function and delete each selected resident's `route`, so nobody walks off. Its wide camera is at (53.57, 10.54, 49.16) looking at (46.57, 6.54, 42.16) with a 72° field.

### Milestone 1

1. **Milestone 1, normal view.** At F hold Shift and W for 3 s, then release. The field is 60.5° at 0.50 s and 61.0° at 2 s, within 0.2°. The turning point is 0.106 m below standing height at 0.50 s (`0.14 × 0.758`) and 0.140 m at 2 s, within 0.005 m. One second after release the field is within 0.1° of 55° and the height within 0.004 m. The view direction differs from the Off run by less than 0.001° throughout.
2. **Milestone 1, wide view.** Repeat check 1 from Wide F with the player camera's path drawn as a line. The path sinks and rises once with no step or wobble. Then walk without Shift. The path is level, and `w` is exactly 0.
3. **Milestone 1, comfort setting.** Opening the map stops the sprint, so test in two parts. First sprint at F for 2 s and call `feelTest.level` with Reduced, Off and Full, 1 s apart. The field reaches 57.4°, 55° and 61° within 0.17 s of each change, within 0.1°, and never moves by more than 1° in one update. Then open the map, choose Reduced in the row, close it and sprint. The field is 57.4°. Turn on device reduced motion. The field is 55° and the help line changes in both languages. Reload. The row keeps its value. Put `level: 'loud'` in the saved record and reload. The row shows Full and nothing throws. Choose Off and reload. The row shows Off, which proves that the bad record did not block saving.
4. **Milestone 1, edge cases.** (a) In a page without `prime`, because the flight needs a running clock, sprint at Live F for 2 s, force a turn with `feelTest.taken` and start fast travel before the next update. The first camera of the flight equals the clean camera within 0.0001 m and 0.001°. (b) In a live room corner turn until `chase.arm` reads about 0.7, 1.2 and 2.0 m with `w` held at 1. No wall is cut open and the backpack never covers the player's view more than in the Off run. (c) Use `fault('update')` in a sprint. The next picture is upright and the running rise and widening of today are back.
5. **Milestone 1, comparison with footage.** Find and save dated clips of a sprint start, a punch landed and taken, a landing from about 3 m, and a bus ride or truck pass in GTA V or Red Dead Redemption 2. State the source and frame rate. Count frames from the event to the largest camera movement and to rest, and measure the size as a share of picture height. Put them beside this game's 60 updates a second recordings. If a time differs by more than 40% or a size by more than half, change the chosen value and record why. If no usable clip exists for one of them, say so in the submission. Later milestones reuse this record.

### Milestone 2

6. **Milestone 2, normal view.** At the Quad press the left mouse button at 0 and 0.6 s with the pointer at the centre. Alex's resolve is 0.567 and his stamina 5 (`character(100064)`), so he fights back until the fourth hit. His first answer cannot touch before `0.133 + 0.55 + 0.3 × 0.567 + 0.08 = 0.93 s`, and the second contact comes by 0.92 s and sets his wait back to the start. Each connected stroke gives one kick starting on the update of its contact, which lies between 0.133 and 0.32 s of the stroke. The largest drawn turn is 0.39° (`0.40 × 0.97`), within 0.02°, at 0.05 s, and it is 0 from 0.15 s. A stroke with the right hand goes left and one with the left hand goes right. Turn round and punch the air three times. The turn stays exactly 0.
7. **Milestone 2, blow taken, wide view.** From check 6 stand still until Alex's counter lands, 0.80 to 0.99 s after the second contact, and record both cameras. If he misses, wait for his next attempt. The event has cause `counter`, and health goes from 100 to 80. The kick has a size of 0.60° at 0.05 s and 0 at 0.10 s, within 0.02°, and lifts the view by at least 0.55°. Its yaw matches the event's direction, because Alex may not be exactly ahead. The wide view shows the touch on the update at which the kick's age is 0. The turn is first visible one update later. Then use `feelTest.taken` for sizes 0.6, 1.2 and 1.8° from eight directions. A blow from the right turns the view left, one from behind dips it, and roll is 0 in all 24.
8. **Milestone 2, aim is unchanged.** At Live F give the player a coffee as `tests/fleet-play.mjs` does (`walk.city.state.purchase('coffee')`, `walk.life.product = 'coffee'`, `walk.life.portions = 3`). Press T at the peak of a forced 1.8° kick. In a second run with empty hands, click at the centre with the mouse at that peak. Compare with runs at Off. The launch direction and speed, the punch's yaw, the player's heading and the stored camera yaw and pitch are identical to 0.00001.
9. **Milestone 2, edge cases.** Force a landed kick 0.03 s after a taken one. The taken curve does not change. Force a taken 0.6° kick 0.04 s after a 1.2° one. The turn never exceeds 1.2° and never moves by more than 1° in one update at 60 a second. Send a damage event for a slip and one `counter` with no point or normal, which gets the default direction. Neither kicks. Call `claimTaken()` and repeat check 7. The interim listener gives nothing, and one call to `taken` gives one kick. At Reduced the sizes are 0.4 times as large, and at Off they are 0.

### Milestone 3

10. **Milestone 3, normal view.** Use `walk.jumpTest.reset('F', [], undefined, true)` and `.release(3.2)`, a little above the 3 m boundary so rounding cannot change the outcome. The last argument matters. Without it the laboratory moves the camera by a fixed 1/120 s in every update, so the fall lag would be wrong at 60 updates a second. The fall lasts 0.64 s (`√(2 × 3.2 ÷ 15.8)`). From `landingResolved` with outcome `hard`, the difference in height is −0.080 m at 0.10 s, −0.160 at 0.20 s, −0.080 at 0.45 s and 0 at 0.70 s, within 0.006 m. The camera itself is lowest between 0.22 and 0.27 s, 0.148 m below rest, within 0.015 m. The viewing direction does not change. Repeat with `.signal({speed: 5.8})` and W and Shift held through the fall. The player stops at the touch and the lift is −0.22 m at 0.20 s, within 0.02 m.
11. **Milestone 3, wide view.** Record releases from 0.5, 1.5, 3.2 and 9.5 m side by side in Wide F with the camera's path drawn. Outcomes are soft, crouch, hard and injury, and the last takes health from 100 to 70. The top of the 9.5 m fall is above this picture, but every landing is inside it. Differences at the lowest point are 0, 0.05, 0.16 and 0.20 m, within 0.006 m. The camera's lowest moment and the deepest knee bend are within 0.10 s of each other.
12. **Milestone 3, edge cases.** Jump on level ground ten times. The difference is exactly 0. Sprint at F and force `landing('injury')`, which leaves the player running, so `w` stays at 1. The lift stops at −0.300 m. Force a second hard landing 0.10 s after the first. The height has no step above 0.05 m in one update. Force `landing('hard')` in the live game under the lowest walkable ceiling that `physics.soffit` reports and on a stair. The lens stays inside the room.

### Milestone 4

13. **Milestone 4, normal view.** At F stand still, view along the bus, and feed `carrier` the coach's speed `3.61 sin(πt ÷ 10)` for 10 s, with road tremble left out of the trace column. Pitch is 0.40° up at 0.5 s, 0.43° up at 0.65 s, 0.30° up at 2.5 s, 0.26° down at 7.5 s and 0.40° down at 10 s, within 0.03°. It is within 0.01° of 0 at 11 s. Tremble reaches 0.15° of roll near 5 s and is 0 at the stop.
14. **Milestone 4, the real coach, wide view.** The coach follows the game's clock, so the `free` case of `tests/route13-play.mjs` depends on the computer's time and `prime` holds the coach still. Open the game without `prime` at `?qa&ion=coach`. Any `ion` value starts the transit clock at 28,760 s and moves it with each update. Step to 29,780 s, use `walk.go(87.29, -447.01, -2.653)`, which is the last point of that test's walk, and hold W for 1.05 s from 29,787 s as it does. Fail the setup unless `walk.transit.shift.aboard` is 4235941. The coach leaves at 29,820 s. No ticket is needed for that. From 29,815 s step at 60 updates a second, stand facing the front and record the player camera and a recording camera 12 m to the side of the coach. The view agrees with check 13 within 0.05°, and no sample is refused by the 8 m/s² rule. The player's feet do not slide on the floor, and the stop is comfortable to watch.
15. **Milestone 4, directions.** With `carrier` give a stop at 1.2 m/s² while the view faces forward, right, back and left. Facing forward it pitches down. Facing right it rolls counter-clockwise, because the pull is then towards the left of the view. Facing back it pitches up. Facing left it rolls clockwise. The sizes are 0.42° for pitch and 0.54° for roll, within 0.03° after the first second. In a left turn at 2.4 m/s² facing forward, roll is clockwise and never above 0.9°.
16. **Milestone 4, edge cases.** Feed a jump of 40 m in one update. Nothing moves. Remove the carrier in the middle of an emergency stop. The view is within 0.05° of level after 0.7 s and stays there. With the page of check 14, ride an ION train from one station to the next, boarding as `tests/route13-play.mjs` does. Lean pitch stays under 0.20°, and roll with tremble under 0.46° (`0.4 × (0.8 × 1.13 + 0.25)`). Sit down on the coach. The lean is 0.6 times as large. Repeat check 13 at Off. All turns are 0.

### Milestone 5

17. **Milestone 5, normal view.** At F stand still and send a 15,000 kg box, 9 m long and 2.55 m wide, past at 13.9 m/s with a gap of 1.5 m. The strength in the trace is 0 until the gap is under 6 m, which is when the front is 5.8 m short of the player. It is 0.33° when the front is level with the player, within 0.02°, stays between that and 0.35° while alongside, and is under 0.05° within 0.8 s of the tail passing. Drawn roll never exceeds 0.35°. It must be felt and must not hide the box's outline.
18. **Milestone 5, wide view.** Repeat with gaps of 3, 4.5 and 6 m in Wide F. The strengths peak at 0.26°, 0.09° and 0, within 0.01°. A 7,500 kg box at 8.33 m/s and 1.5 m gives 0.12° (`0.35 × 0.707 × 0.477 = 0.118`). Two boxes together, one on each side, give no more than the stronger one alone.
19. **Milestone 5, what must not shake.** Test a 4,400 kg vehicle, a parked 15,000 kg one, one at 3 m/s, one 4 m higher on a bridge, one passing while the player is indoors and one while the player rides the coach. Each gives exactly 0. Then watch ordinary traffic at a live kerb for 60 s. The result is 0, because no heavy vehicle drives there yet.
20. **Milestone 5, all together.** At F force `w` at 1, a hard landing, a 1.8° taken kick and a truck at 1.5 m on the same update. In a second run use a carrier turning at 2.4 m/s² in place of the truck, because a rider feels no truck. Lift stays at or above −0.30 m, field adds at most 6° and turn stays at or below 2.0° in every update. The player's head and feet remain in the picture. Repeat at Reduced and at Off. At Off all three are 0.
21. **Milestone 5, interruptions.** Go through every row of the table of states with each effect active. List rows whose owner is not built as "not run". No row leaves a turn, lift or field 1 s after it ends. No old kick plays when a view closes. After stopping and restarting the feature host 20 times there is one listener of each kind.
22. **Milestone 5, places.** `tools/things/camera-feel-effects/places.mjs` visits 200 walkable places with seed 138, at least 40 indoors, plus the stairs, tunnel, bridge, bus stop and platform named under Coverage. At eight headings each it holds `w` at 1 with a hard dip. The eye is never inside a wall, floor or ceiling, and the near plane cuts nothing that it does not cut at Off. View ten of them by eye.
23. **Milestone 5, comfort.** Replay a scripted 10 minutes at Full with 20 sprints, 20 punches landed, 10 taken, ten 3.2 m drops and one coach ride. On foot the turn is above 0.5° in under 2% of updates and is exactly 0 between events, and lift and field return to 0 after each sprint. If two people who do not know the item are available, each plays 10 minutes. Neither reports nausea, and both can say when they were hit. If one feels sick, lower the values that caused it and repeat. If nobody is available, write "not tried by players" in the submission.
24. **Milestone 5, performance.** Pass `wallClock` to `feelTest.cost`, because `prime` holds `performance.now` still. No cost has been measured yet, so report the value found. With all five effects active and eight heavy vehicles reported, 10,000 updates of this item take on average at most 0.05 ms each on Ralph (chosen, 0.3% of a 16.7 ms frame). It draws nothing in normal play and creates no objects per update. A 60 s sprint at the Quad with the item on and off has median frame times within 0.2 ms.

## Out of scope

- The sprint itself, stamina, gaits and speeds: `sprint-and-stamina` and `locomotion-gaits`.
- The follow camera's distance, collision, shoulder side, sensitivity and the field-of-view slider: `third-person-camera` and `control-and-comfort-options`.
- How the body reacts to a blow, and the size of the taken kick: `player-hit-reactions`. Charged punches and hit-stop: `melee-punching`.
- Red edges, damage arrows, hit markers and screen blur: `damage-feedback-overlays`.
- Tired camera bob and aim wobble: `exertion-feedback`. Drunk or dizzy sway: `impairment-effects`.
- The camera in cars and on cycles, including speed shake and crash shake: `driving-controls-and-camera`.
- The rider's own stagger, grip and footing on a bus: `moving-platform-riding`.
- Weapon recoil, explosion sizes and controller rumble: `shooting-and-gunplay`, `explosions-and-blasts` and `gamepad-support`.
- The trucks and buses that will use the shake and sway: `vehicle-framework` and the vehicle items.
