Seven milestones: one water query for every campus creek, pond and lake, water that lies in its own bed, wading and swimming by depth, floating and drifting objects, cars in water, changing levels and ice, and all open water in Waterloo and Kitchener.

Main references: a University of Waterloo thesis and a study of the rebuilt Columbia Lake for depths, the Silver Lake assessment, Water Survey of Canada daily flows, Manning's table for streams, City of Waterloo and City of Kitchener open data, a UNSW report on people and cars in moving water, a study of sinking vehicles, US Army and CCOHS pages on ice, and pages on two games.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- The poses and observer views of checks 2, 3, 6, 8, 9, 13, 14, 16 and 17. Each stands on the ground or the deck and shows its water.
- Today a wall stops the player 4.66 m from the creek pose and 1.62 m from the pose of check 8.
- The car route of check 16 is clear, and the bridge deck height is right.
- Time to draw one frame today, middle and slow samples: 22.3 and 22.7 ms at the creek, 7.9 and 8.4 ms at the lake.

Checked in Node and in the code: the counts of areas and stream lines, the direction of every stream, bed and surface levels, depth, speed and flow at the test points, shore distances, the ice and car sums, and the named files, tests and callers.

Corrected:
- The player pose of check 13 had a spruce in front of the drifting sphere. It now stands where the creek is open, with the sphere to the left of the player.
- One reach of Laurel Creek rises slightly in the elevation data. The text now names it and says why the order is still right.
- Three pairs of mapped outlines share an edge. The text now says which body answers there.
- The covered parts of the creek on campus, the counts in the bake report and several file names.
- The performance check now runs on an ordinary page, because the capture tool replaces the timer it needs.

Still unconfirmed:
- Nothing in this spec is built. No cut bed, wading, floating, flooding or ice has been seen.
- The feel timings are chosen. No timing was counted from footage.
- Some depths and flows come from secondary sources, as marked in the spec.
