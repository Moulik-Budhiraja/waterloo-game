# Waterloo offline level-of-detail investigation

Base e2c2e2fd, December 29. The working files are in the existing build-art-reference-set-m1/t3/source-asBf5h directory. The cumulative patch, recovery scripts and evidence reside beside this report. No board action or release was performed. No new asset build was made. The numeric performance targets were met in this harness. The visual flight target remains open.

## Paired performance

Linux Chromium on AMD Radeon Graphics (Renoir) under ANGLE gl-egl. Touch is a browser profile on this GPU. Game high quality, desktop 1440 × 900 and touch 624 × 1350. Fresh context and process per launch, simulated clock and seed 37, gameplay frozen. At W each draw synchronously read one pixel. Launch value is sorted sample 11 of 21. Mode value is the median of three alternating paired launches. Full requests original model and survey payloads and bypasses the downstream draw adapters. The current-game comparison compiles the original e2c2e2fd sources in memory.

| Profile and mode | W launch medians in ms | Median | Calls | Triangles | Total encoded bytes | GLB/PNG/WebP/BIN bytes |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Desktop current | 199 / 199 / 200 | 199 | 417 | 2,433,556 | 47,118,639 | 35,115,608 |
| Desktop full | 203 / 200 / 302 | 203 | 510 | 4,175,599 | 48,195,553 | 36,176,207 |
| Desktop automatic | 182 / 185 / 177 | 182 | 263 | 1,379,149 | 45,462,817 | 34,416,618 |
| Touch current | 134 / 135 / 136 | 135 | 328 | 1,813,687 | 47,115,067 | 35,112,036 |
| Touch full | 140 / 140 / 139 | 140 | 412 | 3,741,745 | 48,191,981 | 36,172,635 |
| Touch automatic | 124 / 124 / 131 | 124 | 222 | 1,074,394 | 45,459,245 | 34,413,046 |

Automatic reduces W time by 10.35% desktop and 11.43% touch versus full. It reduces total cold transfer by 5.67% on both. Against the unchanged game the reductions are 8.54% and 8.15% in time and 3.51% in transfer on both. All repeated W views had the same image with zero extra transfer. Each launch matched browser response lengths. The nominal timing gate does not establish moving gameplay performance. The complete walking shadow texture is reused only when the light, target and all supported visible caster inputs compare equal. Active animations, a changed bone or moving plants can require the entire shadow pass. No second shadow map is allocated. The untimed pass breakdown follows the repeated W draw. Renderer resource counts are available, but peak GPU resident bytes were not measured.

Desktop pairs one and two matched exactly at all five captures. Third desktop full had a different image in each view, 575 geometries and 110 textures at W versus 565 and 108 in the other full runs. Its 302 ms remains in the data. The reason is unresolved. All three touch pairs matched each other at every view. The prior game's touch overhead F image differed from both patched modes.

## Streaming and memory

On the first Arts Quad to Student Life Centre move, 7 retired textures remained reachable alongside their images while the corresponding world pages were still present. After the fix, none survived four forced collections on any of the three legs. The initial 16,601,200 pixels represent 63.33 MiB at RGBA8. Actual system and GPU memory savings are unmeasured. The real route released all 23,620,688 bytes of monitored geometry backing arrays before and after. A separate synthetic staged-provider test reproduced retained geometry, faces and texture links, with all five tracked objects released after the fix.

The two consumers use a single verified 166,450-byte terrain grid per visible staging generation. The optional survey wire format recovers every original byte before checking the original SHA-256. Its measured Brotli q5 size falls from 1,640,762 to 941,772 bytes. The new shared record transport reconstructs 112 of 141 original pages byte for byte. The other 29 keep their original format. Compatibility payloads remain in the pack. The tradeoff is 88 more cold requests and 28,161,886 extra raw bytes of optional binary and record payloads in a future build, excluding small metadata. Production network latency and packing still need verification.

