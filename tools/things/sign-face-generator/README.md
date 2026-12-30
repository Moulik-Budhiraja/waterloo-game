# Sign faces, catalogue v1

The compiler takes authored specimen entries from [entries.mjs](entries.mjs). It makes no placement decisions. The installation dates are unknown. The drawing and manual dates identify source editions. The source digests identify the input editions. The ordinary King St spelling is a Waterloo fixture. KING ST.E and CEDAR ST.N are separate Kitchener observations. The Pommel Gate Crescent input comes from the game's street plan and the supplied short form is Cres.

Use Node 24, the project's installed packages and Blender 5.3.1 on PATH. For shaping, activate an external Python 3.12 environment with the packages in requirements.txt, or point FACE_PYTHON at that interpreter. Use a fresh directory outside the source tree for each output. From the root run

```sh
D=tools/things/sign-face-generator
node "$D/build.mjs" --out ../assets-build --publish
node "$D/build.mjs" --out ../assets-compare
node --test --test-concurrency=1 "$D/face.test.mjs" "$D/surface.test.mjs" "$D/milestone.test.mjs"
node "$D/check.mjs" --case 1 --out ../blades
node "$D/check.mjs" --case 2 --out ../stops
node "$D/check.mjs" --case 3 --out ../recovery
node tools/things/capture-harness/run.mjs record "$D/harness.json" --case cw-611 --out ../capture
node "$D/check.mjs" --case 4 --out ../lights
node "$D/check.mjs" --case 5 --out ../condition
node tools/things/capture-harness/run.mjs record "$D/night.json" --case stop-night --out ../night
node tools/things/capture-harness/run.mjs replay ../night/manifest.json --out ../night-replay
node "$D/rig.mjs" ../rig
for n in 6 7 8 9
do
  node "$D/check.mjs" --case "$n" --out "../case-$n"
done
node tools/things/capture-harness/run.mjs record "$D/market.json" --case market-king --out ../district
node tools/things/capture-harness/run.mjs replay ../district/manifest.json --out ../district-replay
P=public/assets/things/sign-face-generator
mkdir ../gallery
blender -b -t 4 --factory-startup --python-exit-code 1 --python "$D/gallery.py" -- "$P" ../gallery
node "$D/rig.mjs" ../gallery "$P" --gallery
```

The build wraps the pipeline's build and check functions. It stages all groups, checks both decodes and their channel ranges, and replaces the set only after success. A changed recipe regenerates the checked-in curves and model inputs. Each model can also be rebuilt independently using asset.mjs check with sign-face-generator/MODEL. The individual Blender recipes require no network, runtime fonts or Python packages. Fontsource's unmodified Latin and Latin Extended 700 and Inter 600 inputs and notices are under fonts. The shaper merges each family in memory, uses HarfBuzz 12.1.0 kerning, and keeps unhinted quadratic curves. Tracking is zero. The two-digit Rb-1 style uses 0.90 width for Series D numerals. Other measured fixtures use 1. Project STOP uses the project's existing contour master. The calibration model is provisional until a reference is approved. To compare the rig to the drawings, place the exact linked PDFs as waterloo.pdf and otm.pdf in an external directory and use specimens.mjs DIR ../rig ../rig with PyMuPDF 1.26.7 available.

## Runtime

Obtain the service through the feature context. Await describeFace(id, revision) to get the immutable entry and layoutDigest. Pass that digest as contentKey to acquireFace with the owner's instance ID, panel part, id, revision, level, state and rear mount transform. In play a typed adoption record is required, including its stable owner ID, revision, visibility, damage, replacement, content, simultaneous maxima and remaining support costs for all three levels. Await handle.ready or observeFaces. The owner is responsible for its own old geometry and inventory. Update through handle.update and release on teardown. A superseded variant detaches immediately. A failed same-content refresh retains its last complete panel. A sample point uses millimetres from centre, increasing right and up as seen from the requested side.

The complete GLB has one opaque primitive. TEXCOORD_0 stores rest metres. TEXCOORD_1 has region in X (0 metal, 1 border, 2 green, 3 letters, 4 red, 5 and up keyed by the layout palette) and reading frame in Y (+1 front, −1 reverse, 0 cut or unprinted). The companion index records channel ranges by digest. Unqualified levels stay at L0. The separate comparison clamp is merged into one draw only for the local QA mount. No installed owner has migrated.

## Surface state and light

Use `state: {}` for separate deterministic draws for wear and stickers. A complete state can include `wear`, `seed`, `fade`, `stickers`, `missing`, `observed` and `saved`. Saved fields override observations. Pass an empty array to clear the corresponding marks. Give saved changes an increasing integer revision. Supply the full state on acquisition or on `handle.condition(state)` to update the bound material without reloading the plate. The owning item keeps the record across releases. A refresh of the same live handle rejects earlier saved revisions.

