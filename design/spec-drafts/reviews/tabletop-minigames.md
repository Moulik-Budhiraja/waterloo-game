**Checker:** passed. **Words:** 9,973. Nothing was run in the game. All 22 checks and 6 milestones remain. For length I shortened prose and removed two reference links nothing relied on (Gamepressure, GTABase).

File: `design\specs\tabletop-minigames.md`

**Serious**
- Residents could not be seated or stay seated. Milestone 3 now adds the shared `crowd.guests` hook (`src/crowd.ts`).
- Escrow recovery cannot run in setup, and one failed feature stops all (`src/things/feature-modules/index.ts`).
- One escrow account per match would grow the save forever. There is now one, opened first (`src/things/economy/ledger.ts`).
- Payment retries treated durability values as statuses (`src/things/economy/ledger.ts`).
- After reload the player is not beside the table, and fast travel is refused mid-session (`src/main.ts`).
- The glass check could not pass, because live glass is opaque (`src/things/perception/thing.ts`).
- The table tennis partner never misses, so a miss rule was added (`src/rally.ts`).

**Medium**
- Priority 160 does not guarantee beating a chair (`src/things/interaction-arbitration`).
- Lobby and match tokens cannot overlap, and a plain hit does not end one (`src/things/player-activity-state/index.ts`).
- `Controls.capture` already exists; the hook is now `takePointer` (`src/input.ts`).
- The 16-angle standing search is new, not existing (`src/life.ts`).
- The HUD takes message references (`src/things/hud-core-readouts/index.ts`).
- Commit fields corrected (`src/things/resident-model/index.ts`).
- Relationships ignores table results (`src/things/relationships/outcomes.ts`).
- Harness clock, pause and stop/restart steps corrected (`tools/things/capture-harness`, `src/main.ts`).

**Low**
- Check 18 names the eastern Arts Quad table (`src/eng-ping.ts`).
- Two test files were missing (`tests/west-village.test.mjs`, `tests/engineering.test.mjs`).
- Diagonal dart error corrected to 7.5 mm steadied and 204 mm worst; check 6 is split into two runs (arithmetic).
- Pool speed is fixed and pots count the white ball (`src/west-pool.ts`).

**NEEDS A RUNNING GAME**
- Whether the test table ground at (57.8, 58.1) is flat and clear.
- Whether the wide camera, check 19 camera and Arts Quad table ends are unobstructed.
- Whether the four camera views frame the table, hands and faces.
- Whether residents can find routes to indoor tables.
- Baseline draw calls and triangles at check 18's view, and the shell's step time.
- Feel values against footage: timings, drift, stroke and balance.
