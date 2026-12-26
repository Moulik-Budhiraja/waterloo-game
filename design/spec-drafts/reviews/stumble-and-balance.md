The checker passes ("Spec ready: 6 milestones") and `design/specs/stumble-and-balance.md` is **9,973 words**. All 23 checks and 6 milestones remain; some checks were rewritten. I traced the code and ran the real controller in Node, not the game.

**Serious**
- Trail cyclists are solid and brake for the player: `src/trail-host.ts`, `src/trail.ts`.
- Route residents step aside, so head-on contact never happened. Crowd positions are also rewritten every frame, so a new hook is needed: `src/crowd.ts`.
- Loose objects already take the player's full speed, so the draft pushed them twice: `src/things/player-controller/moving.ts`.
- Stairs are ramps to the controller, so there were no treads to catch: `src/things/player-controller/support.ts`, `src/stairs.ts`.
- Test resets stop crowd, trail and footsteps, so those checks need their own fixtures: `src/main.ts`.
- Boxes on bare turf are refused. Checks now use the existing plate: `src/things/physics-and-ragdoll/service.ts`.
- Stride positions were wrong, so checks 9–11 were rebuilt: `src/things/character-animation/feet.ts`.
- Taking an activity action would block jumping: `src/things/player-activity-state/index.ts`.
- The recovery layer would drop held items: `src/things/character-animation/layers.ts`.
- A setup error stops every feature, and stop/restart affects all of them: `src/things/feature-modules/index.ts`.

**Medium**
- 45° wall contact is at 0.769 s, not 1.055 s: Node run of `src/things/player-controller/controller.ts`.
- Trains are not physics bodies: `src/transit.ts`.
- There is no `ParkDogs` class, and dog masses were wrong: `src/park-dogs.ts`, `src/care.ts`.
- One obstacle can be many bodies: `src/things/physics-and-ragdoll/world.ts`.
- Ring Road's curb rise is 0.140 m, not 0.134 m: Node run on the project's ground data.
- Test boxes have no yaw or mass, and there are only three camera views: `src/things/player-controller/qa.ts`.

**Low**
- Footage timings were credited to the wrong specs: `design/specs/player-hit-reactions.md`, `design/specs/character-animation.md`.
- Two item names were wrong (`facial-expressions`, `transit`): the project's item list.
- The crowd has no simpler distant body: `src/crowd.ts`.

**NEEDS A RUNNING GAME**
- Whether legs start inside the wall when the ragdoll takes over at a run, and whether the topple looks right.
- How the arms, steps and lean look.
- Whether the drawn shoe lands within 0.02 m of the predicted place.
- Whether one curb in 14 is too many.
- Every time budget (chosen, not timed).
- Whether surveyed low solids match what is drawn.
- Chosen recovery times against GTA V video.
