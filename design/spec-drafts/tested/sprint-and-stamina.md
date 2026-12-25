Five milestones: sprint spends a reserve, empties to a jog and refills; the winded player breathes hard; swimming, fighting, climbing and carrying share the reserve; training raises it and is saved; and a full Ring Road lap with a campus-length sprint.

Main references: Epic's player movement and island settings pages, Fortnite 20.10 patch notes, tactical sprint guides, GTA V's stamina skill, and this project's own movement, readout and save code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- The road start R, the lake start L and the Student Life Centre patio start S are clear, and so are the wide cameras.
- Today's run passes 3.5 m/s at 0.18 s and 5.8 m/s at 0.30 s, covers 29.09 m in 5.18 s and 68.7 m in 12 s, and stops in 0.2 s.
- All 17 clicks of check 11, 0.5 s apart, start a punch.
- Today's swim averages 4.64 m/s with Shift and 2.75 m/s without it, and 60 s of slow swimming stays in open water.

Checked in Node and in the code: the 2,642.1 m Ring Road loop with nothing fixed and no water on it, the reserve and training arithmetic, and the named files, controls and callers.

Corrected:
- The wide camera at the Arts Quad moved to a clear side.
- Touch players also have a run button from the touch layout service.
- A scripted run that steps faster than real time stops on open road until the next region has loaded. The long-run checks now say to run in real time or wait for loading.

Still unconfirmed:
- Nothing in this spec is built, so the bar, the breathing and the jog have not been seen or heard.
- No whole lap of Ring Road was run in the game. Traffic and people on it were not included.
- The update cost is a chosen limit, not a measurement. Feel values were not timed from footage.
