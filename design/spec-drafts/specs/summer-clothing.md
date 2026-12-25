# Summer clothing

## Summary

When this item is finished, residents of Waterloo and Kitchener own and wear 67 original summer garment patterns in 662 colour and print variants: T-shirts, tank tops, shorts, sundresses, skirts, linen shirts, sandals, slides, flip-flops, sun hats and swimwear. The seasonal pieces come out on the first day in May that feels like 24 °C or more, and they go away at the end of Labour Day. On a hot July day about half the people outdoors in free time are in shorts, about one in five is in a dress or skirt, more than a third wear open shoes and about a quarter wear a sun hat. Dress and skirt hems move with the walk and the wind while a sewn-in liner keeps the wearer covered. Swimwear appears at pools, splash pads and beaches, and people change into it only where changing is allowed. Every piece is a real owned object with a pattern, a material and a place in somebody's closet or bag.

## References

Every web page below was read on 24 December 2026. Entries marked "search summary" were read only as search results, so their numbers are size guides. No game footage was timed. Cloth timing comes from the clothing-layer-system spec.

* [City of Waterloo pools and splash pads](https://www.waterloo.ca/parks-and-trails/explore-our-parks/find-a-splash-pad-or-pool/), undated. The Waterloo Park and Albert McCormick splash pads open on 1 June, Eastbridge Green opens on 3 June and Blue Beech Park opens on 4 June. All close on Labour Day and run from 10:00 to 19:00. The page says that only the Waterloo Park splash pad has changing rooms. Take the rule that most families arrive at a splash pad already wearing swimwear.
* [Waterloo Park splash pad](https://www.waterloo.ca/parks-and-trails/waterloo-park/waterloo-park-splash-pad-and-fountains/), undated. It confirms the dates and hours, and says change rooms, washrooms and shade are nearby. Swimming is not allowed in Silver Lake, so no resident swims there. The game already lets the player swim in the lake (`src/physics.ts`). Leave that unchanged, and never force the player to change clothes for it.
* [City of Kitchener pools](https://www.kitchener.ca/pools-and-swimming/pools/), undated. It says that "Proper bathing attire must be clean and used specifically for the purposes of bathing. It should not constrict bather mobility in the water." Take the rule that everyone in pool water wears swimwear and never street clothes. The page places the outdoor pools' season between June and September.
* [Kitchener summer splash pass](https://www.kitchener.ca/news/posts/splash-into-summer-with-a-kitchener-summer-splash-pass/), 4 May 2026. The pass runs from 1 June to 7 September 2026, which is Labour Day.
* [Kitchener splash pads](https://www.kitchener.ca/news/posts/city-splash-pads-open-for-a-fun-filled-season/), 14 May 2024. Open daily from 9:00 to 21:00; children under 9 must be supervised. Take the mix of children in swimwear and adults in day clothes.
* [Kitchener Pools and Splash Pads layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Pools_and_Splash_Pads/FeatureServer/0), live layer without a stated revision date. It returned 17 features: 9 splash pads, 4 indoor pools and 4 outdoor pools, with coordinates.
* [University of Waterloo packing advice](https://uwaterloo.ca/international-experience/blog/packing), undated. "Light-weight clothing is best" for spring and summer, with no dress code. Take casual T-shirts and shorts as the campus norm.
* [Region of Waterloo weather in May 2020](https://globalnews.ca/news/7025071/waterloo-weather-may-2020/), May 2020, search summary. No day passed 20 °C until 16 May that year. Another summary gave the airport's mean daily May maximum as 19.0 °C for 1991 to 2020. Both support opening on a warm day, not a fixed date.
* [Health Canada sun safety basics](https://www.canada.ca/en/health-canada/services/sun-safety/sun-safety-basics.html), undated, search summary. It advises a wide-brimmed hat at a UV index of 3 or higher, possible from 11:00 to 15:00 between April and September. A related summary gives 7.5 cm as the smallest useful brim.
* [Gildan 5000 size chart](https://www.cleansizecharts.com/pages/size-chart/gildan-5000), undated, search summary. A medium T-shirt is 20 in wide, 29 in long and 17 in from the centre back to the sleeve end, in 5.3 oz per square yard cotton. Take the size of a regular shirt only, and do not copy its label.
* [Swim trunk length guide](https://coofandy.com/blogs/guides/mens-swim-trunks-length-guide), undated, search summary. Common inseams are 5, 7 and 9 in.
* [Skirt length chart](https://theskirtedit.co.uk/blogs/news/skirt-lengths-explained), undated, search summary. Knee skirts are about 55 to 60 cm and midi skirts about 65 to 85 cm from waist to hem. Midi dresses are about 41 to 45 in from shoulder to hem.
* [Two-strap cork sandal](https://www.birkenstock.com/us/arizona-birko-flor/arizona-core-birkoflor-0-eva-u_1.html), undated, search summary. It has a contoured cork footbed, an EVA outsole and two buckled straps. Take the construction only, not the design.
* [Clothing layers](clothing-layer-system.md) and [Wardrobes](wardrobe-generator.md) define fit, cloth, transfers, collections and daily choice. This spec adds to them and does not replace any of their rules.

## Player experience

On a cool morning in early May the player sees jackets, long trousers and closed shoes. On the first afternoon that feels like 24 °C, people who leave home come out in shorts, dresses, sandals and sun hats. Nobody changes in the street. A person in view keeps the same outfit until they are home or, for looping passers-by, out of the active crowd, so the change spreads over a few hours.

In July the player walks up to the Waterloo Park splash pad. Children in swim shirts and trunks run through the jets. A parent in a linen shirt stands under the shade sail, and another parent in a sundress and straw hat carries a pair of small sandals. From the normal camera jersey falls close and smooth, while linen holds small sharp creases at the elbow and waist. A midi skirt swings behind the leading leg and settles after the person stops. Sandals show the foot, and flip-flops drop away from the heel at each step.

The player can own and wear the same pieces. Changing them uses the appearance screen and the clothing system, and this item adds no key, prompt or wait. Clothes never slow the player. Running in slides has the same speed as running in shoes.

On the day after Labour Day the sandals, sundresses and sun hats are gone from the streets even if it is warm. T-shirts and shorts remain, because the wardrobe chooses those by temperature.

A good version looks like many different people who dressed themselves. A bad version has matching shorts, legs that clip through a hem, stiff cone skirts, feet that sink through a sandal, hats that cut through hair, swimwear on King Street, or a crowd that changes clothes at the same instant.

## Behaviour and numbers

### Season

Keep one season record per calendar year: `{year, opened, source}`. The season decides only whether the seasonal pieces may be chosen. It never changes the thermal target, which stays with Comfort as the wardrobe spec requires. The seasonal pieces are tank tops, linen shirts, sundresses, skirts, sandals, slides, flip-flops and sun hats. T-shirts and shorts are not seasonal. They follow the wardrobe's own rules all year. Swimwear follows the venue all year.

* From 1 May 00:00 to 31 May 24:00 Toronto time, read the outdoor sample at the campus reference point, east 17.65 m and south 66.70 m, ground 5.6905 m. Subscribe to EnvironmentState under the owner `summer-clothing`. Its listeners run in turn inside the publication, so the listener only marks the season as due. The next feature update reads `at({x,y,z})` and passes the sample to `Comfort.resident(sample, false, 0)`, at most once per 10 game minutes, a chosen limit. When the returned `target` is `summer`, which means an apparent temperature of 24 or more, open the season at that instant with source `warm-day`. Equality opens it.
* Commit only when the sample's instant equals `clock.now().instant`. EnvironmentState also publishes previews and test pins at other instants, and those must never open the season.
* Once open, the season stays open through cold days. The daily thermal target keeps people warm on those days.
* If the season has not opened by 1 June 00:00, open it then with source `date`. This is chosen to match the start of the splash season.
* Close the season at 00:00 on the day after Labour Day. Get Labour Day from the game clock's holiday name `Labour Day`, which is the first Monday of September. The last seasonal dates are 7 September 2026, 6 September 2027, 4 September 2028 and 3 September 2029.
* Outside 1 May through Labour Day the season is closed at every temperature.

The boundaries were computed with the installed Comfort code in calm air. At 23.9 °C and 30% humidity the apparent value is 23.9, the target is `light` and the season stays closed. At 24 °C and 30% it is 24, the target is `summer` and the season opens. At 22 °C and 50% it is 23.777 and the season stays closed.

### Pieces people own

The wardrobe's opening collection already holds the T-shirts and the one pair of shorts. This item supplies patterns for those. It also issues extra seasonal units under its own provider key, so the wardrobe's 25-unit recipe and its audit counts do not change. Issue the extras once per resident aged 2 or more.

For every ownership draw use the first `random` value seeded by `seed(JSON.stringify([worldSeed,1,id,"summer/own/"+name]))`, where `seed` is the function exported by `src/things/resident-model/index.ts`. It is not a method of the Residents service. This is the wardrobe's own method. A resident owns the piece when the draw is strictly below the share. All shares are chosen, because no local survey of closets was found.

| Unit | Draw name | Share by age |
|---|---|---|
| Open footwear, one pair | `open` | 0.85 at every age |
| Swim set | `swim` | 0.95 below 18, 0.75 from 18 to 64, 0.50 from 65 |
| Sun hat | `hat` | 0.80 from 2 to 12, 0.40 from 13 to 64, 0.60 from 65 |
| Tank top | `tank` | 0.50 below 65, 0.20 from 65 |
| Linen shirt | `linen` | 0.30 from 18, none below 18 |
| Sundress | `dress` | 0.25 at every age |
| Skirt | `skirt` | 0.25 at every age |

Choose the open footwear type with the draw `open-kind`: below 0.45 is a sandal, from 0.45 to below 0.80 is a slide and from 0.80 is a flip-flop. Choose the cut inside each family with `cut/FAMILY` and the variant with `variant/FAMILY`, each as floor(n × draw) over the stable key order.

**Which residents.** The 2,493 people in `population.json` are not the people seen walking today. Street walkers, sitters, shop patrons, riders and drivers are created by `role()` in the resident model from their route or seat. They have IDs such as `["walk",…]`, ages from 18 to 65 (5 to 17 for school duty), and no entry in the population file. Apply the same draws to them by canonical ID, issue their units when first dressed, and count them separately in every audit. Of the town residents, only a few have a body today: p0001 to p0004, p0018, p0021, p0026, p0054 and any that the picnic draws.

The town data has no field that says who likes dresses, skirts or a particular swim cut. If a later profile states a preference with authority, it always wins, both to add and to refuse a family. Without one, use the draws above for everybody and mark the result `inferred`. Never read a preference from a name, a face, a home, a language or a job. When a population or character owner later supplies this preference, its value replaces the draw for units that were never materialised.

A resident with a long-only or other coverage preference receives coverage alternatives instead: a long linen shirt and long linen trousers for the tank and linen units, an ankle-length skirt or long-sleeve dress for the skirt and dress units, and the long swim set. Offer these to anyone who states the preference.

### What people choose each day

Street walkers follow closed loops and have no home stop, so "change at home" would never happen for them. The crowd also reuses at most 43 bodies (26 on mobile). For a role resident, resolve the outfit when the crowd selects them and keep it while they stay selected. Resolve again only on a later selection at least 60 game minutes after the last one. This stands in for a trip home and is chosen. Residents with a home stop use the wardrobe's rule.

Register one pure rule with the wardrobe that returns a requested variant for a resident, a service date and a thermal target. The wardrobe already ranks a requested variant after thermal fit, weather and occasion. A work uniform, a laboratory rule, precipitation or a refusal therefore always beats a summer request.

Each daily draw uses the purpose `"summer/day/"+date+"/"+name` with the same seed method. The rule applies only when the season is open, the target is `summer` or `light` and no precipitation is falling. All shares are chosen to give the mixture described in the player experience.

| Request | Draw | Target `summer` | Target `light` |
|---|---|---|---|
| Sundress, if owned | `main` | below 0.40 | below 0.15 |
| Skirt, if owned and no dress was chosen | `main` | 0.60 to below 1.00 | 0.60 to below 0.75 |
| Shorts or long bottoms, if neither was chosen | wardrobe's `warm/DATE` | wardrobe's share, below 0.65 | wardrobe's share, below 0.25 |
| Tank top, if owned and no dress was chosen | `top` | below 0.40 | below 0.10 |
| Linen shirt, if owned and no tank or dress was chosen | `top` | 0.50 to below 0.90 | 0.50 to below 0.70 |
| T-shirt | `top` | every other case | every other case |
| Open footwear, if owned | `open` | below 0.45 | below 0.10 |
| Sun hat, age 2 to 12, if owned | `hat` | below 0.75 | below 0.35 |
| Sun hat, age 13 and over, if owned | `hat` | below 0.45 | below 0.15 |

A sun hat also requires an accepted outdoor period that overlaps 11:00 to 15:00 local time, which is the period in the federal sun advice. In the `light` target a breathable mid layer may cover the top, as the wardrobe decides. A tank top in that case stays underneath.

These rules were run over all 2,493 people in `public/assets/population.json` with world seed 1, in free time, dry, with the hat hours met and no dress code. The builder's audit must reproduce the counts exactly.

| Count of people | 18 July 2026, `summer` | 18 July 2026, `light` |
|---|---|---|
| Sundress | 232 | 84 |
| Skirt | 256 | 108 |
| Shorts | 1,300 | 572 |
| Long bottoms | 705 | 1,729 |
| Tank top | 392 | 114 |
| Linen shirt | 203 | 113 |
| T-shirt | 1,666 | 2,182 |
| Sandals, slides, flip-flops | 414, 321, 182 | 91, 54, 42 |
| Closed shoes | 1,576 | 2,306 |
| Sun hat | 607 | 233 |

Bottoms and footwear each add to 2,493. In the `summer` column shorts are 52%, dresses and skirts 20%, open footwear 37% and hats 24%.

### Swimwear and changing

A swim set is one owned unit made of one or two fitted parts. Choose its kind with the ownership draw `swim-kind`. Below 18, a draw below 0.60 gives a swim shirt with trunks and the rest gives a one-piece. From 18, a draw below 0.40 gives a swim shirt with trunks, from 0.40 to below 0.75 gives a one-piece with swim shorts, and from 0.75 gives a long set with sleeves to the wrist and legs to the ankle. Every set for a person under 18 covers the torso from the shoulders to the hips. Adults wear trunks without a shirt, or a two-piece, only when their own profile states that preference. These shares and limits are chosen so that a missing preference always gives a covered set.

* In pool water every person wears a swim set. This follows Kitchener's bathing attire rule and applies all year at indoor pools. A person without a swim set does not enter the water.
* At a splash pad the draw is `pad`. A child of 2 to 12 arrives in swimwear below 0.70, a person of 13 to 17 below 0.45 and an adult below 0.10. The others wear day clothes. These shares are chosen from the supervised-family use that the city pages describe.
* A splash pad visitor puts the swim set on at home as the base layer and wears a T-shirt or dress and open footwear over it. At the pad the outer pieces come off only at an accepted opportunity from the splash pad or change-clothes owner, and go into the visitor's bag. Without that opportunity the visitor keeps them on.
* At a pool the set is packed in the bag. The change happens in a change room, never on the deck.
* Swimwear without a cover layer is allowed only inside a registered pool, change room, splash pad or beach zone. The splash pad zone is the pad outline plus 15 m, chosen to include the benches and shade sails. When a planned route leaves the zone, the resident must first put a top or dress and footwear back on. If that is impossible they wait in the zone, and the visit owner receives the reason.
* Children change at home, or in a change room with the caregiver's authorisation. The camera never shows a change.

### Garment sizes

The sizes below are for a medium adult 1.75 m tall. Lengths scale by stature divided by 1.75. Girths follow the generated body plus the stated ease. The human body generator's planned `fitGarment` makes the final fit for every age and build. The game's twelve current character models are single skinned meshes with their clothes modelled in and no bare feet. Fit a garment to one of them only where the clothing system can hide the modelled clothing below it. Otherwise keep that model's own outfit and list it in the audit. Values without a source above are chosen from the ordinary form of the garment.

| Family | Cuts | Main dimensions at medium | Ease at chest or hip |
|---|---|---|---|
| T-shirts | 6: crew, boxy crew, V-neck, pocket, ringer, cropped | Body 0.508 m wide and 0.737 m long; sleeve end 0.432 m from centre back; cropped length 0.52 m; neck rib 20 mm | 80 to 200 mm |
| Tank tops | 5: crew, scoop, racer, ribbed, wide strap | Length 0.68 m; straps 30 to 60 mm wide; armhole 0.23 m deep | 20 to 120 mm |
| Shorts | 8: chino, denim, cargo, drawstring, pleated, linen, long, short | Inseams 76, 127, 178 and 229 mm; hem opening 0.60 to 0.70 m around | 40 to 140 mm |
| Sundresses | 8: strap A-line, tank, wrap, tiered, shirt dress, square neck, long sleeve, child's smock | Shoulder to hem 0.90, 1.10 or 1.30 m; hem 1.6 to 2.8 m around | 40 to 160 mm |
| Skirts | 7: A-line, pleated, wrap, tiered, denim, straight midi, ankle length | Waist to hem 0.42, 0.58, 0.75 or 0.95 m; hem 1.1 to 2.6 m around | 30 to 100 mm |
| Linen shirts | 5: long sleeve, rolled sleeve, short sleeve camp collar, band collar, long tunic | Length 0.76 m, tunic 0.95 m; collar 65 mm; seven buttons of 11 mm | 120 to 220 mm |
| Sandals | 6: two strap, ankle strap, sport strap, fisherman, T-strap, child's hook strap | Sole 28 mm at heel and 22 mm at ball; straps 25 to 40 mm | 4 mm |
| Slides and flip-flops | 4: wide-band slide, cross-band slide, foam thong, leather thong | Slide sole 32 and 25 mm, band 75 mm; thong sole 18 and 15 mm, strap 12 mm | 5 mm |
| Sun hats | 6: bucket, wide straw, packable cotton, neck-flap child, cord-tied, floppy | Brim 75 to 110 mm, bucket 60 mm; crown 95 to 110 mm high | 6 mm around the head |
| Swimwear | 12: 3 trunks, 2 swim shirts, 3 one-pieces, 1 two-piece, 1 swim shorts, 2 long sets | Trunk inseams 127, 178 and 229 mm; fitted pieces follow the body | 0 fitted, 60 to 120 mm trunks |

The cuts total 6 + 5 + 8 + 8 + 7 + 5 + 6 + 4 + 6 + 12 = 67.

At 1.75 m the reference crotch height is 0.788 m, so a 178 mm inseam ends 0.610 m above the ground. A 1.10 m dress from a shoulder height of 1.432 m ends 0.332 m above the ground. A 0.58 m skirt from a natural waist at 1.068 m ends 0.488 m above the ground. Allow 15 mm of variation for posture and drape.

### Cloth motion

Use the clothing system's loose panel solver, its wind cap and its anchor rules without changes. Anchor skirts along the waistband and sundresses at the shoulder and the waist or bust seam. Give the A-line midi skirt 24 columns and 8 rows of simulated points and give shorter or narrower pieces fewer. T-shirts and shorts use only a hem band of 60 mm. Linen shirts use the lower 200 mm of the body and the sleeve end.

At a walk of 1.4 m/s in calm air, a midi hem must swing between 40 and 110 mm at the hem, measured front to back against the hip, and must come to within 5 mm of rest inside 0.9 s of the feet stopping. In a 12 m/s wind no part of a hem rises above the wearer's mid-thigh. Mid-thigh is halfway between the crotch and the knee. These ranges are chosen. If the solver would exceed the limit, clamp the hem angle first and keep the cloth length inside the system's 95 to 105% range.

Every dress and skirt includes an opaque fitted short liner with a 100 mm inseam that is part of the same unit. The liner and the body owner's safety coverage remain in every pose, tear, load level and failure.

### Footwear motion

Supply each open shoe's outline, sole thickness, contact frames and sole tag to the footwear and animation owners. The body stands on the top of the footbed, so the wearer is raised by the ball thickness of the sole. A slide lifts up to 20 mm from the heel at toe-off and a flip-flop up to 35 mm, both returning to zero by the next foot plant. These lifts are chosen. The movement, speed and step times do not change. People with the `street` or `athletic` style wear socks with slides on the draw `socks` below 0.25, a chosen share. Socks are never worn with flip-flops.

### Hats

A sun hat uses the clothing system's scalp rings and sends compression to the hair owner. The brim stays at least 15 mm above the eyebrows. Only the cord-tied and neck-flap hats have a chin cord. A hat never blows away and never blocks movement. In a fall or an explosion the clothing system and physics decide whether it comes off.

## States and edge cases

* **A unit** is owned, stored, packed, reserved, worn, displaced or gone. Those states belong to the wardrobe, clothing and inventory owners. This item adds only the season record and the requested variant.
* **Season opens while people are outside.** Nobody changes. New requests apply at the next wake, home stop, authorised change or, for role residents, permitted reselection.
* **Season closes at midnight on Labour Day.** A person outside after midnight keeps their outfit until their next permitted change. Stored seasonal pieces stay in the closet. No piece is deleted.
* **Clock moves forward.** After a jump that crosses 1 June, open the season with source `date` at that boundary. Do not invent a warm May day from missing weather. After a jump past Labour Day, close it at the boundary.
* **A preview or test pin is shown.** The game clock itself never moves backward. Compute the season for a previewed instant without saving it. A committed open date never moves later in the same year.
* **New game in May.** With no record, the season stays closed until the reference sample reaches the `summer` target. A new game between 1 June and Labour Day starts open with source `date`.
* **Rain.** A resident who leaves in rain gets the wardrobe's closed footwear and shell. If rain starts while they are out, they keep their clothes and weather-reactions decides about shelter. Wet cloth uses the wetness field from clothing-wear-dirt-and-wetness.
* **Cold day in June.** At a target of `jacket` or colder this item requests nothing. The wardrobe picks its own layers.
* **Laboratory, kitchen, uniform or funeral.** The occasion owner's rule decides. A student with a lab wears long bottoms and closed shoes even in July.
* **Seated wearer.** Shorts, skirts and dresses pass the clothing system's seated fit. A skirt rests on the seat and the liner stays covered. A chair cannot push the hem through the thigh by more than the system's clearance.
* **Contacts.** Clothing has no movement collision. When two people bump, neither body is moved by cloth. A hat brim that meets a wall or door frame bends up to 30 degrees and then passes, chosen so that a hat never stops anyone. A closed door blocks a change-room opportunity as its owner states.
* **Weather and shelter.** A person under a roof or behind glass uses the sample at the outdoor end of the planned trip, as the wardrobe states.
* **Damage.** A tear follows the clothing system's rules. A torn strap leaves the other strap and the safety coverage in place.
* **Loss or theft.** A stolen pair of sandals is not replaced. The rule then finds no open footwear and the person wears closed shoes. Footwear left beside a splash pad remains an owned unit that another person can take, with the ordinary witness and theft rules.
* **Startup failure.** An error thrown from any feature's `setup` stops every feature and the map, and an error in `update` removes this feature and everything that requires it. Catch asset, save, catalogue and registration errors inside this feature, report them in `audit`, and run with the affected cuts switched off. Never fetch a garment file during `setup`.
* **Asset failure.** Prepare the complete outfit before showing it. If one file fails, keep the previous outfit and let the clothing system retry. Never show a person with a missing piece. After the final failure use the resident's wardrobe base outfit and report the pattern ID.
* **Stop and restart.** On stop, release registrations, requests and textures once in reverse order through `ctx.onCleanup`. A result that arrives from an earlier start disposes its own data and changes nothing. A restart registers the same revision and does not issue units again. `walk.things.stop()` and `walk.things.restart()` act on all features, never on one.
* **Reload.** Save the season record, the issued unit keys and their catalogue revision through `ctx.saved`, `accepts`, `save()` and `ctx.checkpoint()`. A checkpoint does nothing until the feature host is ready, so make the first one from `update`. Do not save draws, meshes or previews. If the saved record is damaged, keep the bytes protected, compute the season from the date alone and report it. An existing save receives the extra units once, and no worn outfit changes until the next permitted change.
* **Age change.** A birthday never removes or reissues a unit. An outgrown piece is unavailable until its owner replaces it.
* **Under 2 years.** The wardrobe's suits remain in use and this item issues nothing.

## Interfaces

Place code in `src/things/summer-clothing/`, Blender recipes and the test tools in `tools/things/summer-clothing/`, and exported files in `public/assets/things/summer-clothing/`. The descriptor has the ID `summer-clothing` and version 1. It requires feature-modules, save-state, game-clock, environment-state, temperature-and-comfort, resident-model, inventory-and-ownership, material-library, asset-pipeline, clothing-layer-system and wardrobe-generator.

**What exists today.** The first nine of those are installed. Clothing-layer-system, wardrobe-generator, the body generator, the daily planner and every neighbour listed below are not. The feature host stops the whole game when a `requires` entry is not installed. Build and install Clothing and Wardrobe first, and do not register this feature before both are present. `ctx.get` works only for IDs in `requires`, so do not probe for the other partners. They list `summer-clothing` in their own `requires` and register themselves through the functions below.

**Existing code.** A search of `src/` found no swimwear, sandal or sun hat code, so nothing has to be replaced or deleted. The Waterloo Park spray, the Silver Lake beach with twelve parasols, and flat painted water at the PAC and WMRC pools already exist as scenery without visitors in swimwear. Keep the twelve current character models and their outfits as the fallback. Keep `src/park-season.ts` and `src/park-splash.ts` unchanged. The only shared edit is a new `summerQA` getter beside the other test getters in the `walk` object in `src/main.ts`, which exists only with `?qa`, plus the normal feature registration.

**What this item provides**

* `season(instant)` returns `{open, year, opened, source, closes}`.
* `catalogue(filter)` returns the immutable pattern and variant list with family, cut, fit range, coverage, finish, swatch, packed size and sole tag. Shops and sewing use it.
* `request(actor, date, target)` returns the requested variants, the draw values and the `inferred` flags. It has no side effect.
* `padOutfit(actor, date)` and `swimSet(actor)` return the splash pad decision and the owned set, or a reason.
* `coverAllowed(actor, point)` says whether swimwear without a cover layer is allowed at a point.
* `registerVenue(owner, revision, {id, kind, zone, opportunity})` adds a pool, change room, splash pad or beach and returns its removal function. Any other `kind`, a repeated ID or an empty zone throws and names the value.
* `registerWetness(owner, read)` and `registerPreference(owner, read)` accept one owner each and replace the fallbacks below.
* `subscribe(owner, fn)` sends `season:open` and `season:close` once each with the instant and source. Deliver them from the feature update, not from the clock or environment publication, and catch and report a listener's error.
* `audit(date, target)` returns the counts in this spec, missing files and absent partners.

**What this item uses**

The Clothing, Wardrobe and body functions named here come from their specs and are not in the code. Check their final names when they are installed.

* Clothing: `registerPattern`, `previewOutfit`, `prepareChange`, `commitChange`, `cancelChange`, `outfitFor`, `observe` and `audit`. It decides fit, layer order, cloth and tears.
* Wardrobe: `register(source, revision, entries)` with consecutive revisions from 1. The catalogue entries carry its thermal function, occasions, coverage, sole and weather fields. The daily rule is registered as one of its rule additions. If the built version accepts only catalogue entries, set the requested variant on `propose` through a small adapter. The wardrobe always makes the final choice.
* Clock, EnvironmentState and Comfort as described under Season. Inventory keys are `itemId("summer-clothing",JSON.stringify([canonicalId,family,0]),0)`. Materialise a unit only when it is worn, seen in a closet, moved or sold. Inventory takes them through `register("summer-clothing", revision, {units, remove})`, where each unit needs an owner, a definition and a place. It accepts only the next consecutive revision, so queue new units, send one batch per feature update and save the last revision. Never send a batch built on an old revision.
* Human body generator: `fitGarment` and bare arms, legs and feet. If the body has no bare foot, use a labelled fallback in which the sandal GLB includes a simple foot surface that uses the body's skin material. Remove the fallback when the body owner supplies feet.

**Connections with neighbours.** No wishlist item depends on this one. The following items meet it.

* `footwear` owns gait profiles, wear and shoe behaviour. This item owns the ten sandal, slide and flip-flop patterns and gives footwear their outlines. If footwear is absent, use the default walking contact.
* `surface-footstep-foley` reads the sole tags `cork`, `foam` and `leather`. Without it the current footstep sound plays.
* `headwear-and-eyewear` owns sunglasses, caps and hat behaviour. This item owns the six sun hats.
* `athletic-wear` owns gym shorts, training tanks and competition swimwear.
* `public-swimming-pools`, `kitchener-arenas-and-pools`, `splash-pads` and `sport-big-splash-waterpark` decide who visits and when. They call `swimSet` or `padOutfit` and supply the zone and changing opportunity through `registerVenue`. Until they are installed, this item registers the existing Waterloo Park pad outline itself and only the test control places people in swimwear. That one entry gives way when a pad owner registers the same ID.
* `change-clothes` owns the change action and privacy. Until it is installed, use only the wardrobe's home opportunity.
* `clothing-wear-dirt-and-wetness` owns wetness. Until it is installed, a swim set at a splash pad or pool uses wetness 1 while in water or spray and dries evenly to 0 in 30 min, a chosen value. The fallback stops when the owner registers.
* `spring-and-fall-layers` and `winter-outerwear` own the outer layers. `cultural-and-religious-dress` owns its own garments and may place its rules above any request here.

## Coverage

The rules apply to every resident aged 2 or more in both cities. Placement comes from people and their schedules, so no garments are scattered on the map.

* The population file has 2,493 people: 304 aged 2 to 12, 230 aged 13 to 17, 1,613 aged 18 to 64 and 346 aged 65 or more.
* With world seed 1 they own 2,084 pairs of open footwear (914 sandals, 754 slides and 416 flip-flops), 1,927 swim sets, 1,192 sun hats, 1,119 tank tops, 562 linen shirts, 622 sundresses and 617 skirts. The total is 8,123 units, about 3.3 per person. Thirteen people own none of them.
* The 1,927 swim sets are 341 shirts with trunks and 177 one-pieces for people under 18, and 564 shirts with trunks, 498 one-pieces with shorts and 347 long sets for adults.
* Read `public/assets/population.json` for these audits, because with streaming on the Residents service holds only the people loaded so far. Nobody in the file is under 4 today.
* When a later population provides more residents, apply the same shares by stable ID and report the new totals. Do not scale these counts by hand.
* Swimwear venues on today's map are the Waterloo Park splash pad near (686, 478), the PAC pool near (−319, −304) and the WMRC pool near (728, 618). The Silver Lake beach has two sand coves, from about (1025, 399) to (1081, 391) and from (1093, 383) to (1128, 353). It is listed as pending until a beach owner registers it, and people there wear day clothes. The nine Kitchener splash pads and eight Kitchener pools in the city layer join when their owners register them.

| Family | Cuts | Variants per cut | Variants | Main mix |
|---|---|---|---|---|
| T-shirts | 6 | 24 | 144 | 12 solids and 12 prints |
| Tank tops | 5 | 12 | 60 | 8 solids and 4 stripes |
| Shorts | 8 | 10 | 80 | 8 solids and 2 prints |
| Sundresses | 8 | 10 | 80 | 4 solids and 6 prints |
| Skirts | 7 | 10 | 70 | 6 solids and 4 prints |
| Linen shirts | 5 | 8 | 40 | 6 solids and 2 stripes |
| Sandals | 6 | 5 | 30 | 5 leathers or webbings |
| Slides and flip-flops | 4 | 8 | 32 | 8 solids |
| Sun hats | 6 | 5 | 30 | straw, cotton and canvas |
| Swimwear | 12 | 8 | 96 | 4 solids and 4 prints |

The variants add to 144 + 60 + 80 + 80 + 70 + 40 + 30 + 32 + 30 + 96 = 662. Each variant in a cut is equally likely, so one T-shirt variant has a chance of 1 in 144 before personal colour rules. The wardrobe's preferred, neutral and accent split still applies to T-shirts and shorts.

## Art direction

**Shape.** Model real pattern pieces: shoulder seams, side seams, neck ribs, plackets, waistbands, belt loops, pocket openings and hems with 20 to 25 mm of turned cloth. A hem has a visible thickness of 1.2 mm for jersey, 0.8 mm for linen and swim cloth, and 1.6 mm for denim. Show the inside of sleeves and skirts, and never use single-sided cloth.

**Materials.** Add these 13 finishes to the material library with `registerFinish(id, parent, overrides)`. The library has ten parents: concrete, brick, asphalt, pavers, glass, metals, wood, fabric, plastics and vegetation. Use `fabric` for all cloth, webbing and leather, `vegetation` for straw, `wood` for cork and `plastics` for foam. Store the release function, because registering an ID twice throws. A finish can change only values such as colour and roughness. It cannot bring its own maps, `bind` gives one finish to a whole mesh, and the library's wetness is one value for the whole world. So maps, prints, mixed-finish shoes and wetness per garment need this item's own garment material, with a finish index per vertex. Roughness values are chosen, with knit at 0.84 and denim at 0.78 in the art reference spec as the scale.

| Finish | Roughness | Finish | Roughness |
|---|---|---|---|
| Jersey | 0.86 | Swim woven | 0.62 |
| Rib knit | 0.88 | Straw | 0.80 |
| Linen | 0.83 | Cork | 0.90 |
| Cotton poplin | 0.80 | Foam sole | 0.72 |
| Cotton twill | 0.81 | Smooth leather | 0.55 |
| Light denim | 0.78 | Webbing | 0.76 |
| Swim knit | 0.58 | | |

At wetness 1, multiply cloth colour by 0.72 and lower roughness by 0.30, with a floor of 0.25. Interpolate linearly. Wet cloth never becomes see-through.

**Colour.** The 12 base solids are white `#f2f0ea`, black `#1f2023`, grey `#8b8e90`, navy `#263650`, sky `#8fb4cf`, sage `#8b9c7c`, olive `#5b6041`, sand `#cdb994`, rust `#a9573a`, rose `#c98a8c`, butter `#e8d38a` and teal `#2f6f73`. Straw is `#d8bf86`. All colours are chosen.

**Prints.** Make 36 original prints: 10 florals and leaves, 8 stripes, 6 checks, 6 small geometric patterns and 6 simple picture motifs such as a heron, a trillium, a bicycle, a canoe, a maple key and a sun. Prints follow the pattern pieces and break naturally at seams. The repeat is 0.24 to 0.40 m, so an ordinary shirt front shows at most two repeats. Do not use real brands, school marks, team names, slogans or characters. The only text is a woven size tag inside the neck or waist, modelled as part of the garment.

**Wear.** Give each owned unit an issued wear value from 0.05 to 0.45 with the draw `wear/FAMILY`. It fades shoulders and thighs by up to 12%, softens hems and marks a footbed with a darker foot shape. Later wear belongs to the wear owner.

**Geometry budgets.** Every file uses the asset pipeline's three levels. Its validator uses class `small` when the largest L0 dimension is 0.5 m or less and class `prop` above that. Export the left and right shoes as separate `small` files that belong to one unit. Export one model per cut and apply tints and prints at runtime, because the pipeline needs three files for each exported model. The 57 cuts other than shoes and the 10 × 2 single shoes make 77 models and 77 × 3 = 231 files. When an outfit is prepared, merge the two parts of a swim set into one mesh, and merge the pair of shoes into one mesh at L2.

| Piece | L0 / L1 / L2 triangles | Draw calls |
|---|---|---|
| T-shirt, tank or linen shirt | 4,000 / 1,000 / 250 | 1 / 1 / 1 |
| Shorts | 2,000 / 500 / 100 | 1 / 1 / 1 |
| Sundress with liner | 6,000 / 1,500 / 400 | 2 / 1 / 1 |
| Skirt with liner | 4,000 / 1,000 / 250 | 2 / 1 / 1 |
| Pair of open shoes | 4,000 / 1,000 / 200 | 2 / 2 / 1 |
| Sun hat | 2,000 / 500 / 100 | 1 / 1 / 1 |
| Swim set | 2,000 / 500 / 100 | 1 / 1 / 1 |

The most expensive summer outfit is a sundress over a swim set with sandals and a hat. It costs 6,000 + 2,000 + 4,000 + 2,000 = 14,000 triangles at L0, 1,500 + 500 + 1,000 + 500 = 3,500 at L1 and 400 + 100 + 200 + 100 = 800 at L2. Its calls are 6, 5 and 4. These fit inside the clothing system's 48,000/16,000/4,000 triangles and 24/12/6 calls for a whole dressed person. The body, hair and carried items use the rest, which is 2 calls at L2. These are ceilings chosen here. Nothing has been built or timed.

At the clothing system's worst case of 44 visible people, the summer pieces cost at most 616,000/154,000/35,200 triangles and 264/220/176 calls. Those are ceilings with everyone at one level. A packed piece uses the clothing system's detached bundle limit.

**Textures.** Use one 512 × 512 base colour map for each print, and one normal map and one occlusion-roughness-metal map for each finish. Solids use a tint. Seam occlusion is stored in vertex colours, so there is no extra map for each cut. The desktop format is BC7 and the tablet and phone format is ASTC 4×4, both with full mip chains, at 349,552 bytes per map. If everything is loaded, 36 print maps and 13 × 2 finish maps make 62 × 349,552 = 21,672,224 bytes, or 20.67 MiB. The limit is 24 MiB, a chosen value.

The only compressed texture reader in the code is the material library's own, which reads BC7 and decodes it to RGBA where BC7 is missing. No ASTC loader exists, and the asset pipeline disposes each model's own textures on release. Milestone 1 must therefore add a loader and one shared, reference-counted texture cache. Where neither format works, start the RGBA copy at 256 × 256, which is 349,524 bytes per map and 21,670,488 bytes for all 62. At 512 × 512 they would take 86,682,200 bytes and break the limit.

Load prints and finishes only for outfits that are being prepared, and release them 30 s after the last user leaves.

**Distance.** Keep the hem line, sleeve length, brim, skin area and average print colour the same at every level. The strap of a sandal must keep its covered area when it becomes smaller than a pixel. At L2 the cloth uses the same hem motion sampled at fewer points. The clothing system's reduced-detail rule applies: identical coverage and at most 2 of 255 in each sRGB channel. A level that fails is not used at that distance.

**Reference.** Render beside the approved clothed person from `referenceFor(owner,"person")`, which the art reference set will supply later. Until then, say so in the report and calibrate against the current clothed student model.

## Milestones

```json
[
  {"title":"T-shirts, tank tops, linen shirts and shorts","goal":"Twenty-four cuts with all their variants fit the generated body, and each current model whose modelled clothes can be hidden, on the test court, register with the clothing system and show their real cloth finishes."},
  {"title":"Sundresses and skirts with moving hems","goal":"Fifteen cuts swing with walking and wind, stay lined and covered in every pose and pass the seated fit."},
  {"title":"Sandals, slides, flip-flops and sun hats","goal":"Ten open shoes sit correctly under the foot through a full stride and six hats fit over hair without cutting through it."},
  {"title":"The summer season and daily choices","goal":"The season opens on the first warm May day and closes after Labour Day, residents own their extra pieces and the daily audit reproduces the stated counts."},
  {"title":"Swimwear at pools and splash pads","goal":"Twelve swim cuts are worn only in the permitted zones, visitors arrive with the right pieces and wet cloth looks wet."},
  {"title":"Summer across both cities","goal":"Every eligible resident and registered venue uses the catalogue, reduced detail matches full detail and the whole system stays inside its budgets."}
]
```

## Acceptance checks

### Shared setup

Milestone 1 delivers `node tools/things/summer-clothing/court.mjs --case N --out DIR` and `registerCapture("summer-clothing", adapter)`. It also delivers the test control `walk.summerQA` with these functions: `reset`, `dress(actor, variants)`, `place(actor, mark, yaw)`, `walkTo(actor, x, z, speed)`, `wind(east, south)`, `failLoad(variant)`, `measure(actor)` and `level(n)`. Later milestones extend it with `season`, `audit`, `pad`, `wetness`, `agenda(actor, stops)` and `outfit(actor)`. None of these exists today. The control freezes schedules, reactions, traffic and unscripted people, so that only the named actors move.

Actors are labelled fixture bodies made by this adapter, because almost no town resident has a body and the crowd picks its own people. For a named resident, first release that ID's current body, bind the fixture to the ID, and give the body back on `reset`. Fixture bodies are outside `crowd.selected`, so the player cannot talk to them, and no check needs that. They vanish on reload. After a reload the adapter makes the same actors again and reads their outfits from the saved clothing records. It must never dress them from its own memory.

Run each case in a new muted browser on Ralph at 1440 × 900 CSS pixels and scale 1, with empty storage and `?qa`. Use a capture harness case with `seed` 37, `sky` Clear and `when` `2026-07-18T14:00:00-04:00`. The harness reads the minute from the local time in that text, so a time ending in Z fails. It sets the date, clock and random numbers itself. The Clear sky brings its own temperature, so also call `walk.environmentQA.replacePins("summer-clothing-test", {celsius:24, humidityPct:30, windEast:0, windSouth:0})`. Comfort returns 24 and `summer` for these values. To move time forward, call `walk.clockQA.live().skip({owner:"summer-clothing-test", id, reason, untilMs})` with a new `id` each time, then `walk.step`. Another feature may interrupt a skip, so repeat until its receipt says `complete`. `walk.clockQA.pin` changes only what is shown. `walk.freeze()` also stops the spray and the cloth, so advance them with harness ticks, 60 per second, or `walk.step(dt)`. Wait for `walk.things.ready`, the summer-clothing capture's `ready` and `document.fonts.ready` before the first input.

Use `walk.go(697, 489, .3, .16)`. The ground there is at −4.055 m and the player stands clear, just outside the splash pad. Three cameras have the 56 degree vertical field that both the game and the harness use:

* **Follow** is the normal player camera. Its eye is at (698.4150, −1.9023, 493.5742).
* **Wide** is at (702, 3.5, 494) and looks at (694, −3.2, 484). Its YXZ yaw is 0.675 and its pitch is −0.482.
* **Close** is 2.4 m in front of the named actor at 1.1 m above the ground, and looks at the actor's waist.

Follow is the harness's `player` camera and the other two are `fixed` cameras. The seven marks are A (699, 485.4), B (697.8, 482), C (696.6, 484), D (695, 487.6), E (692.4, 485.2), F (693, 481.6) and G (690.6, 484.6). The ground there is between −4.127 and −4.120 m. A node check of the current collision data found every mark dry and unblocked, with a line clear of solid objects from both Follow and Wide to 1 m above it. All seven project inside both 1440 × 900 frames. The spray itself has no collision and was not part of that check. Actors face the Follow camera. Unless named otherwise the adult test body is 1.75 m tall with a medium build.

### Checks

1. Milestone 1, normal view. Dress seven adults at A to G in crew T-shirt with chino shorts, V-neck with denim shorts, ribbed tank with drawstring shorts, racer tank with cargo shorts, long-sleeve linen with linen shorts, camp-collar linen with pleated shorts and boxy crew with long shorts. Capture Follow. All seven people are visible around the player, no two outfits match, and a viewer can identify jersey, linen and denim without being told.
2. Milestone 1, wide view. Keep the seven outfits and capture Wide. Every person is in the frame, no skin shows through cloth and no cloth intersects the ground or another person.
3. Milestone 1, size. Measure the crew T-shirt and the 178 mm shorts on the 1.75 m adult in Close. The T-shirt lies 0.737 m from shoulder to hem within 15 mm. The shorts end at 0.788 − 0.178 = 0.610 m above the ground within 15 mm. On a 1.40 m child the same shorts have an inseam of 0.178 × 1.40/1.75 = 0.142 m within 12 mm.
4. Milestone 1, edge case. Call `failLoad` for the ribbed tank, then ask for it on the actor at C, who wears a crew T-shirt. The T-shirt stays complete in every frame. Clear the failure and ask again. The tank appears in one frame with no missing piece. During a third request call `walk.things.stop()` and then `walk.things.restart()`, which act on every feature. The late result changes nothing, the map still runs, and this item's registration count equals the first run.
5. Milestone 1, catalogue. Run the catalogue audit. It returns 6 T-shirt, 5 tank, 5 linen and 8 shorts cuts, which is 24, and 144 + 60 + 40 + 80 = 324 variants. Every cut has three valid level files, every variant has a coverage list and a finish, and no print contains a brand or team name.
6. Milestone 2, normal view. Dress the actor at A in the 1.10 m strap A-line dress. From time 0 have the actor walk to (695, 487.6) at 1.4 m/s in calm air and stop. The distance is √(4² + 2.2²) = 4.565 m and takes 3.26 s. Record Follow at 60 frames per second. The hem trails the leading leg, swings from 40 to 110 mm against the hip and is within 5 mm of rest 0.9 s after the feet stop. The standing hem is 1.432 − 1.100 = 0.332 m above the ground within 15 mm.
7. Milestone 2, wide view. Place one actor in each of the seven skirt cuts at A to G and capture Wide in calm air, then with `wind(8, 0)` for 5 s. The hems lean east in the wind, all seven lengths can be told apart, and no two hems move in step.
8. Milestone 2, edge case. Put the tiered dress on the slight and full builds at C and E. Set `wind(12, 0)` for 10 s, then seat both on the court's bench, a 0.45 m high fixture that Milestone 2 adds, then make each stand. No part of either hem rises above mid-thigh, the liner is opaque whenever it is visible and no thigh passes through the cloth by more than the clothing system's clearance. Break one strap with the clothing system's 8 J test damage. The dress stays up on the other strap and safety coverage remains.
9. Milestone 3, normal view. Dress A to G in the two-strap sandal, ankle strap, sport strap, wide-band slide, cross-band slide, foam thong and leather thong, each with shorts and a sun hat, using every hat cut once and the bucket hat twice. Capture Follow. Feet rest on the footbeds, toes do not pass through straps, and brims sit at least 15 mm above the eyebrows.
10. Milestone 3, wide view. Keep the outfits, have A walk to D at 1.4 m/s and capture Wide at 0, 1, 2 and 3 s. No sole sinks more than 5 mm below the ground or floats more than 5 mm above it during foot contact.
11. Milestone 3, edge case. In a low side view at the shoe, step the leather and foam thongs through one stride. The gap at the heel peaks at no more than 35 mm and returns to 0 within 3 mm at the next plant. Repeat for a slide with a limit of 20 mm. Put the floppy hat on the current model with the largest hair and turn the head 60 degrees each way. No hair passes through the crown. Sprint the player for 3 s in slides and then in closed shoes from the same pose. The distance is equal within 0.02 m.
12. Milestone 4, season boundaries. Start a new game with `when` `2026-05-14T13:00:00-04:00` and pins of 23.9 °C and 30% humidity. `season` reports closed. Use `walk.clockQA.pin` to show 1 July. The saved season stays closed. Unpin, set 24 °C and skip 10 minutes. It opens at the new instant with source `warm-day` and sends one event. Skip 10 minutes at 10 °C and it stays open. In a second new game from the same `when`, pin 15 °C and skip to 1 June 00:00. It opens then with source `date`. Skip to 7 September 2026, 23:59 and it is open. Skip to 8 September 00:00 and it is closed.
13. Milestone 4, population audit. Run `audit("2026-07-18","summer")` and `audit("2026-07-18","light")` with world seed 1. They read all 2,493 people from `population.json` and report role residents separately. Every count equals the table in this spec, including 1,300 shorts, 917 open pairs (414 + 321 + 182) and 607 hats for `summer`. The ownership audit returns 8,123 units.
14. Milestone 4, normal view. Place fixture bodies for seven residents at A to G, dressed by their real choices for the pinned day: p1250, p0119, p0364, p0330, p0358, p0258 and p0020. In that order the rules give a sundress and sandals; a skirt, tank top and slides; shorts, a linen shirt and sandals; long bottoms, a linen shirt and closed shoes; shorts, a tank top and flip-flops; shorts, a T-shirt and sandals; and shorts, a T-shirt and closed shoes. The first six wear a sun hat and the seventh does not. Use `agenda` to give each free time with an outdoor period from 13:30 to 14:30, since no daily planner is installed. Capture Follow.
15. Milestone 4, wide view. Repeat check 14 in a new case with `when` `2026-09-08T14:00:00-04:00` and the same weather pins, and capture Wide. Nobody wears a seasonal piece. The audit for that date returns 2,493 closed pairs, 1,612 shorts, 881 long bottoms and no hats, dresses or skirts from this item.
16. Milestone 4, edge case. Use `agenda` to give p0364 a laboratory stop at 15:00 on 18 July. They wear long bottoms and closed shoes. Remove the stop, pin `precipitation:"rain"` and `rateMmH:1` before departure, and choose again. They wear closed shoes. In a new case with `when` `2026-09-07T23:55:00-04:00`, use `dress` to put p0358 outside in the flip-flops they own, and skip to 00:10. They still wear them. Reload in the same browser context and let the adapter place p0358 again. The closed season, the saved outfit and every unit ID are unchanged, and nothing was issued twice.
17. Milestone 5, normal view. Use `summerQA.pad` to place six children aged 4 to 12 in six different swim sets at B, C, D, E, F and G, and one adult in a sundress at A. Capture Follow at 14:00 on the pinned day, when the pad's own hours have the jets running. Step 2 s first. The mesh named `Waterloo Park spray` is visible, and every child's torso is covered from the shoulders to the hips.
18. Milestone 5, wide view. Set wetness to 0 for B, C and D and to 1 for E, F and G in the same solid colour, and capture Wide. The wet cloth has a linear base colour of 0.72 times the dry cloth within 0.02 and shows a sharper highlight. No skin or lining shows through it.
19. Milestone 5, edge case. Give the child at F a T-shirt and sandals in a bag and a route that leaves the pad outline by more than 15 m. The child puts them on before crossing the zone edge. Remove the bag and repeat. The child stays in the zone and the visit reports the reason. Ask for swimwear without cover at (17.65, 66.70). `coverAllowed` returns false and the outfit does not change. Call `registerVenue` with the kind `lake`. It throws and names the kind. Register a labelled pool fixture on the court and ask a person with no swim set to enter its water. The request is refused.
20. Milestone 5, indoor pool. Use `when` `2027-01-15T14:00:00-05:00` and pin −10 °C outdoors. The PAC pool is flat painted water today, and `walk.poolQA` arrives with that item's own milestone 1. If public-swimming-pools is installed, bring one adult of each swim kind to the PAC deck with `walk.poolQA.go`. They wear swimwear although the season is closed, and each put it on in the change room. If it is not installed, run the same decisions against a labelled pool fixture on the court and list the live venue as pending.
21. Milestone 6, reduced detail. With check 14's seven outfits frozen, capture Follow and Wide at the selected levels and again with `level(0)`. Repeat from directly above the player at (697, Y, 489) with Y at 16.124, 71.124 and 192.255 m, which are the clothing spec's flight heights moved to this ground. The coverage masks are identical, no channel differs by more than 2 of 255, and the person mask is not empty wherever a person covers at least one pixel.
22. Milestone 6, normal view and performance. No baseline has been measured yet. Run this in a normal page with `clockQA.pin`, because the harness replaces `performance.now`. Place 44 people including the player around the pad, each in the dress, swim set, sandals and hat outfit. Capture Follow and record 30 s after a 10 s warm-up. Record the same poses with the previous clothed models in a fresh browser. The summer pieces stay at or below 616,000 triangles and 264 calls, summer textures stay at or below 24 MiB, and the median frame time rises by no more than 0.5 ms, a chosen limit. Report the raw numbers from both runs.
23. Milestone 6, wide view and coverage. Capture Wide with fixture bodies for 44 residents chosen in ID order from p0001, in their own outfits for the pinned day. No two neighbours have the same complete outfit. The full audit covers all 2,493 residents, 67 cuts and 662 variants with no missing file, and lists every registered pool, splash pad and beach in both cities as connected or pending by name.
24. Milestone 6, edge case. Start a new game with `when` `2027-04-30T12:00:00-04:00`, skip to 10 September 2027, 12:00, and reload in the same browser context. The season for 2027 opened on 1 June with source `date` and closed at the start of 7 September, because Labour Day is 6 September. No unit was issued twice, no resident changed clothes in public, and `walk.things.stop()` followed by `walk.things.restart()` leaves the listener and texture counts unchanged.

## Out of scope

* Fitting, cloth physics, layers, tears and transfers belong to `clothing-layer-system`.
* The opening collection, thermal choice, shorts shares, favourites and occasions belong to `wardrobe-generator`.
* Gait, laces, soles that wear down and all closed shoes belong to `footwear`. Footstep sounds belong to `surface-footstep-foley`.
* Sunglasses, caps and other headwear belong to `headwear-and-eyewear`.
* Gym clothes, racing swimsuits, goggles and swim caps belong to `athletic-wear`.
* Pool buildings, visitors, lifeguards and change rooms belong to `public-swimming-pools` and `kitchener-arenas-and-pools`. Splash pads belong to `splash-pads`, and swimming itself belongs to `surface-swimming`.
* The changing action and privacy belong to `change-clothes`. Laundry, dirt and wetness belong to `clothing-wear-dirt-and-wetness`.
* Light jackets and sweaters belong to `spring-and-fall-layers`. University and faculty shirts belong to `campus-wear-and-faculty-colours`.
* Shops, prices and stock belong to `clothing-and-shoe-store-interiors`, and sewing belongs to `sewing-and-textiles`.
* Religious and cultural garments belong to `cultural-and-religious-dress`.
