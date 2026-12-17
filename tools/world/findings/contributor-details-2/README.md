# University Shops Plaza · Lazeez window seating

17 December 2026. Research only. No scene, runtime geometry, poster or collision change.

## Locate the right bay

Stand in the parking court at 170 University Ave W, Waterloo, facing the twin red sign boxes between iPotato and Williams. In the game use the right entrance by the fridges, then turn left past the order line toward the TV. The cream tray return interrupts the window ledges at the other leaf. Start with the unoccupied chair on the near side of the three-table bank, room (x,z) = (−2.136,7.1445). It repeats more often than a stool or pull and its rear face fills the view on approach.

* [City station plan](https://www.waterloo.ca/media/pujnffe3/rapid-transit-station-area-plans.pdf#page=110), June 2017, printed p.102 Fig 4-16. Bird’s-eye photo shows low retail strips facing parking. Redevelopment text is prospective. No measured seating plan or shop drawing found.
* [City spring 2026 ortho](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537268,4813330,537348,4813410&bboxSR=26917&imageSR=26917&size=1000,1000&layers=show:44&format=jpg&f=image). Repeat with 43 (summer 2025) and 8 (labelled Aug 2023, generic description mentions 2022). All three show the angled frontage, nose-in parking and pergola at the café end. Vehicles change. Layer 44 roof edge from pixel (265,668) at the chamfer to (717,432) near the café end measures about 40.8 m (510 px × .08 m, EPSG 26917, native 10 cm, allow ±1 m for picking and offsets). The roof hides the threshold. Blue pavement marking east of the patio in spring is no evidence of an accessible Lazeez doorway.
* [Operator](https://lazeezshawarma.com/locations) confirms 170. [November 9, 2026 inspection index](https://verdine.app/restaurants/waterloo/lazeez-mediterranean-grill-64a73493-508a-4b30-9e8f-7a1ba189170a/) lists 22/23. [iPotato listing](https://www.ubereats.com/ca/store/ipotato/fYwlUnxYRYq8PLHnqKcVmA) gives 21. The [2017 alterations](https://opengovca.com/waterloo-building-permit/170-university-ave-w) mentioning 21/22 do not establish today's demising line. [Student account, Feb 9, 2022](https://iwarrior.uwaterloo.ca/2022/02/09/50685/5-years-in-review-a-brief-history-of-dining-out-at-uwaterloo/) recalls Lazeez opening in 2017 and discusses iPotato. [June 28, 2024 student review](https://mathnews.uwaterloo.ca/wp-content/uploads/2024/06/mathNEWS-155-4.pdf#page=10) places iPotato here too.
* [Lot elevation](https://universityshopsplaza.shop/public/media/universityshopsplaza-shop/4.jpg) shows tenant order, tan siding, red boxes and cars masking the walk. [Closer street-level view](https://s9.localdatacdn.com/on/waterloo/5989497/original/sYk2NQJatp.jpg) shows oblique pale NOW OPEN and OPENING SPECIALS at iPotato and a lower red/white graphic on the left Lazeez leaf. [Winter view](https://img02.restaurantguru.com/c45e-Lazeez-Shawarma-Waterloo-exterior.jpg) shows snow and a car over much of the live-door sightline. These are undated. Street View returned a Maps shell, and the [Aug 26, 2021 walk](https://www.youtube.com/watch?v=yZiZvd6qrBc&t=309s) returned 403 for video. The 309833 ms annotations in tools/survey/photos/university-shops.mjs are secondary controls only.

## What to model

[Square customer crop](https://s10.localdatacdn.com/on/waterloo/5989497/original/38Hk0D6nZZ.jpeg) and [wide frame](https://s7.localdatacdn.com/on/waterloo/5989497/original/quTMAyiHsn.jpg) share a scene. Count it once. The empty right chair shows a flared dark stile, light through one horizontal slot, a broad lower panel, a rear foot sweeping back, staggered stretchers and a softly rolled lime pad. The foreground crest bows. [Side view, upper left](https://img02.restaurantguru.com/ce13-Lazeez-Shawarma-Waterloo-design-1.jpg) confirms the TV, bin and ledge relationship. [Lower left panel](https://img02.restaurantguru.com/ca46-Lazeez-Shawarma-Waterloo-design.jpg) shows two backless stools, thin ledge supports and catering poster. Photo dates and current upholstery unverified.

Measure on the 2000² square image from top left. Subtract (1480,1100) to use these crop coordinates. Slot runs about (172,114) to (386,85), crest (118,76) to (423,33), ratio 216/308 ≈ .70 (allow ±.06 for blur and obliquity). The game gives .337/.434 ≈ .78. No absolute scale in that crop. The [2023 Lancaster 164CWWNVLBKD sheet](https://www.webstaurantstore.com/documents/specsheets/lancaster_table_seating_164cwwnvlbkd.pdf) gives a commercial comparator 17 × 17 × 35 in, seat 18 in (.432 × .432 × .889 m, seat .457). Different back design, no supplier attribution.

| Metres | Game snackChair | Estimated Blender study |
|---|---|---|
| Width × depth × height | .434 × .458 × .890 | .426 × .451 × .890 |
| Seat crown | .482 | .482 retained for animation |
| Slot | .337 × .0515 | about .311 × .054 |
| Rear foot centre behind seat origin | .152 | .218 |
| Cushion | Two stacked boxes | Rounded crown, .046 corner radius at widest ring |

Run from the repo root. The script makes an isolated scene. Open it in an interactive Blender session by dropping the background flag. It writes no files.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/world/findings/contributor-details-2/chair.py
node tools/world/findings/contributor-details-2/measure.mjs
node tools/lazeez-photos.mjs
```

Blender +Z up, +Y rear, pivot on floor under seat centre. Map (X,Y,Z) to mesh (X,Z,−Y) before the existing table rotation. Inferred profile, fastenings and finishes. Keep .008 m bow, 1.8 mm eased edges, real aperture and staggered rails. Use lengthwise grain on stiles, crosswise on crest, a fine sub-2 mm upholstery grain and broad highlights. Preserve WOOD/UPHOLSTERY response and the existing light levels. Try subtle edge polish only. No evidence for exposed screws, tears or missing glides. Instance a simplified mesh only if later integrated. Retain the existing seat actions and table barriers. Check back overhang (.239 from seat versus .1955 barrier half-extension, existing .242), elbows and stools before shipping.

## Hardware, wear and access

In src/takeout.ts the four groups have 1+2+2+3 striped tops at .784, 16 backed chairs and eight .743 stools. Ledges top out at 1.0495. Bin at (−3.389,9.136) has a .664 × .552 barrier. The photo shows two narrow metal hooks curving over the front lip and loose packaging. The game uses square side rails and a straight crossbar. For a later pass bend two slender returns over the lip and omit transient rubbish unless separately supported.

src/buildings.ts scales the vertical Ø46 mm pull to .525 m long on the 2.284 m leaf. The horizontal rail intersects it, with no individual end returns or closer arm. The close view shows the pull obscuring the hours margin. Verify fixing plates, hinge side, closer, push button and ramp on site before adding them. Proximity animation does not document a powered operator. src/storefront.ts moves .182 × .292 hours and .346 × .266 notice cards with the leaf. The 5 decal stays on glass. tools/posters.mjs uses placeholder lines. Keep the red header, uneven contrast and transparent lettering. Treat any tape ghosts, corner lift or fading as conjecture. Do not invent times, prices or access markings. Opening promotions are dated cues of uncertain persistence.

Run measure.mjs for static barrier sections at 1 mm steps, height 1.64 m starting .11 above floor. Radius .299 m reproduces a walker-sized probe. Its lateral centre spans are .469 m between the dining groups at local z=7.75 and .737 between ledges at z=9.30. At front(−3.669,v) outside by the bin, v=1.307…3.447 clears static collision, including pavement beyond the 2.361 m cover. Moving cars and people excluded. Door wall capsules take .105 m per side. Nominal .944/.984 becomes .734/.774 before probe radius, leaving about .135/.175 sampled lateral travel. A diagnostic .45 m radius fails at both thresholds, though it fits the dining gap. These are game sections only.

Replay at 60 Hz in ?qa after freeze. For each (x,z) below use go(x+.884*sin(.5),z+.884*cos(.5),.5,.14), W 94 updates, release 15, S 95, release 15. Lazeez (266.3544,−257.6671) and iPotato (254.2657,−251.0630) both enter the correct shop and exit unblocked. Offset the first start −6.019 along (cos(.5),−sin(.5)) and repeat W. Player stays outside at the fixed leaf. For review set camera eye → aim in room (x,height,z) after entering Lazeez, hiding avatar and HUD. Close (−1.58,.78,6.15) → (−2.12,.52,7.21), context (−1.41,1.57,5.88) → (−3.50,1,8.22). Look for the flat pads, repeated straight legs, uninterrupted slot and open bin approach. No obvious texture stretch in these views.
