# Exterior doors

## Residential stock · M1

Use Node 24 and Blender 5.3.1 from the game root. Choose a fresh, absolute evidence directory outside the source tree. For a script change, run the recipe generator before publishing. The input hash includes the common Blender source.

```sh
node tools/things/exterior-door-family/recipes.mjs
for model in entry storm french patio lights trim meeting bay diamond rectangle screen
do
  node tools/things/asset-pipeline/asset.mjs build exterior-door-family/"$model" --publish --out "$DIR/build-$model" || exit 1
  node tools/things/asset-pipeline/asset.mjs check exterior-door-family/"$model" --out "$DIR/check-$model" || exit 1
done
node --test --test-concurrency=1 src/things/exterior-door-family/home.test.mjs
node tools/things/exterior-door-family/check.mjs 1 "$DIR/play"
```

The shared parts have one metric recipe per kit. The stock audit composes the validated exports twice, using three distinct panel reliefs with two material finishes and five paints. It checks the two faces of each declared box at 1 mm offsets and checks transformed socket frames. The glass and trim retain their own IDs. Only L0 is eligible. The pipeline's approved comparison needs the missing `bay` reference.

The browser runner uses one muted Chrome session and ordinary E events or pointer events on the touch context button. `HOME_DOOR_SMOKE=1` suppresses pictures, the full stock audit and the paired cost run. Use `HOME_DOOR_CASES=tap,hold,touch,locked,focus,partition` or `HOME_DOOR_CASES=storm,occupied,patio,french` to split checks for memory pressure. Use `host` for continuous game frames and walking against closed and open leaves, `routes` for the existing lobby, shop and telescoping doors, `controls` for direct lock, pull, slide and push contacts, and `extras` for the timber screen and the two inserts. `HOME_DOOR_IMAGES=tap-contact,tap-zero` limits evidence to named samples. The optional cost pass alternates twenty pairs after five warmups. The control preserves the fixture shell and disables just the assembly batches. All render times include synchronous readback.

## Host contract

A host supplies a permanent building and unit at a real opening, floor, route, grade, sweep clearance and trim. Use `ExteriorDoors.bind(owner, revision, cuts)` and await the returned lease's `ready` before retiring an old shell. Release the lease on unload. The structural host must supply both sides of the opening. Do not hand over an uncut fixed facade or a classification point. A residential bolt defaults to locked. The optional authorization callback validates the actor on the exterior. Exit from inside remains mechanical.

The DoorHandling provider owns the command channel. Its legacy index cannot offer an external record directly, so the family registers one spatial adapter only while bound. It uses the existing arm, hand contact and stance solvers. The exterior assembly owns the only joint target and emits movement, latch and seating events. Repeated commands, attempted entry behind a storm, a retained French meeting edge and physical blockage are separate outcomes.

The QA stock bay temporarily suppresses the Shakespeare model and its fixed controls. It releases all fixtures on reset and never contributes to the saved residential state. No current generic house exposes a through cut and connected interior at these coordinates. This fixture is separate from permanent placement.

## Reference and limits

