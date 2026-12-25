I corrected `design\specs\liquor-beer-and-cannabis-stores.md` in place. The checker passes with 5 milestones, and the spec is 9,992 words. All 19 checks remain. Everything was traced in code; nothing was run or seen.

**Serious**
- Unbuilt services were described as usable. The spec now says what is built, and that a missing requirement or failed setup stops every feature and the map (`src/things/feature-modules/index.ts`).
- Milestone 1 contradicted itself about replacing Growers without the age rules. It now does, since nothing is sold there today (`src/service.ts`).
- Check 1's views missed the desk and cases (`src/camera.ts`); poses recomputed.
- Growers workers cannot walk or fetch (`src/crowd.ts`); Milestone 1 now delivers that.
- E offers "Talk" near workers; ID and orders now outrank it (`src/things/interaction-arbitration/live.ts`).
- Checkout depths, staff strips and cold-room and cooler doors were wrong (`design/specs/checkout-counters-and-tills.md`, plan arithmetic).

**Medium**
- Seconds in `when` are rejected; checks use the clock fixture (`src/things/capture-harness/browser.mjs`).
- Payments use a producer and serial; refunds and containers move together (`src/things/economy/thing.ts`).
- Damage has no speed or impulse limits, so this item applies its own (`src/things/damage-model/parts.ts`).
- The product wall would have covered the GROWERS sign (`src/shops-west.ts`).
- The beer wide camera stood inside the empties room (plan arithmetic).
- Checks lacked controls for rules, stock, drops and power; added `walk.regulated`.
- Check 6 needed ten people; now one reviewer, or listed cues.

**Low**
- Growers does get dining sound today (`src/sound.ts`).
- Saves use the feature ID (`src/things/feature-modules/storage.ts`).
- Removed a nonexistent register action (`src/service.ts`); corrected test names (`tests/`).
- Vape sight line is 3.49 m, not 3.59 (arithmetic).
- Performance limits are labelled chosen, not measured.

To stay under the limit I shortened wording elsewhere, including source notes and some edge cases.

**NEEDS A RUNNING GAME**
- Whether the G1, G2, G wide and third Growers views show what the checks require.
- Baseline frame time, draw calls and triangles, and whether the timer resolves 1.0 ms.
- Whether the 4 ms setup limit and 40 loose bottles are affordable.
- Whether reduced and full detail look identical, and labels stay steady.
- How ID, jar, roller and fetch timings feel, and whether E reliably beats Talk.
- Whether the five shop types are recognisable without lettering.
