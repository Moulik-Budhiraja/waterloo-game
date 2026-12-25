The checker passes ("Spec ready: 8 milestones"). The spec is **9,872 words**; a raw whitespace count gives 10,417 because it includes table pipes and symbols. Everything was traced in code only; no check was run.

Edited: `design\specs\landmark-interior-standard.md`

**Serious**
- Register `attach` cannot carry polygons, levels or blocks: `src/things/landmark-register/operations.ts`
- The pilot's register records have no staff zone, role or real hours, and two others share its block: generated register catalogue
- Navigation ignores zones and broken walls, and already builds room links, so `registerNetwork` would duplicate them: `src/things/navigation/rooms.ts`
- The stair's centre rail blocks residents' stair route: `src/city-wmrc-hall.ts`
- Interiors load synchronously, with no failed-load path: `src/interiors.ts`
- New walls would shift saved damage keys: `src/things/damage-model/catalogue.ts`
- The shell kit refuses existing interiors: `src/things/interior-shell-kit`
- One startup error stops every feature: `src/feature-modules/index.ts`
- Access, elevator, washroom and runtime services were described as if installed: absent from `src/things`

**Medium**
- Reception and staff points were wrong; distances and times recomputed: `src/city-wmrc-hall.ts`
- A painted figure stands behind Guest services, which has no service action: same file
- Hanging signs repeat one arrow on both faces: same file
- Room 101 has no door leaf, so no latch side: same file
- Bad camera poses in checks 8, 11, 14 and 18: `src/city-wmrc-plan.ts`
- No sign family for regional plates or hanging signs: `owners.ts` in sign-face-generator
- Test date, seed and timing rules: `src/things/capture-harness/thing.ts`

**Low**
- `registerBody` is only for people and animals: `src/things/damage-model`
- 1,457 counts unique part IDs, not references: register catalogue
- The 0.41 m rule covers only room codes: `src/room.ts`
- Wall bays are now distinguished from damage parts (11 bays, 33 parts if drywall)
- Missing callers and tests added, including fixed snack-counter IDs: `src/things/food-and-drink-items/directory.ts`

**NEEDS A RUNNING GAME**
- Baseline draws, triangles, memory, build time and frame time, and whether 4 ms preparation steps are achievable
- Whether the revised camera views are clear, including 45 m outside Door A
- Overlay alignment and detail pixel comparisons
- Walking both stair halves, and resident stair routes after the fix
- Resident behaviour at the counter over ten minutes

Outside the game, someone must also view the city's virtual tour to settle the real rails, room headers, desk height and lift button.
