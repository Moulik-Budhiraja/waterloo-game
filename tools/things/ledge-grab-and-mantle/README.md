# Static field replay

From source with Node 24, run `node tools/things/ledge-grab-and-mantle/check.mjs 1 /absolute/output` with an output directory outside source. Uses the standard isolated view build and Playwright Chromium. Add `--metrics` to omit JPEGs. The named JSON files contain sampled controls, responses and skinned gaps. The final held W + Space run uses the ordinary activity loop on the same plate.

In a local QA session after settling at F, call `await walk.mantleTest.reset({H:1.6,g:.4})`. Press Space, advance `walk.bodyLab.advance(3/120,120)`, release, then advance 9 ticks to plant and another 12 to finish the lock. Use `walk.mantleTest.trace()` and `walk.mantleTest.record(false)` (follow), `true` (wide) or `'shoe'` (side). Reset with `{panel:true}` for the same tap blocked or `{H:2.801}` for a high miss. Call `walk.mantleTest.clear()` before using another jump fixture. Only reset installs the exclusive provider on the lab service. The ordinary map retains its existing grab route.

Run `node --test src/things/ledge-grab-and-mantle/*.test.mjs` for controller and full skinned vertex checks.
