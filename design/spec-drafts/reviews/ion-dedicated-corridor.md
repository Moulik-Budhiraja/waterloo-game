**Checker:** passed ("Spec ready: 6 milestones"). **Words:** 9,997. All 21 checks and 6 milestones remain. I traced code and read map data in Node; I did not run the game or its tests.

**Serious**
- Witnesses never got `rail-trespass`: `required` was missing. Range is 4–40 m by light, not a flat 40 m (`perception/senses.ts`).
- Half-second updates would write undroppable memories. Now one `emit`, repeated every 30 s (`perception/index.ts`, `resident-model/index.ts`).
- The witness's view is blocked by today's fence (`perception/scene.ts`, map data).
- A failed page would cancel the whole move, and a throw in `setup` stops every feature (`world-streaming/index.ts`, `feature-modules/index.ts`).
- The 2 m height grid cannot hold the ditch within 0.15 m. The strip now also uses `Grade` (`height.ts`).
- The Kitchener test scene could not work outside the 1,300 m circle. The run is now shifted near its centre (`geo.ts`, `physics.ts`).

**Medium**
- `onMotion` is the per-step hook, at 1/120 s (`player-controller/controller.ts`).
- 46 is a drawing finish, not a ground code. Ballast sounds like grass (`graphics.ts`, `sound.ts`).
- Check 7 hit a wire pole at 16.5 m (map data).
- Check 10's train stopping sums were wrong (`ion.ts`).
- Check 15 expected instant movement after a 5.6 m drop. It is a 0.8 s hard landing (`jump-and-landing/landing.ts`).
- Cars refuse slopes above about 13° (`driving.ts`).
- Caller and test lists were wrong (imports).
- Check 6 needed closed ground from a later milestone.
- Check 18 cannot block a file through the harness, and check 20's timing clock is replaced (`capture-harness/browser.mjs`).

**Low**
- Walking is 1.93 m/s, not 1.94 (`drive.ts`).
- `Track` heights sit 0.11 m above the bed; the crossing edge is W4298.44 (`rail-line.ts`).
- Ballast and tie totals.
- Rain stops at the roof edge (`shelter.ts`).

**NEEDS A RUNNING GAME**
- All views, tree cover, fence and ditch looks, reduced-detail pixel match
- Frame times, and the cost of one `emit` and of the stay test
- Chase camera, echo and rain in the tunnel
- Car behaviour on ditch sides and Courtland's curb
- Witness sight line on the finished ground
- Train wheels over Laurel Creek
- Whether the paving footstep suits ballast

**Not rechecked:** lidar, aerial-image and Kitchener measurements, because that data is not in this copy. Inside the map, the 15 pages and 14 ditch sides matched.
