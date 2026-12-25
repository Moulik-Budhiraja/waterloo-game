The checker passes. `design/specs/chain-link-fences.md` is 9,997 words, with all 5 milestones and 17 checks kept. Everything was traced in code or computed in Node; nothing was run in the game.

**Serious**
- Residents can't see or hear through any fence today. Milestone 1 now adds a `mesh` layer (`perception/scene.ts`, `senses.ts`).
- A 30 mm ball can't pass a fence today, and `breached` is ignored (`physics-and-ragdoll/world.ts`).
- Errors thrown in setup, or a missing `requires` ID, stop every feature (`feature-modules/index.ts`).
- Mixed detail levels sharing one batch name all fall to L0: 272,800 triangles (`level-of-detail/index.ts`).
- Streamed pages would still draw the replaced fences (`world-streaming/pack.mjs`, `local.ts`).
- E isn't offered on outdoor gates (`door-handling/world.ts`, `providers.ts`).
- The capture adapter has five methods, not the listed controls. Setup now uses `when` and `seed` (`capture-harness/thing.ts`, `schema.mjs`).
- One matched line runs up to 1.76 m inside a service road for about 100 m, where today's game leaves a gap. It stays open, so 2,849 bays become 2,814 (`site.ts`, survey data).

**Medium**
- Walking uses constant acceleration, so contact comes on update 77, not 72 (`player-controller/drive.ts`).
- Today's stops are 0.337 and 0.334 m, not 0.347 (`site.ts`, `park-fence.ts`).
- The damage model could bill a hit twice, treats barriers with `placement` as furniture, and repairs the 50 CP latch to 100 (`damage-model/impacts.ts`, `world.ts`).
- Hole collision needed 0.050 m margins, or the gap would be narrower than drawn (`physics.ts`).
- `supportLost` isn't in the breakable-props spec, so this item sends it.
- Rail runs must be joined before layout, or 1,570 bays become 1,719 (`rail-bed.ts`).
- The dog park view was blocked by a tree, and distant pilot views by parked cars. Both moved.
- Punches reach only residents (`connections.ts`). Crouch, crawl and climbing don't exist yet.

**Low**
- Map-line fences block the camera at every height (`site.ts`).
- Dog gate leaves have no collision (`park-dogs.ts`).
- Six items truly depend on this one; the others only use its hooks (wishlist).
- Test names corrected; budgets labelled unmeasured.

**NEEDS A RUNNING GAME**
- Whether P, PS, PW, dog park and diamond views look clear.
- Pixel match, mesh cover, shimmer and night or rain appearance.
- Today's draws, triangles and frame time at the densest spot, and the detail pass with 682 parts.
- Exact contact update on the pilot slope.
- Whether municipal and freight fences look different to a person.
- Climbing, crouching and crawling fit, once those actions exist.
