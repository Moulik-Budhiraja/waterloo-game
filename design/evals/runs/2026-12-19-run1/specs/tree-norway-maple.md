# Norway maple, including Crimson King and columnar forms

## Summary

Every Norway maple in the Waterloo and Kitchener street tree inventories stands at its recorded spot as a recognisable Norway maple: a short trunk forking into ascending limbs under a broad, dense, rounded crown that casts deep shade, with grey-brown bark in a tight net of shallow ridges. Crimson King and other purple cultivars are maroon from May to November, columnar trees stand on tight boulevards, and Kitchener's globe maples are round heads on 2 m stems. They follow their own calendar: flowers on bare twigs in late April, leaf-out in early May, tar spot and samaras in late summer, still green on 1 November, yellow a week later and bare by about 22 November. It replaces the generic broadleaf mesh that draws these trees today.

## References

- [City of Waterloo Street Tree Inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), data last edited 2026-09-16, queried 2026-12-19. 5,602 existing `Acer platanoides` (5,066 street, 392 park, 138 cemetery, 6 facility) and 295 existing `Acer platanoides columnar` (293 street). Only 710 of the 5,602 have a trunk diameter; their mean is 40.8 cm and median 38 cm, which is the "41 cm" in the wishlist. 4,892 have no diameter. One record says 495 cm, an error. Cultivars are not recorded. Take positions, status, setting and diameter.
- [City of Kitchener Tree_Inventory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0), data last edited 2026-12-08, queried 2026-12-19, and its [metadata](https://app2.kitchener.ca/appdocs/GISImages/GIS_Web_External/GIS_Metadata_Open_Data/IndividualReports/Tree_Inventory.pdf) (positions ±2 m). 15,947 active Norway maples: 10,541 plain, 75 Emerald Queen, 3,862 "Red Variety", 154 Crimson King, 33 Schwedleri, 4 Royal Red, 705 Columnare and 573 Globosum. Mean diameters: green 39.4 cm, red 32.6 cm, globe 24.5 cm. Take cultivar, diameter and position.
- [City of Waterloo Public Imagery Archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer): layer 43 "2025 10cm Summer Imagery", layer 42 "2025 10cm Spring imagery (7, 20 April, 10 May)" and layer 8 "2023 7cm imagery (Aug)". In the summer layer red-leaved crowns are plainly maroon. A test on 2026-12-19 cropped a 2 m disc at each of the 440 Norway maples inside the current map: 25 read purple (5.7%) and 41 were ambiguous. Twelve crops were checked by eye: 326 Coleridge Dr (two trees), 47, 42, 28 and 15 Academy Cres, 244 Shakespeare Dr, 341 Browning Pl and 285 Hiawatha Dr are maroon, and 325 Coleridge Dr is green. So Kitchener's 25% purple share must not be copied onto Waterloo.
- [UF/IFAS fact sheet ST-28, *Acer platanoides*](https://ask.ifas.ufl.edu/publication/ST028) (Gilman and Watson, first issued 1993, read 2026-12-19): 12–15 m in cultivation, dense rounded crown, overused as a street tree. Take the form.
- [UF/IFAS fact sheet ST-32, 'Crimson King'](https://ask.ifas.ufl.edu/publication/ST032) (read 2026-12-19): 10.7–13.7 m tall, 7.6–12.2 m spread, dense oval crown, purple-red leaf blades 10–20 cm. [RHS](https://www.rhs.org.uk/plants/89715/acer-platanoides-crimson-king/details) (read 2026-12-19): deep purplish-crimson all summer. Take the purple form's smaller, oval size.
- [Minnesota DNR, Norway maple](https://dnr.state.mn.us/invasives/terrestrialplants/woody/norwaymaple.html) (read 2026-12-19): leafs out early and holds leaves longer into fall than native trees; milky sap in the leaf stalk. [Escobar et al. 2024](https://www.purchase.edu/live/profiles/7866-escobar-et-al-2024-phenological-shifts-in-maple) and [Jacobsen et al. 2025](https://www.purchase.edu/live/profiles/8611-jacobsen-et-al-2025-norway-maples-found): on a New York campus Norway maples kept leaves later than red and sugar maples. Take the late drop.
- [Connecticut Invasive Plant Working Group fact sheet](https://cipwg.uconn.edu/wp-content/uploads/sites/244/2013/10/final-Norway-Maple-factsheet.pdf) (October 2013): yellow-green flowers before the leaves, abundant wind-dispersed paired samaras with widely spread wings. Take flowers and seeds.
- The current game, run on 2026-12-19 from this branch's build: `src/trees.ts` draws every broadleaf tree from two sparse, tan-barked generic meshes and tints 4.8% in autumn colours all year. 409 of the 440 in-map Norway maples are placed at their inventory points as generic type 0 by `tools/canopy.mjs`; 40 sit at its 12.62 m height clamp and 14 at its 5.11 m clamp, applied when the diameter is missing.

No gameplay video applies: this item has no timed player action.

## Player experience

Walking along Coleridge Drive on a July afternoon, the player passes under a row of Norway maples whose crowns reach over the sidewalk. Each has 2.4 m of clear trunk, then three to five thick limbs climbing into a dome nearly as wide as it is tall. The shade underneath is solid with a few sun flecks. The large five-pointed leaves flutter in the breeze while the limbs barely move. The tree at number 326 is deep maroon, nearly black in its own shadow, against the green row. Walking into a trunk stops the player at the bark.

In late April the bare branches carry yellow-green flower clusters, a chartreuse haze from a distance. By late May the canopy is full. In August some leaves carry black blotches and bunches of winged seeds hang. On 1 November, with the sugar maples bare, the Norway maples are still mostly green; they turn butter-yellow from the outside in over ten days and are bare by about 22 November. In winter the crowns are grey nets of twigs with a few seed pairs hanging. From the fast-travel flight the streets read as rows of dark round domes with the odd maroon one, and nothing pops as the camera falls.

A good version has dense round crowns that hide the sky, short forked trunks, finely ridged bark and purple trees only where the aerial shows them. A bad version has see-through crowns of loose cards like today's generic tree, tall single leaders, tan bark, random purple trees, identical neighbours, autumn colour in July or yellow leaves in October, or visible detail swaps.

## Behaviour and numbers

All positions are in game metres east (x) and south (z). Colours are sRGB leaf or bark albedo under neutral light.

**Forms.** `standard` (green, including Emerald Queen), `red` (Crimson King, Red Variety, Royal Red and Schwedleri), `columnar` (green Columnare), `columnar-red` (purple columnar, for Waterloo columnar records the aerial reads as purple) and `globe` (Globosum).

**Size from diameter.** Diameter means trunk diameter at 1.3 m in cm. Height of a `standard` tree, interpolated linearly between these points and clamped at the ends: 3 cm 3.5 m, 10 cm 5.5 m, 20 cm 7.5 m, 30 cm 8.8 m, 40 cm 10.2 m, 50 cm 11.2 m, 60 cm 12.5 m, 80 cm 14.5 m, 110 cm 16.5 m (chosen: fitted to the median surface-model heights of in-map trees with a recorded diameter, 7.5 m at 20–30 cm, 10.9 m at 40–50 cm, 13.8 m at 60–70 cm; lower than ST-28 because street trees are pruned). Crown diameter over height: 0.45 at 3 cm, 0.65 at 10 cm, 0.80 at 20 cm and 0.92 from 30 cm, interpolated (chosen: a fresh planting is a narrow whip, a mature tree nearly as wide as tall).

- `red`: height × 0.88 and crown ratio × 0.92 (chosen from ST-32 against ST-28: Crimson King is slower and more oval).
- `columnar`: same height as `standard`, crown diameter 0.32 × height (chosen: Columnare is about 11 m by 3.5 m at maturity).
- `columnar-red`: height × 0.75 of `standard`, crown diameter 0.5 × height (chosen: purple columnar cultivars such as Crimson Sentry stay near 7.5 m by 4 m).
- `globe`: crown diameter = min(5.5, 1.0 + 0.14 × diameter) m on a 2.0 m clear stem, height = 2.0 + 0.85 × crown diameter (chosen: grafted globes stay 4.5–6.5 m; Kitchener's largest globe is 53 cm).

Clear trunk under the lowest limb: 1.6 m under 10 cm diameter, otherwise 2.4 m for street records and 1.8 m for park, cemetery and facility records (chosen: street trees are lifted over the sidewalk; the pruning item adds deeper lifts and wire notches).

Checked at the limits: `standard` at 3 cm is 3.5 m tall, 1.6 m wide with a 1.9 m crown; at 110 cm and above it is 16.5 m tall and 15.2 m wide. `columnar-red` at 3 cm is 2.6 m tall with a 1.0 m deep crown above its 1.6 m stem. `globe` runs from a 1.4 m head on a 3.2 m tree to a 5.5 m head on a 6.7 m tree. No size shrinks as diameter grows.

**Measured height.** When the inventory record has a measured height h from the surface model and 0.6 × table height ≤ h ≤ 1.6 × table height, use h and scale the crown diameter by h / table height. Otherwise use the table (chosen: rejects returns from a neighbour's canopy, such as the 30 cm tree at 50 Young St W measured at 17.95 m). When the diameter is missing, derive it from h by inverting the table, so the tree keeps its measured height. When both are missing, use 25 cm (chosen: below the 38 cm median because records without a diameter skew to newer plantings). A diameter above 130 cm, or 0, counts as missing (chosen: the largest believable Waterloo record is 97 cm).

**Crown fit to buildings.** 21 in-map Norway maples carry the facade fit from `canopyFit` in `tools/canopy.mjs` (narrow and wide scales and an angle). The crown radius along each fitted axis is min(table radius, scale × 8.15 m), where 8.15 m is `spread(0)` in `src/canopy.ts`. Example: 119 Albert St at (1150.71, 1.90) has a narrow scale of 0.461, so its crown radius along the fit angle 2.099 rad is at most 3.76 m.

**Trunk and collision.** The visual trunk radius at 1.3 m is diameter / 200 m, flaring to 1.35 × at the ground (chosen). The collider stays `trunkRadius(tree)` from `src/canopy.ts`, unchanged, so the build's path clearances still hold. Between 0.3 m and 1.8 m above ground the mesh radius is clamped to between the collider radius − 0.04 m and the collider radius + 0.02 m, so the player never stands inside visible bark or floats off it. A tree under 8 cm diameter is `young` and the camera arm may pass its stem (chosen: wrist thickness, as in the comment on `youngWidth`).

**Crown structure.** Three to five scaffold limbs leave the trunk within 0.6 m of the clear-trunk height at 35–50° from vertical; secondary limbs leave at 50–70°; lower limbs spread and turn their tips up (chosen from the form in ST-28 and street photos). Buds and twigs are opposite. Columnar forms keep a central leader with limbs at 15–25° from vertical. Globe forms branch densely from the graft at 2.0 m with no leader.

**Leaves.** Blade 12–16 cm wide and slightly less long, five pointed lobes with a few large teeth, petiole 10 cm (ST-28, ST-32). Leaf cards hold 6–12 leaves and are 35–50 cm across. The full summer crown must leave at most 8% sky visible from below for `standard` and `red`, 10% for columnar forms and 6% for `globe` (chosen: deep shade is the species' signature).

**Colours.** `standard`: spring flush #8DB33E, summer upper side #3E6428, underside #6B8A4A, September #46672C, turning #A3A23A, autumn peak #E0BE34 (15% of trees, by seed, peak #D4A62E), falling leaf #B58B3A. `red`: flush #8C2B36, summer upper side #4A1E2A, underside #6A3B45, after 15 August #4C2E2C, autumn peak #6E4A2F. Schwedleri records flush #8C2B36 and blend to #3F5328 by 1 July. Flowers #C7D650 (`red` #B8A04A). Samaras #9BB858, ripe #B39C6E. Tar spot black #1A1A16 with yellow halo #B9B04A. Young bark (under 10 cm) smooth #7F766A; mature bark #5E574E in the furrows and #7A7266 on ridge tops, ridges interlacing in diamonds 25–40 mm across, furrows 4 mm deep at 20 cm diameter rising linearly to 12 mm at 80 cm and above (all chosen from street photos).

**Calendar.** Dates for a normal year, before the seasonal system's year shift and the tree's own offset. Each tree draws a spring offset uniform in −3..+3 days and an autumn offset in −5..+5 days from its seed (chosen). All values use the fractional day (minute / 1440), so nothing changes in a step at midnight.

- Bud swell 14 April. Flowers open 22 April, peak 28 April, gone 10 May; flower density rises 0 → 1 from 22 to 28 April and falls 1 → 0 from 3 to 10 May.
- Bud break 30 April. Leaf density 0 → 0.3 from 30 April to 8 May, then 0.3 → 1.0 by 25 May. Leaf size 0.2 → 1.0 from 30 April to 20 May. Flush colour until 5 June, blending to summer by 20 June.
- Samaras on trees of 15 cm and over, on 60% of them by seed (chosen): appear 15 May, full size 15 June, ripen from green to tan 1 September to 10 October, and the fraction still hanging falls 1.0 → 0.1 from 15 October to 31 December and 0.1 → 0 by 28 February.
- Tar spot on 45% of trees of 10 cm and over, by seed (chosen: common on Ontario Norway maples in late summer): yellow halos from 10 July, black spots 10–20 mm, one to six per leaf, from 5 August until the leaf drops.
- Autumn colour progress p rises 0 → 1 from 28 October to 8 November. Each leaf card has an order o from 0 (top and outside of the crown) to 1 (bottom and inside), and shows colour fraction clamp((p − 0.3 o) / 0.7, 0, 1), so the outside turns first and all cards are fully turned at p = 1.
- Leaf drop d rises 0 → 0.5 from 2 to 12 November and 0.5 → 1 by 22 November. Each card has a drop rank r uniform in [0, 1] and is gone when d > r. Leaf density is 1 − d.
- 20% of trees by seed are green droppers (chosen: Norway maples often lose leaves still green after the first hard frost): their colour dates are 6 days later than other trees' and their drop dates are unchanged.

On 1 November a typical tree is at p = 0.36 and has lost no leaves, which is the "green into November" the wishlist asks for. Sugar maples peak about 15 October, so Norway maples hold leaf about three weeks longer (chosen from the Minnesota and Purchase College sources).

**Wind.** At 10 m/s, crown-top displacement is 1.2% of height for `standard` and `red`, 0.8% for columnar forms and 0.6% for `globe`; it scales with the square of wind speed and is capped at 6% of height. First sway frequency is 0.45 Hz × (12 / height)^0.5. Leaf cards flutter at 2–4 Hz. Branch-level weights: trunk 0.3, scaffold limbs 0.6, twigs 1.0 (all chosen: a stiff, heavy-limbed tree). Checked: 0 m/s gives no sway; 20 m/s gives 4.8% (0.79 m on a 16.5 m tree); the cap holds at 22.4 m/s and above.

**Detail levels.** Level 0 under 35 m, level 1 from 35 to 100 m, level 2 from 100 to 250 m, impostor beyond 250 m, each with a 10% dithered crossfade band (chosen; the level-of-detail item may replace the distances with its own, keeping the budgets in Art direction).

## States and edge cases

**Season states** follow the calendar: dormant, bud swell, flowering, leaf-out, summer, tar spot, ripening seeds, colouring, dropping, bare. Every state is a pure function of date, year shift, seed and form, so nothing is saved and a reload, time skip, sleep or fast travel lands on the right state at once.

**Weather.** Snow and frost use the existing frost and snow uniforms from `gfx.air` on bark and leaves. Rain darkens bark albedo by up to 35% in proportion to `gfx.air.wetness` (chosen). Night uses the existing night leaf darkening. Snow loading of limbs belongs to winter-trees.

**Data cases.** The Latin name decides the species: a Waterloo record with Latin `Acer platanoides` and common name "Kentucky Coffeetree", "Maple, sugar" or "Pear, var" is a Norway maple, and a record with Latin `Acer rubrum` and common name "Maple, norway columnar" is not. Status `Existing` (Waterloo) and `ACTIVE` (Kitchener) are drawn. No other status is drawn by this item. A record that the build already removed (inside a building, on a lane, at an entrance or cleared by `cleared(x, z)`) stays removed. The two special Hazel house trees in `src/trees.ts` keep their special meshes.

**Purple classification for Waterloo.** For each Waterloo record, sample a disc of 1.0 m radius at the record's point on layer 43 at 10 cm, ignoring pixels with mean value under 35 or over 215. The tree is purple when R / G ≥ 0.94, mean value ≤ 75 and B ≥ 1.05 × G. It is ambiguous when 0.91 ≤ R / G < 0.94, or when R / G ≥ 0.94 with mean value between 75 and 85. Ambiguous and unreadable trees are green (chosen: 94% of in-map readings are green). Purple `Acer platanoides` becomes `red`; purple columnar becomes `columnar-red`. Waterloo records never become `globe`, because the inventory does not record globes and the aerial cannot tell a globe from a young standard. Kitchener uses its recorded cultivars and is not classified. Trees placed from aerial imagery by city-tree-inventory in private yards run the same classifier where layer 43 covers them; elsewhere each is `red` with a probability equal to the purple share the classifier found across all Waterloo records.

**Loading.** Species assets load when the first Norway maple comes within 450 m of the camera. If a load fails, those trees draw with the old generic type 0 mesh, one warning is logged, and loading retries the next time a map area loads or when `walk.norwayMaple.retry()` is called. Each request carries a token, and a late result from a superseded request, such as a replaced line-up, is disposed unseen.

**Player interaction.** Walking into a trunk stops at the collider. When the camera arm passes through a crown, the existing `Woods.reveal` sightline fade must keep the player visible through these leaves too.

**Other species.** Until their own items ship, other broadleaf trees keep the generic mesh and stay in leaf all year, so in winter a Norway maple can stand bare beside a leafy generic tree. This is expected.

## Interfaces

No dependency has an accepted spec yet, so their wishlist entries are the contract and the names below are assumed. If an accepted spec names things differently, map field for field and keep every number here.

**Uses from tree-framework** (assumed in `src/things/tree-framework/`): `defineSpecies(def)` taking skeleton parameters per form, bark and leaf materials, a size function, a leaf state function and wind weights; one instance per tree as `{id, x, z, y, yaw, seed, species, form, dbhCm, heightM, crownRx, crownRz, crownAngle}`; generated levels of detail and impostors; `instancesAt(x, z)` returning the trunk and crown instances drawn at a point. Fallback: build seeded meshes in Blender with `tools/things/tree-norway-maple/build.py` and draw them as instanced meshes in `src/things/tree-norway-maple/`, copying the wind, night, frost and sightline shader hooks from `src/trees.ts`.

**Uses from city-tree-inventory**: tree records `{source: 'waterloo' | 'kitchener' | 'aerial', sourceId, latin, cultivar, status, dbhCm | null, setting, x, z, heightM | null, fit}` and a way for a species item to claim records by name. Fallback: `tools/things/tree-norway-maple/match.mjs` reads the same cached `Street_Tree_Inventory.geojson` that `tools/canopy.mjs` reads and matches each Norway maple to the `data.trees` entry within 0.5 m (409 of 440 in-map records match today). The hook city-tree-inventory should add is an unclamped surface model height for records with no diameter, replacing the 5.11 m and 12.62 m clamps.

**Uses from seasonal-phenology**: `declareCalendar(speciesId, events)`, the year shift in days and a date override for QA. Fallback: read the date from `gfx.air.localDate` (as `src/park-season.ts` does) and offer the QA override below.

**Uses**: material-library vegetation materials `bark-ridged` and `bark-smooth` and the leaf card material (assumed names); wind from wind-field, falling back to `gfx.air.wind`.

**Provides**, from `src/things/tree-norway-maple/index.ts`:

- `norwayMapleSpecies`, registered as species id `norway-maple` with the five forms.
- `norwayMapleSize(form, dbhCm, setting, measuredHeightM)` returning `{dbhCm, heightM, crownDiameterM, clearTrunkM, trunkRadiusM, young}`.
- `norwayMapleState(form, seed, date)` returning `{leafDensity, leafSize, colour, colourProgress, dropProgress, flowers, samaras, samaraRipeness, tarSpot}`. fallen-leaves reads `dropProgress` and the falling-leaf colour; winter-trees reads the bare state.
- `public/assets/things/tree-norway-maple/forms.json`: `{built, sources: [{name, url, lastEdit}], records: [[source, sourceId, form, dbhCm, dbhKind, purpleScore]]}`, keyed by inventory id so forms stay stable when the inventories refresh. Seeds are FNV-1a 32-bit hashes of `source + ':' + sourceId`.
- QA hooks under `walk.norwayMaple`, only with `?qa` on localhost: `lineup(list)` places up to six trees `{form, dbh, seed, setting?, cultivar?, tarSpot?, samaras?}` (setting defaults to street) at the line-up points L1–L6 = (1061, 100), (1061, 116), (1061, 132), (1061, 148), (1061, 164), (1061, 180) on the Waterloo Park cricket ground, replacing any earlier line-up, and resolves after the window event `norway-maple:ready`; `day('MM-DD' | null)` forces the date this item reads and sets the year shift to 0; `wind(speedMps | null, directionDeg)` forces its wind; `at(x, z)` returns the record, size, state, ground `y`, `collider` radius, mesh radius at 1.3 m and current level for the tree within 1 m; `count(x, z, radius)` counts drawn Norway maples; `visible(bool)`; `retry()`.

**Replaces.** Norway maple records stop drawing through the generic type 0 stands in `src/trees.ts` and draw through this item. Each caller keeps working:

- `src/physics.ts` keeps building colliders from `data.trees` with `trunkRadius` and `young` from `src/canopy.ts`; unchanged.
- `tools/canopy.mjs`, `tools/streets-trees.mjs`, `tools/city-trees.mjs` and `tools/world/verges.mjs` keep building `data.trees` as now; this item reads that output, so every removal and fit carries over.
- `tests/tree-survey.mjs` (`checkTrees`) counts bark and crown instances only in `Woods.layers`; it must count both `Woods.layers` and this item's `instancesAt(x, z)` and still require exactly one of each. `tests/trees.test.mjs`, `tests/hazel-trees.test.mjs`, `tests/streets-trees.test.mjs`, `tests/verges.test.mjs` and `tests/coleridge-verge.test.mjs` test `specimen()`, `canopyFit` and colliders; they keep passing unchanged.
- The sightline sweeps of `tests/leaf-view.mjs` in `npm run verify` must pass.
- The 4.8% random autumn tint in `Woods` no longer applies to Norway maples; it stays for other species until their items replace it.
- Scripts under `tools/world/findings/` that import `Woods` are historical and stay unchanged.

## Coverage

- Waterloo: 5,897 records (5,602 `Acer platanoides`, 295 columnar) as of the 2026-09-16 edit. Expected from the in-map sample: of the non-columnar records about 94% `standard` and 6% `red`; the 295 columnar split green or purple by the classifier; no globes.
- Kitchener: 15,947 records as of the 2026-12-08 edit: 10,616 `standard` (66.6%), 4,053 `red` (25.4%), 705 `columnar` (4.4%), 573 `globe` (3.6%).
- Current map: 440 Waterloo records inside the 1,300 m world radius, of which 409 are placed today and 31 have no placed tree because the build's rules removed them. The classifier reads 25 of the 440 as purple, mostly on Academy Cres, Shakespeare Dr and Old Post Rd.
- Yard trees: whatever count city-tree-inventory assigns to Norway maple in each neighbourhood.

Distinct skeletons: `standard` and `red` share 12 (four size classes, under 10 cm, 10–30 cm, 30–60 cm and 60 cm and over, three seeds each), `columnar` and `columnar-red` share 6 (under 20 cm and 20 cm and over, three seeds each) and `globe` has 3. The skeleton is the size class plus seed mod 3, and yaw is uniform in 0–2π from the seed, so neighbours differ in skeleton, yaw, size and calendar offsets.

## Art direction

**Silhouette.** `standard`: short trunk, forked low, broad dense dome, lower limbs level with upturned tips, width 0.92 of height when mature. `red`: the same build, more oval, very dark crown. `columnar`: narrow upright spindle with a central leader. `globe`: lollipop head on a straight 2 m stem.

**Materials.** Bark from the material library's `bark-smooth` (under 10 cm) and `bark-ridged`, with normal and roughness detail and no visible repeat along a 2 m trunk; a green algae tint #5E6B4A on the north face of the lower 1.5 m on 15% of trees over 30 cm. Leaf cards use one 2048 × 1024 atlas of colour, normal, roughness and translucency holding the leaf, the tar-spotted leaf, the flower cluster and the samara pair. Colour comes from the state, not the texture, so one atlas serves every form and season. Upper leaf roughness 0.45, underside 0.7. No text or markings.

**Budgets.** Triangles per tree at level 0: 16,000 for a mature `standard` or `red`, 3,000 under 10 cm, 8,000 columnar, 6,000 globe; level 1 at most 3,500; level 2 at most 600; impostor 2. Impostors: 8 × 8 views of 128 px in a 1024² colour and normal atlas per skeleton (21 atlases), with the leaf mask kept separate so season tints and drop thinning apply to impostors too. Draw calls: at most 2 per form per level (bark and leaves), at most 40 for all Norway maples in any view. In the Coleridge wide view (check 10) the Norway maples add at most 400,000 triangles.

**Reference.** Render each form on the asset-pipeline turntable beside its approved reference asset (until one is named, `public/assets/campus-bench.glb` for scale and today's generic tree) and the 2025 summer aerial crops of 325 Coleridge Dr (green) and 326 Coleridge Dr (maroon).

## Milestones

```json
[
  {"title": "Mature green Norway maple in the QA line-up", "goal": "Three seeded 30-60 cm standard skeletons with bark, leaf atlas, summer colours and the QA hooks lineup, at, day, count, visible and retry, drawn at the Waterloo Park line-up with the existing collider rule."},
  {"title": "Full size range and bark ages", "goal": "Nine more standard skeletons for the under-10, 10-30 and 60-plus classes, the size table, measured-height band, missing and bad diameters, trunk clamp to the collider and young versus ridged bark."},
  {"title": "Draw in-map Norway maples at their inventory points", "goal": "Match the 440 in-map records, write forms.json for them, draw the 409 placed ones through this item instead of the generic mesh, keep facade fits, load-failure fallback and update tree-survey counting."},
  {"title": "Red-leaved forms from the 2025 summer aerial", "goal": "Red colours on the shared skeletons, Schwedleri fade, and the classifier tool with a 40-tree calibration report, applied to the in-map records."},
  {"title": "Columnar and globe forms", "goal": "Six columnar skeletons shared by columnar and columnar-red and three globe skeletons, with their size rules, shown in the line-up."},
  {"title": "Spring: flowers, leaf-out and flush", "goal": "Calendar declaration, flower clusters on bare twigs, leaf density and size ramps, flush colours, per-tree spring offsets and continuous change across midnight."},
  {"title": "Summer to winter: tar spot, seeds, late yellow, drop and bare", "goal": "Tar spot, samaras and ripening, outside-in autumn colour, leaf drop by card rank, green droppers, bare winter crowns with hanging seeds, and the night, frost and snow looks."},
  {"title": "Wind, detail levels and impostors", "goal": "Branch-level wind weights and sway numbers, level 1 and 2 meshes and seasonal impostors for all 21 skeletons, dithered crossfades and the triangle and draw call budgets."},
  {"title": "Whole-map coverage from both inventories and yard fill", "goal": "forms.json for all 5,897 Waterloo and 15,947 Kitchener records and city-tree-inventory yard trees, classifier run over every Waterloo record, and every placed Norway maple drawn by this item as the map streams."}
]
```

## Acceptance checks

Common setup: run `npm run build` and `npm start`, open `http://localhost:4173/?qa` in Chrome at 1280 × 720, and wait for `document.body` to have class `ready`. Then call `walk.norwayMaple.day('07-15')`, `walk.waterloo.set({minute: 780, sky: 'Clear'})` and `walk.waterloo.tick(true)` (13:00, clear) and `walk.norwayMaple.wind(3, 270)`, unless a check says otherwise. "Player camera at (x, z, yaw, pitch)" means `await walk.go(x, z, yaw, pitch)`, then 40 calls of `walk.step(0.03)`, then `walk.freeze(true)`. Yaw 0 faces north and yaw θ faces the direction (−sin θ, −cos θ) in (east, south). "Recording camera at P looking at Q" means, after freezing, set `walk.chase.camera.position` to P, call `lookAt(Q)` and `walk.render()`; P and Q are (x, y, z) with y up. Line-up trees use the seeds given; inventory trees use their record seed. Wait for the `norway-maple:ready` event before any screenshot. Sizes are read from `walk.norwayMaple.at(x, z)` and must match the stated value within 3%.

1. Milestone 1, player camera. `lineup([{form:'standard',dbh:41,seed:1},{form:'standard',dbh:41,seed:2},{form:'standard',dbh:41,seed:3}])`. Player camera at (1030, 116, −1.571, 0.1). Three trees at L1–L3, each 10.3 m tall with a 9.5 m crown on 2.4 m of clear trunk, each forking into three to five limbs, with visibly different limb layouts. Sky shows through the middle third of a crown only as small flecks.
2. Milestone 1, wide. Same line-up. Recording camera at (1010, 18, 116) looking at (1061, 3, 116). All three crowns are round domes; each crown's width on screen is 0.85 to 1.0 of the whole tree's height on screen.
3. Milestone 1, edge: shade. Same line-up. Recording camera at (1062, ground + 1.6, 116) looking at (1062, ground + 30, 116.1), nearly straight up, where ground is `at(1061, 116).y`. In a central circle with a diameter of half the screen height, pixels with B > 150 and B > R + 30 make up at most 8%.
4. Milestone 1, edge: trunk. Same line-up. Player camera at (1056, 116, −1.571, 0.1), unfreeze and hold W for 2.0 s. The player stops before the trunk: `walk.info().x` stays below 1061 − `at(1061, 116).collider`.
5. Milestone 1, edge: superseded load. Call `lineup` with three trees, then call it again with one tree before `norway-maple:ready` fires. Only the second line-up's one tree appears, and there are no errors in the console.
6. Milestone 2, wide. Line-up of six `standard` trees with diameters 3, 10, 20, 41, 70 and 110 cm and seeds 1–6. Recording camera at (985, 25, 140) looking at (1061, 4, 140). Heights 3.5, 5.5, 7.5, 10.3, 13.5 and 16.5 m; crown diameters 1.6, 3.6, 6.0, 9.5, 12.4 and 15.2 m.
7. Milestone 2, player camera. Same line-up. Player camera at (1058.5, 116, −1.571, 0.05). The 10 cm trunk at L2 is smooth grey-brown. Then player camera at (1057.5, 180, −1.571, 0.05): the 110 cm trunk at L6 shows an interlacing net of ridges with darker furrows and flares at the base.
8. Milestone 2, edge: bad data. `lineup([{form:'standard',dbh:495,seed:1},{form:'standard',dbh:0,seed:2}])`. Both trees report `dbhKind` "missing" and diameter 25 cm, height 8.1 m. `at(1061, 180)` after a line-up with a 110 cm tree reports a mesh radius at 1.3 m of at most the collider radius plus 0.02 m.
9. Milestone 3, player camera. Player camera at (−505, 932.4, 3.007, 0.1) on the north sidewalk of Coleridge Drive. The tree at (−506.97, 947.24), 325 Coleridge Dr, is centred across the street; `at` reports form `standard`, 55 cm, height 10.97 m (measured) and crown 10.1 m. `walk.woods` has no instance there and this item has one trunk and one crown.
10. Milestone 3, wide. Recording camera at (−440, 70, 870) looking at (−510, 6, 948). `count(−510, 948, 150)` returns 26, and every one of those trees is a Norway maple drawn by this item; no generic type 0 instance remains within 0.5 m of any of them.
11. Milestone 3, edge: facade fit. Player camera at (1140, 4.8, −1.306, 0.25) on the sidewalk beside 119 Albert St. The tree at (1150.71, 1.90), beside the house corner on the right, has a crown radius of at most 3.76 m along angle 2.099 rad, and no leaves pass through the facade.
12. Milestone 3, edge: load failure. Block requests matching `/assets/things/tree-norway-maple/` before loading the page, then use the check 10 setup. The trees draw with the generic mesh, one warning is logged and there are no errors. Unblock and call `retry()`: within 10 s the Norway maple meshes appear and `count(−510, 948, 150)` returns 26. `npm test` passes.
13. Milestone 4, player camera. Player camera at (−528, 939.86, 2.175, 0.15). The tree at (−533.88, 943.96), 326 Coleridge Dr, has form `red`; the sunlit pixels of its crown average R > 1.2 × G and the crown reads as deep maroon.
14. Milestone 4, wide. Check 10's recording camera. The trees at 326 Coleridge Dr and at (−475.76, 911.57), 285 Hiawatha Dr, are maroon. Every tree within 150 m of (−510, 948) that `forms.json` marks `red` is maroon and every other is green.
15. Milestone 4, edge: calibration. Run `node tools/things/tree-norway-maple/classify.mjs --calibrate`. It reports at least 95% agreement on 40 hand-labelled trees, including the ten named in References, and lists the ambiguous count. Line-up `{form:'red',dbh:30,seed:7,cultivar:'Schwedleri'}` with player camera at (1040, 100, −1.571, 0.1): on `06-01` the crown is maroon; on `07-15` `at(1061, 100).colour` is #3F5328.
16. Milestone 5, wide. Line-up: `columnar` 15 cm and 30 cm, `columnar-red` 20 cm, `globe` 10, 25 and 45 cm, seeds 1–6. Check 6's recording camera. Sizes: 6.5 m × 2.1 m, 8.8 m × 2.8 m, 5.6 m × 2.8 m, and globes of 2.4 m, 4.5 m and 5.5 m heads on 4.0, 5.8 and 6.7 m trees, each on a 2.0 m stem.
17. Milestone 5, player camera and edge. Same line-up. Player camera at (1045, 132, −1.571, 0.15): the purple columnar at L3 is a dense maroon oval with upright limbs. `forms.json` holds no Waterloo `globe` record.
18. Milestone 6, player camera. Check 9's pose on date `04-28`: 325 Coleridge Dr has bare twigs covered in chartreuse flower clusters and a leaf density of at most 0.05. On `05-10`: small flush-green leaves, density 0.38 ± 0.13 (the range of the ±3-day offset). On `05-29`: full canopy, density 1.
19. Milestone 6, wide and edge. Check 10's camera on `04-28`: the Norway maples form a yellow-green haze and the other trees are unchanged. Edge: set the date to `04-30` at minute 1439 and step through to minute 1 of `05-01`; leaf density never changes by more than 0.02 between frames.
20. Milestone 7, wide. Check 10's camera. `11-01`: the Norway maples in view average colour progress 0.36 ± 0.12 and drop at most 0.08, and none exceeds 0.82 colour or 0.2 drop. `11-12`: average drop 0.5 ± 0.1. `11-28`: all are bare except samaras.
21. Milestone 7, player camera. Check 9's pose on the first day from `10-28` on which `at(−506.97, 947.24).colourProgress` is between 0.5 and 0.65: the outside of the 325 Coleridge crown is yellow while the inside is still mostly green. Line-up `{form:'standard',dbh:41,seed:3,tarSpot:true,samaras:true}` on `08-20` at player camera (1050, 100, −1.571, 0.1): leaves carry one to six black spots with yellow halos, and seed pairs hang in bunches.
22. Milestone 7, edge: winter and reload. Check 9's pose on `12-19` with sky `Snow` at minute 1320: the crown is bare, the frost tint shows, the night darkening applies and the console has no errors. Record `at(−506.97, 947.24)`, reload, and repeat the setup: the result is identical.
23. Milestone 8, player camera. Line-up of one `standard` 41 cm, seed 1, at L1. Player camera at (1040, 100, −1.571, 0.1) with `wind(10, 270)`. Over 10 s the crown top's peak displacement is 0.12 ± 0.03 m and leaves flutter visibly faster than the limbs move. With `wind(0, 270)` the crown top moves less than 0.005 m.
24. Milestone 8, wide: no popping. Player camera as in check 9, then a recording camera starting at (−495, 20, 935) and moving at 5 m/s toward (−247.5, 20, 687.5) for 70 s, always looking at (−507, 8, 947) and rendering every frame; detail levels follow the recording camera's distance. At each detail switch the crown's screen pixel count changes by at most 3% between consecutive frames. The flight view at (−250, 400, 700) looking at (−510, 6, 948) shows the Norway maples as dark round domes with 326 Coleridge maroon.
25. Milestone 8, performance. Check 10's camera with the Norway maples visible and then with `visible(false)`, 300 frames each. The difference is at most 400,000 triangles and 40 draw calls, and the median frame time from `walk.info().ms` rises by at most 2.0 ms.
26. Milestone 9, data. Run `node tools/things/tree-norway-maple/forms.mjs`. `forms.json` holds one record for every existing or active Norway maple in both inventories at their recorded edit dates (5,897 and 15,947 as of 2026-09-16 and 2026-12-08), with form counts matching Coverage for Kitchener, and Waterloo purple share between 3% and 10%. The `Acer platanoides` record with common name "Kentucky Coffeetree" is included and the `Acer rubrum` record named "Maple, norway columnar" is not.
27. Milestone 9, edge of the map. Player camera at (−978, 880, 3.1416, 0.12) in the park off Craigleith Drive, then a recording camera at (−978, 35, 850) looking at (−978, 6, 899). The trees at (−989.92, 896.79) and (−966.19, 902.05), 375 Craigleith Dr, are inside the central half of the frame, are drawn by this item at the same detail level as trees in the middle of the map, and the second is `red`.
28. Milestone 9, wide. Recording camera at (0, 900, 400) looking at (0, 0, 420). `count` over the whole current map equals the number of Norway maples in `data.trees` (409 at this build), and none of them draws with the generic mesh.

## Out of scope

- Fallen leaves, drifts and raking: fallen-leaves and leaf-and-yard-waste. Seed litter: pavement-grime-and-stains. Snow on branches: winter-trees. Blowing leaves: wind-blown-debris.
- Lifted crowns beyond the default clear trunk, wire notches and topping: tree-pruning-and-utility-clearance.
- Stumps and removed or marked trees: tree-stumps-and-removals. Grates, stakes and guards: tree-grates-and-guards.
- Breaking, cutting and burning: destructible-vegetation. Climbing: tree-climbing.
- Self-seeded Norway maple saplings in woodlot edges: tree-buckthorn-and-invasives.
- Placement and yard fill: city-tree-inventory. Date and weather panel: environment-debug-controls. Generator and detail system: tree-framework and level-of-detail.
- Sidewalk heave from roots and grass thinning under dense shade: the ground and sidewalk items.
