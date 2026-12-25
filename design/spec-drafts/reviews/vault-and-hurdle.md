The spec at `design\specs\vault-and-hurdle.md` is corrected, and the checker passed: "Spec ready: 5 milestones". It is 9,972 words, so there is almost no room to add more. Everything was traced in code or computed from collision data; nothing was run in the game.

**Serious**
- Climbing blocks movement and Space, so the speed and second-press rules need a new `mantleInput` intent (`src/input.ts`).
- Site M could not work: the partner rail 2.1 m away stops the landing. Its start, yaw, height, steps and landing are replaced (`src/site.ts`, collision data).
- W alone gives 1.93 m/s, so checks now hold W and Shift (player-controller).
- Held Space could grab a ledge before the vault is asked (`step.ts`).
- The handover must start the airborne layer and suppress a false `gripAccepted` (`jump-and-landing/flight.ts`).
- Lab boxes have no obstacle record, so the test control must supply one (`jump-and-landing/qa.ts`).

**Medium**
- Clips cannot lower the pelvis, and arm masks can stop a held item (`life.ts`, `layers.ts`).
- Two-handed items lose their pose while climbing (`held-props-and-grips/orders.ts`).
- Staging can repeat, so events wait for the commit (`controller.ts`).
- Buffered presses survive only soft landings (`controller.ts`).
- No fence breaks today; the fixture supplies the break.
- Water, map-edge and support refusals were missing (`sweep.ts`, `step.ts`).
- Bridge rails were overcounted: 7, not 34.
- Setup now covers the clock, conditions and exact placement (`tools/things/jump-and-landing/check.mjs`).

**Low**
- Sound call, gains and surfaces (sound engine).
- Wrong bench line and browser path; missing `player.mantle` readers.
- Landing distances recomputed. Cost and memory limits are labelled as chosen, not measured.

**Not verified:** car hood heights and regions, parked-car counts, and coverage counts other than bridge rails.

**NEEDS A RUNNING GAME**
- Whether the chosen timings match Fortnite footage.
- Whether poses, palms and clothing stay clear of the tops.
- Whether foliage blocks the wide views.
- Real solving cost and index memory.
- How the plant sounds in the mix.
