**The spec checker passed** ("Spec ready: 6 milestones"). `design/specs/shove-and-tackle.md` is 9,682 words, with all 20 checks and 6 milestones kept. This was code tracing only; nothing was run in the game.

**Serious**
- No feature can drive a dive or cap walking speed. Added a narrow `bindDrive`: `src/things/player-controller/controller.ts`.
- The player was stopped at 0.66/0.69 m, before the 0.55 m tackle contact. Added an exemption by ID: `src/encounters.ts`, `src/crowd.ts`.
- Two touching ragdolls both lose health, so "no loss for the player" was false. Added a filter: `src/things/damage-model/impacts.ts`.
- A pushed person snapped back home, and encounter movement fails indoors. Added push movement and return rules: `src/encounters.ts`.
- The table used in check 4 is replaced in the game. Moved the check to the one at (−29.88, 213.51): `src/south-campus-tables.ts`, `public/assets/campus.json`.
- Unbuilt systems were treated as working. They are now labelled with fallbacks: no code in `src/things`.
- People get up with no reply, surrender or second flight. This item now supplies them: `src/encounters.ts`.

**Medium**
- `requestFall` serves only the player: `design/specs/player-ragdoll-and-get-up.md`. Victims default to 75 kg: `physics-and-ragdoll/falls.ts`.
- `incident` already lowers trust, and trust below 0 blocks work and directions: `src/city-state.ts`, `src/connections.ts`.
- Satchels fly and land later: `held-props-and-grips/impact.ts`.
- A fall cancels the activity: `player-activity-state/index.ts`.
- Kiran stands behind the player at F, and has no satchel: `src/crowd.ts`, `src/encounters.ts`.
- Harm in milestone 2 had no incident until milestone 3; this is reordered.
- Corrected harness clock, inputs and fixtures: `capture-harness/thing.ts`.
- Added rules for listener errors, unknown targets and setup errors.

**Low**
- `senses.ts` needs no change.
- Defined "seated", added missing tests, and corrected witness-memory fields.

**NEEDS A RUNNING GAME**
- Whether the F and L lanes and the four-person row are clear of quad furniture placed by code.
- Whether the new table is drawn, unoccupied and clear at both standing points.
- Whether the real curb has a walkable step.
- Whether the dive looks right while the walker stays grounded, and whether 0.32 s to the ground feels weightless.
- Whether the 600 N link stays stable, and the player reliably stands first.
- Whether bodies and hands stay within the overlap limits.
- Frame cost, and full against reduced detail.
- Room, upper-floor, staircase and Kitchener coverage.
- The footage comparison and blind review.
