# UW conventional fleet

Run from the source root with Node 24 and Blender 5.3.1. Generate the recipe inputs from the existing seat plan with `node tools/things/grt-bus-fleet/recipes.mjs`. For each model directory run the following, with OUT outside the source tree.

```sh
node tools/things/asset-pipeline/asset.mjs build grt-bus-fleet/lfs --out "$OUT/lfs-build" --publish
node tools/things/asset-pipeline/asset.mjs check grt-bus-fleet/lfs --out "$OUT/lfs-check"
node tools/things/asset-pipeline/asset.mjs review grt-bus-fleet/lfs --out "$OUT/lfs-review"
node --test tools/things/grt-bus-fleet/fleet.test.mjs
node tools/things/grt-bus-fleet/view.mjs "$OUT/fleet-replay"
```

Review requires an approved sedan reference. L1 and L2 are candidates only. The player uses L0. The Chromium replay builds the normal game, starts an ephemeral loopback server, runs the stand checks, then returns control to the timetable. Use `--ride-only` to skip substitutions. E advances through the hand action before checking the receipt. Passenger counts, an unowned pass and the transfer stage are synthetic.

## Measurements and choices

- [New Flyer XD40 rev. 05](https://www.newflyer.com/site-content/uploads/2021/07/Xcelsior-Clean-Diesel-Brochure.pdf) specifies the 12.24 m body, 12.50 m bumper length, 283.75 inch wheelbase and 356/254 mm step heights. We use 7.20725 m between axle centres. Tyre radius and transverse fitting are inferred. Axles are placed to clear the terminal doors.
- [Nova LFS diesel, March 2021](https://novabus.com/wp-content/uploads/2017/09/LFS_Diesel_brochure_march2021_EN.pdf), [hybrid](https://novabus.com/en/blog/bus/lfs_hev/) and [electric, November 2020](https://novabus.com/wp-content/uploads/2019/10/LFSe_brochure_nov2020_EN.pdf) inform envelope, power and wheelbase. The electric metric height of 3.30 m differs from 10 ft 8 in (3.2512 m). HEV wheelbase is inferred. Electric capacity uses the brochure ceiling. Hybrid buffer and mass by power type are design values.
- [GRT's 30 January 2024 announcement](https://www.grt.ca/alerts-and-detours/posts/grt-unveils-first-electric-bus/) identifies the Nova pilot and Northfield charging. [Kingsway Drive, 24 June 2019](https://commons.wikimedia.org/wiki/File:Ion_Bus_on_302.jpg) shows 21759, its white display, blue crown and upright rack. The model uses simpler lamp clusters, roof contours and original lettering. [Orion depot photos](https://showbus.com/galcanada/grt2.htm) support the historical body style. Its dimensions and 30 inch entrance allocation are inferred.
- Terminal seats, approaches and door centres are game geometry. The shell floor is 97 mm higher than the legacy cabin. The measured service headsign comes from the Region's [bus feed](https://webapps.regionofwaterloo.ca/api/grt-routes/api/staticfeeds/1). The available 25,232-trip archive also has a 36-character maximum but lacks trip 4235941. The UW run uses the December fixture. Fleet digits and assignments are illustrative.
- The carrier uses existing terminal identities. The live terminal retains its boarding policy, physics grid, linked seat actions, fare resolver, passenger set and pullout. The framework road definition validator accepts only four reproduced road assets. The carrier layout and driver reservation therefore use the framework's route adapter. Its liquid meter names the mL unit petrol even for the diesel store. The vehicle audio owner synthesizes its own harmonics from the drive sample.

## Powered access

Run `node --test tools/things/grt-bus-fleet/*.test.mjs` and `node tools/things/grt-bus-fleet/view.mjs "$OUT/access" --access` from the source root. The replay uses the standard build. It starts with checks 3 and 4, then checks live passenger movement, refusal, fare and departure. Allow 1.5 simulation seconds after a boarding grant for the leaf and suspension drives. Ordinary approach from the side of the open Route 13 entrance exposes the ramp signal. Stand clear until the sweep finishes. The exercise retains its own O and R bindings.

[GRT accessibility](https://www.grt.ca/rider-information/accessibility-on-buses-and-trains/) documents all-weather ramps slightly under 30 inches, 272 kg maximum and a stabilizer belt beside the flip seats. The modeled 750 mm clear width, 1.22 m blade, motion times, 1:6 limit and the synthetic 118 mm curb are design inputs. The front step follows XD40 catalogue heights, inferred for other variants. The UW replay uses the existing duty chair and boarding path adapted to the two pad centres. Its 100 mm test cube is an immovable collision fixture. The observer at the original pinned position is outside fixture physics and hidden only for the detail camera. The normal chase and wide views keep that observer.

The doors mesh contains nine independently moving regions, including two banks and belts. Keep blade vertices apart from door jambs when changing the recipe. The decoded triangle test checks the partition for all eight variants.

## Passenger equipment

Run `node tools/things/grt-bus-fleet/view.mjs "$OUT/cabin" --cabin` with an absolute output directory outside the source tree. Use `--button` for just the walk to a pole and E press. The replay uses ephemeral ports and muted Chromium. The older spec replay assumes instantaneous doors and payment. This replay allows the suspension and leaves to settle and advances simulation time through contact.

The [GRT riding guide](https://www.grt.ca/rider-information/how-to-ride/riding-the-bus/) distinguishes the yellow request cord and red stop button from the green-authorized exit strip or two-second sensor. The horizontal yellow request strip is a design addition. The sensor allocation, hand timings, equipment locations and 1.526 m reader height above datum are inferred. Stop 2531 is from the archived December 17 call sequence. The short UW pullout does not constitute arrival there.

The network adapter accepts passenger operations, exposes occupancy and publishes per-coach requestStop, assistance, announcement (announce), contact and served events. Assign a replacement next stop on the same run to retain the request. Report actual arrival before opening. A separate cabin fixture stages a passenger, an intervening barrier and release authority. It shares the coach's real leaf drives, controls, panel and event logic. Its rider pose illustrates support, without simulating a walk to each hand target. The real passenger uses the interaction resolver. Fare contact checks the animated fingertip on the reader and lets the existing commuter decide pass ownership and record the transfer.

## Front rack

Run the standard replay with an absolute output directory outside the checkout.

```sh
blender -b -t 4 -P tools/things/grt-bus-fleet/rack.py -- "$PWD/public/assets/things/grt-bus-fleet/rack.glb"
node --test tools/things/grt-bus-fleet/rack.test.mjs
node tools/things/grt-bus-fleet/view.mjs "$OUT/rack" --rack --cabin --access
node tools/things/grt-bus-fleet/view.mjs "$OUT/hand" --rack-input
```

[GRT carry-on rules](https://www.grt.ca/rider-information/how-to-ride/what-can-i-bring/) and [Bike Waterloo Region](https://bikewr.com/bus-n-bike/) checked 25 December 2026 support two positions, space-dependent cabin fallback and the marked ION restriction. Dimensions, fit envelope, stroke durations and test loads are design choices. The independent accessory uses local +Z forward, –X curb. Its four Blender parts share geometries across slots. Keep the original bumper mounting stubs. The asset loader suppresses fixed rails on the legacy body.

Use bindBikeHand for a dismounted bicycle under the player's control. read returns the held bicycle or undefined. clear checks the return space and actor. transfer updates the owner's independent body and permission on commit. A controller may differ from the owner. The local QA bikeHand fixture substitutes this owner for the E replay. The live rental is powered. Leave it with its owner on unmarked buses. For a crew or resident use operateRack, then read rack and occupancy. The isolated apron uses synthetic grants, a stationary rider proxy and a one-metre motion sample. Hold, slot and damage state are local to the current coach binding.
