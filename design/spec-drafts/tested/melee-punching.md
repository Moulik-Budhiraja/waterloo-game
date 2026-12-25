Six milestones: one owner for quick punches, hits with weight, a held heavy swing, a running lunge, walls and machines with witnesses, and proof across both cities.

Main references: GTA Online, GTA V and Red Dead Redemption 2 clips, two articles on hit-stop, and the shipped stroke in src/connections.ts and src/encounters.ts. The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision 798aef1e, with today's punch and real mouse clicks:
- The Arts Quad positions F and M, the wide view, both residents, their health of 100 and 80 points, and the counter time after a hit.
- First contact at 0.183, 0.133 and 0.200 s for the three shipped styles.
- No punch is drawn while the player is on foot today. The tested hand reaches 0.61 to 0.70 m, but the drawn hands never move. Milestone 1 must fix this.
- The 4.5 m run-up: 2.03 m covered after 0.5 s of running, leaving 2.47 m.
- Who remembers a swing and a strike at F and M. The recorded assault has no witness there today.
- Entering the physics foyer and punching the first vending machine.
- Lester Street, Waterloo Park and the east side load at the given positions.

Corrected:
- The old run-up start stood on a raised bed and the player could not move. It now has a clear line.
- Vending machines are wooden furniture in the code, not masonry. One loses 20 points per punch and breaks on the fifth. The save keys and the check now say so.
- The machine and material checks stood too far away for a straight right to reach. They now stand at 0.60 m.
- One skin contact test costs 1.6 to 1.8 ms on the checking Mac, so the old limit of 60 ms for 600 updates could not be met. The new limits are 300 ms in total and 5 ms in one update.
- A victim does not record a "strike" with that name, so the witness check now reads Kiran's memory for it.
- The counter can open 0.63 s after a blow for a hot-tempered resident, and personality now decides who fights back.
- Clear 4.5 m headings at the three outdoor places, a line in the foyer, and one more test file.

Still unconfirmed:
- All new times, poses, reactions and sounds, because nothing in this spec is built. Values marked chosen were not measured.
- The foyer stair position was read from floor heights, not walked.
- Kitchener is not loaded today. Eight positions answered "Unavailable destination", so that part of the last check cannot pass yet.
- No frame time on the reference computer and no judgement of how anything sounds.
