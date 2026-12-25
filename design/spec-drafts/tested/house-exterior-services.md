Five milestones: the fixture kit and the fixed plan for each house; services and lamps on today's houses; working machines, taps, vents and meters; breaking, leaking, repair and memory; and finish, detail levels, performance and the whole map.

Main references: Enova Power's metering specifications, Kitchener Utilities' conditions of service, Enbridge's clearance sheet, Electrical Safety Authority answers on outdoor receptacles, Goodman and Itron product sheets, Statistics Canada on air conditioning, the City of Waterloo development manual, and this project's house, footprint and terrain data.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision 3bf1df27:
- Every player pose and fixed camera at the test house, the valve and tap poses, the dense street point and the seven-unit row. None is blocked and each shows what its check needs.
- Ground height at every wall point of the test house, which matches the map's own ground function in Node.
- Drawing cost today at the common view and at the dense point: 490 draw calls with 2.15 million triangles, and 507 with 1.78 million.

Checked in Node: 1,216 eligible rows with 976 owners, 339 houses wholly outside the walkable world, and the test house's fixed draws, including its meter reading of 18168 and its dryer day.

Corrected:
- The ground heights in the plan table. They had been read between the ends of the walls and differed from the real ground by up to 0.29 m. The heights of the meters, vents, condenser, tap and receptacle, the window-well example, the meter camera and both vehicle launch heights follow from them.
- The tap pose stood in a blocked place and looked along the wall. It now stands in front of the tap and faces it, and the walk-away point moved with it.
- The player hid the gas set in the side view and the condenser in the rear view. Both poses moved, and both objects are now in view.
- The wide camera could not see the service wall. It now shows the front and the service wall together.

Still unconfirmed:
- Nothing here is built, so placement, running machines, water, leaks, impacts, sound and detail changes have not been tried.
- The map totals of 14,743 fixtures and 2,113 extensions, and the limits of 3,051 and 3,720 within 320 m, come from the draft's own script and were not repeated. The number of window wells depends on the real ground and may change.
- The gas meter sheet was seen only in a search result. The builder must open it before modelling.
