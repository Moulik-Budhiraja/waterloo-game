# Engineering ground masks · 18 December 2026

The gutter mismatch reaches the framebuffer at both reported points. I see small patches of changed pixels within existing material transitions. I could not pick out a continuous line following either tile boundary in the unamplified views. The larger diagonal paving edges and green fringe remain in the owner version. The experiment gives no reason to reshape those edges or alter any game files.

## Replay

From the project root with Node 24, project dependencies and the Chromium executable for playwright-core installed, run

```sh
f=tools/world/findings/engineering-ground-mask-evidence
out=$(mktemp -d)
node "$f/audit.mjs" > "$out/raw.json"
node "$f/replay.mjs" "$out"
node "$f/measure.mjs" "$out"
node --test --test-concurrency=1 tests/e3-returns.test.mjs tests/terrain.test.mjs tests/engineering.test.mjs
```

The server binds ephemeral loopback, bundles src/main.ts in memory and serves public assets. The QA hook freezes simulation after startup. The date is 4 June 2026, 12:40 Toronto time, overcast. No HUD is composited into the canvas. Physics, buildings, pedestrians, grass, camera collision, shadows, MSAA, terrain shader, filtering and final lens pass remain active. Different runs may freeze slightly different poses or lighting. Only compare frames within the same group.

The recorded summary.json includes the tile and cover hashes, camera positions, arm lengths, angles of view, world targets, screen projections, counts and walking results. Regenerating produces full results.json (including screen polygons and peak locations), audit.json (including every changed gutter coordinate and owner RGBA), walks.json (x,y,z,cover,blocked at each tick), lossless PNGs and annotated JPEGs. File names ending in plus approach in increasing x or z, minus in decreasing x or z. The extra cutaway view looks north at the Davis wall.

## Reading the measurements

* Audit the four columns straddling x=0 over z in [−300,−100) and four rows across z=−256 over x in [−100,100), at six texels per metre. At each centre on the seam, average the innermost pair separately on each tile. The 92 and 130 unequal pairs include 26 and 37 alpha differences. This source has four more row mismatches than the brief. Both a raw PNG decode and an independent canvas check found 130. Earlier tile bytes were unavailable to establish why.
* Map each global texel to its interior with floor division by 1536, including negative indices. Compare all four copies of each of the 16 shared corner samples. The corner already agrees. Replacing just the 222 unequal gutters in memory removes all mismatches. The x=256 control over the same z interval keeps its original 152 differences across 4,800 pairs. Its highest red delta is behind near-zero alpha. It is a byte control only.
* All 9,437,184 interior texels stay identical. Apply the tools/cover.mjs centre classifier to both interiors and compare all 1,048,576 half-metre cells with Ground.surface. The shader's .483 alpha threshold is distinct from the cover threshold of 185. Neither side disagrees on discard at any of the 2,400 base-level seam centres.
* For each pose read the actual WebGL mask bytes and verify the owner samples against the raw decode. Recover top-down coordinates using the upload flip. Use the same GPU texture objects for A, repeat A, B with owner gutters, the deliberate RGB gutter change over 19 texels, and the alpha-only owner change. Rebuild mipmaps after each upload and restore originals. No shader is substituted. GL 9987/9729 correspond to linear mipmap linear and linear. Anisotropy was 4 on Apple M3 Pro via ANGLE Metal. The footprint values estimate the projected minor and major axes in pixels per texel from one-texel finite differences. These indicate minification, not exact hardware LOD or tap counts.
* Project the four terrain corners of each 2 m strip into screen space. Count pixel centres inside each quadrilateral. The seam band is ±0.20 m and the flanks are 0.60–1.00 m out on each side. The small centre square is 7 cm across. Centre arrays give total, owner-changed and positive-control-changed pixels. Flanks give the two totals then their changed counts. The metric is the largest absolute RGB channel difference per pixel on the final 8-bit canvas. ge3 counts changes of at least three levels for scale, with no assumption about visual thresholds. The plates use matching nearest-neighbour crops. Only the amber difference panel amplifies the result. Use original PNGs for judgement.
* Each walking pair starts 1.5 m before the boundary facing across it. Hold W for 72 updates at 36 Hz, release, and compare all 73 samples with and without the temporary GPU edits. These are in-game movement and surface codes, without a claim about real accessibility or audible footsteps.

## Pavement context

The City of Waterloo [spring 2026](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536974,4813250,537114,4813390&bboxSR=26917&imageSR=26917&size=1400,1400&layers=show:44&format=jpg&f=image) and [summer 2025](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536974,4813250,537114,4813390&bboxSR=26917&imageSR=26917&size=1400,1400&layers=show:43&format=jpg&f=image) 10 cm images show the diagonal paved lane south of Davis and the parking bays and lawn on the west. Use tools/elevation.mjs coordinates projected to EPSG:26917. Approximate easting/northing are (537043.85,4813330.33) and (537005.91,4813367.18). Shadow and registration uncertainty preclude matching individual texels or certifying the simulated material colours. The imagery provides layout context only.

## Observations on shared base 070bda19

| Target (east, south in metres) | Near peak | Oblique peak | Interpretation |
| --- | ---: | ---: | --- |
| Edge (0, −218.916667) | 4 | 2 | Exposed where asphalt meets lighter paving |
| Verge (−37.75, −256) | 3 | 2 | Exposed beside the parking markings |
| Road (0, −215.5) | 0 | 0 | Exposed, continuous asphalt across the tile split |
| Walk (90, −256) | 2 | 2 | A second exposed material edge |

The two peaks in each column summarize both approaches in 8-bit levels. Near camera ranges were 4.6–4.9 m. Oblique ranges were about 10.2 m except for the shortened 6.1 m reverse walk view. The 31.3 m grazing Edge view projects a mask texel to about 0.09 by 3.09 pixels and the entire seam band covers only 14 pixel centres. The owner peak there is one level. No samples land in the 7 cm centre square at that range.

All 19 repeated full frames and alpha-only full frames matched their baselines exactly. Both comparison flanks matched in every view. The deliberate gutter change reached both reported centres from both directions, while the same Edge point behind the avatar gave zero centre response. At (0, −230.416667), the wall and cutaway hide the centre while some adjacent grass still responds. All eight paired walks advanced 2.21 m beyond the split without blocking. This is a pose-specific assessment. It does not measure every possible view of the 400 m of boundaries, a hardware tap sequence or a human detection threshold.
