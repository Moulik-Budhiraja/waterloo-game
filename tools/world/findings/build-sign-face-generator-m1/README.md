# CW-611 and Ra-1 calibration, 19 December 2026

Use the [generator instructions](../../../things/sign-face-generator/README.md) for rebuilds, captures and the two authority comparisons. The checked [index](../../../../public/assets/things/sign-face-generator/catalogue.json) records the original requests, chosen fit, per-side reading frames and triangle measurements. Positions in the artwork start at centre. All dimensions below are millimetres.

## Waterloo

The [City detail, page 3](https://www.waterloo.ca/media/ohlgzmwi/600-signage.pdf) is a drawing dated May 2023. It specifies two faces, a height of 203, length 610 to 914, bands of 25, names of 102 and suffixes of 76. Preserving the height and both bands leaves 153, one more than the opening annotation. The section dimensions, chamfers, green colour value and letter spacing are project choices. No installation date is inferred.

At 1.2 pixels per PDF point the square-on artwork runs approximately from (120,133) to (587,287). Daleside spans about 304 pixels with a 73 pixel D, or 4.16 cap heights. The unhinted Barlow outline gives 438.16 / 102 = 4.30. The D's left stem has about eight full-white pixels at row 213 after excluding fringes. Stem and x-height comparisons are approximate. The drawing's lower case is about 61 pixels high and Pl about 37 pixels high. The chosen 700 cut looks heavier, and the explicit suffix cap takes precedence over the illustration. The game green is darker and less saturated than the PDF.

| Requested legend | Name ink | Suffix ink | Gap | Length |
| --- | ---: | ---: | ---: | ---: |
| Daleside Pl | 438.16 | 64.82 | 24 | 610 |
| Bricker Ave | 376.29 | 136.32 | 24 | 610 |
| Lake Louise Blvd | 618.70 | 158.73 | 24 | 914 |
| King St | 221.63 | 74.81 | 24 | 610 |
| Pommel Gate Cres | 680.78 | 171.22 | 22.01 | 914 |
| Waterton Ct | 478.23 | 76.22 | 24 | 619 |

The table uses curve bounds before tessellation. The real Pommel Gate Crescent post input is at (−1278.33,242.8) in the street plan. Only the supplied short form is used. Waterton Ct tests rounding from 618.4514. The King St sample exercises the dot and descender on the Waterloo profile. The [2015 King and Cedar photograph](https://commons.wikimedia.org/wiki/File:King_St_and_Cedar_St_(16903840194).jpg) shows a different crowned Kitchener design with direction and district. That location is unchanged.

## Ontario

[Book 5, printed page 22](https://ontario-traffic-council.s3.amazonaws.com/uploads/2023/01/OTM-Book-5-Regulatory-Signs-Dec-2021-Final.pdf#page=13) gives four English sizes. [Regulation 615, section 6](https://www.ontario.ca/laws/regulation/900615) gives the minima. The December 2021 manual at 1.2 pixels per point shows a roughly 120 pixel octagon, about 114 pixels of red and about 40 pixel flat letters. This gives an inferred 2.5 percent border and one-third cap for the road family. The artwork uses the project's fixed STOP contours. The calibration plate has a visibly smaller legend fraction and a wider proportional border. Its 758 overall, 709 field, 24.5 surround, 580 layout box and 200 flat letters are separate project requirements. S and O reach 203. Reimported S, T, O and P width-to-height ratios are 0.545, 0.506, 0.580 and 0.553.

## Comparison boundary

The loopback test temporarily replaces one of four Stop matrices, with the original 54 mm collision radius and a temporary merged clamp at the rear. The support can obscure a central strip on the reverse and project above a blade. Use the unmounted turntable to inspect the full legend. Smooth metal without a reflection probe initially read nearly black in shade. The final path uses the metal grain with a diffuse oxide and 0.56 roughness when no probe exists. The provisional rig uses embedded colours and the existing game STOP. No approval registry entry was available.

Coverage is deliberately partial. The 23 owners have yet to adopt the service. The inventory snapshot has 131 STOP and 61 street inputs, before placement filters. The four placeholder signal names stay warnings. Each run lists current inputs, unmatched names and pending owners in its external coverage report. No normal placement, route, collision, rule or save data is changed.
