Four milestones: a real walk, sit and stand at furniture, sitting on steps, low walls and grass, idle poses and using things while seated, and every seat on the map.

Main references: Animal Crossing and GTA V seating as timed in this project's furniture spec, seat mods for GTA V and Cyberpunk 2077, Red Dead Redemption 2 idle movement, studies of sitting posture and standing up, Whyte's work on public seating, and US bench rules.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- All seven starting places and their wide cameras were visited and are clear.
- E takes the named seat today at the court bench, the lecture hall chair, the planter wall, the flip seat in Biology 1 and the stool in the Student Life Centre.
- The Dana Porter steps and the lawn have no offer today, as the spec says.
- 223 seat points lie within 14 m of the lecture hall seat. One whole update there takes 28.2 ms, 31.4 ms at the slow end, on a Mac other than Ralph.

Checked in Node and in the code: seat counts, heights, hip and foot sums, timings, step slots, wall and grass rules, and the named files.

Corrected:
- The stool's start is now 0.70 m behind it with a steeper view. From the first start, E took another stool.
- The stool has a tall ladder back, and only 0.29 m separates it from its neighbours, so the body cannot walk round it. The text now says how to treat that.
- The flip seat needs a steeper view, and has a wide camera now.
- The grass start moved to open lawn. The Dana Porter wide camera moved to a clear place.
- The list of files that read the seated state.

Still unconfirmed:
- Nothing in this spec is built. No new pose, foot contact or timing has been seen, and most timings are chosen.
- Costs of the new pose library are limits, not measurements.
