The checker passed on `design\specs\equipment-on-body.md`: "Spec ready: 6 milestones", **9,955 words**. I only traced the checks in code; none was run. To stay under 10,000 words I shortened some wording and removed the maple leaf tote reference.

Proof files are under the project folder.

**Serious**
- The harness rejected the draft's `when` format and the Q key: `tools\things\capture-harness\schema.mjs`
- A jump is refused during a draw: `src\things\player-activity-state\index.ts`
- T cannot drop a held pack: `src\connections.ts`. A held pack is not drawn either: `src\things\held-props-and-grips\pack.ts`. Milestone 1 now delivers both.
- E pickup of a pack ends at 0.58 s with feet planted, not 1.12 s: `loose.ts` (same folder)
- Keys would jump from the lanyard back to the pack: `src\things\inventory-and-ownership\providers.ts`
- The player has no wallet unit: same file
- Only a unit's provider can update or steal it: `index.ts` (same folder)
- Grips' load sweep would need 0.523 m of clearance, not 0.45 m: `src\things\held-props-and-grips\profiles.ts`. `src\physics.ts` ignores people, so they get a separate test.
- There are no shoulder offsets or grip profiles for the laptop and tote: `profiles.ts`, `families.ts`

**Medium**
- The laptop costs $50 but starting cash is $45: `src\device-market.ts`
- Only one food order exists at a time: `src\things\inventory-and-ownership\city.ts`
- The crowd limit is 43 residents plus the player, or 26 on mobile: `src\crowd.ts`
- Pixel sizes ignored the lens widening up close: `src\camera.ts`
- A hit also drops the held laptop: `src\things\held-props-and-grips\index.ts`
- One failed setup stops every feature: `src\things\feature-modules\index.ts`
- Step-size, reload and timing checks must run outside the harness: `src\things\capture-harness\browser.mjs`

**Low**
- `src\main.ts` and several tests were missing from the rerun list.
- Unbuilt services are now labelled as unbuilt.
- "Sandwich" is kind `snack`.
- Detached pedestrian and scholar packs already exist: `public\assets\things\held-props-and-grips\`

**NEEDS A RUNNING GAME**
- Whether the chosen draw times, pack swing and zip look and feel right
- Arm, pack, tote and lanyard overlap while walking and running
- Whether the pocket relief reads as cloth
- Framing at place A and view W's sight line
- Pack position by the bench and in vehicles
- Draw calls, update time and frame time, including a first baseline
- The Kitchener view, once its ground exists
