Five milestones, covering driving controls, the driving cameras and the touch pedals.

Main references: three Grand Theft Auto V clips decoded frame by frame, the Keymap page for its PC controls, a Steam discussion, a Rockstar Universe page on San Andreas mobile, a vehicle camera mod, and this project's driving, camera and touch code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- The parking lot, straight run, garage and rear views are clear.
- The near and far camera frames of the sedan put the horizon, roof, bumper and tail on the numbers in the spec, after the corrections below.
- The hood view of all four existing bodies. Resting 0.10 rad below level, the front edge of the hood shows at 0.78 to 0.82 of the height and the horizon at 0.413.
- Today's way in and out: the plaza prompt, buying keys for $12 from a new player's $45, reversing, braking with E and getting out with a second E.
- Today's update at the parking lot took 0.12 ms (median) and 0.16 ms (95th percentile) on this Mac.

Checked in Node and in the code: the game's own camera limit, the framing arithmetic, the order of input, physics and camera in a frame, and the named files, services and callers.

Corrected:
- The hood camera's pitch and eye positions. A level view hides most of the hood on these bodies.
- Bumper and tail numbers in the near and far frames.
- The plaza check now tilts the view first and names the real prompt and price. At the old tilt no prompt appears.
- The touch layout module is already built. The spec now uses its real interface and says exactly what Milestone 4 changes in it.

Still unconfirmed:
- Nothing in this spec is built. The driving figures come from a prototype of the handling spec, which isn't built either.
- The cost limits are chosen and not timed.
- The clips show no keyboard or pad, so every delay from an input is chosen.
