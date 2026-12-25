Nine milestones: four rig families on a stage, walking and galloping with planted feet, slopes and stairs, birds on the ground, actions, climbing and swimming, flight, falling and getting up, and every animal across the whole map.

Main references: published gait, footfall and flight studies of dogs, cats, squirrels, deer, geese, ducks and pigeons, Red Dead Redemption 2's horses, Overgrowth's animation from few poses, and this project's physics, stair and shoreline code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- The pitch view and its wide view, the Coutts steps and their wide view, the Silver Lake quay and beach, the park tree, the campus, Lester Street and eastern poses, and the snow pose. The student is grounded and the view is clear at each.
- The red stair in Engineering 7: 1.822 m wide, rising 2.757 m from a floor at 6.045 m, with clear standing room at its foot.

Checked in Node and in the code: speeds, stride counts and timings in every check, stair heights and treads, lake levels, and the named services and files.

Corrected:
- The wide camera on the park tree was inside the Graduate House. It now stands at (62, 17), 3 m up, and sees the trunk.
- The flight check's landing point moved off a tree to clear ground 30 m north.
- Grip now comes from the built ground material service, and the lake and stair services are described as they exist today.

Still unconfirmed:
- Nothing in this spec is built, so no animal, gait or cost has been seen.
- The costs, and the values marked as chosen, are targets and not measurements.
- The clear flight paths must be confirmed with `fly` once it exists.
