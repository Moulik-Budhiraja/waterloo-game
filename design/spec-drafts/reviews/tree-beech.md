`design\specs\tree-beech.md` is corrected. The checker passed ("Spec ready: 4 milestones") at 9,992 words. Everything was traced in code or computed in Node; no check was run in the game.

**Serious**
- Check 4 applied a 0.17 m wind limit to every tree. It is 0.336 m for row 1249 and 0.0415 m for row 3119 (`design/specs/tree-framework.md`).
- The Mohawk pose hid row 173 behind the player and another trunk. It has a new computed pose (`src/camera.ts`, `campus.json`).
- The BC7 fallback reused a decoder that reads only the library's ten-layer, mode 6 pack. The item now needs its own single-map decoder (`src/things/material-library/codec.ts`).
- The flight in check 14 would hang because the harness freezes `setTimeout`. The probe now restores the native timers (`src/aerial.ts`, `tools/world/findings/spec-tree-framework/baseline.mjs`).

**Medium**
- Row 1249's crown base is 3.301 m, not 2.585, because a kept height rescales it (`tree-framework.md`).
- At Park, the player's body hid the trunk and carving. The view is now turned, and the carving is about 10 pixels wide, not 17 (`src/camera.ts`).
- No material recipe or field supports leaf transmission, and a finish holds one roughness and tint. Both are now this item's own shader work (`src/things/material-library/index.ts`).
- The capture adapter runs before `tree-framework`, so it must store its settings until the trees bind (`src/things/capture-harness/thing.ts`).
- Bur size on 16 July is 0.4775, not 0.4719 (date arithmetic).

**Low**
- `hash` returns an integer, so the division is this item's step (`src/things/material-library/catalog.ts`).
- `src/main.ts` needs an import and a getter, not one line.
- The 338.5 pixels per metre figure belongs to a 56° test camera, not the player's view (`src/camera.ts`).
- Added: no burs before 4 June, and bleaching counts calendar days.

To stay under the limit I shortened some reference, summary and art text. No check, edge case, milestone or hook was removed.

**NEEDS A RUNNING GAME**
- Whether the new Park and Mohawk views are clear once full crowns are drawn, including leaves near the chase camera.
- Whether the weeping silhouette, sky gaps, bark, carvings and winter leaf colours look right.
- Whether reduced detail matches full detail, and whether the flight uses both L1 and L2.
- Frame time, draws, triangles, and texture and mesh memory. None has been measured.
- Whether 15 seconds is a suitable loading limit.
