Eight milestones: true rail and wheels that touch it; concrete ties and ballast; rails level with streets and crossings; three gauntlets with four rails; turnouts, frogs, guard rails and crossovers; timber track, joints and buffer stops; matching detail within budget; and every mapped track assigned.

Main references: the 115RE and 59R2 rail sections, GO Transit track standards, Transport Canada track safety rules, the Harmer Steel catalogue, Sound Transit drawings, dated photographs of the ION at Seagram, University, King Street and Queen, OpenStreetMap, and this project's track, terrain and train code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- Every player place is dry and grounded, and every player and wide view is clear after the corrections below.
- Walking across the track at the open ballast place covers the expected distance at 1.93 m/s. The ground there is flat today, with no rise at the rails.
- Drawing that view takes 26.2 ms (median) and 30.4 ms (95th percentile) on this Mac.

Checked in Node and in the code: track lengths, bends, heights, turnout and gauntlet geometry, tie counts, and the named files, functions and callers.

Corrected:
- The Caroline Street and freight turnout places were outside the playable area. Both moved to 5 m inside it, and the route check now runs from 200 to 2,800 m.
- Trees hid the wide views at the open ballast, Engineering 5 and Laurier places. Those cameras moved to the other side of the track.
- The smooth path now rounds each bend instead of curving through every point, which would have made straight track swing.
- Two crossover lengths and the turnout spacing.

Still unconfirmed:
- Nothing in this spec is built. The look of the raised road, the kit's cost and the distances where detail changes haven't been seen or measured.
- The street track beyond the playable edge can only be seen from its north end.
- The OpenStreetMap counts were not taken again on this computer.
- Today's game logs one "Missing height query" error from the weather code near the playable edge. The check now looks only for new ones.
