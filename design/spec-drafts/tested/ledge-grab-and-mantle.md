Four milestones: catch the edge and pull up, stand on shelters and low flat roofs, make hands and body fit the edge, and handle interruptions, touch and cost.

Main references: Epic's Player Movements page for mantling in Fortnite, Fortnite tactical sprint and mantle guides, dock design guides from Blue Giant and Pentalift, and this project's own jump, movement and collision code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- Every test site was visited. The student stands at the listed heights, and the normal and wide views are clear.
- Today's grab was tried at each site with presses at 0 and 0.200 s. It catches the panel stack (A), the low wall (C), the ice cabinet (J), a second panel stack, the catering van and the parked car. It misses the deck edge (B), both sides of the bus shelter (E, G), the flat roof (H) and the railed step (K).
- One whole game update took 51.2 ms, 58.8 ms at the slow end, on a Mac other than Ralph.

Checked in Node and in the code: rises, step counts, standing points, the open-edge counts, the shelter and roof counts, and the named files and callers.

Corrected:
- Site A moved. The old one, a corner of Modern Languages, ends with the head inside drawn brickwork that has no collision. The new A is a stack of wall panels on the building site. The spec now says to refuse the old corner until its brickwork gets a collision box.
- Site J moved. The old box is inside a parked bus. The new J is the ice cabinet by the Petro-Canada door.
- Site B is the edge of a raised deck with open space below it, not a wall. The text now says so.
- The continuous route was cut by a fence. It now joins two panel stacks and the catering van, by a way found open in the collision data.
- A scan of outdoor ground found only 8 open edge crossings between 0.8 and 3.27 m, at four places.

Still unconfirmed:
- Nothing in this spec is built. No footage was timed, so every duration is chosen, and check 6 has the builder compare them with footage.
- The whole continuous route was not walked in the game, and traffic and people on it were not included.
- The dock site was seen without its test box. The new cost cannot be measured yet.
