# Sign faces, catalogue v1

The compiler takes authored specimen entries from [entries.mjs](entries.mjs). It makes no placement decisions. The installation dates are unknown. The drawing and manual dates identify source editions. The two SHA-256 values identify the exact PDF downloads. King St is an owner-specified lettering test only. It makes no claim about the King and Cedar intersection. The Pommel Gate Crescent input comes from the game's street plan and the supplied short form is Cres.

Use Node 24, the project's installed packages and Blender 5.3.1 on PATH. For shaping, activate an external Python 3.12 environment with the packages in requirements.txt, or point FACE_PYTHON at that interpreter. Use a fresh directory outside the source tree for each output. From the root run

```sh
D=tools/things/sign-face-generator
node "$D/build.mjs" --out ../assets-build --publish
node "$D/build.mjs" --out ../assets-compare
node --test "$D/face.test.mjs"
node "$D/check.mjs" --case 1 --out ../blades
node "$D/check.mjs" --case 2 --out ../stops
node "$D/check.mjs" --case 3 --out ../recovery
node tools/things/capture-harness/run.mjs record "$D/harness.json" --case cw-611 --out ../capture
node "$D/rig.mjs" ../rig
```

The build wraps the pipeline's build and check functions. It stages all groups, checks both decodes and their channel ranges, and replaces the set only after success. A changed recipe regenerates the checked-in curves and model inputs. Each model can also be rebuilt independently using asset.mjs check with sign-face-generator/MODEL. The individual Blender recipes require no network, runtime fonts or Python packages. Fontsource's unmodified Latin and Latin Extended 700 inputs and notices are under fonts. The shaper merges each family in memory, uses HarfBuzz 12.1.0 kerning, and keeps unhinted quadratic curves. Width factor is 1 and tracking is zero. Project STOP uses the project's existing contour master. The calibration model is provisional until a reference is approved. To compare the rig to the drawings, place the exact linked PDFs as waterloo.pdf and otm.pdf in an external directory and use specimens.mjs DIR ../rig ../rig with PyMuPDF 1.26.7 available.

## Runtime

Obtain the service through the feature context. Await describeFace(id, revision) to get the immutable entry and layoutDigest. Pass that digest as contentKey to acquireFace with the owner's instance ID, panel part, id, revision, level, state and rear mount transform. Await handle.ready or observeFaces. The owner is responsible for its own old geometry and inventory. Update through handle.update and release on teardown. A superseded variant detaches immediately. A failed same-content refresh retains its last complete panel. A sample point uses millimetres from centre, increasing right and up as seen from the requested side.

The complete GLB has one opaque primitive. TEXCOORD_0 stores rest metres. TEXCOORD_1 has region in X (0 metal, 1 border, 2 green, 3 letters, 4 red) and reading frame in Y (+1 front, −1 reverse, 0 cut or unprinted). The companion index records channel ranges by digest. The low-detail candidates are budgeted only. L0 stays in use pending independent pixel qualification. The separate comparison clamp is merged into one draw only for the local QA mount. No installed owner has migrated. Headlamp return, aging and the remaining families are later milestones.
