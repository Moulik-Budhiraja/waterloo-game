The draft at `design\specs\main-street-commercial-blocks.md` is corrected in place. The checker passed ("Spec ready: 5 milestones") at 9,991 words. All 13 acceptance checks remain. They were traced in code only; none was run.

**Serious**
- The four dependency kits have no code; shells are prebuilt offline (no such folders in `src/things`).
- Classification's commercial eras are only inferred, so they are no longer evidence (`building-classification/index.ts`).
- Nothing can hide an old building by ID today, so this item must add that (`buildings.ts`, `aerial.ts`, `city-skyline.ts`, `world-streaming/local.ts`).
- Shop buildings get one door, and shop and hall share one room (`layout.ts`, `room.ts`, `interiors.ts`).
- Locked side doors need the `authorize` callback; `grant` and `schedule` do nothing on them (`exterior-door-family/mechanism.ts`, `index.ts`).
- A setup error stops every feature, so failures are caught inside the service (`feature-modules/index.ts`).
- Uptown lies outside the boundary and cannot stream, so check 12 needs its own scene (`world-streaming/index.ts`).

**Medium**
- Existing walls are already saved damage parts, and unknown materials become masonry (`damage-model/catalogue.ts`, `parts.ts`).
- Shelter comes from drawn meshes overhead; nothing supplies icicles (`environment-state/geometry.ts`).
- Test date, 56° cameras and fault cases now follow the harness (`capture-harness/run.mjs`, `schema.mjs`).
- The fixture pad covers live shops and must be built (`campus.json`).
- Check 10 no longer demands reduced detail at the close Wide view.
- Cost limits are labelled chosen and unmeasured; `limits()` needs a calibrated session (`performance-budget/index.ts`).
- Shops under 2.60 m are flush (`storefront-kit` spec).
- Number 27 is an existing CIBC shop record (`campus.json`).
- No candidate file exists, so Milestone 5 creates it.

**Low**
- Player width is 0.60 m, not 0.58 m (`physics.ts`).
- Front brick must override the default common bond (`facade-material-palettes` spec).
- The heritage count now states its definition (`kitchener-heritage-districts/0.json` and siblings).
- Regression tests are named (`tests/`).
- `art-reference-set` has no built model.

I shortened some descriptions and reasons for chosen values to stay under the limit.

**NEEDS A RUNNING GAME**
- Look and proportion of fronts, trim and night windows.
- Stair climbing, lock and door contact, and chase camera in the narrow hall.
- Whether recesses stay dry.
- Frame time, draws, memory and shadow cost.
- Whether detail switches are visible, and whether reduced detail passes at the 202 m camera.
- Whether aerial roofs and trees stay unchanged after suppression.
