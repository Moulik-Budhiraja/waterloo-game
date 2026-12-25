**The checker passed** ("Spec ready: 5 milestones"). The spec, `design\specs\house-waterloo-vernacular-cottage.md`, is 9,524 words. I only traced it in code and data; no check was run.

**Serious**
- Nothing removes people, cars or trees for a capture, and trees cover 98 Albert, 80 Fountain and 78 Fountain. Added a `clear` control (`tools/things/capture-harness/schema.mjs`, `public/assets/campus.json`).
- Finish draws only match the table with the full classification ID, not the bare way ID (recomputed with the material library hash).
- The exclusion must be shared across `Architecture` instances and cover `Physics.shells`. The new house must block camera and sight itself (`src/buildings.ts`, `src/main.ts`, `world-streaming/local.ts`).
- Doors show themselves when ready, so they bind last (`src/things/exterior-door-family`).
- A throwing provider fails the whole area (`src/things/world-streaming`).
- Added the real damage and route-closing calls (`src/things/damage-model`, `src/things/navigation`).
- Check 15 waited on a gate that could never open. It now has a `waiting` gate and a fixed pose.

**Medium**
- 17 Central: ground is −0.457, so its verandah fits. Three houses lose theirs, not four (`campus.json`, `ground.bin`).
- 98 Albert also draws gingerbread.
- Corrected walking distances in checks 3 and 13 (controller code).
- Arched and flat doors need different transom options (`exterior-door-family`).
- Dorset fronts face away from check 14's camera, so forms come from `observe`.
- Family draw counts now come from the adapter; the 8-call limit must be measured first (`capture-harness/thing.ts`).
- Defined "test build"; added missing camera IDs, readers, tests and tools.
- Marked `referenceFor` as unbuilt.

**Low**
- 78 Fountain also has the wrong `city.front`.
- Skipping these roofs changes no random sequence (`src/aerial.ts`).
- The 90-second limit applies per stage (`run.mjs`).
- `planShell` already names another function (`src/things/interior-shell-kit`).

**NEEDS A RUNNING GAME**
- Whether each view is clear with `clear` on; tree blocking was estimated from canopy sizes.
- Exact walking stop and end positions.
- Whether old door lights remain at these blocks. This needs a count of `layout.doors`, which I did not do.
- Whether brick, timber and stone can share one draw call, plus real calls, triangles and frame times.
- Whether reduced models match full detail within 1/255.
- Whether two identical captures match exactly (check 20).
- How the houses, arches and lace look.
