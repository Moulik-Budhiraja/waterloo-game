# Renison and Lazeez reach checks, 25 December 2026

Use Node 24 and the project's Playwright Chromium. From the source root run
`node tools/things/reach-and-press/check.mjs 1 /absolute/output`.
The optional final argument selects A (keyboard), B (touch), L (the Lazeez
regression), reload or a name in cases.mjs. The default creates a new browser
context per case. The optional group run shares a loaded room across fault
variations and resets the appliance owners and player between attempts.

The installed My Pantry model has two separate 112 × 51 mm buttons. The
start face is 1.271 m above the room datum. The controller finds a floor
finish 11 mm higher than that datum. The step and stance checks use the
controller's safe capsule height. These are model measurements. The
[Renison meal plan](https://uwaterloo.ca/renison-student-experience/residence-meal-plan)
confirms a microwave in My Pantry and describes overnight access from
7 pm to 8 am. It does not establish a count or dimensions. This milestone
keeps the existing two enabled game appliances and noon test setup. The clearance and contact timings
use frames 9 through 14 of the [keypad reference](https://media1.tenor.com/m/c_-WbVoRY9gAAAAC/censorship-censored.gif).

The mesh measurement uses the lowest local Y of the vertices primarily
weighted to HandR. For student.glb this was vertex 6596 on Walker at
(−0.01028232, −0.19092315, −0.02586601) m, weight 1. The virtual fingertip
differs by about 0.006 mm. Read getVertexPosition after updating the attached
mesh inverse. Using only updateWorldMatrix left the bind inverse at the last
draw and caused a spurious 0.427 m error in a frozen replay.

## Separate exterior door failure

At building 39606058, use the first entrance with local u = −0.16 m,
v = 0.40 m and pitch 0.095. The storefront fixture aims at the grip, then
ordinary E requests Pull. The socket is at (266.100674, 8.676109, −257.407714)
and the visible pull at (266.017422, 8.780000, −257.365082), a 0.139792 m
offset. The exterior-door-family owner selects the left arm. At 300 ms it
reports a clear sightline but blocked hand with position error 0.059792 m
and angular error 0.331030 rad. The door stays closed. This reproduces the
failure without establishing which piece obstructed the hand. Check the
owner's hardware registration and sweep before changing the approach.
