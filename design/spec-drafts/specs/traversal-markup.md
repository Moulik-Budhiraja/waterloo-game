# Traversal and pose markup on every asset

## Summary

Traversal markup is the shared record of what a body can do with each building, prop and piece of ground. It covers grabbable ledges, vaultable tops, climbable ladders and fences, seats, lean surfaces, lie-down spots, hiding spots and water entries. A generator derives most records from geometry, and a small set of hand-marked rows covers what geometry cannot tell. Movement and pose features ask one service and get the same answer for Dana Porter's steps, an Arts Quad bench and a porch railing. The service describes places only. Other items own the key press, the animation, the timing and who occupies a seat.

## References

I checked every page on 23 December 2026 unless a line says otherwise. I timed no footage for this spec, and it sets no animation time.

* [Player Movements in Fortnite Creative](https://dev.epicgames.com/documentation/en-us/fortnite/player-movements-in-fortnite-creative), undated in the text I received. It says a running player presses jump to hurdle an obstacle automatically, and that a mantle can catch a fall. Take the principle that the obstacle offers the move and the player uses the ordinary movement keys.
* [Foothold-Core](https://github.com/gregorik/Foothold-Core), an open source traversal plugin for Unreal Engine 5.8, version 0.1.1 in its notes, undated. It finds ledges without authoring, needs a top at least 0.20 m deep and a face at least 70° from horizontal, and uses authored ladders with 0.30 m rung spacing. Take the split between generated ledges and declared ladders, and the 70° face limit. Do not take its 0.20 m depth limit, because it would discard every railing.
* [Smart Objects overview](https://dev.epicgames.com/documentation/unreal-engine/smart-objects-in-unreal-engine---overview) for Unreal Engine. The page body did not load for me, so I rely on a search summary of it. It describes a definition with slots, and a separate claim that an agent must release. Take that separation. Claims stay with the owners named under Interfaces.
* [Game Animation Sample](https://dev.epicgames.com/documentation/unreal-engine/game-animation-sample-project-in-unreal-engine), undated. It has test blocks of different sizes for ledges and vaults. Take the practice of a compact course of measured blocks.
* [Ontario Building Code article 9.8.8](https://www.buildingcode.online/1339.html), an unofficial copy of the 2012 code that notes the 2024 replacement. An exterior guard for one dwelling may be 0.900 m high where the walking surface is no more than 1.800 m above the ground. Other guards are 1.070 m. Use 0.900 m for the porch railing fixture.
* [OSHA 1910.23](https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.23), a United States rule. Rungs are 0.25 to 0.36 m apart, a fixed ladder is at least 0.41 m clear in width, the clearance behind it is 0.18 m and side rails rise 1.1 m above the landing. Use these only for the ladder fixture and for limits that recognise a ladder. The equivalent Ontario regulation refused my request, so I make no claim about it.
* [Porter plan](../../src/porter-plan.ts) and [Porter mesh](../../src/porter-skin.ts) give the library steps. [Arts furniture](../../src/arts-furniture.ts) gives the benches, [site.ts](../../src/site.ts) the walls, hedges and fences, [aquatics.ts](../../src/aquatics.ts) the pool, [park-lake-plan.ts](../../src/park-lake-plan.ts) the lake and [physics.ts](../../src/physics.ts) the present ledge rule. These are model measurements.
* I found no usable photograph of a Lester Street porch railing, and none of the porch code I read for the block draws one. Listing pages for the street did not load. The railing is therefore a fixture here, and its real shape belongs to `porches-steps-and-stoops`.

## Player experience

I walk up to the Dana Porter steps and sit on the tread I am looking at. My feet rest two treads down, and I can choose a place on either side of the rails. On the Arts Quad I sit on a bench, lean on a table, or run at the bench and go over it. On a porch I rest my hands on the railing and see the same railing work as an obstacle from the lawn. None of these places needs a sign or a special prompt.

When I reach for an edge, my fingers land on the edge I see. If a bench is taken away, I cannot sit on the air where it stood. A ledge on a bus moves with the bus. A thin fence offers a hold and a way over, and never a place to stand.

In a poor version a hand closes on an invisible collision wall a metre above a rail. A seat faces a wall, or the feet hang through the step below. A window offers a lean while its door swings away. One bench works and an identical bench beside it does not. A hiding spot shows my whole body through its open side.

## Behaviour and numbers

Use metres east, up and south. Placement yaw follows [placement-data](placement-data.md): forward is (sin yaw, cos yaw), and 0 faces south. The `walk.go` yaw is different, because it points from the player to the camera. Every limit below is inclusive with a tolerance of 0.000001 m or 0.000001 radian, chosen to absorb rounding without changing a visible size. All values marked chosen are design choices.

### The feature record

Each feature has these fields.

| Field | Content |
| --- | --- |
| `id` | `owner/unit/part/kind/n`, stable across reloads |
| `kind` | `ledge`, `vault`, `climb`, `seat`, `lean`, `lie`, `hide` or `water` |
| `source` | `marked`, `contract`, `asset` or `generated` |
| `parent` | The body, room, vehicle or terrain that carries it |
| `frame` | Local origin, yaw and outward normal in the parent |
| `run` | A straight segment, or a polyline whose sag is at most 0.02 m |
| `level` | Outdoor, or a room and floor |
| `material` | The physical material of the touched part |
| `revision` | A whole number that rises on every change |
| `state` | `ready`, `blocked` with a reason, or `gone` |
| `data` | The measurements for that kind |

Store the frame in the parent's space and compute world space on read. The record has no player state, key, animation name or duration.

### Ledges

A ledge is an edge between a top face and a side face. Generate one when all of these hold.

* The side face is at least 70° from horizontal, following Foothold-Core.
* The top slopes at most 30°, chosen because a palm slides on steeper stone.
* The unbroken edge is at least 0.35 m long, chosen to hold two hands of about 0.10 m with a gap. Trim 0.05 m from each end so no finger wraps a corner.
* The top is at least 0.04 m deep, chosen to fit bent fingers.
* The space 0.10 m above and 0.10 m in front of the edge is empty, chosen to fit a hand.

Publish top height, depth, slope, face angle, the drop to the support in front and headroom above the top to a limit of 2.50 m. Set `hold` to `none` on a `plant` top, because leaves bear no hand. Otherwise set it to `stand` when the depth is at least 0.47 m and the headroom at least 1.90 m, and to `hands` in every other case. The 0.47 m is today's rule, 2 × 0.235 m, from `Walker.grab`. At 0.469 m the edge gives hands only. A railing 0.05 m deep gives hands only.

Do not filter ledges by height from the ground, because a player may reach them from a roof, a car or water. The movement owner compares the drop with its own reach. `Walker.grab` now accepts a rise of 0.13 to 1.84 m. It has two sources today: a `Barrier.ledge`, and any walkable `Physics.height` surface at least 0.46 m above the feet, which needs no ledge record. It never sees bodies registered with physics-and-ragdoll. The player controller has a third route: the owner of a movement plan may answer `beforeMove` with a `grip`, and `step.ts` starts a mantle from it. That is where `ledge-grab-and-mantle` can hand over a feature from this service.

### Vaults

A vault is a pair of opposite ledges on one obstacle. Generate one when the height above the approach is 0.30 to 1.40 m, the depth at most 1.20 m and the straight run at least 0.60 m. These are chosen: below 0.30 m a body steps over, 1.40 m is about chest height on the 1.74 m person, and 1.20 m is the longest body-supported crossing I want without standing on top. Require a clear standing place 0.60 m beyond the far edge, unless the drop there is greater than 1.80 m. In that case set `far` to `drop` and publish the drop up to a search limit of 12 m. A result beyond 12 m reads `deep`.

Measure each side separately, at the middle of the run. A 0.900 m railing on a porch deck 0.360 m above the lawn is 0.900 m high from the deck and 1.260 m from the lawn. Both qualify. On a deck 0.600 m high the lawn side is 1.500 m, so only the deck side is a vault, and the lawn side remains a ledge.

Tag the top `plain`, `rounded`, `spiked`, `barbed`, `hot` or `plant`. A hedge is a vault only when it meets the size limits, and its depth is the larger of the solid and the drawn depth. Otherwise a body would land inside leaves.

* The long [Arts Quad hedge](../../src/arts-quad.ts) has a solid radius of 0.42 m, so its solid is 0.84 m deep and 1.00 m high. Its drawn shrubs stand 0.26 m either side of the line, and `clippedShrubs` puts sprigs up to 0.385 m from each shrub centre. That is 2 × 0.645 = 1.29 m before leaf width, which is over 1.20 m. It gives no vault.
* The north section has a solid radius of 0.80 m, so it is at least 1.60 m deep and gives no vault.
* The campus hedges in `site.ts` have a solid radius of 0.27 m and a drawn half width of 0.3345 m. They are 0.669 m deep and qualify where their height does.

### Climbs

A climb has a base, a top, a facing, a width and a style.

* `rungs` needs at least three rungs, an even pitch of 0.20 to 0.36 m and a clear width of at least 0.29 m. The upper pitch and portable-ladder width are the OSHA figures. The lower pitch is chosen to include playground ladders. Publish every rung height, the toe clearance and the top exit.
* `mesh` is chain-link or netting that takes fingers and toes.
* `rails` is a fence with horizontal members no more than 0.60 m apart, chosen as one high step.
* `none` is a smooth fence that only a ledge can beat.

The fences drawn by `site.ts` are 0.52 to 2.24 m high, with rails only at 0.22 m and 0.04 m below the top, and pickets every 0.28 m. The rails are h − 0.26 m apart, so a fence above 0.86 m reads `none`, not `rails`.

Reject even pitch when any gap differs from the mean by more than 0.02 m, chosen as the limit for a repeated foot motion. Publish the top tag used for vaults. Ladders come from named asset parts or hand marks. Never guess one from a picture on a flat wall.

### Seats

Generate a seat slot on a top at least 0.28 m deep and at least 0.60 m wide per person. The 0.60 m spacing comes from the bench places at −0.6, 0 and 0.6 m. The 0.28 m is chosen as the shortest support for a thigh. Require 0.95 m of clear height above the top, chosen for a seated torso and head.

| Posture | Top above the feet | Feet in front of the edge |
| --- | --- | --- |
| `low` | 0.10 m to less than 0.30 m | 0.60 to 0.95 m |
| `upright` | 0.30 to 0.56 m | 0.30 to 0.60 m |
| `perch` | More than 0.56 m to 0.85 m | On a footrest, or hanging |

The bands are chosen. Arts benches sit inside `upright` at 0.457 m. Some wall seats in `site.ts` reach about 0.644 m, so those read `perch`. At exactly 0.30 m the posture is upright, at 0.56 m upright and at 0.85 m perch. Higher tops give no seat.

A solid top is not always a seat. `Bounds.box` for a backed Arts bench rises 0.838 m to the top of the backrest, while its board is 0.457 m high. A campus bench box also ends at its back, 0.86 m up. An adapter must publish the seat board, and the box top only as a ledge.

For steps, let r be the riser and t the tread. Feet on the centre of the kth lower tread are kr below the seat and (k − 0.5)t in front of its edge. Test k from 1 to 6 and take the first upright result, or else the first low result. The drawn tread under both feet must be within 0.02 m of the computed height.

The walked surface is different from the drawn one. `porterFloor` and `stepWalk` are smooth ramps that pass r / 2 below each tread at its centre. That is 0.0807 m at Dana Porter and 0.0542 m on the Arts steps. The step adapter therefore publishes the drawn tread profile. At a tread centre, `Physics.height` may differ from it by at most r / 2 + 0.02 m. That is 0.1007 m and 0.0742 m. Feet are placed on the drawn tread.
A tread too short for the feet limits gives no seat. Where the kth lower support is the flat ground beyond the last step, the feet may rest anywhere on it within the posture's range. Use the point nearest the middle of that range. The bottom Dana Porter tread is 0.161375 m above the 5.472 m forecourt constant, but the paving 0.2 m beyond the last step is at 5.440 m in the game. The feet go 0.775 m forward, 0.193 m down, and the posture is low. If r is 0, no step exists and the rule returns nothing.

* Dana Porter: r = 1.291 / 8 = 0.161375 m and t = 0.354 m. With k = 2 the drop is 0.32275 m and the feet are 1.5 × 0.354 = 0.531 m forward. The posture is upright.
* The Arts Lecture Hall flight: r = 0.975 / 9 = 0.108333 m and t = 0.500 m. With k = 2 the feet would be 0.750 m forward and only 0.216667 m down, so upright fails. With k = 1 the feet are 0.250 m forward and low fails. k = 2 passes low, because 0.216667 m and 0.750 m are both in range. The nine risers form three curved flights of three with landings between them, so the search must read the real profile. The third tread of a flight is one riser, 0.108333 m, above its landing. It uses the flat ground rule above, with feet at 0.775 m, and is low.

Pack slots evenly in each clear run. The count is floor(run / 0.60), and the spare length is shared at both ends. A run of 0.599 m gives none. A person uses a slot from its front, so also require a clear approach capsule of 0.29 m radius at the feet. Raise its bottom by 0.20 m, the player controller's step limit. Without that, the next Dana Porter riser, 0.177 m behind the feet and 0.161 m high, would block every step seat.

### Leans, lying and hiding

* `lean/back` needs a face within 10° of vertical, at least 1.35 m high and 0.60 m wide. `lean/rail` needs a top 0.85 to 1.15 m high and at least 0.04 m deep. `lean/pole` needs a radius of 0.04 to 0.25 m and a height of at least 1.50 m. These are chosen for shoulder and elbow contact on the 1.74 m person. Moving doors, curtains and bare hedge faces never give a lean.
* `lie` needs a clear top at least 1.90 by 0.50 m with a slope of at most 8° and 0.60 m of clear height. The length is chosen to exceed the 1.74 m person by 0.16 m. The width is chosen so a 0.584 m bench qualifies. Furniture supplies its own head and foot targets. For open ground use `lieAt(point, yaw)`, which allows 15° on terrain and stores nothing.
* `hide` is always hand-marked. Give a cavity, a posture, an entry point and a list of openings. The chosen minimum cavities are 0.60 × 0.60 × 1.80 m standing, 0.70 × 0.70 × 1.10 m crouched and 1.90 × 0.70 × 0.55 m lying. For a viewer direction, publish cover from 0 to 1 as the covered share of 12 fixed body points. Zero covered points give 0 and 12 give 1. `hiding-spots` decides whether a searcher sees the player.

### Water entries

A water entry joins dry support to a registered water surface. Publish water height, bottom depth 1.00 m out, freeboard and one of these types.

* `wade` has a walkable bottom from dry ground into water.
* `steps` has treads that continue below the surface.
* `edge` is a deck, dock, quay or bank with a drop.
* `ladder` links to a climb that reaches below the surface.

Set `exit` to `unaided` when an edge has at most 0.50 m of freeboard. This is chosen as a push up from the water with straight arms. A higher edge reads `none` unless a marked ladder, rock or stair helps. The Silver Lake quay is −4.821 − (−6.267) = 1.446 m above the water, so it is an entry and no exit. The walked top of the cove rocks is −5.381 + 0.095 − (−6.267) = 0.981 m above the water. The present game refuses to let a swimmer leave where the ground is more than 1.10 m above the lake, and `tests/silver-stroke.test.mjs` covers the return at both coves. Mark the cove rocks by hand as an exit.

The drawn shore is rougher than the walked shore. In [park-beaches.ts](../../src/park-beaches.ts) the drawn rock tops vary at random from 0.925 to 1.038 m above the water. The boulders round the quay reach about 0.7 m beyond its walked edge. Each marked lake row therefore declares the walked edge as its line and records the drawn range as evidence.

The PAC tank is now a solid 0.382 m blocker with one drawn ladder step at 0.121 m and a painted water sheet at 0.063 m. Three ladders are drawn: two on one long side of the big tank, near its ends, and one at the small tank. Mark all three `blocked` with the reason `no-water`. They become ready when the pool owner registers real water and lower rungs. Never report swimming there before that.

### Where the numbers come from

Use sources in this order: a hand-marked row, a furniture contract, an asset record, then generation. A higher source replaces a lower one for the same part and kind. A marked `forbid` row removes a feature and must give a reason. Merge generated duplicates when their edges are within 0.05 m and 5°, chosen to be smaller than two separate rails.

Generate from the solid shape, then compare with the drawn part. Along every ledge, rail, rung and seat edge, the two may differ by at most 0.02 m, chosen as a gap hidden by a palm. When they differ more, use the declared grip line if there is one. Without one, publish `blocked` with the reason `mismatch` and list it in the audit.

Four shared shapes need their own rule, because the plain comparison would refuse all of them.

* **Plants.** Compare only the top height. Leaves have no exact side, and `hold` is already `none`.
* **Steps.** Use the tread rule under Seats.
* **Wall caps.** The retaining walls in `site.ts` have a solid radius of 0.176 m and a drawn cap 0.449 m wide. The sides differ by 0.0485 m and the tops by 0.017 m. The adapter declares the drawn cap edge as the grip line.
* **Bicycle racks.** One solid box 1.03 m high surrounds open hoops. Publish it as `blocked` with `mismatch`, and give no seat, ledge or vault on it.

This matters at Dana Porter. The drawn stair rail is one straight tube, not a line parallel to the steps. In library coordinates its crown is at 6.763 + 0.017 + 1.067 − 0.37606 × (v − 27.795). That is 0.811 m above the first step edge, 0.896 m above the fourth and 1.009 m above the last. The collision line beside it runs flat at 6.763 + 1.033 = 7.796 m. At the forecourt height of 5.472 m that is 2.324 m, or 1.196 m above the bottom end of the drawn rail at 6.600 m. A generator that trusted the wall would put hands in empty air. Declare the rail tubes as grip lines from the constants in the Porter plan and mesh, because the rails are drawn only when the player is near. Leave collision with its owner.

## States and edge cases

* **Loading.** `ready(level)` is false until all sources near the point have answered. While it is false, movement keeps both existing `Walker.grab` paths. Never mix both answers for one obstacle.
* **Removal.** When a registered physics body breaks, leaves or loses support, mark its features `gone` in the same physics step. Raise the revision before the next query. A held grip receives one `changed` event, and its movement owner starts the fall.
* **Removal of older objects.** Benches, walls, fences and room blocks are plain `Barrier` rows and send no event. `ArtsFurniture.set` and `take` change a bench silently. Their adapter compares `present`, `timber` and the tops on each feature update, so these features become `gone` on the next update. `check` also reads the live object, so it refuses a missing bench even before that update.
* **Partial damage.** Rebuild only the changed part. Split a broken edge into runs and discard any shorter than the limits. A bench with one lost board uses the surviving clear width.
* **Moving parents.** A feature on a bus or door keeps its local frame. Point velocity comes from physics. A turning door offers no lean, seat or vault while its speed exceeds 0.05 m/s at the edge, chosen as visible motion. A closed door leaf also gives no lean, because it can open under the body.
* **Walls, glass and floors.** A query returns only features on the caller's level with a clear route from chest to contact. Glass, a closed door and a floor slab block the route. An open doorway does not. Intact glass is a valid back lean when its owner says it bears a person. Its breakage removes the lean.
* **Both bodies.** Contact puts load on the object as well as the person. Publish material, part ID and point so the user can pass the force to physics. A loose chair may slide or tip. A fixed bench does not. This service applies no force.
* **Crowds.** Another person may block a slot. Return the slot with its contract link, and let the reservation owner refuse it. Two people never get a reservation from this service.
* **Weather and season.** Geometry does not change with light or rain. Read wet, ice and snow from their owners as tags at query time. Snow deeper than 0.05 m on a top marks a seat `covered`, chosen as enough to hide the surface.
* **Stale use.** A caller passes the ID and revision to `check` before it commits. A different revision, a blocked route or a missing parent returns a reason and changes nothing.
* **Failure.** A bad row or asset disables only itself and names the file. The previous valid revision stays. A failed cell retries after 2 s and once more after 8 s, then reports a gap. These times are chosen to avoid repeated work in view. Placement-data already retries a failed read once itself.
* **Errors at startup.** An error thrown from `setup` rolls back every feature and shows the game's failure screen. An error thrown from `update` releases this feature and every feature that requires it. Catch each adapter, asset and row separately in both places, record the failure and continue with the rest.
* **Restart.** `walk.things.stop()` and `restart()` act on every feature, and no single feature can be stopped. Stop cancels jobs and drops listeners. A late result with an old generation number is discarded. Starting again gives the same IDs in the same order.
* **Saves.** Save nothing. Rebuild from sources and let owners restore changed parts.

## Interfaces

### Files

Put runtime code in `src/things/traversal-markup/`, tools in `tools/things/traversal-markup/` and any shipped data in `public/assets/things/traversal-markup/`. Export `thing.ts` with the ID `traversal-markup` under the [feature module](feature-modules.md) rules. Require `asset-pipeline`, `placement-data` and `physics-and-ragdoll`. The build finds the folder itself, so `catalog.ts` needs no edit. Clean up through `ctx.signal` and `ctx.onCleanup`.

`src/main.ts` also changes, for two reasons. `window.walk` is made there and needs a `traversal` getter. The feature context also has no reference to `CampusProps`, which owns the Arts furniture and the outdoor action points. Export a `WeakMap` from this item, and let `main.ts` store `site` in it under `city` before the host is created, as it already does for `links` and `lightingScenes`. Furniture models load at the same time as features start, so read them from `update` and not from `setup`. The course and its captures live in this item's own folder.

### Service

Return it as `service` from `setup`. A consumer lists `traversal-markup` in its own `requires` and calls `ctx.get('traversal-markup')`. Without the `requires` entry, `ctx.get` throws.

| Call | Result |
| --- | --- |
| `near(point, radius, kinds, level)` | Features sorted by distance and then ID, for a radius up to 12 m |
| `get(id)` | One feature, or nothing |
| `check(id, revision, actorShape, from)` | Success, or a reason and limiting part. It uses physics `sweep` and `overlap` |
| `lieAt(point, yaw)` | A computed place on open ground, or a reason |
| `cover(id, viewer)` | Hiding cover from 0 to 1 |
| `register(owner, adapter)` | A remover. The adapter lists units and reports changed parts |
| `supportAt(point, level)` | The stable top under a point, with normal, lip and revision |
| `surface(id, part)` | The exposed polygon and transform |
| `approach(actor, part)` | A clear stance, or a reason |
| `changed(listener)` | A remover. Events carry ID, old and new revision, and state |
| `ready(level)` | Whether nearby sources have finished |

The last five names are the ones [pick-up-and-hold](pick-up-and-hold.md) already requests. Queries are pure and return frozen records.

`near` throws on an unknown kind or level, and on a radius over 12 m, so a spelling mistake never looks like an empty place. `register` throws on a duplicate owner or an unknown kind. For an unknown ID, `get` returns nothing and `check` and `cover` return a reason.

Listeners run after the step that made the change. State and revision are already updated by then, so `get` and `check` never wait for a listener. Call each listener separately, catch and record what it throws, and carry on with the others. Hand over at most 64 events per frame and keep the rest in order for the next one. The 64 is chosen, not timed.

### Inputs from dependencies

* [Asset-pipeline](asset-pipeline.md) reads the model. Its feature returns no service, so `ctx.get('asset-pipeline')` throws. Import `readAsset`, `shapesFor` and `socketsFor` from `src/things/asset-pipeline/index.ts`. Its `Manifest` type has no extension field today, and an unknown key passes through without validation. This item adds an optional, validated `extensions` field holding `traversal-markup`, version 1. That changes `src/things/asset-pipeline/index.ts`, and every shipped manifest must still load unchanged. On revision 63aa1000 `readAsset` accepts 116 files under `public/assets/things/`. The extension refers to the plain part, shape and socket IDs in the manifest, not to GLB node names, and it must survive a round trip.
* [Placement-data](placement-data.md) holds hand-marked rows in the families `marks`, `hides` and `water` under the owner `traversal-markup`. Register all three in `setup`, because a query on an unregistered layer throws. Read them with the asynchronous `query`, and release each handle when its cell unloads. Use a parent support for marks on objects. `supportY` returns nothing for a parent support, so this item resolves the height from the parent's frame. Each row has evidence, a confidence and a kind. The input directory is `tools/things/traversal-markup/placements/FAMILY/`.
* [Physics-and-ragdoll](physics-and-ragdoll.md) gives `sweep`, `overlap`, `support` and registered bodies. Its `removed` event fires only for registered bodies. `replaceParts` sends no `removed`, so compare the body revision after each step as well. Subscribe once at setup to the live service, because `ctx.physics.bodies` returns the lab's service while a lab is open. Every older wall and room face has the single material `wall`, and terrain is only `turf`, `road` or `hard`. Publish a finer material only when the adapter knows it from its source file.
* [Furniture-asset-contract](furniture-asset-contract.md) will own `points` and `reserve` for furniture. It is not built, and neither is `furniture-interactions`. Until it exists, a legacy adapter reads the `ArtsFurniture` items and their `seats` through the `site` link above, publishes them with source `generated`, and leaves the reservation owner empty. When the contract arrives, project its points as `contract` features with the same IDs, send every reservation back to it and remove the legacy adapter.

Older code has no manifest. Write one adapter for each shared shape source, not for each place: `Bounds.box` tops, `Physics.stairs`, the Porter and Arts step functions, `ArtsFurniture`, `site.ts` walls, hedges, fences and racks, `Life` seat points and room blocks. An adapter may name a source file and must not contain a street name or world coordinate. Four sources have gaps.

* `Barrier` has no stable ID, part ID or change event. Build its unit ID from the adapter name and its rounded position, and add a number only when two are equal.
* `Bounds.box` makes four thin lines with the shared `partition` size. Rebuild one box from them and do not treat each line as a rail.
* `Physics.stairs` holds only the active room's flights, as smooth ramps. `treads` is present only for the raked lecture halls. A flight without it gets no step seat, and the audit lists its owner as `partial`.
* `Activity.seat` adds a point with no ID, owner or reservation. Publish it with the seat owner missing, so the audit can count it.

### Hooks for dependent items

| Item | What it receives |
| --- | --- |
| `ledge-grab-and-mantle` | Ledges with the exact grip line, `hold`, drop and headroom |
| `vault-and-hurdle` | Both sides of a vault, depth, top tag and far landing |
| `ladder-climbing` | Rungs, facing, toe clearance and top exit |
| `sit-anywhere` | Seat slots, posture, feet and the reservation owner |
| `lean-and-idle` | Back, rail and pole leans with material |
| `hiding-spots` | Cavity, entry, openings and `cover` |
| `pick-up-and-hold` | Its five named calls |
| `tree-climbing` | `register` for branch features from `tree-framework` |

I found these eight by searching the wishlist files for this ID. None of the eight has a folder in `src/things` yet, so every check below tests this service alone. Later items that inherit data through them are fence climbing, ledge hanging, water entry, lying down, player recovery and [movement-test-courses](movement-test-courses.md). That last item is built. Its `families` list in `tools/things/movement-test-courses/routes.mjs` names an owner with a positive route, a refusal and a recovery, and each must be a real case. The movement owners add those entries when they can move a body.

### Existing callers

`Bounds.box` creates a ledge only when it has no owner, both sides are at least 0.65 m and the height is 0.48 to 2.40 m. Two planted vault roofs add their own. These files use that data or the mantle built on it:

* `Walker.grab` and `Walker.tick` in `src/physics.ts`, and [player-controller step.ts](../../src/things/player-controller/step.ts), which calls `grab`.
* `src/things/movement-test-courses/sites.ts` and `src/things/jump-and-landing/qa.ts`.
* `routes.mjs`, `measure.mjs`, `assert-route.mjs` and `sites.test.mjs` in `tools/things/movement-test-courses/`, and `tools/things/jump-and-landing/landings.mjs`.
* `tests/free-roam.test.mjs` and `tests/park-roof-contact.test.mjs`.
* Files that only read whether a mantle is running: `main.ts`, `life.ts` and `recovery.ts` in `src/`, and in `src/things/` parts of `capture-harness`, `player-controller`, `player-activity-state`, `held-props-and-grips`, `physics-and-ragdoll`, `food-and-drink-items`, `ground-material-behaviour`, `touch-hud-layout` and `movement-test-courses`.

Keep the field and its behaviour until `ledge-grab-and-mantle` takes over. The new service reads the same solids and does not write to `Barrier.ledge`.

A comparison tool must list each old ledge with its new match. The benches show why the new rule is wider: their depths of 0.584 and 0.610 m miss the old 0.65 m limit, while the 0.889 m tables pass it.

### Development view

Expose `walk.traversal` only where `window.walk` exists, which is localhost with `?qa`. It offers `near`, `get`, `check`, `cover`, `stats`, `ready`, `course(on)`, `show(on)`, `fixture(name, options)` and `enabled(on)`. `show` draws coloured edges and foot marks. `course` builds the fixture below, and `fixture` applies the changes named in the checks. `enabled(false)` skips this feature's update and generation, which is the only way to compare frames with and without it. None of these exists in normal play.

`course(on)` registers each piece as a static physics body with box shapes, except the moving wall of check 13, adds a plain mesh, because bodies are not drawn, and registers its own adapter. The player controller can stand on registered bodies, but not on a `Bounds.box` top. `registerBody` refuses a static body that sinks more than 0.02 m into terrain or another body. Sample the terrain under the slab first and rest the slab's underside on the highest sample. If that sample is above −2.02 m, fail the setup and report it. `walk.go` resets rooms, activity and seats, so call it before `course(true)`.

The capture adapter uses `registerCapture('traversal-markup', …)`, only when `__take` is in `window`. Its parameters are `{course, show, fixture}`. The harness replaces the clock, so a slice that waits for elapsed time would never end there. Count units of work for each slice, and let the adapter's `ready` finish generation by itself.

## Coverage

Generated kinds apply everywhere in Waterloo and Kitchener, on every loaded solid, floor and piece of terrain. No chance is involved. Order units by owner, unit and part before numbering, so loading order cannot change an ID.

These counts come from text searches of the source on 23 December 2026. They show size only and are not counts of finished objects. [Campus data](../../public/assets/campus.json) contains 151 benches, 2 compact benches, 58 tables, 3 café tables, 184 racks, 68 fence lines, 5 hedge lines and 5 retaining wall lines. In `src/`, 117 files add outdoor solids and 223 contain a room block call. [Furniture-interactions](furniture-interactions.md) records 3,281 outdoor action points and 32,145 indoor seat points. Indoor points stay with the furniture owner.

Hand marks are for hiding spots, water exits, unusual grips and refusals. The first required set has these rows.

1. The three PAC pool ladders, marked blocked for lack of water.
2. The Silver Lake cove exits and the quay edges, with their walked lines.
3. At least one hiding spot of each posture on the test course.
4. The Dana Porter stair and ramp rails as declared grip lines.

Real closets, stalls, desks and dumpsters get marks when their asset owners adopt the manifest extension. A tier audit lists each owner as `complete`, `partial` or `missing`. It never counts a missing owner as complete.

Lester Street needs a clear statement. The household code names a porch landing at (440.70, −738.36), but I found no railing there. That point is the last stop of the book delivery in `src/household.ts`. Ivo stands on it when he is not working, Bea stands at (439.56, −741.34), and the parcel is put down beside him. A deck there would block both residents and the delivery. This item proves that a normal porch railing asset works through the shared generator, first on the course and then as a temporary fixture on the open lawn just west of that landing. The fixture is removed after the check and never saved. `porches-steps-and-stoops` owns the lasting railing and gets this markup with no new code.

### Time and memory

All these budgets are chosen to leave the frame to drawing and physics. None has been measured. For scale, revision 63aa1000 has 669 older solids and 38 old ledges within 96 m of the Arts Quad start. Before milestone 1 ends, the builder must record the frame time without this feature, the number of units within 96 m at the Arts Quad and the cost of one unit. Milestone 6 may change a limit only by stating the measurement beside it.

* Generate on demand within 96 m of the player and release beyond 128 m. The 32 m gap prevents repeated work at a boundary.
* Spend at most 1.0 ms per frame on generation. Slice by a fixed number of units, set from the measured cost of one unit, and not by reading the clock.
* A `near` query of 3 m over four kinds takes at most 0.10 ms at the 95th percentile.
* A part change updates its features in at most 0.20 ms at the 95th percentile.
* Loaded records use at most 16 MB. Allowing 1,024 bytes each, that is 16 × 1,048,576 / 1,024 = 16,384 features. Report an overflow and drop the farthest cell first. Never drop a cell within 24 m.

## Art direction

This item adds nothing to the normal picture. It has no mesh, texture, light, sound or prompt, so it costs zero draw calls and zero triangles in play. The development view uses one plain line batch and is absent from the public build. Distance changes only which records are loaded, so no reduced-detail comparison applies.

## Milestones

```json
[
  {"title":"Shared records and generated edges on a measured course","goal":"Build the service, the record, the lab course and the generator for ledges and seats, with stable IDs, pure queries and a development view."},
  {"title":"Dana Porter steps and Arts Quad furniture","goal":"Generate step seats at Dana Porter, publish the Arts Quad bench points through a legacy adapter and declare the real library rail lines through shared adapters."},
  {"title":"Vaults, fences, hedges and a porch railing","goal":"Generate two-sided vault and rail data for thin obstacles and prove an ordinary porch railing on the course and beside the Lester Street landing."},
  {"title":"Ladders, leans and places to lie down","goal":"Add the validated manifest extension, read ladders from named parts and generate back, rail and pole leans and lie-down spots, with clear refusals for unsuitable shapes."},
  {"title":"Hiding spots and water entries","goal":"Load hand-marked hiding cavities and water entries with openings, cover, freeboard and exits, including the Silver Lake and PAC cases."},
  {"title":"Moving, broken and streamed objects within budget","goal":"Keep features correct through movement, breakage, unloading, failure and restart while meeting the time and memory limits."},
  {"title":"Coverage across both cities","goal":"Run every shared adapter across the map, audit all owners and old ledges, and publish the remaining gaps by owner."}
]
```

## Acceptance checks

These are instructions for a builder with the running game. Nothing here has been built, so no check has been run. On 24 December 2026, on revision 63aa1000, I loaded each start and camera in the game and read the ground heights, the bench, the pool deck and the lake edge. I also registered most of the course pieces as physics bodies and drove, changed and removed them. The other expected values come from code and data.

**Common setup.** On the `?qa` page call `walk.freeze(true)` before `walk.go`. Otherwise the running game replaces the area request and `walk.go` fails with `Area cancelled`. Take pictures with the [capture harness](capture-harness.md). Each case uses `device` desktop, `viewport` [1440, 900], `sky` Clear, `seed` 37 and `when` 2026-10-06T13:00:00-04:00, which is minute 780 in Waterloo. Its `wait` list is `game`, `fonts`, `terrain`, `pose` and `traversal-markup/ready`. Its `pose` is the start position with the `walk.go` yaw and a pitch of 0.18 unless a check gives one.

* **Ticks.** Harness inputs and stills use ticks of 1/60 s. So 0.50 s is tick 30, 0.80 s is 48, 1.00 s is 60, 1.20 s is 72, 1.50 s is 90 and 2.00 s is 120. `ticks` must be even, and every key must be up at the end.
* **Cameras.** Each case has a `player` camera, a fixed `near` camera and a fixed `wide` camera. Fixed cameras have a 56° vertical field of view. For a camera at c aimed at p, `angles` is [atan2(cx − px, cz − pz), atan2(cy − py, horizontal distance)].
* **Pictures.** Make two cases for each view, with `show` false and true.
* **Numbers.** Read the feature list from `walk.traversal` on the `?qa` page and save it as JSON beside the images. Changes in the middle of a check use `fixture` there and `walk.step`.

**Course.** Build a flat slab 16 × 8 m centred on (588.2, 171.8) in Waterloo Park, with its top at −2.000 m. In the game the ground under this slab runs from −2.229 to −2.028 m, the physics service accepted the slab, and the player walked up its south edge, a step of 0.18 m that is inside the 0.20 m step limit. Do not use the same slab 5.5 m farther north: the ground there rises to −1.956 m and physics refuses it for a deep overlap. All sizes and positions are chosen for easy arithmetic. Offsets below are east of 588.2, with each piece centred at 171.8 south unless the table says otherwise, and its first size running east.

| Piece | Offset | Size |
| --- | --- | --- |
| Box | −6.0 m | 2.00 × 1.20 m, 1.18 m high |
| Thin wall | −3.0 m | 2.00 × 0.20 m, 1.00 m high |
| Porch railing | 0.0 m | 1.80 × 0.05 m, 0.900 m high, at the north edge of a deck 2.40 × 1.50 m and 0.360 m high |
| Ladder | 2.8 m | 3.00 m high, ten rungs at 0.300 m pitch, 0.41 m clear, facing south. A block 0.90 × 1.00 m and 3.00 m high stands 0.18 m behind the rungs, and its top is the landing. Side rails rise 1.10 m above it |
| Cot | 4.6 m | 0.90 × 2.00 m, 0.45 m high |
| Locker | 6.5 m | 0.80 × 0.80 × 2.00 m inside, with panels 0.05 m thick and one open side to the south |
| Low crate | 4.6 m, centred at 169.0 south | 2.00 × 0.80 × 0.60 m inside, with panels 0.05 m thick and one open long side to the south |

The player starts at (588.2, 177.8) on the park ground, at −2.208 m, with `walk.go` yaw 0. The near camera is (588.2, 1.18, 182.3), aimed at (588.2, −1.0, 171.8). The wide camera is (588.2, 7.0, 189.8) with the same aim.

1. **Milestone 1, generated box.** Load the course. From rest, hold W from 0 to 0.50 s and save all three views at 1.00 s. Expect four box ledges at −2.000 + 1.180 = −0.820 m. Two are 2.00 − 0.10 = 1.90 m long with 1.20 m depth. Two are 1.20 − 0.10 = 1.10 m long with 2.00 m depth. All read `stand`. The thin wall reads `hands`, because 0.20 m is less than 0.47 m. The box gives no seat, because 1.18 m is above 0.85 m.
2. **Milestone 1, limits and order.** In a unit test, change the box depth to 0.469 and 0.470 m. Expect `hands` and then `stand`. Change the top slope to 30° and 30.1°. Expect a ledge and then none. Use edge lengths of 0.350 and 0.349 m. Expect one ledge and none. Load the pieces in forward and reverse order and expect identical IDs. Call `near` with the kind `ledges` and with a radius of 12.1 m, and register one owner twice. Expect all three to throw. Add one listener that throws before a good one, and expect the good one to receive the event. Give one adapter that throws in `setup` and expect the other adapters to answer.
3. **Milestone 2, Dana Porter from the player.** Start at (−6.227, 60.765) on the forecourt with `walk.go` yaw 0.46342. The near camera is (−4.216, 8.652, 64.791) and the wide camera is (8.262, 14.472, 63.586). Aim both at (−8.023, 6.118, 57.843). Save at 0 s, then hold W from 0 to 0.80 s and save at 1.20 s. The middle bay is 2 × (2.624 − 0.062) = 5.124 m, which gives 8 slots. Each side bay is 4.089 − 2.686 = 1.403 m, which gives 2. That is 12 slots on each of 8 treads, or 96. The upper seven treads give 7 × 12 = 84 upright slots. The bottom tread gives 12 low slots.
4. **Milestone 2, one exact step seat.** In the state of check 3, find the upright slot on tread index 3 at local x = 0.300 m. Its edge is at 28.167 + 4 × 0.354 = 29.583 m in the library frame. Expect world position (−7.7547, 6.2789, 57.7087) within 0.01 m and facing yaw 0.46342. The feet are on the drawn tread at 6.2789 − 0.3228 = 5.9561 m within 0.02 m and 0.531 m in front of the edge. `Physics.height` at the feet should read about 5.8754 m, the smooth ramp, and must not block the seat.
5. **Milestone 2, library rail edge case.** From the near view of check 3, inspect the stair rail at local x = 2.624 m. The declared grip must follow the drawn crown within 0.02 m: 7.574 m at the first step edge, 7.175 m at the fourth and 6.642 m at the last. No ledge may appear at 7.796 m over the forecourt. A slot centre must not lie within 0.30 m of a rail surface.
6. **Milestone 2, Arts Quad benches.** Call `walk.go(17.65, 66.70, 2.45, 0.38)`. Use the near camera (20.522507, 8.869464, 63.230860) aimed at (15.870719, 6.125, 67.828737), the centre of bench 0. Use the wide camera (28, 20.6905, 55) aimed at (19, 6.1905, 73). Send no input and save at 1.00 s. Bench 0 is a backed bench. Expect its three seat points once each, 0.60 m apart, with the middle seat top at 5.667895 + 0.457 = 6.124895 m within 0.02 m. The bench tilts with the paving, so the outer two are at 6.140 and 6.109 m. No seat may appear on its backrest at 6.506 m. Remove the bench with `walk.site.furniture.set(0, {present: false})`. Expect `check` to refuse at once and no ready feature from it after the next feature update. Restore the bench and expect the same IDs with a higher revision.
7. **Milestone 3, two-sided railing.** On the course, use the views of check 1. The deck top is −1.640 m and the rail top is −1.640 + 0.900 = −0.740 m. Expect heights of 0.900 m from the deck and 1.260 m from the slab, with 0.05 m depth and `hands`. Expect a vault from both sides and an elbow-height surface ready for the next milestone. Raise the deck to 0.600 m. Expect 1.500 m from the slab, one vault from the deck and none from the slab.
8. **Milestone 3, Lester Street.** Place the same deck and railing on the lawn west of the landing. The rail centre is (438.00, −738.40) and its outward yaw is −π/2, which faces west to the street. The 1.50 m deck runs east from the rail to about x = 439.48, and its 2.40 m width spans z −739.60 to −737.20. By the map data, the nearest house wall is more than 2 m farther east. Ivo at (440.70, −738.36), Bea at (439.56, −741.34) and the parcel places stay clear. Rest the deck's underside on the highest terrain sample below it, and measure its height from the lawn at the rail. First run an overlap test on the deck, and a clear ray test from each camera to the rail centre. If either fails, fail the setup and report the blocking part. Start the player at (433.50, −738.40) with `walk.go` yaw −π/2 and send no input. The near camera is 3 m west of the rail and 1.7 m above the deck, and the wide camera 9 m west and 5 m above it, both aimed at the rail centre. Save at 1.00 s. Expect the railing's own height, depth and length, and its height from the deck, to match check 7 within 0.001 m. Its height from the lawn is the deck height at the rail plus 0.900 m, within 0.02 m. By the terrain read in the game, the highest sample under the deck is 10.995 m and the lawn at the rail centre is 10.864 m, so expect 0.360 + 0.131 + 0.900 = 1.391 m and a vault from the lawn. At the north end of the rail the same sum is 1.409 m, which is why the height is taken at the middle of the run. Do not save during the check, and remove the fixture afterwards. Search the module and require no street name or landing coordinate outside test files.
9. **Milestone 3, hedges.** In an adapter test, pass hedge sections 1.00 m high. Solid and drawn half widths of 0.42 and 0.42 m give a depth of 0.84 m, so expect one `plant` vault with `hold` `none`. A solid 0.42 m with a drawn 0.645 m gives 1.29 m, so expect none. A solid 0.80 m gives at least 1.60 m, so expect none. A solid 0.27 m with a drawn 0.3345 m gives 0.669 m, so expect a vault. None may be `blocked` for `mismatch`. In the game, expect no vault on the long Arts Quad hedge.
10. **Milestone 4, ladder, lean and cot.** On the course, use the views of check 1. Expect one `rungs` climb with ten heights from −1.700 to 1.000 m, because −2.000 + 10 × 0.300 = 1.000 m. Move one rung by 0.05 m and expect `blocked` for uneven pitch. Expect a rail lean on the porch at 0.900 m. Expect one lie-down spot on the cot, because 0.90 × 2.00 m exceeds 0.50 × 1.90 m. The course has no door, so use an adapter test for that: a leaf moving at 0.06 m/s at its edge and the same leaf closed and still must both give no lean. In a second adapter test, load every shipped manifest without the extension (116 on revision 63aa1000) and expect no change. Then save and reload one with an extension, and expect the same markup. An extension that names a missing part must fail alone and name its file.
11. **Milestone 5, hiding cover.** Mark the locker as a standing hide and a crouched hide, and the low crate as a lying hide. The locker's 0.80 m sides exceed 0.60 and 0.70 m, and the crate's 2.00 × 0.80 × 0.60 m exceeds 1.90 × 0.70 × 0.55 m. Expect all three `ready`. For the standing hide, query viewers 4 m north and 4 m south at eye height 1.62 m. Expect cover 12 / 12 = 1 from the north and less than 0.25 from the open south. Save the player and wide course views. Close the open side and expect 1 from both directions.
12. **Milestone 5, Silver Lake.** Start at the beach (1075.7175, 397.1314) with `walk.go` yaw −2.540395. The near camera is (1070.7, 1.2, 400.1), aimed at (1077, −5, 399.6). The wide camera is (1067.4, 12, 420), aimed at (1067.4, −5, 390). Send no input and save at 1.00 s. Expect the round quay edge, 7.006 m from its centre at plaza point (0.16, 37.75), to give freeboard 1.446 m and no exit. Expect the marked cove line to give an exit at 0.981 m within 0.03 m, measured on the walked surface. The drawn rocks may stand 0.925 to 1.038 m above the water. For the swimming pool, make a second case with the `pose` (−314.791618, −315.740331, 2.850396, 0.18) and `level` "1", which is text in the harness. `walk.go` alone lands on level 2 at this point, 5.009 m up; the pool deck is level 1 at 1.485 m. Its near camera is (−317.3, 4.7, −317.9), aimed at (−315.18, 2.22, −314.25). This view shows the pool edge and not every ladder, so check the ladders in the saved list. The room points (28.527, 4.751), (49.528, 4.751) and (40.142, −15.776) are (−316.385, −292.183), (−310.356, −312.300) and (−332.713, −309.202) in the world. Expect one ladder at each within 0.50 m, all `blocked` with `no-water`. The second case has no wide camera, because it checks data.
13. **Milestone 6, movement and loss.** Put the thin wall on a test carriage at offset −3.0 m, centred at 174.3 south, registered with the mode `driven` because `drive` refuses a static body, and move it east at 2.00 m/s with the physics `drive` call. That lane is on the slab and clears the porch deck, whose south edge is no farther than 171.8 + 1.50 = 173.3 south. After 1.50 s expect its edge 3.00 m from the start with the same ID and local frame. Save the course views. At 2.00 s remove the wall with the physics `remove` call. Expect one `changed` event, state `gone` in the same step, and `check` with the old revision refused. Then replace one part of the box with `replaceParts` and expect a new revision for that part only, although no `removed` event arrives. During generation call `walk.things.stop()`, which stops every feature, and then `walk.things.restart()`. Build the course again and expect the same IDs with no late duplicates.
14. **Milestone 6, performance.** Run this on the `?qa` page in real time and not in the harness, whose clock is replaced. Record the computer, graphics chip and Chrome version. Use the Arts Quad pose of check 6. Warm up for 10 s, then make 10,000 `near` calls over 3 m for ledges, vaults, seats and leans. The browser clock moves in steps of about 0.1 ms, too coarse for one call, so time 100 batches of 100 calls and divide each by 100. For part changes, time 50 batches of 20 changes to one registered course part and divide by 20. These percentiles describe batch means and can hide one slow call, so also report the longest frame. Expect 95th percentiles of at most 0.10 and 0.20 ms, a generation slice of at most 1.0 ms and at most 16 MB of records. Compare 600 frames after `enabled(true)` with 600 after `enabled(false)`. A frame there took a median of 92 ms and a 95th percentile of 116 ms in a headless browser on the checking Mac, so a frame time comparison cannot show 0.20 ms on such a computer. Time this feature's own update instead, as the sum over the 600 frames divided by 600, and expect at most 0.20 ms. Report both median frame times beside it. Expect no extra draw call or triangle.
15. **Milestone 7, whole map.** Run the audit over both cities by cell and floor. Require zero duplicate IDs, invalid numbers and unexplained refusals. Every old `Barrier.ledge` needs a match within 0.02 m or a stated reason. List all owners as complete, partial or missing. For each of the eight kinds, sort the ready list by ID and pick up to 5 features, which gives 40 at most. Use s = (1664525 × s + 1013904223) mod 2³² from seed 37, continue the same sequence through the kinds in the order of the record table, and take entry s mod the number left. Hiding spots exist only on the course at this milestone, so load it for them. Report every kind with fewer than 5 ready features and its count, and do not fill the gap with another kind. For each pick, save a near view 4 m away and a wide view 12 m away. Also save a refused neighbour where one exists within 12 m. Every shown contact must lie within 0.02 m of the drawn surface or declared line. Lake rows use their recorded range instead.

## Out of scope

* Input, prompts, move choice, animation and timing belong to the movement and pose items in the hook table.
* Seat occupation belongs to `furniture-asset-contract` for furniture and `sit-anywhere` for steps, walls and ground.
* Collision shapes, forces and breakage belong to physics and the damage owners. This item reports mismatches and does not fix walls.
* Pool water, lower pool rungs, docks and shore construction belong to their water and place owners.
* The lasting Lester Street railing belongs to `porches-steps-and-stoops`.
* Searcher behaviour, permission to enter and social reactions belong to `hiding-spots`, access and resident systems.
* Paths for residents belong to `navigation`, which may read these features later.
