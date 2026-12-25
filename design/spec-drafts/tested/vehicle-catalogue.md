Four milestones: one validated table of 158 light vehicle models with real shares, a fixed model, year and powertrain for every car, prices and names used by the market and quests, and handling rows with special vehicles.

Main references: Statistics Canada registrations for 2023 and 2025, best-seller lists for 2015 and 2024, Transport Canada vehicle specifications, Natural Resources Canada fuel ratings, the 2022 Transportation Tomorrow Survey, theft figures from Équité Association as reported by CBC, and the 52 Kitchener listings already in src/fleet-market.ts. The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5, as the game is today:
- Poses A and C beside the two named parked cars. Each is the nearest at 1.65 m, the prompt is "Get in car", the dialog offers "Get keys · $12" and "Steal car", the balance falls from $45 to $33, and the player ends up in that car. Its physics body has the mass of today's profile.
- The full car park in the wide view. Trees do not hide it. That view drew 254 calls and 6,530,958 triangles.
- The camera over the return stall has a clear view.
- Buying the used car with real key presses: talk, offer, agree, inspect, buy for $18,000, then register for $2,464.

Checked in Node at the same revision:
- 158 rows, 24 makes, 113 models, shares that sum to 100,000, and 72 current models.
- The model, year and era counts over all 6,663 parked cars, the theft order, the used values, and 144 price rows with tax.
- Launch times of five cars, both on the flat fixture and through the real physics solver.

Corrected:
- The buying check stood where the game shows no prompt. It now stands 0.8 m closer, where the prompt appears, and names each step.
- Vehicles the player builds were missing from the design. They carry their own handling and size, and the catalogue now leaves them alone.
- Solver times are now given with a limit. Four of the five cars match the target. The fastest supercar takes 3.77 s instead of 3.4 s because its tyres slip.
- The price service needs an argument when it is created, and several line numbers had moved.

Still unconfirmed:
- Nothing in this spec is built, so no new behaviour has been seen.
- Not run again in this check: the handling scales of milestone 4, the search of the code for real car names, and the Node time for assigning all cars.
- Frame time while driving has not been measured.
- Several shares, the first-day loss in value and some launch times are chosen or estimated, and are labelled so.
