The checker passed on `design\specs\kitchenware-and-pantry.md`: 6 milestones, 9,987 words. All 22 acceptance checks remain. Everything was traced in code only; the game was not run.

Paths are under `src/things/` unless shown.

**Serious**
- New recipes must be in the catalogue before saved food loads, or one saved pack rejects all saved food (`food-and-drink-items/state.ts`, `journal.ts`).
- `journal.ts` refuses eating from a held dish, and served food would leave a 0 g shell that Inventory rejects.
- Serving and breaking span two providers, so each now has two commits with recovery records (`journal.ts`).
- Raw rice allows only `cook`, not `portion`; check 5 rewritten (`journal.ts`).
- Fixed cups block the test counter; stage, label camera and groups redone (`src/west-grebel-lobby.ts`).
- Dishes cannot be thrown yet, so the stage sends `impact` (`physics-and-ragdoll/throws.ts`).
- One setup failure stops every feature; optional requirements removed (`feature-modules/index.ts`).

**Medium**
- Features register by folder (`tools/things/feature-modules/catalog.mjs`).
- Impact events carry no floor; it comes from `src/sound.ts`.
- Only `Grips.hit` sends `dropped` and `settled` (`held-props-and-grips/index.ts`).
- The new `handle` grip needs three files changed (`profiles.ts`, `families.ts`, `flight.ts`).
- Detail distances recomputed for the 56 degree lens (`src/camera.ts`).
- Text rows are static (`localized-text-system/messages.ts`).
- FoodItems already has `plate`, `bowl` and `pint` (`food-and-drink-items/catalogue.ts`).
- Only 10 households load live, so checks 15 to 18 pass population rows.
- Cooking-style and food-restriction facts do not exist yet.

**Low**
- Cutlery width and depth were swapped (`design/specs/container-contents.md`).
- Food materials belong to FoodItems (`food-and-drink-items/model.ts`).
- The Renison `vessel` is an Inventory unit (`inventory-and-ownership/providers.ts`).
- Test time passes through `walk.city.elapse` (`game-clock/live.ts`).

A script reproduced the population figures.

**NEEDS A RUNNING GAME**
- Whether settings, tall packs and both counter zones are clear in views T, W and L.
- The `handle` pose and finger contact.
- "Serve" reach and priority beside the coffee counter.
- Whether the plate's drop point is clear floor.
- Frame time, draw calls and `BatchedMesh` support.
- Whether reduced and far shapes pass the pixel check.
- Label readability and script shaping.
- How often dishes should break.
