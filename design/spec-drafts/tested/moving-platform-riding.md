Five milestones: exact carriage on driven supports; lean, lurch, stumble and fall; momentum when stepping on and off; live ION and Route 13 rides; and all six kinds of support with a coverage report.

Main references: a 2021 study of standing passengers under braking, The Contact Patch on tolerable forces, lift design tables, escalator limits, floating dock criteria, Unreal's rule for leaving a moving base, and this project's transit and movement code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- The full ION ride from University of Waterloo to Laurier. The student's place in the car did not change at all while standing, top speed was 9.65 m/s, and the felt velocity peaked at 0.457, below the first balance threshold.
- An emergency stop for a person 18.5 m ahead. The rules applied to the real motion give a lurch at 30 solves, a stumble at 52 and a peak of 0.936, as the spec predicts. The student stayed in the car, and the train ran on after the person left.
- The Route 13 coach moved the student 23.0 m in 10 s, with a peak of 0.456 and a top speed of 3.61 m/s. Space did nothing.
- The field, station, module and terminal views are clear.

Checked in Node and in the code: every threshold, distance and timing in checks 1 to 11, the elevator, escalator, pickup and dock sums, and the named files, services and callers.

Corrected:
- With the doors shut, a player who looks across the vehicle does not see the student at all, because the camera is too close and the game hides the body. The spec now says so, and the ride checks look along the aisle, where the whole body shows.
- Ride checks that step the game faster than real time must wait for loading, or the vehicle's clock stands still.
- Highest felt velocity in ordinary service, the glide after stepping off sideways, and how a driven support's velocity is read.

Still unconfirmed:
- Nothing in this spec is built. No lean, step or shoe contact has been seen, and the thresholds are chosen.
- The cost limit has not been measured.
- The arrival time after the emergency stop was not timed.
