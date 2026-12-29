# Replaying the three dependency failures

Run from the repository root with Node 24. These are dependency checks, not blanket acceptance of the three milestones. Use a fresh external directory for each Blender invocation.

## Building classification

```
node tools/things/building-classification/capacity.mjs
node --test tools/things/placement-data/*.test.mjs tools/things/building-classification/*.test.mjs
```

The synthetic load uses the reported lower bound of 101,930 disjoint footprints. The old records plus snapshots alone would take at least 746,739,180 characters. The check writes no city data. It runs the real split packer and reader, verifies each digest, and compares every record and its reconstructed history. The publication tests separately cover interruption, corruption and recovery. The published survey still has 2,392 records; this does not establish municipal coverage.

## Level of detail

```
node tools/things/asset-pipeline/compatibility/install.mjs --refresh ../legacy-check assets/bench.glb assets/device-models.glb assets/fleet-exchange.glb
node tools/things/level-of-detail/pack.mjs
node --test src/things/level-of-detail/*.test.mjs
node tools/things/level-of-detail/check-cold.mjs
```

Refresh needs Blender 5.3.1 and rechecks all sibling outputs, including the six recovered scenes. The pack command regenerates the six `.bin` payloads and `cold-files.ts` together. It checks each payload against the installed legacy digest and compares transfer sizes with the same gzip and Brotli settings as the build. Keep the original GLBs: unsupported clients, verification failures and custom paths still use them. `?detail=source` on localhost bypasses only the compact transfer, not runtime mesh selection.

The WebGL test needs Chrome. It compares nonempty framebuffer pixels in two views per model and fails if the automatic pass fetches any original GLB. It does not qualify a different mesh, establish whole-world coverage or measure the paired game timing and network gates.

## Art references

```
node tools/things/art-reference-set/check-studies.mjs ../art-studies
node --test tools/things/asset-pipeline/*.test.mjs
```

The command makes two independent Blender 5.3.1 exports of six modelling studies. It checks measured dimensions, part bindings, skin joints, draw and triangle ceilings and matching output. The sidecars describe inspection inputs for `measure`, not production manifests. No art is installed. Complete the detailing, material and collision work, optimized variants, matched photo studies and standard rig comparisons before preparing the milestone-one packet. Only Moulik can approve the identified versions for milestone two.
