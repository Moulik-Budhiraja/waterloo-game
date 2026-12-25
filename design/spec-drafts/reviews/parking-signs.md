**The checker passes** ("Spec ready: 4 milestones"). The spec is 9,897 words, still with 16 checks. I edited only `design/specs/parking-signs.md`. I ran only the collision and placement code, in Node, never the game.

**Serious**
- **Lot N collision (check 10):** box sides are 0.01 m thick, so contact is 0.4195 m and the gap 0.0705 m (`src/physics.ts`, Node replay).
- **Accessible stalls:** the data marks 65 but 59 are painted, plus 16 from other code. Tatham's two already have plates, so 73 need signs (`src/stalls.ts`, `src/tatham-lot.ts`, `src/eye-clinic-plan.ts`).
- **Relettering:** features cannot reach `site`, so I specified a bridge (`feature-modules/index.ts`, `src/site.ts`).
- **Startup:** without the face service, `ctx.get` throws and stops every feature (`sign-face-generator/thing.ts`).
- **Stacks:** two 450 mm plates do not fit the 2.780 m post. I chose a 3.130 m post for these and temporary bans.
- **Check 15:** level comparison needs a test-only clamp, and proofs never fit a moving player (`sign-face-generator/index.ts`, `detail.ts`).
- **Test setup:** it mixed two harnesses (`sign-face-generator/check.mjs`, `capture-harness/browser.mjs`).

**Medium**
- **Taxi point:** not at a road kerb, so now a candidate (`campus.json`).
- **Placement pages:** allow only three confidence words, round to centimetres and never retry a manifest (`placement-data/service.ts`, `decode.ts`).
- **Face loading:** can take 34 s, so the limit is now 40 s (`material-library/resources.ts`).
- **Wrong owner:** returns a failed notice, not an exception (`sign-face-generator/index.ts`).
- **Sight lines:** glass counts as a hit, and residents' print range depends on light and weather (`perception/scene.ts`, `senses.ts`).
- **Query time:** comes from `game-clock` (`game-clock/index.ts`).
- **Campus signs:** need two faces each and new palette colours (`src/streets-lots.ts`, `tools/things/sign-face-generator/profile.mjs`).
- **Missing face:** temporary tow-away plates had no layout, so I added a chosen one.
- **Reloads:** saved test-fixture state was dropped.

**Low**
- Planning totals are now 657 small plates, and 1,474,000, 368,500 and 75,700 triangles.
- Plate versus post-axis positions, pose K's reading camera and cell-centre distances corrected.
- Existing daylight-saving code reused (`game-clock/calendar.ts`).
- Survey holds one row (its manifests).

**NEEDS A RUNNING GAME**
- Whether plates read clearly in every view, and lettering on both sides of lot N
- Camera framing, and the 6 m poses for accessible signs
- Contact at 1.35 s with the live controller
- Frame time, draw counts, the 160-plate limit and query speed
- Flashing during loading or cell rebuilds
- Rain and night legibility, and whether cheaper levels match

New or changed faces also need a Blender rebuild.
