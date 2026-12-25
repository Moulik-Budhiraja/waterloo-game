**Checker:** passed ("Spec ready: 8 milestones"). **Word count:** 9,968. I edited only `design/specs/heavy-industrial-yards.md`. No check was run in the game.

**SERIOUS**
- `maxForce` never breaks a joint, and the old 60,000 N limit was below the crane's own lift. Now `breakImpulse`, 9,000 kg cap (`physics-and-ragdoll/impulses.ts`).
- Crane hits and dropped cars record no incident today (`damage-model/impacts.ts`).
- No break-in action exists (`perception/actions.ts`). The test witness stood too far away and behind; moved to a spot that passes `senses.ts`.
- `breached` barriers still block looks and bodies. The `outdoor` grid is already solid, so extra bodies would collide twice (`perception/scene.ts`, `physics-and-ragdoll/world.ts`).
- Crushed cars never leave the physics save (`physics-and-ragdoll/cars.ts`).
- The harness rejects player poses outside the map and has no thunderstorm sky (`capture-harness/schema.mjs`).
- Soft heaps would have crashed cars: ground triangles collide with the chassis (`world.ts`, `road.ts`).

**MEDIUM**
- Slow walking needs `coating`, which accepts only two named owners (`player-controller/requests.ts`).
- `Physics.sight` is replaced on room changes, so heaps need a new grid (`interiors.ts`).
- Swing period was 3.1 s; now 2.7 s empty, 3.3–3.6 s with a sedan (calculated).
- 49 damage needs a 5.0 m fall onto the head, not to the ground (`damage-model/body.ts`).
- Kit ground also falls 0.013 m per metre south, with banks at two corners (`plan.floor`).
- Setup errors stop every feature (`feature-modules/index.ts`).
- No pursuing driver exists; that check now uses a stand-in (`navigation/index.ts`).
- Cameras, snow storms and tow events are now named as unbuilt or stand-ins.

**LOW**
- Nearest gate is 3,072 m from the map centre, not 3,154.
- `municipality` answers Waterloo even outside both cities (`held-props-and-grips/municipality.ts`).
- Placement rows' `city` cannot say "outside" (`placement-data/records.mjs`).
- Traffic cars need no lasting ID (`cars.ts`).
- Refused saves are never rewritten (`feature-modules/storage.ts`).
- `hours` arguments corrected (tenancy spec).

**NEEDS A RUNNING GAME**
- Whether the soft heap feels right and stops a car in 4.5 m.
- Swing damping, and a held car's behaviour on the joint.
- Frame cost of a held car, since `motors.update` runs every frame.
- Floodlight lux at the gate and store door, and darkness in hiding places.
- Landing after the ramp jump, on its wheels.
- Triangle, draw, texture and time limits, all chosen.
- Whether scrap, hulks and bales read clearly.
