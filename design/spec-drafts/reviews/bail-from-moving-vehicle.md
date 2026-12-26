The checker passed ("Spec ready: 6 milestones") at 9,941 words. Everything below was traced in code and map data. No check was run and no place was seen.

**Serious**
- When the car is released, `Falls` treats the player as standing inside it and knocks them down: `falls.ts`.
- One frame would show no student: `main.ts`.
- A late E release with both sides blocked leaves E dead: `interaction-arbitration/index.ts`.
- The progress ring doesn't exist, and the prompt label freezes during a hold: `lift.ts`, `main.ts`.
- A setup failure stops every feature, so today's brake offer doesn't survive it: `feature-modules/index.ts`.
- `requestMove` can't move the dive, and only `JumpFlight` can start a roll: `controller.ts`, `flight.ts`.
- Features can't reach `Cabins`: `main.ts`.
- Knocked-out players get up with 25 health: `falls.ts`, `damage-model/model.ts`.
- Reloads don't restore position, and stolen traffic cars vanish: `main.ts`, `cars.ts`.

**Medium**
- Runaways wouldn't save when they stop: `cars.ts`.
- Only one stored car can have an open door: `motors.ts`. I chose a limit of four.
- Built-in tyres cancel slopes: `wheels.ts`.
- Weather doesn't change body friction: `impulses.ts`.
- Only Silver Lake is swimmable: `physics.ts`.
- Sight stops at 40 m and 55° to each side, so the pursuer now starts 25 m behind: `senses.ts`.
- `waterloo.set` doesn't set the date; checks now use the `when` and `seed` case fields, as `check.mjs` does.
- The controls the checks need don't exist yet; setup now says so, and holds speed until commit.
- I rewrote the checks for:
  - frame rate, walls, platform and lake
  - pursuers, passengers and restarts
  - five runaways and cost
- The spec now says what each milestone leaves playable.

**Low**
- The door sweep has three points up to 1.49 m, not two up to 1.27 m: `driving.ts`.
- Release pose exceeded the thigh limit: `articulation.ts`.
- Readers of `drive.car` were listed wrongly (source search).
- The "dead stop" is really 13.2 m/s² braking: `wheels.ts`.
- The electric car stops in 105 m, not 106; the ice slowdown takes 1.3 s, not 1.4 (recalculated).

**NEEDS A RUNNING GAME**
- How the dive, roll and tumble look, including gaps to the car and door
- Real slide distance, number of turns, and whether the brace holds
- Ground material actually loaded at LOT and RUN
- Behaviour of the platform, lake and mid-dive crash fixtures
- Camera blend and prompt fit at 390 px
- Frame time, solver cost and draw counts
- Dive timing against GTA V footage (needs someone with video)
