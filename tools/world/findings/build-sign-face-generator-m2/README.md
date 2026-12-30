# Sign sheeting and wear, 19 December 2026

Reproduce with [cases 4 and 5 and the night recording](../../../things/sign-face-generator/README.md). Use a fresh output directory for each. The browser drives the game at 1440 × 900 with the same frozen actor snapshot within each comparison. These are temporary swaps of one of the four active STOP matrices at the crossing near (−180.8, −19.2) m. There is no evidence of a Daleside installation at this post.

## Real references and choices

- [Ontario Book 5, Ra-1, December 2021](https://ontario-traffic-council.s3.amazonaws.com/uploads/2023/01/OTM-Book-5-Regulatory-Signs-Dec-2021-Final.pdf#page=13) calls for a reflective white legend and surround and a reflective red background. The 758 mm calibration face uses both channels. Its lettering occupies less of the face than in the manual. The four published sizes are distinct from this project specimen. The existing game STOP remains a provisional comparison while approval is unavailable.
- [Waterloo CW-611, May 2023](https://www.waterloo.ca/media/ohlgzmwi/600-signage.pdf#page=3) specifies high intensity prismatic white lettering on a two-sided aluminium blade. The two 25 mm bands also return white in this model. Green return is inferred. The lettering looks heavier and the suffix taller than the drawing. The [2015 King and Cedar photograph](https://commons.wikimedia.org/wiki/File:King_St_and_Cedar_St_(16903840194).jpg) shows crowned district blades and a darker band. This different Kitchener design is outside the comparison.
- [3M Series 3930, August 2026](https://multimedia.3m.com/mws/media/254031O/pb-3930-16mar2023-final-pdf.pdf?fn=PB3930_R3.pdf) describes prismatic traffic film. [European bulletin, October 2020, table A](https://multimedia.3m.com/mws/media/1469279O/product-information-bulletin-3m-eu-3930-2017-pdf.pdf?fn=EU_3930_2017.pdf#page=2) supplies the angular minima. These are relative rendering inputs. Brand, installation age, wet response and actual on-site illumination are unknown. The 6° and 80° cutoffs, 10 lux normalization, display scale, fade, wear, stickers and snow are game choices.

## Reading the evidence

The nine samples use the T stem at (−78, 0) mm. The red sample is at (0, 230) mm. Light and eye are defined in the local reading frame. Each value is the float output of the active mesh shader before fog and display conversion. The attached camera is only the readback path. A fixed QA spot at the chase eye brightens the border and letters, and the same spot seen from above loses its highlight. Re-aiming a second comparison from the wide camera makes the sign visible again. Neither game time nor a view change creates a source.

For Daleside use the D stem at (−256, 0) mm. The wear comparison samples eight heights on the stem, excluding the deliberate chip. The 256 square test uses the material library's uniform field to check nested nominal coverage independently of the narrow lettering. The left corners overlap the D's bounds. King St leaves all four corners free for the separate ordered exclusion test. The existing pole obscures the middle of the mounted reverse. The loose view freezes a displaced, rotated test transform. Physics and persistence remain owner responsibilities.

The lamp fixture uses supplied transmission, including a split left/right delivery field. No live headlight owner was installed. Narrow occluders can quantize to the 8 by 8 cell grid. At most eight active spots and eight marks with 64 combined edges fit the chosen uniform layout. There is no additional surface texture. The existing Blender geometry, placements and collision are unchanged. See the [previous geometry comparison](../build-sign-face-generator-m1/README.md) for the provisional rig.

## Measurements on the M1 Air

Chrome used Metal. The shared harness replay of two chase and two wide samples had zero differing trace rows or pixels. The direct runs freeze the actor and route snapshot in each loaded world. A real page reload gives a new actor snapshot, so the cross-reload comparison uses the face state and GPU samples. Image equality is checked within a frozen world.

| Observation angle | Entrance 5° | Entrance 30° | Entrance 40° |
| --- | ---: | ---: | ---: |
| 0.20° | 0.800000 | 0.480000 | 0.352000 |
| 0.33° | 0.576004 | 0.320000 | 0.304001 |
| 2° | 0.016000 | 0.008000 | 0.004800 |

The largest absolute error in the table was 0.00000385 linear units. At 10 lux on axis, white returned 0.8 and red peaked at 0.144. A blocked path returned 0, half transmission 0.4 and an open path 0.8. The chase pair had 1,721 brightened white pixels and 4,812 brightened red pixels under the classifier in lighting.mjs. None crossed the test bounds. Disabling the lamp recovered the same PNG. Both rear images matched exactly. The split fixture darkened the left half alone.

Clean, used and worn masks marked 0, 8,680 and 24,308 of 65,536 samples with no reversals. A half-covered letter returned 0.4. Paper and missing film returned 0. Full wear with fade 0.18 gave 0.2912 dry, 0.2184 wet, 0.2912 sheltered and 0 under full opaque cover. At D stem heights −40, −30, −20, −10, 0, 10, 30 and 40 mm, the worn mask read 1, 1, 0.780441, 0, 0, 0, 0, 0 through view swaps, detachment and page reload. Removing the panel left zero owners and identical lamp-on and lamp-off pixels. A saved revision 3 repair cleared the test observation, rejected revision 2, and matched the refitted view pixel for pixel.

The STOP and blade with clamp cost 742 and 3,056 triangles respectively per pass. Each used one colour and one shadow draw. The post radius stayed 0.054 m. The restored matrix buffer, sphere, shadows, routes and signal inputs matched the original. No extra label, clipping, stretching or gap was visible on the test faces.
