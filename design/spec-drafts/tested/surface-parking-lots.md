Three milestones: recording, painting and pricing the first real lots; converting every lot in the current map; and finishing both cities.

Main references: OpenStreetMap parking areas, Waterloo's spring 2026 aerial images, Kitchener's and Waterloo's parking pages, prices and zoning by-laws, University of Waterloo lots and rates, Ontario's accessible parking rules, and this project's parking, ground and physics code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- The Lot N, Central, Gravel, Erb Street and plaza views, and the views from above Lot N, Central, Lot C and the busiest tile.
- The sedan and a fixed 0.15 m wheel stop in the physics lab. At 3 km/h the front wheels rest on its edge and the car stays put. Without the stop the car rolls 5 cm farther. At 10 and 15 km/h it climbs over.
- Drawing the Lot N west view takes 24.8 ms (median) and 28.0 ms (95th percentile) on this Mac.

Checked in Node and in the code: stall positions, angles and counts, lot counts, prices, impact arithmetic, and the named files, functions and callers.

Corrected:
- The plaza view barely showed the yellow rows. It moved to a place where they are clear.
- The fallback for a car that crosses a stop at 3 km/h is gone, because the car doesn't cross.
- The spec now says that trees cover part of the second Central row from above.

Still unconfirmed:
- Nothing in this spec is built. Breaking stops, loose stops and saved stays haven't been tried.
- Lookup times and the cost of stop bodies are not measured.
- Two city parking layers could not be opened, so the build must query them first.
