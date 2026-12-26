The checker passed ("Spec ready: 4 milestones") at 9,965 words (`wc -w`). All 18 checks and 4 milestones remain. I edited only `design/specs/damage-feedback-overlays.md` and ran no acceptance check.

**Serious**
- One failed feature start stops every feature, so "works without audio" was impossible (`src/things/feature-modules/index.ts`).
- A refused settings record can never be saved again. Bad values are now repaired (`feature-modules/storage.ts`).
- Travel draws without feature updates, so the flight would have stayed grey (`src/main.ts`).
- A broken effect shader would have broken the fallback picture too. Effects now use separate shader versions (`src/lens.ts`, `exposure-and-tonemapping/gpu.ts`).
- Checks 5 and 14 would have knocked the player out. A new hit sequence ends at 15 HP (`damage-model/model.ts`, `body.ts`).
- Rooms keep outdoor air temperature, so the wet tint never cleared indoors (`environment-state/service.ts`).

**Medium**
- Marker angles used the wrong camera direction in fights and lagged one frame (`src/camera.ts`, `src/main.ts`).
- Captions come only from audio cues (`subtitles-and-captions/session.ts`).
- Settings changes show only after the map closes (`src/main.ts`).
- Health has no setter, and waking follows the physical fall (`damage-model/model.ts`).
- The game date needs more than `Date.now` (`tools/things/damage-model/check.mjs`).
- Kitchener is outside the playable map (`src/geo.ts`). Check 15 now gives coordinates or named set-ups.
- Check 17 needed device scale 2 to reach the pixel limit (`src/main.ts`).

**Low**
- Zero-length hit direction was unhandled (`damage-model/body.ts`).
- 320 × 480 button positions were outdated (`touch-hud-layout/layout.ts`).
- The story's recovery order was wrong (`src/recovery.ts`, `body.ts`).
- Check 12 measured colours in the dark; it now uses noon.
- The cost entry is registered by the module (`performance-budget`).

**NEEDS A RUNNING GAME**
- Update and GPU time, and whether Ralph's browser has the GPU timer.
- Whether umbrella, brick and grass are visible at Q, and whether corners have enough edges for check 10.
- Whether anything on the HUD sits within 127 px of the centre at Q.
- A clear 35 m run on the sports field, and the Sit prompt at the bench.
- The steps, lake, moving car and Student Life Centre door set-ups.
- Heartbeat loudness, tint and blur appearance, and snow visibility.
- Comparison with the Fortnite and GTA V footage.
