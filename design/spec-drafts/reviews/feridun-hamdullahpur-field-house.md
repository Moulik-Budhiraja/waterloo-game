The spec checker passed ("Spec ready: 5 milestones"). The spec is now 8,753 words. All 17 checks and five milestones remain. Corrections come from reading code and calculation; no check was run.

**Serious**
- **Clock:** the harness pins it, so checks waiting for a time could never pass. They now unpin it (`capture-harness/browser.mjs`, `game-clock/live.ts`).
- **Startup errors:** one failed or missing required feature stops the game. The dependency table now separates existing features from unbuilt ones (`feature-modules/index.ts`).
- **People:** full, talkable bodies are capped at 43 on desktop and 26 on phones, and activity players need a new hook (`crowd.ts`).
- **Far view:** the hall is not drawn from the far pose today (`interiors.ts`).
- **Windows:** inside and outside openings differ by about 2 m, and none is a real opening (`field-house.ts`).
- **Unbuilt systems:** sports rules, sports equipment and the corridor kit have specs only (`src/things`).
- **Closing time:** no trespass owner was found, and the citywide door rule has one slot with no caller (`door-handling/district.ts`).

**Medium**
- **Card tap:** one already exists at PAC, with contact at 0.35 s. The draft missed it (`door-handling/admission.ts`).
- **Lamps:** they now use real lux readings (`night-light-rendering/photometry.ts`).
- **Saves:** unreadable records are kept untouched, and that feature stops saving for the session (`save-state/store.ts`).
- **Collision and route:** trusses have no collision, and a moved goal blocks the old route (`field-house.ts`, `tests/playing.test.mjs`).
- **Service calls:** unknown kinds are now refused with a warning.
- **Milestones:** nets, staff, saving and locks now arrive in a usable order.

**Low**
- The desk pose was wrong, and harness cameras are 56 degrees, not 55 or 65 (`field-house.ts`, `capture-harness`).
- Counts are now 45 upper panels and 82 dark bays (`field-house.ts`).
- Damage profile names are corrected (`damage-model`).
- The feature catalogue needs no manual entry (`tools/things/feature-modules/catalog.mjs`).

**NEEDS A RUNNING GAME**
- Present draw calls, triangles, texture memory and frame time at poses A and E, plus the cost of 72 lamps.
- Whether the lamps look right with truss shadows and a new baked image.
- Whether players and turf can really be seen through the glass from D and E.
- Whether the hand-calculated route around the moved goal is walkable.
- Which door leaves load at each entrance, and whether they lock.
- How net cloth, ball rebound and the push on people look and feel.
- Whether 38 players plus desk staff animate and move smoothly, especially on a phone.
