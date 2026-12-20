# Domtar inner doors

Run `node tools/things/door-handling/check.mjs 1 /absolute/new/folder` from the game root with Node 24 and Chrome. The output directory must be new and outside the source tree. The runner builds once, starts a private loopback server and uses one muted Chrome session. It closes both on exit. Set `DOOR_SMOKE=1` to run the input and physics assertions without recording images or timing draws.

The first replay sends ordinary E edges through the host while both leaves are enabled. The following replays use the capture adapter on the same build, with fresh browser storage, deterministic random draws and unrelated traffic frozen. The fixture uses the normal movement controller, arm layer, resolver and physics service. Its temporary boxes only exist in local QA.

* `host.json` records the initial offer, live contact and final poses in the ordinary game.
* `trace.json` indexes the states at each named sample. Rows contain the events since that case began. Resolver rows have `channel` set to `resolver`. Other rows come from the door owner. Count commits per serial within one channel and case. The two channels describe the same action.
* Match each sample name to the chase and wide JPEGs. The extra detail views use an independent recording pose after the fit. The renderer restores the player camera before the next step.
* `render.json` reports five warmups and 20 timed draws per pass at Plate, including centre-pixel readback. The comparison removes and restores the door binding with simulation frozen. It measures drawing the scene and excludes update time.

To reproduce the close contact manually, approach the inner pair at the north EIT entrance, face a pull and tap E. Hold E past 0.30 seconds to catch the handle. Walk forward or backward to move the leaf. Release to let go. A seated latch prevents walking through it.
