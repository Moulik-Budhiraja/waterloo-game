The spec checker passes ("Spec ready: 5 milestones") at 9,990 words. All 16 acceptance checks are still there. I traced everything in code and ran nothing in the game.

Corrected file: `design\specs\bubble-tea-and-dessert-interiors.md`

**Serious**
- Old machines can't be removed singly, and two features masking one room would conflict. Added a shared mask helper (`src/things/food-and-drink-items/batch.ts`).
- Staff can't move or act today. Added a `poses` map (`src/crowd.ts`).
- Listing an unbuilt service in `requires` stops the game. Added adapters with stand-ins (`src/things/feature-modules/index.ts`).
- Sales are instant, with no order progress to follow (`src/life.ts`, `src/connections.ts`).
- D Spot's pans are closed boxes, so they need masking (`src/sweets.ts`).
- Test setup now uses the harness's `when`, `seed` and camera fields (`src/things/capture-harness/browser.mjs`).

**Medium**
- `teaMachines` has 13 calls, two of them not tea shops (`src/city-counter.ts`, `src/city-university-food.ts`, `src/city-wmrc-hall.ts`).
- No code holds shop hours, so they only set crowd levels.
- Capacity ignored occupied chairs. D Spot is now 27, Now Tea 25 and Gong Cha 27. Crowd limits are 43 on desktop and 26 on phone (`src/crowd.ts`).
- Check 5 assumed two cookers, but F packs one. The fixture now adds the second.
- Check 15's straight-down pitch must stay within π/2 (`tools/things/capture-harness/schema.mjs`).
- Check 16 misread render counts, which join shadow and colour passes (`src/main.ts`, `src/lens.ts`).

**Low**
- Camera arm is 4.85 m outdoors and 3.35 m indoors (`src/camera.ts`).
- Fixed wrong test, import and caller names. Budgets are labelled chosen and unmeasured.

**NEEDS A RUNNING GAME**
- What each view shows, especially D Spot's guests through the glass from X.
- Frame time, draw and memory baselines on Ralph.
- Whether hidden old boxes make the camera or sight feel wrong.
- Whether workers' hands reach the machines.
- Whether reduced detail matches full detail.

**Not traced, though code could settle it:** clear counter space for the added pieces at Foodie Fruitie, Sweet Dreams, The Alley, Souper and Bingsu. The spec leaves a piece out and reports it if nothing fits.

I also left four helper scripts, `bubble-*.mjs`, in `queue\runs`.
