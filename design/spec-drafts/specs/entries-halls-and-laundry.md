# Entries, mudrooms, halls, closets and laundry rooms

## Summary

Every furnished home in Waterloo and Kitchener has a front hall that shows who lives there and who is home. Coats hang on hooks, boots drip on a rubber tray, shoes stand on a rack or lie in a pile, and keys hang by the door. Many homes with a garage door get a mudroom, and homes with room get coat and linen closets with working doors. Upstairs halls carry framed family photos. Laundry rooms, basement bays and condo closets have washers and dryers that open, run real cycles and stop, with baskets that fill and racks that dry clothes. All of it follows the household's size, tidiness and income, the building's age, the season and the weather.

## References

All pages were read on 24 December 2026. A † marks an undated page read as a search extract. No video was timed. Action timings come from the specs that own them.

- [Whirlpool Canada WFW5605MC front-load washer](https://www.crawfordappliances.ca/products/Whirlpool-Canada/ca_whirl/wfw5605mc.html), undated retailer sheet. It gives 68.58 cm wide, 98.11 high, 80.17 deep, 139.38 deep with the door open at 90 degrees and 108.86 kg. Use it for the 27-inch front-loader. Copy no panel design or name.
- [Whirlpool YWED5605MC electric dryer](https://www.coastappliances.ca/products/whirlpool-7-4-cu-ft-electric-dryer-in-grey-ywed5605mc)†. It gives 68.58 by 96.84 by 78.74 cm and 59.87 kg. Use it for the matching dryer.
- [Whirlpool WTW4816FW top-load washer](https://www.ajmadison.com/cgi-bin/ajmadison/WTW4816FW.html)†. 27.5 inches wide, 27 deep, 42 high, 51.25 with the lid open and 160 lb. Use it for the older pair.
- [Bosch 24-inch compact washer sheet](https://media3.bosch-home.com/Documents/specsheet/en-US/WAT28400UC.pdf)†. Each unit is 33.25 inches high, 23.5 wide and 25 deep, and the stack is 67.75 inches. The washer is 160 lb and the dryer 99 lb. Use it for condo stacks.
- [Whirlpool, how long a wash takes](https://www.whirlpool.com/blog/washers-and-dryers/how-long-does-a-washing-machine-take-to-wash-clothes.html)†. A Normal wash takes 50 to 60 minutes and drying adds about 45.
- [Statistics Canada, household equipment 1998 to 2008](https://www150.statcan.gc.ca/n1/pub/11-402-x/2010000/chap/fam/tbl/tbl08-eng.htm), published 2010, read as a search extract. 80.3 to 82.2 percent of Canadian households had a washer and 77.7 to 81.8 percent a dryer. Compare the audit's washer share with it.
- [Activa, The Cassandra, Kitchener](https://activa.ca/model/the-cassandra-36%E2%80%B2-kitchener/), floor plan file dated 14 August 2026. It has a main-floor laundry and an upstairs linen closet. In a search extract of seven Activa models, four, including [The Laurie](https://activa.ca/model/the-laurie-2/) and [The Malik](https://activa.ca/model/the-malik-40%E2%80%B2-kitchener/), have an upstairs laundry and three a main-floor one. All but The Cassandra list a mudroom. Use these ratios from 2005 onward.
- [1-bedroom listing at 308 Lester](https://dreg.ca/listings/308lester)†. Recent Waterloo condos have in-suite laundry, some stacked. Copy no home.
- [Coat closet dimensions](https://closetbuiltins.com/coat-closet-dimensions/), 31 August 2026. 24 inches of clear depth, a rod 66 to 70 inches high and 12 from the back wall, 2.5 to 4 from rod to shelf, and 3.5 to 4.5 of rod for each winter coat.
- [Linen closet dimensions](https://www.closetorganizersystems.com/linen-closet-dimensions-depth-width-shelf-spacing-layout/)†. Shelves are 12 to 16 inches deep and 14 to 16 inches apart, with 18 to 20 inches below the first.
- [Rubber boot tray, Home Hardware](https://www.homehardware.ca/en/black-boot-tray-15-x-30/p/4433650) and [Home Depot Canada](https://www.homedepot.ca/product/ih-casa-decor-rugharmony-15-inch-x-30-inch-rubber-boot-tray-floral/1001836109), undated. The common size is 15 by 30 inches with a lip of about 1 inch.
- [IKEA MULIG drying rack, Canada](https://www.ikea.com/ca/en/p/mulig-drying-rack-indoor-outdoor-white-50228755/), current listing. It is 173 by 57 by 103 cm open, 120 by 57 by 7 cm folded and 4.33 kg, with two folding wings. Use the proportions with an original frame.
- [How high to hang pictures](https://gallerywallplanner.com/how-high-to-hang-pictures)†. Centre a group 57 to 60 inches above the floor with 2 to 3 inches between frames.
- [They take their shoes off indoors](https://www.howtospotacanadian.ca/2009/01/they-take-their-shoes-off-indoors/), January 2009. It describes the custom but gives no share.
- [Sims Community laundry guide](https://simscommunity.info/2018/01/17/the-sims-4-complete-guide-to-laundry/), 17 January 2018. Clothes move from hamper to washer to dryer or line, and forgotten loads go stale. Port that chain without scores or buffs.
- Snow days per month, January to December, from [weather-system](weather-system.md): 16.1, 11.9, 9, 3.3, 0.18, 0, 0, 0, 0, 0.91, 6.5 and 14.4.

Existing game: `src/west-laundry.ts` has authored stacked dryers, washers and fold tables in the Village 1 residence, with one playable dryer turning at 5.908 rad/s. `src/fold.ts` folds the player's one shirt, `life.shirt`, whose state inventory mirrors under the provider name `laundry`. Other authored laundry details are in `west-grebel-games`, `west-jerome-letson`, `west-jerome-residence`, `west-renison-luxton`, `west-village`, `city-mkv-room`, `city-mkv-shell` and `city-rev-room`. Keep them all unchanged, and never use the name `laundry` as a provider. No generated home has an entry, closet or laundry, so this item deletes nothing.

## Player experience

You open a front door in January. A black rubber tray holds three pairs of boots in a shallow puddle with a white salt line around it. Above it a parka and a wool coat share a rail, and a child's snowsuit hangs from a lower one. Two sets of keys hang by the door. One hook is empty, because somebody is at work. You can take the keys. They open real doors once `property-access-and-keys` is built, and nothing before.

In a tidy bungalow the shoes stand in pairs and the closet door is shut. In a student house the tray is full and five pairs of shoes have slid into a heap that never blocks the way in. In July the parkas are gone and the tray is dry.

Come in through the garage of a newer house and you meet a bench with cubbies instead. Upstairs, the hall has framed photos at eye height, and a narrow door opens on folded towels. In the laundry room a front-loader turns clothes behind its glass, spins, shakes slightly and stops. A rack nearby holds shirts until they dry.

A bad version has identical halls, spotless cloned shoes, coats that float off their hooks, the same coats in July, a washer that is a white box with a painted circle, a boot tray across the doorway, or a coat on the hook while its owner walks outside in it.

There are no meters or menus. The player uses only E and left click, and never has to do laundry.

## Behaviour and numbers

Distances are in millimetres, masses in grams and times in game time, unless stated. The game clock runs at one game second per real second. Values without a source are chosen, with a reason.

### Who and what is counted

`p` is the number of household members aged 2 or more, the ages that [wardrobe-generator](wardrobe-generator.md) dresses. `a` is the number aged 12 or more and `c = p − a` is the number of children aged 2 to 11. Tidiness runs from 0 to 1. Below 1/3 is untidy, from 1/3 to below 2/3 average, and from 2/3 tidy. These cuts and the income tiers come from [room-furnishing-generator](room-furnishing-generator.md). The resident model has `incomeBand` but no tidiness, shoes-off or wheelchair field. The plan input carries those three. Until a built feature supplies them, draw tidiness and shoes-off per household and treat wheelchair as false.

Each random choice is `random(seed(JSON.stringify(["elh1", unit, room, slot, purpose])))()`. `random` is in `src/geo.ts` and takes a number. `seed` is in `src/things/resident-model/index.ts` and turns the text into one.

### Front hall pieces

|Piece|Size, width × depth × height|Rule|
|---|---|---|
|Hook rail|600, 900 or 1,200 × 90 × 120|4, 6 or 8 hooks at 150 pitch, top at 1,700|
|Low rail|600 or 900 × 90 × 120|only if c > 0, top at 1,100|
|Key rail|300 × 60 × 80|6 hooks at 45 pitch, centre at 1,450|
|Boot tray|762 × 381 × 25|holds 3 adult pairs|
|Shoe rack|750 × 300 × 500|2 tiers of 3 pairs|
|Shoe bench|914 × 356 × 457|2 tiers of 3 pairs, seat on top|
|Shoe cabinet|750 × 180 × 800|2 flaps of 3 pairs|

The tray size is sourced. The others are chosen to hold the counts below on a short wall. An adult pair occupies 230 × 310, so three take 690 of the 762 tray, a 750 rack tier or the bench's 876 inside width.

- **Hooks.** Each person needs two. The high rail takes 2a hooks, rounded up to 4, 6 or 8. Above 8, add a second rail of 4. The low rail takes 2c, as 4 hooks for one or two children and 6 for three. Continue in rails of 4 beyond that.
- **Trays.** Use ceil(p ÷ 3), with a maximum of 2. An untidy home has one tray, and boots that do not fit join the pile. A shorter wall may use the 457 × 381 tray, which holds 1 pair.
- **Shoe store.** Always one. It holds 6 pairs, which covers one everyday pair for each person up to p = 6. A shoes-off home uses the bench, because the furnishing spec asks for a seat there. Without a profile, 95 percent of homes are shoes-off, chosen because the custom is near universal. Other homes choose rack or cabinet equally.
- **Keys.** One key rail per home. Each member aged 10 or more has one hook, and extra hooks take vehicle keys.

Rails and pieces share wall length, since a rail hangs above a tray or bench. Coats of up to 1,100 length hang from 1,700 to 600, which clears the 457 bench and 350-high boots. A rail at 1,100 takes lengths up to 600 above a bench or tray, ending at 500, and up to 900 elsewhere. A longer coat goes on the high rail.

Place pieces in this order until the wall is full: first tray, high rail, key rail, shoe store, low rail, second tray. A piece that does not fit goes to the mudroom, then to the coat closet, then to the nearest dry wall within 3.0 m of walking from the door. If there is no such place, omit it and report `unmet`. The first tray and first rail are mandatory for an occupied home. Nothing may enter the 0.90 m route, the door's sweep or the 0.90 m entry waiting square.

### Coats and shoes through the year

The wardrobe gives each person a jacket, a coat and a winter outer. This table says which hang on the hooks. The others go to the coat closet, or stay in private storage when the home has none.

|Season row|Months|On hooks per person|Boots on tray|
|---|---|---|---|
|Winter|November to March|winter outer and coat|yes|
|Shoulder|April, May, September, October|coat and jacket|no|
|Summer|June, July, August|jacket|no|

Winter covers every month with at least 5 snow days. Each household changes over on its own day, `1 + floor(14 × draw)` of April, June, September and November, which runs from 1 to 14. Never apply a changeover to a room the player can see. Wait until it has been out of view for 60 s. Only the fixture's `date` control skips this wait. In summer a tidy home stands its empty tray in the closet, and other homes leave it dry on the floor.

A person who is out takes their worn outer, footwear and own keys. A person at home has all of them in the hall. The actual worn unit always decides. The table never adds a second copy.

Footwear in the hall is each person's everyday pair, plus boots in winter. In an untidy home the indoor trainers are there too. Dress shoes stay with [wardrobe storage](wardrobe-generator.md).

**The pile.** The share of everyday pairs and trainers left on the floor is 0 in a tidy home, 1/4 in an average one and 1/2 in an untidy one. Round to the nearest whole pair, halves up. Boots beyond the tray's capacity also go on the pile. For example, four untidy people in winter have 1 pair of boots over the tray's 3, 2 loose everyday pairs and 2 loose trainers, which is 5 pairs.

The pile comes from 12 authored layouts of 8 pairs, made by dropping shoes in Blender's rigid-body solver. Fill the layout's slots in its own order from the bottom up. No shoe rests on more than one other, and at least one in every full layout lies on its side. The first 5 pairs fit 360 × 600 × 250 and all 8 fit 600 × 600 × 300, chosen so that five pairs fit the 363 left beside the bench in check 3. The pile lies within 900 of the door along a dry wall. If it would touch the route, drop its outer slots and put those pairs on the next free floor socket. Guests who take shoes off add one pair each. Two layouts hold 16 pairs. Beyond 16, a guest keeps their shoes on.

**Keys.** When a person is home, their bunch is on its hook with probability 0.90 in a tidy home, 0.70 in an average one and 0.40 in an untidy one. Otherwise it lies on top of the shoe store. Draw once per person and arrival. Chosen so some hooks are empty.

### Wet boots and the tray

A pair that arrives while the environment reading has `snowDepthM` above 0.01, or `precipitation` other than `none`, is wet for 180 minutes. The reading covers only the current minute. For an arrival in an unloaded home, use the reading at the minute the home loads, and never guess earlier snow. Wet fades linearly: 1 at 0 minutes, 0.5 at 90 and 0 at 180. Each wet pair adds a puddle of up to 0.030 m² under it, so three pairs cover 0.090 of the tray's 0.290 m². The puddle never leaves the lip.

From November to March each arrival adds 0.04 to the tray's salt level, clamped to 0 to 1. The level drives the white line and the crust. The household washes the tray every 7 days when tidy, 14 when average and 28 when untidy, which sets salt to 0.

### Mudrooms and back entries

A home qualifies only if the layout has a door between its garage and its living space. Of these, the share with a full mudroom is 85 percent from 2005 on, 50 for 1990 to 2004, 25 for 1980 to 1989 and 10 before 1980. The first follows the Activa plans, 6 of 7, and the others are chosen. Other qualifying homes get a back landing with a 4-hook rail and one tray.

The mudroom bench has four bays of 305 and is 1,220 wide, 406 deep and 1,830 high. Its seat is at 457, with a shoe cubby below each bay, one double hook per bay at 1,575 and an open shelf at 1,650. An 1,100 coat then ends at 475, above the seat. It needs 406 + 900 = 1,306 of clear depth. If p is above 4, add a 600 rail. If the space fails either size, use the back landing.

Each member of a home with a vehicle and a garage door uses the garage side below a draw of 0.70, otherwise the front. Their coat, shoes, boots and keys are at that door. Guests use the front. A home with no vehicle uses the front only.

### Closets

- **Coat closet.** Widths are 914, 1,219 and 1,524. Clear depth is 610, the rod centre is at 1,676 and 305 from the back, and the 305-deep shelf is 76 above it. Each outer takes 102 of rod, and usable rod is the width less 50. Choose the smallest width that holds 3p outers: up to 2 people get 914, 3 get 1,219 and 4 get 1,524. For five or more, a 1,524 closet takes 14 outers and the rest stay on hooks.
- **Linen closet.** It is 610 wide with 406-deep shelves at 460, 816, 1,172, 1,528 and 1,884, a spacing of 356. It holds the `Linen cupboard` role from [container-contents](container-contents.md). Eight towels make two columns, each 250 wide and 4 × 60 = 240 high.
- **Doors.** This item builds its own closet leaves in the shell kit's style. The kit's openings are only 768, 812.8 or 818.8 wide, with one in each 3,657.6 of wall, and `sampleDoor` moves only the kit's own leaves. Sets C to F, 1945 to 2004, get bifold leaves, and other years get panelled hinged leaves. Closets of 610 and 914 have one hinged leaf or one folding pair. Closets of 1,219 and 1,524 have two of either. Before each step, test the leaf's swept box against obstacles, as `clearance.ts` in the kit does, and stop short of contact.
- **Without a recess.** Use a built-in cupboard of the same widths, 2,040 high and 610 + 18 back + 22 doors = 650 deep. It needs 650 + 900 = 1,550 of floor depth. If it does not fit, omit it and keep the hooks.

Give a coat closet to 95 percent of homes that have a recess or cupboard space, and a linen closet to 90 percent of homes with two or more bedrooms. Both are chosen as ordinary fittings. A studio has neither.

A door opens with [furniture-interactions](furniture-interactions.md) timing. From arrival A at the stance, the hand contacts at A + 150 ms, the leaf stops at A + 550 ms and the arm is down by A + 850 ms.

### Upstairs halls and photos

An upper hall wall at least 900 long and clear of doors can take photos. In a home with no upper floor, use the hall to the bedrooms. Frame counts are 3 + members for couples with children, one-parent, three-generation, family-plus and multiple-family households, limited to 9. A couple has 4 and a person alone 2. An unrelated shared home has 0 below a draw of 0.70 and 1 otherwise.

Frames are 200 × 150, 254 × 203, 305 × 254 and 406 × 330 outside, and 20 deep. Hang them portrait or landscape. Gaps are 63.5 and the group's centre is 1,448 above the floor, both from the sources. Arrangements are a grid at 40 percent, a single row at 30 and one of 8 authored mixed groups at 30. A row with more than 5 frames becomes a grid. A grid has one row up to 3 frames, then two rows with ceil(n ÷ 2) columns. 

If the wall is too short, remove columns from the end nearest the stairs. Along a stair, each frame's centre keeps 1,448 above the tread below it. Tilt each frame by a drawn angle within ±1.0 degree in untidy homes, ±0.3 in average ones and 0 in tidy ones. Never hang a photo over glass, a thermostat or a switch. Show the household's own members where the picture owner supplies them.

### Where laundry goes

A house, row house or semi has its own washer in 98 percent of homes. An apartment has one in 10 percent of units built before 1980, 40 percent from 1980 to 1999 and 90 percent from 2000. These are chosen, since no local figure was found. A lease, registry or layout record always wins. A home without its own washer has a basket and uses the building's shared laundry.

For houses, draw the location from these shares. The last row follows the Activa plans, with 5 percent for basements. The others are chosen.

|Year built|Basement|Main floor or mudroom|Upper floor|
|---|---|---|---|
|Before 1980|95%|5%|0%|
|1980–1989|80%|20%|0%|
|1990–2004|45%|45%|10%|
|2005 on|5%|40%|55%|

If the drawn location has no supply, use the layout's nearest laundry hookup. An apartment uses a laundry closet.

### Washers and dryers

|Family|Width × depth × height|Mass|Use|
|---|---|---|---|
|Front-load washer|686 × 802 × 981|108,860|current pairs|
|Front-panel dryer|686 × 787 × 968|59,870|current pairs|
|Top-load washer|699 × 686 × 1,067|72,575|older and budget pairs|
|Rear-console dryer|699 × 686 × 1,067|55,000|older and budget pairs|
|Compact washer|597 × 635 × 845|72,575|condo stacks|
|Compact dryer|597 × 635 × 845|44,906|condo stacks|
|One-piece laundry tower|686 × 810 × 1,900|110,000|apartments, 1980–2004|

The rear-console dryer and tower are chosen to match their partners. A pair of 27-inch machines with three 25 gaps needs 1,447, which fits the layout's 1,500 basement bay. Leave 100 behind for hoses and the vent. The front-loader's open door reaches 100 + 1,394 = 1,494 from the wall.

Choose by clear width. From 1,447 use a side-by-side pair. The top-load pair needs 1,473, so below that use only front-loaders. From 736 to below 1,447 stack the front-load pair, which is 981 + 968 = 1,949 high. Use the tower instead for apartments of its years. From 647 to below 736 stack the compacts at 1,721 high. Below 647 install none and report `unmet`. The clear depth must be at least 902 for 27-inch machines, 810 + 100 = 910 for the tower and 735 for compacts. In a shallower space try the compacts, then report.

Of side-by-side pairs, 75 percent are top-load in the reused tier, 55 in standard and 20 in premium, chosen from cost. White covers 100 percent of reused, 85 of standard and 40 of premium machines, and dark graphite covers the rest. In homes built before 1990, 10 percent of reused pairs are originals: harvest gold for 1965 to 1979, almond for 1980 to 1989 and white before that. Each family has 3 original control panels.

In 25 percent of premium homes a side-by-side front-load pair stands on 300-high drawers. A laundry tub stands beside basement machines when [plumbing-fixtures](../wishlist/buildings-generic.json) supplies one and 600 of width is free.

### Running a machine

The player's press on Start follows [reach-and-press](reach-and-press.md).

|Time from E|Event|
|---|---|
|0|reservation of the panel, start of the reach|
|0.30 s at the earliest|contact, button moves 2 mm, `pressed`, state changes once|
|contact + 0.05 s|panel lamp and beep|
|contact + 0.26 s|after 0.08 s of dwell and 0.18 s of return, other actors may use the panel|

An open front-loader door reaches 1,394 − 802 = 592 in front of the cabinet, so a body of radius 290 cannot stand at its middle while it moves. Press Start from 600 in front of the middle. Open, load and close from 600 in front of the latch edge. That point is √(686² + 600²) = 911 from the hinge edge, more than 592 + 290 = 882.

Holding E does nothing more. A second press during the reach is ignored. Moving away before contact cancels, and a blocked hand gives `miss`, both with no change. A press with the door open gives two short beeps, and the door lamp blinks 3 times over 1.5 s. A press while running pauses, and the next resumes.

A wash takes 55 minutes, the middle of 50 to 60. Its phases are chosen to sum to that.

|Phase|From|To|What is visible|
|---|---|---|---|
|Fill|0|4|water rises to a third of the glass|
|Wash|4|26|drum at 5.0 rad/s, 12 s on and 4 s off, alternating direction|
|Drain|26|28|water falls|
|Rinse|28|42|as wash, clear water|
|Spin|42|53|up to 105 rad/s, clothes pressed to the wall|
|Stop|53|55|slows to 0, lamp off, three beeps|

A dryer takes 45 minutes at 5.908 rad/s, as in `west-laundry.ts`. Its last 5 minutes are cool. Above 31 rad/s draw a blurred drum texture, or its spokes would appear to turn backwards. During spin the cabinet moves at most 0.8 mm at 8 Hz, and loose things on top do not move.

- **Front-load washer door.** It locks from the start through 53 minutes. Pulling it gives one click and no movement. After a pause it unlocks when the drum has stopped, 3 s later.
- **Top-load lid.** It locks only in spin. Opening it in another phase stops the drum in 1 s.
- **Dryer door.** Opening it stops the drum in 0.5 s and lights the drum. Closing it does not restart it. Start resumes with the time that was left.

Drums are stores. A 27-inch washer or dryer takes 9,000 g of dry clothes and a compact 6,000 g. Garments enter by held use and leave by pickup. Living things, and anything over 400 mm in its smallest dimension, are refused. An empty machine runs normally.

A finished wash is wet until dried. After 720 minutes in a closed washer it is stale, which this item reports as `stale` for clothing owners. It has no player penalty.

### The household's laundry rhythm

A basket holds what one person dirties in 6 days, so `fill = p × days ÷ 6`, clamped at 1.5. Do a load at 1.0 in a tidy home, 1.25 in an average one and 1.5 in an untidy one. The interval is `6 × threshold ÷ p` days, from 9 for one untidy person to 1 for six tidy people. Above 6 people, run loads back to back.

Offset each home by a drawn fraction of its interval. The start minute is `480 + floor(736 × draw)`, so it runs from 08:00 to 20:15, and the latest wash and dry take until 21:55. Someone aged 12 or more must be home. Otherwise start when somebody next is, before 20:15, or try the next day.

Move the wet load to the dryer after 5 minutes in a tidy home, 30 in an average one and 180 in an untidy one, if someone is home. The dry load then waits in a full basket for 30, 240 or 1,440 minutes before it is put away.

The basket is 580 × 390 × 270 and shows five states: empty, and piles at 1/3, 2/3, full and over the rim. The 1/3 pile starts at a fill of 0.05, 2/3 at 0.35, full at 0.65 and over the rim above 1.0, so exactly 1.0 is full. A basket of clean clothes shows folded stacks in tidy homes and a loose heap in others.

A drying rack is owned by 60 percent of homes with a dryer, all homes with only a washer and 80 percent of homes with neither. In homes with a rack, a load is hung below a draw of 0.30, and always when there is no dryer. The open rack is 1,730 × 570 × 1,030 and holds 8 to 14 pieces. Pieces dry in 720 minutes, losing wetness linearly, and hang straighter as they dry. They stay for a further 0, 360 or 1,440 minutes by tidiness. The folded rack is 570 × 70 × 1,200 and leans in a clear slot beside the machines. If the open rack does not fit in the laundry room, ask for a socket in the bathroom, then the living room. If none fits, use the dryer, or omit the load in a home that has none and report it.

### Touch, collision and damage

Coats, shoes, keys, baskets and folded racks follow [pick-up-and-hold](pick-up-and-hold.md) timing: contact at 0.58 s and in the carry pose by 1.12 s. Hung coats swing up to 8 degrees when a body brushes them, settle in 1.2 s and never slow the body.

A walking body slides a loose shoe by at most 150 mm and keeps its speed. A shoe pushed against a wall stops. A tray, bench, cabinet or machine is fixed and stops a walking body. A wall, closed door, pane or floor in between blocks every action here.

Pieces follow the damage rules of [furniture-asset-contract](furniture-asset-contract.md). Rails, benches and cupboards split along separate wood, metal and wall fixings. A rail that loses both fixings drops its coats. A washer has a steel shell, glass, drum, panel and hoses. Broken glass stops a cycle and cannot hold water. A severed hose publishes `leak` with its position. A machine whose shell has 0 condition points never starts. Register each part with DamageModel under a stable key as `glass`, `steel`, `plastic`, `wood` or `metal`. It turns an unknown profile into masonry with only a console warning.

## States and edge cases

**Preparing.** A home's plan is published only when all its mandatory pieces fit and their assets have loaded. If an asset fails, keep the earlier complete room, or show no pieces from this item and retry on the next room load. A release cancels the load. A late result with an older generation is discarded and its geometry disposed.

**Machine states.** They are `idle`, `running`, `paused`, `done`, `open` and `broken`. Start gives running. The end of a cycle gives done. Opening a done machine gives open, and closing it when empty gives idle. Loss of power freezes the elapsed time and turns the lamp off. When power returns the machine is paused until someone presses Start. Water shut off during Fill or Rinse pauses it too. No built feature supplies power or water, so both are on until `home-utilities-and-hvac` exists, except when the fixture's `power` control turns them off.

**Away and back.** Compute every state from the game minute, without timers. After sleep, a wash or household transfer whose time has passed is done. Publish one final state, without replaying sounds.

**People.** When an owner leaves, their coat and boots disappear from the hall only at the owning action's contact event. Off screen, use presence at the current minute from `building-occupancy-registry`. Until it is built, everyone is home except those the fixture's `away` control names. A stolen coat's hook stays empty until the wardrobe replaces it. If keys are stolen, [property-access-and-keys](property-access-and-keys.md) decides rekeying.

**Interruptions.** If the player is hit or runs during a reach, nothing changes. When two actors want one panel or door, the first reservation wins and the second is refused.

**Moves, vacancy and death.** An empty home keeps built-in rails, closets and supplied machines. It has no coats, shoes, keys, photos, trays, baskets or racks. Goods follow the furnishing and housing rules on a move.

**Weather and time.** Weather changes wet boots and salt only. A warm January day does not move parkas.

**Damage.** Broken parts stay broken after a reload until repaired. Fallen coats stay put.

**Reload.** Save only what differs from the computed plan. Each machine record has its key, start minute, elapsed minutes, state and load IDs. Each basket or tray record has its last reset minute. Inventory saves goods and DamageModel saves condition. Use world scope and version 1. `accepts` judges the whole save at once, so it checks only that the save holds a list of records. `setup` then reads `ctx.saved`, discards each invalid record, uses the computed state for it and reports it. `checkpoint` does nothing during setup, so ask for the first save from `update`. Records are plain JSON with no undefined value.

**Children, pets and access.** Child coats are on the low rail. If the plan input names a wheelchair user, keep the 1,700 rail but give them hooks on a rail at 1,220, clear of any bench or tray. This is chosen so a 1,100 coat ends 120 above the floor. Keep each approach clear as the furnishing spec requires.

**Many guests.** Hooks fill in arrival order. Later coats go on a bed, which the party item places. The hall never refuses a guest.

## Interfaces

### What this item provides

Put code in `src/things/entries-halls-and-laundry/`, Blender sources in `tools/things/entries-halls-and-laundry/` and exports in `public/assets/things/entries-halls-and-laundry/`. Export one feature from `thing.ts` with a service called `Entries`.

- `plan(unit)` returns the immutable pieces, sockets, sources and unmet reasons.
- `sockets(unit, kind, actor)` returns free places. Kinds are `coat`, `lowCoat`, `boots`, `shoes`, `key`, `seat`, `linen`, `photo`, `basket` and `rack`.
- `state(unit, minute)` returns the season row, who is out, pile, tray, basket and rack.
- `machine(id)` reads one machine. `command(request)` accepts `open`, `close`, `start`, `pause`, `load` and `unload` with actor, serial, revision and minute. A repeated serial returns the first result. An old revision is refused as `stale`, and the caller reads again and retries once.
- `guests(unit, list)` adds or removes guest shoes and coats.
- `on(filter, listener)` publishes `ready`, `changed`, `failed`, `pressed`, `phase`, `done`, `stale`, `leak`, `trayWashed` and `removed`. Every event has an ID, position, minute and cause.
- `audit(city)` returns counts and every unmet home.

An unknown socket kind, command, event name or machine ID throws an error naming it. Call each listener in its own `try`, after the change is finished. A listener may only mark work for its next `update`.

No wishlist item lists this one as a dependency. These unbuilt neighbours still get a hook.

- `personal-care-actions` uses the seat, coat, boot and key sockets when someone gets dressed at the door.
- `household-chore-actions` drives `command` and takes over the resident's part of the laundry rhythm. When it registers for a unit, it decides start and transfer times. This item then keeps only machine physics.
- `home-state-follows-life` can set the basket and tray reset minutes.
- `home-interior-sounds` listens to `phase`, `pressed` and `done`. Until it exists, this item makes filtered noise through the audio system, with the thump at the drum's rotation rate. It is audible to 6 m and passes through one wall at 30 percent.
- `hiding-spots` gets the clear floor of a coat closet. The 610 depth fits a body 600 across when at least 600 of the rod is empty.
- `crime-burglary`, `job-house-cleaner` and `quest-wildlife-in-house` read pieces, doors and loose goods from `plan`.
- `mud-and-dust` gets each wet arrival and owns tracks outside the tray.
- `home-security-alarms` gets a 150 × 150 wall socket at 1,450, within 1.5 m of the door.
- `house-exterior-services` gets the dryer vent's wall point. It is a 102 duct, on an outside wall where possible.

### What this item uses once built

None of these features has code yet, only specs.

- **[room-furnishing-generator](room-furnishing-generator.md)**: `registerFamily`, `registerProgramme`, `opportunities`, `room`, `object`, `current` and `on`. It decides positions. This item decides kinds, counts and contents. Its rule already reserves a shoe store and coat place per member, one shelf run per closet and one washer. This programme satisfies those requests and adds none. A season change never refurnishes a room.
- **[interior-finish-palettes](interior-finish-palettes.md)**: `buildYear(p)`, and `shell`, `metal` and `heating` from `palette(p, room)`. Keep the hall's heating reserve clear.
- **[interior-layout-generator](interior-layout-generator.md)**: `current`, `on`, laundry hookups and garage doors. It promises a laundry bay in household basements, but no closet, mudroom or upstairs laundry room. Ask its owner for optional spaces with roles `coatCloset`, `linenCloset`, `mudroom` and `laundry`. Until they exist, use the cupboard, the back landing and the nearest hookup. Never cut a new wall.
- **[furniture-asset-contract](furniture-asset-contract.md)**: `define`, stores, sweeps and damage. Until then keep the same fields in this item's manifest.
- **[furniture-interactions](furniture-interactions.md)**: `register`, `request` and `setSupply` for doors and machines.
- **[container-contents](container-contents.md)**: `Linen cupboard` and `Hall drawer`. Spare keys stay in the drawer. This item never puts a second copy on the rail.

### What is built today

Only these may be in `requires`: `inventory-and-ownership`, `held-props-and-grips`, `resident-model`, `environment-state`, `game-clock`, `save-state`, `damage-model`, `interior-shell-kit`, `asset-pipeline`, `material-library`, `level-of-detail`, `interaction-arbitration`, `player-activity-state`, `localized-text-system`, `physics-and-ragdoll`, `audio-system` and `capture-harness`. `asset-pipeline` and `capture-harness` return no service, so import their functions and never call `ctx.get` for them.

The host has no optional requirement. A missing ID, or an error thrown by `setup`, stops every feature and the map. An error leaving `update` releases this item and all that require it. So catch this item's own errors, show no pieces and report them. When an unbuilt feature lands, the same change adds its ID and deletes its fallback.

Until then this item owns these local adapters:

- **Rooms.** `entryQA` supplies the room, wall and hookup. No live home gets a piece before layout and furnishing are built.
- **Actions.** Register one provider with `interaction-arbitration` for taking, doors and panels, with the timings above. A provider that throws in `query` is removed for good, so catch inside it.
- **Contents.** Drums, baskets and closets hold lists of inventory unit IDs saved here.
- **Collision.** The player stands on terrain, registered floors or fixed bodies in `ctx.physics.bodies`. The kit's QA bay keeps its parts in a private service, so today the player walks through its walls and stands at 5.207 m, which is 0.200 m under its floor. For each mount, register one fixed body with owner `entries-halls-and-laundry`, holding the floor, walls and pieces, and remove it on release. In the bay, extend its floor south to z = 58.50. Moving leaves are separate bodies.
- **Text.** Add every prompt to `src/things/localized-text-system/messages.ts`.

### Fallbacks for goods that other items own

|Goods|Owner|Until it is installed|
|---|---|---|
|Coats|wardrobe-generator, closet-and-wardrobe-contents|6 coat shapes in 8 colours|
|Shoes and boots|footwear|5 pairs in 6 colours|
|Keys|property-access-and-keys|4 bunch shapes that open nothing|
|Photos|wall-decor-and-personal-items|24 original pictures, below|
|Basket and rack|laundry-and-cleaning-items|the two models in this spec|

A fallback is only a picture until a hand touches it. At contact, commit two Inventory requests with producer `entries-halls-and-laundry`. The first is `issue`, with the ID `itemId('entries-halls-and-laundry', source, n)`, where `source` names the person and slot and n is the last issue plus 1, starting at 1. It gives the resident as owner and the hook as place. The second is `take` by the player, with a `case` and a `location`. This order matters, because only `take` records a theft. Read `expected` revisions from `preview`. If the second is refused, the unit stays on the hook. The unit can then be carried, dropped, sold or returned. When the real owner registers, remove the untouched fallbacks in that unit while it is out of view, and leave issued units alone. Offer issued key bunches to the key owner, which may bind them. Never show a fallback and a real unit in one slot.

## Coverage

The item covers every private home in both cities that receives an interior. The 2021 census has 99,812 dwellings in Kitchener and 47,040 in Waterloo. Private dwellings on the campus map come from 1,178 domestic blocks of 2,391, counted on 24 December 2026:

`{ dormitory: 38, residential: 43, apartments: 148, detached: 24, terrace: 55, house: 866, semidetached_house: 4 }`

In the 38 dormitory blocks only private suites qualify. Kitchener homes come from the same registry and layout manifests as they load.

The household rules applied to all 1,000 households in `public/assets/population.json` give:

|Result|Count|
|---|---|
|People with their own outers and shoes|2,493|
|High rail of 4, 6 or 8 hooks|647, 209, 118|
|8-hook rail plus another 4|26|
|Homes with a low rail|197|
|Trays before the untidy limit|1,245|
|Outers and jackets, 3 × 2,493|7,479|
|Key hooks for ages 10 and over|2,303|
|Coat closet request of 914, 1,219 or 1,524|594, 161, 245|

Rails and closets each sum to 1,000. Only two households have a linked home today, so these are requests and not placed counts.

Variety comes from 3 rail styles in 4 finishes, 4 tray patterns, 3 shoe stores in 5 finishes, 12 pile layouts, 3 mudroom styles in 5 finishes, 7 machine families with 3 panels and up to 4 colours, and 10 photo arrangements. No two of the ten nearest homes may share the same rail, tray, store and pile layout. Redraw the pile layout, then the tray, on a match.

Public buildings, authored residences, corridors and shared laundries are not covered.

## Art direction

**Silhouette.** Hooks are thin curled metal with a coat loop over each. Coat shoulders fold around the hook, sleeves hang unevenly and each coat has one of 3 drapes. Boots slump at the ankle. The tray has a raised lip and a moulded pattern. Machine doors have a deep glass bowl, a gasket and clothes behind it.

**Materials.** Use the [material library](material-library.md) for painted wood, stained oak, enamelled steel, brushed steel, chrome, black rubber, glass, wool, nylon shell, knit and leather. Rail metal follows `RoomPalette.metal`. Built-in wood follows the trim. Never use a photograph of a real product.

**Wear.** Paint is rubbed below hooks and along bench edges. Trays have scuffs. Older machines have small lid chips and slight yellowing. Reused pieces have wear 0.4 to 0.7, standard 0.1 to 0.4 and premium 0 to 0.1.

**Text.** Machine panels use original symbols and short words such as Normal, Heavy and Start, printed in the panel's texture through the localized text system. There are no brands. A key tag may have a colour, and never an address.

**Photos.** The 24 fallbacks are rendered in Blender from original scenes, such as a family seen from behind at a lake, a birthday cake, a dog, a school gym or a graduation seen from afar. Tag each with its number of people, and choose only pictures with no more people than the household. Show no recognisable real person.

**Textures.** One 1,024 × 1,024 atlas holds panels, trays and tags in three maps. A 2,048 × 2,048 photo atlas has 6 columns of 340 and 4 rows of 508, so 2,040 × 2,032 pixels hold 24 cells, each with a 4-pixel gutter inside. Both use BC7 or ASTC 4×4 with full mipmaps. Together they take 3 × 1,398,128 + 5,592,432 = 9,786,816 bytes, or 9.79 MB, shared by all homes. Other surfaces use the library's arrays.

**Triangles at full detail.**

|Piece|Each|Worst home|Total|
|---|---|---|---|
|Tray|600|2|1,200|
|Boot pair|1,800|6|10,800|
|Shoe pair|1,600|12|19,200|
|Hung coat|3,500|26|91,000|
|Key bunch|900|6|5,400|
|Hook rails|1,200|2|2,400|
|Key rail|700|1|700|
|Shoe store|900|1|900|
|Closet cupboard|2,800|1|2,800|
|Washer and dryer|9,000 and 7,000|1 pair|16,000|
|Rack with clothes|4,500|1|4,500|
|Basket with clothes|5,000|1|5,000|
|Frame|160|9|1,440|
|Linen fit-out|900|1|900|

The 26 coats are 12 on hooks and 14 in an open closet. The total is 162,240, so the limit is 165,000 for one home. The 1,600 mudroom bench replaces a rail and a store at 2,100. Do not draw the contents of a closed closet or a closed opaque drum.

**Distance.** Each piece has three levels at 100, about 35 and at most 12 percent of its triangles. Register them with `registerPart` in [level-of-detail](level-of-detail.md), each with a `proof` function. The kit's `qualify` covers only its own shell. A level is allowed only when its mask is equal and no channel differs by more than 2 of 255. Nothing in the live game calls that service's `select` with the main camera today, so milestone 6 adds one call per frame. No call forces a level, so the fixture's `level` control does it. The near home and seven others at the lowest level reach 165,000 × (1 + 7 × 0.12) = 303,600, so the limit for eight is 304,000.

**Draw calls.** Merge static pieces by material within a home. Allow 16 colour draws for the near home (10 opaque, 2 glass and 4 moving) and 4 for each distant home. The worst view has 16 + 7 × 4 = 44. The draw, triangle and time limits are chosen and unmeasured, so milestone 6 first records the empty bay.

**Reference.** Render beside the house window bay from [art-reference-set](art-reference-set.md). Until Moulik approves it, use the shell kit's bay and record that.

## Milestones

```json
[
  {
    "title": "Furnish a front hall for a real household",
    "goal": "Build the rails, key rail, trays, shoe stores, fallback coats, shoes, boots and keys, and the test fixture with its own collision. Show three households in the test bay, with counts that follow people, tidiness, season and who is out, and let the player take one item."
  },
  {
    "title": "Add closets and the upstairs photo hall",
    "goal": "Build the coat closet, linen closet and their doors, the shelf and rod fit-outs, the photo frames, pictures and arrangements. Show them open, closed and too large for their wall."
  },
  {
    "title": "Add mudrooms, wet boots and salt",
    "goal": "Build the mudroom bench and back landing, split belongings between two doors, and show wet boots, puddles and salt that dry, build up and wash away."
  },
  {
    "title": "Run the washers and dryers",
    "goal": "Build all seven machine families and choose them by clear width. Open, load, start, pause and finish them with locks, phases, power loss and exact elapsed time."
  },
  {
    "title": "Give each home a laundry rhythm",
    "goal": "Fill baskets, start and move loads, hang and clear drying racks, and keep machine state, theft and damage through a reload and a skipped night."
  },
  {
    "title": "Furnish every home in both cities",
    "goal": "Register the families and programme for every private home once layout and furnishing exist, plan every household until then, report every home that cannot fit a piece, and prove variety, distance detail and cost."
  }
]
```

## Acceptance checks

### Shared setup

These checks come from code and data and have not been run.

None of the controls below exists today. Milestone 1 delivers `walk.entryQA`, attached as the shell kit attaches `shellQA`, only on localhost with `?qa`. It provides `reset`, `mount(set, options)`, `household(name)`, `date(iso)`, `seen(on)`, `away(ids)`, `draw(purpose, value)`, `level(n)`, `pose(name)`, `stand(name)`, `obstacle(kind, box)`, `probe`, `settled`, `fail(stage)`, `release`, `stats`, `save` and `restore`. Milestone 3 adds `arrive(person, snow)` and `advance(minutes)`. Milestone 4 adds `power(on)` and `damage(part, points)`. Milestone 6 adds `audit(city)` and `stress(count)`. `date` and `advance` change only the fixture's clock, so the light stays fixed. `date` applies a changeover at once unless `seen` has been called. `stand` puts the feet on the 5.407 m floor. A mount lasts for one page load, so after a reload the check mounts the same input again.

There are two ways to run a check, both on Ralph with Metal at 1,440 × 900, scale 1 and empty storage.

- **Harness case**, for checks 4, 11 and 12, which time an E press. Use `when: "2026-10-06T13:00:00-04:00"`, `sky: "Clear"`, `seed: 37`, the fixture `entries-halls-and-laundry` registered with `registerCapture`, and `entries-halls-and-laundry/settled` in `wait`. The harness replaces the date, timers and random numbers and steps at 1/60 s. Second t is tick 60t, counted after `settled`, and an event may land one tick late. Its cameras use 56°.
- **Ordinary page**, for all others, because the harness also replaces `performance.now` and retry timers. Set `/conditions` to a null report. Wait for `window.walk`, body ready and loading opacity 0. Call `walk.freeze()`, `walk.waterloo.set({sky:'Clear',minute:780})`, `await walk.go(57.8,58.1,0,0.15)` and the mount, then `stand('front')` at (57.8, 5.407, 58.1). While frozen, keys and time do nothing until `walk.step(1/60)` runs, so every second in a check is 60 such steps. Capture after `walk.update(0,true)` and `walk.render()`.

The bay is the shell kit's, at (57.8, 5.407, 55.1) with yaw 0. After each change, wait for `entryQA.settled()`.

Positions below are the fixture's x, and world east is 57.8 + x ÷ 1,000. The free wall left of the door runs from −1,828.8 to 311.4.

- **C** is the normal player camera at (57.8, 7.512, 62.896), field of view 55°, yaw 0, pitch 0.15. Its height is 5.407 + 1.38 + 4.85 × sin 0.15 = 7.512.
- **W** is the wide camera at (63, 10.5, 62), looking at (57.8, 6.5, 55.7), at 55°.
- **E** is an indoor camera at (57.05, 6.957, 57.45), looking at (57.05, 6.357, 55.1), at 55°. It stands 2.35 m from the wall.

The recording camera moves separately from the player's aim. Capture C, W and E at the main state of every check, and at any other moment a check names. The households are the furnishing spec's S, N and F. S is a couple with tidiness 1. N is four students with tidiness 0. F is two adults and children aged 6 and 1 with tidiness 0.5, so p = 3, a = 2 and c = 1. They are fixture bodies outside `crowd.selected`, so the player cannot talk to them and no check depends on speech. Unless a check says otherwise, the date is 15 January 2027 at 19:00 and everyone is home. That date is after every possible changeover day.

### Checks

1. Milestone 1. Mount `hall` with F. Force the shoe draws to 0 and the key draws to 0.5. Expect a tray at −1,778 to −1,016, a bench at −966 to −52, a 4-hook rail at −1,778 to −1,178, a low rail at −1,128 to −528 and a key rail at −478 to −178. The high rail holds 4 outers, the low rail 2 and the tray 3 pairs of boots. Of 3 everyday pairs, 0.75 rounds to 1 loose and 2 are on the bench. Two key bunches hang, because 0.5 is below 0.70. No coat, boot or key is separated from its support by more than 1 mm.

2. Milestone 1. Keep the setup of check 1. At 0 s mark one adult as away in the coat, at 2 s return them, at 4 s set 15 July, and at 6 s set 15 October. At 0 s expect 6 − 1 = 5 outers, 2 pairs of boots, 3 everyday pairs and 1 key bunch. At 2 s the counts of check 1 return. In July expect 3 jackets on the hooks, 0 boots and a dry tray on the floor. In October expect 6 outers and 0 boots. In W no outer appears both on a hook and on the fixture adult who wears it. Then call `seen(true)` and set 15 January. Expect the October hall for 5 s. Call `seen(false)`. Expect no change at 59 s and the counts of check 1 at 60 s.

3. Milestone 1. Mount `hall` with N. Expect one 8-hook rail with 8 outers, one tray with 3 pairs of boots, and a pile of 1 + 2 + 2 = 5 pairs within −50 to 310, clear of the route that starts at 812.8 − 450 = 362.8. The bench holds 8 − 4 = 4 pairs. Sweep a body of radius 0.30 m through the 0.90 m route. Expect no contact. With S expect 0 loose pairs, 2 boots, 2 everyday pairs and 4 outers.

4. Milestone 1. In F's hall, force the key draws to 0.5 and call `stand('key')`, which is (57.472, 5.407, 55.90), facing north. It is 0.80 m from the wall and clear of the 0.356 m deep bench. Aim at the first bunch. Press E at 1.00 s and release at 1.05 s. Expect one contact at 1.58 s, one Inventory unit in the player's hand, still owned by the resident with one theft recorded, and one empty hook. Repeat on a fresh mount and move away at 1.30 s. Expect a cancel, no unit and both bunches on the rail. Repeat with `obstacle('pane', …)` 0.30 m from the wall. Expect no offer.

5. Milestone 1. In F's hall, fail the coat asset before the first mount. Expect no pieces from this item and one `failed` event. Retry. Expect the full hall once. Start a second mount, release it before the asset arrives and then deliver the asset. Expect no node, collision or listener left behind. `stats()` must equal its value before the mount.

6. Milestone 2. Mount `closets` with F on the January date, with a 1,219 cupboard at −1,778 to −559 and a 610 linen cupboard at −509 to 101. Send `open` for both from two fixture bodies already at the handles at 1.00 s, so A = 1.00 s. Expect contact at 1.15 s and leaves stopped at 1.55 s. The rod holds 3 jackets, one for each person. The rod is at 1,676 and the shelves at 460, 816, 1,172, 1,528 and 1,884, each within 1 mm. The linen closet holds min(2 × 4, 8) = 8 towels, using the four recorded members. Close both and expect no contents submitted for drawing.

7. Milestone 2. Set the fixture's wall to 1,263 free, then 1,264 and 1,568 for closets, requesting one 1,219 cupboard with a 45 margin, which needs 1,264. Expect a 914 cupboard, a 1,219 cupboard and a 1,219 cupboard. Put a 100 mm cube in one door's sweep with `obstacle('cube', …)`. The door stops before it, and the cube does not move. Remove the cube and expect the door to finish.

8. Milestone 2. Mount `gallery` with F and force the grid. F has 3 + 4 = 7 frames. With 254 × 305 frames, expect a group 4 × 254 + 3 × 63.5 = 1,206.5 wide and 2 × 305 + 63.5 = 673.5 high, with its centre at 1,448 and edges at 1,111.25 and 1,784.75. For N, a draw of 0.699 gives 0 frames and 0.70 gives 1. Add a window behind two of F's columns. Expect no frame within its glass or casing.

9. Milestone 3. Mount `mudroom` with F on the January date, a garage door and one vehicle. Force the full mudroom. Force the adults to the garage side with 0.699 and the child to the front with 0.70. Expect a bench 1,220 wide, 406 deep and 1,830 high with 4 outers hung at 1,575 and ending at least 18 above the seat, and 2 pairs of boots on its tray. The front plan holds 2 outers and 1 pair. Reduce clear depth from 1,306 to 1,305 and expect the back landing instead. Remove the garage door and expect everything at the front.

10. Milestone 3. In F's hall with salt at 0, call `arrive` for three people at minute 0 in snow. Expect 0.090 m² of puddle and a salt level of 0.12. At 90 minutes expect a wetness of 0.5, and at 180 expect 0 with the salt still 0.12. Arrive 25 more times. Expect 1.12 clamped to 1. Move the clock past the next tray wash. Expect 0. Capture E at each step, C at the first and W at the last. No water lies outside the lip.

11. Milestone 4. Mount `laundry` with a front-load pair. The washer is at −1,778 to −1,092 and the dryer at −1,067 to −381, both 100 from the wall. Send `open`, `load` with five test garments and `close` from `stand('washer-door')` at (56.708, 5.407, 56.602), beside the latch edge. Expect no contact between the door and the player. Then call `stand('washer')` at (56.365, 5.407, 56.602), facing north. That is 0.902 + 0.600 = 1.502 m from the wall. Press E at 1.00 s on Start. Expect contact no earlier than 1.30 s, one `pressed` and one start. Use `advance` to sample 2, 15, 27, 35, 50, 54 and 55 minutes after the start. Expect Fill, Wash, Drain, Rinse, Spin, Stop and done. Capture C and W at 15 and E at 15, 50 and 55.

12. Milestone 4. Repeat check 11 and pull the door at 15 minutes. Expect one click and no motion. Pause it. Expect the door to open after 3 s and not at 2.9 s. Close it, resume, and turn power off for 30 minutes at 20 minutes elapsed. Expect elapsed time to stay at 20, a paused machine when power returns, and done 35 minutes after the next Start. Press Start with the door open. Expect two beeps and no cycle. Open the dryer 10 minutes into its cycle. Expect the drum to stop in 0.5 s and 35 minutes to remain.

13. Milestone 4. Give the chooser clear widths of 646, 647, 735, 736, 1,446 and 1,447 at 902 depth in a 2005 house. Expect none, compact stack, compact stack, 27-inch stack, 27-inch stack and a side-by-side front-load pair. Force the top-load draw and expect front-loaders at 1,472 and top-loaders at 1,473. At 1,447 wide and 901 deep expect the compact stack. For a 1990 apartment 736 wide, expect the tower at 910 deep and the compact stack at 909. Capture C, W and E of all seven machine families, one mount each. Every door must complete its sweep without touching a wall or its partner.

14. Milestone 5. Use `laundry` with F and an offset of 0, starting with an empty basket at minute 0. The threshold is 1.25, so the interval is 6 × 1.25 ÷ 3 = 2.5 days. At 1 day expect a fill of 0.5 and the 2/3 pile. At 2 days expect 1.0 and the full pile. Force the start draw to 0 and the hanging draw to 0.30. The basket is due on day 2 at 12:00, so its next allowed 08:00 start is on day 3. Expect the dryer to start 55 + 30 minutes later at 09:25 and stop at 10:10. Capture C and W at 08:15 and E at 10:11.

15. Milestone 5. Mount `dry` with F and force the hanging draw to 0.299. The open rack is at −1,778 to −48, which is 1,730 wide. Expect 8 to 14 pieces, wetness 0.5 at 360 minutes and 0 at 720. The pieces leave at 720 + 360 = 1,080 minutes. The folded rack then fits a slot 570 × 70. Reduce the free wall to 1,729. Expect a request to the bathroom, then the living room, and no rack across the route.

16. Milestone 5. Mount `laundry` with F, load the player's garments and start a wash. At 20 minutes call `save()`, which requests a checkpoint from `update`, and step until `snapshot('entries-halls-and-laundry').status` in save-state is `durable`. Reload, mount the same input and call `restore(480)`, which sets the fixture clock 480 minutes after the save. Household transfers are off. Expect one done machine with the same load IDs and no replayed beep. After 720 minutes from the finish expect `stale` once. Break the door glass with `damage('glass', 20)`, since DamageModel takes 5 points from glass for each point of dose and 20 × 5 = 100. Wait until `damage-model` is also durable. Expect the cycle to be refused after a second reload and mount too. Sever the plastic hose with `damage('hose', 100)` and expect one `leak` with a position. Mount `hall` with F, take one coat, wait for `inventory-and-ownership` to be durable, reload and mount again. Expect one empty hook.

17. Milestone 6. Run `audit` for both cities at 15 January 2027, 19:00. Every private home that a built registry supplies appears once, as furnished, vacant, waiting for a layout or unmet with a reason. Every furnished home has its first tray and rail. Today no home has a layout, so also plan all 1,000 households in an unlimited hall. Expect rails of 647, 209, 118 and 26, 197 homes with a low rail and closet requests of 594, 161 and 245. For every share p in this spec with n eligible homes, the count must lie within 4 × √(n × p × (1 − p)) + 1 of n × p. Four is chosen because at three, across dozens of shares, a correct build would sometimes fail. For 866 homes at 0.95 that is 26.7 around 822.7. Report the citywide washer share beside 82.2 percent, without passing or failing on it.

18. Milestone 6. For each home, compare its rail, tray, store and pile layout with its nine nearest neighbours. Expect no match. Sort ties by home ID. While no home is furnished, place the 1,000 planned households on a 40 × 25 grid in ID order. Then visit the first three furnished homes in ID order by their ordinary entrances, once a layout provider supplies them, and capture the following camera and a wide view. Until one does, use households S, N and F in the bay and report that substitution.

19. Milestone 6. At C, W and E, and from directly above at 24.312, 79.312 and 202 m, render N's hall and laundry at full detail with `level(0)` and at the automatic level. Expect identical masks and at most 2 of 255 difference in every channel. Repeat C through a 1.20 × 1.50 m pane at z = 57.60, and repeat at minute 1260 in rain.

20. Milestone 6. In view C, render the empty bay as a baseline, then add the worst home from the triangle table. Warm 5 renders and time 20 with `performance.now()` around `walk.render()` and a one-pixel read. Print both sets. The added cost is at most 1 ms at the median and 2 ms at the 95th percentile, both chosen and not timed. Expect at most 165,000 added triangles and 16 added colour draws. Repeat with `stress(8)` and expect at most 304,000 triangles and 44 colour draws. Texture memory grows by at most 9.79 MB. Mount and release 100 times and expect geometry, listener and program counts to return to the start.

## Out of scope

Each of these belongs to the items named.

- Coat, shoe and boot design, fit and ownership: `wardrobe-generator`, `clothing-layer-system`, `footwear` and `closet-and-wardrobe-contents`.
- Key rights, locks and rekeying: `property-access-and-keys`.
- Final baskets, racks, irons, vacuums and detergent: `laundry-and-cleaning-items`.
- Final family pictures: `wall-decor-and-personal-items`. Mats and runners: `soft-furnishings`. Lights: `home-lighting-fixtures`.
- Laundry tubs and taps: `plumbing-fixtures`. Water, power and vents: `home-utilities-and-hvac` and `house-exterior-services`.
- Rooms, walls, stairs and garage doors: `interior-layout-generator`. Finishes: `interior-finish-palettes`.
- Shared laundry rooms: `apartment-corridors-and-cores` and `residence-common-spaces`. Laundromats: `service-shop-interiors`.
- Body animation for loading, folding, ironing and dressing: `household-chore-actions` and `personal-care-actions`.
- Floor tracks: `mud-and-dust`. The rest of the basement: `basements-generator`.