Use side-local millimetres from the centre, right and up as read, for each polygonal contour. The rotation is in radians about its bounding box centre. Each mark needs a unique ID, side, contour, rotation and integer order. Sticker ink is a six-digit sRGB hex colour. Put `[x,y,radius]` exclusions in `fixings`. Inferred paper avoids all text boxes. The chosen limit is eight marks sharing 64 edges per panel. The analytic masks use the existing shell with no private texture. Use `handle.move(matrix)` for detachment. Use `handle.coat({wetness,snow,frost,exposure})` for local fractions. Missing fields follow the material environment and then the game's air. Clear overrides with `coat({})`.

The lighting owner supplies `setBeams({revision,spots})` on changes. The revision increases for every committed snapshot. Each spot carries its own physical key, revision, world (default receiver world is `outdoor`), position in metres, outward axis, range in metres, halfAngle in degrees, linear RGB tint, enabled flag and incidentLux. Supply a number for a uniform delivered value or a function of world position and outward normal. Include all attenuation, incidence and transmission in that value. Pass zero through unknown closed barriers. Repeated keys at the same revision must agree, including sampler identity. Clear with an empty snapshot.

At most eight active sources fit this binding. Oversized snapshots fail before replacing the previous set. Nonuniform delivery uses an 8 by 8 field of cell-centre samples, refreshed on changes to the snapshot or panel pose. Narrow shadows can quantize to that grid. Cone, reach and angular response use each fragment and the current render camera. With no lighting owner there is no return. Only the local QA comparison places beams at a recording eye.

`handle.probe(side,pointMm,viewerWorld)` reads one float pixel from the bound panel material. RGB records the added light before exposure. Alpha records wear. It also returns the library base sample separately. Case 4 covers angular response and occlusion. Case 5 uses the first D stroke, rotates a loose panel, releases it and reloads the actual page with owner-supplied state. The tests write their observations to checks.json.

## Building and auditing a layout

Use `compileFace(ontario('Wb-1',[750,750]))` from [compile.mjs](compile.mjs) and [panels.mjs](panels.mjs) for a cut and its upright separations. Pass the listed size in source order, then language and an optional Rb-1 speed. A pattern lookup is exact. The edition crosswalk is an audit aid and cannot silently change an owner's code. Add an approved selection to the sorted set in [entries.mjs](entries.mjs) to manufacture and check it. Only the published IDs load in play. A vector specimen is not a budget guarantee for a new physical asset.

For an independent shape, see the `profile` fixture in [milestone.test.mjs](milestone.test.mjs). Give the polygon in reading millimetres from the bottom centre. Each side has a field, ordered polygon layers and measured runs. Ink uses the named palette, or the window channel with an explicit colour and linear intensity from zero to one. A window has no film. Separate lit variants let the owner switch power. Symbol vertices and run boxes must clear the cut. Keep time, rules and the permission to use artwork with the caller.

Each check writes a sorted coverage.json to its external output. The source joins, sizes, hands, sides, figure pages, inferred fields, fit boxes, generated IDs, public assets and missing owner content can be inspected independently. The archive index and compressed curves are local build inputs. Reindexing alone additionally requires PyMuPDF 1.26.7. Supply book5.zip, book6.zip and book7.zip from the three linked MTO records. Keep the three manual PDFs in book order, including their covers. From the project root use

```sh
"$FACE_PYTHON" "$D/patterns.py" ../archives ../index
cmp ../index/patterns.br "$D/patterns.br"
cmp ../index/patterns.json "$D/patterns.json"
"$FACE_PYTHON" "$D/manual.py" ../book5.pdf ../book6.pdf ../book7.pdf ../index/manual.json
cmp ../index/manual.json "$D/manual.json"
```

The second pass reads the pinned archive beside the script. Manual page numbers count PDF pages. The drawing ZIPs contain multiple languages, repeated blank calls and component cuts. Inspect a changed edition before changing any aliases, path groups or inferred boxes. The contact sheets use the standard Blender rig at four angles with all checked L0 panels at physical size beside the provisional STOP. They have no approval status.

## Reduced detail and peak checks

Pass measured records in `proofs`, register `handle.part(area)` with the level-of-detail owner and keep its preparation lease while drawing. Unregister before replacing the handle. A proof binds both GLB digests, physical pixel extent, exact camera, pose, pass, device profile, view signature and local state. Use a fresh view signature when lighting, exposure or scene conditions change. Every active view must qualify. Comparisons remain local to the measured configuration. The QA runner explicitly trials L1 and retains only a passing, cheaper, nonempty comparison. It also verifies that an unqualified reflection vetoes the reduction.

Case 8 saves lossless frames, row-major bit masks and per-channel maximum errors. Case 9 writes the individual timing samples and paired deltas before returning a failing exit status for a timing miss. Texture accounting reports both hypothetical ceilings separately from the actual zero sign allocations. Material arrays are shared.
