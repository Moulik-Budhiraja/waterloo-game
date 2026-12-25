Three milestones: the street check and its report; the resolver, its table and the switch between original and resolved looks; and documented plans, owner changes, judge images and full coverage.

Main references: architectural guidelines from Clarington, the St. Mary's heritage district plan in Kitchener, expected lifetimes of home parts from InterNACHI, the CIEDE2000 colour difference notes and test data, and this project's building data and house drawing code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- All six views on The Lions Gate, Karen Walk, Dawson Street and Westmount Road North. Every named front is in the frame at the stated angle and every named house is drawn at near detail.
- The two Lions Gate houses look alike apart from a dark blue-grey and a brown front door, and the two Dawson Street houses apart from a red-brown and a dark green one, as the report says.
- The fixed Dawson Street cameras work while the player stands inside the playable boundary.

Checked in Node and in the code: the building, street, pair and run counts, the six failing pairs and their points, the colour differences, and the named files, functions and callers.

Corrected:
- The number of named street chains is 151, not 152, because a street that closes on itself stays one chain.
- The building classification now covers every row of the map data.
- The spec now says what street trees and the student's body cover in each view.

Still unconfirmed:
- Nothing in this spec is built, so no acceptance check has been run.
- The time limits for one street and for the whole map are chosen.
- The triangle limits for added shutters and brick heads are worked out from the code, not measured.
