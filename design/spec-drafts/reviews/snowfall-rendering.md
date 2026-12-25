I corrected the snowfall spec in place, and `spec.mjs` passes: 4 milestones, 9,566 words, all 16 checks kept. Everything was traced in code only; no game was run.

**Serious**
- Pinned wind removes shelter, channels and gusts, so checks 5–7 now use the wind fixture (`wind-field/field.ts`).
- One-second easing meant checks 1 and 2 could never reach their values; `force` is now immediate (draft arithmetic).
- Mixed precipitation runs the rain branch, not snow (`environment-state/index.ts`, `atmosphere.ts`).
- Drawing fewer flakes would also have thinned rain on the shared mesh (`atmosphere.ts`).
- Feature updates don't run under `windQA.stepTo` (`main.ts`, `wind-field/thing.ts`).
- An uncaught setup error stops every feature and the map (`feature-modules/index.ts`).
- Shader link failures are only logged, and `compileAsync` stalls under the harness (`exposure-and-tonemapping/gpu.ts`, `sign-face-generator/index.ts`).
- Check 6 couldn't tell swirl from flutter (`atmosphere.ts`).
- Check 8 ran a file with no command line (`wind-field/coverage.mjs`).
- Check 14 put the player at 13 tile centres inside buildings (`campus.json`).

**Medium**
- Test setup now uses `when`, `seed`, fixtures, gate order and normal motion (`capture-harness/browser.mjs`).
- Gust reads zero indoors through `sample` (`wind-field/index.ts`).
- The fall clock must follow the replaced time uniform (`wind-field/transport.ts`).
- Check 9's flake was hidden at ground level; it now uses a light probe (`night-light-rendering/fixture.ts`).
- Check 12 had no location; it now has Engineering 7 points (`eng-plan.ts`, `approach.test.mjs`).
- Check 11's grey card doesn't exist, so milestone 3 now delivers it.
- Perception doesn't read weather visibility (`perception/senses.ts`).
- The old-snow cost was never measured; it must be recorded first.

**Low**
- Fallback night factor is 0.38, not 0.86 (`atmosphere.ts`).
- Roof cover is 34.5 m, not 35 (`shelter.ts`).
- October and May snow also sits at the −1 °C cap (`weather-system/climate.ts`).
- Added a missing caller, `weather-system/integration.mjs`.
- Most consumer items are now labelled as wishlist entries only.

**NEEDS A RUNNING GAME**
- Whether the Engineering 7 glass is clear from inside, and the check 12 views are unblocked.
- Whether the three kinds of snow are recognisable, and swirl, curtain edges and squalls look right.
- Old-snow cost, and whether the chosen 1.0 and 2.0 ms limits hold.
- Extra haze from the particles, and actual daylight flake colour against the sky.
- Fixed-camera terrain loading at all 142 places, and a clean arrival after fast travel.
- Shader linking with night lights, and recovery after losing the graphics context.

The spec is `design\specs\snowfall-rendering.md`.
