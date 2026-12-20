# Seasonal calendar checks

Run each command from the synchronized source root with a fresh sibling directory for each capture.

```sh
node --test tools/things/seasonal-phenology/calendar.test.mjs
node tools/things/seasonal-phenology/check.mjs ../seasons
node tools/things/capture-harness/run.mjs record tools/things/seasonal-phenology/april.json --case april --out ../april
```

The first browser driver uses one clean context per check. The first two numbers of each recording are the check and the recorder second. Simulation time stays frozen. The JSON files include the calendar readings, pose, camera, resident tiles and draw counts. The coverage file enumerates the manifest and installed and absent reader IDs. The map check uses the normal conditions panel and a trip to Engineering 7. The harness fixture separately records the April 25 starting pose with a fixed sky, both cameras and calendar observations.

## Reading the service

Require `seasonal-phenology` and get its `Phenology` service from the feature host. Call `plant('sugar-maple', current())` for the effective projection or pass `at(utcMilliseconds)` to probe another date. Use `profile` for unshifted month/day pairs. A plant's `dates` use Toronto date keys plus a fraction of the elapsed local day. The fields `G`, `K` and `D` describe expansion, colour and drop. Use `cover` and the attached shares to draw foliage. Check `showy` before drawing blossoms.

`register('garden', [{key:'front',base:'oak',name:'Front oak'}])` installs `garden/front` and returns a remover. Supply complete triples when replacing a window. `between(key, fromMs, throughMs, condition)` counts leaf, petal and seed release for one stable plant and condition. Split at lifecycle changes and deduplicate committed receipts in the consuming owner. Historical reads and previews create no deposits or saves.

## Evidence and scope

The two municipal inventories in the [survey](../../world/findings/spec-seasonal-phenology/inventory.mjs) describe names and frequencies. The [spec](../../../design/specs/seasonal-phenology.md) estimates calendar knots. [PlantWatch](https://www.naturewatch.ca/plantwatch/red-maple/) places red maple flowering before leaves. [RBG](https://www.rbg.ca/what-blooms-in-may/) photographed peak lilacs on May 23, 2025. [Ontario](https://www.ontario.ca/page/silver-maple) places silver maple keys in late spring. [Explore Waterloo](https://explorewaterloo.ca/2024/09/7-epic-spots-in-waterloo-region-for-leaf-peeping-season/) puts peak viewing in mid October. The nonfruiting cultivar flags follow [UF/IFAS](https://ask.ifas.ufl.edu/publication/ST278) for the two male ginkgos and [Purdue](https://www.arboretum.purdue.edu/explorer/plants/267/) for Espresso.

Milestone 1 publishes the curves. Full municipal vocabulary, ground water and stress queries, and end-to-end reader coverage belong to milestone 2. The existing scenery still uses the original foliage and flower rules.
