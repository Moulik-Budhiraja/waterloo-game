The draft is corrected in place. The checker passes ("Spec ready: 6 milestones") at 9,516 words by `wc -w`. Everything was traced in code and data; no check was run in the game.

File: `design\specs\weather-body-responses.md`

**SERIOUS**
- **Hurry:** the hook sat where stick input is unseen, and sticks past 0.91 already run. It is now keyboard-only (`player-controller/controller.ts`, `input.ts`).
- **weather-reactions:** a mid-session handover was impossible because the catalogue is fixed at startup (`main.ts`).
- **Pose bias:** it would have been skipped, or never cleaned up, on bodies without layers (`character-animation/layers.ts`).
- **Umbrella:** only a one-handed grip profile exists, with no umbrella to take or open (`held-props-and-grips/families.ts`).
- **Sun line:** no such service exists. The nearest test reaches 40 m and treats glass as wall (`environment-state/geometry.ts`, `perception/scene.ts`).
- **Mid-run changes:** harness fixtures apply once, so timed weather needed a `schedule` control (`capture-harness/thing.ts`).
- **Kitchener:** the map's street data has no street there (`campus.json`, `municipality.ts`).

**MEDIUM**
- **Breath:** the player's rate is 2.4, not 2.65, so check 4 was retimed (`character-animation/base.ts`).
- **Rain and snow:** rates come from precipitation kind and `rateMmH`. Pinned weather still applies under cover (`environment-state/service.ts`).
- **Failures:** a setup error stops every feature; frame order is now stated (`feature-modules/index.ts`, `main.ts`).
- **Residents:** at most 43 within 107 m, so the 129 m test was impossible (`crowd.ts`).
- **Hood:** the clothing spec names no hood calls, so the draft now names the hooks it needs (`clothing-layer-system.md`).
- **Check 11:** map data suggests Engineering 5 shades E at sunset (`campus.json`).

**LOW**
- `cold` now uses the built readout handle (`hud-core-readouts/index.ts`).
- Gust strength is corrected (`wind-field/field.ts`).
- "Cuffed" is now "detained" (`main.ts`).
- The `main.ts` test getter, unit tests and unbuilt-item labels were added.
- Unknown test cases now throw, and one failing listener no longer affects others (new rules).

**NEEDS A RUNNING GAME**
- Whether anything blocks the S and E cameras.
- Whether Engineering 5 really shades E, since its recorded base height leaves this uncertain.
- Whether level `1` resolves inside Engineering 5, and whether the King Street North point is usable.
- The cost of a 200 m sun line, and the frame-time baseline and limits.
- How the chosen angles, shiver, puffs, pocket hands and canopy flip look.
- Whether near and far residents match within the pixel limit.
