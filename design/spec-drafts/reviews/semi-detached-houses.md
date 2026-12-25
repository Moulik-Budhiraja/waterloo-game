The spec checker passed ("Spec ready: 3 milestones") and the word count is 9,987. Nothing was run in the game; every correction was traced in code or data. All 13 checks, the edge cases and the hooks remain. Some corrections came from an earlier partial pass and are included below.

Spec: `design\specs\semi-detached-houses.md`

**Serious** (paths below are under `src`)
- Old walls were hidden with `breached`, which the damage model resets. They now use an `adopted` flag (`things\damage-model\world.ts`).
- Several systems would still have seen the hidden walls:
  - resident sight (`things\perception\scene.ts`)
  - lamps (`things\night-light-rendering\field.ts`, `occlusion.ts`)
  - audio (`things\audio-system\geometry.ts`)
  - breakable parts (`things\damage-model\catalogue.ts`)
  - cached physics shapes (`things\physics-and-ragdoll\world.ts`)
- Publish and rollback must force the building update themselves (`buildings.ts`).
- Check 9 made `setup` fail and expected the map to survive. A failed `setup` stops everything, so the check now fails this item's data file.
- Garage doors at main-floor level leave 0.4274 m overhead, and the door code throws below 0.45. Garage floors are now 0.15 m above grade (`things\exterior-door-family\fit.ts`).

**Medium**
- Check 5: a wide camera shows a rollback one tick late (`things\capture-harness\browser.mjs`).
- Check 8: the fixture disappears on reload, so it is staged again first.
- Check 11 missed 22 type corrections. The total is now 40, and the classification service cannot import them yet.
- Link gaps: movement uses a 0.30 radius, not 0.29, and today's wall radius would close the 0.63 gap (`physics.ts`).
- A refused save row could reject the whole record, so rows are now refused singly.

**Low**
- Completed the lists of source files, tools and tests.
- Check 7 now stages IDs whose results show the rule.
- Trimmed wording to fit the limit.

**NEEDS A RUNNING GAME**
- Baseline frame time and added cost in check 13, including real shadow cost.
- Trees and parked cars in the Central, Menno and Karen Walk views.
- Whether the player settles at the listed poses without being moved.
- Whether reduced detail matches full detail within 2 of 255.
- How the roof split and party-line joints look.
