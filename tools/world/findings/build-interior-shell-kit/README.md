# Interior shell kit, milestone 3

## Reproduce

Run from the source root with Node 24, Blender 5.3.1 and Chrome on macOS. Use an output directory outside source. Each numbered case gets a fresh muted browser with the same seed, clock, 1440 × 900 viewport and neutral player controls. The game stays frozen while drawing a pair.

```sh
node --test --test-concurrency=1 src/things/interior-shell-kit/*.test.mjs
for stock in era0 era1 era2 era3 joinery
do
  node tools/things/asset-pipeline/asset.mjs check interior-shell-kit/$stock --out ../stock/$stock
done
node tools/things/interior-shell-kit/check.mjs --case 8,9,10 --out ../evidence
npm run check
```

## Room owners

The feature service exposes the explicit bill API and the following new entry points.

* `inventory(seed)` reads the full flight survey on demand. The resident block array changes with travel. A candidate gets a deterministic finish record without any invented rooms, plan geometry or leaf. The room list contains only incoming registrations and reports coverage per assignment. The unmounted game had no requests from a layout or entry owner.
* `planRooms(requests)` resolves each request, checks both faces and the clear frame, and rejects duplicate shared walls, floors, ceilings and owners. Each request is an edge in its finished face basis. Assign each complete horizontal region once under the owning room. Use shared edge and neighbour IDs for a partition. The lexically earlier room owns it. Supply back and backCover for a different reverse lining.
* `request(requests, providerForBill, signal)` uses the same openShell path as the individual bill API. Wait for ready before entry. Keep handles for pose, contact, repair and sparse snapshots. Release on eviction or abort the lifetime signal. Request a visible neighbour before entry to keep the view through glass. Legacy room owners keep their existing geometry and doors.
* Supply year for construction and finishYear for renovation. Provide use and the shop flag for exceptions. Saved alterations override dated evidence, then request and palette choices. A runIds entry can share the finish draw across edges. The per-run wear record separates wall, back, floor, ceiling, trim and door. No opening produces zero leaves. An explicit bill can still request the earlier empty frame.
* `prepareLevel` builds and compiles a candidate off screen from the checked stock. `qualify` takes the measured physical extent, nonempty identical coverage and maximum channel delta for the current generation and revision. Use a view signature specific to the tested device, pose, illumination and glazing. `selectLevel` uses the shared projection and detail policy. Without matching evidence it keeps L0. Any edit invalidates the proof. Contacts, attached parts and rays always use the full bill.

## Interpreting the measurements

Case 8 compares the exact map and shop IDs with the independent campus JSON query. It reverses enumeration, reloads the source, resolves all 4,608 complete stock plans and sweeps the automatic choices. The Waterloo and Kitchener keys refer to temporary plans at the same local test origin. Repeated room reads check the clipped polygon union in square metres. Where a tee supports a lay-in panel the projected overlap is intentional. Overlap on the same plane fails. A second assignment to the active Zaika room must fail before registration.

Case 9 compares full canvas pixels, including scene shadows, with a separate binary pass for the isolated kit. The two QA panes are 4 mm thick with a chosen 12 mm air space. The aperture stencils the coverage read. The approved Roy Street bay was unavailable. Near views reject reductions when the bevels, trim, shadows or silhouette change. The graded automatic pass runs after the proposals. The reverse pass reuses the same evidence. A false mask, an empty mask, a stale revision or a three-unit difference must fail.

Case 10 independently qualifies levels on the timed instance, then alternates hidden and visible draws of one resident bay, reversing the order every pair. It reports a nonzero exit for a single-bay timing miss. S measures both sides with the original shop alone and requires zero added calls, triangles and texture allocations. Timings include a one-pixel synchronous readback. They measure draw cost on the test machine, excluding load, fitting, compilation and contact replacement. Stress forces all 56 copies for submission counts only. It intercepts renderer submissions across passes, before any counter reset, and charges every occurrence even when the geometry and materials are shared. The second pass uses a breach through both faces. The two material arrays already belong to the renderer.

The game supplies the feature host, capture harness, rendering, shared materials, stock loader, level policy, survey and legacy shop. The acceptance bay uses an isolated PhysicsService and resolved owner snapshots. The QA doses, occupied boxes, markers and releases exercise the provider boundary. Live layout generation, entry, handling, damage resolution, debris, storage and playback are separate responsibilities.

## Reference comparison on 20 December 2026

