I corrected the draft in place. The checker passes ("Spec ready: 5 milestones") at 9,982 words, with all 20 checks, 5 milestones, edge cases and hooks kept. Everything was traced in code; no game, browser or Blender ran.

**Serious**
- The lawn copy could not share the real models, because page 4_-3 is not live there. The fixture now loads its own (`world-streaming/index.ts`).
- Check 5 failed at Milestone 1, because the draft removed the inner block until the bronze existed. That block also left a strip where a running jump could hang. A barrier on the cap edge now ships with the plinth (`jump-and-landing/arc.ts`, `player-controller/support.ts`).
- Check 15: after the turn at L, the camera still saw the wreaths. It has new start points, look units and a Node rule (`src/camera.ts`).
- Check 12: player pitch stops at −0.38, and a fixed camera cannot orbit. It now uses fixed cameras (`capture-harness/schema.mjs`).
- Check 4: its wall test was empty at E, and a model that never loads gives two `failed` events, not one (`src/geo.ts`, `capture-harness/browser.mjs`).
- Checks 17 and 18 lacked fixtures. I added `full`, `without` and `dolly` (`capture-harness/thing.ts`).

**Medium**
- The two bronzes need one shared `batch` (`level-of-detail/index.ts`).
- `bind` overwrites the bronze's roughness and metal maps and projects on one plane (`material-library/index.ts`, `frame.ts`).
- Hollow wall outlines let thrown objects fall inside, and the tail had no walls. I added fills and tail lines (`physics-and-ragdoll/world.ts`).
- Jump lift is 0.97 m walking and 1.26 m running. The thanks stone's wall is now 1.45 m (`jump-and-landing/arc.ts`).
- Wreath slots need three draws each, so the total is 18, not 15. L1 and L2 must reuse L0's maps to hold 65.01 MB (`asset-pipeline/index.ts`).
- `skip` needs a full request and a `complete` receipt. The clock's own fixture does not move `now()` (`game-clock/index.ts`, `thing.ts`).

**Low**
- Yaw +π is rejected in placement rows (`placement-data/decode.ts`).
- Added provider `rollback`/`snapshot` and preview pages (`world-streaming/index.ts`).
- Added harness gates, even ticks and the eight-camera limit (`schema.mjs`), and how `quiet` reaches vehicles (`src/main.ts`).
- Added the effects of slow listeners and of errors in `update`.

**NEEDS A RUNNING GAME**
- Page 4_-3 is live at E after a build; packed pages are not in the checkout.
- Nothing hides the memorial from E, and the site cameras frame it as described.
- The new walls feel right: no hanging, balls rest on the cap, and the camera stays out of the bronze.
- Snow and rain look right on bronze, wreaths and instanced poppies.
- Wreaths appear only out of view, near z 208.5 in the second run of check 15.
- Lower detail matches L0, with no seam between the bronzes.
- Text legibility, draws, map memory and the 0.05 ms limit.
