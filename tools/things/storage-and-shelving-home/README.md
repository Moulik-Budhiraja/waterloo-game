# Home storage, milestone 1

Run from the source root with Node 24. Use fresh output paths outside the checkout.

```sh
blender -b -t 4 --factory-startup --python-exit-code 1 -P tools/things/storage-and-shelving-home/storage.py
node --test tools/things/storage-and-shelving-home/storage.test.mjs
node tools/things/storage-and-shelving-home/check.mjs --case 1 --out ../storage-fit
node tools/things/storage-and-shelving-home/check.mjs --case 2 --out ../storage-neighbours
```

Set CHROME_PATH when the Playwright Chromium executable is unavailable. Each case builds an unmodified loopback view. N and W record the RSH control. The normal, wide and detail JPEGs are the detached stage. Repeated previews compare the first two views byte for byte. No proposal places equipment in a live home. See records.json for mesh bounds in metres, material samples, edge length errors and outcomes. proposals.json contains the verified sockets, slots, leaves and bearing masses for each model.

## Room handoff

Declare storage-and-shelving-home as a dependency and await the service's open() only when needed. Call catalogue() for immutable definitions, get(model, variant) for one finish geometry or candidate(model, context) for a proposal. Context in src/things/storage-and-shelving-home/index.ts uses millimetres and grams for payloads, metres for Furniture poses and signed support gaps, and radians for the hand track callback. Use the actual room's route, arm, support, backing, accessibility and hazard evidence. fixture.ts is for tests only. A positive result is a preview. The room owner still controls placement, beneficiaries, issue, release and any adoption of existing stock.

| Owner | Models | Return values to consume |
| --- | --- | --- |
| Bedrooms, Books | tall, short, cube, low, study, display | bay planes, clear bounds, stores, hands, entry and exit. Study top is 1.15 m and display underside is 1.2 m. |
| Living, Electronics | console, wall, bench | screen surface, cable holes, picture, button, control stance and foot limits where present. The short bench requires independent compact base approval. |
| Dining | china, narrow | four distinct leaf IDs, six stores, two upper sockets per shelf. Motion is about the named part pivot. |
| Entries | shoe, boot | pair planes and full loaded clearance. |
| Utility rooms | wire, deep, tub | rod positions, deck bounds and extraction reservation. A nested tub must be withdrawn before interior use. |

Use only eligible L0. The two edge exports batch intact components by material. Each catalogue file row contains SHA-256, byte length, then per-part [first triangle, triangle count, draw contribution] within its material. Separate the named ranges before independent motion or removal. The lower levels are unapproved candidates pending the occupied-room comparison. The materials use metre face charts. The calibration bench is a provisional scale reference.

No automatic publication, stock issue, operation or live QA target is installed by this milestone. The installed Electronics family supplies stand sockets but no plug envelope. Tests use an estimated 24 by 28 mm plug and a 30 mm square negative control. The room generators, Books and ContainerContents have no installed join in the checked build.

## Occupied storage, milestone 2

Run from the source root with a fresh output directory.

```sh
blender -b -t 2 --factory-startup --python-exit-code 1 -P tools/things/storage-and-shelving-home/goods.py
node --test tools/things/storage-and-shelving-home/station.test.mjs
node tools/things/storage-and-shelving-home/check.mjs --case 4,5,3 --out ../occupied
```

The driver accepts each case separately. It records identical frames once per case and maps the observations to JPEGs in the frame index. The residence cupboard uses the live keyboard handler. The remaining trials use the loopback stage, with a separate Furniture binding, Inventory journal and DamageModel per trial. The stage supplies stationary contact and obstruction evidence. It cannot certify a character animation or a published room.

The stock planner takes an explicit assignment. Use vacant for an unknown household. Keep the permanent position even when a child leaves. The station reads possession from Inventory and board condition from DamageModel. A checkpoint includes both owners' journals and the interrupted hinge states. Reconstruct with the same placement, assignment and seed. The display uses the original triangle ranges for the leaves and broken boards. Reuse the recipe for the selected model when projecting a frame.

The arbitrary storage interaction hook and the household programme are absent. No additional key listener or live inventory writer is installed. The next room integration must supply permanent placement keys, beneficiaries, real contact evidence and the shared save owner before publishing.

## Occupied coverage and rendering, milestone 3

Run `node --test tools/things/storage-and-shelving-home/*.test.mjs` and
`node tools/things/storage-and-shelving-home/check.mjs --case 6,7,8 --out ../coverage`.
The output path must be fresh. Set CHROME_PATH for another local Chromium build.
The cases also run separately. The grid and the lossless comparisons use the
running renderer and the original Blender goods.

Use programme(service, demands, contextFor) for a detached, deterministic
proposal per physical slot. Supply authoritative room evidence, including
lease resolution before calling. Conflicting duplicate slots fail closed.
Keep existing inventory and lost position keys in the owner's ledger. The
pending audit enumerates candidates separately from population records.
Neither source implies a join. No live publication occurs here.

Grid records include the overlapping replacement as assembly 113. Colour
geometry is batched by material after transforming the occupied poses.
For a stationary single-sample target the reduced index keeps triangles
which might touch a sample, including a subpixel guard. Recompute on camera
or pose change. Full geometry supplies the static shadow before comparison.
Never use these indices for unrelated passes or for multisampled output.
The normal chase and wide stage still render the full asset.
