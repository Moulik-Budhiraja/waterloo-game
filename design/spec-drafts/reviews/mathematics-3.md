The checker passes ("Spec ready: 6 milestones"). `design\specs\mathematics-3.md` is 9,995 words with 29 checks. Everything was traced in code; nothing was run in the game.

**Serious**
- Students seen from afar and full-hall crowds exceeded the crowd's limits (43 or 26 bodies, 23 m outdoors). Added a separate occupant source: `src/crowd.ts`.
- A setup error stops every feature, and the save key was wrong: `src/things/feature-modules/` (`storage.ts` for the key).
- Damage parts already bind automatically, and duplicate keys throw: `src/things/damage-model/model.ts`, `world.ts`.
- Only the clock at page load sets the date: `src/things/capture-harness/browser.mjs`.
- Room loading follows the player, not the camera: `src/interiors.ts`. The Far view never reached the far model, so I added a Shell view: `src/buildings.ts`.
- No control dims a floor: `src/lighting.ts`.
- The lawn doors would have shifted silently, and a table blocked the south one: `src/west-openings.ts`, M3 furniture data.
- The clerestory was impossible under the closed ceiling, slab and penthouse. Milestone 3 now opens them: `src/m3-*.ts`.

**Medium**
- Check 24 stood inside furniture and used unseeded randomness: `src/m3-lab.ts`.
- Check 20 faced a wall and had impossible travel timing. Check 4's stays ended too early. Check 23 had no alarm control.
- The study kit's default hours made night targets 0: `design/specs/study-space-kit.md`.
- 3127's podium blocked door marks, and level 1 has no room list: `public/assets/assembly.json`.
- Removing the hall's patron draws would change later random results: `src/m3-auditorium.ts`, `src/room.ts`.
- Outside witnesses read light 0: `src/things/perception/scene.ts`.
- Patio sets stood on uneven ground: `public/assets/ground.bin`.

**Low**
- Corrected the field of view and visibility distances: capture harness.
- 3102 already has its six bays: `src/m3-spaces.ts`.
- Corrected importer lists and door-test counts: `tests/m3.test.mjs`.
- Budgets are now labelled chosen, and unmeasured values are named.

**NEEDS A RUNNING GAME**
- Draw calls, texture memory and frame time, including 60 and 387 occupants.
- Triangle counts (28,498 and 133,839), which I did not recount.
- What Green, Far, Wide, Shell and Oblique actually show.
- South door route width after the furniture moves.
- Clerestory daylight, and the camera in the raised atrium.
- Whether reduced and full detail match within one 8-bit step.
