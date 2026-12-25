Three milestones: building and fitting the bar kit in Molly Bloom's and the Granite Club; pouring, scooping, serving, sitting and leaning; and covering the bars of both cities within budget.

Main references: the Brewers Association's draught beer manual, commercial bar dimensions, maker pages for tap towers, foot rails, ice bins, glass racks and bottle shelves, Ontario's liquor service hours, local pages for AOK, Beertown, Waterloo Brewing Taphouse and Ethel's Lounge, and this project's room code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- All six views in Molly Bloom's and the Granite Club are clear and show the bar, stools, aisle and shelves the spec describes.
- Today's prompts: "Order a ginger ale · $2" at Molly Bloom's, also from the planned leaning place, and "Get a drink · $2" at the Granite Club. Buying the ginger ale took $2.
- A student who walks into today's counter stops at room X = 3.164, which fits the 0.30 m body radius used for the new counter.
- Drawing the main Molly Bloom's view takes about 197 ms on this Mac today, and the 95th percentile varied by about 13 ms between four runs. The Granite Club takes about 23 ms.

Checked in Node and in the code: the module fitting, pour times, triangle sums, room places, and the named files, services and callers.

Corrected:
- The standing distance is 530 mm, and the body stops at room X = 2.981 at the new counter.
- The back bar has 7 units, and the triangle total is 142,300.

Still unconfirmed:
- Nothing in this spec is built. Forearm, foot and knee contact, and a glass held at 45 degrees, haven't been seen.
- The 3 ms limit is chosen. It is smaller than the variation measured in Molly Bloom's today, so the builder will need repeated runs.
- Whether staff notice an unauthorised pour in the baked room light.
- Three linked specs, for poses, home tables and kitchens, don't exist yet.
