The corrected spec passes the checker ("Spec ready: 5 milestones") and is 9,938 words. Nothing was run in the game.

**Serious**
- A new see-through layer would crash night lights, because `transmit` throws on unknown kinds (`night-light-rendering/photometry.ts`).
- The sight test could not pass. A standing eye at 1.58 m looks over a 1.369 m fence (`perception/senses.ts`, `scene.ts`). It now uses a 1.00 m sight line.
- `Grid` has no remove method, so the spec now says how to delete a broken panel's collision (`src/geo.ts`, `world-streaming/local.ts`).
- The layout rule split an exact 2.343 m path into two panels, but the check expects one (Node calculation).
- The slope rules contradicted each other, and the pool-gap test would not have triggered an error. Both are rewritten.
- `install` is a helper in `mounts.ts`, not a door-handling service method (`door-handling/thing.ts`).

**Medium**
- A walker stops 0.775 m from the pier centre, not 0.765, on update 63 (`src/physics.ts`, real controller in Node).
- At PS the piers are 373 px apart and 192 px high, not 354 and 183.
- Bays now pass `camera` as false, so E conversation works through every panel (`src/life.ts`).
- No dog route uses the gateway path, only one resident stroll (`src/dog-walk.ts`, `src/paths.ts`).
- Fixed cameras now use `at` and `angles`, reloads run from a browser script, and milestone 1 adds a QA handle (`capture-harness/thing.ts`).
- Survey export omits inferred rows without `--include-estimates` (`street-furniture-survey/commands.mjs`).
- The breakable-props spec has no zero-damage filter for fists and no `supportLost` hook. Both are now named (`breakable-street-props.md`).

**Low**
- The soccer pitch is clear for 36 m, not 16 m.
- Globe brightness, clear width, ball rule, latch strength, stone-pier sight class and forecourt piers are now defined.

**Not checked**
- The OpenStreetMap counts (852 untyped fences, 1,213 apartments and so on) are not confirmed in the repo. They stay attributed to the 24 December snapshot.
- Photo and aerial measurements were not re-measured.

**NEEDS A RUNNING GAME**
- How the gateway, scrolls and globes look by day, at night and in rain.
- Framing at P, PS and PW. Node found no tree blocking the gateway.
- Whether people can tell the three aluminium tops apart.
- Pixel match between detail levels.
- Update time, draws, triangles and texture memory. All are chosen limits, none measured.
- How rattles sound, and how the self-closing gate feels.
