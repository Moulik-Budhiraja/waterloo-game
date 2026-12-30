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

## Live contact queries

Declare traversal-markup in the consuming Thing's requires list. Use the type
export from src/things/traversal-markup/index.ts. The service uses numeric
physics levels, with 0 for outdoors. The initial providers cover the two Arts
furniture collections (court, Tatham and South Campus Hall) and the Porter
approach. Await readiness in setup or QA. During play read unavailable keys
synchronously and let the existing controller continue.

```ts
const service = ctx.get<TraversalService>('traversal-markup')
await service.ready(0)
const {marks, unavailable} = service.query({
  bounds: [[14, 5, 66], [18, 7, 70]], origin: [17, 6, 67], level: 0, kinds: ['seat']
})
```

Each contact has a world point and a local mark. Surface returns an array
because a single tread has three patches. Support probes use actual board
intervals and return the walking height separately. A sitting footprint can
span a drainage gap. The approach path contains successive world foot
positions after the actor's current feet. Omit it for geometry only, or pass
an empty array for a stationary probe. Pass required support samples, actual
hand origins and any carried envelope for the intended action. Recheck the
returned result immediately before commitment. The service never reserves
a seat or changes the controller. A blocked controller proxy is reported
separately from an obstruction in the detailed frame or trim.

Bind a rigid placement with one or more pre-split patches. With a physics
handle, pose is the local offset from the body at registration. Keep the
handle for updates and release. The owner supplies occupancy and active
state. Retire the handle on separation and bind a fresh validated part after
replacement. Stop and level unload invalidate the current readers. No save
payload is involved.

Run cases 5 through 7 with the same check.mjs command above. Case 5 also
reloads from cleared local storage. Case 6 reads the live treads and runs
fixed obstacles in a private PhysicsService. Case 7 controls completion and
failure of private family transports. The capture driver repeats the isolated
trials for each named operation group. The adjacent service.test.mjs covers
movement, occlusion across levels, reentrant removal and ignored aborts.

### City coverage

Run checks 8 through 11 with separate external output directories. Check 9
writes the offline inventory in its fixtures directory and the live inventory
at each stop in baseline.json. Run `node tools/things/traversal-markup/rooms.mjs ../rooms`
to instantiate the registered storeys one at a time and compare prop and seat
inputs with actual bindings. The counts have different units. One prop may have
several sockets and many legacy seats are authored directly into a batch.
The pinned paths in sources.json and the ordered map digest require review
when the map or asset list changes. Preserve a new path only after checking
the owner and source. The negative checks work on a private copy.

The site bridge retains drawing inputs weakly against the very same barriers
that streaming publishes. They supply identity and controller obstruction,
never a top face. Room bindings use rigid owner matrices and keep reserved
seats unavailable. The service refreshes resident sets on read. Ground and
room support queries borrow the installed terrain and room triangles.
Use service.world?.restAt(point, facing, kind) for a dry grass seat or lie
rectangle. A water-entry query also returns shores. The wet mask has no bed
data, so those intervals are inactive. A survey can be read with readPlacements
and an owner resolver. Release the result or abort the caller when it unloads.
An unresolved placement stays unavailable. No survey is registered twice.

The round rail adapter takes a frame at the paving datum. Width is along
local X. Height measures to the tube centre. The positive Lester trial uses
inferred dimensions only. The horizontal Porter rails offer lean candidates.
No vault is inferred without paving. Supply the intended sweep path, carried
shape and hand rays when rechecking a move. A stationary check only tests
the supplied trajectory, support and endpoint.

The asset inventory includes individual mesh nodes, owner manifest variants,
each single part removal, whole removal, and raw compatibility status through
the source catalogue. File coverage does not certify usable contacts. Props
without verified bearing profiles, sloping rails, vehicles, tree branches
without owner graphs and unverified replacement meshes require further owner
bindings. Decorative faces and actor geometry are never promoted by bounds.
