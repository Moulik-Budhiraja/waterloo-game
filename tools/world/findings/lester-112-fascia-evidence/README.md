# 280 Lester Street, unit 112

The photographed upper box says “Charminar House” with “Truly South Indian” in smaller type. The chef logo above the door says “Manna’s Food Express”. The game puts the latter name on both the upper box and the counter. The clearest correction supported across views is the pale, horizontally grained counter face. Hold replacement lettering until a fresh, dated view shows the whole bay. The photos establish a past arrangement, with no verified date for its end.

![Two fascias, the door viewed from both sides and a separate bay to the right](frontage.jpg)

## Why the dates matter

[MLS X13842052](https://www.realtor.ca/real-estate/30343444/112-280-lester-street-waterloo) was [listed September 29, 2026](https://homli.ca/waterloo-real-estate/280-lester-street-unit-112/X13842052). The three image files have September 30 UTC modification dates. None supplies a camera date. The [Charminar gallery](https://www.restaurantji.com/on/waterloo/charminar-house-truly-south-indian-/photos/) already contains [the same reverse view](https://cdn10.localdatacdn.com/on/waterloo/9448639/original/KYWnSopRP3.jpg) with an October 10, 2025 file date. The chairs, stickers, reflections, light panels and folds in the paper all line up. Listing photo 2 adds a watermark. Resizing both to 90 × 120 and averaging RGB per pixel, the mean absolute difference over x = 4–85 and y = 15–105 is 3.39 out of 255. The unrelated angle in photo 3 scores 57.93 against photo 2. This dates the reuse of one view only.

The [oblique view](https://cdn10.localdatacdn.com/on/waterloo/9448639/original/MEnHv5k9Nt.jpg) and [night view](https://1033609670.rsc.cdn77.org/rests/small/w400/110_569589157.jpg) have October 10 and 18, 2025 file dates. Both show the same stacked marks and lower banner. The [Manna’s gallery](https://www.restaurantji.com/on/waterloo/mannas-food-express-/photos/) shows “Manna’s Food Express Inc.” above the same grille opening and food images in files dated January and March 2024. A [wide copy of the older arrangement](https://img05.restaurantguru.com/r76a-Mannas-Food-Express-exterior.jpg) has a February 2026 upload stamp. Sorting by upload date would give a misleading sequence. Both [Charminar](https://www.restaurantji.com/on/waterloo/charminar-house-truly-south-indian-/) and [Manna’s](https://www.restaurantji.com/on/waterloo/mannas-food-express-/) give unit 112 and the same phone number. Neither establishes the words currently on the sign.

## Read the panes from the street

From left to right, the upper row has a vent with a rectangular opening, a meal spread, a broad silver pier, sweets and a vent. Beneath these are rice, samosas, the pier, chicken around a square sauce dish and the chef logo. Below that are two stacked food prints, a dosa poster, the pier, the OPEN window and the door. The dark Charminar banner bridges the pier and the lower OPEN window. It ends at the door jamb. It looks tied on and may be temporary.

The entrance occupies the rightmost column. Its pull is on the left, with hinges on the right. Looking out, the exit moves left and the lettering reverses. The chicken panel then comes before the pier and samosas. Reject a flipped exterior, a logo on the moving leaf or a second entrance through the next bay. The opposite handle on the next door, a separate mat, the intervening silver pier and the return to the corner distinguish that shop. The game gets the side of the entrance right, but its open dark leaf pivots on the street-left edge. It has narrow mullions and plain glass in place of the wide central pier and imagery.

## Scale against the entrance

Use one door width D between jamb centrelines. Set the left jamb to 0 and the right to 1. Positive runs right in the street view. These are approximate apparent bounds, in D.

| Element | Left to right | Width × height |
| --- | --- | --- |
| Upper dark case A | −4.0 to +0.7 | 4.7 × 0.4 |
| Chef logo B | +0.1 to +0.9 | 0.8 × 0.8 |
| Lower banner C | −1.9 to −0.05 | 1.9 × 1.0 |
| Game upper graphic | −2.91 to +0.92 | 3.84 × 0.77 |

For a repeat measurement use [photo 1](https://ddfcdn.realtor.ca/listings/TS639263200544000000/reb82/highres/2/x13842052_1.jpg), 1600 × 1200, pixels from upper left. The case corners clockwise are (330,156), (1120,114), (1122,187), (323,223). Take the logo from (1020,532) to (1174,690) and the banner from (626,806) to (999,1027). Project the jambs up the two sides of the logo column. Use lines L through (992,300) and (1013,1198) and R through (1178,294) and (1233,1198). Intersect the transom line (272,510)–(1190,500) and sill line (172,1074)–(1230,1129) to get the horizontal vanishing point V. Evaluate each line as ax + by + c. For each point P set l = L(P)/L(V), r = R(P)/R(V). The horizontal coordinate is l/(l−r). Multiply pixel heights by the local horizontal D per pixel at each midpoint for a rough height.

The uncorrected case width is about 795/200 = 4.0 D. Projecting the jambs gives about 4.7 D. The case projects forward from the glass, so that estimate may be high. Height assumes similar scale in both directions. Treat the case as roughly 4–5 D wide, substantially shallower than the game graphic. Do not convert these ratios to surveyed metres or widen the unit. The game opening is 1.284 m and the graphic is 4.926 × 0.991 m, centred 4.770 m above the base.

![The listing till compared with business photographs of the counter, menu wall and seating](counter.jpg)

## Counter evidence

The [July 16, 2026 gallery upload](https://img05.restaurantguru.com/r9f9-Charminar-House-Truly-South-Indian-interior-2026-06.jpg) is the newest independently timestamped business view I found of the till. The file name refers to June. The upload timestamp comes from the object header. The [wider view](https://img05.restaurantguru.com/r30c-interior-Charminar-House-Truly-South-Indian.jpg) places the counter beside the menu wall and curtained opening. The [older interior](https://cdn10.localdatacdn.com/on/waterloo/7279563/original/eVeIoHpHsv.jpeg) has an EXIF original date of August 12, 2022, the latest camera date I could verify for these relevant surfaces. Its gallery file dates from January 2026.

Photo 3 has a handwritten Charminar House board, a white till, black curtain, wall shelf and wood backing on the left. The curtain colour and chairs vary across photos. The angles agree on a light wood-grain front and thin edge. The game has dark red vertical panels, a thick speckled top and a centre plaque. The photos do not prove solid timber, exact dimensions, full-width screen coverage or the current curtain colour. None shows both till and outside door together, so the room match is less certain than the frontage. See [photo dates, exact URLs and checksums](photos.csv).

## Repeat the scene check

Use a fresh local QA session at 1440 × 900 with clear weather. Freeze the game, set the time to 13:00 and advance five frames at 1/30 s after each move before rendering. This avoids the evening incident. Each row gives the four arguments to `await walk.go(x, z, yaw, pitch)` in radians for the angles. The coordinates position the walker. The camera follows behind.

| View | x | z | Yaw | Pitch | Expected |
| --- | ---: | ---: | ---: | ---: | --- |
| Entrance | 498.716 | -640.201 | -2.648 | 0.045 | MANNA’S over FOOD EXPRESS, no logo on transom |
| Wide | 498.750 | -644.194 | -2.648 | -0.08 | Lester Convenience, 112, then BerryBir & Beans |
| From the convenience store | 503.500 | -644.300 | 2.93 | -0.04 | Separate doors for 112 and 111 |
| Looking back from 111 | 493.500 | -638.350 | -1.64 | 0.02 | Green awning ends before 112 |
| Reverse | 504.108 | -634.233 | 0.5 | -0.06 | Exit left, clear panes to its right |
| Till | 502.489 | -633.339 | -1.83589 | 0.14 | Order chicken dum biryani for $12 |
| Left end | 505.81125 | -635.12696 | -2.648 | 0.14 | Try egg kothu for $11 |
| 111 entrance | 495.4898 | -638.4653 | -2.648 | 0 | Left-offset door and green awning |
| 111 counter | 500.85665 | -632.16613 | 2.9421 | 0.14 | Order an açaí bowl for $12 |

From each entrance, walk forward for 43 frames at 30 Hz and check the active unit. Back up the same distance to exit. I also walked 10.08 m along the frontage from (503.119, −642.570) toward the corner at yaw 2.06438, then returned at −1.07721. I stayed outside and returned within 1 mm of the starting point. The displays stayed in their own bays.

[Unit 111](https://linktr.ee/berrybirandbeans) is the negative control. Its in-game door centre is 32.6% across the bay versus 79.7% in 112. The café offers açaí and strawberry matcha. Its [gallery window](https://img05.restaurantguru.com/r084-BerryBir-and-Beans-design.jpg) has a white window bar and drink lettering. Reject it as evidence for 112. The older green Silkburg canopy beside Manna’s also belongs to the neighbouring bay. It cannot date the café’s present appearance.

At the till, pressing E with $11 produced “Short on cash” with no debit or item. With $45, tapping the order left $33 and a rice bowl. A kothu attempt with the bowl still held left $33 and the same bowl. A fresh $45 session at the left end gave a meal and $34 after pressing E.

For a future display change, give the upper panel its own art identifier in the unit 112 frontage. Keep the tenant’s MANNA’S key, including the curly apostrophe, for the three printed menu tiles and both side prints. The same short key also paints FOOD EXPRESS below the name and appears on the counter. A global substitution would change multiple surfaces and break the menu lookup. Keep the two local action points at (1.190, −0.956) for the bowl and (−1.923, −0.961) for the meal. Verify all three menu tiles and rerun both orders plus the 111 control after any artwork rebuild. No game files changed.
