# Continuous ground surfaces, milestone 3

All commands run from the source root with Node 24. Use a separate output directory for logs, masks and captures. The map compiler also needs the versions in `tools/things/ground-surfaces/requirements.txt`. Ordinary play and the public copy step only need the generated plans.

```sh
mkdir -p "$OUT"/{assets,frames,compat}
node tools/things/ground-surfaces/build.mjs "$OUT/assets"
node tools/world/findings/spec-ground-surfaces/audit.mjs > "$OUT/inventory.json"
node tools/world/findings/build-ground-surfaces/ledger.mjs > "$OUT/ledger.json"
node tools/things/ground-surfaces/scan.mjs "$OUT/compat" --land
node --test --test-concurrency=1 src/things/ground-surfaces/*.test.mjs
npm run check
node tools/world/findings/build-ground-surfaces/check.mjs "$OUT/frames" 5 3 9
node tools/world/findings/build-ground-surfaces/check.mjs "$OUT/frames" 6 10
node tools/world/findings/build-ground-surfaces/check.mjs "$OUT/frames" 7 8
```

The build reads the installed survey, including incremental changes. The ordered ledger assigns ranks before cutting. It rejects malformed patches, preserves crossing links, and expands measured lines with a maximum round-arc chord error of 1.8 mm. Shapely resolves the priority differences before page assignment. The compiler retains the full ring at page boundaries. A second pass records the missing splits on each adjoining page. The reader checks survey date, key, size and content integrity. Full map and band jobs refresh an installed revision. Pass `--ground-surfaces` to a fresh map job to start one. Quick map jobs omit this step.

The historical masks and cover remain readable in place. The offline scan writes separate 1,540-square categorical masks, two samples of neighbour padding and a 25,690,112-byte cover. It samples the graded mesh after clipping, including the curb returns. At a discontinuity the higher face owns the exact rim. The scan counts a higher hit at an interior centroid and a lower hit at any sample. It compares classes independently. Disputed area sums affected triangles and is an upper bound on their footprints. No exhaustive polygon union proof is implied.

Browser checks use isolated contexts with seed 713, frozen clear midday, Metal and a 1,440 by 900 drawing buffer. Check 3 holds forward and backward for 180 ticks and brakes for 60 at 120 Hz on Ring and Phillip. It reconstructs height directly from the displayed buffer indices. Check 9 forces a WebGL loss and restore, cancels a held request, expires a second one and delivers the retired response during explicit retry. Check 10 renders the other objects for depth, then reads flat triangle IDs and 24-bit depth at every pixel. It compares each winning top face with a double precision ray through that pixel centre. Raster edge hits falling outside the exact mathematical triangle are included in the raw counts and separated in the interior counts. Check 7 reads final lit pixels for both orders of the flight sweep. Check 8 times only warmed renders through synchronous pixel readback.

The [Waterloo imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) spring 2026 layer 44 and summer 2025 layer 43 show the Tatham walk and planted fork. The [university photographs](https://uwaterloo.ca/indigenous/community/indigenous-spaces-campus/two-row-path) show grey margins, warm block courses and a sharp lawn edge. The game has cooler light, straighter turf and less wear. The close renders retain the arrow, lamps, sign and paver courses. The overhead view shows angular corners at the lawn patches. No obvious false signage, stretched textures, clipped shoes or open seams were visible on the two walked sections.
