Four milestones: the Waterloo Park West Connector and its asphalt join; boulevard paths, links and the walking network; every trail in the current map; and both cities.

Main references: Waterloo and Kitchener trail records, city aerial images from spring 2026, Waterloo's standard drawings and engineering manual, Kitchener's Complete Streets guidelines, the Iron Horse Trail page, OpenStreetMap surface tags, and this project's ground, height and navigation code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- All six places and the level test lawn are on open, dry ground, and the full camera distance is clear.
- The scripted walks at Dust, Fork, Phillip, Laurel and Combermere end within 0.01 m of the places in the spec.
- Drawing the Dust view takes about 13.7 ms (median) and 15.4 ms (95th percentile) on this Mac.

Checked in Node and in the code: trail counts and lengths, slopes, section heights, network rules, and the named files, functions and callers.

Corrected:
- The Laurel test place was outside the playable area. It moved to another part of the same trail, with new numbers.
- The spec now says that trees hide most of the Combermere path from above.

A problem in today's game: after fast travel to Combermere the student can't move, also with the game running normally. The physics clock stops when every vehicle left in it is in an area that isn't loaded. With vehicles removed, as the spec's setup does, the walk works.

Still unconfirmed:
- Nothing in this spec is built. Edges, grit, wear and colours haven't been seen.
- The cost limits are chosen and not measured.
- Page failure and retry were not tried in the browser.
