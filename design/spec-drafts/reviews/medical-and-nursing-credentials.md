I checked the draft against the code and corrected it. The checker passes: "Spec ready: 6 milestones". It has 9,990 words, with all 25 checks kept. No check was run in the game.

File: `design\specs\medical-and-nursing-credentials.md`. Paths below are under `src\things\` unless they start with `src` or `public`.

**Serious**
- Schools cannot send messages, so notices use an inbox: `messaging-backend\topics.ts`.
- `quote`/`settle` rounds cash to five cents, so fees use `city.money.post`: `economy\prices.ts`.
- Each owner gets one calendar registration, and only `uw` returns terms: `game-clock\live.ts`.
- Interrupting shift or clinic skips breaks their callers, and participants see no skip reason: `game-clock\index.ts`, `src\repairs.ts`.
- A throw in `setup` stops every feature, and a refused save is never rewritten: `feature-modules\index.ts`, `storage.ts`.
- Witnessed acts need `required` points, and saved observations have no actor: `perception\senses.ts`, `accounts.ts`.
- Checks 12, 14, 16, 17, 20 and 25 could not be set up as written: `src\main.ts`, `capture-harness\thing.ts`.

**Medium**
- Fines use `city.money.issue`, and `statement` returns 100 rows at most: `economy\city.ts`, `ledger.ts`.
- `jobs()` has a courier branch, and `remote()` can refuse: `src\connections.ts`, `phone-network-and-numbers\live.ts`.
- Opening the map closes the phone before pausing: `src\main.ts`.
- Careers runs first in a clock phase, and the clock saves separately, so missed boundaries are replayed: `game-clock\index.ts`.
- No sleep action exists, so session skips use `waitUntil`: `game-clock\live.ts`.
- Spec gaps, not code errors: `check` covers an interval, `may` takes its facts from the caller, and the first registration payment has a set time.

**Low**
- Resident duty counts: `public\assets\population.json`.
- Residents have no birthday: `resident-model\index.ts`.
- The wage table has no physician codes: `tools\world\findings\spec-job-catalogue\regional.csv` (repo root).
- Window blur does not cancel a press: `ui-framework\thing.ts`.
- The test driver needs a getter: `src\main.ts`.
- The 2.0 ms limit is now labelled chosen and not timed.

**NEEDS A RUNNING GAME**
- Whether the test position works: `city.atTill()` is true and the wide camera has a clear view.
- Whether holding S there moves the player within 0.2 s.
- Whether the School page and question text fit the phone panel.
- Whether two harness runs give identical pixels.
- How long 10,000 `check` calls take on Ralph.
