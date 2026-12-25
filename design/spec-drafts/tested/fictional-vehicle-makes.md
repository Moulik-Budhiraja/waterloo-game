Six milestones: clear the old names and serve one register of invented makes; fix badges to parked and moving cars; finish the other 17 makes on the shared bodies; add luxury, electric, truck, bus and cycle makes; supply wheel caps and hubcaps; and cover both cities and prove no real mark remains.

Main references: UN Regulation 26 on safe badge shapes, the GTA Wiki on invented makers, badge and centre cap size guides, Canadian brand sales for 2025, PACCAR's annual report, the Canadian trademark manual, and this project's car placement, licence plate, fleet, vehicle model and driver code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision 3bf1df27:
- All eight close cameras (four fronts, four rears). Each frames the right car's badge place from 2.04 to 2.12 m, and its angles are right.
- Pose A shows a front wheel, with "Get in car" offered.
- Player poses P1 and P2, and the wide car park view W, which has 78 parked cars near enough for badges. W draws 133 calls and 3.30 million triangles today.
- 3,295 parked cars in the four body shapes, and the multi-draw feature the design relies on.

Checked in Node and in the code: all 158 rows, 38, 24 and 23 makes, 153 generations, market shares, 6,663 cars, 23 renames and every code line named.

Corrected:
- P1 showed the player's back instead of the badge, because a shop wall pushes the camera close. P1 has moved along the walk, where the badge is clear and about 17 pixels high.
- Four line numbers in `main.ts` had moved.
- People walk through these views (one hid a car in my run), so the fixture now hides them.

Still unconfirmed:
- No badges exist yet, so their fit on the bodies, size on screen, added cost and start-up time have not been tried.
- P1's floor height is not given, because it was not recorded.
- The budgets are chosen, not measured.
