# Bench replay

Run with Node 24 and Playwright Chromium from the source root. Use a new output directory outside source.

```sh
node tools/things/sit-anywhere/check.mjs "$PWD/../bench-checks"
```

To run fewer cases append names. Use `bench touch` for check 1 and `occupied glass walk restart retry` for check 2. The additional `leaf` case uses the yellow approach in tests/leaf-view.mjs and steps the full game with keyboard E. The `yellow` and `silver` cases face ArtsFurniture 26 and 31 from the front. Use `steps` or `grass` for the S and G setup views. Each case has a fresh browser context. The local server chooses a port.

Each JSON file records the player, seat point, stance, fitted hip target, transformed seat and heel sockets, activity events and resolver reports at the named boundary. Times are milliseconds from reset. The frozen cases sample ordinary controls and advance Life and the activity binding in at most 10 ms increments, splitting at each requested boundary. The service splits again at each marker. Drawing uses the capture harness with the ordinary camera and a fixed observer. No replay controls are installed on a public build.

To drive a custom sequence set SEAT_REPLAY_MODULE to the absolute path of a local ES module with this shape. Use a different label at every boundary.

```js
export default async function replay(seatReplay){
  await seatReplay.reset('B',{run:async({at,after,read,keyboard})=>{
    await at(100,()=>keyboard.down('KeyE'),'down')
    await at(150,()=>keyboard.up('KeyE'),'up')
    const {state}=await read()
    await at(100+500*state.length,null,'stance')
    await after('lowering',250,null,'contact')
    await after('occupied',200,null,'settled')
  }})
}
```

The legacy base remains the action identity. The cap height and lip come from quadWalls in src/arts-quad.ts. The other benches use the installed [Waterloo MultipliCITY](https://www.landscapeforms.com/ideas/univsersity-of-waterloo) model, its survey in tools/world/findings/model-campus-bench and its live traversal sockets. The high rectangular proxy on a backed seat represents a solid back, but its front edge above the seat is empty in tools/campus-bench.py. Only that edge is exempted during the bend and the terminal sight test. A walk across the bench still fails. The glass test inserts a collision segment at lower start because the 100 ms torso envelope would overlap by 1.2 mm.

## Posture, linked seats and serving replay

From the same root, run the second milestone with a fresh output directory.

```sh
SEAT_REPLAY_MODULE="$PWD/tools/things/sit-anywhere/m2.mjs" node tools/things/sit-anywhere/check.mjs "$PWD/../seated"
```

Append case names to select a subset. The default runs backless, blocked, backed, stool, desk, flip, low, ground, step, pair, reverse, taken, moving, lost, coffee, slice, coffee-stop, slice-stop, coffee-invalid, slice-invalid, phone, laptop and revoked. Append bench, touch, leaf, yellow or silver for the earlier regression cases. PROBE=1 omits images. The serving setup issues an actual unit through the local food lab. The invalidation cases withdraw Life's pending receipt. They leave ownership and the inventory unit alone.

The B replay keeps the live cap for the backless cycle. The other profiles use private support frames on the original interaction or a temporary point at S or G. These are logical replacements. The captured environment still shows the original furniture, not a rendered fixture. The private reader assumes a clear aisle and uses the inferred dimensions in checks 3 and 4. The folding animator test supplies two instance matrices and a stationary patron. The row tests check opening, both claims, reversal and the moving exit with the real activity service. The rig test loads student.glb and measures heel, seat and palm sockets.

For a hosted row, bind each ActionPoint with bench.bindSupport and keep the returned disposer. Supply a fresh valid() check and a clear(from,to) sweep in world metres, including the opening and link paths. offset() returns the current displacement from the authored frame, not a per-tick delta. The fold callback forwards the reservation to the matching index returned by foldingSeats. An owner can veto a pose through fits and supply a fitted table centre or foot bar height. The controller leaves unregistered room and transit owners on their original path.

## Terrain, transit and city census

From the source root with Node 24, use a fresh directory outside source for each browser run.

```sh
node tools/world/findings/spec-sit-anywhere/audit.mjs
node tools/things/sit-anywhere/census.mjs > ../seat-counts.json
PARITY=1 SEAT_REPLAY_MODULE="$PWD/tools/things/sit-anywhere/m3.mjs" node tools/things/sit-anywhere/check.mjs "$PWD/../terrain"
node --test src/things/sit-anywhere/*.test.mjs tests/park-transit.test.mjs
```

Append grass, steps, bench, below, edge, flood, pane or damage to select cases. The earlier leaf, walk, glass, touch, restart and retry inputs are also available. The paired timer uses the same post-return position and ambient population, with the Life bench service temporarily absent for the comparison. For the single-representation grass, Arts stone and quad cap and the same student, PARITY repeats each seated draw at the frozen tick and compares decoded pixels and submission counts. It does not change unrelated scene detail. The damage replay uses a temporary wood part because the planter cap is baked into the quad. It projects availability through the damage callback and syncs, then completes replacement through the damage model. The fixture does not remove the rendered plank.

The census rebuilds each venue floor separately and checks action identity against the smart-object owner, coordinates and grid membership. Patron proximity is a snapshot. A static registration count cannot establish a clear path at every approach or predict future occupancy. The census counts one vehicle per track. Double the train totals for the four-train timetable. Runtime turf creates no grid entries. Live street seats use the placement lifetime, and ION and Route 13 retain their existing rider transforms. The passenger tests move private anchors while the vehicle owner carries the rider.

Stair elevations use the Arts owner profile inferred from the [University photo](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/44/attachments/33) and [City imagery](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44). The 0.50 m treads and 0.975/9 m risers are game dimensions. Porter supplies its own extracted contacts. Other legacy site seats without sockets use the seated base plus 0.461 m, the room owner's 0.732 m approach distance and a conservative clearance check. Picnic sets keep four original points and use the site table profile. The existing room controller owns timed entry, linked shifts and release in interiors.
