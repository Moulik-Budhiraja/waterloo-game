# Ledge replay

From source with Node 24, run `node tools/things/ledge-grab-and-mantle/check.mjs 1 /absolute/output` with an output directory outside source. Uses the standard isolated view build and Playwright Chromium. Add `--metrics` to omit JPEGs. The named JSON files contain sampled controls, responses and skinned gaps. The final held W + Space run uses the ordinary activity loop on the same plate.

In a local QA session after settling at F, call `await walk.mantleTest.reset({H:1.6,g:.4})`. Press Space, advance `walk.bodyLab.advance(3/120,120)`, release, then advance 9 ticks to plant and another 12 to finish the lock. Use `walk.mantleTest.trace()` and `walk.mantleTest.record(false)` (follow), `true` (wide) or `'shoe'` (side). Reset with `{panel:true}` for the same tap blocked or `{H:2.801}` for a high miss. Call `walk.mantleTest.clear()` before using another jump fixture. The live registration retires when the controller connects to the lab. Reset installs a separate registration on that service. Clear restores the world binding.

Run `node --test src/things/ledge-grab-and-mantle/*.test.mjs` for controller and full skinned vertex checks.

## Coverage and timing

Run the following from the source directory with absolute paths outside the checkout. Use a fresh output directory for each run.

```sh
node tools/things/ledge-grab-and-mantle/check.mjs 2 /absolute/regression --regression
node tools/things/ledge-grab-and-mantle/audit.mjs /absolute/inventory
node tools/things/ledge-grab-and-mantle/check.mjs 3 /absolute/replay
```

Check 6 uses keyboard input at the park and records the actual contact frame on the loaded student. Check 7 changes source labels on the same solid field lip. The audit groups repeated cells by support identity and records one outcome per side. It also rebuilds each venue level separately. Four sides in the audit describe the geometry before posture, approach, clearance and occupancy. They do not imply four available moves.

Only register an enclosing barrier through `cap` when the drawing owner can supply its actual standing rectangle. Pass its usable local faces in quarter turns from +Z. Use `rejectCap` to document rejected geometry. The park uses the existing traversal owner, with its collision plane and a separate offset to the metal trim. The field box and inferred SLC rim are test geometry.

Check 8 keeps jump attached and times 21 paired batches with tracing disabled. Inspect bareCost.paired and lipCost.paired in checks.json against 0.10 ms per step. Use `--field --cost` for timing alone or `--park` for the roof. The complete run also stops the world host twice during the lock, restarts it and repeats the SLC key sequence with the legacy and managed providers, then without the rim. The three traces use direct activity advances. They do not certify a movement course capture or replace its checkpoints.

For an isolated legacy replay, call `walk.mantleTest.city.enable(false)` before the first input and restore with `true` after removing any substitute grip callback. Keep gait settings identical when comparing providers.
