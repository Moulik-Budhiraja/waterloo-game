**The checker passed** ("Spec ready: 6 milestones"). The word count is 9,988. All 22 checks and 6 milestones remain. I edited only `design/specs/temporary-repair-props.md` and committed nothing. Everything was traced in code or Node, and no game check was run.

Paths are under `src/things/` unless noted.

**Serious**
- A punch at a window hits the wall and leaves the pane whole. Milestone 1 now wraps `locate`: `damage-model/model.ts`, `damage-model/world.ts`, `src/connections.ts`.
- A car gives 69 points to one part, so it could not clear boards. Added a shear rule: `damage-model/body.ts`, `damage-model/impacts.ts`.
- A fixed fence panel would absorb a car's momentum, so it now swaps before contact: `physics-and-ragdoll/service.ts`.
- A freed sheet would be refused as an overlap. It now starts 0.055 m from the glass: `physics-and-ragdoll/service.ts`.
- Raising `Plan.floor` adds sloping triangles beside a plate, so these are now masked: `physics-and-ragdoll/world.ts`.
- Shop doors belong to `door-handling`, whose lock policy is silently replaced and whose gates exist only nearby: `door-handling/district.ts`, `navigation/index.ts`.
- Check 4 stood the player where the wall blocks them, and check 13 used a roof without collision. Both were rewritten: `physics-and-ragdoll/world.ts`.

**Medium**
- The player cannot kick or crouch: `src/connections.ts`.
- Later hits do not restart the five days: `damage-model/parts.ts`.
- Repair calls lacked owner binding, serials and revisions: `damage-model/parts.ts`, `damage-model/model.ts`.
- The `shell` owner covers every building family: `damage-model/world.ts`.
- Far building versions may lack panes: `src/buildings.ts`.
- No `mesh` sight layer exists: `perception/senses.ts`.
- No sandbag item exists, so milestone 3 adds one: `inventory-and-ownership/graph.ts`.
- Clock skipping and reloading in captures were wrong: `game-clock/live.ts`, `tools/things/damage-model/check.mjs`.

**Low**
- Check 5 now names the Quantum-Nano Centre pane, and check 4 has exact walk points, from map data.
- Added the block row limit, the `unknown-kind` refusal and the test tools each milestone supplies.
- `npm test` skips two feature test folders: `package.json`.

**NEEDS A RUNNING GAME**
- Whether boards sit cleanly against drawn frames.
- Whether the standing and wide views are clear and readable.
- The 2.04 s and 1.29 s contact times.
- Whether the fence swap keeps momentum within 0.1%.
- How plates and ramps feel on foot and by car.
- Whether window hits feel right after the `locate` change.
- Frame time, draws, memory, `Plan.floor` calls and `localStorage` space.
- Whether reduced detail matches full detail.
