The checker passed ("Spec ready: 6 milestones"). The spec has 9,954 words and still has all 26 checks. I edited only `design/specs/crouch-and-sneak.md`.

**Serious**
- A followed resident only hurries off; they call out only if they saw the player's face (`src/connections.ts`).
- Player position is never saved, so the save-and-reload check could not pass (`src/main.ts`).
- `resize` tests the larger shape even going down, and refuses in the air or with a menu open (`player-controller/controller.ts`, `safety.ts`).
- Drawn table meshes already collide, so only instanced tables need leg barriers (`physics-and-ragdoll/world.ts`).
- Those leg barriers would also block sight and sound and become damage parts (`perception/scene.ts`, `audio-system/geometry.ts`, `damage-model/catalogue.ts`).
- `fitCrown` would bend a crouched body, and `step.ts` has a private `roof()` (`feet.ts`, `step.ts`).
- The sight check's wall hid nobody at mid-distance. It is now 1.0 m from the player (`perception/senses.ts`).
- An optional `fitness-skills` lookup throws, and a failed `setup` stops every feature (`feature-modules/index.ts`).

**Medium**
- `Person.stance` is already in use (`src/people.ts`).
- The auxiliary touch place is unpublished (`touch-hud-layout/thing.ts`).
- `low` prompts do not exist, and prompt sight starts at 1.374 m (`interaction-arbitration/index.ts`).
- Items cannot veto actions (`player-activity-state/index.ts`).
- `sprintToggle` and the stick also set run (`src/input.ts`).
- Three more camera heights must drop, and the player is hidden under about 1.2 m (`src/camera.ts`, `src/people.ts`).
- Quick-sneak stride must use `walkSpan` (`step.ts`).
- `outline` is private and has no top value (`jump-and-landing/reception.ts`).
- Test setup now uses the harness `when` and `seed` fields (`capture-harness/browser.mjs`).

**Low**
- The tap distance is 3.89 m, and the player rests at z = 169.20 under the beam (`player-controller/drive.ts`).
- Rows with room at both ends are 107, not 113; only 128 of 246 outdoor barriers are above `Physics.height` (Node scripts).
- The controller runs at 120 Hz (`physics-and-ragdoll/body.ts`).

**NEEDS A RUNNING GAME**
- Crouch and tuck pose heights, foot sliding and wall clearance.
- Camera view under the table with chairs around it.
- Whether low gaps, including the B1 one, are drawn as the barriers say and look finished inside.
- Real floor gains once drawn triangles count.
- Whether a straight 20 m resident route is available for the following check.
- Probe, room-building and navigation times.
- Ctrl+W warning behaviour in Chrome.
- Step loudness, and feel against GTA V footage.
