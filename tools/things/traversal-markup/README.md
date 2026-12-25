# Traversal markup v1

From the repository root with Node 24 and an external output directory, run

```sh
node tools/things/traversal-markup/marks.mjs check --out ../audit
node --test src/things/traversal-markup/markup.test.mjs
for n in 1 2 3 4; do
  node tools/things/traversal-markup/check.mjs "$n" --out "../proof-$n"
done
```

The audit compares independent forward and reversed triangle builds in first/ and second/. Each family JSON names the SHA-256 file containing its profiles and marks. The manifest revision hashes the canonical manifest without revision. Only `marks.mjs build --publish --out ../audit` installs data in public. Each manifest switches after its payload. Keep older payloads while readers can still hold their revisions.

## Authoring

Use profile.schema.json for the JSON shape and readProfile for geometric checks. Supply the current owner digest separately to extract. Author each rectangular structural patch in metres with X across, Y up and Z facing the approach. Pre-split at obstructions, material changes, corners and changes of support. Author the reverse face in its own directed frame where both sides are available. Use canCross false for continuous terrain, stairs and obstructed far sides. A null floor denotes a verified void. Do not pass an unknown floor. The extractor rejects unsupported shapes and excludes the whole across-span of a hole conservatively.

In example.json the east socket replaces just the generated centre in its footprint. The west centre remains automatic. The following example removes it without changing the input.

```js
import {readFileSync} from 'node:fs'
import {extract} from './src/things/traversal-markup/index.ts'
const profile=JSON.parse(readFileSync('tools/things/traversal-markup/example.json'))
const revision='fixture-1'
const west=extract(profile,revision).find(m=>m.rule==='pitch')
const model=[{op:'suppress',key:west.key,revision,reason:'armrest'}]
const instance=[{op:'replace',key:'east',revision,point:[.32,.45,-.15],reason:'measured shift'}]
console.log(extract(profile,revision,[model,instance]))
```

A complete socket set replaces the whole seat row. Keep the frame clearance shapes and board intervals alongside the marks. A bridged sitting footprint does not imply solid material under every point. Use the slat intervals for point probes. The fitted instance matrix and occupancy belong to the live owner. A profile is local geometry and grants no permission to move.

The court recipe reads the asset manifest, original full-detail GLB, Blender dimensions and ArtsFurniture layout. The Porter recipe uses porter-plan dimensions and mirrors rail centres and trim boxes in porter-skin. The walking ramp has no tread profile. Case 4 shows the independent authored geometry examples, including an inferred rail using the Porter section. It has no house assignment.

The QA adapter only runs on local capture pages. A private browser and ephemeral port isolate each run. The driver uses prepare's result directly so it does not call unrelated adapters that expect their own scene setup. Each operation group runs on the frozen clock, compares browser and offline outputs, then records both projections. The fixture owner adds no scene objects, world bodies, saves or actions.
