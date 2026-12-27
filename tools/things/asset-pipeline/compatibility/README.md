# Rebuilding legacy models

Use Node 24 with the project dependencies and Blender 5.3.1 on PATH. From the repository root, choose a **new** external directory and run:

```sh
node tools/things/asset-pipeline/compatibility/install.mjs --refresh ../legacy-check assets/bench.glb assets/device-models.glb assets/fleet-exchange.glb
node --test tools/things/asset-pipeline/catalogue.test.mjs tools/things/asset-pipeline/pipeline.test.mjs
```

Refresh runs each selected exporter twice in isolation, including all sibling outputs. Both clean results must match the installed GLB under the pipeline's canonical comparison. It checks the other installed file hashes and preserves their existing records. It never publishes a GLB. The original full-audit directory mode is still available.

## Source history

`scenes.py` reconstructs six editable Blender scenes from `scenes/*.json.gz` and the packed oak image. These are **recovered mesh sources**, not the original procedural recipes. The recovery baseline was the shipped meshes at `c7e4bdde`. Exchange, practice, trail and WatCard had no authoring files. For the platform bench and cycles the frozen triangulated scenes avoid repeating unstable bevel, normal and triangle generation. `tools/bench.py` and `tools/cycle-models.py` remain available for design edits, not verification of this frozen revision. `recover.py` is historical and must not be used to qualify a release from its own outputs.

To edit a mesh, decompress its JSON, edit the named object or material, then gzip it again. Object transforms and triangle data follow the layout documented in `scenes.py`. The sources contain no GLB containers or executable commands. The two remaining procedural exporters, device models and fleet exchange, omit nondeterministic UVs on untextured materials. If changing any shipped bytes, check all dependent records, particularly the vehicle catalogue and save migration for cycles.

## What passes mean

`item-exports.json` declares the expected nonstandard item exports independently of the public directory. `single` lists standalone files; other keys are variant names with three levels per listed model. New standard manifests do not need entries here. Registration is not evidence of a successful rebuild: the full audit still reports packs requiring item-specific checks. A reproduced legacy file may have no shareable levels. No lower detail level is approved by a rebuild, a filename or an ownership check. Run the matched rendering and performance checks in `design/specs/level-of-detail.md` before approving a reduction.
