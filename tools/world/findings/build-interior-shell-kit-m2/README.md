# Working door and lining fixture

Run the acceptance cases from the source root with an external output directory.

```sh
node tools/things/interior-shell-kit/check.mjs --case 4,5,6,7 --out ../bay
node --test --test-concurrency=1 src/things/interior-shell-kit/*.test.mjs
node tools/things/asset-pipeline/asset.mjs check interior-shell-kit/joinery --out ../stock-check
```

A single case number writes directly into the requested directory. The list shares a staged build and uses a fresh muted Chrome session per case. Cuts, joints, sockets, obstacles and damage points use bay-local millimetres. The scene and physics service use metres. The camera never supplies a hit.

## Reading the checks

The close, chase and context views all use the game's materials and illumination. The runner checks for blank images after decoding each PNG. The checks capture the mounted bay twice from the normal player camera and compare the PNGs byte for byte. In `measurements.json`, the keys under `hashes` are case and capture names prefixed by the run. They are SHA-256 hashes of the original lossless frames, before JPEG conversion for the board.

* Check 4 uses a 100 mm box at the 45° leaf centre. The measured stops were 32.759° and 31.970° for the large and compact leaves. The extra reverse hit in the compact frame opens the damaged skin. Compare frames 11 and 12 from the back for the restored 32° pose.
* Check 5 uses the two leaves' actual part transforms. Subtract 406.4 mm from bay X and add 34.925 mm to bay Z to read the joint and roller relative to the track. Frames 8 and 9 agree after reopening. Breaking the joint frees the 8.838 kg guide leaf, its pull and its roller. The pivot leaf stays in the frame.
* Check 6 records the ray and the remaining projected opening separately. The near and far holes survive a reload and an occupied repair attempt. Frames 7, 8 and 9 match. The repaired near cell survives leaving and returning in rain at 21:00 with no repeated release or sound. A fresh 13 DP hit then gives 74 CP again.
* Check 7 tests the two lath groups separately. The 19 entries in `boundary` give the prior dose, new dose and remaining CP. The pane, leaf and slab fixtures must take the first contact individually. The slab case rotates the whole fixture and casts downward.

## Plan owner

* Set an opening's `leaf` to `panelled` or `flush` on a large or compact frame. A fold opening supplies the pair. Omit the leaf on an ordinary opening for the earlier empty frame. Use `painted` to paint a solid leaf.
* Acquire the bill once. At registration return a handle with synchronous `replaceParts` and `release`. Each convex piece carries the stable group ID and its share of mass. The private fixture registers those pieces as one static compound anchored on its fixed slab in an isolated PhysicsService. It never steps the city's actors.
* Send `sampleDoor` accepted contact, resolved angle in degrees, velocity, receipt, cause, optional marker and occupied boxes. Read the resulting transforms and sockets before consuming foley. A refusal, miss or cancelled reach leaves the committed pose alone. Supply a separate receipt to latch at zero. The kit owns neither animation time nor playback.
* Use the first physical hit to request a condition update. Send the committed CP, local point, revision, receipt and cause to `applyPart`. Only the QA provider converts test doses. Send completed replacement with `repair`, 100 CP and the occupied volumes. The release callback supplies fitted pieces, sockets, anchor keys, mass and world transform. Cosmetic paper fibres carry zero additional mass.
* Store `read().changes` with the room and provide it as `changed` on reopening. It binds to the owner, source revision, stock and finish selection. Adoption does not generate impact, latch or loose-stock events. The live damage, structural propagation, debris, door handling and sound owners are separate work. No city placements change here.

## Evidence and limits

I checked the following on 20 December 2026.

* [Waterloo Strata finishes](https://stratawaterloo.ca/features-and-finish.php) specify solid interior doors and lever hardware. [Lower Doon, 30 September 2019, p. 68](https://www.kitchener.ca/media/5ssaszqu/dsd_plan_full_report_lower_doon_chl.pdf#page=68) records grained surrounds in Studios A and B and high baseboards in the old house. The rig's stock is lighter than the sheltered oak in the game. Combining these details is a demonstration choice.
* [NRC control wall, modified 9 November 2023](https://nrc.canada.ca/en/certifications-evaluations-standards/canadian-construction-materials-centre/ccmc-publications/document.html?id=13637-R&type=cert&wbdisable=false) gives 12.7 mm board on 38 × 89 mm framing at 406 mm centres. The fixture uses the spec's 406.4 mm pitch. [Preservation Brief 21](https://www.nps.gov/orgs/1739/upload/preservation-brief-21-flat-plaster.pdf#page=5) shows plaster separation. The five crack paths and exact cell perimeter are simulation rules.
* The [flush slab](https://www.homedepot.ca/product/1000174088) and [tracked bifold](https://www.homedepot.ca/product/masonite-30-inch-x-78-inch-primed-6-panel-hollow-core-textured-interior-bi-fold-closet-door/1000150274) are product references. Only the compact slab follows the listed 30 × 78 inch size. Rail layout, hollow-core cell pitch, hardware detail and demonstration frame dimensions are chosen.
* No approved reference bay was present. I used the pipeline's Cycles rig with the bench calibration, then inspected the fitted assembly in the running game. Only L0 is enabled. The time sample includes the scene and a one-pixel synchronous readback. It measures steady drawing, excluding fitting, replacing contacts and shader compilation. This is one bay on an M1 Air. City-wide and reduced-detail qualification belong to milestone 3.

## Performance sample

Use `--case 4 --paired` for the timing comparison. Each pair lists the baseline first and the visible bay second. The sequential sample compares the chase view before and after mounting. The interleaved sample retains the same resident bay and alternates whether it draws first or second in chase and context views. Both use five warmups and 20 measured draws per condition, in milliseconds. The earlier hardware sample predates the final metalwork and a lighting sync.

The final hinged bay costs nine colour draws and 12,152 triangles. The renderer counted an additional 18 calls and 24,304 triangles across passes, with the same texture count. The folding pair used 12,684 colour triangles and the plaster assembly used 24,920. Before the physics sync the two concurrent runs went from 96/107 to 101/107 ms and from 94/109 to 109/179 ms for chase median and 95th percentile. Interleaving still showed large spikes while hidden. These runs exceeded the later 2/4 ms allowance. After the physics update the sequential chase median and 95th percentile moved from 98/100 to 99/101 ms. The paired chase figures moved from 100/108 to 101/110 ms and the paired wide view moved from 194/224 to 201/229 ms. The latter exceeds both thresholds. Recheck on the target machine under controlled load before qualifying lower levels or multiple bays.
