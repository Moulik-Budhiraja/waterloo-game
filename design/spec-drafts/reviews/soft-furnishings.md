The draft `design\specs\soft-furnishings.md` is corrected. The checker passed ("Spec ready: 9 milestones") at **9,993 words**. Nothing was run in the game; every correction was traced in code.

**Serious**
- Required features that do not exist, or an error in `setup`, would stop every feature and the map. Unbuilt items now join through `connect` (`src/things/feature-modules/index.ts`).
- `asset-pipeline` was treated as a service. It is a plain import (`src/things/asset-pipeline/thing.ts`).
- Detail levels are only selected by `Court.present`, not across the map (`src/things/level-of-detail/court.ts`).
- Bay codes have more users than listed, and hotels, lobbies and towers were miscounted. Coverage is now 1,777 blocks (`public/assets/campus.json`, `src/graphics.ts:920`, `src/things/night-light-rendering/surfaces.ts`).
- The frame-time check could not work inside the capture harness, which replaces `performance.now`. Its cameras are also fixed at 56° (`src/things/capture-harness/browser.mjs`).
- Several poses were blocked by walls or the player's body. P2 and checks 10, 13 and 22 have new poses, and P1 adds a second camera (`src/camera.ts`).

**Medium**
- An unknown damage profile silently becomes masonry, and fire doubles damage (`src/things/damage-model/model.ts`).
- Wetness covers the whole map, and descriptors have no pattern slot (`src/things/material-library/index.ts`).
- Inventory limits, permanent entries and fresh `expected` values were missing (inventory feature).
- The old blind and curtain glow factors would have dimmed windows twice (`src/city-windows.ts`).
- Resident movement was assumed. No routine moves coverings, and the spec now adds no perception, gossip or memory.
- The shadow pass was missing: 1,292,800 triangles. All limits are labelled unmeasured, with a baseline first.
- Reload, licence-list and real-window checks assumed things that do not exist yet. They now use fixtures.

**Low**
- Footstep sound ignores rugs (`src/sound.ts:74`).
- The 1-in-255 detail rule cannot hold on cloth outlines, so check 23 has chosen limits.
- Existing cloth pieces and test files were missing from the lists.
- Wording was shortened to meet the word limit.

`git status` also shows three changed `design/wishlist/*.json` files. I did not edit them.

**NEEDS A RUNNING GAME**
- Whether the player can stand at (−243.36, 556.05), and what blocks that view.
- How much of the window P1 shows past the player.
- Whether `noise21` is uniform over real bays (a CPU copy could also test this once built).
- Baseline frame time, draws and memory on Ralph.
- Shimmer, moiré and visible detail switches.
- Whether aiming at the covering and wand feels right.
- The look of lace, foil and night glow.
