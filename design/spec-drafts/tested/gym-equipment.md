Eight milestones: treadmills people can really run on; bikes, ellipticals and rowers; racks and benches with real plates; dumbbells and kettlebells; cable machines and mats; hanging bags; residents who train; and kits for every gym on the map.

Main references: makers' pages for treadmills, bikes, racks and cable machines, published strength and pace figures, and this project's gym rooms, recovery, inventory, strike and physics code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision 3bf1df27:
- All 13 starting places. The player stands exactly where each one says, on floors at 17.005, 8.333 and 4.16 m.
- Every fixed camera and the wide camera, looking at the present rooms. Their subjects are in frame and nothing blocks them.
- Running reaches 5.8 m/s, which is the top speed the treadmill copies.
- The two people talking in the CIF gym are where check 20 says.
- The wide view today takes 174 draw calls, 1.76 million triangles and 6.3 ms (median) at 960 × 540.

Checked in Node and in the code: all 191 present pieces and their ten rows, 211 buildings, floor heights, the clearance of every added rower, mat, rack, bag and press bench, the cable station types, carrying limits, strike handling, tiredness rates and the limit of moving bodies. The seven room test files named in check 2 pass, 79 tests in all.

Corrected:
- The budget section said nothing was measured. It now gives today's cost of the wide view.
- A few repeated words were cut to stay under the length limit.

Still unconfirmed:
- Nothing in this spec is built, so foot and hand contact, bag swing, console text and reduced detail have not been tried.
- The budgets are chosen. They are above the default allowance for a new item, so milestone 8 must measure first.
- The tiredness rates were read in the code and not timed in the game.
