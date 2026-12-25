The checker passed ("Spec ready: 8 milestones"). `wc -w` gives 9,969. All 28 checks remain. Everything was traced in code; nothing was run in the game.

Corrected: `design\specs\engineering-3.md`. Proof paths below are under `src\`.

**Serious**
- Laboratory doors are fixed mesh with no hinge record and cannot open. Added a glazed door mode and split colliders (`measured.ts`).
- The roof slab runs under the raised structures roof, and walls stop at 4.083 m. Both must change (`eng-three-shell.ts`, `eng-three.ts`).
- Room geometry cannot wait for `plan.json`, so the plan is now a bundled module. All four floors load together (`interiors.ts`).
- A setup error stops every feature, and one feature cannot be stopped alone (`things/feature-modules/index.ts`, `main.ts`).
- No resident fills posts. The item draws its own figures, which cannot be talked to.
- Perception treats indoor glass as wall, so the machinist rule is now the item's own test (`things/perception/scene.ts`).
- No power, alarm or lockdown service exists; only test controls trigger these.

**Medium**
- Holidays come from game-clock; the timetable is not ready (`things/game-clock/calendar.ts`, `things/uw-course-timetable/release.ts`).
- Repairs need clock-driven steps, current revisions and replacement flags. Panes need `removable` (`things/damage-model/parts.ts`, `model.ts`).
- One hall's baked light cannot be dimmed.
- Check 13's camera missed a weld table, and the stair 2131 sign was hidden by a wall (`..\public\assets\assembly.json`).
- Harness waits omitted `fonts`, and times with seconds need `clockQA.pin` (`..\tools\things\capture-harness\schema.mjs`).
- Unbuilt items were described as available.

**Low**
- The hydraulics roof is 10.035 m, not 9.726 m.
- The hatch has notice sheets, not a clipboard (`eng-three-halls.ts`).
- Audio fades must be stepped by the feature (`things/audio-system/index.ts`).
- Corrected file and test lists.
- My simpler region count gave 10/121/52/20, against the draft's 12/120/52/20. Milestone 1 now saves the list.
- Shortened prose to fit the limit.

**NEEDS A RUNNING GAME**
- Views, framing and glass appearance at every check pose, including the new check 13 angles and the outside camera in check 25.
- Whether raised ceilings, the cut roof and the rebaked lightmap show gaps or leaks.
- Sound through walls and panes, fades and loop quality.
- Baseline frame time and E3 loading time, then this item's added cost.
- Walking the routes, and sign readability.
- Whether pane openings pass a ball but not the player.
- Damage surviving a save and reload in test mode.
