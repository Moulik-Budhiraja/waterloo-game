# Fictional makes, model names and badges

## Summary

This item supplies 38 invented vehicle makers for Waterloo and Kitchener: the 24 car and truck makes already used by the vehicle catalogue, and 14 more for luxury cars, an electric start-up, a defunct Detroit brand, highway trucks, buses, coaches, trailers, machinery, motorcycles, scooters and bicycles. Each make has a displayed name, a badge in two generations, a raised wordmark, a front-end and surface style, wheel rules, a centre cap and a way of naming its models. Badges and letters are solid shapes fixed to the body, supplied as ready parts for every vehicle family. Until those families exist, the four shared car bodies on the streets get the badges too. A name check removes invented names that belong to a real vehicle, and a scan keeps real makes out of the built game.

## References

Pages were read on 23 December 2026, some only as search extracts, as stated. No video was watched and nothing was measured. The item has no timed action, so there is no footage timing.

- **How the benchmark does it**: [GTA Wiki, Vehicle Manufacturers](https://gta.wiki/w/Vehicle_Manufacturers), page dated 3 December 2026. It lists well over a hundred invented makers, each with a steady market role and its own model lines. Take the principle that a maker is recognisable by what it sells and how it looks. Take no name, badge or model.
- **Safe shape of a badge**: [UN Regulation 26, Official Journal L 215/27](https://eur-lex.europa.eu/LexUriServ/LexUriServ.do?uri=OJ:L:2010:215:0027:0045:EN:PDF), 14 August 2010, read in full text. Paragraph 5.4 asks for a radius of at least 2.5 mm on protruding parts, only blunted edges under 5 mm and nothing under 1.5 mm. Paragraph 6.1.1 says an added ornament projecting more than 10 mm must retract, detach or bend under 10 daN, except on radiator grilles. Take the depth and edge limits below. Canada does not apply this rule, so it is only a guide.
- **Badge sizes**: a [replacement emblem listing](https://www.amazon.com/clp/B0FCZN18R9), undated, read as a search extract. It gives 123 × 99 mm for a compact car's front badge. The same search gave sellers' figures from 74 mm to 273 mm wide. Take that range, not any one shape.
- **Letters replacing rear badges**: [Motor1, Why More Cars Are Ditching Traditional Badges For Their Full Names](https://www.motor1.com/news/808254/cars-removing-logos-for-brand-names-design/). Dated 14 September 2024 by the page reader, which the article number makes doubtful. Several makers now spell their name across the tailgate. Take the change from a rear badge to spaced letters in the late generation.
- **Centre caps**: [WheelCovers, centre cap guide](https://www.wheelcovers.com/center-cap-for-wheels-guide/) and [Wheelcraftery size guide](https://wheelcraftery.co.uk/blogs/news/wheel-center-caps-size-guide), undated, search extracts. Caps run from about 50 to 90 mm, usually 50 to 75 mm. [Wheel-Size, 5 × 114.3](https://www.wheel-size.com/pcd/5x114.3/) gives common centre bores of 60.1, 66.1 and 67.1 mm. Take the cap sizes below.
- **The local market**: [emptytank, Canadian brand records in 2025](https://emptytank.ca/2026/01/16/several-car-brands-had-record-year-in-canada-in-2025/), 16 January 2026, and [Focus2move, Canada 2025](https://www.focus2move.com/canada-auto-sales-2025/), search extracts. Ford, Toyota, Chevrolet, Hyundai, Honda and GMC led about 1.9 million sales. Take only the check that these six roles all exist here.
- **The heavy truck market**: [PACCAR annual report for 2025](https://www.sec.gov/Archives/edgar/data/75362/000119312526113873/2025_annual_report_-_ars.pdf), search extract. Its two brands held about 30% of heavy truck sales in the United States and Canada. Take the need for more than one highway truck maker.
- **Name law**: [CIPO Trademarks Examination Manual](https://manuels-manuals.opic-cipo.gc.ca/w/ic/TM-en.pdf), search extract. Confusion depends on how alike the marks look and sound and what goods they cover. Take the clearance rules below, a filter and not legal advice.
- **Real vehicles whose names the catalogue reused by accident**: [Studebaker Lark](https://en.wikipedia.org/wiki/Studebaker_Lark), [Aston Martin Cygnet](https://www.autoevolution.com/aston-martin/cygnet/), [Riley Kestrel](https://en.wikipedia.org/wiki/Riley_Kestrel), [Riley Nine](https://en.wikipedia.org/wiki/Riley_Nine), [Dodge St. Regis](https://en.wikipedia.org/wiki/Dodge_St._Regis), [Hyundai Porter](https://en.wikipedia.org/wiki/Hyundai_Porter), [Holden Drover](https://www.autoevolution.com/holden/drover/), [Hummer H3](https://en.wikipedia.org/wiki/Hummer_H3), [Volvo S40](https://www.volvocars.com/us/media/press-releases/D3151E78980930A4/), [Alpina D3](https://en.wikipedia.org/wiki/Alpina_B3_(E90)) and [Ford Expedition Timberline](https://outdoorx4.com/news-and-events/ford-announces-new-expedition-timberline-series-suv/). Take the renames below.
- **Project documents** read on 19 to 23 December 2026: [direction](../direction.md), [curator guide](../guides/curator.md), [asset pipeline](asset-pipeline.md), [art reference set](art-reference-set.md), [vehicle catalogue](vehicle-catalogue.md), [vehicle framework](vehicle-framework.md), [level of detail](level-of-detail.md), [material library](material-library.md), [sign face generator](sign-face-generator.md), [capture harness](capture-harness.md) and [GRT bus fleet](grt-bus-fleet.md). The code read was `src/motors.ts`, `src/cabins.ts`, `src/main.ts`, `src/camera.ts`, `src/lens.ts`, `src/stalls.ts`, `src/fleet-world.ts`, `src/fleet-market.ts`, `tools/vehicles.py`, `tools/world/findings/fix-system-fleet-play-1/make.py`, the feature host, capture harness and asset pipeline, at commit `f70c840`. Of the documents above, `vehicle-catalogue`, `vehicle-framework` and every vehicle family are specs only. None of their code exists.

The approved reference asset is `sedan` in the art reference set. That set is not built, so its registry and `referenceFor` do not exist and `asset.mjs review` throws today. Until it is built, compare with today's `public/assets/sedan.glb` and mark the review provisional.

## Player experience

A player crossing a car park sees that the cars come from different makers. From 15 m the difference is a glint at the centre of the grille. From 5 m the badge has a clear outline: stacked stones on one, a bridge arch on the next. From 2 m its bevel catches the sky, and the names at the back stand off the metal with a thin dark line under each letter.

After an hour the player knows the makers without reading. Seyori is on every street. Cairnway means a square, upright off-roader. A row of spaced letters across a tailgate means a recent car, and a small badge above the plate means an older one. The same badge sits in the middle of each wheel.

The names agree everywhere. Once the catalogue is built, the dialog says "2018 Kazuno Linnet" where today it says "Sedan" or "SUV", the back of the car says KAZUNO and LINNET, and a phone listing uses the same words. Nothing in the city shows or mentions a real car maker.

There is no new control, prompt, sound or menu. An old car can have lost its badge, leaving cleaner paint and two small holes.

## Behaviour and numbers

### Ids and displayed names

A make has a fixed id and a displayed name. An id is lower case, never changes and is never reused. Only text shown to the player and the lettering on the car use the displayed name.

Keep all catalogue make and row ids. The catalogue builds a model name from its row id by rule. That builder is not written yet. When it is, it calls this item's `modelName(make, model)` instead, which returns the displayed name from the rename list if there is one and otherwise applies the catalogue's rule.

### Clearing names

Each displayed make and model name gets a record with the date, the searches made, the closest real name found and a verdict. Apply these chosen rules in order.

1. Reject a make name that is the same as a real vehicle maker, past or present, or differs from one by a single letter.
2. Reject a make name that contains the whole of a real vehicle maker's name of four letters or more at its start.
3. Reject a model name that is the main word of a real model sold on a road vehicle, or of a well-known trim.
4. Reject a badge if a person shown it for 2 s, with no name, says a real maker. Ask five people. Two saying the same real maker is a rejection.
5. Record a same-named business that does not make vehicles, but do not reject for it.

The search for this spec was a web search only, not legal clearance. Milestone 1 searches the CIPO, USPTO and EUIPO registers in class 12 (vehicles) for every displayed name. A person must approve the result before release.

What the web search found:

- `isekiam` contains Iseki, a real Japanese tractor maker. Show it as **Itsukami**.
- Rourke, a first choice for a motorcycle maker, is a British bicycle builder. Dunmarrow replaces it.
- Ventolaro, a first choice for a scooter maker, starts with Vento, a real motorcycle brand. Cicadello replaces it.
- Corrigan and Broadwell are also freight companies, and Reinhart is the name of a German dealer. None makes vehicles, so all three stay.
- No vehicle maker was found under the other names, which is weak evidence.

These 23 model names change. The id does not.

|Row middle|Shown as|Reason|
|---|---|---|
|`onaru-lark`|Sprig|Studebaker Lark|
|`onaru-sable-bay`|Saltmarsh|Mercury Sable|
|`sternholt-cygnet`|Aldern|Aston Martin Cygnet|
|`sternholt-kestrel`|Harzen|Riley Kestrel|
|`sternholt-porter`|Packwerk|Hyundai Porter|
|`halbrook-regis`|Chancery|Dodge St. Regis|
|`varngart-s40`, `varngart-s50`|VG 44, VG 55|Volvo S40, and one naming scheme for both|
|`falkenau-h3`, `falkenau-d3`|FK 3 H, FK 3 D|Hummer H3 and Alpina D3|
|`seyori-timberline`|Timberfall|Ford's Timberline series|
|`seyori-prism`|Solstead|one letter from the Geo Prizm|
|`seyori-swift-bay`|Swale Bay|Suzuki Swift|
|`broadwell-drover`, `-drover-volt`, `-drover-hd`|Bucksaw, Bucksaw E, Bucksaw HD|Holden Drover, and the Chevrolet Volt|
|`lakeshire-highline`, `-highline-hd`|Longacre, Longacre HD|Volkswagen's Highline trim|
|`hartmere-sovereign`|Suzerain|Jaguar Sovereign|
|`casarotti-falco`|Sparvo|Aprilia Falco|
|`reinhart-nine`|Neunte|Riley Nine|
|`wendlau-strom`|Strand|Suzuki V-Strom|
|`wendlau-gauss-rs`|Gauss Elf|RS is used by several real makers|

The Mercury, Geo, Suzuki, Chevrolet, Volkswagen, Jaguar and Aprilia reasons come from general knowledge and were not looked up. The catalogue's other 90 models keep their rule-made names and still need the register search.

### The 38 makes

"Role" says which part of the real market the make covers. It never ships. Badge sizes are width × height in mm, front then rear, chosen inside the range of real badges in References. Every badge is an original drawing. The last column gives the real maker's shape to avoid.

|Id|Shown|Role|Badge|Front / rear, mm|Avoid|
|---|---|---|---|---|---|
|seyori|Seyori|large Japanese|three upright reed blades of unequal height rising from one short base line|118 × 96 / 96 × 78|nested ovals|
|kazuno|Kazuno|large Japanese|bridge arch standing on a wide flat bar|122 × 84 / 98 × 68|a letter H in a frame|
|isekiam|Itsukami|Japanese|two open squares, interlocked at one corner|112 × 88 / 92 × 72|a ring with a bar|
|hoshiro|Hoshiro|Japanese, styled|five rays above a flat horizon line, no circle|124 × 72 / 104 × 60|wings in an oval|
|tanemori|Tanemori|Japanese, all-wheel drive|split seed with two short leaves|104 × 94 / 88 × 80|star cluster|
|tokagi|Tokagi|small Japanese|lizard tail coiled into a squared spiral|92 × 92 / 78 × 78|three diamonds|
|aurelis|Aurelis|Japanese luxury|solid sun disc cut by one slanting notch|108 × 108 / 86 × 86|a letter L in an oval|
|onaru|Onaru|large Korean|spinning top in side view, wide shoulder and small point|112 × 86 / 94 × 72|slanted H in an oval|
|daevon|Daevon|Korean|one folded ribbon forming an angular D|116 × 68 / 100 × 58|joined slanted capitals|
|broadwell|Broadwell|Detroit|stone well from above: hexagonal ring with one crossing beam|136 × 86 / 128 × 80|script in an oval|
|lakeshire|Lakeshire|Detroit|three stacked waves under a straight shore line|142 × 70 / 122 × 60|a cross or bow tie|
|corrigan|Corrigan|Detroit trucks|two peaks with a square saddle cut between them|156 × 74 / 144 × 68|three red block letters|
|halbrook|Halbrook|Detroit muscle and vans|one S-shaped stream between two upright banks|118 × 90 / 100 × 76|ram, paired slashes, wings|
|stagmoor|Stagmoor|Detroit pickups|three pairs of antler tines as stacked upward chevrons, no head|134 × 112 / 126 × 105|any animal head|
|cairnway|Cairnway|off-road|four stacked stones, each narrower than the one below|82 × 116 / 68 × 96|seven slots, plain capitals|
|marchmont|Marchmont|Detroit luxury|five upright fins, tallest in the middle|96 × 108 / 80 × 90|crest, wreath, cross|
|pellham|Pellham|defunct Detroit, to 2010|two tall loops joined by a bar|104 × 92 / 88 × 78|arrowhead, rocket, ringed planet|
|wendlau|Wendlau|large German|linden leaf split down its vein into two offset halves|110 × 110 / 94 × 94|letters in a ring|
|falkenau|Falkenau|German sport luxury|one swept feather with three barbs|78 × 104 / 66 × 88|quartered ring|
|sternholt|Sternholt|German luxury|two L-shaped timbers locked in a square joint|96 × 96 / 80 × 80|three-pointed star|
|varngart|Varngart|German luxury|gatehouse: two pillars under a deep lintel|148 × 74 / 128 × 64|linked rings|
|reinhart|Reinhart|German sports|a letter R cut through a level capsule|104 × 58 / 88 × 49|a crest or horse|
|norrvik|Norrvik|Swedish|ship's prow over one water line|102 × 92 / 84 × 76|ring with an arrow|
|hartmere|Hartmere|British off-road luxury|half disc above three shortening bars, like a reflection|114 × 78 / 98 × 67|green oval, big cat|
|casarotti|Casarotti|Italian supercar|swallow-tailed pennant with one fold|64 × 84 / 58 × 76|horse, bull, trident|
|evarra|Evarra|electric market leader|two facing arcs of unequal length|96 × 88 / none|a letter T|
|quillon|Quillon|electric start-up|sword guard: level bar with both ends turned down|168 × 34 / none|compass arrows, letters|
|ironvale|Ironvale|highway tractors|anvil in side view|190 × 118 / 150 × 93|red oval, diamond letters|
|harrowgate|Harrowgate|vocational trucks and fire engines|five-bar field gate with one diagonal|210 × 126 / 168 × 101|bulldog, globe|
|takuhara|Takuhara|Japanese cab-over trucks|three stacked roof beams, longest on top|180 × 92 / 140 × 72|two upright pillars, H|
|rivermark|Rivermark|city buses|river gauge: one post with three side ticks|150 × 170 / 120 × 136|any real bus builder's mark|
|beaurivet|Beaurivet|Quebec buses and coaches|domed rivet in an octagon|160 × 160 / 130 × 130|star, letters in a shield|
|tillbrook|Tillbrook|school buses, minibuses, motorhomes|hand bell in outline|140 × 150 / 120 × 129|any bird|
|longbarrow|Longbarrow|trailers, box and dump bodies|long low mound with a doorway|none / 220 × 80|any real trailer mark|
|ochrefield|Ochrefield|tractors, excavators, forklifts, golf carts|four furrows meeting at the horizon|180 × 110 / 150 × 92|leaping deer, triangle letters|
|dunmarrow|Dunmarrow|motorcycles|square lantern with four panes|72 × 88 tank side|bar and shield, wing, tuning forks|
|cicadello|Cicadello|scooters and mopeds|folded insect wings forming a teardrop|46 × 62 leg shield|script letters, hexagon|
|kestwick|Kestwick|bicycles|two chain plates and a pin|34 × 58 head tube|any bicycle maker's crest|

Kazuno also puts its name on motorcycles, as its real role would. Broadwell, Lakeshire and Corrigan names also go on the medium trucks their families build.

### Two generations

Each of the 27 car makes (rows `seyori` to `quillon`) has an early and a late badge. The change is at model year 2016, chosen because the catalogue already changes era there.

- **Early**, to 2015: relief 9 mm, edge radius 2.5 mm, domed faces, plain bright metal and a badge at the back. The make name is at the lower left of the trunk lid and the model name at the lower right. On family bodies they are up to 320 and 260 mm wide.
- **Late**, from 2016: relief 5 mm, edge radius 1.0 mm, flat faces with a 1.5 mm bevel, and either satin metal or black. SUVs, pickups and all electric cars have no rear badge. Their make name is spaced across the middle of the tailgate, 600 to 1,100 mm wide on family bodies, with the model name at the lower right. Other late cars keep the early positions. "SUV" means body 1, and "electric" means that the catalogue row's `power` starts with `E`.
- Evarra and Quillon have the late generation only, because they start after 2015. Pellham has the early one only.
- Broadwell, Lakeshire, Halbrook and Pellham also have a **classic** wordmark for vehicles of the 1950s to 1980s. It is one joined line of handwriting, 5 mm thick, 280 to 420 mm wide, drawn for this item.
- The other 11 makes have one generation.

The count is 27 × 2 − 2 − 1 = 51 car badge generations and 11 others, which is 62 badge generations. Each has a front form, a rear form where the table gives one, and a cap form where the vehicle has caps.

### Size, depth and fit

- A front badge sits on the centre line. Relief is measured from its own backplate, which is 3 mm thick with a black edge. Total projection from the grille is at most 14 mm. A badge anywhere else projects at most 10 mm, following the regulation.
- Letters are 16 to 34 mm high on cars, 40 to 70 mm on pickup tailgates and 60 to 120 mm on trucks and coaches. Relief is 3 to 5 mm. The narrowest stroke is 2.4 mm. A stroke keeps one pixel at 2 m: at 1,440 by 900 pixels and a 56° view, 1 m at 2 m away covers 846.3 / 2 = 423 pixels, so 2.4 mm covers 1.0 pixel.
- Each letter stands on the paint with its own small foot. Its back follows the panel within 0.5 mm, found by casting rays onto the panel when the asset is built. No letter floats, and none sinks more than 0.5 mm.
- Keep 12 mm clear between a badge or letter and a panel gap, lamp, plate or handle.
- A front camera or radar sits below the badge as a separate plain part. The badge never lights, except on Quillon and on Evarra from 2021, whose badges glow white at a chosen 60 cd/m² whenever the daytime lamps are on. The family sends that light through its `vehicle-lights` circuit.

### Lettering

All wordmarks are solid outlines. Use the two fonts already in `package.json`, Barlow Condensed and Inter, both under the Open Font License, as skeletons. Reshape them with the values below, then redraw the named letter by hand. "B" is Barlow Condensed and "I" is Inter. Width is horizontal scale, and lean is the slant to the right.

|Id|Base, weight|Width|Lean|Corners|Redrawn letter|
|---|---|---|---|---|---|
|seyori|I 600|112%|0°|round 12%|Y with a straight stem|
|kazuno|I 700|118%|0°|square|Z with a level step|
|isekiam|B 600|135%|0°|square|K with a gap at the joint|
|hoshiro|I 500|108%|0°|round 20%|R with an open bowl|
|tanemori|I 600|104%|0°|round 30%|M with a low middle|
|tokagi|B 700|120%|6°|cut 10%|G with a square spur|
|aurelis|I 400|126%|0°|sharp|A with no bar|
|onaru|I 600|122%|0°|round 25%|N with a curved diagonal|
|daevon|B 700|142%|0°|cut 14%|E as three bars|
|broadwell|B 700|116%|0°|round 6%|W with a flat centre|
|lakeshire|I 700|110%|8°|square|K with a long foot|
|corrigan|B 800|128%|0°|cut 8%|G with a level tongue|
|halbrook|B 800|112%|10°|cut 12%|double O sharing a wall|
|stagmoor|B 800|134%|0°|cut 16%|M with deep sides|
|cairnway|B 700|124%|0°|stencil gap 5 mm|A with a stencil bar|
|marchmont|I 300|132%|0°|sharp|M with raised middle|
|pellham|I 600|100%|12°|round 15%|double L with joined feet|
|wendlau|I 600|106%|0°|square|W with crossed middle|
|falkenau|I 500|102%|0°|square|K with a short arm|
|sternholt|I 400|114%|0°|sharp|T with a wide roof|
|varngart|I 500|120%|0°|square|V with a flat base|
|reinhart|I 600|148%|0°|round 10%|R with a straight leg|
|norrvik|I 600|140%|0°|square|double R with shared stem|
|hartmere|I 500|136%|0°|round 8%|H with a high bar|
|casarotti|B 500|130%|14°|sharp|double T with one roof|
|evarra|I 400|150%|0°|round 40%|A with no bar|
|quillon|I 300|160%|0°|round 50%|Q with a level tail|
|ironvale|B 800|126%|0°|cut 10%|V with a thick left side|
|harrowgate|B 700|120%|0°|square|W built from uprights|
|takuhara|I 700|116%|0°|square|K with a level upper arm|
|rivermark|B 600|118%|0°|round 10%|K touching the R|
|beaurivet|I 600|114%|4°|round 18%|V with a round base|
|tillbrook|B 700|108%|0°|round 25%|double L of unequal height|
|longbarrow|B 800|122%|0°|square|W with a flat top|
|ochrefield|B 800|130%|0°|cut 6%|F with a low bar|
|dunmarrow|B 700|110%|6°|cut 12%|double R with long legs|
|cicadello|I 600|104%|16°|round 45%|double L as a loop|
|kestwick|I 700|108%|8°|round 10%|K with an open joint|

"Cut 10%" means each outer corner loses 10% of the letter height. "Round 10%" means a corner radius of that share of the height, never under the edge radius of the generation. All words are capitals except Cicadello and the classic wordmarks.

### How each make shapes a car

Family builders use this table to draw front ends. Opening is the share of the front width taken by the main grille or intake. All values are chosen. They keep any two makes in the same segment apart by at least two columns.

|Id|Opening|Grille|Lamp outline|Body surface|
|---|---|---|---|---|
|seyori|58%|low, five level bars|long, dips to the middle|one crisp shoulder crease|
|kazuno|46%|thin upper slot, honeycomb below|flat top, square outer end|clean sides, low window line|
|isekiam|52%|U-shaped frame, dark mesh|hooked at the outer end|floating roof end, two creases|
|hoshiro|50%|wide five-sided, fine points|narrow, runs into the grille frame|no crease, curved reflections|
|tanemori|44%|six-sided with one centre bar|C-shaped inner light|black arch cladding|
|tokagi|40%|small double slot|tall and rounded|short nose, upright tail|
|aurelis|60%|tall, pinched at the middle|three small blocks|sharp folded edges|
|onaru|56%|pattern merges into lamps|split, thin upper and low main|crossing diagonal creases|
|daevon|54%|narrow band with a central notch|upright, zigzag light|flat sides, thick rear pillar|
|broadwell|62%|six-sided, two strong bars|C-shaped, square inside|high bonnet, square arches|
|lakeshire|64%|divided by a body-colour bar|thin upper, main lamp below|wide rear haunch|
|corrigan|68%|deep frame, three heavy bars|square, C-shaped light|flat sides, squared arches|
|halbrook|66%|full-width slot|deep-set, four round units|pinched waist, wide rear|
|stagmoor|70%|open mesh, thick surround|tall, split in two|raised bonnet centre|
|cairnway|48%|nine short upright slots|round, in square recesses|flat panels, visible hinges|
|marchmont|58%|shield, wide mesh|upright blade light|long bonnet, sharp fins|
|pellham|50%|two halves, upright ribs|wide single lens|soft body, side moulding|
|wendlau|44%|slim, two level bars|rectangular, thin outline|one straight side line|
|falkenau|42%|two upright rectangles, rounded, apart|two hexagon lights each side|long bonnet, short nose|
|sternholt|50%|wide trapezoid, one bar|teardrop, single brow light|arched side line|
|varngart|56%|wide eight-sided single frame|stepped light blocks|crease over each arch|
|reinhart|30%|lower intakes only|upright oval, four points|round roofline, wide hips|
|norrvik|46%|upright ribs, square frame|level bar with a T at one end|upright tail lamps, plain sides|
|hartmere|48%|two slim mesh bars|square, notched below|level roof, tall glass|
|casarotti|24%|corner intakes only|thin Y-shaped slit|wedge, side intake|
|evarra|0%|closed nose, slim lower intake|low and pointed|smooth, no trim|
|quillon|0%|closed nose, full-width light line|upright capsules|flat sides, black roof|

Cairnway's nine slots and Falkenau's separate rounded rectangles deliberately avoid protected marks, so a family must keep them. For the other makes, use these rules:

- Ironvale: long bonnet, tall upright radiator, separate round lamps.
- Harrowgate: short sloping bonnet, bumper set forward, square lamps.
- Takuhara: flat cab with a black band under the windscreen.
- Rivermark: flat bus front with a deep single windscreen and round lamps.
- Beaurivet: curved bus or coach front with stepped side glass.
- Tillbrook: black-edged flat panels, visible rivet rows, rounded roof caps.
- Longbarrow: ribbed panels at 0.4 m spacing, rounded front corners.
- Ochrefield: square tapered bonnet, ochre body with charcoal frame.
- Dunmarrow: teardrop tank, exposed frame, one large round lamp.
- Cicadello: rounded tail, stepped leg shield, lamp on the handlebar.
- Kestwick: straight tubes, contrasting head tube, one band on the seat tube.

### Wheels

`wheels-and-tyres` builds the wheels. This item fixes spoke count, spoke form and cap. The five sizes are chosen from the usual range: 15 and 16 inch for economy, 17 and 18 for main trims, 20 for sport, luxury and pickups.

|Id|Early|Late|Cap, mm|
|---|---|---|---|
|seyori|7 straight|5 double, dark pockets|60|
|kazuno|5 tapered|10 thin, swirled|58|
|isekiam|6 straight|5 forked Y|56|
|hoshiro|5 curved|10 paired|54|
|tanemori|5 thick|6 hooked, black|60|
|tokagi|8 short|8 short, cut face|54|
|aurelis|10 straight|10 pairs, polished|62|
|onaru|5 twisted|triangular pockets, 5|60|
|daevon|6 forked|square pockets, 4 × 3|58|
|broadwell|5 wide|6 split, dark|66|
|lakeshire|5 stepped|7 angled|68|
|corrigan|6 heavy|6 heavy, 12 windows|82|
|halbrook|5 slotted|5 wide, black|64|
|stagmoor|5 heavy, 8 nuts|6 double|80|
|cairnway|5 round holes|7 short, thick rim|62|
|marchmont|9 straight|14 thin, polished|66|
|pellham|7 basket|none|64|
|wendlau|5 with round windows|5 turbine blades|64|
|falkenau|10 parallel|5 double V|66|
|sternholt|7 flat|5 double, stepped|72|
|varngart|10 straight|5 split into three|62|
|reinhart|5 flat|5 thin double|72|
|norrvik|5 five-sided|5 broad, diamond cut|64|
|hartmere|7 split|9 split|64|
|casarotti|5 thin|5 thin, centre nut|78|
|evarra|none|smooth cover, 5 slots|58|
|quillon|none|smooth cover, 20 small vents|60|

Steel wheels with hubcaps are for trims below the main one, to 2020. Each make in the table with an early wheel has one hubcap of the same spoke count and a raised badge at half the cap size. Winter steel wheels are plain black with no badge. Trucks, buses and trailers use ten-stud steel or polished discs, with the badge on the hub cover only.

The hub cover on today's bodies has radius 0.117 times the tyre radius. For the sedan that is 0.117 × 337 = 39.4 mm, so a 78 mm cap fits. On the hatchback it is 0.117 × 323 = 37.8 mm, so caps there are at most 74 mm. No hatchback make above exceeds that.

### Naming schemes

A new model name must fit its make's scheme and pass the clearance rules.

|Makes|Scheme|Bank for the family items|
|---|---|---|
|Seyori, Kazuno, Onaru|short nature and landscape words|Osier, Hollin, Tarnhow, Fennel, Holt, Bracken|
|Itsukami, Hoshiro, Tanemori, Tokagi|plants, moors and small birds|Sedge, Dunlin, Pipit, Coppice, Yaffle|
|Daevon|household and gathering words|Ember, Lintel, Trellis, Hearth|
|Broadwell, Stagmoor, Corrigan|work, tools and hill country|Adze, Whetstone, Brae, Tenon|
|Lakeshire, Halbrook, Pellham|civic, legal and shore words|Provost, Alderman, Breakwater, Assize|
|Cairnway|rock and high ground|Crag, Spur, Talus|
|Marchmont, Hartmere|titles and estates|Palatine, Margrave, Demesne|
|Wendlau, Sternholt|German nouns and people|Ufer, Euler, Lindner|
|Falkenau, Varngart|make initials, a number and a letter|FK 5, FK 7 H, VG 66|
|Reinhart, Casarotti|German ordinals, Italian birds|Siebte, Rondone|
|Norrvik|Swedish land words|Skog, Udde|
|Evarra, Quillon|numbers, and parts of a sword|Three, Pommel, Ricasso|
|Ironvale, Harrowgate, Takuhara|series numbers|IV 80, HG 45, TK 300|
|Rivermark, Beaurivet, Tillbrook|bus length in feet with a word|Current 40, Portage 45, Assembly 71|
|Longbarrow, Ochrefield|task with a size|Dry 53, Digger 20|
|Dunmarrow, Cicadello, Kestwick|roads, insects and trades|Causeway 750, Zirp 50, Errand|

Bank names have not been searched. A family clears a name before using it and records it here through the builder of this item.

Trim is shown by bars, because letters are easily mistaken for a real maker's trim. The main trim has no mark. Higher trims have one, two or three upright bars, 6 × 18 mm each and 4 mm apart, to the right of the model name. Plain descriptions such as "Hybrid", "Electric", "AWD" and "4×4" may appear in letters 14 mm high.

### Badges on today's cars

The four shared bodies in `src/motors.ts` already have a blank block on the nose and one on the tail. They are 77 × 68 × 28 mm and 134 × 69 × 17 mm, at lines 196 and 198 of `tools/vehicles.py`. Delete both lines and rebuild with `blender --background --factory-startup --python-exit-code 1 --python tools/vehicles.py`. `npm run models` does not build these bodies. The plate, wheels, lamps and origin stay the same.

Four more cars are outside `Motors.bins`: the quest car (`fleet.glb`) and `visitor-sedan`, `visitor-utility` and `visitor-hatch`, made by `src/fleet-world.ts`. They come from a separate `sedan()` in `tools/world/findings/fix-system-fleet-play-1/make.py`, with its own two blank blocks. Milestone 3 deletes those two lines, rebuilds the four files with that script and places kits on them. The quest car is always a 2016 Kazuno Linnet, the catalogue's own choice. Visitors stay plain until the catalogue gives their listings a row.

Add one layer that draws up to five pieces on each detailed car: front badge, rear badge, make name, model name and trim bars. Pieces are shared, so one make name serves all its models. A late SUV or electric car has spaced lettering in place of the rear badge and make name. Mount points, in the car's own metres with the front toward negative Z:

|Body|Belt line|Half length|Front badge centre|Rear badge centre|Name line|Spaced lettering|
|---|---|---|---|---|---|---|
|below belt line| | |0.285|0.124|0.160|0.110|
|0 sedan|0.944|2.368|0.659|0.820|0.784|0.834|
|1 utility|1.089|2.412|0.804|0.965|0.929|0.979|
|2 hatch|0.972|2.145|0.687|0.848|0.812|0.862|
|3 sport|0.917|2.313|0.632|0.793|0.757|0.807|

By `tools/vehicles.py`, the flat tail is free from 0.066 to 0.1815 below the belt line, with 12 mm clear at each end. That is 115 mm, so every car badge fits unscaled. The lamps start at x = ±0.3715, so the free width is 0.719 m.

- **Rear badge:** on the centre line. The widest car badge is 144 mm, so it ends 72 mm from the centre.
- **Names:** make from x = −0.314 to −0.084 and model from 0.084 to 0.314, at most 230 mm each. Trim bars start 10 mm later and end at 0.350.
- **Spaced lettering:** at most 0.719 m wide, 34 mm high, with the model name below it on the name line.
- **Front badge:** its back is on the grille bars, 0.0665 m ahead of the half length.

The build step finds each piece's final depth by ray casting onto the body. The bodies keep their shared grille, lamps and wheels, so a make's full design arrives with the family items.

**Which make a car has.** Ask `vehicle-catalogue` with `rowOf(car)`. Until that item is built, this layer uses the catalogue spec's own rule, so no car changes make when it arrives:

- **Key:** `car.parking.key` for a parked car and `driver/ID` for a moving one, testing the numeric `id` first. A taken traffic car keeps `driver/ID`. The 110 raised-deck cars have no `parking`, so use `x/y/z/body` with two decimals.
- **Draw:** the catalogue's hash of `vehicle-catalogue/1/SALT/KEY` with its final mix, using the salts `row` and `year`.
- **Row and year:** pick from the rows with the same body by `share`, then the year by the catalogue's survival weight.

The build step copies the rows from the text table in the catalogue spec, so no number is typed twice. Body 1 has shares that sum to 44,000, of which Seyori has 6,957, Onaru 5,808 and Kazuno 5,493. By this rule `257.45/-246.19/1` is a 2023 Onaru Fold. Nothing is saved.

**Which cars.** Use exactly the cars drawn in full detail: parked within 43 m, at most 78, and moving within 69 m. Farther cars use a simpler body with no blocks today, and get no badge. While a door is open, `src/cabins.ts` draws a separate copy of the car. It replaces a parked car hidden by `openDoor` or a traffic car that `showDoor` takes out of the moving list. The layer moves the pieces to that copy in both cases.

### Cost

|Kit|Full|Middle|Low|
|---|---|---|---|
|Front badge with backplate, triangles|1,200|300|60|
|Rear badge|1,000|280|60|
|Make name, spaced lettering, or model name, each|900|320|80|
|Trim bars|200|80|20|
|Rear in all: badge, two names, bars|3,000|1,000|240|
|Wheel cap|250|60|12|
|Whole car: front, rear, four caps|5,200|1,540|348|
|Share of a complete vehicle's limit|5,200 / 48,000 = 10.8%|1,540 / 16,000 = 9.6%|348 / 4,000 = 8.7%|

- At the low level a name is one closed thin bar in the average colour of its letters, because a 34 mm letter is 846.3 × 0.034 / 30 = 1 pixel high at 30 m.
- In a family vehicle the kits are joined into its own mesh and use at most two of its material slots, `badge-metal` and `badge-dark`. They add no draws beyond those slots. At the low level only `badge-metal` is used, with dark parts as vertex colour, because the pipeline allows a small asset one draw there.
- On today's cars the layer is one `BatchedMesh` from the installed three.js 0.180.0. It is one draw per pass that shows cars, if the browser has the multi-draw extension. Set `sortObjects` and `perObjectFrustumCulled` to false. It casts no shadow, because a 10 mm shadow is under one pixel beyond 846.3 × 0.010 = 8.5 m, and closer than that a contact-shade band 4 mm wide is modelled as the dark foot. As a child of `motors.group` it is already hidden while `Motors.reflect` draws the sky cube. The flat mirrors at Silver Lake and two courts are separate passes and do show cars. Hide the layer from them by putting it on a three.js layer that only the main camera enables.
- First switch distances to try are 12 m for full to middle and 30 m for middle to low. The pixel test below decides the final ones.
- Expected worst case, 78 parked and 20 moving cars, at 12, 40 and 46 per level: 12 × 4,200 + 40 × 1,300 + 46 × 300 = 50,400 + 52,000 + 13,800 = 116,200 triangles. Set the limit at 130,000 for milestones 2 to 4. Wheel caps then add 12 × 1,000 + 40 × 240 + 46 × 48 = 23,808, giving 140,008, so the limit is 150,000 from milestone 5.
- The detailed bins can hold 4 × 136 = 544 cars. With the other 446 at the low level the total would be 116,200 + 133,800 = 250,000. Reserve 544 × 5 = 2,720 instances, and 544 × 9 = 4,896 from milestone 5. Above the limit, drop middle kits to low from the farthest inward. Never drop a kit within 12 m.
- Memory: the shared bodies cover 23 makes and 89 models, with 45 make generations because Evarra has one. The catalogue's years allow 153 model names by generation. Keep at most 140 model names loaded, in fixed-size slots, with all make pieces: 45 front × 1,560 + 44 rear badges × 1,340 + 44 make names × 1,300 + 23 spaced words × 1,300 + 140 model names × 1,300 + 3 sets of bars × 300 = 399,160 triangles. Hard edges need about two vertices per triangle, so allow 2 × 16 + 12 = 44 bytes each, which is 17.6 MB. The limit is 19 MB until milestone 5. Caps and a hubcap for 23 makes then add at most 69 × 322 = 22,218 triangles, 1.0 MB, so the limit becomes 20 MB. Two vertices per triangle is an estimate to measure on the first make.
- Pipeline files must hold 32-bit positions, so the layer packs them to 16-bit over ±1.2 m, a step of 0.037 mm, when it loads them. Colour and surface code are per vertex, so the layer has **no picture texture**. `BatchedMesh` keeps its own small data textures for matrices, draw indices and any instance colours.
- One make's largest file set is Lakeshire with 10 models: 2 × 1,560 + 2 × 1,340 + 3 × 1,300 + 20 × 1,300 = 35,700 triangles, 1.6 MB. Fetch a make's files when its first car comes within 80 m, at most two makes at a time.
- The layer may add at most 0.3 ms of CPU time to a frame and 0.3 ms of GPU time at 1,440 by 900 on Ralph. This is chosen. Nothing was timed, so first record frame times at pose W without the layer. The parked list is built after `Motors.update`, at most every 0.133 s. Moving cars are written after `Motors.drive`, every frame.

## States and edge cases

- **Loading.** A car whose kit has not arrived shows a clean nose and tail. When the kit arrives, show it only if the car is outside the view or farther than 30 m. If the car stays in view for 10 s within 30 m, show it when the player next opens a dialog or the camera cuts, or at once within 3 m.
- **Load failure.** Retry a failed make after 2, 8 and 30 s, then stop for this visit. Report the make and file through the QA control. Never show a different make's badge. Catch errors in `setup` and leave cars plain, because one thrown error stops every feature module and the map.
- **More model names than the limit.** Reuse the slot of the name that has gone longest without being drawn. A name in use is never freed. If all are in use, the farthest car goes without its model name. The expected 98 detailed cars cannot fill 140 slots, so a test needs a lower limit.
- **Unknown make, model or generation.** `makeOf` returns `undefined` for an unknown id. The car stays plain, the dialog uses the vehicle's body word such as "SUV", and the QA control lists the id once.
- **Missing generation.** Evarra or Quillon asked for a year before 2016 returns the late one. Pellham after 2015 returns the early one.
- **Collision.** Badges and letters are decorative parts with no collision shape, with the reason "projects at most 14 mm inside the vehicle's own bumper or panel shape".
- **Damage.** Each badge and each whole word is a separate decorative part, so `vehicle-damage-and-deformation` can deform its foot with the panel or release it. A released badge weighs 0.04 kg and a word 0.06 kg. On today's bodies damage is not shown, and the kits stay fixed.
- **Missing badges.** Catalogue condition decides them where it exists. Otherwise, from the car's hash, 6% of cars older than 12 years lack the rear badge and 2% lack the front one. These shares are chosen and unsourced. The patch left behind, a flat inlay 0.3 mm deep, has the same outline in paint 8% lighter, with two 4 mm holes.
- **Dirt, rain, snow and night.** Kits take night, rain and sun from the same `gfx.air` values that `main.ts` passes to `Motors.weather`. The driven body has its own wetness, which the batch does not carry, so its badges use the general rain value. Call `receiver(gfx.air, material, 'motor')` on the kit material as `main.ts` line 229 does for the bodies, or street lamps will not light it. A lit badge is dark when the car is off.
- **Suspension.** The shader in `src/motors.ts` applies the four travel values to wheel vertices only. The body moves only by the car's matrix, so give badges and names that matrix and no travel. Wheel caps need the wheel's travel, steering and roll as well.
- **Repainting.** Paint does not change badge metal. Shops selling black badges use the late black finish.
- **Reload and restart.** Nothing here is saved. The make comes from the car's row, so a reload gives the same badge. Leaving an area frees its kits, and disposal frees the batch, its material and all pending requests.
- **Renaming later.** A changed displayed name needs a new wordmark asset and a new name record in the same change. A test fails when the lettering's stored text differs from the displayed name.

## Interfaces

### Files

- `tools/things/fictional-vehicle-makes/makes.json`: the source of all tables above, including roles, clearance records and the avoid column. It never ships.
- `tools/things/fictional-vehicle-makes/PIECE/recipe.json` and `build.py`: one pipeline model per piece, because all variants of a model must share bounds, parts and budget class. Pieces are `front-MAKE-GEN`, `rear-MAKE-GEN`, `make-MAKE-GEN`, `spaced-MAKE`, `model-ROW-GEN`, `bars-N`, `cap-MAKE-GEN`, `hubcap-MAKE` and `classic-MAKE`. A generator writes the recipes from `makes.json`. Shared drawing code is `badge.py` in the parent folder, listed as an input of each recipe. The fonts in `package.json` are web fonts, so `badge.py` must convert or load them first.
- `public/assets/things/fictional-vehicle-makes/PIECE/`: the manifest and three level files. A piece up to 0.5 m long is budget class `small` (2,000 / 500 / 100 triangles and 4 / 2 / 1 draws). A longer one, such as spaced lettering, must be class `prop` (8,000 / 2,000 / 500 and 8 / 4 / 2).
- `src/things/fictional-vehicle-makes/data.ts`: a generated, frozen copy with ids, displayed names, generations, manifest paths and wheel rules only. `thing.ts` holds the layer and `check.mjs --case N --out DIR` in the tools folder runs the acceptance checks.

Build with `node tools/things/asset-pipeline/asset.mjs build fictional-vehicle-makes/PIECE --out DIR`, then `check`, then `build` with `--publish`, on Ralph with Blender 5.3.1. Each piece has one part, with id `badge-front`, `badge-rear`, `word-make`, `word-model`, `trim-bars` or `cap`. When the art reference registry exists, run `review` with `referenceFor('fictional-vehicle-makes','sedan')`. The review's real photograph is a similar badge, labelled as an analogue.

### Functions

```ts
makes(): readonly Make[]                       // 38, in table order
makeOf(id: string): Make | undefined           // {id,name,kinds,generations,cap}
modelName(make: string, model: string): string // "Bucksaw HD"
fullName(make: string, model: string, year?: number): string
generation(make: string, year: number): 'early' | 'late' | 'only'
kitFor(make: string, place: 'front'|'rear'|'cap', year: number, car?: {model: string, suv: boolean, electric: boolean, trim: number}): readonly {part: string, manifest: string}[]
wheelRule(make: string, year: number): {spokes: number, form: string, cap: number, hubcap: boolean} | undefined
```

All calls are synchronous, return frozen data and are safe before any model has loaded. The feature id is `fictional-vehicle-makes`. It has no required features, because `ctx.get` works only for declared ones and `vehicle-catalogue` may not exist. `index.ts` exports `useRows(rowOf)`, which returns a function that undoes it. The catalogue spec does not mention this call, so its owner must add it. Until it is called, the rule above answers.

`?qa` on localhost will add a new getter `walk.makes` in `main.ts` with `of(carKey)`, `assign(carKey, {make, model, year})`, `clear()`, `counts()` (cars, kits per level, triangles, bytes, failures), `stand(pieces)`, `level(n)`, `limit(n)` for the number of name slots, and `audit()`, which reports each piece's offset from its car. `assign` changes the picture only and lasts until reload. `assign`, `stand`, `level` and `limit` throw on an unknown key, piece or value.

A harness case cannot call a function between stills. It passes `assign`, `stand`, `level` and `enabled` as `fixtures` to the adapter `registerCapture('fictional-vehicle-makes', …)`, whose gate is `fictional-vehicle-makes/kits`. Each assignment is its own case.

### What each user receives

- **The 29 vehicle family items**: the front-end table, the badge parts and names. Import the GLB parts in the vehicle's `build.py`, place them at sockets `badge-front`, `badge-rear`, `word-rear` and `cap-N`, and join them. A family must not redraw a badge.
- **`vehicle-catalogue`**: `modelName` and the new displayed names. Its rule stays as the fallback.
- **`wheels-and-tyres`**: `wheelRule`, caps and hubcap badges.
- **`vehicle-interiors`**: the cap form scaled to 46 mm for the steering wheel. On an airbag cover it has 1.5 mm of relief.
- **`vehicle-damage-and-deformation`**: the separate part ids. Its statement that no badge appears on any part is true until milestone 2, so its owner must change it then. The kits are not part of the damaged surface.
- **`vehicle-lights`**: badges never sit on a lamp lens, which keeps its rule of no logos on lamps.
- **Customisation shops, dealerships, adverts, phone listings and registration**: `fullName` and flat badge outlines as SVG paths in `makes.json`. Sign makers extrude them.
- **`grt-bus-fleet`, `go-and-intercity-coaches`, `school-buses`**: Rivermark, Beaurivet and Tillbrook badges. Any builder's plate, badge or shown name must be fictional: Beaurivet for its LFS buses, and Rivermark for its Xcelsior and older Orion buses. That spec's owner should add this line.

### Existing code and tests

- Change `src/motors.ts`: add an optional `detail` listener, called at the end of `update` with the detailed parked cars and at the end of `drive` with the detailed moving cars. Change `src/cabins.ts` to report the car whose door copy is shown. The feature host starts after `Motors` is made (`src/main.ts` line 207), so the listener is set later and is called immediately when set. `main.ts` calls `update` at line 664 and `drive` at line 878.
- Delete lines 196 and 198 of `tools/vehicles.py`, and in milestone 3 the two block lines in `make.py`. `make.py` also lists `tools/vehicles.py` as an input, so its recorded inputs change in milestone 2 too. Then run `asset.mjs catalogue --out DIR` and `tools/things/asset-pipeline/compatibility/install.mjs`, which rewrite `public/assets/things/asset-pipeline/compatibility.json`. `npm test` does not include `tools/things/asset-pipeline/catalogue.test.mjs`, so run it too. `tests/fleet-grade.test.mjs` checks the quest and visitor bodies.
- `src/driver-contact.ts` line 146 relies on the door pull in `tools/vehicles.py`, which does not move.
- `src/fleet-market.ts` has 52 listings with real makes and models, and `src/fleet.ts` line 26 has the id `SIM-CIVIC-01`. The catalogue replaces those listings. Keep the id as a reviewed exception, because it is stored data that the player never sees.
- Run `npm run check`, `npm test` and `npm run verify`. Existing tests must pass without a changed expectation, except stored hashes of the four bodies.

## Coverage

- **Makes**: all 38 have every form their row allows. `audit()` lists any missing one.
- **Models**: all 113 catalogue models have a name record. The 89 on shared bodies have model names on the car. The other 24, pickups and large vans, have no shared body, but their kits are built here too.
- **Cars**: all 6,663 entries in `site.cars` (1,681, 1,673, 1,701 and 1,608 of bodies 0 to 3) resolve to a make, a generation and a list of pieces. The same applies to every moving car and to copies used for open doors. The quest car is one make, and the three visitors stay plain until the catalogue's milestone 3.
- **Other vehicles**: the 49 rows of buses, trucks, machines and cycles in the catalogue have no make today. Milestone 4 supplies one allowed list per row, for example `highway-tractor` to Ironvale and Harrowgate, `box-truck-5m` to Takuhara chassis with a Longbarrow body, `fire-pumper` to Harrowgate, `school-bus-full` to Tillbrook, `golf-cart` to Ochrefield and `city-bicycle` to Kestwick. A row with no list fails the audit.
- **Real names**: scan the built JavaScript, all JSON under `public`, all text drawn on signs, and the material and node names inside every GLB. The catalogue's `sources.json` list of real names does not exist yet, so build the list from the 52 listings and the makers named in References, with a reviewed list of ordinary words. Print file, position and word.
- **Real marks in pictures**: list every texture under `public` that shows a vehicle or an advert. A person looks at each once and signs the list with a date.

New makes, models or vehicles fail the audit until they have a name record.

## Art direction

Badges are small castings, not stickers. The metal is the material library's `metals` family: brushed or bright steel tone `#c1c5c8`, roughness 0.20 early and 0.33 late, metalness 1. The black finish is `#121315` at roughness 0.45. Backplates are `#17181a` plastic. Colour fills are allowed on five badges only, as a recessed enamel 0.8 mm deep: Lakeshire `#1f4f73`, Tanemori `#2f6146`, Halbrook `#8c2f22`, Beaurivet `#2b4a86` and Casarotti `#b8892b`. Everything else is metal.

A good badge passes three looks. In silhouette, 24 pixels wide, it can be told from the other 37. In side light, the bevel shows one bright and one dark edge. Head on, the car shows between its strokes, except on the front backplate. Use at least three different overall proportions among any five makes that often park together.

Avoid the usual signs of a generated logo: perfect symmetry everywhere, a letter in a circle, a swoosh, a shield with a crown, thin lines that vanish, and many badges in one weight. Do not add a year, a slogan or a country.

Letters need optical spacing by eye, not equal gaps. Check the pairs RV, AV, LT, RR and TT. Wide-spaced late lettering has gaps of 0.8 to 1.6 letter widths.

**Matching levels.** Each reduced kit must look the same as the full one at the distance where it takes over. Silhouette, colour and brightness come first. When rounded edges are removed, keep the normals of the full kit on the simpler shape so the glint stays in place. Compare them in the game from one fixed camera. At the switch, no pixel may differ by more than 1 of 255 in any channel, and coverage must be identical. If a kit fails, move its switch farther away. If no distance passes, keep it at the full level.

One older difference stays. At 43 m today's bodies change to a much simpler shape, and the kit leaves with its body. A 0.12 m badge covers 846.3 × 0.12 / 43 = 2.4 pixels there. This item must not make that step larger outside the badge's own pixels. The family items remove it.

Compare finished kits with the reference `sedan` under the pipeline's fixed lights.

## Milestones

```json
[
  {
    "title": "Clear the names and serve one register",
    "goal": "makes.json, the generated data module and the functions return 38 makes and 113 models with displayed names and the 23 renames. Each name has a dated register search in class 12. The scan finds real names in the built game and reports them. The picture does not change."
  },
  {
    "title": "Fix badges to parked and moving cars",
    "goal": "The two blank blocks are gone from the four shared bodies. Seyori, Kazuno, Onaru, Broadwell, Cairnway and Falkenau have front and rear kits in both generations at three levels, drawn on detailed cars in one batch. A car whose make has no kits yet is plain. Makes come from the catalogue's own rule."
  },
  {
    "title": "Finish the other 17 makes on shared bodies",
    "goal": "All 23 makes and 89 models that use the four bodies have kits, and so does the quest car. This includes missing badges, late loading, the memory limit and matching levels. All 6,663 parked cars resolve to a make and kits."
  },
  {
    "title": "Add luxury, electric, truck, bus and cycle makes",
    "goal": "The remaining 15 makes, the 24 pickup and van models and the four classic wordmarks have finished parts, and all 49 other vehicle rows have a list of allowed makes. Family builders can import every part."
  },
  {
    "title": "Supply wheel caps, hubcaps and wheel rules",
    "goal": "Every wheel row has caps and hubcap badges at three levels and a wheel rule that wheels-and-tyres can read. Caps fit the hubs of all four present bodies and are drawn there."
  },
  {
    "title": "Cover both cities and prove no real mark remains",
    "goal": "The audit passes for every car, model and vehicle row in Waterloo and Kitchener. The scan covers scripts, data, signs and models with no unreviewed real name, and a person has signed the picture list."
  }
]
```

## Acceptance checks

No check below has been run. Positions, distances and free space were computed from the project's world data in Node. The cameras, poses A, P1 and P2, and the cars were then seen in the game at `3bf1df27`. "Harness" means a `capture-harness` case with device `desktop`, viewport [1440, 900], `when` `2026-06-16T12:00:00-04:00`, seed 1, sky `Clear`, `wait` of `game`, `fonts`, `terrain`, `pose` and, from milestone 2, `fictional-vehicle-makes/kits`, which waits for the pieces named in `fixtures`. "Live" means a browser script on Ralph with `?qa`, because the harness cannot reload, block files or run on real time. Positions are metres east, up and south. Angles are radians in the harness convention, where positive pitch looks down.

Fixed close cameras, 2 m from the bumper:

|Name|Car key|Camera at|Angles|
|---|---|---|---|
|F0 sedan front|`262.47/-248.59/0`|(264.490, 8.70, −244.714)|[0.4813, 0.28]|
|F1 utility front|`257.45/-246.19/1`|(255.372, 8.90, −250.082)|[−2.6512, 0.31]|
|F2 hatch front|`245.23/-239.36/2`|(243.191, 8.45, −242.964)|[−2.6263, 0.29]|
|F3 sport front|`250.09/-242.19/3`|(248.095, 8.65, −246.012)|[−2.6616, 0.31]|
|R0 sedan rear|`262.47/-248.59/0`|(260.446, 8.95, −252.458)|[−2.6603, 0.30]|
|R1 utility rear|`257.45/-246.19/1`|(259.528, 9.05, −242.298)|[0.4904, 0.28]|
|R2 hatch rear|`245.23/-239.36/2`|(247.276, 8.65, −235.751)|[0.5152, 0.29]|
|R3 sport rear|`250.09/-242.19/3`|(252.079, 8.80, −238.361)|[0.4800, 0.28]|

For these cameras the player stands at pose A, (255.994, −245.413), yaw −1.0804, pitch 0.18.

Player pose P1 is (253.439, −249.185), on the walk 3 m from the utility's front badge. Use yaw −1.5145 so the body does not cover the badge, and pitch 0.18. A shop wall pulls the camera in to 5.2 m from the badge, about 17 pixels high. Player pose P2 is (260.769, −242.734), floor 7.195, 2.56 m from the middle of the rear bumper. Use yaw 0.77 and pitch 0.18. The camera there is about 4.85 m behind the player with a lens near 55°, so the badge is about 14 pixels high. Use F1 and R1 to judge size and letters. A passer-by can cross any view, so the fixture hides people.

Wide pose W is the catalogue's: a fixed camera at (−231, 30.57, −864), angles [1.5708, 0.5003], with the player at (−267.54, −862.00). There are 139 parked cars within 43 m of that player, so the limit of 78 detailed cars is reached.

1. Milestone 1, Node. `makes()` has 38 entries with unique ids and unique displayed names. `modelName` returns the 23 renamed values in the table and the catalogue's rule for the other 90, 113 in all. `modelName('broadwell','drover-hd')` is "Bucksaw HD" and `fullName('isekiam','rill',2018)` is "2018 Itsukami Rill". An unknown make returns `undefined` from `makeOf`. Every name record has a date, three register results and a verdict.
2. Milestone 1, Node, edge case. The name checker rejects "Rourke", "Isekiam", "Toyata" and a model "Lark", and gives rule 1, 2, 1 and 3 as the reasons. It accepts "Corrigan" with a note about a freight company. The scan of a test file finds "Honda Civic" and does not report "Civic Holiday".
3. Milestone 1, harness, normal and wide views. Record P1 with the player camera and W, tick 0, from a build before the change and one after it. The `wait` list has no adapter gate, because milestone 1 has no layer. Images, draw calls and triangles are equal.
4. Milestone 2, harness, normal view. Four cases: assign a 2012 Cairnway Knap and a 2022 Cairnway Tor to `257.45/-246.19/1`, and take F1, R1, P1 and P2 for each. The Tor did not exist in 2012. The front shows four stacked stones and no blank block. The 2012 rear has a badge and two names. The 2022 rear has spaced letters, a model name and no badge. At F1 the camera is 2.000 − 0.0665 = 1.934 m from the badge along the ground, a depth of 1.934 / cos 0.31 = 2.031 m. The 116 mm badge is 846.3 × 0.116 × cos 0.31 / 2.031 = 46 pixels high, within 3. P1 and P2 only have to show no blank block.
5. Milestone 2, harness and Node, all bodies. Take F0 to F3 and R0 to R3 with one of the six makes assigned to each car, using a model of that body. By ray casts in `check.mjs` against the rebuilt body, no letter has a gap above 0.5 mm or sinks more than 0.5 mm, every rear piece keeps 12 mm from lamps, bar and plate, and no part projects more than 14 mm at the front or 10 mm at the rear.
6. Milestone 2, harness, wide view and cost. Take W, tick 0, in two cases with the fixture `enabled` true and false. `walk.info()` sums every pass in the frame, so the difference in calls is the layer's total. It is exactly one, with none from shadow or mirror passes. It adds at most 130,000 triangles, and `counts()` reports 78 parked cars. With the layer off, the image equals a build that has only the blocks removed.
7. Milestone 2, live, edge case. At pose A enter the utility and drive 30 m over a kerb. By `audit()` each piece stays within 0.5 mm of its place on the body. Open the door of a parked car, and pull the driver from a stopped traffic car: each time one copy of each piece is visible, never two and never none, and the make does not change. In a new session note the make of a parked car at pose A, do not drive it, reload and return: the make is the same.
8. Milestone 3, harness, matching levels. For each of the 23 makes and both generations, use the fixture `level` to force the full and the reduced pieces from the same camera at the switch distance, on F1 and R1 moved back along their own line of sight. This is geometry only, so a make may be put on a body it does not sell. Every pixel differs by at most 1 of 255 in each channel, coverage is identical and the mask of the kit is not empty. 1 passes and 2 fails.
9. Milestone 3, harness, normal view. At F1 and R1, assign Aurelis Rho 2020, Hoshiro Sorrel 2014 and Itsukami Rill 2018 in three pairs of cases. The Sorrel has a rear badge and the other two have spaced letters. Names on the car equal `makeOf` and `modelName` letter for letter. A person who has not seen the table matches the 23 front badges, cut from F1 stills and scaled to 24 pixels, to their full-size pictures with at least 21 correct.
10. Milestone 3, live, wide view and performance. On Ralph at the player position of W, record 600 frames with the layer on and off, three runs each. The median added time is at most 0.3 ms CPU and 0.3 ms GPU, and geometry by `counts()` is at most 19 MB. `renderer.info.memory.textures` rises by the batch's own data textures only. Read that from an empty batch first. Use a frame timer, because the time in `walk.info()` does not update while the game is frozen. The project has no GPU timer query, so add one.
11. Milestone 3, live, edge case. Block all Onaru files. Onaru cars stay plain, no other badge appears on them, three retries happen at 2, 8 and 30 s, and the game keeps running. Unblock and reload: the badges return. Then call `limit(20)` at W and share 20 model names among all detailed cars except the farthest, which gets a 21st: only it has no model name, and memory does not grow. At limit 140 it appears by the loading rule.
12. Milestone 3, Node. All 6,663 cars resolve to a make, model, year and list of pieces. Two runs give the same result. `257.45/-246.19/1` is a 2023 Onaru Fold, `252.57/-243.25/0` a 2004 Hoshiro Teal and `250.09/-242.19/3` a 2022 Tanemori Apex, as in the catalogue spec. For body 1, whose 1,673 cars have a Seyori weight of 6,957 / 44,000 = 15.8%, the expected number is 264.5. The count is between 220 and 310, which is three standard deviations of 14.9 either way.
13. Milestone 4, harness, normal view. The adapter's `stand` puts parts on a plain grey panel at (−233.5, 60, −864), 2.5 m in front of a fixed camera at (−231, 60, −864) with angles [1.5708, 0]. Show the 15 makes in turn. The view has the game's 56° angle, and an Ironvale badge 190 mm wide covers 846.3 × 0.190 / 2.5 = 64 pixels, within 2.
14. Milestone 4, harness, wide view and edge case. Put all 38 front badges, or the rear one for Longbarrow, on the same kind of panel in a grid 7 wide and 6 high. In one case the panel is 4 m away, at (−235, 60, −864), with 0.3 m spacing and each badge scaled to 0.1134 m on its longer side, which is 846.3 × 0.1134 / 4 = 24 pixels. All 38 can be told apart by silhouette. In a second case it is 30 m away, at (−261, 60, −864), at true size with 1 m spacing. Badges are only about 1 to 6 pixels there, so check only that all 38 are present. The pixel test of check 8 passes for each at its switch distance. In Node, a Quillon of 2012 gives the late badge and a Pellham of 2020 the early one.
15. Milestone 4, Node and performance. `asset.mjs check` passes for every piece, with small pieces within 2,000 / 500 / 100 triangles and longer words within 8,000 / 2,000 / 500. All 49 other vehicle rows return at least one make. A test vehicle with all parts joined gains no more than 5,200, 1,540 and 348 triangles and two draws.
16. Milestone 5, harness and live, normal view. At pose A with the player camera, assign Wendlau Hain 2014 to the utility beside the player. The front wheel shows a 64 mm cap with the leaf badge, centred within 1 mm by `audit()`. Then, live, drive 5 m: the cap turns, steers and rides with the wheel. Assign Tokagi Midge 2018 to the hatchback of F2. That camera cannot see the wheels, so use `audit()`: the 54 mm cap stays inside the 75.6 mm hub cover.
17. Milestone 5, wide view, edge case and performance. At W, caps are drawn in the same batch, so check 6 still finds one added draw call. The total stays within 150,000 triangles, and check 10 passes again with a geometry limit of 20 MB. A winter steel wheel has no badge. `wheelRule('evarra', 2012)` returns the late rule. A make with no wheel row returns `undefined`.
18. Milestone 6, Node. `audit()` reports no missing name, generation, kit or vehicle row. The full scan finds no real make or model outside the reviewed list in scripts, public data, sign text or GLB names. A build with "Toyota" put into a sign and "f150" into a GLB node name fails twice and gives both places.
19. Milestone 6, harness and live, normal and wide views. Repeat P1, P2 and W in the finished build. Then, live, drive slowly for 2 minutes through one Waterloo and one Kitchener car park with the player camera, taking a still every 10 s. No detailed car shows a blank block or a real mark, and `of(key)` agrees with its lettering. Compare the dialog name too if catalogue milestone 2 is built. Today the dialog shows only a body word.
20. Milestone 6, live, edge case and performance. Load the game with a clean profile, go to P1 as soon as it is playable, and look away and back. Badges do not appear on a watched car within 30 m except as the loading rule allows. Record the time until the player can move in five loads with and without the feature. The median added time is at most 50 ms, a chosen limit, and no make is fetched until a car is within 80 m.

## Out of scope

- Vehicle rows, shares, prices and which car has which make, except the stand-in for its rule: `vehicle-catalogue`.
- Complete vehicle bodies, grilles and lamps: the vehicle family items.
- Wheels, tyres and plain hubcaps: `wheels-and-tyres`.
- Dashboards and steering wheels: `vehicle-interiors`.
- Lamp behaviour and light levels: `vehicle-lights`.
- Dealership buildings, showroom signs and adverts: the items for those places.
- Bus and coach liveries, fleet numbers and operator names: `grt-bus-fleet`, `go-and-intercity-coaches` and `school-buses`.
- Licence plates and registration records: `vehicle-registry-and-plates`.
- Legal clearance.
