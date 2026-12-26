Checker passed: `Spec ready: 5 milestones`. Word count: 9,989. I edited only `design/specs/gaze-and-attention.md`. All findings come from reading code or running scripts. I ran none of the game checks.

**Serious**
- A `setup` error or unknown `requires` ID stops the whole game, so the draft's fallback was false (`src/things/feature-modules/index.ts`).
- Silent targets beyond 0.96 rad of the head are never seen, which broke check 3 (`perception/senses.ts`).
- Danger notices carry no position or source (`perception/index.ts`).
- Perception's test walls never reach the live service (`perception/thing.ts`).
- `Grips.begin` needs an inventory unit and residents own no phones. The refuge phone is now a display prop (`held-props-and-grips/index.ts`).
- The old look stopped in milestone 1 with no replacement until milestone 3. It now stays until then.
- Check 15's start point was blocked, so it moved to a clear line (collision script).
- Check 11 stepped back to 0.92 m from Kiran, still too close.
- Replacing `Date.now` alone is wrong; checks now use the harness `when` and `seed` (`capture-harness/browser.mjs`).

**Medium**
- Lester Street neighbours are not crowd residents, but take crowd places and turn their whole body (`src/neighbours.ts`, `src/crowd.ts`).
- `home-life.ts` is a residence kitchen, not Lester. Station staff were missing (`response-view.ts`).
- The player's car makes no engine sound (`src/sound.ts`).
- Lester cars travel at 6.90–8.75 m/s, not a fixed 8.4 (`src/traffic.ts`).
- The nearest road is 145 m from the Arts Quad, so the loud-car scene moved to Lester Street.
- A point inside a car is hidden by its panels (`perception/cabins.ts`).
- The voice service already exists. Resident pairs had no turn rule.
- Checks 8, 9 and 16 lacked workable setups and controls.
- The cost limits were never measured and are now labelled chosen. Cost must run outside the harness.
- `offer` and `request` now reject unknown kinds and ranks.

**Low**
- The hook draws one frame late (`src/main.ts`).
- Idle sway broke check 1's tolerance (`character-animation/base.ts`).
- `property-access` should be `property-access-and-keys`.
- Extra district bodies appear only in two 76 m circles (`level-of-detail/area.ts`).
- No shots or explosions exist.

Population, style and exhaust counts were confirmed by script.

**NEEDS A RUNNING GAME**
- All 21 checks. Only 7 and 12, and parts of 3, 8 and 13, need no live game.
- Actual probe and frame cost with 48 participants.
- Neck, collar, hat and hair clipping at the limits.
- Phone fit in the hand.
- How often a loud car passes.
- Whether downtown Kitchener loads.
- Feel of the chosen values.

Separately, Red Dead Redemption 2 and Grand Theft Auto V footage still needs frame counts.
