The belongings-screen draft is corrected in place, and the checker passes ("Spec ready: 4 milestones"). It is 8,723 words. I traced code and probed the inventory source in Node; no acceptance check was run.

Edited file: `design\specs\belongings-screen.md`. Proof paths below are under `src`.

**Serious**
- A stolen or borrowed item put in a trunk vanished from the list and could not be taken out (`things\inventory-and-ownership\index.ts`, Node probe).
- Campus, fleet, kitchen and similar items snap back when stored anywhere but the backpack (`providers.ts`, same folder).
- Storing the current food order would block the only food slot (`city.ts`, same folder).
- The test inventory starts empty and is never saved, so the fixture and reload checks could not pass (`thing.ts`, same folder).
- A setup error stops every feature, and undeclared "optional" services throw (`things\feature-modules\index.ts`).
- Previews inside an inventory notice return `busy` (inventory `index.ts`).

**Medium**
- An ordinary sale does clear the theft mark (`rights.ts`, inventory folder).
- Lock versions are not exposed; only `access()` shows a changed lock (inventory `index.ts`).
- ION pass, login, library book and cab key labels were wrong (`providers.ts`, `city.ts`).
- Food Use now goes through `equip()`, and refusals use the 4 s `notify()` (`connections.ts`).
- The coffee check now uses a purchase that reaches the backpack (`city-state.ts`).
- The `large` fixture overfilled the 60-item dresser named in the draft.
- Unbuilt dependencies, including `pause-menu`, are now labelled.

**Low**
- Damaged saves are kept and not overwritten (`things\save-state\store.ts`).
- The player has no wallet (`things\resident-model\index.ts`).
- Features register automatically (`..\tools\things\feature-modules\catalog.mjs`).
- `crafting-system` was missing from the provider list.
- The `belongingsQA` getter in `main.ts` was missing from the shared-code table.
- Cost limits are marked as chosen, not timed.

**NEEDS A RUNNING GAME**
- Layout, text fit, contrast and the greyscale mark at all sizes and in both languages.
- Focus, touch and scroll behaviour in the real tab.
- `begin` arriving on the first live update after resuming.
- The satchel landing exactly where T puts it.
- The real phone staying in the backpack after a reload.
- Timing of the page, `preview`, `commit` and `history` on Ralph.
