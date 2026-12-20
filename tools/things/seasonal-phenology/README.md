# Seasonal calendar checks

Run each command from the synchronized source root with a fresh sibling directory for each capture.

```sh
node tools/world/findings/spec-seasonal-phenology/inventory.mjs > ../survey.ndjson
diff -q tools/world/findings/spec-seasonal-phenology/groups.ndjson ../survey.ndjson
node --test --test-concurrency=1 tools/things/seasonal-phenology/*.test.mjs tools/world/findings/weather-tree-clearance/sweep.test.mjs
node tools/things/seasonal-phenology/check.mjs ../seasons
node tools/things/capture-harness/run.mjs record tools/things/seasonal-phenology/april.json --case april --out ../april
node tools/things/capture-harness/run.mjs record tools/things/seasonal-phenology/august.json --case august --out ../august
```

The first browser driver uses one clean context per check. The first two numbers of each recording are the check and the recorder second. Simulation time stays frozen. The JSON files include the calendar readings, pose, camera, resident tiles and draw counts. Append check numbers after the output folder to replay selected checks, for example `5 6 7 8`. The coverage file counts source rows and manifest keys, and lists each installed or absent dependent by ID. Check 7 writes the complete inventory and the contract probe results. The input to `walk.phenologyQA.inventory({pairs,trees,tiles})` is the grouped survey and the source arrays from campus.json. The streamed plan contains only resident rows. The map check uses the normal conditions panel and a trip to Engineering 7. The two harness fixtures record April 25 and dry August 15 with a fixed sky, both cameras and calendar observations.

## Reading the service

Require `seasonal-phenology` and get its `Phenology` service from the feature host. Call `plant('sugar-maple', current())` for the effective projection or pass `at(utcMilliseconds)` to probe another date. Use `profile` for unshifted month/day pairs. A plant's `dates` use Toronto date keys plus a fraction of the elapsed local day. The fields `G`, `K` and `D` describe expansion, colour and drop. Use `cover` and the attached shares to draw foliage. Check `showy` before drawing blossoms.

`register('garden', [{key:'front',base:'oak',name:'Front oak'}])` installs `garden/front` and returns a remover. Supply complete triples when replacing a window. `between(key, fromMs, throughMs, condition)` counts leaf, petal and seed release for one stable plant and condition. Split at lifecycle changes and deduplicate committed receipts in the consuming owner. Historical reads and previews create no deposits or saves.

## Ground and identity

Use `ground('turf', current(), {irrigationMm: 15})` for a watered site. Pass `liquidMm` to replace a single site's preceding 336 hours of liquid and `inundated` for flooded wetland plants. Natural `weather-system.totals` includes freezing rain in liquid. A current sky selection never replaces that history. The descriptor binds the optional installed reader through `supplyHistory(owner, totals)`. A detached service accepts a single synchronous reader returning an object with `liquidMm`. Its disposer releases that slot. Missing or invalid histories fall back to the inferred annual dry interval. No history is read outside the summer envelope.

The returned `liquidMm` is the input, `waterMm` is the effective amount after saturating each component, and `source` and `inferred` describe provenance. Use `V` for seasonal vigour, `U` for summer exposure, `S` for stress, `growth` for the growth multiplier and `melt` for March and April eligibility. Pass a profile key for plantings or `soil`, `gravel`, `path` or `sealed` for bare surfaces. Owners still have to apply cuts and damage, select the correct surface, and record any water they supplied.

`identify` accepts a profile ID or normalized speciesKey and cultivarKey, Latin and common labels and a coarse type. The profile is a calendar choice. Preserve conflicting and uncertain evidence for the placement owner. Passing a removed condition to `plant` and `between` keeps all living and release channels at zero.

## Evidence and scope

The two municipal inventories in the [survey](../../world/findings/spec-seasonal-phenology/inventory.mjs) describe names and frequencies. The [spec](../../../design/specs/seasonal-phenology.md) estimates calendar knots. [PlantWatch](https://www.naturewatch.ca/plantwatch/red-maple/) places red maple flowering before leaves. [RBG](https://www.rbg.ca/what-blooms-in-may/) photographed peak lilacs on May 23, 2025. [Ontario](https://www.ontario.ca/page/silver-maple) places silver maple keys in late spring. [Explore Waterloo](https://explorewaterloo.ca/2024/09/7-epic-spots-in-waterloo-region-for-leaf-peeping-season/) puts peak viewing in mid October. The nonfruiting cultivar flags follow [UF/IFAS](https://ask.ifas.ufl.edu/publication/ST278) for the two male ginkgos and [Purdue](https://www.arboretum.purdue.edu/explorer/plants/267/) for Espresso.

On December 20, 2026, the municipal queries reproduced all 438 pairs in the fixture. The [Waterloo station's August 2025 report](https://www.civil.uwaterloo.ca/weather/download/historical/2025/202508t.pdf) describes under 5 mm during the first half of August, although the whole summer was slightly wetter than average. The thresholds, fallback spell and local dates are model estimates. The [October 20, 2026 regional report](https://kitchener.citynews.ca/2026/10/20/ontario-fall-colours-leaves-changing-autumn-weather/) supports tracking colour separately from release.

The calendar has no renderer. Tree, lawn, bed, snow, damage and litter owners apply these channels as they ship. The original greenery and orange crown still appear in winter. The reader probes exercise service contracts only. They do not place inventory trees or simulate deposits, irrigation or harvesting.
