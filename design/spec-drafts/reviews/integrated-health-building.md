The checker passes ("Spec ready: 7 milestones") and the spec is 9,460 words. All 24 checks and 7 milestones remain. Everything was traced in code or calculated; nothing was run in the game.

**Serious**
- The site's opening week limits every service, so the gallery's 7:30 opening and the 22:00 card entry could never work. The draft now uses a 6:00–23:00 site week with separate hours for six services (`landmark-register/operations.ts`).
- Card entry set up as a `route` would ignore credentials and admit anyone. It now has its own zone (`operations.ts`).
- The importer cannot write the planned record, and putting level −1 in `levels` would be rejected (`city.mjs`, `landmark-register/index.ts`).
- `Interiors.load` cannot be delayed, cancelled or failed, so check 14 needs a new loading step (`src/interiors.ts`).
- The ramp touched the wall and had no landing at the door. It is now 25.44 m long at 5.87 percent (city outline).

**Medium**
- The 74 m interior reach applies only to listed buildings, and is 60 m on a phone (`src/interiors.ts`).
- Limestone breaks at 400 points, not an unnamed limit (`damage-model/parts.ts`).
- Guests with IDs of 200,000 or more get indoor light even outside (`src/crowd.ts`).
- The closing-time receptionist, fire alarm and power-loss events had no owner. No installed feature I found reports the last two.
- The reload check assumed three visitors in the lobby. It now picks a minute from the day's schedule.
- The stair had no room for its upper landing (outline arithmetic).
- `approaches` cannot mark step-free doors (`operations.ts`).

**Low**
- The walks are now 116.7 m by the ramp and 139.2 m by the steps (OpenStreetMap data).
- The city outline comes from a 2008 site plan, so it is not newer (its city record).
- The north wall jog and some facade materials were corrected (outline, photographs).
- Exterior drawing limits are now labelled as chosen (`landmark-interior-standard.md`).

**NEEDS A RUNNING GAME**
- Whether the inspection page can reuse `src/main.ts`, and whether walking and driving work there.
- Ground heights, especially at the northeast steps. Six steps reach the floor only if the pavement there is 0.30 m higher.
- Whether the camera poses are clear, and whether the views match the photographs.
- Real triangle, draw, memory and frame costs, and the 4 ms preparation limit.
- Whether detail changes stay within 1 of 255.
- Whether people appear or disappear in view.

Two points need evidence rather than the game: the step counts, partly hidden by snow in the 2026 photograph, and the 33.3 m of the ramp walk that OpenStreetMap does not show.
