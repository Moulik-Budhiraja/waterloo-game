Spec: design/specs/traversal-markup.md, 7 milestones. One shared record of what a body can do with each ledge, vault, climb, seat, lean, lie-down spot, hiding spot and water edge, with a generator, a few hand-marked rows and one query service. It was drafted on one computer and checked in the running game on another.

Main references: Fortnite Creative player movements, Foothold-Core 0.1.1, Epic's Smart Objects and Game Animation Sample pages, Ontario Building Code 9.8.8 (unofficial copy), OSHA 1910.23, and the project's Porter, Arts Quad, aquatics, lake, wall and physics source.

Confirmed in the game on revision 63aa1000 (headless Chromium, 24 December 2026)
- Every start position and fixed camera was loaded and looked at: the course field, Dana Porter, the Arts Quad, Lester Street, Silver Lake and the PAC pool.
- Dana Porter: the smooth ramp reads 5.875 m at the feet of the worked seat, as the spec calculated.
- Arts Quad bench 0: position, three seat points 0.60 m apart, box top 6.506 m. The benches carry no old ledge and the nine tables do.
- Silver Lake: walked rock top −5.286 m, 0.981 m above the water.
- Course: the slab and most pieces were registered as real physics bodies. The player walked up the slab edge, a wall driven at 2.00 m/s moved 3.00 m in 1.5 s, replaceParts sent no removed event, and remove sent one.
- All 116 manifests that readAsset accepts load today, and an unknown extension field passes through.

Corrected
- The course could not be built where the draft put it. The ground rises to −1.956 m and physics refused the slab for a deep overlap. The whole course moved 5.5 m south, where it was accepted.
- The moving wall must be a driven body. The physics service refuses drive on a static one.
- The PAC case needs the text level "1". walk.go alone lands on level 2. The ladder positions are now given in world metres.
- Lester Street: the lawn-side height is 1.391 m at the rail centre and 1.409 m at one end, on either side of the 1.40 m limit. Heights are now taken at the middle of the run.
- 20 shipped manifests became 116. The paving below the Porter steps is 5.440 m, not 5.472 m. The outer bench seats differ from the middle one by 15 mm because the bench tilts.
- walk.go fails with "Area cancelled" on the test page unless the game is frozen first.
- The frame time comparison could not show 0.20 ms on the checking computer (median frame 92 ms), so the check now times the feature's own update.
- Added the existing beforeMove grip route and the files that read the mantle state.

Still unconfirmed
- Nothing is built, so no acceptance check has been run. Generated counts, IDs and refusals are calculated from code and data.
- The query, slice and memory limits are chosen, not measured.
- The ladder, locker and crate were only partly set up as bodies. The hiding cover values and the whole-map audit were not tried.
- The Smart Objects page body did not load for the author, who relied on a search summary. No footage was timed.
