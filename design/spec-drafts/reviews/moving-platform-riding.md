`design\specs\moving-platform-riding.md` is corrected. The checker passes (5 milestones) at 9,451 words, with all 18 checks kept. I traced code and ran source functions in Node. I did not run the game.

**Serious**
- Check 13 could not pass: at pull-away, acceleration cancels part of the stop, giving one lurch. The person now appears during cruise (`src/ion.ts`). `src/main.ts` also rebuilds `shift.people` every update, so a `?qa` control is needed.
- Checks 12–14 would run on a frozen clock. They now use a `syncTime` fixture (`movement-test-courses/sites.ts`).
- A setup error stops every feature, not just this one (`feature-modules/index.ts`).
- Shoe locks ignore the ION and coach floors (`player-controller/feet.ts`).
- The pose, vehicle-sample, footstep and movement-key hooks did not exist (`src/people.ts`, `src/main.ts`, `src/sound.ts`, `player-activity-state`).
- Removing a plate loses speed on the first air solve: 4.472 becomes 4.325 m/s (`player-controller/step.ts`).

**Medium**
- The downward release threshold is 15.8 m/s², not 9.81 (`step.ts`).
- Exits omitted the braking glide. Check 9 now ends at 0.946 m (`player-controller/drive.ts`).
- Check 11's roll needs a drop of at least 0.75 m (`jump-and-landing`).
- `controllerTest.measure` refuses bodies, and its wide camera is elsewhere (`player-controller/qa.ts`).
- Coach speed must use `shift.now`, not frame time (`src/buses.ts`).
- Balance steps start one solve late, and blocked moves are refused whole (`requests.ts`).
- Escalator treads must be re-registered when they recycle (`physics-and-ragdoll`).
- Check 14 needed no transfer stage, only entry during boarding (`src/ion.ts`).

**Low**
- On-duty play has 20 ION modules and no coach (`src/main.ts`).
- Coach riders already cannot jump (`player-activity-state`).
- Four tests were missing from the list (`tests/`).
- The field slopes, so check 9's fall is 25–28 solves (`ground.bin`).
- `player-hit-reactions` is only a spec, unknown kinds are now refused, and the 2.4 ms limit is marked unmeasured.

**NEEDS A RUNNING GAME**
- Whether the field, module and terminal cameras have clear views.
- How the lean, steps, arms and shoe contact look.
- Whether the chosen thresholds feel right.
- Actual cost against 2.4 ms per batch, and the pixel comparison.
- Footstep sound in normal play.
- Whether anything unmapped blocks the plates' path.
