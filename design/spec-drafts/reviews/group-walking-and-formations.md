The checker passes ("Spec ready: 8 milestones") at 9,997 words. All 25 acceptance checks and 8 milestones remain. Only `design\specs\group-walking-and-formations.md` was edited. Everything was traced in code; nothing was run.

**Serious**
- Groups could wait forever at signals: forecasts cover only the 10 s WALK entry window (`junction-control-and-signal-timing/plan.ts`).
- A standing group never releases its crossing gate, and gates and forecasts are private. Added `poll` and `permission` (`navigation/index.ts`).
- Check 13's gate, `cross:1356`, is already registered, so a duplicate throws. It now uses a test gate.
- Deleting guidance sends people back to their own stroll, up to 200 m away. Rewrote leaving and encounters (`crowd.ts`).
- `separateContacts` pushes the player off nearby group members (`crowd.ts`).
- Two residents' hands rarely confirm contact, because their clocks differ (`character-animation/hands.ts`, `crowd.ts`).
- Stroll walkers have no family, partner or staff links (`resident-model/sources.ts`).

**Medium**
- Distant residents draw only within 76 m of two places (`level-of-detail/area.ts`).
- `Stroll.group` is unnecessary; replaced with a crowd hook (`crowd.ts`, `perception/population.ts`).
- Calling `revise` would override later saved times (`world-streaming/local.ts`).
- Ambient pace ignored each stroll's own speed (`paths.ts`).
- One setup error stops every feature and the map (`feature-modules/index.ts`).
- Test setup now uses capture harness fields (`capture-harness/browser.mjs`).
- Decks of about 300 are now dealt across areas from a build-time catalogue (`world-streaming/local.ts`).
- The backwards gait is unbuilt, so check 19 is marked blocked (`locomotion-gaits.md`).

**Low**
- Backwards walk phase counts upward (`character-animation/feet.ts`).
- `crowd.greeting` is a single slot for greeting the player (`crowd.ts`).
- Two standing talkers block the Path test line (`crowd.ts`).
- Corrected the changed-file and test lists (`main.ts`, `damage-model/population.ts`, `messaging-backend/travel.ts`).

**NEEDS A RUNNING GAME**
- Cost of about 44,000 `clear` calls per second for 24 pairs, plus baseline and added frame time.
- Eligible stroll count, catalogue size, dealing time and whether 58.6 ± 4 points is reachable. This copy lacks `three` and the streamed area files.
- Whether hand contact, lifting and shoulder contact reach without clipping.
- Whether the chosen timings, spacing and glances look natural.
- Whether the camera views are unobstructed.
- Whether cars wait at the real `cross:1356` until the last member clears.
- Whether groups visibly appear or vanish outside the two distant-resident areas.
