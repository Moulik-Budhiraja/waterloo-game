The checker passed ("Spec ready: 4 milestones"). The draft is 8,691 words. I edited only `design\specs\pause-menu.md`, and nothing was run in the game.

Paths below are under `src\` unless shown otherwise.

**Serious**
- A setup error stops every feature, and an unbuilt `requires` entry stops startup. Added the requires list and a self-catching setup (`things/feature-modules/index.ts`).
- Check 4 could pass without testing anything: the clock was pinned and the loop frozen. Choosing 18:00 lands exactly there and holds (`things/game-clock/live.ts`, `main.ts`).
- The setup-fault check was impossible. It now uses stop and restart (`main.ts`).
- Fees and money owed are dollars, not cents (`city-state.ts`).
- Small-screen layout was wrong. Charts are now 184.4 px at 320×480 and 213.2 px at 480×320 (`main.css`, `conditions.css`, `things/subtitles-and-captions/menu.ts`).
- `threads()` cannot tell a lost phone from an empty list. Added an `available` hook (`things/messaging-backend/index.ts`).

**Medium**
- A held gamepad stick moves the player on resume, and the pad's Menu button skipped the shared Escape order (`design/specs/gamepad-controls.md`).
- Missing refusals added: bus duty, custody, cuffs, knocked down (`main.ts`, `things/player-activity-state/index.ts`).
- Blur now depends on this feature's own class, so a failed setup leaves the old map unblurred (`main.css`).
- The item must release its own map grant (`things/ui-framework/map.ts`).
- Some saves sit outside save-state, so the Save page cannot vouch for them (`neighbours.ts`, `pet-walk.ts`, `weather.ts`).
- Checks 7–11 and 15 now name real setups or the unbuilt items they need.

**Low**
- Message history uses the row's `thread`, not `peer` (`things/messaging-backend/index.ts`).
- Only eight reusable help and key messages exist, and none for kilograms (`things/localized-text-system/messages.ts`).
- Panel text contrast is 11.51:1, not 10.54:1 (recalculated).
- Four affected tools and several shared files were missing from the lists (`tools/things/`).

**NEEDS A RUNNING GAME**
- Whether the first Escape only releases a locked mouse
- Real strip, label and chart rectangles, including French and 200% text
- Whether `#source` fits without scrolling at 480×320
- Blur appearance, edge coverage and layer memory
- Rendering after a resize, hidden tab or lost graphics context while paused
- The cost of `capture()` and tab-switch times
- Whether the player's wallet appears in Belongings
- The car, cycle and bag setups in check 15
