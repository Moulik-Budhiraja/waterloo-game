# Everyday motion library, milestone 2

25 December 2026. Technical checks only. Art approval is absent.

## Reproduce

Use Node 24, Blender 5.3.1, Chrome for Testing with Metal, and fresh output directories outside the source tree. From the project root run

```sh
t=tools/things/everyday-motion-library
s=src/things/everyday-motion-library
npm run check
node --experimental-transform-types --test "$s"/*.test.mjs src/things/character-animation/*.test.mjs tools/things/asset-pipeline/{catalogue,pipeline}.test.mjs tests/resident-model.test.mjs
node "$t/motion.mjs" audit --family all --out ../audit
node "$t/court.mjs" --case 3 --out ../tools
node "$t/court.mjs" --case 4 --out ../pair
node "$t/sheets.mjs" ../sheets
node "$t/efforts.mjs" ../efforts
node "$t/motion.mjs" compare --clip everyday-motion-library/hug/adult-regular-a/lead --out ../studio
```

Use `check --family all --publish` with a fresh external output for a source revision. Publish only after checking all levels. Each manifest records the recipe, observations, sample extrema, input hashes, byte counts and paired clip bindings. The common baker samples the 100 Hz grid plus preparation peaks between ticks. A 75 ms peak on the phone otherwise lies halfway between two samples. The reference loops remain outside this project.

## Owner contract

Register a family explicitly. Read the revision from the selected row. Use prepareRoles with ordered keys and an optional generation check, or prepareMotion for one track. A pair shares one file. Keep both leases until startMotion accepts them, releasing refused requests. Pass a partner containing the reply lease and its own owner. Both owners supply ready and eligible state, a common start, stable token per actor, live body, revision, swept target frames, abort signal and their normal pose callback. Capture station coordinates once. Set enter for the separate 0.20 s blend, or gazeOwned to leave the head to another layer. The QA fixtures simulate clear sweeps and cannot establish permission.

Observe before the first update. Update once per simulation sample. For long steps the callback also receives exact crossed beats. Only the owner may act on a marker. Preserve the full movement clock for the leg solver. Quantize event comparisons in microseconds. Save with saveMotion and restore against fresh matching leases, the original owner times and the same station frames after unloading the old session. Refit at the saved time. Exits retain target-free captured rotations. A lost participant, changed part or failed generation check invalidates the request. Stop or abort on cancellation and release on shutdown. No resident, player, study station or prop owner opts in automatically.

## Checks and limits

The six double builds give 216 L0 files and 252 role tracks. The detached matrix includes 3,024 real body and role combinations plus 252 inferred descriptors. All 648 level files decoded. The same-body back reach test projects the non-arm skin along the facing axis, adds 20 mm clearance and estimates two patch depths from nearby upper-back vertices. The pedestrian and eight other skins reached both patches for all 36 takes. The student, runner, server and all inferred student descriptors refused. Clothing bulk and the conservative projected extent affect this test. Never move a live partner to cure a reach failure. The mixed court pair uses opposed shoulder midpoints at the specified 0.70 m spacing. It shows separated torsos. The separate pedestrian wrap sheets put the closer reach above that probe.

The compact WebGL sheets cover 8,712 times across 216 performances, each with front and side views on both the inferred body and student. The standard CPU Cycles spot checks use both 768 px panels at main effort for adult regular a in each new family. Full studio playback is available through compare. No formal art calibration or exhaustive clothing triangle clearance is claimed. In chase, the backpack hides the hands. The hand mesh has no independently moving thumb. Tools and phone are virtual owner frames. The gestures are intentionally empty-handed here.

Standard private builds replayed 27 solo and 15 paired snapshots with 80 and 42 matching images respectively. Both runs also seated and stood with E and walked away with W. The ambient lighting binding still logs Illegal invocation. The chase measured (20.091504, 9.511500, 63.092834) m. The legacy asset court still expects (20.522507, 8.869464, 63.230860) m. Its assertion was left intact. The catalogue coverage regression reports unrelated furniture, lighting and other files. None of the motion exports was missing, duplicated or defective in the catalogue scan.

The adjacent JSON records the comparison digests and measured court outcomes. Images and logs stay outside source. The first 100 Hz phone preparation check and the exact foot trace comparison both caught errors during development. Both checks retain their original tolerances.

The studio image hashes and compact sheet index above refer to the technical capture run with hug revision 2. Revision 3 refreshes the paired review hashes after preserving the movement clock between markers. All 108 paired GLBs have identical SHA-256 hashes across these two revisions. Metadata labels in a fresh rendering will show the new revision. The preserved clip data includes the 0.225 and 0.675 s preparation peaks. The other family revisions are unchanged.

The final standard build replayed both cases on the same staged bytes. Both traces were identical to the previous builds. Images matched exactly on replay within each build. Across the two source revisions, the 0.30 s phone JPEGs differed by mean absolute channel values of 0.92–1.12 in the close view and 1.25–1.46 in the wide view (out of 255).
