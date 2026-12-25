# Road passage checks on 25 December 2026

Run from source with Node 24. Give each capture an empty output directory outside source. The harness uses a loopback server with a kernel-assigned port, a new Chromium profile, seed 317 and 960 × 600 Toronto noon. The first argument to check.mjs is the output directory.

```sh
node tools/things/vehicle-enter-and-exit/audit.mjs ..
node tools/things/vehicle-enter-and-exit/check.mjs ../front
for mode in fleet rearTouch cost faults all binding-0 binding-2 binding-3
do
  node tools/things/vehicle-enter-and-exit/check.mjs "../$mode" "$mode"
done
```

The front run covers the original utility. Binding runs substitute another shell and its sockets on the same plaza host. They keep the host parking envelope, credentials and drivetrain. The audit compares every installed road definition, including its asset and fitting values, against the canonical body before grouping identical variants. The loaded release 3 has 12 road definitions, 9 other owner layouts, 53 presentation rows and 1,462 uninstalled rows. The ledger has 13,326 places, two per record and none in back. Of 6,663 records, 110 have no access alias. See the generated audit.json for each ID and the providers.json from fleet for a local provider census.

At the plaza the census found 151 occupied traffic units, 245 remote, 109 rack bikes, two cycle bays, four terminal units and two trains. The exchange and catering vehicles have their own controllers and no shared parking lease. The game keeps their existing actions. A panel or a catalogue entry alone supplies no access. No ambient cab was added. The test cabs have independent registered IDs with inferred fittings. The live adapter only accepts matching framework places and owner-supplied contacts.

The [side view](https://media1.tenor.com/m/TNApSzMhbaAAAAAC/grand-theft.gif) shows the entrant upright at frame 24, folded with one leg outside at 29 and inside at 32. I measured 100 ms per frame. Entry uses those 0.50 and 0.30 s intervals. The raised shells add 0.24 s per board before sitting. The hold threshold, rear seat, inferred sill, rail, leg and latch targets are design choices. The [original shells](https://github.com/Moulik-Budhiraja/waterloo-game/blob/main/tools/vehicles.py) remain intact.

The cost replay measures the split group in both views with the game camera and main material. It excludes the shadows and reflection camera and counts indexed triangles, calls and texture references beyond the existing sky. It checks 48 full-versus-fallback RGB pairs with the framework comparator. These are frozen render comparisons, not estimates of elapsed time. The simulation clock replaces performance.now. The faults run records a 15-frame baseline with ordinary crowd and traffic, while cost isolates the test volume. Whole-scene counts depend on the current stream and the number of bystanders. Do not subtract unlike populations to estimate cab cost.

Use Blender in background mode with tools/things/vehicle-enter-and-exit/fittings.py to regenerate the vertex-coloured bench, pull, rail and tread sets. They share a single local QA export. Replaying faults includes two hot restarts. Check the console assertion separately from the recorded seat, grant, receipt and rollback assertions.
