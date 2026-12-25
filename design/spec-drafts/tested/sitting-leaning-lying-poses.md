Eight milestones: bodies fit their seat; sitting down and standing up; varied poses on chairs, stools, couches and desks; steps, ledges and low walls; leaning on walls, railings and counters; sitting and lying on grass; bus, train and car seats; and every resting place on the map.

Main references: seat clips from Animal Crossing, GTA V and The Sims as counted in the furniture-interactions spec, studies of how people stand up from chairs, a study of phone use on public transport, a car seat design review, Whyte on small urban spaces, Ontario handrail and guard heights, a stool guide, and this project's own body, seat, stair, railing and crowd code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision 3bf1df27:
- The test place on the Arts Quad, with its player, side and wide cameras.
- The Coutts steps, their railing and the walk up past the sitter, who is never closer than 1.9 m to the player.
- The limestone blocks, the boardwalk crossing and the lawn, each with its cameras. The places were drawn as outlines where the person would be.
- The wide view of the bench used in checks 5 and 6.

Checked in Node: the leg-fit and railing tables, the stair treads, the sixteen blocks, the bench sizes and the text counts of 124 files and 188 seat calls.

Corrected:
- Check 5 expected the bench to offer a seat today. It does not: none of the six benches with a back shows "Sit down". The bench's solid box hides the point the game looks at. With the box lowered in a test, the offer appeared. The spec now says this and Milestone 2 fixes it.
- A lamp post stood across the bench in the wide camera, so that camera moved.
- The lawn place was on paving. It moved to real grass, and the three people are now placed where the player does not hide them.
- The player hid the person leaning on the Coutts railing, so that view turned.
- The boardwalk camera and the lawn's wide camera now have exact positions.
- Two camera angles had the wrong sign.

Still unconfirmed:
- No pose or movement here is built, so fit, contact, timing, sound and how clearly poses read have not been tried.
- The processor cost of 44 resting bodies was not measured, and the budgets are chosen.
- The census of 35,340 seats was not repeated.
- Several sources were read only as search summaries, as the reference table says.
