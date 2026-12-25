Six milestones: sit down, see the table and get up; aim, stroke, paddle and balance; residents who play well or badly; money on the table; cheating and accusations; and every existing table in the city.

Main references: Red Dead Redemption poker and cheating, Red Dead Redemption 2 mini-games, GTA V darts, GTA IV pool and bowling, Tibshirani's study of dart error, and this project's own pool, table tennis and foosball code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- The start S is grounded and clear. The test table's place is clear paving at 5.207 m, and heights vary by 0.035 m across its corners.
- The wide camera is clear. With plain boxes standing in for the table and two seated people, the seated table view keeps the table centre and the other head in the frame. That head is near the top edge.
- E at the eastern Arts Quad table offers "Serve at table tennis" and starts the old drill. Both wide views of the table are clear.
- With that drill running, one update takes 47.2 ms, and the view draws 1,080 calls and 10.44 million triangles, on a Mac other than Ralph.

Checked in Node and in the code: the counts of tables, the error arithmetic, stakes and balances, and the named files, services and callers.

Corrected:
- Check 22 said no baseline exists. It now gives one, and says the view already passes the budget's triangle ceiling before this item adds anything.
- The table fixture levels its own floor, and keeps walkers 3 m away, because a passing resident took E with "Talk" at S.
- The second touch button uses the touch layout service. Temper and risk use the built personality service.

Still unconfirmed:
- Nothing in this spec is built. No footage was watched, so the feel values are chosen.
- The seated view was not judged with real seated people. In a lecture hall seat, other students' heads filled it.
- Whether residents can find routes to every indoor table, and the shell's own cost.
