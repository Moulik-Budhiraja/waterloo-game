Five milestones: one swimmer for every deep body of water, breaststroke, crawl and treading, the PAC and WMRC pools with real basins and a climb out, loads and wet clothes, and every deep place with many swimmers.

Main references: pages on Fortnite swimming speeds and controls, studies of competitive strokes, of arm coordination in the crawl and of swimming in outer clothing, the Club Warriors, Swimplex and City of Waterloo pool pages, and the GRCA page for the reservoir.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- The starts at Columbia Lake, on the PAC deck and on the two WMRC decks are dry, clear and look at the water. The player also stands clear behind the PAC starting block of lane four.
- Swimming in Silver Lake from the start of check 3 works as the spec says for today's game.
- The observer at Columbia Lake sees open water, and the observer in the PAC pool sees the lanes, the edge and the deck.
- Time to draw one frame today, middle and slow samples: 7.9 and 8.9 ms at the Columbia Lake view, 29.9 and 34.6 ms swimming in Silver Lake, 46.2 and 47.4 ms in the PAC pool, 27.4 and 28.0 ms at the WMRC deep end.

Checked in Node and in the code: all stroke, dive, coasting and load sums, depths, pool distances, wall and block stops, the named files, line numbers and callers, and the depth of hands and feet on today's swimming pose.

Corrected:
- The deepest hand of the dive is 1.20 m below the surface and the deepest foot 0.61 m, so the dive clears a bed at 1.35 m. The draft left this open.
- Treading feet reach 1.35 m, so the rule that rests them on the bed is needed from 1.35 m down to 1.25 m.
- One average speed was rounded wrongly.
- Line numbers in two files had moved.
- The tests of today's swimming were tried with the new surge and turn rate, and the text now gives that result.
- The frame time section now has today's figures.

Still unconfirmed:
- Nothing in this spec is built. No new stroke, basin, rope, climb or wake has been seen.
- The pose time of one swimmer was not measured.
- The stroke timings, load factors and wet look are chosen. The depths of the PAC and WMRC pools need a better source.
