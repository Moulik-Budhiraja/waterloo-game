The spec is corrected in place. The checker passes ("Spec ready: 7 milestones"), at 9,977 words. All 21 checks and 7 milestones remain. Everything was traced in code; nothing was run in the game.

**Serious**
- Solver skips two immovable bodies, so a driven coach never registers against a standing player: `solver.ts`
- Player's movement capsule still hits the old car box; added `passVehicle`: `player-controller/safety.ts`
- Shift coach cannot hit the player, who is always inside it: `shift.ts`
- Route 13 coach is one 23 m pull-out peaking at 3.61 m/s, not 9 m/s; milestone 5 and checks 13–14 redesigned: `buses.ts`
- Pushes were never billed: `damage-model/impacts.ts`
- Hood roll had no working hand-over: `jump-and-landing/flight.ts`, `player-controller/step.ts`
- Braking is capped at 5.12 m/s², not 8: `cars.ts`, `traffic.ts`
- Extra parts would break the road fast path and hit curbs: `space.ts`
- One failed setup stops every feature and the map: `feature-modules/index.ts`
- Existing car lab could not run the checks: `car-lab.ts`

**Medium**
- Test date and clock now use capture case fields; check 21 runs live: capture harness
- Checks 6, 12 and 18 could not pass as written: `traffic.ts`
- No hazard lights: `motors.ts`
- `Driver` has no nerve, stolen or impaired fields, and traffic cannot reverse: `traffic.ts`
- Car masses vary: `road-contact.ts`
- Players standing aboard were not excluded: `falls.ts`
- Strikes must rebind when the lab replaces the physics service: `bodyLab.reset`
- Six unbuilt services were described as existing: `src/things`

**Low**
- Animals share group `actor`: `damage-model/animals.ts`
- Panel-name mapping unnecessary: `damage-model/world.ts`
- Test 10 hits a resident: `falls.test.mjs`
- `chassis()` caller list was incomplete: `audit.ts`
- Unconfirmed parked-car count removed: `site.ts`
- Space plus a direction can start a ledge grab: `step.ts`

**NEEDS A RUNNING GAME**
- What a slow car does to a standing player today (the code suggests a shove below about 2.4 m/s and a dead stop above)
- Whether solver peaks and labels hold with the player controller and real car inertia
- Whether ground 2 m and 10 m ahead of the route 13 coach is clear on foot, and how its return jump looks
- Whether the hood roll looks right and stays out of the glass
- LOT, SIDE, WIDE and RUN-200 views
- Performance cost, never measured
