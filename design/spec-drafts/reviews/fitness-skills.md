The checker passed with 5 milestones and 9,416 words, and all 22 acceptance checks are kept. I ran nothing in the game. I edited only `design/specs/fitness-skills.md`.

**Serious**
- Time away: the clock resumes from its saved position, so the danger is the later jump to Live (`game-clock/live.ts`).
- Midnight checks could not pass, because the harness pins the clock (`game-clock/live.ts`).
- Sneaking at 100% was inaudible to standing people. Its range is now 1.6 m (`perception/senses.ts`).
- The 30 kg box would be refused, because worn items count towards the limit (`inventory-and-ownership/graph.ts`).
- Start-up receipts could be refused by the lift limit (`inventory-and-ownership/city.ts`, `index.ts`).
- Kitchener and all ten listed gyms are outside the playable map (`src/geo.ts`).
- The ledge course needs its own date and seed (`movement-test-courses/sites.ts`).
- The mantle change missed the body pose and a second starting point (`src/life.ts:559`, `player-controller/step.ts:99`).
- Rows shown while the HUD is suppressed are lost (`hud-core-readouts/index.ts`).
- A setup error stops the whole game (`feature-modules/index.ts`).

**Medium**
- Repeated surface dives already beat running, at about 6.8 m/s calculated (`src/physics.ts:583`).
- Nothing uses the push value yet (`src/encounters.ts`).
- Narrow rows replace the skill name with "›" (`hud-core-readouts/strip.ts`).
- Heavy boxes have no model or lift control (`held-props-and-grips`).
- A 20,001 g test was missed, and the claimed test exception does not exist (`tools/things/inventory-and-ownership/cases.mjs:34`).
- No sleep or prison time skip exists (callers of `waitUntil` and `elapse`).

**Low**
- WMRC has an activity court, not exercise machines (`src/city-wmrc-gym.ts`).
- The ledge gain is about 36 points, because the grab happens in mid-jump (`jump-and-landing/flight.ts`).
- The bar fraction now matches the text (`hud-core-readouts/strip.ts`).
- Message IDs and their file are now named (`localized-text-system/messages.ts`).
- Purchases are refused while over the limit (`inventory-and-ownership/graph.ts`).
- A crash can lose under 1% of each skill, not of one (`feature-modules/index.ts`).

**NEEDS A RUNNING GAME**
- Which names fit in the row, in both languages and layouts.
- Whether anyone stands near P and E.
- Whether arms, splash and hands stay joined at the faster swim and mantle.
- Whether Alex stays in reach for four jabs.
- The starting carried weight, 900 g by the code.
- The 0.02 ms and 1 ms performance limits.

The French text still needs a French speaker, and the GTA V footage counts are still missing.
