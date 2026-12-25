The checker passed ("Spec ready: 5 milestones"). `design\specs\winter-trees.md` is now 9,471 words. All corrections were traced in code and map data; no check was run.

**Serious**
- A missing required feature stops the whole map, so the fallback table and checks 3 and 17 were wrong. `src/things/feature-modules/index.ts`
- Dry wind never reaches 5 m/s, so trees do not clear on dry windy days. `src/things/weather-system/climate.ts`
- The harness always sets a manual sky; `history` now overrides it, and check 9 clears it first. `src/things/capture-harness/browser.mjs`
- Check 10's boughs were above the player's head, so it now uses a 6 m spruce. `tree-framework.md`, `src/physics.ts`
- Check 14's walk passed through two houses. `public/assets/campus.json`
- No roof-height query exists; milestone 4 adds one. `src/things/environment-state/geometry.ts`
- Check 12 needs gusts, which pinned wind removes. `src/things/wind-field/field.ts`
- Check 13's tree could not overhang the roof; it has a new tree and position. `campus.json`

**Medium**
- The staged grids did not fit, so they moved to Playing Field 7. `campus.json`
- Punches must return an effect through the strike token. `src/connections.ts`
- Lamp posts share the trees' collision ID form, so impacts must match centre and radius. `src/physics.ts`
- Collision circles are wider than stems. `src/canopy.ts`
- Damaged saves are kept, not overwritten. `src/things/save-state/store.ts`
- Check 6 needed zero season offsets. `src/things/seasonal-phenology/calendar.ts`
- The harness has no reduced-motion field. `tools/things/capture-harness/schema.mjs`
- Snow must follow the camera opening through crowns. `src/trees.ts`
- No code provides bullets, and thrown objects need a path sweep. `src/things/physics-and-ragdoll`
- Also added, as design fixes: leap winters (5,856 hours), staged trees reapplied after reload, errors for unknown causes, baseline measurement first, and what works after each milestone.

**Low**
- Walking speed is 1.93 m/s. `src/physics.ts`
- `winterTreesQA` needs a getter. `src/main.ts`
- Coverage counting method and Chamaecyparis. `groups.ndjson`
- Only `ice-storm-glaze` lists this item as a dependency (wishlist).

**NEEDS A RUNNING GAME**
- Whether Playing Field 7, the check 14 route and the check 13 tree position are really clear.
- Field ground height, which sets the Field Wide camera height.
- An enterable building with a usable window for check 13.
- Baseline frame time, draws and triangles, then whether the chosen limits hold.
- The look and feel of falls, sag, spring-back, powder, colours and sound.
- Whether crowns match photos of local trees.
