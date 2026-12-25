> Worker note: a first trace run was cancelled by a server restart after it had edited the spec, and it left no report. This report is from a second, fresh trace that started from those partial edits, so it may not list the first run's corrections. Compare `rental-market-and-leases.draft.md` with `rental-market-and-leases.md` for every change.

The checker passed ("Spec ready: 6 milestones") at 9,986 words. All 20 checks, 6 milestones, edge cases and hooks remain in `design\specs\rental-market-and-leases.md`. Everything below was traced in code or data; nothing was run in the game.

**Serious**
- Live resident, relationship, phone and messaging services would refuse the test fixture's dates. `reset` now builds isolated ones (`src/things/messaging-backend/messaging.test.mjs`).
- The live clock stops in harness takes, at a player-fixed time, on bus duty and under `?qa`. Edge cases and check 20 now handle this (`src/things/game-clock/live.ts`).
- Failed saves are not retried, and another tab can cause a `conflict`. Both now have rules (`src/things/save-state/store.ts`).
- Check 19 could not work as written, because the page draws no frames by itself. Its script now advances and times them (`tools/things/performance-budget/session.mjs`).
- Harness case fields and wait names were wrong (`tools/things/capture-harness/schema.mjs`).

**Medium**
- `encounters.unavailable` belongs to damage-model, so a separate exclusion set replaces it (`src/things/damage-model/population.ts`, `src/crowd.ts`).
- The crowd does not separate this item's bodies, so they now keep 0.8 m apart (`src/crowd.ts`).
- Messaging's channel kind, topic fields, wording and quiet hours were wrong. Check 15 now expects the message by 07:01 (`src/things/messaging-backend/index.ts`, `topics.ts`, `channels.ts`, `voice.ts`).
- Loan repayment and default used the wrong identifiers, so check 16 was rewritten (`src/things/relationships/index.ts`).
- An open menu must be dismissed before the next one opens (`src/things/ui-framework/thing.ts`).

**Low**
- Account statements return at most 100 receipts a call, so the income calculation now pages back (`src/things/economy/thing.ts`).
- Check 2 needed its own texture count, because harness traces omit it (`tools/things/capture-harness`).
- The 10,000-row list total is now labelled estimated, and the save cap is labelled unmeasured.

**NEEDS A RUNNING GAME**
- Whether views H and HW and the meeting point are clear of the 6.7 m tree and yard props.
- Ground height and standing room at the meeting point and check 8's two points.
- Whether the wall blocks the E press in check 8.
- The cost of one `Person` body, the size of a saved row, and every check 19 time.
- Whether the phone is drawn in the player's hand in HW.
