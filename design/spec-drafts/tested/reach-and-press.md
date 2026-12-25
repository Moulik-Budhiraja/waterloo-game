Four milestones: one press service that moves the hand onto a real lift button, vending keypads, a microwave, fare readers and test controls, then every other control in the game, with the result happening at contact.

Main references: the Ontario Building Code section on barrier-free controls, the US Access Board lift guide, the accessible pedestrian signals guide, vending height rules, Grand River Transit's fare page, and this project's door handling, interaction arbitration and character animation.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- Every start in the pose table is grounded and clear at the listed feet height, and each table view shows its control.
- Snack, Drinks, Microwave and Fare show a prompt at their starts today. The two lift starts show none, because today's call point is elsewhere.
- At the test bench on the Arts court all five starts and contact stances are clear, and each control's place is in view beside the player and in its wide view.
- Time to draw one frame with a one-pixel readback, middle and slow samples, on a Mac other than Ralph: 89.0 and 90.2 ms at Lift with 539 draws and 2.74 million triangles, 23.1 and 24.6 ms at the bench with 434 draws and 3.93 million triangles.

Checked in Node and in the code: stances, mirrored stances, machine and prop counts, keypad heights, lift order and the named files and callers.

Corrected:
- The student stands on the drawn floor, level with the room origin or up to 0.014 m above it, so effective height is measured from the student's own feet.
- Drinks starts in another place, because the first start was blocked.
- The lift stance 0.10 m further back is the one that is clear, and the times that depend on it were recalculated.
- 45 machines sell and 150 props do not. The draft had 47 and 148.
- Each bench control has its own wide view, because one shared eye put the student in front of three controls.

Still unconfirmed:
- Nothing in this spec is built. Arm reach, finger pitch and spine lean on the real body are calculated.
- No press has been timed on game footage; times are taken from this project's specs or chosen.
- Speed on Ralph has not been measured.
