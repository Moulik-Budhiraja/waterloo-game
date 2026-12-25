The checker passes ("Spec ready: 6 milestones") at 9,982 words. All 25 checks and six milestones remain. Everything was traced in code or computed with Node; nothing was run in the game.

**Serious**
- Every player and wide-camera yaw pointed backwards, so all 19 were turned by π (`capture-harness/browser.mjs`).
- Court planes cannot go through `corrections.mjs`, which only sets surface class. They now use a `Grade` (`src/height.ts`, `src/layout.ts`).
- The harness pins the clock and loses fixtures on reload. Timed checks are now separate cases or browser scripts (`game-clock/live.ts`).
- Checks 3, 8 and 20 relied on unbuilt nets, gates and damage. They now state what exists today and what comes later.
- The bowling-green reaction ignored sight rules and named a crime service that does not exist. It now uses `Perception.probe` and `voice-pipeline` (`perception/senses.ts`, `voice-pipeline/thing.ts`).
- A thrown ball would hit the old net line as a hard wall (`physics-and-ragdoll/world.ts`).

**Medium**
- There are ten practice marks, not five, and they stayed usable with nets down (`west-volleyball.ts`, `park-games.ts`).
- Lights lacked range and cone, and a source inside its pole is blacked out. Average is now 252 lux (`night-light-rendering/photometry.ts`).
- The ball turns round at 38 ms, not 77 ms, and leaves at 192 ms (recomputed).
- S faced along the net, so holding W would slide the player (`physics.ts`).
- Finishes cannot carry their own textures (`material-library/index.ts`).
- I found no service that keeps past weather, so the item saves its own rain.
- Saves share `localStorage`, so I capped them at 256 KB, a chosen figure (`save-state/store.ts`).
- `ctx.get` throws for IDs not in `requires` (`feature-modules/index.ts`).
- The sixth campus sand court was missing from the site table (`campus.json`).

**Low**
- Net height before a crew visit is 2.374 m, not 2.373 m.
- Today's net height was wrong (`west-volleyball.ts`).
- The player cannot crouch, so cannot duck under the net.
- Added `layout.ts`, `corrections.mjs`, `park-games.ts` and `main.ts` to the files to change.
- Trimmed wording elsewhere to stay under the limit.

**NEEDS A RUNNING GAME**
- How paint wear, thin lines and net mesh look, and the detail-level picture match.
- Update time, draws, triangles, texture memory and free `localStorage`; all limits are chosen, not measured.
- Whether the rebuilt ground tiles match the new planes within 5 mm, with no step at slab edges.
- Whether the spring net stays stable at the physics step rate.
- How the lights look at night, beyond the computed lux.
