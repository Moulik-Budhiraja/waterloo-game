The checker passed (`Spec ready: 5 milestones`). The spec is 9,993 words, with all 22 checks kept. I only traced it in code; nothing was run.

**Serious**
- Register entrances without `inferred: true` stop the whole game (`src/things/landmark-register/index.ts`, `src/things/feature-modules/index.ts`).
- The clock is frozen in capture cases and they cannot call functions midway, so eight checks were rewritten (`src/things/capture-harness/browser.mjs`, `tools/things/capture-harness/schema.mjs`).
- `level` is rejected outside the outline, and fixed cameras need a player pose (same files).
- Planned doors, rooms and floors need `visit`, so milestones 1 and 2 now use fixed locked doors (`src/layout.ts`, `src/things/door-handling/mounts.ts`).
- Milestone 3 would have built the unfinished upper floor. The room also builds in one call with no retry, so a loading gate was added (`src/interiors.ts`).
- Patrons stand still and have no hours, so I added a hook and rewrote closing time (`src/room.ts`, `src/crowd.ts`).

**Medium**
- Pews and walls already register for damage, and nothing schedules repairs (`src/things/damage-model/`).
- `life.usable` and door `access` are single slots (`src/life.ts`, `src/things/door-handling/district.ts`).
- A second snow contributor throws (surface-weather-layer `service.ts`).
- Rain cover needs the exterior in the world's `groups` (`src/things/environment-state/geometry.ts`).
- `conditional` zones need a credential, not a time (`src/things/landmark-register/operations.ts`).
- `import.mjs` never rebuilds `city.json` (`tools/things/landmark-register/import.mjs`).
- The Erb exit is 0.60 m below the floor, so inner steps were added (`src/west-openings.ts`).
- The ramp needs its own mesh (`src/height.ts`), and tall rooms their own ceilings (`src/levels.ts`).
- Check 20's walk crossed the terraces (`public/assets/campus.json`).
- Restart affects every feature (`src/main.ts`).

**Low**
- Seat reach and pew `aisle` use were wrong (`src/actions.ts`, `src/life.ts`).
- Nobody reacts to running (`src/crowd.ts`).
- World edge margins were recomputed (`src/geo.ts`).
- `profile` also needs a delay and wet share (audio-system).
- The touched-code list missed `tools/city-verify.mjs`, `messages.ts` and a line in `src/main.ts`.

**NEEDS A RUNNING GAME**
- Whether check 2's camera draws correctly from about 31 m outside the world edge.
- Whether trees, wires or signs block any view.
- Load time against the chosen distances, room build time, frame time and draw counts.
- Whether the roof fit and colours match the photographs.
- How the ramp, steps, doors and room sound feel.
- Whether the strip under the overhang stays dry in rain.
- The car's speed when it hits the wall (9 or 8 CP).
