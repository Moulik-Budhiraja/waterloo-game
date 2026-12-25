Eight milestones: hockey kit and an acoustic guitar in a test room; all 35 models with finishes and wear; guitars, ukuleles and keyboards you can play; painting, sewing and board games; exercise bike, yoga mat, stick and rod; carrying gear and wheeling bikes; residents using their own gear; and gear placed by people's real hobbies across both cities.

Main references: makers' and sellers' pages for sticks, bags, guitars, keyboards, easels, sewing machines, bikes and mats, Statistics Canada, a published summary of cycling statistics, and this project's population data, inventory, held-item, movement, sound and rink stick code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision 3bf1df27:
- A place for the test room. (−656, −452) on Warrior Field is flat at 16.271 m, dry, with nothing in the way and nobody within 30 m. The spec now names it.
- Both wide cameras there. The first shows the north wall place and the exercise bike's place. The second shows (0, 2), which the first cannot, as the spec says.
- Walking for 2 seconds from rest covers 3.57 m, exactly as check 18 expects. Running is 5.8 m/s.
- `walk.things.flush()` exists, as the saving checks need.

Checked in Node and in the code, on the pinned population file: 362 bike households (263 owners, 99 tenants), 589 bikes (32 child, 318 hybrid, 239 trail), 110 exercise bikes, 131 mats, 119 sewing machines of which 28 iron, no gear for household h0001 and only bikes for h0002. The senior stick's length and corners were measured from the code that builds it.

Corrected:
- The test room had no address. It now has one, with its floor height.
- The stick's blade is 0.343 m wide, not 0.341 m.

Still unconfirmed:
- Nothing in this spec is built, so playing poses, bag and leg clearance, bikes through door gaps, detail levels, frame time and save size have not been tried.
- The room's walls and pieces were only drawn as outlines to test the cameras.
- The budgets are chosen, not measured.
