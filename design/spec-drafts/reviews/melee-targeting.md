`design/specs/melee-targeting.md` is corrected. The checker passes ("Spec ready: 5 milestones") at 9,994 words, with all 18 checks and 5 milestones kept. Everything was traced in code only; nothing was run or seen. To stay under 10,000 words I also shortened references and rationale.

**Serious**
- Any setup error stops every feature and startup; an update error releases this feature and its dependants. `stop()` stops all features (`src/things/feature-modules/index.ts`). Check 18 rewritten.
- Residents who fight cannot walk indoors, so the ring is off there (`src/encounters.ts`).
- Waiting rivals' counters never advanced, because they move only inside 1.05 m (`src/encounters.ts`).
- Checks assumed controls that do not exist. `walk.targetQA` is now fully specified, with the milestone that delivers each control (`src/main.ts`).
- Check 16 could not measure time: the harness freezes `performance.now` (`src/things/capture-harness/browser.mjs`).
- Fixtures cannot move the player over 0.1 m, and key X is refused (`tools/things/capture-harness/schema.mjs`).

**Medium**
- Punch yaw is fixed at the press, touch is tested before sorting, and `clearStrike` is private (`src/connections.ts`).
- Camera geometry ignored pitch and the live lens. ψ is now 17.97 degrees, and the near zoom settles at 3.20 m, not 2.95 (`src/camera.ts`).
- The body does not turn without movement input (`src/things/player-controller/drive.ts`). The circling figures are recalculated, including the slide after release.
- The 0.64 s immunity applies only to the unbound damage model (`src/encounters.ts`, `src/things/damage-model/body.ts`).
- Check 13 started two rivals too close together; R2 now starts at +30 degrees.

**Low**
- `catalog.ts` is a stub; features are found by folder (`tools/things/feature-modules/catalog.mjs`).
- The caption feature adds the direction itself (`src/things/subtitles-and-captions/`).
- The audio service throws on repeated keys (`src/things/audio-system/index.ts`).
- There is no gamepad code, and touch turns 1.42 times as far per pixel (`src/input.ts`).

**NEEDS A RUNNING GAME**
- Whether `arena()` finds clear, level ground at each place, and whether view W is unobstructed.
- Whether hands touch at 0.95 m, so that blows land.
- A Kitchener place that loads with at least three residents drawn.
- Whether three rivals settle into the ring with real steering.
- The feature's real time cost.
- The feel of the flick, camera and circling, and whether the shoulder draw and breath read clearly.
