The checker passed ("Spec ready: 6 milestones") at 9,990 words. `design\specs\moving-boxes-dollies-and-pallets.md` keeps all 25 checks, 6 milestones, edge cases and hooks. Everything was traced in code only. Proof paths are under `src/things/` unless shown.

**Serious**
- Boxes and carriers vanished on reload: `physics-and-ragdoll/thing.ts`
- Merged loads kept the old mass centre, and only cars have wheels: `physics-and-ragdoll/service.ts`
- The lift limit ignored the 5,900 g a new player already carries (checks 5 and 22): `inventory-and-ownership/`
- No feature can cap running, so the spec adds a `pace` request: `player-controller/requests.ts`
- The named `walk.bodyLab` scenes do not exist: `physics-and-ragdoll/lab.ts`
- Stores were double counted (135, not 261), and no campus warehouse exists: `design/wishlist/buildings-generic.json`, `public/assets/campus.json`
- Calendar move-in is 5-7 September, not 3-6: `events-calendar/signals.ts`
- One setup error stops every feature: `feature-modules/index.ts`

**Medium**
- Inventory bins, commits and stock timing: `inventory-and-ownership/graph.ts`
- Left click needs a `self` primary offer: `interaction-arbitration/index.ts`
- Walking already shoves loose bodies: `player-controller/moving.ts`
- The model loader has no KTX2: `asset-pipeline/index.ts`
- `upholstery` is a profile, not a kind: `damage-model/`
- Theft has no witness or gossip route: `perception/actions.ts`, `reputation-and-gossip/thing.ts`
- Wetness has no water depth, and rain needs an exposure reading: `surface-weather-layer/service.ts`, `environment-state/service.ts`
- The existing parcel-weighing action was missed: `src/city-square-rooms.ts`
- Placement records used the wrong format: `placement-data/index.ts`
- Checks 20, 21 and 23 now set the date with harness `when`: `capture-harness/`
- Nothing was reachable before milestone 6, so dock starter objects were added (spec's own milestones).

**Low**
- The dock platform is 1.171 m, not 1.20: `src/west-dock.ts`
- Check 9 now names the fourth layer, and 283 N is a tip-back force (recomputed).
- Sill masses, film mass, residence IDs, the `carton-medium` alias and the missing `Wheel` type were corrected or completed.

**NEEDS A RUNNING GAME**
- Dock ground heights and the slope where the cart is released (planned 5.1 percent)
- Whether a free cart carries a standing player
- Feel of rolling, sills and stairs with the new wheel step
- Frame and physics times on Ralph with 12 and 16 awake bodies, plus draws and texture memory
- Visible detail switches, and camera views at the dock and in the lab
- Whether a punch reaches a low box
