Spec: design/specs/locomotion-gaits.md, 6 milestones and 19 checks. The player walks at 1.4, jogs at 3.0, runs at 5.8 and sprints at 7.0 m/s, with matching strides, planted feet, starts, stops, pivots, facing, side-steps and a stair gait. It was drafted on one computer and checked in the running game on another.

Main references: Schache and Dorn 2014 on stride and running speed, a 2022 paper on backward walking, Handford and Srinivasan on sideways walking, a 2022 paper on standing turns, a 2012 PLoS ONE paper on taking stairs two at a time, and GTA V and Fortnite control pages and clips.

Confirmed in the game on revision 63aa1000 (headless Chromium, 24 December 2026)
- Today's controller measures as the spec says: 1.93 and 5.8 m/s, 0.30 s to start, 0.20 s to stop, half stick reached in 0.15 s, and an uncapped turn on reversal. The right mouse button does nothing on foot.
- The Field start and the 26 m north of it are clear. Both Arts step starts load at the stated heights, and the Field, Arts and shoe cameras are unobstructed.
- The walked profile of the Arts steps, and a run across them from both sides.
- With a wall in place the body centre stops at 6.01 m, as check 9 expects.
- A separate script reproduced the stride table, distances, step counts and cycles of check 1, and the stair times of checks 13 and 14.

Corrected
- Check 9 could not be set up. The Field rises to the north, so the wall overlapped the ground and was refused. It now stands 0.11 m higher.
- The touch Sprint button exists now and already sets the run request, so the separate hook for it is gone.
- The footstep code has changed since the draft. The spec now names the function that chooses the side and place, and separates loudness from landing weight.
- ground-material-behaviour has its own 5.8 m/s limit. The spec says to leave it, so dry earth does not cut a sprint.
- The test stair fixture takes its height from the ground at the first nosing.
- Script and flight counts were brought up to date (165 scripts with movement keys, 48 without qa, 108 flight lines).
- The current controller cost is now stated: median 0.074 ms and 95th percentile 0.083 ms per physics step on the checking Mac.

Still unconfirmed
- Nothing is built, so no acceptance check has been run.
- Every value marked chosen: tap limits, bend rule, pivot and turn timing, stair rates and lean angles. No footage was timed.
- Whether planned feet can meet the 0.005 m and 0.002 m limits, and whether each gait can be named from behind.
- The extra cost of the new gaits. The cost of a full player pose was not measured reliably.
- Indoor flights were not walked. Milestone 6 audits them.
