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
