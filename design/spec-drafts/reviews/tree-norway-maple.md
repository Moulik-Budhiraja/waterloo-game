The checker passed ("Spec ready: 4 milestones") at 9,634 words. I corrected only `design/specs/tree-norway-maple.md`, from code and data; nothing was run in the game.

**Serious**
- Tree-framework, city-tree-inventory and fall-colour were treated as built. None has a folder in `src/things/`. The draft now says what works today and what must come first.
- The fallbacks assumed this item could fail or restart alone. A setup error stops every feature (`feature-modules/index.ts`, `src/main.ts`), so failures are now caught inside setup, and check 9 restarts the whole host.
- The size-rule adapter could not work, because the inventory calls `stageTree` itself (its spec). It is now a framework hook in milestone 1.
- Checks 4, 7 and 9 used trees hidden behind row 207, and two trees sit behind the camera (`campus.json`, `src/camera.ts`). I swapped trees and added a Graft view.
- Check 11 drew no flight with reduced motion on (`src/main.ts`).

**Medium**
- With the year hashed last, 98.9% of 20,000 test IDs kept their tar-spot class the next year. I reordered the hash and recomputed check 8.
- Waterloo's columnar habit resolves to the plain green key (`seasonal-phenology/identify.ts`).
- `seeds` is a list, and the state is `expanding`, not `opening` (`seasonal-phenology/index.ts`).
- The host has no event bus, so readiness is now a promise plus a capture adapter (`feature-modules/index.ts`, `capture-harness/thing.ts`).
- The `src/main.ts` getter for `walk.norwayQA` was missing.
- `byMunicipalId` is offline only (inventory spec).
- Each capture case holds one date (`capture-harness/schema.mjs`).
- Check 6 expected a test override to survive a reload.
- Check 12 had no way to unregister the species, so I added `enable`.
- Globe limbs started below the graft.

**Low**
- Three table roundings were wrong.
- Triangle counts and buffer size are now labelled as design figures or estimates.

**Not rechecked**
- The 403 and 447 map matches, diameter quantiles and neighbourhood counts. Totals by name match `groups.ndjson`, and the city service confirmed the seven test trees.

**NEEDS A RUNNING GAME**
- Whether Street, Street Wide, Trunk, Under and Graft are clear of cars, props and other crowns.
- Whether the forms read as different outlines, and purple crowns read well at 21:30.
- Whether stopping during startup and then restarting recovers cleanly.
- Real frame times, draw counts and buffer size.
- Whether reduced levels match full detail, and which levels the flight uses.
