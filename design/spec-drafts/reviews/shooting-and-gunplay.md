The checker passed ("Spec ready: 7 milestones", exit 0) and the word count is 9,999. All 24 checks remain. They were traced in code only; none was run.

Edited: `design\specs\shooting-and-gunplay.md`. Proof paths below are relative to `src\` unless noted.

**Serious**
- Five unbuilt dependencies were called built, including the third-person camera and fight-or-flight; each now has a fallback (no folders in `things\`).
- The camera overwrites outside values, so an `aim` hook was added (`camera.ts`).
- Rays include the shooter and cannot tell glass from brick (`things\physics-and-ragdoll\service.ts`).
- Pistol fire would have demolished walls (`things\damage-model\parts.ts`).
- Seated and distant people cannot be hit; a `target` provider was added (`crowd.ts`).
- `emit` cannot name witnesses; `prepare` and `commit` can (`things\perception\index.ts`).
- Fines need witnesses who saw the act and the face (`city-state.ts`).
- One failed feature stops startup, so the failure cases were rewritten (`things\feature-modules\index.ts`).
- The only officer is unarmed and cannot be hit; stand-ins were specified (`response.ts`).

**Medium**
- Gun-in-hand, activity and click-offer rules were wrong (`main.ts`, `things\player-activity-state\index.ts`, `things\interaction-arbitration`).
- `crowd.flee` moves only people already walking a route (`crowd.ts`).
- Standing bodies refuse pushes (`things\physics-and-ragdoll\service.ts`).
- The harness lacks G and blur, and fixes wide views at 56° (`tools\things\capture-harness\schema.mjs`, from the repo root).
- Checks 12, 18, 21, 22 and 23 could not be set up or measured as written, so they were rewritten.

**Low**
- Doors have no damage part (`things\damage-model\parts.ts`).
- Audio delay is in seconds (`things\audio-system\index.ts`).
- Snow adds hearing cost (`things\perception\senses.ts`).
- Test paths were wrong (`tests\`, from the repo root).
- Time and draw limits are now labelled chosen, not measured.

**NEEDS A RUNNING GAME**
- Frame cost of long rays, and of perception for a shot heard over 512 m
- Baseline and limits in check 23
- How the aim camera looks and clips near walls
- Free firing lines at Place P, Lester Street, Waterloo Park and the east side
- Whether the 0.90 m arcade shot fires or reads `blocked`
- Whether guided residents and officers move and look right
- Whether navigation gives a `drive` route from 45 Columbia Street East
- Reference clip frame counts (these need video playback, not the game)
