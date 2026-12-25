# Sofas, sectionals, loveseats, armchairs and recliners

## Summary

This item gives Waterloo and Kitchener their soft seating. It covers skirted floral sofas from the 1980s, wood-arm basement sets, leather recliners, grey sectionals, futons and the sagging couch that has been through four student houses. Seventeen home models combine with 66 home covers and four wear states, and three lobby models replace the box sofas in campus lounges. The player and residents can sit in each place, lie down along a clear sofa, nap, put a recliner back and fold a futon flat. A cigarette burn or a spilled coffee lands where it happened and is still there after a reload, a move or a sale. All pieces in one room share three draw calls.

## References

I read the web pages on 23 and 24 December 2026 and watched no video. Motion times come from the furniture-interactions spec, whose author counted the frames, or are marked chosen.

- [IKEA Canada, KIVIK sofa](https://www.ikea.com/ca/en/p/kivik-sofa-tibbleby-beige-gray-s89440604/). The page gives 228 × 95 × 83 cm, a seat 180 cm wide, 60 cm deep and 45 cm high, and packages of 53.72, 23.80 and 3.99 kg. Take the size, broad square arms and loose cushions.
- [IKEA Canada, SÖDERHAMN corner sectional](https://www.ikea.com/ca/en/p/soederhamn-sectional-4-seat-corner-with-open-end-viarp-beige-brown-s19305845/). The page gives 291 × 192 cm sides, 99 cm depth, 83 cm height, a 40 cm seat and separate frame and cover weights for each section. Take the outline, the gap under the frame and the separate modules.
- [IKEA Canada, NYHAMN sofa bed](https://www.ikea.com/ca/en/p/nyhamn-sofabed-with-foam-mattress-knisa-gray-beige-s99306370/). It is 200 × 97 × 90 cm as a sofa and 140 × 200 cm as a bed, with a 31 cm seat. The frame, mattress and cover weigh 33.07, 11.20 and 2.83 kg. Take its click-clack mechanism, its two states and the size of the bed.
- [Homemakers, La-Z-Boy Pinnacle leather recliner](https://www.homemakers.com/shop/living-room/chairs-and-recliners/recliners/la-z-boy-pinnacle-stone-leather-rocker-recliner/17568S.html). It is 33 inches wide, 41 high and 38.5 deep, and weighs 79 lb. It has a side handle and a legrest that locks in three positions. Take the size, the padded arms and the handle.
- [Harbinger, vintage skirted English roll-arm sofa](https://harbingerla.com/products/vintage-skirted-english-roll-arm-sofa). It is 93 × 43 × 35 inches with a 21 inch seat, in a flowered cover. Take the skirt to the floor, the rolled arm and the large repeat.- [Kijiji, used couches in Kitchener and Waterloo](https://www.kijiji.ca/b-furniture/kitchener-waterloo/used-couch/k0c235l1700212). The listings I read ran from a red couch at $200 and a brown three-seater at $450 to a charcoal Structube sofa at $650 and a reclining sofa at $950. Take the local mix of brown, black, grey and red, and the resale prices.
- [Region of Waterloo, bulky items](https://www.regionofwaterloo.ca/programs-and-services/garbage-and-organics/garbage/bulky-items-and-appliances/). Couches put out for collection may be at most 6 feet long. Take this as the reason old three-seat sofas stay in student houses.
- [NIST Technical Note 1859](https://nvlpubs.nist.gov/nistpubs/TechnicalNotes/NIST.TN.1859.pdf). I read only a search summary. It describes an 83 mm test cigarette smouldering on fabric over foam. Take a narrow, dark, elongated burn with a brown edge.
- [GTA V, two people sharing a sofa](https://media1.tenor.com/m/sXYWWNPgv64AAAAC/gta-couch.gif), 19 March 2023. The furniture-interactions author counted it, and I did not time it again. Take the different relaxed poses of two neighbours on one sofa.
- [Furniture interactions](furniture-interactions.md), [furniture asset contract](furniture-asset-contract.md) and [material library](material-library.md), all accepted specs. Take their timings, reservation rules and finishes without change.

## Player experience

I walk into a student house on Lester Street. A brown plaid sofa with wooden arms faces the television, and its middle cushion has sunk. There is a mug ring on the arm. I point at the free end and press E. My character sits, and drops lower than on the condo's grey sofa, because this one has no spring left. A housemate is in the other end place, so there is no offer to lie down. When she leaves I aim at the arm cushion, press E, and stretch out.

At my grandfather's flat in Kitchener I sit in the leather recliner, look at the handle beside my right hand and press E. The legrest swings up under my calves. A second press lays the back down. If a box is in the way, the legrest stops short of it and comes back.

At a party a drink goes over on the seat. The stain spreads to the size of a plate. It is still on the same cushion when the sofa stands on the curb at the end of April.

The good version has pieces that look bought by different people in different decades. The cushions carry weight and the wear is where people sit and touch. The bad version has one sofa shape in five colours, stains that jump to another cushion after a reload, feet through the legrest and a lie-down offer that steals the seat I aimed at.

## Behaviour and numbers

### Models

All sizes are metres and masses are grams. Sizes in rows marked K, S, N and P come from KIVIK, SÖDERHAMN, NYHAMN and Pinnacle above. All other rows are chosen between those pieces and the listed vintage sofas, so that each fits ordinary rooms. "Clear length" is the uninterrupted seat between the arms and is used for lying. Seat height is measured with no sag.

| Model | Width × depth × height | Seat height | Clear length | Sit places | Dry mass |
|---|---|---:|---:|---:|---:|
| `floral-three` | 2.16 × 0.92 × 0.86 | 0.48 | 1.76 | 3 | 62,000 |
| `floral-two` | 1.55 × 0.92 × 0.86 | 0.48 | 1.15 | 2 | 45,000 |
| `floral-chair` | 0.90 × 0.92 × 0.86 | 0.48 | 0.50 | 1 | 30,000 |
| `wing-chair` | 0.82 × 0.88 × 1.02 | 0.50 | 0.54 | 1 | 22,000 |
| `woodarm-three` | 2.00 × 0.85 × 0.82 | 0.43 | 1.84 | 3 | 38,000 |
| `woodarm-chair` | 0.74 × 0.85 × 0.82 | 0.43 | 0.58 | 1 | 15,000 |
| `track-three` (K) | 2.28 × 0.95 × 0.83 | 0.45 | 1.80 | 3 | 81,510 |
| `track-two` | 1.65 × 0.90 × 0.83 | 0.45 | 1.29 | 2 | 62,000 |
| `track-chair` | 0.85 × 0.90 × 0.83 | 0.45 | 0.55 | 1 | 38,000 |
| `corner-left`, `corner-right` (S) | 2.91 × 1.92 × 0.83, each run 0.99 deep | 0.40 | 2.61 | 4 and a corner | 122,190 |
| `chaise-left`, `chaise-right` | 2.40 × 1.55 × 0.83 | 0.45 | 2.04 | 3 | 98,000 |
| `futon-metal` (N) | 2.00 × 0.97 × 0.90, flat 2.00 × 1.40 | 0.31 | 2.00 | 3 | 47,100 |
| `futon-wood` | 2.10 × 0.97 × 0.90, flat 2.10 × 1.40 | 0.40 | 2.00 | 3 | 52,000 |
| `leather-three` | 2.10 × 0.95 × 0.92 | 0.47 | 1.66 | 3 | 75,000 |
| `recliner` (P) | 0.84 × 0.98 × 1.04, flat 0.84 × 1.64 | 0.47 | 0.53 | 1 | 35,800 |

That is 17 model names. The KIVIK, NYHAMN and corner masses are sums of package weights, which include some packing, because no net weight was given. The recliner is 79 × 0.4536 = 35.83 kg, rounded to 35.8. The corner sectional adds frames, one armrest and covers as (45.90 + 4.80) + (34.65 + 3.47) + (25.00 + 2.71) + (5.05 + 0.61) = 122.19 kg.

Space the sit places evenly over the clear length. Every place is then at least 0.50 m wide, the seated body width used by the furniture contract. The tightest sofa is `leather-three` at 1.66 ÷ 3 = 0.553 m. On the corner sectional the long run has 2.61 − 0.69 = 1.92 m outside the corner cushion, so three places take 0.64 m each and the short leg holds the fourth. The corner cushion is a separate sit point facing diagonally outward. It claims the foot space of the nearest place on each side, so it is offered only when both are empty. On a chaise sectional the long cushion is 0.80 m wide and is one place, leaving (2.04 − 0.80) ÷ 2 = 0.62 m for each of the others.

A sectional is made of modules, because a 2.91 m piece cannot go through a door. A chaise sectional has two modules of 58,000 and 40,000 g. A corner sectional has three of 50,700, 38,120 and 33,370 g, the last being the one-seat module with the armrest, 27.71 + 5.66 = 33.37 kg. Each module is its own inventory object with one owner. A saved suite record links them. While every linked module stands within 0.005 m of its assembled place, the suite offers points that cross modules. Moving one module withdraws those points at once and leaves the sit points on the other modules working. Export left and right forms separately, since the contract rejects mirrored poses.

The `woodarm-chair` has a two-hand grip set. It weighs 15,000 g and its longest side is 0.85 m, inside the contract's 20,000 g and 1.20 m limits. Every other piece or module weighs more than 20,000 g, so give it two hand sockets at each end for a two-person grip. Inventory has one carrier per object today and no team lift, so these pieces stay where they are placed until carry-heavy-objects exists.
### Covers and colours

Register these finishes with `registerFinish` and pass each returned release function to `ctx.onCleanup`, because registering a finish twice throws an error. Parents are existing library families. The library has no leather, so leather, bonded leather and vinyl take the smooth `plastics` parent and all woven covers take `fabric`. All colours and roughness values are chosen. Wood arms and legs use `wood`, and mechanisms and futon frames use `metals`.

| Cover | Roughness | Choices |
|---|---:|---|
| Chintz | 0.62 | Six prints: cream with roses, navy with peonies, sage with vines, peach with tulips, white with blue delphiniums, burgundy with chrysanthemums |
| Tapestry | 0.90 | Four prints: brown and gold leaves, rust scenic, forest floral, dusty blue medallion |
| Plaid tweed | 0.95 | Four prints: brown and orange, green and tan, navy and rust, gold and brown |
| Stripe | 0.82 | Four prints: cream and rose, blue and ivory, hunter and gold, mauve and grey |
| Velour | 0.78 | `#6b4a2f`, `#7a2f35`, `#8a6a2c`, `#3f5a45`, `#46567a` |
| Corduroy | 0.90 | `#8a6d4d`, `#5a4433`, `#4c5a4a`, `#a5672f` |
| Chenille | 0.93 | `#a08f7a`, `#6e5a4b`, `#7d6470`, `#59636b`, `#8f8a80` |
| Microfibre | 0.86 | `#6a5846`, `#8b7355`, `#4a4a4a`, `#59402f`, `#7d2b2b` |
| Flat weave | 0.89 | `#5d6064`, `#8b8d8f`, `#3b3d40`, `#b9b2a6`, `#485267`, `#2f4858`, `#6f7a5f`, `#a34a3a` |
| Linen weave | 0.92 | `#c3ab8d`, `#d6cfc2`, `#9fa39c`, `#7f8a91`, `#b8a07a` |
| Canvas | 0.94 | `#23262b`, `#2c3e5c`, `#7a2a2a`, `#5b5f4a`, `#b7a78c` |
| Bouclé | 0.96 | `#e4ded2`, `#cdbfa9`, `#8b8780` |
| Leather | 0.46 | `#4a2f22`, `#2a2725`, `#7b4a2d`, `#5b1f22`, `#a07a52` |
| Bonded leather | 0.38 | `#231f1d`, `#4b3427`, `#c9bda8` |
| Vinyl, public rooms only | 0.42 | `#2f4a5c`, `#5a5d60`, `#6d3b34`, `#4f5f4a`, `#a08a62` |

There are 6 + 4 + 4 + 4 = 18 prints. The plain covers have 5 + 4 + 5 + 5 + 8 + 5 + 5 + 3 + 5 + 3 = 48 colours. That gives 66 home covers, and vinyl makes 71 in all.

Allow only covers that belong with the model.

- The four traditional models take chintz, tapestry, stripe and velour, 6 + 4 + 4 + 5 = 19 covers and 76 pairs.
- The two wood-arm models take plaid, tapestry, corduroy and velour, 4 + 4 + 4 + 5 = 17 covers and 34 pairs.
- The three track-arm models take flat weave, linen, chenille, microfibre, bouclé and corduroy, 30 covers and 90 pairs.
- The four sectionals take flat weave, linen, chenille and microfibre, 23 covers and 92 pairs.
- The two futons take canvas, corduroy and microfibre, 14 covers and 28 pairs.
- `leather-three` takes both leathers, 8 covers. `recliner` takes both leathers, microfibre and chenille, 18 covers.

The total is 76 + 34 + 90 + 92 + 28 + 8 + 18 = 346 pairs, and with four wear states 346 × 4 = 1,384 looks before any stains.

### Wear

Use four chosen states. The first three use the library's clean, used and worn amounts of 0, 12 and 36 percent.

| State | Library wear | Cushion sag | Extra marks at first sight |
|---|---|---:|---|
| Fresh | clean | 0 m | 0 |
| Lived-in | used | 0.008 m | 0 or 1 |
| Worn | worn | 0.020 m | 1 to 3 |
| Hand-me-down | worn | 0.035 m | 2 to 6 |

Put contact wear on the front edge of each seat, the tops and fronts of the arms and the head area of the back. A hand-me-down also has colour faded 18 percent toward its own grey value on upward faces, cover seams pulled 0.006 m off line and one seat cushion in a different plain cover when `hash(id, 'odd') % 4` is 0. Bonded leather in the worn and hand-me-down states peels to a pale cloth in patches covering 6 and 15 percent of the contact areas. Leather gets creases and polish and never peels. These amounts are chosen to read from 3 m.

Choose the wear state from the acquisition tier that the room furnishing generator supplies. The chosen shares are in percent.

| Tier | Fresh | Lived-in | Worn | Hand-me-down |
|---|---:|---:|---:|---:|
| Reused | 0 | 20 | 45 | 35 |
| Standard | 25 | 50 | 20 | 5 |
| Premium | 55 | 40 | 5 | 0 |
| Public room | 10 | 60 | 30 | 0 |

Compare `hash(id, 'wear') % 100` with the running totals from left to right. For reused furniture 0 to 19 is lived-in, 20 to 64 is worn and 65 to 99 is hand-me-down.

The generator spec gives income bands 0 and 1 tiers of 65, 30 and 5 percent, so hand-me-downs there are 0.65 × 35 + 0.30 × 5 = 24.25 percent. Bands 2 and 3, at 25, 60 and 15 percent, give 11.75 percent. Bands 4 and 5, at 10, 45 and 45 percent, give 5.75 percent. Wear never advances by itself with time in this item.

### Which piece goes where

Give the generator one definition per model, since it picks with equal weight among compatible definitions and 346 separate entries would favour sectionals. After it picks the model, choose the cover as the sorted allowed list at index `hash(id, 'cover') % length`.

- The reused tier may use all 17 models. Every reused fabric cover is allowed.
- The standard tier may use the track, sectional, `futon-metal`, `leather-three`, `recliner` and `wing-chair` models. When the householder is 65 or older it may also use the three floral models.
- The premium tier may use the track, sectional, `leather-three`, `recliner` and `wing-chair` models without bonded leather.
- Mark `wing-chair` and `recliner` as high seats with arms, which the generator prefers for people of 65 and over. Mark both futons as rated convertibles.
- For shared student living rooms ask for different designs. When the same model must repeat, step the second piece's cover index by 1 around its list.

Supply a base value in cents for the fresh state and multiply by 1, 0.55, 0.20 and 0.04 for the four states, rounding down. Chosen fresh values are 120,000 for `track-three`, 90,000 for `track-two`, 60,000 for `track-chair`, 190,000 for the corner sectionals, 160,000 for the chaise sectionals, 45,000 for `futon-metal`, 60,000 for `futon-wood`, 180,000 for `leather-three`, 110,000 for `recliner`, 130,000 for `floral-three`, 100,000 for `floral-two`, 65,000 for `floral-chair`, 70,000 for `wing-chair`, 80,000 for `woodarm-three` and 30,000 for `woodarm-chair`. A lived-in `track-three` is 120,000 × 0.55 = 66,000 cents, close to the $650 local listing. A sectional divides its value among modules by mass and puts any leftover cents on the first module.

### Sitting, lying and napping

Use the furniture-interactions sequence without a second clock. After an accepted E, the approach ends at A, the body touches the seat at A + 250 ms and is settled at A + 450 ms. Standing takes 350 ms. A shift along the sofa takes 328 ms and rises 0.149 m at its middle. Those two shift values are in `src/life.ts` today, but the game only allows a shift between seats joined by `left` and `right`, which only `Room.row` sets. Join neighbouring places on each piece the same way. Sitting and standing are instant moves in the game today, so the other times arrive with Milestone 3.

A loaded cushion sinks 0.045 m, chosen as a firm to medium foam seat. The seated surface is seat height − sag − 0.045 m. A fresh `track-three` gives 0.45 − 0 − 0.045 = 0.405 m. The same sofa as a hand-me-down gives 0.370 m. The lowest case is a hand-me-down `futon-metal` at 0.230 m, where the sitter's knees rise above the hips and the soles stay planted. Sink with the contact event and recover over 400 ms after the seat is vacated, chosen for slow foam.

Offer Lie down only when aiming at the pillow or arm cushion at a clear end. It claims every place it crosses. Let L be the clear length and h the actor's stature. Resident records hold no stature, so measure the standing height of the drawn body, from soles to crown, once when it is made.

- If h ≤ L + 0.05, use the straight pose. The 0.05 m is the overlap of the head onto the arm cushion.
- Otherwise, if 0.78h ≤ L, use a side pose with bent knees. The factor 0.78 is chosen.
- Otherwise offer no Lie down there. The sit places remain.

| Piece | Straight up to | Bent up to |
|---|---:|---:|
| `floral-two` | 1.200 m | 1.474 m |
| `track-two` | 1.340 m | 1.653 m |
| `leather-three` | 1.710 m | 2.128 m |
| `floral-three` | 1.810 m | 2.256 m |
| `track-three` | 1.850 m | 2.307 m |
| `woodarm-three` | 1.890 m | 2.358 m |
| Futons | 2.050 m | 2.564 m |
| Chaise sectionals | 2.090 m | 2.615 m |
| Corner sectionals | 2.660 m | 3.346 m |

Limits are inclusive, and bent limits are rounded down to a millimetre. Single chairs offer no Lie down.

The body reaches the edge as for sitting, draws up from A + 450 to A + 930 ms and is lying at A + 1590 ms. Getting up takes 1490 ms. Lying advances no time. Each lie point also carries a nap record with the head end, the face side and whether the room is public. The sleeping item uses that record to pass time. Residents seated in rooms today are fixed figures that never walk to a sofa, reserve a place or lie down. Milestone 3 adds one test resident that can, and ordinary residents nap only when a planner that calls these points exists. A resident may also doze sitting when the back rises at least 0.50 m above the seat, chosen as enough to hold the head. That allows `wing-chair` at 0.52 m and `recliner` at 0.57 m, and excludes `floral-chair` at 0.38 m.

### Recliner

The recliner has three states. Upright has the legrest at 0 degrees and the back at 0. Feet up has the legrest at 80 and the back at 10 degrees. Flat has the legrest at 80 and the back at 45. The angles are chosen to fit the length below. The seated user aims at the handle on the right side and presses E. Today a seated player who aims at anything gets no offer, because `Life.collect` returns early. Milestone 4 must let `collect` offer the lever of the occupied chair and let `execute` run it without standing the player up. With no aim, E still means stand, or consume when food is held. The states run upright, feet up, flat and back to upright. No approach is needed, so A is the moment of the press. The hand grips at A + 150 ms and each step moves for 400 ms with the shared easing 3u² − 2u³. The hand is free at A + 700 ms. From flat, the return moves both joints together for 800 ms, so the hand is free at A + 1100 ms.

The flat length is 1.64 m. The chosen closed depth is 0.98 m, so the extra 1.64 − 0.98 = 0.66 m is split into 0.30 m behind and 0.36 m in front. Place the closed chair with at least 0.30 m free behind it. With 0.299 m the flat state is unavailable and feet up still works. Check the complete swept volume before motion starts. If something enters the path later, stop at the last clear angle, wait 100 ms and return to the state before the press over the same time already travelled.

Asking to stand while reclined first closes the chair and then stands. From feet up this takes 400 + 350 = 750 ms, and from flat 800 + 350 = 1150 ms. If the chair cannot close, the user stays seated and can try again. An empty recliner keeps its saved state.

### Futon

Fold or unfold a futon standing at the middle of its front with both hands free and nobody on it. After the approach ends at A, the hands grip at A + 150 ms. The back and seat move for 1200 ms, chosen as slow enough for a 47 kg frame, and the hands release 300 ms later at A + 1650 ms. The rear edge stays in place 0.02 m from the wall and the front edge moves forward 1.40 − 0.97 = 0.43 m. The person steps back with the front edge, keeping the same distance. If the path is not clear, refuse before moving.

A flat futon replaces its upright points with two lie points side by side, each 1.40 ÷ 2 = 0.70 m deep, and three sit points along the front. A sitter claims the front lie space. Keep covers and stains attached to the same cushion through the fold.

### Stains and burns

A mark belongs to one part of one piece and is stored in that cushion's own coordinates. The chosen types are below. Strength runs from 0 to 100 and sets opacity as the table's maximum × strength ÷ 100.

| Type | Colour | Shape and radius | Maximum opacity | Cleaning |
|---|---|---|---:|---|
| Drink ring | `#5a3b22` | Ring 0.040 m in radius, 0.004 m wide | 0.45 | Yes |
| Coffee or tea | `#5b3a1e` | Uneven patch, by volume | 0.55 | Yes |
| Wine or juice | `#6a1f33` | Uneven patch, by volume | 0.60 | Yes |
| Food or grease | `#4a3a20` | Blot, 0.035 m | 0.50 | Yes |
| Ink | `#1d2440` | Line or blot, 0.010 m | 0.85 | Yes, to 40 |
| Blood | `#4a1512` | Blot, 0.030 m | 0.70 | Yes, to 20 |
| Pet | `#8a7a3a` | Patch, 0.120 m | 0.40 | Yes, to 30 |
| Mud | `#5b4a36` | Smear, 0.060 m | 0.70 | Yes |
| Water | Cover darkened 25 percent | Patch, by volume | 1.00 | Dries in 120 game minutes |
| Burn | `#17110d` with a `#6b4524` edge | Hole and scorched rim | 1.00 | Never |

For a spilled liquid use a radius of 12 × √g millimetres, where g is the grams that reached the cover. One gram gives 12 mm and a full 240 g coffee gives 185.9 mm. Clamp at 250 mm, which is first reached at 435 g. Zero grams makes no mark. A new stain starts at strength 100 and grows to its full radius over 1500 ms, chosen to be seen spreading. Leather and vinyl let liquid run off. They halve the radius and start at strength 40.

A burn comes only from a confirmed fire or heat contact in the damage model. Its radius in millimetres is min(150, 4 + 6(d − 1)) for an integer dose d of damage points. One point gives a hole 8 mm wide from a cigarette. Doses of 5, 10, 25 and 26 give 28, 58, 148 and 150 mm. The smallest dose also stretches the scorched rim to 45 mm long, chosen as roughly half of the 83 mm test cigarette. Contacts within 0.10 m under the same incident grow the same mark by their summed dose. Steady fire arrives through the damage model's `expose`, which gives the point (0, 0, 0) and a new incident every second. Recognise those by an incident that starts with `exposure/`. Put the burn at the middle of the cushion's upper face and add later doses to it while they follow within 1500 ms, chosen to span the one-second steps. Heat doubles the dose for upholstery and its divisor doubles it again, so one point costs 1 × 2 × 2 = 4 CP and leaves the part at 96 CP with its char flag set. Medium fire at 10 points per second costs 40 CP per second and destroys a sound cushion at the third one-second step.

Hold at most six marks per part and 24 per piece, chosen to bound the shader and the save. When a new stain's centre lies inside a stain of the same type, merge them. The new radius is √(r₁² + r₂²), clamped to 250 mm, and the higher strength stays. Radii of 60 and 80 mm give 100 mm. When a part already has six marks, the new one replaces the non-burn with the smallest strength × radius². If all six are burns, merge into the nearest burn, using the same radius rule with the 150 mm limit. When the piece has 24, apply the same replacement across the piece.

Create the first marks of a used piece from `hash(id, 'marks', n)`. A lived-in piece has `hash % 2`, a worn piece 1 + `hash % 3` and a hand-me-down 2 + `hash % 5`, giving 0 to 1, 1 to 3 and 2 to 6. Choose types with weights 30 for drink rings, 20 coffee, 20 food, 10 pet, 5 ink and 15 burns, a total of 100. Only traditional and wood-arm models take the burn share. On other models it becomes food. Place rings on arms and all other marks on seats, arms or the lower back. Give these old marks strengths from 25 to 70. They cost no save space until one changes.

Cleaning is a call other items make when they finish a cleaning action. A blot within ten game minutes takes 60 strength from a fresh stain. A spray and cloth pass takes 35. A machine pass takes 70. After 24 game hours a stain is set and each of these amounts is halved. Stop at the lowest value in the table. A mark at zero is removed. All cleaning values are chosen.

## States and edge cases

A piece starts pending, becomes ready when its model, covers, inventory identity and damage parts all agree, and can later be held, stored or retired. While pending it draws the existing plain box shape and offers its old seat action. It never shows a half-built piece. The box shapes from `softSeat` and the Grebel `couch` are merged into the room's own mesh today and cannot be hidden later. Build them into a separate fallback mesh per room instead, and hide it in the frame the models appear. If a GLB or print fails to load, release that request, keep the box shape and retry once when the room is next opened. Start the load without awaiting it in `setup` and catch its error, because an error thrown from `setup` stops every feature and the map. If only a print fails, use the plain cover colour nearest to the print's ground. A result that arrives after the room has closed frees its own buffers and changes nothing.

Every piece has one frame part, one part per seat cushion, one per back section and one per arm. The recliner adds the legrest and mechanism, and the futon adds the mechanism. The damage model already registers a part for every room seat, named by building, level and creation order, and one for each furniture solid. Converted lobby pieces keep those existing parts and keys as their cushions and frame, and only arms and backs are new. Append added seats after all existing seats of the room, so that no saved key moves to another seat. A sit point needs the frame and its own seat cushion. A lie point needs the frame and every seat cushion it crosses. An arm at 0 CP removes nothing but the arm. A broken mechanism leaves the recliner or futon in its present state, still usable to sit on. A destroyed cushion shows the webbing below and withdraws its place. The damage model stands the player up at once when that happens today. Keep that until Milestone 3, then use a normal stand request, which becomes a physics matter only if the exit is blocked.

A second person choosing the same place loses to the first accepted reservation. Lie down is refused when any crossed place is taken or reserved. If a neighbour sits while someone is approaching to lie down, the approach ends and the same press does not turn into Sit. Someone lying down blocks all the places they cross until they have stood up. A loose object on a seat blocks that place and is never swept away.

A thrown or falling object that hits a sofa stops against the cushion. The sofa stays still, because its mass is static while it is placed. The damage model charges both sides once. A person shoved into it falls against the seat, and the sofa takes no loss below the damage model's own thresholds. During a two-person carry the carrying item owns contacts with walls, doors and glass. A closed pane or wall between the player and a handle refuses the use.

Outdoors, rain and snow use the library's wetness and snow inputs, so a porch couch darkens and collects snow on exposed faces. It dries with the library's weather and gains no mark from rain. That weather is one setting for the whole world, so give each indoor piece an exposure of 0 in the piece table, or sofas would get wet inside. Power cuts and time of day change nothing.

When a room unloads, end approaching requests, keep confirmed occupants with the activity owner and drop only drawing data. On reload restore the joint state first, then parts, then marks, then points. A recliner or futon that was moving when the page closed returns to the state before the press. Moving a piece through inventory keeps its cover, wear, marks and joint state under the same object ID. A futon or recliner must be closed before it is carried. Duplicating a room creates new IDs and therefore new marks. Retiring a piece deletes its record after the retirement is saved.

## Interfaces

Put code in `src/things/sofas-and-armchairs/`, recipes and checks in `tools/things/sofas-and-armchairs/` and exports in `public/assets/things/sofas-and-armchairs/`. Use the default Thing from [feature modules](feature-modules.md) with world scope and save version 1. Build with `node tools/things/asset-pipeline/asset.mjs build sofas-and-armchairs/MODEL --out DIR`, using one shared Python module for cushions, arms and seams and one recipe file per model.

Export the service `Sofas` with these calls.

- `spec(id)` returns model, cover, wear, sag, joint state, marks and revision, or missing.
- `create(id, options)` lets a shop, quest or furnishing tool choose model, cover and wear. Unset fields use the hashes above.
- `mark(request)` takes producer, serial, incident, piece, part, local point, type, grams or dose, and time. It returns added, merged, replaced or refused. Repeating the same producer and serial returns the first result.
- `clean(request)` takes the piece, mark, method and serial and returns the new strength.
- `operate(id, action, actor)` moves a recliner or futon for a scripted owner through the same reservation and sweep checks as E.
- `naps(room)` lists free nap records. `subscribe(filter, listener)` reports added, cleaned, moved, broken and retired changes after each one commits.

Use the furniture contract's `define`, `fit`, `bind`, `points`, `reserve`, `contact`, `release` and `subscribe`. Register sit, lie, lever and fold parts through furniture-interactions `register`. Register models with `Furnishings.registerFamily`. Inventory owns place, owner and custody. Its definitions have no value field, so the base value belongs to the furniture contract. Inventory saves a journal that is replayed on load. Register a piece only when its room is first furnished or changed, and measure the journal's growth first, since nobody has. DamageModel owns CP, char and repair. This item saves only joint states, suite links, chosen options and changed marks. Subscribe to DamageModel and use each `resolved` event with the cause `fire` and a loss above 0. Its contact gives the world point and dose, which this item converts to cushion coordinates. The part's `last` field keeps only the newest contact, so do not read burns from it. Queue the work, because that listener may not submit damage or register parts.

None of the furniture contract, furniture-interactions or room-furnishing-generator had code in `src/things` on 24 December 2026. If one is still absent, use a local adapter with the same calls. For sitting, the adapter passes the existing `Room.seat` points to Life. For lying it plays the furniture-interactions timeline on the existing avatar. For homes it uses the fixture rooms in acceptance check 17, since no private home can be entered today. Report which adapters ran, and switch each off in the same frame its owner binds.

Library `bind` accepts one description per mesh, while this batch needs one per piece. Import the exported `sampling` shader source from `src/things/material-library/shader.ts` and replace its uniform reads with values from a piece table in this item's shader, as the library's own `world.ts` does with its array of ten entries. Add no second copy of the library textures.

Save each mark as eight integers for type, part, two millimetre coordinates, radius, angle, strength and game minute. Budget 64 bytes each. A full piece uses 24 × 64 = 1,536 bytes. Keep at most 2,048 saved marks across the world, or 2,048 × 64 = 131,072 bytes. At the limit, remove the weakest non-burn from a piece the player neither owns nor has seen in the last 30 game days. If none qualifies, accept only marks made in the player's sight, up to 2,304. After that, merge new ones into the nearest mark on that piece, or refuse if it has none. A row with an unknown type, a radius outside 1 to 250 or a strength outside 1 to 100 is bad. Do not fail the whole save in `accepts` for one bad row, because the save system then ignores every later write for this feature during the session. Let `accepts` check the version and the outer lists only. Keep a bad row unchanged in the next save, draw nothing for it and warn once.

### Existing code

- `src/furniture.ts` builds `sofa-*` at 1.63 m and `seat-*` at 0.919 m with `lounge()`. Keep the names and the builder as the loading and failure shape. Draw them with the modelled `lobby-two` and `lobby-one` when ready.
- `softSeat` and `commonRoom` in `src/west-furnish.ts` keep their signatures, their solids and their random calls, including the 0.246 chance of a patron. Record a piece instead of drawing boxes when the model is ready.
- `couch` in `src/west-grebel-res.ts` becomes a recorded `lobby-two` or `lobby-three` with the same width, seats, blue cushion and patron draw, on levels 3 and 4. `couch` in `src/west-renison-link.ts` already uses `Room.prop`, but draws a blanket fitted to the old back. `src/eng-foyer.ts` draws red back cushions over four `sofa-grey` benches in the same way. Refit both to `lobby-two`.
- `Room.prop` in `src/room.ts` keeps its 0.33 patron chance and the patron offsets of ±0.295 m. A free two-place sofa now has one player seat at its middle, between the cushions. Replace it with two at ±0.295 m and 0.151 m forward. A sofa with a patron gains a free seat on the other side. Keep the order in which `room.patrons` is filled, because a patron's resident ID comes from that index. The first new place reuses the old middle seat's position in the seat order, and the second is appended.
- `seat-tub`, `table-lounge`, `public/assets/lounge-seating.glb`, `tools/lounge-seating.py` and `loadLounge` stay unchanged.- The tests that check indoor seat spacing or counts are `engineering`, `eye-clinic`, `m3`, `optometry`, `shops-nuri`, `shops-seats` and `teaching-access`, all in `tests/` and ending in `.test.mjs`. Update only expected counts of sofa seats, with each new number explained. The new 0.59 m spacing passes their limits of 0.485 to 0.5 m. `tests/arts-furniture.test.mjs` covers outdoor furniture and stays.
- Damage saves can already hold records for existing sofa seats and solids. The part rule under States keeps them valid without a migration. No file is deleted.

### Items that use this one

- furniture-and-mattress-store-interiors calls `create` for showroom pieces and reads base values for price tags.- lie-down-and-sleep takes nap records. Until it exists, lying passes no time. student-life-centre asks for `naps(room)` to seat napping students.
- soft-furnishings places throws and cushions on the named `throw` and `cushion` sockets, two per sofa and one per chair. Until it exists those sockets stay empty, except for the blue Grebel cushions.
- student-rental-dressing, event-move-out, move-in-move-out-season and event-garage-sales move real pieces to porches, curbs and lawns through inventory.
- carry-heavy-objects, job-mover, job-junk-removal and box-trucks-and-moving-rentals use the team grips, module masses and sizes. home-furnishing-by-player uses `fit`, `create` and the suite links.
- fire-ignition-and-spread sends heat contacts through DamageModel. smoking-and-vaping sends a one-point contact for a dropped cigarette. The food-and-drink-items spec describes a stain record with grams and impact position for `mark`, but its code records only a spill and its landing place, so that connection waits for the record. laundry-and-cleaning-items and job-house-cleaner call `clean`.
- quest-sell-for-me and job-textbook-reseller read state and value. waiting-room-furniture and cafe-and-bakery-interiors may order lobby models by width and cover.

## Coverage

I counted call sites with a text search of `src/*.ts` on 24 December 2026. There are 55 quoted `sofa-` colour names, made up of 29 grey, 10 black, 8 blue, 7 red and 1 green. There are 42 quoted `seat-` colour names besides three uses of `seat-tub`. The name `softSeat(` appears 109 times in 33 files, which includes its own definition. The name `commonRoom(` appears 38 times in 19 files, also including its definition, and each call places four soft chairs. Many calls sit in loops, and `campus.ts`, `coutts.ts`, `eng-pollock-life.ts`, `health-furniture.ts`, `math-community.ts` and `optometry-commons.ts` build the name while running, so placed pieces outnumber these. The builder must print the placed total and account for every one.

Other files draw their own box seating without these functions: `health-atrium.ts`, `health-commons.ts`, `west-heights-foyer.ts`, `west-office-lobby.ts`, `great-hall.ts`, `needles-centre.ts`, `west-grebel-games.ts`, `eng-atrium.ts` and `eng-physics-study.ts`. They stay unchanged in this version, because each has its own shape.

Lobby models follow the width each caller already uses. `lobby-one` needs 13 widths, 0.78, 0.815, 0.826, 0.862, 0.881, 0.899, 0.919, 0.99, 1.017, 1.029, 1.039, 1.046 and 1.133 m. `lobby-two` needs 1.63, 1.68, 1.886 and 1.953 m. `lobby-three` needs 2.412 m. That is 18 exported widths from three recipes. The two wide `softSeat` calls gain a second seat, like the sofas. Keep each caller's colour as the cover tint, with flat weave indoors by default. Lobby pieces in generated public rooms choose among flat weave and vinyl, 8 + 5 = 13 covers.

Every furnished home in both cities gets pieces through the generator, with no district list. The build fails if any of the 17 models or 66 home covers has no reachable tier. It also fails if any converted placement still draws as boxes after its model is ready.
## Art direction

A fresh modern sofa has straight arms, thin dark gaps between cushions and a shadow under a low frame. A 1980s sofa has a pleated skirt to the floor, fat rolled arms, piping and a large print that lines up across the cushions. A wood-arm sofa shows honey-coloured oak rails and thin loose cushions. The recliner has a pillowed back in three rolls and a wooden handle. A hand-me-down has a dip in the favourite seat, bunched cloth and a cushion that no longer sits square.

Round every cushion with at least a 0.025 m bevel and crown the seat centre by 0.015 m. Author the pattern scale at 0.32 m per repeat for chintz and tapestry, 0.16 m for plaid and 0.08 m for stripes, all chosen. Marks follow the cushion surface and stay under the fabric's own roughness detail. A burn has a real dark hole with a stiff brown rim. Use no mark texture. Draw shapes in the shader from the mark's seed.

Judge every model beside `campus-bench` in the asset pipeline's lighting. Until that reference is approved, use `public/assets/campus-bench.glb` and `public/assets/lounge-seating.glb`.

Each model has at most 3,700 triangles at L0, 1,400 at L1 and 400 at L2, tighter than the pipeline's 8,000, 2,000 and 500. Each room in the game has its own lights, materials and visibility group, so merge the pieces of one room into one buffer for each of two materials, covers and hard parts. A small table texture holds each piece's joints, sag, cover and marks. Changing a piece's detail level rewrites only its index range. Use L2 for shadows at every distance. This costs 2 + 1 = 3 draw calls for each visible room, however many pieces it holds. Five visible rooms cost 15, inside the phone limit of 16. From six to eight visible rooms, drop the shadow draw of the farthest rooms, so eight cost 8 × 2 = 16. Nobody has measured how many furnished rooms can be visible at once, so the builder must measure that first in Milestone 1.

The worst view is a furniture showroom with 24 pieces. All at L0 would be 24 × 3,700 = 88,800 triangles, plus 24 × 400 = 9,600 for one shadow pass, or 98,400. The performance budget gives a new item 100,000 on a laptop. The expected mix is 4 at L0, 8 at L1 and 12 at L2, or 14,800 + 11,200 + 4,800 + 9,600 = 40,400, under the phone limit of 50,000. A sectional counts as one piece.

The 18 prints are 512 px BC7 or ASTC 4 × 4 layers with full mipmaps. Each is 349,552 bytes, so all take 6,291,936 bytes. Geometry at 0.75 vertices per triangle and 36 bytes per vertex takes 5,500 × 0.75 × 36 = 148,500 bytes per piece, plus 5,500 × 3 × 4 = 66,000 for indices. For 24 pieces that is 5,148,000 bytes. Together they take 11,439,936 bytes or 10.91 MiB, under the phone limit of 16 MiB.
## Milestones

```json
[
  {
    "title": "Replace the box sofas in existing lounges with modelled ones",
    "goal": "Build the three lobby recipes at 18 widths, the batch of three draws per room, the loading fallback, Room S, its capture fixture and the QA control. Convert every sofa, seat, softSeat, commonRoom and Grebel couch placement with the same solids, colours and patrons, and give two-place sofas two seats."
  },
  {
    "title": "Build the home models, covers and wear states",
    "goal": "Build 17 home models, 18 prints and 66 home covers with four wear states, sag and first marks. Validate every definition with the furniture contract and show them all in a test showroom."
  },
  {
    "title": "Sit, lie down and nap on every piece",
    "goal": "Register sit and lie points with cushion sink, stature rules, shared-space claims and nap records for the player and residents, using the furniture-interactions timings."
  },
  {
    "title": "Recline the recliner and fold the futon",
    "goal": "Add the lever and fold operations with clearance checks, safe stops, standing from a reclined chair, both futon states and saved joint states."
  },
  {
    "title": "Keep stains and burns on the cushion",
    "goal": "Add mark, clean, merge and limits, burns from confirmed heat, shader drawing, saving and restoring through reloads, moves and sales."
  },
  {
    "title": "Furnish homes in both cities within budget",
    "goal": "Register all models with the room furnishing generator by tier and age, link sectionals, connect the listed consumers, and prove counts, variety and performance in the 24-piece showroom."
  }
]
```

## Acceptance checks

No check below has been run. The expected values come from the arithmetic above and from reading the code.

Milestone 1 supplies `node tools/things/sofas-and-armchairs/check.mjs N OUT`, where N is the check number and OUT is a new folder outside source. It runs [capture harness](capture-harness.md) cases in Chrome at 960 × 540 CSS pixels and scale 1, with `when` set to `2026-10-06T12:00:00-04:00`, `sky` Clear and `seed` 421. Milestone 1 calls `registerCapture('sofas-and-armchairs', …)`, and each case lists the gate `sofas-and-armchairs/ready` in `wait`. Neither exists today. Freeze unrelated actors and fail after 90 seconds. The harness advances 60 ticks per second, so read each expected time at the first tick at or after it. Positions are metres east and south, with the floor height given. Yaw 0 faces north. Unless stated, the player camera is the ordinary chase camera, and the wide view is a harness camera, fixed at 56 degrees, that is never used for aiming.

Lounge G is the Third Floor Lounge on Grebel level 3. Its normal view stands at (−284.728727, 376.354603), height 7.361, with yaw 0.934624 and pitch 0.21. Its wide camera is at (−282.8627, 9.52, 375.2589) with angles (2.102, 0.46). Both come from [camera-collision-indoors](camera-collision-indoors.md), whose author saw the sofas there.

Room S is a test room added by Milestone 1 and extended later. Nothing in the game saves it, so after a reload the check stages it again with the same object IDs before reading the saved state. It is 8 m wide and 10 m long, with X from −4 to 4, Z from −3 to 7, the floor at 0 and the ceiling at 2.7 m. Its floor is solid and its walls are plain white. A tested piece stands at X = 0 with its back 0.02 m from the north wall, so its centre is at Z = −3 + 0.02 + depth ÷ 2. The player starts 0.35 m in front of the front edge with yaw 0 and pitch 0.38. The wide camera is at (3.2, 2.3, 1.6) and looks at (0, 0.5, −2.5). For `track-three` the centre is Z = −2.505, the front edge −2.03 and the start −1.68.

Milestone 1 also adds the test control `walk.sofasQA`, present only on localhost with `?qa`. Later milestones extend it. It supplies `stage(model, cover, wear)`, `aim(part)`, `force(name, value)`, `advanceTo(ms)`, `mark`, `clean`, `heat` and `read`. All times are simulation milliseconds after setup. Unless stated, E goes down at 100 and up at 150, and the approach takes the 300 ms minimum, so A = 400.

1. Milestone 1 checks lounge G in both views. Read the pieces in the room. Expect three `lobby-three` pieces 0.732 × 3 + 0.216 = 2.412 m wide and one `lobby-two` 0.732 × 2 + 0.216 = 1.680 m wide, with 3 × 3 + 2 = 11 places. Their solids, colours, blue cushions and patrons must match the build before the change. The images must show rounded cushions and dark cushion gaps where flat boxes were.
2. Milestone 1 checks the edges of loading in G. The harness waits for every load and stops if one fails, so run this on an ordinary `?qa` page with the request intercepted, and place the player with `walk.go`. Hold back the lobby GLB for 3 seconds. Both views show the old boxes with working seats. Release it and expect one swap in one frame with no overlap. In a new run make the file fail. Expect the game to keep running, the boxes to stay, one warning and one retry after leaving and entering again. In a third run leave the room before the file arrives and expect the buffer count to return to its earlier value.
3. Milestone 1 counts the city. Load every interior floor and print each `sofa-`, `seat-`, `softSeat`, `commonRoom` and Grebel placement with its model and width. Expect 0 of these unconverted, 18 distinct widths or fewer, unchanged `seat-tub` pieces, and unchanged patron counts and resident IDs. For each two-place piece expect two places in all, at ±0.295 m for the 1.63 m sofa. Compare the seat census with the build before the change and explain every added seat.
4. Milestone 1 measures drawing in G. `walk.info()` counts the whole scene, so read it straight after `walk.render()` with this item's meshes shown and then hidden, and subtract. Expect 2 colour draws and 1 shadow draw for each visible room holding pieces, in both views. Compare automatic detail with L0 in both views and in S at 1.5, 3, 6 and 9 m from a `lobby-two`. Every pixel channel may differ by at most 1 of 255 with identical coverage.
5. Milestone 2 checks each of the 17 home models in S, in both views. Measure the bounds and expect the table's width, depth and height within 0.002 m. Expect at most 3,700, 1,400 and 400 triangles. Run the furniture contract's `define` on each one and expect no errors. Remove the seat socket from a copy and expect one error and no new entry.
6. Milestone 2 checks covers and wear in S. Enumerate allowed pairs and expect 346, and 1,384 with wear states. Force `track-three` in flat weave `#5d6064` through all four states. Unloaded seat heights must be 0.450, 0.442, 0.430 and 0.415 m within 0.002 m. Force `floral-three` in cream roses and confirm in both views that the print meets across cushion gaps within 0.005 m. Force a hand-me-down in bonded leather on `recliner` and require pale peeling at the arms and seat front only.
7. Milestone 2 checks the wear draw without images. Force `hash(id, 'wear') % 100` to 0, 19, 20, 64, 65 and 99 for reused furniture. Expect lived-in, lived-in, worn, worn, hand-me-down and hand-me-down. For premium force 54, 55, 94 and 95. Expect fresh, lived-in, lived-in and worn. View the reused 65 result as `woodarm-three` in brown plaid in both cameras.
8. Milestone 3 checks sitting in S on a fresh `track-three`, aiming at the left place. At 400 + 250 = 650 expect contact and at 850 a settled sitter with the surface at 0.45 − 0.045 = 0.405 m. Hold D from 1100 to 1150. At 1100 + 328 = 1428 expect only the middle place occupied. Press E at 2000. At 2350 expect the player standing at the start pose. By 1428 + 400 = 1828 the left cushion must have recovered. Repeat with a hand-me-down and expect 0.370 m. In both runs the pelvis may enter the cushion by at most 0.002 m after the cushion sinks.
9. Milestone 3 checks lying in S on `track-three`, aiming at the right pillow. With the actor's stature forced to 1.850 m expect the straight pose, and at 1.851 m the bent pose. In both expect draw-up from 850 to 1330 and lying committed at 400 + 1590 = 1990. The game clock must not jump. All three places are claimed. Press E at 3000 and expect the player standing at 3000 + 1490 = 4490 with all places free. Repeat on `floral-two` with 1.474 m and 1.475 m statures. The first gets the bent pose and the second gets no Lie down, while Sit remains.
10. Milestone 3 checks competing people in S in both views. Both residents here are the test resident from Milestone 3. Put a resident in the left place of `track-three`. Expect Sit on the other two and no Lie down. Remove the resident, start the player's lie-down at 100 and let a resident reserve the middle place at 90. Expect the player's request to be refused and no change into sitting. Then repeat checks 8 and 9 once in G on the couch centred at room coordinates (−31.057, 3.393). Stand at room position (−31.057, 4.20) facing it, with any resident on that couch removed. A couch there has at most one. The code gives that couch a cushion top of 0.4875 m and a clear length of 2.412 − 2 × 0.174 = 2.064 m. Expect a loaded surface of 0.4875 − 0.045 = 0.4425 m, and the straight pose at both statures.
11. Milestone 4 checks the recliner in S with 0.30 m behind it, so its centre is Z = −3 + 0.30 + 0.49 = −2.21. Seat the player first and reset the clock. Aim at the handle and press at 100. With A = 100, expect the grip at 250, half travel of 40 degrees at 450, feet up at 650 and the hand free at 800. Press at 1000 and expect the back at 45 degrees at 1550. The whole chair now measures 1.64 m front to back within 0.005 m and clears the wall. Press E to stand at 2000 and expect the closed chair at 2800 and the player standing at 3150.
12. Milestone 4 checks blocked recliners in S in both views. Move the chair to 0.299 m from the wall and expect feet up to work and flat to be refused. In a fresh run put a solid box into the legrest path at 450 during the first step. Expect a stop at the last clear angle of at most 40 degrees, a wait of 100 ms and a return to upright. The box and the chair take no push. Reload during a moving step and expect the state before the press.
13. Milestone 4 checks `futon-metal` in S. The start is 0.35 m in front of the closed edge, and A = 400. Expect the grip at 550, the flat bed at 1750 and free hands at 2050. The rear edge stays at Z = −2.98 and the front edge moves from −2.01 to −1.58 m. The bed offers two lie points and three sit points. Put a solid 0.2 m cube on the floor at X = 0.8, Z = −1.70, clear of the player, in a fresh run and expect a refusal before any motion. Reload the flat futon and expect it flat.
14. Milestone 5 checks spills in S on a lived-in `track-three` with its first marks forced to none. Mark the middle seat with 240 g of coffee at 100. At 1600 expect one patch of radius 185.9 mm within 1 mm at strength 100. Force an 80 mm coffee stain on the left seat, add a 60 mm coffee mark inside it, and expect one stain of 100 mm. Send the first request again and expect no change. Both views show stains on the middle and left cushions only.
15. Milestone 5 checks burns in S on `woodarm-three`. The control first binds itself as a damage producer with `bindOwner`. Send one point with the cause `fire` to the right seat, 0.15 m left of its middle. Expect 96 CP, char set and an 8 mm hole with a rim 45 mm long. Send 10 points under a new incident 0.3 m to the right of it and expect a separate burn with a 58 mm radius and 96 − 40 = 56 CP. Clean both with all methods and expect no change. Continue with 14 points and expect 0 CP, the cushion gone, its place withdrawn and the other two places working. On a fresh piece, use `expose` at 5 points per second for 2 seconds. Expect one burn at the cushion's middle with a radius of 4 + 6 × 9 = 58 mm and 100 − 40 = 60 CP.
16. Milestone 5 checks that marks last. Save, reload and return to the same views after check 14. Pixels on the sofa must match within 1 of 255. Move the piece to X = 1.5 with a scripted inventory commit, since it is too heavy to carry, and then to a new owner. Expect the same marks in the same cushion positions. Retire it, reload and expect no record. Add seven stains to one part and expect six, with the smallest strength × radius² gone. Clean a fresh coffee stain by blotting and expect 100 − 60 = 40. Blot another after 24 game hours and expect 100 − 30 = 70. Load a save with one good row and one of radius 251. Expect the good mark drawn, a new mark saved, and the bad row undrawn and unchanged in the next save.
17. Milestone 6 checks furnishing. The generator has no code today, so this milestone's adapter supplies the fixture rooms, tiers and ages if it is still absent. Generate 1,000 fixture living rooms at each income band pair with placement keys `fixture/BAND/N` for N from 0 to 999. Hand-me-down counts must lie within 4 percentage points of 24.25, 11.75 and 5.75 percent. Expect all 17 models and all 66 home covers to appear across the 3,000 rooms, and no wall, door or sweep conflicts. Open the first student room, the first room of a retired householder and the first premium room in S, each in a chase view and the wide view, and confirm that they differ in model and cover.
18. Milestone 6 checks a sectional in S. Assemble `corner-right` and expect 4 places, a corner place and a lie point 2.61 m long. Occupy the place next to the corner and expect the corner to be refused. Move the short module 0.006 m away and expect the points across modules to go while the long run keeps its three places. Move it back and expect them again. Add a wall with a door 0.86 m wide to S, sweep each chaise module through it by script and expect no contact. When homes can be entered, repeat this at each city's first furnished home.
19. Milestone 6 measures the showroom. Place 24 pieces in S in four rows of six, enlarging the room to 20 × 16 m with the camera at its south door. Use every one of the 17 names and repeat the first seven with a different cover. Give each piece six marks. Expect 3 draws for this one room, at most 98,400 triangles including shadows and at most 11,439,936 bytes for this item. Run the performance budget's paired test on its named laptop and phone. This item may add at most 1 ms on the laptop and 2 ms on the phone at the 95th percentile, and at most 50,000 triangles on the phone. Compare automatic detail with L0 in the chase and wide views at 1 of 255.

## Out of scope

- Throws, loose cushions and rugs belong to soft-furnishings. Beds belong to beds-and-bedroom-furniture.
- Beam seats belong to waiting-room-furniture, booths to restaurant-seating, outdoor chairs to patio-and-outdoor-furniture, and cinema recliners to the cinema.
- Passing time, dreams and being woken belong to lie-down-and-sleep.
- Two-person carrying and truck loading belong to carry-heavy-objects and the moving items.
- Fire growth belongs to fire-ignition-and-spread, cigarettes to smoking-and-vaping, and cleaning tools to laundry-and-cleaning-items.
- Shop layouts, price tags, sales and delivery belong to the shop and economy items.
- Powered recliners, massage chairs, rocking, pull-out sofa beds, chaise storage, cushion flipping and reupholstering are not part of this version.
