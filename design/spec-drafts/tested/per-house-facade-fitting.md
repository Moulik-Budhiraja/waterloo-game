Five milestones: selecting the visible houses and logging their evidence; fitting faces from photographs; drawing the fitted records; roof features, doors and requests to the shell generator; and the full audit with real houses.

Main references: Waterloo and Kitchener road data, the Grand River Transit feeds, OpenStreetMap campus boundaries, dated KartaView photographs of Albert Street, city aerial images, a 2025 study of window ratios from street images, and this project's house drawing code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- The sidewalk, front, wide and roof views of 163 Erb Street West, the two views of house 134, and the view over the densest group of houses. All are clear after the corrections below.
- Near detail is drawn with the player at the outside place and far detail at the distant place.
- The front camera puts today's door within the pixels worked out from the map.
- One camera test against 163 Erb's wall takes about 0.45 µs on this Mac today.

Checked in Node and in the code: the corridor selection, run again from fresh downloads on 24 December 2026 (286 houses, 685 faces, 6,027.81 m), the camera arithmetic, the triangle counts, and the named files, functions and callers.

Corrected:
- The selection rule now says to test every corridor segment. With only the nearest point, corner houses lose their side faces.
- A tree hid half of the roof view and half of house 134 in its wide view. Both cameras moved.
- The student's body covers most of the door in the sidewalk view, so the door is measured from the front camera.
- Face counts, triangle counts and the list of callers.

Still unconfirmed:
- Nothing in this spec is built and no real house has been fitted. How many faces have a usable photograph isn't known.
- The time limits are chosen and not measured.
- Mapillary coverage is unknown, because no access was available.
