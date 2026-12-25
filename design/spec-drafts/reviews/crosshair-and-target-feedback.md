The checker passed: "Spec ready: 4 milestones". The spec is 9,900 words. Everything was traced in code only; nothing was run or seen.

**Serious**
- Setup failure stops every feature and the game, so setup must now catch its own errors (`feature-modules/index.ts`, `main.ts`).
- Dog hits removed: neither punches nor throws report one through `Connections.hit` (`connections.ts`).
- Resolver cancels by itself without telling the binding; added a callback (`interaction-arbitration/index.ts`).
- A second settings section throws today, and the page is reached by map, CC, Crosshair (`map-settings.ts`, `subtitles-and-captions/menu.ts`).
- Resident placement and `walk.crosshairQA` do not exist; their milestones now deliver them (`main.ts`).
- Check 18 would always measure 0 under the harness (`capture-harness/browser.mjs`).

**Medium**
- Marks now use real time, because duty runs the game up to five times faster (`main.ts`).
- Kinds table: added `lock` and station kinds; shared words are matched by key prefix (`live.ts`, `repairs.ts`).
- Seated people are identified by `action`, not `seat` alone (`crowd.ts`).
- Check 4: Alex's talk offer already wins at rank 2; turn direction corrected.
- Check 5 uses a synthetic body behind the EIT door.
- Check 9 throws on one key press (`connections.ts`); check 10 reuses the lab's pane case (`throws.mjs`).
- The bench fixture sets noon and must be awaited (`interaction-arbitration/qa.ts`).
- Choices made after a bad saved record last only for the session (`feature-modules/storage.ts`).
- Duty needs a separate page load; stop and restart affect every feature (`main.ts`).

**Low**
- Broken `src/world.ts` link replaced.
- Visibility must read both `display` and `visibility` (`main.css`).
- `data-input` is only planned (`gamepad-controls.md`).
- The binding is reached through `ctx.controls.arbitration` (`interaction-arbitration/thing.ts`).
- Storage key, door pose level and camera distance added; coverage list completed.

**NEEDS A RUNNING GAME**
- Whether the marks are legible and look right over real scenes.
- Default-dot pixel match in page screenshots.
- Wall and parked-car punch poses; the builder must find and record them.
- Whether T is clear of residents at the chosen seed, and F and M have clear views of Alex.
- Whether a coffee thrown from 3 m strikes Alex or passes over.
- Whether opening the EIT door clears the sight line to the body.
- Whether every coverage place loads, including the EIT doors.
- Arts Quad crowd at 12:20.
- Real cost per evaluation against the chosen 0.10 ms limit.
