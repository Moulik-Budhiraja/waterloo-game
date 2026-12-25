The checker passes on `design\specs\student-forum.md` ("Spec ready: 6 milestones"), at 9,993 words. All 20 checks remain, and nothing was run in the game.

**Serious** (paths under `src/`)
- Most of the 168 students are not loaded. The draft now uses a static roster and `loadIdentity` (`things/resident-model/thing.ts`).
- Visible witnesses are rarely students, so street accounts were added (`things/resident-model/sources.ts`).
- Night memories have no shared event ID, usually no place, and an elapsed-seconds `time`. Keys, time window, relay time and ignoring retellings are rewritten (`things/perception/accounts.ts`).
- Lost and found relied on colour, marks and owner position, which do not exist. Milestone 4 now adds them (`things/inventory-and-ownership/graph.ts`).
- A refused save stays in memory and could be written later, so posts now roll back. A bad save blocks posting (`things/save-state/store.ts`).
- Setup errors stop every feature, and update errors remove the forum (`things/feature-modules/index.ts`).

**Medium**
- Fixtures cannot backdate memories. Checks 12 and 15–17 were rebuilt with a forward-only clock (`things/resident-model/index.ts`).
- Relationship effects are `promise`, `withdraw`, `miss` and `warm` outcomes, with one warm gain per pair per day (`things/relationships/index.ts`).
- Notices last 4 seconds and hide behind open panels (`connections.ts`).
- Check 8 needed a save-failure helper and a send call, because `walk.go` closes panels (`main.ts`).
- Check 9 now gives exact calendar revisions (`things/events-calendar/catalogue.ts`).
- Optional features need a `requires` getter (`things/seasonal-phenology/thing.ts`).

**Low**
- Engineering 7 is now Pearl Sullivan Engineering Building (PSE). Check 6 expects 390 m south of East Campus 1 (`things/campus-building-registry/fixed.ts`, registry survey).
- The save estimate is now 167,760 bytes, with about 10% spare.
- The setup text now says that `Date.now` alone does not set the date.

**NEEDS A RUNNING GAME**
- Page, frame and fill times, and real save size.
- Text fit, French titles and wide-camera views at L, D and T.
- Whether the carrier reads 0 bars at T.
- Time and memory cost of loading readers for relays.
- Whether a witness's memory survives until morning under the 32-memory limit.
- The core-action recording, from opening the site to the first answer.
