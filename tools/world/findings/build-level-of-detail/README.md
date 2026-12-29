# City detail, milestone 3

Measured on the 467d62d0 shared build with this change, 29 December 2026. Linux Chromium used ANGLE gl-egl on AMD Renoir, 32 fragment texture units. These are host measurements, including the touch emulation. Metal and physical phone performance are unknown. Both profiles accepted the strict warm draw after the terrain shader fix. The Arts start was dry and unblocked at 5.690500 m, with 40 furniture items and both required pools.

## Reproduction

Run `node tools/things/level-of-detail/check.mjs --case 5 --out /absolute/new/directory` with DISPLAY=:0 and Playwright Chromium installed. Use separate fresh directories for cases 6 and 7. For these measurements the same staged view build was reused between launches. Each launch has an empty Chromium profile. The weather fixture is intercepted before the network. The meter counts the other encoded response bodies before browser decompression and checks successful lengths. See [Resource Timing](https://www.w3.org/TR/resource-timing/). Timings fence the final framebuffer with one pixel. The W JSON records all 21 samples and each registered level. Renderer memory counters count resources, not resident bytes.

The current shoulder camera is saved separately from the original centred C, which uses the chase collision solver with the shoulder offset temporarily unbound. Normal eyes were (20.091504, 9.511500, 63.092834) and (20.792150, 10.001595, 62.598986). Both centred eyes met the original 1 mm tolerance. High quality gave the specified 1440 × 900 and 624 × 1350 buffers.

## Qualification

Run `node tools/things/level-of-detail/pack.mjs` to regenerate the lossless transports. The 27 GLBs total 15,185,888 bytes raw and 2,350,414 packed. Staged Brotli transfers for the same models were 3,348,977 and 2,288,378 bytes. The decoder checks the original digest before parsing and falls back to GLB on failure. No mesh or material was reauthored.

The independent scan found 4,855 GLBs, 60 digest-verified compatibility files and 843 validated manifest variants with zero rejected manifests. Of those variants 402 offered a smaller triangle count somewhere. This does not qualify any view. The tree survey test checked both crown and shadow transforms against 16,191 active rows. The live family comparison restores one family at a time and measures renderer counts and pixel errors. No unproven substitution is enabled by a manifest count.

## Flight

Engineering was dry at 6.002 m on level 1. The aperture decisions were idle, prepare, prepare and required. From there the independent desktop flight reached 443.137677 m in three pulls, held for 2,821 ms before release and descended in three steps. Across 60 presentations there was no white frame or early descent. One publication, no remaining overlay, landing (17.65, 5.690500, 66.70).

The image gate failed. The observer saves the live view and projection, then forces full street detail at that same camera and draws the ground pass. 33 of 60 frames exceeded one channel unit. All 28 sheet-only and both blended presentations differed, with a peak difference of 200. Even without sheet blending the first three departure frames differed by 60, 61 and 8 at heights 7.91, 10.29 and 13.56 m. The other 27 ground-only frames stayed within one. Reproduce with the hold trace and the first failing ground PNG. This comparison only sees the resident ground scene and does not reconstruct every distant page. It cannot attribute the first three discrepancies to geometry alone. Do not use the painted sheet or this partial reference as evidence for new qualifications.

Rejection and late completion each returned to Engineering at (153.918781, 6.002, −369.626498) with no overlay after 40 frames. The cancelled batch was disposed once and never published. Retry landed after 60 presentations. Reduced motion landed at the same point in zero presentations. Desktop entrance views at 30, 10 and 60 m showed the canopy, glass entrance and parked cars. Contact sheets show the turn above the roof and the transition to a flatter overhead sheet, with the striped path and avatar visible on return. The touch flight was not completed.

## Submitted geometry

At W the desktop eye submitted 517 calls and 4,175,614 triangles at full detail, 517 and 3,986,828 automatically. The touch eye submitted 412 and 3,660,237 versus 412 and 3,490,127. Restoring one family at a time gave these triangle savings, with maximum channel error 0 at W.

| Family | Desktop | Touch |
| --- | ---: | ---: |
| People | 111384 | 165840 |
| Ground | 76288 | 1024 |
| Trees | 952 | 2792 |
| Props | 162 | 454 |
| Buildings | 0 | 0 |

The desktop F pair differed by at most one channel unit, including the independent cold runs. Touch C/W/F and desktop C/W matched byte for byte in the first pair. A selected level alone does not count as a reduction. The source coverage scan and isolated previews check page integrity, not every state of every instance.

## Cold launches

Supplementary elevated facade probes (desktop then touch) measured 5283 triangles, max channel delta 0 and 20992 triangles, max channel delta 0. The initial low touch probe intersected another structure and was excluded. The replacement camera is at (33.933945, 35, 176.598907). Both profiles checked 141 pages and separately caught a missing and duplicate key. No exhaustive instance and transition inventory or unchanged-game timing baseline is claimed.

desktop full 442/435/442 ms, automatic 443/439/440 ms. Medians 442 to 440 ms. Identical zero-transfer repeats 6/6.

| Pair | Mode | Median ms | Encoded bytes | Asset bytes | W sample times in ms |
| --- | --- | ---: | ---: | ---: | --- |
| a | full | 442 | 41961329 | 30497628 | 1017, 444, 442, 447, 444, 437, 437, 447, 442, 436, 451, 447, 439, 450, 445, 439, 441, 439, 438, 437, 442 |
| a | auto | 443 | 40900730 | 29437029 | 952, 435, 439, 441, 445, 442, 440, 445, 441, 443, 436, 443, 444, 443, 446, 443, 439, 440, 448, 447, 436 |
| b | full | 435 | 41961329 | 30497628 | 983, 432, 432, 440, 438, 430, 428, 437, 436, 445, 430, 426, 432, 436, 435, 450, 437, 424, 440, 428, 431 |
| b | auto | 439 | 40900730 | 29437029 | 987, 472, 432, 431, 455, 433, 424, 431, 432, 456, 428, 431, 442, 444, 455, 437, 444, 439, 444, 462, 429 |
| c | full | 442 | 41961329 | 30497628 | 970, 444, 446, 445, 450, 436, 440, 442, 453, 439, 440, 453, 437, 440, 441, 447, 434, 440, 450, 452, 440 |
| c | auto | 440 | 40900730 | 29437029 | 984, 453, 440, 440, 447, 428, 440, 443, 429, 438, 440, 456, 435, 442, 460, 436, 448, 436, 439, 442, 432 |

Automatic W selections in pair A, grouped by area, owner and part. All listed instances used L1. All other registered instances remained at L0.

- 0_0 / person / body — 100055, 100056, 100059, 580, 100057, 100058, 100065, 100066, 575, 100005, 100006
- -1_0 / person / body — 427, 408, 426
- -2_0 / ground / body — -2_0
- 0_0 / arts / TableTimber — 1, 4, 7, 11, 14, 17, 20, 23, 32
- 0_0 / tree / bark — 3344, 3341

phone full 260/250/260 ms, automatic 256/258/260 ms. Medians 260 to 258 ms. Identical zero-transfer repeats 6/6.

| Pair | Mode | Median ms | Encoded bytes | Asset bytes | W sample times in ms |
| --- | --- | ---: | ---: | ---: | --- |
| a | full | 260 | 41957757 | 30494056 | 387, 269, 258, 262, 258, 260, 255, 265, 256, 259, 264, 251, 260, 254, 261, 254, 268, 261, 280, 255, 269 |
| a | auto | 256 | 40897158 | 29433457 | 519, 259, 256, 279, 257, 256, 253, 252, 271, 260, 249, 271, 252, 268, 253, 250, 256, 262, 244, 250, 240 |
| b | full | 250 | 41957757 | 30494056 | 484, 250, 248, 243, 242, 241, 301, 258, 252, 292, 296, 287, 272, 268, 246, 248, 244, 248, 240, 240, 294 |
| b | auto | 258 | 40897158 | 29433457 | 377, 263, 254, 261, 260, 260, 254, 270, 258, 299, 258, 252, 268, 254, 268, 257, 251, 258, 254, 261, 254 |
| c | full | 260 | 41957757 | 30494056 | 392, 271, 257, 298, 262, 252, 260, 253, 266, 255, 275, 256, 295, 257, 253, 278, 260, 252, 273, 255, 250 |
| c | auto | 260 | 40897158 | 29433457 | 276, 262, 266, 260, 263, 260, 253, 251, 259, 279, 255, 263, 255, 284, 258, 288, 259, 277, 258, 291, 259 |

Automatic W selections in pair A, grouped by area, owner and part. All listed instances used L1. All other registered instances remained at L0.

- -1_0 / prop / body — -255
- 0_0 / person / body — 100055, 100056, 100059, 100057, 100058, 100065, 100066, 585, 100062, 100061, 579, 578, 580, 575, 100005, 100006
- -1_1 / ground / body — -1_1
- 0_0 / arts / TableTimber — 1, 4, 7, 11, 14, 17, 20, 23, 32
- -1_0 / person / body — 931, 565, 426, 427, 408
- 0_0 / tree / bark — 3344, 6132, 3348, 3346, 7331, 3341, 7147, 6545
- -1_0 / tree / bark — 11526, 9250

All twelve cold launches repeated W without additional body bytes or pixel changes. The first two desktop F comparisons differed by one unit. All other paired C/W/F PNGs matched. Desktop timing improved 0.45% and touch 0.77%. Total encoded bytes fell 2.53% on both profiles. Both 5% gates failed on each profile. The initial full launches repeated W immediately, while later launches visited F and returned to C before repeating W. The coverage launch on touch ran its family diagnostics only after the timed samples. The first desktop automatic launch used the flight harness after the timed sequence. The focused suite passed 26 tests and TypeScript passed.
