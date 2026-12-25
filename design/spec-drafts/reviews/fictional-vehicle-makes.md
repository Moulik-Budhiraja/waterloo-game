**Checker passed** ("Spec ready: 6 milestones"). `design\specs\fictional-vehicle-makes.md` is 9,996 words, with all 20 checks kept. I traced the code only and ran nothing in the game.

**Serious**
- Wheel travel no longer moves badges, because the shader moves only wheels (`src/motors.ts`).
- One asset per make could not validate, so each piece is now its own model (`tools/things/asset-pipeline/measure.mjs`).
- Late lettering hit the tail lamps and early badges had no room, so the rear layout is redone (`tools/vehicles.py`).
- The quest car and three visitor cars were missed (`src/fleet-world.ts`, `tools/world/findings/fix-system-fleet-play-1/make.py`).
- The temporary make rule disagreed with the catalogue's, so it now copies that rule (`design/specs/vehicle-catalogue.md`).
- Door copies of traffic cars were missed (`src/cabins.ts`).

**Medium**
- Harness gate name, assignments and live-only checks are corrected (`src/things/capture-harness/thing.ts`).
- Check 4 used a 2012 Tor, which starts in 2018 (`vehicle-catalogue.md`), and the wrong camera distance (`src/camera.ts`).
- Check 11 needed more model names than cars in view, check 14 judged 3-pixel badges, and check 16's camera cannot see wheels. All three are rewritten.
- The build command and compatibility record are corrected (`tools/vehicles.py`, `compatibility/install.mjs`).
- `useRows`, `walk.makes` and the reference registry are marked as not existing yet (`src/main.ts`, `vehicle-catalogue.md`).
- Kits need the street-lamp `receiver` call (`src/main.ts:223`).
- Memory is recomputed at 17.6 MB using an estimated 44 bytes per triangle. The 19 MB limit stays.

**Low**
- Time limits are marked as chosen, with a baseline to record first.
- The dialog shows a make only after catalogue milestone 2.
- "No texture" now allows the batch's own data textures. This is from three.js knowledge, because `node_modules` is absent.

The draft makes no resident, perception, gossip or memory claims.

**NEEDS A RUNNING GAME**
- Views from F0–F3, R0–R3, P1, P2, A and W, including trees or cars in the way.
- Badge pixel size at F1, and whether pose A shows the front wheel.
- One added draw call, none in mirrors, and the texture count.
- CPU, GPU and start-up time, and vertices per triangle.
- Level switch distances, and whether people recognise the badges.
- Badge fit on the rebuilt bodies (needs Blender).

**Other notes**
- `design/wishlist` has three modified files that I did not edit.
- I accidentally ran another job's temp script, `t.cjs`. It only reads files.
- My temp scripts `c.cjs`, `d.cjs` and `e.cjs` are deleted. I did not check whether those names were already in use.
