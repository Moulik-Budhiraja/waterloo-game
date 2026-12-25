The draft is corrected in place in `design\specs\car-dealerships.md`. The checker passes ("Spec ready: 7 milestones"). The spec is 9,998 words with all 24 checks. To stay under the limit I shortened references, art notes and street lists. Everything was traced in code; no check was run.

**Serious**
- `Driving.operable` is already owned by the damage model and is read on every driving frame (`damage-model/world.ts`, `driving.ts`).
- `canDrive` refuses entry inside rooms, so the showroom exit was impossible (`connections.ts`).
- "Get in car" ignores locked cars (`main.ts`).
- Theft is recorded on entry, with a receipt even when unseen (`connections.ts`, `city-state.ts`).
- Outdoor staff could not be talked to or be witnesses (`crowd.ts`).
- Car keys not starting `x/z/` are deleted from the save (`physics-and-ragdoll/cars.ts`).
- Fixture N's test floor does not exist, and its `walk.go` lands on campus (`capture-harness/thing.ts`, `main.ts`).
- No incoming-call display exists (`phone-network-and-numbers/routing.ts`).
- Unbuilt services cannot go in `requires` (`feature-modules/index.ts`).

**Medium**
- 48 is a fine in dollars, not a weight (`city-state.ts`).
- Impact car mass is now 1,480 kg, giving 3.23 m/s and a 1.06 m slide (`road-contact.ts`).
- Clock skips are refused in a car (`game-clock/live.ts`).
- Check 4's position was inside the neighbouring car's space; it now uses the end car (`driving.ts`).
- The showroom door now lines up with the lane, at depth 8.75 m (draft geometry).
- `bindCloth` does not suit pennants (`wind-field/cloth.ts`).
- Car models change at 43 m, and full pools skip cars (`motors.ts`).
- Nothing prices vehicle damage (`damage-model`); charges now use `economy` invoices.
- Runtime cars need damage registration (`damage-model/world.ts`).
- Timing must run outside the harness; limits are labelled chosen, not timed.

**Low**
- The Mat's Auto viewpoint moved to (344, −1211), because a tree stood nearly in line (`campus.json`).
- Pilot ground is 7.50 to 8.07 m (`ground.bin`), and two mapped aisles cross it (`campus.json`).
- Added built services, regression tests, unknown-id refusals and listener rules.

**NEEDS A RUNNING GAME**
- Whether Mat's Auto and its row are clearly visible from the new viewpoint, and whether the row is on pavement (this also needs an aerial image).
- Whether generated cars stand on pilot U.
- Whether wheels stay level crossing from showroom to yard, and whether the door detects the car and reverses.
- Office slide, pennant breaking and chain behaviour in the physics solver.
- Whether staff actually see a theft at the 10 m line.
- Baseline frame time, draws and triangles.
