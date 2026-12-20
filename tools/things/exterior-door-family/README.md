# Residential exterior doors

Use Node 24 and Blender 5.3.1 from the game root. Choose a fresh, absolute evidence directory outside the source tree. For a script change, run the recipe generator before publishing. The input hash includes the common Blender source.

```sh
node tools/things/exterior-door-family/recipes.mjs
for model in entry storm french patio lights trim meeting bay diamond rectangle screen
do
  node tools/things/asset-pipeline/asset.mjs build exterior-door-family/"$model" --publish --out "$DIR/build-$model" || exit 1
  node tools/things/asset-pipeline/asset.mjs check exterior-door-family/"$model" --out "$DIR/check-$model" || exit 1
done
node --test --test-concurrency=1 src/things/exterior-door-family/home.test.mjs
node tools/things/exterior-door-family/check.mjs 1 "$DIR/play"
```

The shared parts have one metric recipe per kit. The stock audit composes the validated exports twice, using three distinct panel reliefs with two material finishes and five paints. It checks the two faces of each declared box at 1 mm offsets and checks transformed socket frames. The glass and trim retain their own IDs. Only L0 is eligible. The pipeline's approved comparison needs the missing `bay` reference.

The browser runner uses one muted Chrome session and ordinary E events or pointer events on the touch context button. `HOME_DOOR_SMOKE=1` suppresses pictures, the full stock audit and the paired cost run. Use `HOME_DOOR_CASES=tap,hold,touch,locked,focus,partition` or `HOME_DOOR_CASES=storm,occupied,patio,french` to split checks for memory pressure. Use `host` for continuous game frames and walking against closed and open leaves, `routes` for the existing lobby, shop and telescoping doors, `controls` for direct lock, pull, slide and push contacts, and `extras` for the timber screen and the two inserts. `HOME_DOOR_IMAGES=tap-contact,tap-zero` limits evidence to named samples. The optional cost pass alternates twenty pairs after five warmups. The control preserves the fixture shell and disables just the assembly batches. All render times include synchronous readback.

## Host contract

A host supplies a permanent building and unit at a real opening, floor, route, grade, sweep clearance and trim. Use `ExteriorDoors.bind(owner, revision, cuts)` and await the returned lease's `ready` before retiring an old shell. Release the lease on unload. The structural host must supply both sides of the opening. Do not hand over an uncut fixed facade or a classification point. A residential bolt defaults to locked. The optional authorization callback validates the actor on the exterior. Exit from inside remains mechanical.

The DoorHandling provider owns the command channel. Its legacy index cannot offer an external record directly, so the family registers one spatial adapter only while bound. It uses the existing arm, hand contact and stance solvers. The exterior assembly owns the only joint target and emits movement, latch and seating events. Repeated commands, attempted entry behind a storm, a retained French meeting edge and physical blockage are separate outcomes.

The QA stock bay temporarily suppresses the Shakespeare model and its fixed controls. It releases all fixtures on reset and never contributes to the saved residential state. No current generic house exposes a through cut and connected interior at these coordinates. This fixture is separate from permanent placement.

## Reference and limits

* The [Waterloo spring 2026 image, layer 44](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?layers=show:44&bbox=536398,4812370,536458,4812430&bboxSR=26917&imageSR=26917&size=600,600&format=jpg&f=image) covers 60 m at 0.10 m per pixel. At 264 Shakespeare the front walk joins the driveway beside a projecting wing. It establishes the approach only. The test substitutes a level rectangular brick room for the actual building. It cannot establish the door material, handing or measured opening from the overhead photo.
* [Kohltech, patio information sheet, page 2](https://www.kohltech.com/wp-content/uploads/2019/07/Patio-Door-Information-Sheet.pdf#page=2) gives the XO and OX frame at 71.25 × 79.5 inches. The stock frame uses 1.80975 × 2.0193 m. The manufacturer's revision date is unverified. The housing mix, leaf clearances, running aperture, travel and timing are authored values from the spec.
* The physical owner accepts stock reservations only, with floor, route and inside returns provided by the host. The fixtures use their own temporary identity. A through cut is mandatory before any supplied residential owner can retire its shell. No permanent coverage is asserted by these checks.
* For exact event-time tests, the capture clock splits at the requested times and re-registers the solved shapes at each observation. The separate host check runs ordinary game frames, including the 120 Hz solver. The procedural effects are original. Inspect both cue events and audio registrations when replaying muted.

