**`design/specs/exertion-feedback.md` is corrected. The checker passed: "Spec ready: 6 milestones".** It has 9,979 words and still has 24 checks. Everything was traced in code only. I edited no other file.

**Serious**
- The field plate ends 14 m north (`player-controller/qa.ts`), about 2.4 s of sprinting. Runs now use the bare field.
- In that test field, residents, sound, fights and `Recovery.effort` do not run (`src/main.ts`). The setup is now split into laboratory and live fields.
- `Chase.tick` gets a new `Walker` copy each frame (`src/main.ts`), so looking the player up there would fail. The camera now uses its own hook.
- `requires` was missing services, and a `setup` failure stops the game (`feature-modules/index.ts`).
- Alex runs at the fourth hit and falls at the fifth (`src/encounters.ts`), so 18 punches could not work.
- The mantle course climbs once, at 640 × 400 only (`movement-test-courses/sites.ts`).
- The purple hoodie needs a fitting rack (`src/eng-hoodie.ts`). The default is orange.

**Medium**
- The draft missed the existing Exhaustion episode at 90 effort (`src/recovery.ts`).
- There is no throwable apple. Throws are not rays through the crosshair (`physics-and-ragdoll/product.ts`).
- Throws also set `city.strike` (`src/connections.ts`), so the fight rule reads punches elsewhere.
- Hand contacts need a `sweep` and an angle within 3° (`character-animation/hands.ts`).
- There is no shared `reduced()` switch. `src/main.ts` calls `matchMedia` directly.
- A hand-picked clear sky is 19 °C (`src/weather.ts`). Wind chill depends on wind (`temperature-and-comfort/air.ts`).
- The lake is about 70 m across on the test line (`campus.json`), too short for 28 s straight.

**Low**
- The running view is 59°, not 55°, so pixel figures changed (`src/camera.ts`).
- Camera clearance is 0.165 m at the arm lengths that bob (`src/physics.ts`).
- The body uses two shader programs, not one (`night-light-rendering/material.ts`).
- One caption needs a second sound handle (`audio-system`).

**NEEDS A RUNNING GAME**
- Palm angle on the thighs, and any hand clipping.
- How the fold, damp cloth, shine and shade look.
- Whether camera bob and drift feel right, and near-plane clearance at real walls.
- How the breaths sound.
- All timings and memory. The limits are chosen, not measured.
- The Arts Quad fight: Alex's position, his hits on the player and his escape path.
- Clearance results at the 200 sampled places.
- Footage of a game character breathing hard (check 3).
