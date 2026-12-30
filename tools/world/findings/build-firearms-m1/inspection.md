# Exterior prop inspection, 26 December 2026

These are solid, nonfunctional visual shells. Nothing is issued or placed in the live city. The loopback inspection registers with the world host and stages one model at a time. No firing, pickup or manufacture is implemented by this milestone.

## Reproduction

From source, with Node 24 and Blender 5.3.1, use separate empty output directories outside source. The recipe writer is needed only after changing the shared silhouettes or exporter. The publish driver invokes the asset pipeline twice per model and installs only checked sets.

```sh
python3 tools/things/firearms/studio.py
node tools/things/firearms/publish.mjs ../catalogue
node --test src/things/firearms/catalogue.test.mjs
npm run check
node tools/things/firearms/check.mjs --case 1 --out ../inspection
node tools/things/firearms/check.mjs --case 2 --close --out ../comparison
blender --background --factory-startup --python-exit-code 1 --python tools/things/firearms/provisional.py -- ../turns campus-bench ridge field club duty watch compact
```

The driver also accepts `--root` for a prebuilt local view and `--only ridge,field` for a batch. Compare the white subject coverage separately from the complete game framebuffer. No candidate is eligible by default. The low levels retain named part nodes, with the first owning the shared draw and the exported vertex attribute `_PIECE` indexing the manifest's part order. Use the filtered assembly cost after detachment. The raw shared primitive cost is for the complete batch.

## Reference and initial run history

The [Ontario SIU report from 8 March 2024](https://www.siu.on.ca/en/directors_report_details.php?drid=3741) supports the duty category. The [hunting exterior](https://ruger.com/products/americanRifleGenII/specSheets/46930.html) has a mottled green body, raised dark cheek and gold-toned front. The prop simplifies the planes and uses the specified dark finish. The [sport exterior](https://ruger.com/products/1022Standard/specSheets/1103.html) has a continuous rounded hardwood outline. The prop keeps the lighter colour but has more angular edges. Both manufacturer sheets were undated when accessed on 26 December. The stock proportions, inferred proxies and measurements follow design/specs/firearms.md. The regional reference attached to the unbranded auxiliary models indicates context only. Their dimensions are game choices.

On the original 26 December run, both clean exports matched on Linux x64 using Blender 5.3.1 build 6dba84d904e6. Decoding all 75 files passed the pipeline budget, normal, shell, dimension and socket checks. Measured lengths were 1098.55, 1155.70, 939.80, 189, 800 and 185 mm to two decimals. All six complete L0 assemblies used four draws each and 364, 524, 360, 404, 552 and 412 triangles in that order. No new texture maps. The game reported two shared compressed arrays totalling 6,991,040 bytes.

The ordinary review refused the missing approved campus-bench entry. The item-local rig driver selects opposing sides of the standard turn and the bench's front without granting approval.

The stock view build lacked campus directory b004b98473238e274e4bea2c486fdd81141eb65db29733572ddd06d442dad96f. The game inspection used this changed source and a locally regenerated and verified registry in output only. Localization separately reported an unclassified writer at hobby-and-sports-gear-home/activity.ts line 21. No stock build or release pass is claimed.

In the game, the Arts Quad support was dry and unblocked at ground elevation 5.69049978 m. Bench 0 remained at (15.870719, 5.667895, 67.828737). Recorded 32 states including the five empty recesses, both open cases, key and tokens in chase, wide, flight, restored chase and close. The integral field piece refused removal. The first close run showed backpack overlap on long silhouettes and poor readability of metallic tokens. The inspection camera was moved upward and the tokens given a plastic finish.


## 29 December Linux retry

The unmodified view bundler passed against the current campus registry and localization inventory. No substitute registry or historical image is needed. On a machine without branded Chrome, set `FIREARMS_BROWSER=chromium` to use Playwright's Chromium. The optional `--gl` and `--vulkan` flags select the ANGLE backend. The driver records the renderer with the court, rejects shader failures, checks stalled replacement before the sweep and saves a full and reduced frame for the first qualifying reduction.

On the GTX 1650 with OpenGL, the world MeshLambertMaterial fragment shader raised C5041. Flight showed missing ground despite a nonempty subject mask and a maximum RGB difference of one for ridge at L1. Reject that run. Leave every reduced level ineligible until the complete comparison passes on a working renderer.
