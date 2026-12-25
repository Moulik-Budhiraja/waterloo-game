I've corrected the spec in place. The checker passes ("Spec ready: 6 milestones") at 9,988 words, with all 20 checks and 6 milestones kept. Everything was traced in code; nothing was run in the game.

Spec: `design\specs\entries-halls-and-laundry.md`. Proof files are under `src\` unless noted.

**Serious**
- Unbuilt features were treated as live services, and one setup failure stops every feature: `things/feature-modules/index.ts`.
- The test bay has no player collision, and the player stands 0.200 m under its floor: `things/interior-shell-kit/qa.ts`, `physical.ts`.
- Timed E presses can't work on a frozen page, so checks 4, 11 and 12 are now harness cases: `main.ts`, `things/capture-harness/browser.mjs`.
- The shell kit can't supply closet doors: `things/interior-shell-kit/plan.ts`.
- The player stood inside the washer door's sweep: `things/player-controller/cast.ts`.
- Taking a fallback item recorded no theft; it is now `issue`, then `take`: `things/inventory-and-ownership/index.ts`, `rights.ts`.
- The reload check lost its fixture: `things/save-state/service.ts`.
- Check 2 broke the draft's own 60-second out-of-view rule: the draft itself.

**Medium**
- Residents have no tidiness, shoes-off or wheelchair field: `things/resident-model/index.ts`.
- `accepts` judges the whole save, and `checkpoint` does nothing during setup: `things/feature-modules/index.ts`.
- There is no weather history: `things/environment-state/index.ts`.
- Nothing live calls detail `select` with the main camera: `things/level-of-detail/index.ts`.
- Unknown damage profiles silently become masonry: `things/damage-model/parts.ts`.
- Check 10 used a control from a later milestone: the draft itself.
- Basket, machine-width, coat-height, pile and triangle numbers were recomputed: the draft's own arithmetic.

**Low**
- The random-draw call form was wrong: `geo.ts`.
- The provider name `laundry` is already taken: `things/inventory-and-ownership/providers.ts`.
- Hand release is contact + 0.26 s: `design/specs/reach-and-press.md` (under `source`).
- Prompts belong in `things/localized-text-system/messages.ts`.

**NEEDS A RUNNING GAME**
- Whether pieces, standing points and cameras C, W and E are unobstructed.
- Whether the E prompt wins at the key and washer positions.
- Whether held coats, keys and baskets fit the hand.
- Whether the five-pair shoe pile fits and looks natural.
- Whether machine sound carries properly through a wall.
- Frame time, draw call and memory baselines; the current limits are chosen, not measured.
- Whether reduced detail matches full detail pixel for pixel.
