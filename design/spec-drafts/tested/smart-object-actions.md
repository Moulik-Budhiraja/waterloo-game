Four milestones: a registry of actions that placed objects offer to residents, the search and claim on one place, a single timeline from arrival through entry, loop and exit, and compiled advertisements for benches, shelters, mowing yards and sinks in both cities.

Main references: Unreal Engine's Smart Objects documentation, the published list of GTA V scenarios, and an IEEE Spectrum article on how objects in The Sims advertise what they offer. Local evidence comes from the game's own residents, benches, yards and home life code. The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5, as the game is today:
- The Arts court start is on the ground, the bench is empty, a body clears the bench at the chosen stance of 0.45 m, and does not at 0.435 m. Four residents pass within 12 m in two minutes.
- The bus shelter's three seats are exactly where the spec calculates them, and all six standing places are clear.
- The mowing yard start is on the ground. At the stated date the game gives 19 °C, minute 840, a Saturday.
- The RSH kitchen waiting place is clear, and both its cameras see the sink.
- Court and shelter views with stand-in people in the seats and standing places.

Checked in Node and in the code at the same revision:
- Seat, stance and slot positions, the mowing circuit's length and time, file, caller and test lists, and which services exist.
- Ankle positions of four resident models, seated and standing.

Corrected:
- Three cameras. The player's back hid the middle seat at the court and a seated person in the shelter, and a tree covered half of the yard view. New directions and positions were tried in the game and chosen from the pictures.
- The stance is now 0.45 m from the seat, from measured ankles, instead of a guessed 0.50 m.
- Guided residents already accept an action and a gesture, added for sports. The spec now adds only what is missing, and never claims a resident whom another feature is guiding.
- Conditions such as smoking or an expected bus are still not supplied by any service, and the spec says so.

Not confirmed: the new system is not built, so none of its acceptance checks has been run. Values marked "chosen" are design choices. Its cost figures are budgets, not measurements.
