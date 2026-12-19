# Sign faces, catalogue v1

The compiler takes authored specimen entries from [entries.mjs](entries.mjs). It makes no placement decisions. The installation dates are unknown. The drawing and manual dates identify source editions. The two SHA-256 values identify the exact PDF downloads. King St is an owner-specified lettering test only. It makes no claim about the King and Cedar intersection. The Pommel Gate Crescent input comes from the game's street plan and the supplied short form is Cres.

Use Node 24, the project's installed packages and Blender 5.3.1 on PATH. For shaping, activate an external Python 3.12 environment with the packages in requirements.txt, or point FACE_PYTHON at that interpreter. Use a fresh directory outside the source tree for each output. From the root run

```sh
D=tools/things/sign-face-generator
node "$D/build.mjs" --out ../assets-build --publish
node "$D/build.mjs" --out ../assets-compare
node --test --test-concurrency=1 "$D/face.test.mjs" "$D/surface.test.mjs"
node "$D/check.mjs" --case 1 --out ../blades
node "$D/check.mjs" --case 2 --out ../stops
node "$D/check.mjs" --case 3 --out ../recovery
node tools/things/capture-harness/run.mjs record "$D/harness.json" --case cw-611 --out ../capture
node "$D/check.mjs" --case 4 --out ../lights
node "$D/check.mjs" --case 5 --out ../condition
node tools/things/capture-harness/run.mjs record "$D/night.json" --case stop-night --out ../night
node tools/things/capture-harness/run.mjs replay ../night/manifest.json --out ../night-replay
node "$D/rig.mjs" ../rig
```

The build wraps the pipeline's build and check functions. It stages all groups, checks both decodes and their channel ranges, and replaces the set only after success. A changed recipe regenerates the checked-in curves and model inputs. Each model can also be rebuilt independently using asset.mjs check with sign-face-generator/MODEL. The individual Blender recipes require no network, runtime fonts or Python packages. Fontsource's unmodified Latin and Latin Extended 700 inputs and notices are under fonts. The shaper merges each family in memory, uses HarfBuzz 12.1.0 kerning, and keeps unhinted quadratic curves. Width factor is 1 and tracking is zero. Project STOP uses the project's existing contour master. The calibration model is provisional until a reference is approved. To compare the rig to the drawings, place the exact linked PDFs as waterloo.pdf and otm.pdf in an external directory and use specimens.mjs DIR ../rig ../rig with PyMuPDF 1.26.7 available.

## Runtime

Obtain the service through the feature context. Await describeFace(id, revision) to get the immutable entry and layoutDigest. Pass that digest as contentKey to acquireFace with the owner's instance ID, panel part, id, revision, level, state and rear mount transform. Await handle.ready or observeFaces. The owner is responsible for its own old geometry and inventory. Update through handle.update and release on teardown. A superseded variant detaches immediately. A failed same-content refresh retains its last complete panel. A sample point uses millimetres from centre, increasing right and up as seen from the requested side.

The complete GLB has one opaque primitive. TEXCOORD_0 stores rest metres. TEXCOORD_1 has region in X (0 metal, 1 border, 2 green, 3 letters, 4 red) and reading frame in Y (+1 front, −1 reverse, 0 cut or unprinted). The companion index records channel ranges by digest. The low-detail candidates are budgeted only. L0 stays in use pending independent pixel qualification. The separate comparison clamp is merged into one draw only for the local QA mount. No installed owner has migrated. Additional families and qualification of cheaper levels remain for milestone 3.

## Surface state and light

Use `state: {}` for separate deterministic draws for wear and stickers. A complete state can include `wear`, `seed`, `fade`, `stickers`, `missing`, `observed` and `saved`. Saved fields override observations. Pass an empty array to clear the corresponding marks. Give saved changes an increasing integer revision. Supply the full state on acquisition or on `handle.condition(state)` to update the bound material without reloading the plate. The owning item keeps the record across releases. A refresh of the same live handle rejects earlier saved revisions.

Use side-local millimetres from the centre, right and up as read, for each polygonal contour. The rotation is in radians about its bounding box centre. Each mark needs a unique ID, side, contour, rotation and integer order. Sticker ink is a six-digit sRGB hex colour. Put `[x,y,radius]` exclusions in `fixings`. Inferred paper avoids all text boxes. The chosen limit is eight marks sharing 64 edges per panel. The analytic masks use the existing shell with no private texture. Use `handle.move(matrix)` for detachment. Use `handle.coat({wetness,snow,frost,exposure})` for local fractions. Missing fields follow the material environment and then the game's air. Clear overrides with `coat({})`.

The lighting owner supplies `setBeams({revision,spots})` on changes. The revision increases for every committed snapshot. Each spot carries its own physical key, revision, world (default receiver world is `outdoor`), position in metres, outward axis, range in metres, halfAngle in degrees, linear RGB tint, enabled flag and incidentLux. Supply a number for a uniform delivered value or a function of world position and outward normal. Include all attenuation, incidence and transmission in that value. Pass zero through unknown closed barriers. Repeated keys at the same revision must agree, including sampler identity. Clear with an empty snapshot.

At most eight active sources fit this binding. Oversized snapshots fail before replacing the previous set. Nonuniform delivery uses an 8 by 8 field of cell-centre samples, refreshed on changes to the snapshot or panel pose. Narrow shadows can quantize to that grid. Cone, reach and angular response use each fragment and the current render camera. With no lighting owner there is no return. Only the local QA comparison places beams at a recording eye.

`handle.probe(side,pointMm,viewerWorld)` reads one float pixel from the bound panel material. RGB records the added light before exposure. Alpha records wear. It also returns the library base sample separately. Case 4 covers angular response and occlusion. Case 5 uses the first D stroke, rotates a loose panel, releases it and reloads the actual page with owner-supplied state. The tests write their observations to checks.json.
