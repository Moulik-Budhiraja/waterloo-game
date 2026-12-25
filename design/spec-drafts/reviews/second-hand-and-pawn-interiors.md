The checker passed ("Spec ready: 5 milestones") at 9,999 words. All 18 checks and 5 milestones remain. I only read code and changed only the spec.

**Serious, corrected**
- Goods near the player were registered in Inventory, which saves every registration forever. They now register only when taken, moved, damaged or sold (`inventory-and-ownership/index.ts`).
- Any belonging could be sold. Some providers would break later city saves or bring the object back. Sales now go through a new `registerSource` hook (`providers.ts`, `city.ts`, `live.ts`).
- A $50 private laptop resold for $148. It now brings $14 (`src/device-market.ts`).
- Store credit was paid into clearing, which Economy refuses. It now uses escrow (`economy/thing.ts`).
- Lab shops could not open. They now use real rooms (`src/interiors.ts`).
- Setup and input timing did not match the harness (`capture-harness/schema.mjs`).
- One failed `setup` stops every feature (`feature-modules/index.ts`).

**Medium, corrected**
- The spec now separates built services from missing ones, using the wishlist and `src/things`.
- The phone triangle total was 3,928,811 and is now 4,145,131, over the 4,000,000 limit. The spec leaves 634,837 for goods and displays (`performance-budget.md`).
- Tags cannot be read from the follow camera, so prompts show prices (`src/camera.ts`).
- Belongings have no damage part, and unknown profiles become masonry (`damage-model/parts.ts`).
- Prices live only in memory, so they reload each time (`economy/prices.ts`).
- Purchase records now save from milestone 3.
- Nobody can carry the 20,001 g test object (`graph.ts`).

**Low, corrected**
- The clerk cannot talk (`crowd.selected`).
- The theft policy may not read `view().stolen`.
- None of the 36 shops is inside the playable circle (`src/geo.ts`).

I trimmed repeated examples and arithmetic to fit.

**Open risk:** if an Inventory save fails after a sale, a later private phone purchase may be rejected on reload. Check 15 now covers this.

**NEEDS A RUNNING GAME**
- Lab rooms open, stay open and light correctly, and every pose is clear.
- Cash, credit slip and objects can be aimed at separately, about 27 pixels apart.
- Tap and hold feel right, and the 60-sleeve timing holds.
- Tag figures measure 8.5 pixels in the close view.
- Draw calls, passes, memory, frame times and the real scene total inside a shop.
- Detail changes are invisible at the chosen distances.
- Save size and commit time after many sales.
- Reload recovery between payment and transfer, including the open risk above.

The spec is `design/specs/second-hand-and-pawn-interiors.md`.

---
Added by the worker, from the first (drafting) subagent's reply: the web search budget was used up, so these values were chosen, not sourced: a local pawn or used game shop interior; pawn buying rates; local hold periods and police reporting rules; the Pawnbrokers Act repeal date; whether most used clothing and media shops buy from the public (assumed); gameplay timings (no footage was timed). Stock's checkout needs a way to resell stolen goods without passing title; the spec gives a fallback.
