The checker passed ("Spec ready: 5 milestones"). The spec is 9,963 words, and all 17 checks, edge cases, milestones and hooks are kept or corrected. "Node" means scripts over the real code and map; the game was not run.

**Serious**
- **Witnesses:** a seated player's torso and face are hidden by his own car, so the crash question never names a witness. The spec now asks its own question (`src/things/perception/actions.ts`, `scene.ts`).
- **Breakaway:** the pre-contact hook runs only for people and has one slot, and map faces are immovable. The physics addition is now specified (`src/things/physics-and-ragdoll/solver.ts`, `falls.ts`, `world.ts`).
- **Low leftovers:** the car underside is 0.16 m and the 0.30 m rule is unbuilt, so flat hedges and tall stubs would stop cars (`wheels.ts`, `design/specs/vehicle-handling-physics.md`).
- **Bad test places:** the hydrant had a tree 0.23 m away, the STOP approach hit a curb, and the light had a second post behind it. All were replaced (`public/assets/campus.json`).
- **Lab checks:** the lab stops the city and swaps the physics service, so real-place checks moved to ordinary play (`lab.ts`, `src/main.ts`).
- **Passing:** `obstacles` is shared with the car's own avoidance, and cars queue behind the one ahead. The spec adds a separate `holding` set (`src/traffic.ts`).

**Medium**
- Freed speeds need zero rebound (`impulses.ts`).
- Tall posts were billed to the windshield in 6 of 8 Node runs; the part rule is now fixed (`src/things/damage-model/world.ts`).
- Incidents write history even without witnesses (`src/city-state.ts`).
- One setup failure stops every feature (`src/things/feature-modules/index.ts`).
- Rejected saves are never overwritten that session (`feature-modules/storage.ts`).
- Hazards need their own flag (`src/motors.ts`, `night-light-rendering/vehicles.ts`).
- A 4 m/s car starting 12 m away stops before the fence (`src/driving.ts`).

**Low**
- The event is `contactEnd`, not `ended` (`solver.ts`).
- Fence and hedge spans are already built (`src/site.ts`).
- The passing check now names real roads: Westmount Road North and Father David Bauer Drive (`src/traffic.ts` lanes).

The 880 Kitchener bins count was not re-confirmed.

**NEEDS A RUNNING GAME**
- Whether the freed-mass solve behaves with streaming and traffic.
- How falling lights, fences, flat hedges and hazards look, near and wide.
- Reversing, holding, passing and queuing in real traffic.
- Whether real-place approaches stay clear with people and streaming on.
- Frame, save-checkpoint and hedge-redraw cost.
- Reload, travel and witness results in play.

Only `design/specs/vehicle-impacts-with-street-objects.md` was edited. My scratch files are deleted.
