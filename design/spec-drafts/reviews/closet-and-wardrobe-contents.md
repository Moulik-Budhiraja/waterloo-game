The checker passed ("Spec ready: 4 milestones") at 9,977 words. Nothing was run in the game.

**Correction:** I misdescribed the cuts. "Neighbours' heads" was never in the draft. The lines were "Neither body moves for a hanging garment" and, for unplaced pieces, "never… given to someone else". Both are back. A comparison with the first draft showed I had shortened other rules too, including missing art, cancel, fire and glass. I restored those and trimmed background prose instead. All 20 checks, 4 milestones and the hooks remain.

**Serious**
- Indoor light reads 0 without a light map, so check 15 could not pass; rewritten (`perception/scene.ts`, `senses.ts`).
- Built personality traits were missed; their styles conflict with the drawn ones (`personality-traits/index.ts`).
- `register` cannot move parked garments (`inventory-and-ownership/graph.ts`).
- Some swaps and lifts had no authorised command (`inventory-and-ownership/index.ts`).
- Returned garments kept their theft mark (`inventory-and-ownership/rights.ts`).
- Inventory IDs are refused in memory `objects` (`resident-model/index.ts`).
- The stage re-registered loaded households (`resident-model/live.ts`).

**Medium**
- November cases need −05:00; reloads abort takes (`capture-harness/browser.mjs`).
- The lab closes without `visit`, `holdInside` and a non-entrance level (`interiors.ts`).
- No garment has a grip profile (`held-props-and-grips/families.ts`).
- Nothing turns heads (`character-animation/layers.ts`).
- Unlisted IDs throw (`feature-modules/index.ts`).
- The 16 ms limit is now labelled chosen (`container-contents.md`).

**Low**
- An existing coat rail was missed (`west-office-lobby.ts`).
- Loose poses were saved twice (`inventory-and-ownership/graph.ts`).
- The seed function was misnamed (`resident-model/index.ts`).
- New totals with traits: 904 tidy, 687 ordinary, 902 untidy; 26,816 hung, 26,380 folded.

**Needs a design decision:** should Wardrobe use drawn or trait styles? Checks currently force drawn styles.

**NEEDS A RUNNING GAME**
- Pictures, pixel positions and aim at A–G and the wide views.
- Whether the lab opens and stays open, and its light at the parka.
- Clear view, one-second timing and the head turn in check 15.
- Take, swing and stow timing, and the first garment grip.
- Issue, resident-commit, draw, memory and frame costs.
- Lazeez comparison, detail-level changes, and whether people can tell styles apart.

Only `design/specs/closet-and-wardrobe-contents.md` was edited; nothing was committed.
