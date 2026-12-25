Six milestones: sit down and work at an office desk; cubicles and bench rows; desks that rise and file drawers that open; meeting rooms and reception; lifting, throwing and breaking pieces; and furnishing offices, banks and clinics.

Main references: makers' pages for desks, benches, panels, chairs, files, boards and reception desks, the Ontario Building Code, BIFMA seat and desk heights, and this project's chairs, rooms, inventory, throwing and damage code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision 3bf1df27:
- The camera for check 4 in the E2 undergraduate office. Both office chairs show behind the counter.
- The staff place behind that counter. The player stands there with no push, on the 2.067 m floor.
- The office draws 216 calls and 2.48 million triangles from that camera today.
- The raised test stage and its two views, which this spec shares with patio-and-outdoor-furniture.

Checked in Node and in the code: 2,040 swivel seats, of which 362 are rolling office chairs and 1,676 are fixed lecture seats, with the count for each file; the 15 rows of draw counts; throw speeds and damage; sight lines over panels; and lifting limits. The nine test files named in check 18 pass.

Corrected:
- The chair push used 1.28 m/s. The player walks at 1.93 m/s, so a pushed chair moves at 1.158 m/s.
- The tables were tightened to stay under the length limit. No value changed.

Still unconfirmed:
- Today the two E2 chairs offer no "sit" prompt, so sitting in them can only be tried once this is built.
- The far chair is partly hidden when the player stands at the staff place.
- Falling panels, tipping cabinets, thrown chairs and reduced detail have not been tried.
- Photos must still show which old chairs have wheels.
