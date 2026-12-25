The spec checker passes ("Spec ready: 4 milestones") and the draft is 9,638 words. I corrected `design\specs\tree-silver-maple.md`. Everything was traced in code and data; nothing was run or seen.

**Serious**
- The tree framework, city inventory, fall colour and sidewalks have specs but no code; the draft now says so and orders the milestones. Proof: no code in `src/things`.
- A pinned wind disables gusts, so check 7 could not pass. `src/things/wind-field/field.ts`
- Storm risk had no usable city-wide gust, so it now uses `current()`. Same file.
- One failed setup stops every feature. `src/main.ts`
- Paired rows keep the old trunk collider, so check 5 now gives both results. `design/specs/tree-framework.md`, `src/canopy.ts`
- Falling limbs assumed one list of bodies; they now use occupancy readers. `src/main.ts`

**Medium**
- The Park player stood 0.1 m from steps, and the Street camera sat inside a tree canopy. Both moved. `public/assets/campus.json`
- Seed keys release from 2 to 9 June, not from 26 May. `src/things/seasonal-phenology`
- Checks 10 and 11 now use controls that exist or that milestone 3 delivers. `src/things/game-clock/live.ts`, `src/main.ts`
- Saves now hold lapsed leaders and storm direction, and handle corrupt records. `src/things/save-state`
- The audio system refuses unloaded sounds. `src/things/audio-system/index.ts`
- The sidewalks spec names no reader for root evidence. `design/specs/sidewalks.md`

**Low**
- Check 15's pitch exceeded the harness limit. `tools/things/capture-harness/schema.mjs`
- #d9c354 is the outer colour of only 80 percent of trees. `design/specs/fall-colour.md`
- Added the missing `silverMapleQA` getter, waits, dependencies and landing-surface tests. `src/main.ts`, `src/grass.ts`

**Not rechecked:** the city services returned nothing, so the inventory counts, 93 pairings, 26 path-side trees and crowding figures stand as drafted. The spec says so.

**Owner agreement needed:** the measured-trunk collider, the leaf-cluster turning hook and sidewalks reading the root evidence.

**NEEDS A RUNNING GAME**
- Whether every camera has a clear view
- Whether the silhouette, bark and silver flash look right
- Whether the pulse fixture works with the framework's animation time (after the framework is built)
- Drop timing, sound and resting pose
- Save size with many removed limbs
- Draw cost, frame time and image match between detail levels