* The [Waterloo spring 2026 image, layer 44](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?layers=show:44&bbox=536398,4812370,536458,4812430&bboxSR=26917&imageSR=26917&size=600,600&format=jpg&f=image) covers 60 m at 0.10 m per pixel. At 264 Shakespeare the front walk joins the driveway beside a projecting wing. It establishes the approach only. The test substitutes a level rectangular brick room for the actual building. It cannot establish the door material, handing or measured opening from the overhead photo.
* [Kohltech, patio information sheet, page 2](https://www.kohltech.com/wp-content/uploads/2019/07/Patio-Door-Information-Sheet.pdf#page=2) gives the XO and OX frame at 71.25 × 79.5 inches. The stock frame uses 1.80975 × 2.0193 m. The manufacturer's revision date is unverified. The housing mix, leaf clearances, running aperture, travel and timing are authored values from the spec.
* The physical owner accepts stock reservations only, with floor, route and inside returns provided by the host. The fixtures use their own temporary identity. A through cut is mandatory before any supplied residential owner can retire its shell. No permanent coverage is asserted by these checks.
* For exact event-time tests, the capture clock splits at the requested times and re-registers the solved shapes at each observation. The separate host check runs ordinary game frames, including the 120 Hz solver. The procedural effects are original. Inspect both cue events and audio registrations when replaying muted.


## Powered and commercial banks · M2

Use the same root, tools and output convention as above. The two generators share the metric recipe writer. The commercial generator samples the lower guide, top rocker and winding path from the runtime equations. The first two are extruded by Blender. The runtime keeps every moving section and slat rigid, including those hidden by the hood.

```sh
node tools/things/exterior-door-family/commercial.mjs
for model in section curtain rails drum switches lights-row service public exit controls slider cord screen-wire
do
  node tools/things/asset-pipeline/asset.mjs build exterior-door-family/"$model" --publish --out "$DIR/build-$model" || exit 1
  node tools/things/asset-pipeline/asset.mjs check exterior-door-family/"$model" --out "$DIR/check-$model" || exit 1
done
node --test --test-concurrency=1 src/things/exterior-door-family/*.test.mjs
node tools/things/exterior-door-family/check.mjs 2 "$DIR/powered"
```

The test runner accepts the same smoke and image filters as M1. Case names include sectional, rolling, lobby, sensor, service, shop, failure, garage-key, plate-key, bar-key and cost. The replacement case uses real elapsed time. The fixture holds room readiness across the two 8 s attempts and 2 s wait, then completes the old promises after explicit retry. Only the near shop trial temporarily takes over a real game panel. Other trials fit the reversible stock room at the documented grade. Supplied grants, paired remote, actor tracks and occupancy volumes are QA inputs. The player camera, rendering, owner registry, solver queries, effects bus, controls and activity reservations are from the game.

### Binding a prepared opening

* Pass a connected host cut to ExteriorDoors.bind. The garage roles take sectional or rolling stock. Supply depth, overhead clearance and trim on both sides. A host may request a key switch and top-row glazing on sectional stock. Switch, release, lift and cord contacts have separate sockets. Send a paired equipment press through the motor phase with part receiver and the actual origin, approach or inside flags and actor. The pairing callback and the unobstructed segment are required. No free remote is given to a player.
* Service accepts exitOnly and glazed. For common entrances use lobby with a button and reader, or sensor for a centre-parting pair with side pockets. A lock policy, one-cycle grant and motor power have separate entry points. Sensor observations take a world foot position and the velocity component along the outward normal. Positive on the inside and negative on the outside approach the threshold. Connected, visible, permitted arrivals can open the bank. Occupants protect the sill independently of admission.
* For a prepared near single shop use storefrontCut(layout,model,panel,host) and supply the StorefrontKit adapter from the host if installed. Pass its cut to bind before retiring the old owner. The existing panel's exact group, glass, notice, bar, handedness, height and District key stay together. The adapter writes the solved fraction to that same panel. A bare stock cut uses the separate Blender public leaf. Never install both on one opening. Release the host lease before recycling its model. Pairs, telescopes, repair overrides and all unsupplied openings remain with their existing owners. There is no startup scan or citywide adoption.
* Stage host resources with the optional stage(signal) hook. Wait for the lease to become ready. Failed replacement retains the previous set. Dispose the lease when leaving. No player state, press or grant from a QA fixture is saved.

### Construction evidence

The [Waterloo Region Housing guide, §§2.13–2.14](https://www.regionofwaterloo.ca/media/eh4apibh/wrh-affordable-housing-design-guidelines.pdf#page=15), dated 2020 and revised in 2021 per the spec inventory, separates sensor entrances, exit doors with no outside hardware and insulated powered garage panels. The [Waterloo spring 2026 image](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?layers=show:44&bbox=536398,4812370,536458,4812430&bboxSR=26917&imageSR=26917&size=600,600&format=jpg&f=image) shows a projecting garage beside the short walk. Its 0.10 m pixels and roof occlusion do not identify the mechanism. The [Garaga installation guide](https://www.garaga.com/ca/information/steps-change-door/step-3-installation) adds 610 mm beyond height for rear clearance. The [rolling service door](https://www.overheaddoor.com/commercial/commercial-details/rolling-steel-service-doors-610) is the separate hooded steel reference. Manufacturer revision dates are unknown. The 8 s and 16 s travel, pitches, radii, folding profile, inferred hardware and finishes are authored. The lobby cycle and control dimensions use the game's EIT analogue.

The [Glove Box elevations](https://pub-kitchener.escribemeetings.com/filestream.ashx?DocumentId=11665#page=5) dated 4 February 2021 returned HTTP 403 during this build. The service leaf and its vision light use the authored dimensions. The approved brick-window bay and reference photo are missing from this source, so an approved comparison and its replay are unavailable. A standalone rig view can only show the exported construction. The surrounding temporary room, its lawn mask and the travel cameras are QA fixtures. No shop, apartment or garage adopts this family on startup. StorefrontKit is absent in this revision. The shop trial uses a test subscriber on the installed DoorHandling contract and keeps the live host geometry.

## Breaches, repair and replacement · M3

Run from the game source with Node 24, using a new evidence directory outside source.

```sh
node --test --test-concurrency=1 src/things/exterior-door-family/*.test.mjs
node tools/things/exterior-door-family/check.mjs 3 "$DIR/breaches"
```

Use HOME_DOOR_CASES to split the Chrome run into wood, steel, ordinary, laminated, miss, inventory, jam and primary. Include cost with ordinary for 5 warmups and 20 alternating pairs with readback. The control keeps the room and hides only the fitted door batches. The regular player attack in primary uses the scene's left mouse button, avatar hand, live solver and world DamageModel in an empty browser context. Run it last. The renderer, solver, effects bus and DoorHandling registry are live for the other cases too. Their deterministic contacts and repair crew use a separate DamageModel, so they can start fresh and cannot wound the regular player. The wood and steel tests carry the two validated JSON saves through an actual shop visit and page reload. The loop over individual removable components is in damage.test.mjs. It targets measured boxes directly, including normally covered surfaces.

### Host integration

* Supply laminated on a cut for laminated glazing. Keep stable unit, level and opening identities. A refreshed binding reconnects to the authoritative material records by part ID. ExteriorDoors.read returns active geometry plus condition, support, serial, job phase and mass. ExteriorDoors.parts is the current DoorHandling inventory. The fixed member has its own surround key.
* Ordinary hand and solver impacts use the existing DamageModel surface lookup. A provider that already confirmed first contact can supply a world point, direction, incident, serial, generation and observed revision through ExteriorDoors.apply. Use the Hit and Work types in damage.ts. Kicks use the actual closing stile and tax its keeper once. The DoorHandling force adapter accepts a confirmed kick with retention set to kick. No extra input or automatic entry action is installed.
* Supply authorizeRepair(actor, part, job) from the host. Book the work, transition to working and then finish with a requested amount or replacement. A cancelled job or further damage invalidates completion. A failed clearance check consumes nothing. Retry that completion after the opening clears. The owner of the job retains tools, payment and scheduling.
* ExteriorDoors.releases returns copies of the durable release receipts. Without a debris owner the missing shapes stay absent, with no independent loose simulation. The solved reaction is recorded once. No impulse is allocated to a piece without a physical owner. bindFoley replaces the local cue source while keeping perception events.
* The local bay uses reversible stock. Only the shop case takes over a real near single shop panel, including its original indexed hardware, notice faces and glass. The StorefrontKit subscriber is a fixture. City placement remains the host and milestone 4's responsibility.

The [Waterloo spring 2026 imagery](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44) establishes the walks beside the driveway and apartment block at 10 cm per pixel. Roofs obscure the hardware. The [Region's housing guide, sections 2.13–2.14](https://www.regionofwaterloo.ca/media/eh4apibh/wrh-affordable-housing-design-guidelines.pdf#page=15), PDF modified 15 November 2021, distinguishes the glazed sensor entrance, blank emergency exit face and insulated powered garage. These are construction references. Damage steps, hand injury, timing, mass allocation, coating marks, cracks and the temporary room are simulation choices. M3 reuses the existing Blender exports and their indexed ranges without adding geometry or texture maps.

## City coverage · M4

Use a fresh external directory for the capture. The census writes one JSON document to stdout. It uses the current plan and classification cells, including unloaded buildings.

```sh
node tools/world/findings/spec-exterior-door-family/audit.mjs
node tools/world/findings/spec-storefront-kit/audit.mjs
node tools/things/exterior-door-family/census.mjs > "$DIR/census.json"
node tools/things/exterior-door-family/check.mjs 4 "$DIR/continuity"
```

The census separates classification points, edge probes, split roof probes, model leaves and unsupported outlets. Status shares use all input rows per city. Use the leaf rows alone for ownership. Adopted means the panel passed a real near-model handoff fit, left and right transforms and pane mask restoration. The runtime takes over only while the connected ground floor is furnished and visible. Runtime counts are in the live JSON files. The telescope uses an explicit AL north track crosswalk. The maximum density calculation places a disc against every pair of thresholds. The 87 m result includes the room unloading margin.

The street adapter transfers paired leaves together on their District keys. The existing glass, notice ranges, return, hardware and hand stay on the original groups. The two stiles overlap by 5 mm at rest. Only a joint sweep ignores its own opposite mate, which swings away around the other jamb. Movement and camera queries still see both. The service restores the original indexed ranges on release. Repairs keeps its fire override. Fixed homes and lobbies have no connected host cut. A point on the classification layer alone never creates one.

The capture reads raw RGBA before JPEG encoding. The second pass skips the damage attribute and fragment calculations on batches with no visible damage marks. Any visible mark restores the full shader for its batch. The saved field counts bytes of per-vertex attribute input omitted, without claiming GPU allocation savings. Host shop meshes keep their existing material. The mask measures stock pixels by hiding the door alone. At 202 m the fixture roof hides the opening. The garage control keeps the room and removes only the door. The peak pass uses two isolated scenes of 200 instances each sharing the real sectional batches. This measures colour submissions without shadows. With no proven lower triangle mesh it retains full geometry at every distance and exceeds the proposed triangle ceiling. The stress batches are diagnostic and do not replace production shops.
