The draft is corrected in place, and the spec checker passes ("Spec ready: 8 milestones"). It is 9,985 words and still has 22 checks. I only traced code and data; no acceptance check has been run.

Paths are under the project folder; the spec is `design\specs\eating-and-drinking-actions.md`.

**Serious**
- About 200 meals would fill the browser save, so other people's meals are now unsaved "ambient" meals: `src\things\food-and-drink-items\journal.ts`, run in Node with a stand-in Three.js.
- A second arm layer is refused while Grips holds the arm: `src\things\held-props-and-grips\index.ts`.
- `discard` accepts only the holder and owner, so tidy pickup needs a new `collect` verb: `journal.ts`.
- Seated residents walking to a bin would appear twice, and walkers would snap back afterwards: `src\crowd.ts`.
- One `setup` error stops every feature: `src\things\feature-modules\index.ts`.
- The pizza table overlapped the player and resident 100064, and the picnic was within about 2 m of paving. Both moved: `src\crowd.ts`, `public\assets\campus.json`.

**Medium**
- Harness cases have no temperature or wind field and fix cameras at 56 degrees: `src\things\capture-harness\`. The test control now handles both, using `src\things\environment-state\service.ts`.
- The crowd draws at most 43 or 26 residents, so budgets were recomputed: `src\crowd.ts`.
- Hunger relief takes whole minutes only: `src\things\resident-model\index.ts`.
- Residents cannot slow while sipping: `src\crowd.ts`.
- `WasteStations` saves nothing, and capacity is never enforced: `src\waste-stations.ts`, `journal.ts`.
- `live.ts` and `draw.ts` also use `city.meals`, which the draft missed: `src\things\food-and-drink-items\`.
- The player has no cancel button, and Discard works only in rooms: `src\life.ts`, `bins.ts`.

**Low**
- Pocket limits: `src\things\inventory-and-ownership\graph.ts`.
- Grip events were listed as methods: `held-props-and-grips\index.ts`.
- The varied bite interval is 11.4 to 21.2 s, and its spread is narrower than the study's (arithmetic).

**NEEDS A RUNNING GAME**
- Hand, mouth and utensil fit, and how the motion looks
- Ground slope at (36, 52)
- Camera sight lines, including the tree near check 16's camera
- The real route from the south campus tables to the bin
- Frame time, draw calls and triangles
- Save size and write time in a browser
- Visible changes at detail-switch distances
- Carrel widths on Dana Porter level 7
