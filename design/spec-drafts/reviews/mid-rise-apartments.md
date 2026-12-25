The checker passes ("Spec ready: 3 milestones") at 9,715 words. I edited only `design\specs\mid-rise-apartments.md`; all 13 checks and 3 milestones remain. Everything was traced in code and map data; nothing was run in the game.

**Serious**
- **Balcony doors:** 80 bound doors would break the draw budget and 18 s load limit. They are now static, with at most 6 nearby doors bound (`exterior-door-family/index.ts`, `graphics.ts`).
- **Balcony floors:** physics cannot support them today, so Milestone 1 adds this (`src/physics.ts`).
- **Broken panes:** the damage model already saves them and stores no mass (`damage-model/world.ts`, `model.ts`).
- **Wall masks:** `replaceWorld` throws for a second holder (`physics-and-ragdoll/service.ts`).
- **Old colliders:** 308 Lester's portal colliders have no owner, and reloads recreate barriers (`physics.ts`, `world-streaming/local.ts`).
- **Startup:** a setup error stops the map, and `accepts` was missing (`feature-modules/index.ts`).
- **Test probe:** it must load in `prepare` and publish synchronously (`capture-harness/browser.mjs`).
- **Door revisions:** they must start at 1 (`exterior-door-family/index.ts`).

**Medium**
- Detail levels use pixels and `proof`, not metres (`level-of-detail/index.ts`).
- The map must keep adopted outlines (`hud.ts`). Flight view is a separate scene, and these 50 use no random draws there (`aerial.ts`).
- Existing balconies and fronts were understated (`city-facades.ts`).
- Check 13 now compares whole-frame totals (`main.ts`).
- Checks 7, 8 and 12 now set the clock properly (`browser.mjs`).
- Check 1 no longer expects six storeys from PA (camera calculation).
- Check 11's data extracts are not in the repo; Milestone 3 now delivers them.
- Check 12 now has a clear destination (map data).
- The lowest shop grade is 10.87 (terrain data).

**Low**
- Added check 3's camera position, the exact patio door size and the tree at SA (map data, `fit.ts`).
- Noted that 1,334 metre-storeys is an upper bound, and corrected the skyline range (`city-skyline.ts`).
- Added the `planShell` name clash (`interior-shell-kit`), regression tests and the balcony-life `register` hook (its spec).

**NEEDS A RUNNING GAME**
- What every camera actually shows, including PA's top edge and tree hiding.
- Draws and load time per bound door, and whether 6 doors at 12 m is right.
- The cost of registering several hundred panes per building.
- Detail distances that meet the 2/255 limit.
- Frame time, shadow cost and streaming hitches.
- Balcony contact and ball rest once the floor provider exists.
- Night window appearance.