Dana Porter constructs its full eight-stop stack (1, 2, 3, 6, 7, 8, 9, 10) before visibility filters the layers. No interior scheduling change was made. Open galleries, shared collision, elevator access and stairs depend on those layers. Any split needs an explicit readiness boundary.

## Flight and scope

The original 60-frame held flight reproduced the previous 33 failures. The first three departure frames also differed on a second automatic draw, with maximum channel deltas 60, 61 and 8. A ray at the worst point hit the court mirror at 15.87 m. Refreshing the peer mirror from its current virtual camera eliminated the temporal mismatch. Independently toggling the entrance adapter isolated an additional 21 erroneous channels on descent under the expanded reference. Merging only contiguous opaque door draws preserves equal-depth ordering. The vertical handover uses the real visible terrain footprint, a 45 m elevation allowance and a 15 m guard, with the original fade width.

| Held flight | Ground failures | Blend failures | Overview failures | Total | Worst channel delta | Hold |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop before | 3 / 30 | 2 / 2 | 28 / 28 | 33 / 60 | 200 | 2,825 ms |
| Desktop after | 0 / 32 | 2 / 2 | 26 / 26 | 28 / 60 | 200 | 2,822 ms |
| Touch after | 0 / 31 | 3 / 3 | 26 / 26 | 29 / 60 | 213 | 2,830 ms |

Final failures span zero-based frames 15–42 desktop and 15–43 touch. Both final runs had exact alpha, one publication, no early descent, no white frame, no residual overlay and landing (17.65, 5.690500, 66.70) after an apex at 443.137677 m. No touch flight baseline was available. The held route was rerun here. Rejection, late cancellation and reduced motion were not rerun.

The far overview is still painted. At 443.14 m the camera sees beyond the resident terrain. The recorded reference draws the live resident street at identical matrices and is incomplete outside that area. Forcing the ground everywhere would expose missing pages. Replacing that leg needs an independently populated moving full-detail footprint, geometry and lighting across streamed transitions. Neither a painted self-reference nor a relaxed image tolerance was used. The complete inventory, per-subject masks, physical phone, Metal, full build and production serving remain unverified.

## Evidence

Read offline-results.json for raw timing arrays, hash comparisons, transfer totals, frame indices and memory summaries. Per-launch *-W.json includes every selected level and *-cold.json includes every served body. See offline-notes.md for the order of experiments, offline-tests for the focused command, and offline-save for private-index patch creation and verification in both directions. Browser scripts generate the JS bundle in memory and serve existing assets in place. The harness checks five source surveys against the existing d14c1841 world pack, creates optional transport and placement metadata in memory, and applies Brotli q5 consistently.

## Final verification

The 118 focused tests selected by offline-tests passed, as did npm run check. Two older integration tests that generate a full world pack or copy assets were intentionally excluded. The offline-verify.log records clean whitespace, a private-index apply check against the base and a reverse check against the existing working files. The report and evidence are offline only.

## Additional reproducibility checks

The fourth desktop pair measured 294 and 175 ms. Full again used 575 geometries and 110 textures, with a third distinct image hash. Automatic matched the original automatic captures. These results are supplementary and do not replace any of the first three pairs. Across the two visually matched desktop pairs, both timings separately clear 5% (203 to 182 and 200 to 185 ms). Launch-dependent full-mode images still prevent a visual pass. The additional touch session compared actual RGBA buffers for automatic and forced-full C/W/F, plus repeated draws of each mode. The maximum difference was zero throughout.

The additional desktop comparison also returned zero maximum RGBA differences for automatic, forced full, and repeat draws at all three poses. That automatic session reproduced the fourth full session's C, W and F hashes. The alternate rendering state can therefore occur in either mode. These same-session comparisons do not resolve why a different state was present on separate launches.

In this supplementary state the automatic comparison session recorded 283 ms at W with 575 geometries and 110 textures. Full4 measured 294 ms with the same counts. That difference is only 3.74%. The comparison session includes extra image checks and is outside the preselected paired set. A repeatable setup for both resource states is needed before claiming a general speedup.
