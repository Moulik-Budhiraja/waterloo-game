The draft is corrected in place, and `node tools/world/spec.mjs` passes ("Spec ready: 6 milestones"). It is 9,987 words by `wc -w`. All 19 checks remain, and no other project file changed.

**Serious**
- **Nothing playable at first:** both campus cranes are already gone on the live date, and no open crane has ground. Hickory's skyline moved to Milestone 1. Climbing works only in tests until the map grows (`game-clock`, `src/geo.ts`, map data).
- **Physics calls** (`physics-and-ragdoll/service.ts`, `player-controller/moving.ts`):
  - `replaceWorld` was the wrong call.
  - Collision groups belong to whole bodies.
  - Driven loads can never hit the player.
- **Stair and rails:** in node runs of the real controller, 0.25 m treads stopped the player. 1.05 m rails left jumpers hanging in the air. Both are redesigned (`player-controller/controller.ts`).
- **Ladders:** the `climbing` state is overwritten every frame, blocks W, S and Space, and does not block travel (`player-activity-state`).
- **Cancelled travel** drops a player on the crane to the ground (`main.ts`).
- **Placement rows** are not published by `world-streaming`, and far cranes would vanish.

**Medium**
- Physics already bills leg damage, and `damage-model` already saves it.
- The 58 m fall causes unconsciousness, not "down" (`damage-model/body.ts`).
- Visibility below 100 m never occurs, so it is now 200 m (`weather-system/sample.ts`).
- A 600 m sound range is refused, so it is now 500 m (`audio-system/index.ts`).
- Nothing uses trespass reports, and witnesses see at most 40 m (`perception/senses.ts`).
- Moving lights rebuild the whole lamp index, so only fixed ones register (`night-light-rendering`).
- Check setups that could not work:
  - camera pitch limit (`camera.ts`)
  - gate out of reach
  - hidden jib lights
  - skip into working hours
  - stand crane on a parked car
  - fast-travel height (`aerial.ts`)
  - held test clock
  - player placement on the crane

**Low**
- Wind-table rounding at 1/120 s, the luffer's turning limit, swing values with a moving trolley (0.76 and 0.71 m), Skyline mast width, and the detail fixture's seed.

**NEEDS A RUNNING GAME**
- Pictures, lattice flicker, haze, light glow and fades.
- Trees or houses blocking A, Skyline or the Hickory view from (−100, −1260).
- Frame, draw, memory and solver cost, including a 76 m driven body.
- Riding, stair and tip exit in the full map.
- Camera at decks and cab.
- Collapse and dropped-load contacts.
- Sound.
- The climb against captured GTA V footage.

Hickory's true ground height also needs the federal terrain model, which I did not read.

Spec: `design/specs/tower-cranes.md`
