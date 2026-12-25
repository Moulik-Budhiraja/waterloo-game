The spec is corrected in place at `design\specs\tabletop-and-bar-games-equipment.md`. The checker passed ("Spec ready: 10 milestones") at 9,995 words, with 30 checks and 10 milestones. Everything was traced in code; nothing was run in the game.

**Serious**
- All walls share one material, so darts could not tell drywall from brick; added `tag` (`physics-and-ragdoll/world.ts`).
- Old table barriers would block loose pieces (`world.ts`, `service.ts`).
- Darts needed a pre-step sweep, because `impact` fires after the bounce (`service.ts`).
- There is no secondary button; card controls remapped (`src/input.ts`, `interaction-arbitration/index.ts`).
- Inventory cannot take a commit per card or move, and tables exceed its 20 kg limit (`inventory-and-ownership/graph.ts`).
- The ball-dent rule could never trigger (recalculated).
- One missing model would have stopped the map (`feature-modules/index.ts`).
- Staff tidying, loans and closing events were described as existing; milestone 10 now supplies them.
- Darts pass through seated people (`physics-and-ragdoll/falls.ts`).

**Medium**
- No generic pickup exists (`held-props-and-grips/loose.ts`); grip modes are a fixed list (`profiles.ts`).
- `person-hit` could have applied damage twice (`damage-model/impacts.ts`).
- Swung paddles are separate models (`src/gestures.ts`, `src/eng-ping.ts`).
- Neighbouring foosball rods overlap (`src/west-foosball.ts`); the test's names and counts are kept (`tests/west-foosball.test.mjs`).
- `gamesLab` does not exist yet (`src/main.ts`); callers, tests and hooks lists corrected.
- Draw limit cut from 40 to 32 and a phone limit added (`design/specs/performance-budget.md`). Solver cost is marked untimed.
- Checks now use the harness `when`, `sky` and `seed`, and say what exists today.

**Low**
- Chess set mass is 840 g, not 940 g; king tipping angle is 32.3° to 32.8°.
- Dart wobble is 3.4 Hz, not 5 Hz.
- Card backs now agree at 8.
- Tremaine Park is not in the landmark register.

**NEEDS A RUNNING GAME**
- Solver cost of 64 awake pieces.
- Whether both 0.930 m foosball stands are clear in all four rooms.
- Whether the ground is flat at the fixture point (57.8, 58.1).
- Whether rebounds, slide distances and card packets settle as calculated.
- Whether detail levels match within 2 of 255.
- How the new paddle and foosball grips look in the hand.
- Whether the Arts Quad camera view is unobstructed.