* The [Lower Doon assessment, 30 September 2019, p. 68](https://www.kitchener.ca/media/5ssaszqu/dsd_plan_full_report_lower_doon_chl.pdf#page=68) attributes high baseboards and grained studio door surrounds to the Ontario Heritage Trust. The shaded early bay shows a tall brown base ending against the casing and grain at the door. The 184 mm height, species and choice probabilities come from the kit. The assessment gives no citywide distribution.
* The [Carrick schedule, file dated 10 July 2024, p. 3](https://downloads.ctfassets.net/ylnav6grra5f/4dpVmFWltlrGNVdyBdWSpQ/04593dd4be095eae794509df4588fa90/TheCarrick_Features_Finishes-July10_2024-.pdf#page=3) specifies luxury vinyl tile in the foyer, kitchen and living space with ceramic bathroom tile. The kit uses a plank pitch for vinyl. Its forced 2010 shop has concrete, a shorter 114 mm base and painted wood. Neither furnished test bay represents the documented property. [Strata Waterloo, copyright 2023](https://stratawaterloo.ca/features-and-finish.php) describes levers, smooth ceilings and solid doors. The stock test has a lever and a suspended ceiling, with a hollow alternative for the [compact hardboard slab](https://www.homedepot.ca/product/1000174088).
* The [NRC control wall, 9 November 2023](https://nrc.canada.ca/en/certifications-evaluations-standards/canadian-construction-materials-centre/ccmc-publications/document.html?id=13637-R&type=cert&wbdisable=false) gives 12.7 mm board on 38 × 89 mm studs at 406 mm centres. The kit uses 406.4 mm pitch. The [Armstrong 922 and 928 sheet](https://direct-www.armstrongceilings.com/content/dam/armstrongceilings/residential/data-sheets/data-sheet-fine-fissured.pdf#page=2) corroborates the rectangular and square modules. The original link failed, so this is the manufacturer's alternate host.
* The five existing Blender recipes reproduced the shipped files on two builds. Nineteen standard rig views sampled the bench, four L0 profile sets and front, side and reverse joinery at all three levels. The neutral rig makes the light paint nearly white. The scene shows the shaded relief and dark gap below the leaf more clearly. The bench checks scale and lighting only. The approved bay comparison is outstanding.

## M1 Air results on 20 December 2026

The map query, 4,608 explicit plans, 3,700 forced buckets and the two additional unlisted requests matched. Both mounted stock faces covered 7.15025664 m² each. The horizontal assignments covered 8.91869184 m² each. No surveyed owner supplied a live new layout. See [measurements](measurements.json) for exact map and selection digests, clipped areas, automatic and proposed levels, per-pass counts and raw paired samples.

All 39 automatic comparisons matched binary coverage. The largest channel difference was 2/255. The chase, wide, rain and glazed views kept L0. F1 used L1 at 193 pixels. F2 and F3 used L2 at 45 and 17 pixels. At the next pixel the tested proposal gave way to full detail. The three states and the return trip all used the same levels.

Removing shared internal faces cut the intact colour submission from 12,152 to 5,476 triangles. Keeping intact fragments free of discard and submitting the opaque layer early helps depth rejection. The full-detail preflight showed wide 181/200 ms hidden and 181/195 ms visible, with an F2 p95 miss of 62 ms. A qualified flight uses 4 calls across passes instead of 18. The table shows changes in milliseconds, median/p95, for three independent case 10 runs. Each entry uses its own 20 samples per side. A positive number means the mounted draw took longer.

| View | Run 1 | Run 2 | Run 3 |
| --- | ---: | ---: | ---: |
| C | -13/-16 | -5/+274 | -8/+8 |
| W | +2/-7 | +9/+388 | -78/-34 |
| F1 | 0/+2 | 0/+3 | +1/+5 |
| F2 | 0/0 | +1/0 | +2/-109 |
| F3 | +1/+11 | -1/-7 | +5/-6 |
| R | -30/-104 | -34/-21 | -29/-52 |
| S | -263/+570 | -1/-78 | +140/+35 |

The single-bay allowance is +2/+4 ms. Views over that limit by run are listed below.

* Run 1 F3
* Run 2 C, W
* Run 3 C, F1, F3

S was the same unmodified shop on both sides, with zero added calls, triangles or textures. Its spread illustrates background variability on this shared 8 GB machine. These timings cannot establish performance on Ralph. No outliers were removed.

In the 56-bay forced submission test, colour and combined calls/triangles were 168/163,936 and 336/327,872 intact, then 176/180,768 and 352/361,536 breached. Two shared compressed arrays peaked at 6,991,040 bytes with no private textures. The kit released every binding, shape, node, group and its material owner. Remaining material users belonged to the scene.
