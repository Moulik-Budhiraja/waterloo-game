The draft is corrected in place. `node tools/world/spec.mjs` **passed** with 3 milestones, and the spec is **9,429 words**. Everything was traced in code or run offline; no check was run in the game.

**Serious**
- Eight services were written as if built; the spec now names what exists (`src/things/`).
- Nothing can hide one old building today. Milestone 1 now adds this (`src/buildings.ts`, `src/physics.ts`, `src/city-skyline.ts`, `src/aerial.ts`).
- Real-street checks cannot be set up: Ellen Street is about 4,750 m from the centre of a 1,300 m world (`src/geo.ts`). They are now marked blocked.
- `building-classification` has no Kitchener footprints, so the spec uses the city outline files (`tools/things/kitchener-heritage-districts/`).
- The harness rejected the test date and has no mid-run fixture operations. The setup is rewritten (`tools/things/capture-harness/schema.mjs`).
- One failed setup stops every feature, and the save format was missing. Both are now specified (`src/things/feature-modules/index.ts`).
- Row 1924's only outline is a commercial building at another address, so it goes to review (`public/assets/things/kitchener-heritage-districts/0.json`).

**Medium**
- The player view looks up 11°, not down 4.6° (`src/camera.ts`). The overhead view was also unusable and has been replaced.
- The cost envelope is now 30 houses, 466,000 triangles and 104 draws, doubled with one shadow pass (address search).
- Detail levels select by projected pixels, not distance (`src/things/level-of-detail/`).
- The porch request used inputs its owner lacks (`design/specs/porches-steps-and-stoops.md`).
- One-and-a-half-storey windows cut the eave (recalculated from the spec's heights).
- Performance timing used a harness that replaces the clock (`src/things/capture-harness/browser.mjs`).

**Low**
- Outline widths and medians, the Victoria Park filter (199 houses, or 229 without it) and the floor-height wording (district data, map data).
- Check 5 now gives exact draw counts, and neighbour IDs 58 and 59 (draw rule run in Node).
- 156 Benton Street's conflicting dates, 1895 and 1900 (register row 1431).
- `planShell` name clash (`src/things/interior-shell-kit`).

**NEEDS A RUNNING GAME**
- Whether parked cars or other moving objects block the player or wide view.
- How the fixture looks at lot 222365343, including the strip hidden by the player's body.
- Whether hiding the old building leaves gaps, shadows or a hole from the air.
- Baseline frame time, and whether 1.5 ms and 2.5 ms are achievable.
- Real texture memory, and whether reduced levels pass the 2/255 pixel limit.
- Whether two takes at the same tick match exactly.
- Whether the longest checks stay inside the harness's 90-second limit.
