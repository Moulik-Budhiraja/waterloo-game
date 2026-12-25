The checker passed ("Spec ready: 6 milestones") at 9,670 words. I edited only `design\specs\convenience-store-interiors.md`. I traced code and built the rooms in Node; the game was not run.

**Serious** (paths under `src\`)
- **Bell:** no store door is bound to `ExteriorDoors`. Visible leaves swing for a passer-by. The bell now rings on room crossing. `things\exterior-door-family\thing.ts`, `buildings.ts`
- **Food:** `purchase` cannot sell slush or hot dogs; it gives pop or a cookie. Milestone 3 now adds recipes and a paid order method. `city-state.ts`, `things\food-and-drink-items\journal.ts`
- **Clerks:** no way exists to send one somewhere or make one look at a door. Milestone 1 now delivers both. `crowd.ts`
- **Startup:** one setup error stops every feature and the map. Unbuilt owners now connect later. `things\feature-modules\index.ts`
- **Checks:** they now use the harness's real case fields, camera angles and test providers. Frame timing moved outside it. `..\tools\things\capture-harness\schema.mjs`

**Medium**
- Sound falloff is fixed by the audio system; gain at 4 m is 0.25, not 0.364. `things\audio-system\`
- Parts always have 100 CP, and repair needs explicit calls. `things\damage-model\parts.ts`, `model.ts`
- Sales areas wrongly included closed back strips; dependent numbers recomputed. `shoproom.ts`
- Aim rank beats priority. `things\interaction-arbitration\index.ts`
- Fixtures need their own meshes after rooms render. `interiors.ts`
- New sound kinds need an explicit range. `things\perception\senses.ts`

**Low**
- University's clerk is 1 mm short of one pack, so steps first. `shops-back.ts`
- In and Out's magazine rack moved clear of a plant without collision. `city-albert-rooms.ts`
- The outside view now puts the player outdoors, and changed window words need a sign atlas rebuild. `shops-front.ts`

**NEEDS A RUNNING GAME**
- Whether all ten views frame their subjects, including the clerk through the glass and posters at night
- Mesh overlap at outside walls, the plant and counter-top equipment
- Fit of the terminals and ticket panels on existing counters
- Baseline frame time, then the 2.0 ms, triangle and draw-call limits
- Whether level-of-detail changes meet the one-code pixel limit
- How the bell sounds, and how the clerk's turn and walk look
