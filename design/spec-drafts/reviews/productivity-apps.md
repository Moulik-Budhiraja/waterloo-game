The checker passed ("Spec ready: 4 milestones") and `design/specs/productivity-apps.md` is 9,996 words. Everything below was traced in code only; no check was run in the game.

**Serious**
- Laptop theft, recovery and replacement cannot happen in play today, so checks use QA commands (`src/device-market.ts`, inventory code).
- One failing `setup` stops every feature and the map, so the "this item alone fails" fallback is gone (`feature-modules`).
- The UI framework stops typed keys before an app sees them. The spec now adds a `key` hook (`ui-framework/index.ts`).
- `present` refuses to open over the phone panel, so the opening order changed (`ui-framework`, `src/connections.ts`).
- The file store clashed with `laptop-desktop-shell.md`. The spec now uses its limits and hook names, and moves files once.
- Course portal, work kit, live screens and shell have no code. Those checks now use fixtures or a test double.

**Medium**
- `checkpoint()` returns nothing, so `Saved` now depends on the save status (`save-state`).
- Deadlines read `clock.current()`, because `now()` ignores a pinned time (`game-clock/live.ts`).
- A pinned clock does not advance, so check 13 unpins it (`game-clock/live.ts`).
- Public sessions are only the `terminal` flag, which ends on leaving the seat (`src/device-services.ts`).
- Custody sends no laptop event, so the app polls for it.
- Hand-ins are final, so checks 2, 8 and 11 now start new attempts.
- Check 19 has the same screens in both recordings.

**Low**
- The sky value is `'Clear'`, not `'clear'` (`src/weather.ts`).
- Corrected file, test and hook names, and who owns public sign-in (`laptop-desktop-shell.md`).
- Added the existing course feature the draft missed (`src/learning.ts`).
- Labelled unmeasured limits as chosen.

**NEEDS A RUNNING GAME**
- Checkpoint time at 491,520 bytes (chosen limit 8 ms).
- Handler, interpreter and frame times on Ralph.
- Whether typing, Play and Fast speeds feel right.
- Window fit and readability at Pose D, on wide screens and on touch, including the on-screen keyboard.
- Whether text, caret and focus survive a resize and text composition.
- Whether the 512 × 288 and 1,024 × 576 screens look the same.
