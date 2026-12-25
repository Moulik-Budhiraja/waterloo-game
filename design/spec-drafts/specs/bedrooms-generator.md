# Bedrooms for every age and life stage

## Summary

Every bedroom in a house or apartment is furnished for the people who sleep in it. The game has primary bedrooms, nurseries, children's, teen, student, guest and seniors' rooms, and rooms shared by siblings have one zone for each child. Each room shows its occupant's hobbies, declared cultural practice, budget and tidiness. This item makes a starter set of beds, bedding, toys, posters, gaming equipment and clutter and registers it with the room furnishing generator. The same person always gets the same room, and it looks the same from the street, the hallway and the bedside.

## References

All web pages were read on 23 December 2026.

- [Health Canada, cribs, cradles and bassinets](https://www.canada.ca/en/health-canada/services/safe-sleep/cribs-cradles-bassinets.html), modified 3 November 2025. Take slats at most 6 cm apart, a mattress at most 15 cm thick, a gap of at most 3 cm around it, no pillows, blankets, toys or bumpers, and a crib kept away from windows, lamps, curtains, cords, wall hangings and other furniture.
- [Health Canada, Sleep Time](https://www.canada.ca/en/health-canada/services/consumer-product-safety/reports-publications/consumer-education/your-child-safe/sleep-time.html), undated, read as a search extract. Take no child under 6 on a top bunk, guard rails on all sides, and a sleeping surface at least 12.7 cm below the top of the rail.
- [Health Canada, corded window coverings](https://www.canada.ca/en/health-canada/services/video/corded-window-coverings-safety.html), undated, read as a search extract. Take the rule that children's rooms use cordless coverings.
- [IKEA Canada, MALM queen bed frame](https://www.ikea.com/ca/en/p/malm-bed-frame-high-white-s19931605/), current listing. Take the queen: frame 211 by 168 cm, headboard 100 cm, footboard 38 cm and mattress 152 by 202 cm.
- [IKEA Canada, NEIDEN twin bed frame](https://www.ikea.com/ca/en/p/neiden-bed-frame-pine-luroey-s59248607/), current listing. Take the twin frame, 101 by 195 cm.
- [Bed size](https://en.wikipedia.org/wiki/Bed_size), a live encyclopedia page. Take the North American mattresses in centimetres: crib 70 by 132, twin 98 by 189, full 136 by 189, queen 152 by 202 and king 193 by 202, 23 to 33 cm thick.
- [University of Waterloo, Village 1](https://uwaterloo.ca/campus-housing/residences/v1) and [Mackenzie King Village](https://uwaterloo.ca/campus-housing/residences/mkv), current pages. Take the basic student room: a twin bed, closet or dresser, desk, lamp, chair and shelves.
- [RentWoch](https://rentwoch.com/), current student rental listings in Waterloo. Some are furnished and some are not. Take the rule that a furnished rental supplies a bed and desk.
- [Statistics Canada, Canadian Internet Use Survey 2022](https://www150.statcan.gc.ca/n1/pub/22-20-0001/222000012024001-eng.htm). Take the 73% of people aged 15 to 24 who played video games online, read from a search extract because the page refused a direct fetch.
- [Mattress Miracle, bed height for seniors](https://mattressmiracle.ca/blogs/mattress-miracle-blog/bed-height-seniors-canada), 22 March 2026. Take the range for a senior's bed, 45.7 to 58.4 cm from the floor to the top of the mattress. It is a shop's page and not a medical standard.
- [The Sims 4](https://en.wikipedia.org/wiki/The_Sims_4#Build_mode), a live encyclopedia page. Take the idea that a room identifies its owner at a glance. No footage was timed because this item owns no timed action.
- Project sources are the [furnishing generator spec](room-furnishing-generator.md), [layout spec](interior-layout-generator.md), [furniture contract](furniture-asset-contract.md), [personality spec](personality-traits.md), [interior runtime spec](enterable-interior-runtime.md) and `public/assets/population.json`, read on 23 December 2026. `interior-finish-palettes` has only a wishlist entry on that date.

No source gives local shares of floor mattresses and bunks, or poster, toy and guest room counts. Those are chosen below.

## Player experience

The player opens a bedroom door and can say who sleeps there before meeting them. A nursery has a bare crib away from the window and a glider chair. A six-year-old's room has a low bed, taped drawings and blocks on the floor. A teen's room has curling posters and a desk with a screen. A student's room may have only a floor mattress, a lamp on a box and a desk. A senior's room has a higher bed, an armchair by a lamp and a clear path to the door.

Two rooms of the same kind must not look like copies. An untidy room looks used but never blocks the player, who can always walk from the door to every bed, wardrobe and desk.

From the street at night, the player can see the poster wall, the bed and the lamp through a lit window. Inside, the same poster hangs in the same place.

A good version has thick mattresses, folded sheets, posters with an edge and a shadow, and clutter resting on real surfaces. Avoid flat blanket textures, posters painted on the wall, evenly scattered toys, identical computers and cultural objects chosen from a surname.

This item adds no button, prompt, meter or wait. The player uses these things through the items that own those actions.

## Behaviour and numbers

### Who the room is for

The layout generator assigns each sleeping place. For each room this item reads the assigned sleepers and builds one zone for each single sleeper or couple. Age is whole years on the household's preparation date.

- Nursery: age 0 to 2.
- Young child: age 3 to 7.
- Older child: age 8 to 12.
- Teen: age 13 to 17, including students under 18.
- Student: age 18 to 64 with `duty: 'student'`.
- Adult: age 18 to 64 with any other duty.
- Senior: age 65 and over.
- Guest: a bedroom with no assigned sleeper.

Read studenthood from `duty`, never from `role`. Children have `school` or `preschool`. Find couples from `partners` links, because `role: 'partner'` misses some of them.

The boundaries at 3, 13, 18 and 65 are the furnishing generator's own. The boundary at 8 is chosen. A student aged 65 or over gets a senior zone and a desk. A couple's room is the primary bedroom when it is the household's largest assigned shared room. If either partner is 65 or over, the couple gets senior bed height, lighting and routes. A couple of students gets a shared bed and one desk each.

If the age is missing, use the adult stage and report `unknown-age`. Never guess an age from a name.

### What each stage must have

"Must" pieces are mandatory requirements in the furnishing generator. "Wants" are placed in the listed order while they fit.

| Stage | Must | Wants |
|---|---|---|
| Nursery | Crib, dresser with changing pad, closed storage | Glider, lidded basket, night light, low book rack, mobile hung clear of the crib |
| Young child | Child bed, reachable toy shelf, clothes storage | 12 toys, rug, night light, children's drawings, small table |
| Older child | Twin or child bed, clothes storage, study desk and chair | 12 toys or collection pieces, bookshelf, pin board, desk lamp |
| Teen | Twin or full bed, clothes storage, study desk and chair | Gaming setup, posters, hamper, shelf, bedside table, mirror |
| Student | Sleeping place, desk and chair, clothes storage | Lamp, gaming setup, posters, shelf, hamper, under-bed boxes |
| Adult | Bed, clothes storage, reachable lamp | Bedside table for each sleeper, dresser, mirror, chair, art, hamper |
| Senior | Bed at senior height, clothes storage, lamp in reach | Armchair, bedside table, framed photographs, bookshelf, folded blanket |
| Guest | Bed, storage with at least one empty drawer | Folded towel, bedside table, lamp, storage boxes, household hobby |

A guest room's towel is one bath and one hand towel folded at the foot of the bed. Storage boxes appear in 0.40 of guest rooms and one household hobby object in 0.35, both chosen.

If one room holds several sleepers, share the wardrobe when it has one 0.40 m wide compartment for each person, a chosen minimum. Give each sleeper their own bed, bedding, lamp and personal objects. Do not combine two sleepers' tidiness except for a couple.

### Sizes

Envelopes are width by depth in metres and include the frame. The furnishing generator's sizes stay in force for single, double, cot, child bed, desk, chair, armchair, low shelf and wardrobe.

| Piece | Envelope and height | Source |
|---|---|---|
| Crib | 0.75 × 1.40, rail top 0.95, mattress 0.70 × 1.32 × 0.12 | Furnishing spec, bed size page, heights chosen within Health Canada limits |
| Child bed | 0.90 × 1.90, mattress top 0.40 | Furnishing spec, height chosen so a child's feet reach the floor |
| Twin | 1.01 × 1.95, headboard 0.95, mattress top 0.50 | NEIDEN, heights chosen |
| Full | 1.50 × 2.00, mattress 1.36 × 1.89 | Furnishing compact double and bed size page |
| Queen | 1.68 × 2.11, headboard 1.00, footboard 0.38, mattress top 0.52 | MALM, mattress top chosen |
| King | 2.09 × 2.11, headboard 1.00, mattress top 0.52 | Width 1.93 + the queen's 0.16 frame allowance |
| Bunk | 1.05 × 2.00, lower top 0.40, upper top 1.45, rail top 1.62 | Chosen around a twin mattress |
| Mattress on floor | 1.01 × 1.95 envelope, 0.98 × 1.89 × 0.23 mattress | Bed size page |
| Bedside table | 0.45 × 0.40 × 0.55 | Chosen near mattress height |
| Dresser | 0.80 × 0.48 × 0.80 | Chosen to pass a 0.90 m door |
| Changing dresser | 0.80 × 0.55 × 0.90, pad lip 0.10 | Chosen for a standing adult |
| Glider | 0.75 × 0.85, sweep 1.05 deep | Chosen armchair-size motion |
| Hamper | 0.42 × 0.35 × 0.60 | Chosen |
| Bookshelf | 0.80 × 0.30 × 1.80 | Chosen, fixed to the wall |
| Poster | 0.610 × 0.915 × 0.0003 | Chosen, the common 24 by 36 inch size |

Crib slats are 0.055 m apart, below the 0.06 m limit. The chosen inner width is 0.71 m, which leaves side rails (0.75 − 0.71) / 2 = 0.02 m thick and a mattress gap of (0.71 − 0.70) / 2 = 0.005 m at each side, below 0.03 m. The inner length is 1.36 m, so the end rails are also 0.02 m thick and the end gap is (1.36 − 1.32) / 2 = 0.02 m.

A bunk's rail stands 1.62 − 1.45 = 0.17 m above the upper mattress, more than 0.127 m. A bunk needs at least 0.90 m between the upper mattress and the ceiling, chosen so a child can sit up. The ceiling must therefore be at least 1.45 + 0.90 = 2.35 m.

A senior's mattress top is at 0.50 m, inside the 0.457 to 0.584 m range. The lamp switch is at most 0.60 m horizontally from the pillow centre, chosen as a lying adult's reach.

### Choosing the bed

Use the furnishing generator's order for fit, tier and draw. List the compatible beds, then pick by this item's preference. A couple prefers king at income bands 4 and 5 when the room allows it, then queen, then full, then two twins. Other couples prefer queen, then full, then two twins. A single adult prefers queen, then full, then twin. Seniors follow the adult order at senior height. Teens draw full or twin with equal shares, and use the other if the first does not fit. Students draw twin at 0.55 and full at 0.45, both chosen. Guests prefer full, then twin.

A bed fits only when its loose back gap, bed, open strips and approaches pass together. A queen with its head on the 3.40 m wall of the smallest 3.00 by 3.40 m double room leaves 3.00 − 0.02 − 2.11 = 0.87 m at its foot. This is below the 0.90 m route and the queen is rejected when that strip is a route. A full bed leaves 3.00 − 0.02 − 2.00 = 0.98 m and is accepted.

### Mattress on the floor

A floor mattress is a real mattress lying on the floor with a fitted sheet, a duvet and at least one pillow. It has a small lamp on a crate or a stack of two books and never has a headboard. Only a single tenant aged 18 to 34 can draw one. The home must not be furnished by the landlord and the person must have no mobility need. The age limit is chosen. Neither furnished rental nor mobility need is stored today. Treat a missing value as unfurnished and as no need, and report each once.

The chosen shares for income bands 0 and 1, 2 and 3, and 4 and 5 are 0.25, 0.12 and 0.05 for students and 0.12, 0.04 and 0.01 for other adults. A draw below the share gives the floor mattress and equality gives a frame. For the other beds, select metal, wood or storage frames from the acquisition tier's compatible families with equal weights.

A declared floor-sleeping practice is a different arrangement. It has a clean mat, a folded quilt and storage for the bedding, and it does not use this draw or imply low income.

### Bunks and shared children's rooms

Two children share a bunk when both are 3 to 12, at least one is 6 or older, the ceiling allows it and the draw is below 0.35. The share is chosen. The older child gets the top berth, and equal ages use the lower stable ID on top. If two separate beds do not fit, use the bunk without the draw. If neither arrangement fits, report the unmet berth to the layout generator. Never put a child under 6 on top. The ladder needs its own 0.90 m wide approach.

A nursery sleeper who shares with an older child keeps the crib in a separate zone. Toy parts under a chosen 0.04 m stay out of that room.

### Nursery safety

The nearest crib edge must be at least 1.00 m from a window opening, curtain or cord and at least 0.30 m from other furniture. Both distances are chosen. The crib may stand against a plain wall with the 0.02 m skirting gap. The crib holds a fitted sheet only. No picture, shelf, lamp or mobile may be above the crib or within 0.30 m of its outline in plan. The night light is on a separate wall. If the room cannot meet both distances, drop optional pieces first, then reject the crib position. Never relax the window distance.

### Toys

The 12 starter toy families are building blocks, stacking rings, a wooden train with track, a doll, a doll house, a stuffed bear, a stuffed rabbit, a toy truck, a ball, a puzzle in a tray, crayons in a tub and a dress-up box. Each young or older child gets 12 pieces. Ages 3 to 7 draw at most three pieces from a family. Ages 8 to 12 replace the rings, tray puzzle and stuffed rabbit with a board game, model kit and skipping rope. A set of blocks is one toy object, a chosen fixed pile of 10 joined blocks.

At an effective tidiness below 1/3, 8 pieces are on the floor and 4 are stored. From 1/3 to below 2/3, 3 are on the floor and 9 are stored. From 2/3, none are on the floor and 12 are stored. Put floor toys in one or two groups 0.30 to 0.90 m across, a chosen size. Keep them outside the clear play area, protected routes, approaches and door sweeps. If a toy has no legal floor place, put it on the shelf and count it as deferred. If the shelf is full, place it in the toy box.

### Posters and wall pieces

Teens have 2 to 6 posters and students 0 to 4. The count is the minimum plus floor(5 × draw), chosen to fill one wall at most. If a wall has less room, place what fits. Older children have 1 to 3 taped drawings by the formula 1 + floor(3 × draw). Young children have 2 to 4 by 2 + floor(3 × draw). Adults, seniors and guests use framed prints or photographs instead.

A poster is a curved sheet with a real edge. Its lower corners lift 3 to 12 mm from the wall. Tape pieces are 0.05 by 0.019 m, and pins stand 8 mm out. A tidy teen, at 2/3 and above, uses thin frames. Posters are level within 1.0 degree when tidiness is at least 1/3 and within 4.0 degrees below it. All poster art, bands, teams, films and games are invented for this project. Two posters in one room never share a design. Use the theme of the sleeper's strongest hobby for the first poster and a keyed equal draw for the rest.

Keep each poster 0.02 m or more from the next one, 0.05 m from trim and entirely off glass, switches, vents and doors.

### Gaming setups

A teen or unpartnered student draws a gaming setup at 0.73. The survey measured online play and not equipment, so this share is an inference.

The chosen splits between desktop, console and handheld or laptop are 0.25, 0.35 and 0.40 for income bands 0 and 1, and 0.45, 0.35 and 0.20 for bands 2 to 5. Use cumulative cuts in the listed order. For bands 2 to 5, a draw below 0.45 gives a desktop and below 0.80 a console.

A desktop setup has a 0.61 m wide monitor, tower, keyboard, mouse, headset and cables to a real outlet. A console setup has a 0.93 m wide screen on a stand, a console, two controllers and a floor cushion or bed as its seat. A handheld setup has the device, charger and headset. The screens are off unless their owner is using them. The study place stays usable, with 0.45 m of clear desk width, chosen as the width of an open notebook. The `couch gaming` hobby gives a console setup when the general draw gives none.

### Hobbies

Read `hobbies(personId)` in strength order. The strongest hobby gets its main object and the second gets its small sign. Any others go to the furnishing generator's ordinary hobby requirements for other rooms. If another room already holds the main object, use the small sign here. The limit of two is chosen.

| Hobby | Main object, then small sign |
|---|---|
| climbing | Rope and shoes on a hook, chalk bag |
| jigsaws | Half-finished puzzle on a board, puzzle box |
| boxing | Gloves on a hook, hand wraps |
| tai chi | Rolled mat, soft shoes |
| journaling | Row of journals, pen and open notebook |
| longboarding | Board against the wall, wheel tool |
| old radios | Opened radio on a tray, spare dial |
| disc golf | Bag of discs, one disc |
| community theatre | Costume on a stand, marked script |
| woodcarving | Carved animals and a tool roll, one carving |
| ukulele | Ukulele on a stand, tuner |
| crosswords | Stack of puzzle books, folded puzzle and pencil |
| sad records | Record player, three record sleeves |
| juggling | Clubs in a rack, three juggling balls |
| chess | Board with a game in progress, one king |
| magic tricks | Trick box and top hat, deck of cards |
| trivia nights | Shelf of fact books, small trophy |
| model trains | Shelf layout with one train, single engine |
| night photography | Tripod and camera, night print |
| online arguments | Second monitor, sticky notes |
| baking for neighbours | Recipe binders, tied gift box |
| online auctions | Parcels and tape, one wrapped parcel |
| people-watching | Chair at the window, small notebook |
| genealogy | Framed family tree, box of old photographs |
| salsa | Dance shoes and a dress or shirt on a hook, dance print |
| coaching | Whiteboard and ball bag, whistle |
| refereeing | Folded striped shirt and flags, whistle |
| lock puzzles | Rack of puzzle locks, one lock |
| scanner listening | Desk scanner and headphones, frequency notes |
| pen pals | Letter rack and stationery, one airmail envelope |
| closet organizing | Row of labelled boxes, label maker |
| finger painting | Low easel and paint tubs, one drying painting |
| couch gaming | Console setup, one controller |
| pickup basketball | Ball and shoes, over-door hoop |
| spreadsheets | Printed charts on a board, calculator |
| side projects | Desk of project parts, sketch on a pin board |
| ladder leagues | Racquet bag, ranking sheet |
| calligraphy | Slanted board and brushes, one framed sheet |
| fishing | Rod rack and tackle box, one lure in a case |
| speed cubing | Timer mat and cubes, one cube |
| train timetables | Framed route map, stack of timetables |
| half-finished knitting | Yarn basket and unfinished scarf, needles in yarn |
| sunrise walks | Walking shoes and pack, small sunrise print |
| late-night radio | Bedside radio, headphones |
| birdwatching | Binoculars and field guides, one feather print |
| slow cooking | Shelf of cookbooks, open cookbook |
| shinny | Stick, skates and bag, puck |
| pottery | Row of handmade pots, one uneven mug |
| tabletop campaigns | Map, figures and screen, dice in a tray |
| library holds | Tall stack of borrowed books, hold slip |
| street sketching | Portable easel and sketchbooks, sketch on the wall |
| garage band | Guitar and small amplifier, picks in a dish |
| woodworking | Handmade stool and tool case, folding rule |
| dumpling making | Cookbooks and a steamer set, folded apron |
| dog park visits | Leash hook and framed dog photograph, ball |
| coupon clipping | Coupon binder, envelope of coupons |
| toy drives | Two boxes of donated toys, donation notice |
| choir | Music stand and folder, folded sheet music |
| house shows | Show flyers in a row and a small speaker, wristbands |
| board game nights | Shelf of invented board games, dice cup |

The 60 rows cover every hobby in the personality spec. For anyone under 13, sharp tools stay in a closed box and hot equipment is not shown. For anyone under 8, use a child's version of the object. Until the traits service is built, a null reader gives zero hobby pieces and reports `hobbies-unavailable`. Do not invent interests.

### Culture

Use only practices, observances, floor sleeping, displays or household heritage that a person or household record declares. No record has such a field today, so city homes show none until one is added. Fixtures supply it. The furnishing generator receives the declared practice and reserves its place. The nine neutral starter pieces are a folded prayer mat, a string of beads, a small icon frame, an incense holder, a candle holder, framed calligraphy, a woven hanging, a low altar shelf and a folded floor quilt. A piece appears only when the declared practice names its family key. An observance place reserves the provider's rectangle, or 0.70 by 1.10 m if the provider gives none, which is chosen for one mat. It uses the supplied direction and never stores another item there.

If nothing is declared, place none of these. Never derive culture from name, language, address, appearance or income. A resident's recorded languages may choose the invented text on book spines, using an equal draw among those languages. Records hold both `en` and `English`, so map names to codes first. This does not change any piece, count or place.

### Tidiness

The base value runs from 0 to 1. Households store none today, so use the furnishing generator's keyed draw until they do. Add the sleeper's trait changes, then limit the result to 0 to 1.

The changes are tidy +0.35, perfectionist +0.25, scatterbrained −0.15, lazy −0.10 and messy −0.35. The values are chosen so one strong trait usually moves a person by one band. Couples use the mean of their two results. Children under 8 use the mean of their resident parents or guardians. Guest rooms use the household base value but never less than 1/3. Supply the result to the furnishing generator for each person's bedroom desk. Shared rooms outside this item keep the household value.

| Detail | Below 1/3 | 1/3 to below 2/3 | From 2/3 |
|---|---|---|---|
| Bed | Duvet thrown back, sheet creased | Duvet pulled up unevenly | Made with pillows aligned |
| Clothes on floor | 5 per sleeper | 2 per sleeper | 0 |
| Hamper | Overfull with lid leaning | Half full | Closed |
| Loose desk items | 3 | 1 | 0 |
| Wardrobe | Door open 15 degrees if clear | Closed with one sleeve caught | Closed |

The desk counts are the furnishing generator's own and this item does not add more. The remaining values are chosen to match its three bands. A crib always has a flat fitted sheet. Floor clothes stay within 1.20 m of the bed, hamper or wardrobe and off every protected route. If no legal place exists, put them in the hamper.

### Colour and finishes

Each bed draws one of 12 bedding palettes and one of 6 patterns, which gives 12 × 6 = 72 combinations for each bedding shape. The palettes are oat, white, slate, navy, sage, rust, mustard, plum, rose, sky, charcoal and forest. The patterns are plain, narrow stripe, wide stripe, check, small print and quilted block. Every stage and gender draws from the full set.

Until `interior-finish-palettes` is built, use the shell kit's `selectShell(request, force)`, which draws era and finishes, and report `finish-provider-unavailable`. Once it is built, ask it for the room's wall, floor, trim, condition and matching tags. The room's finish wins over this item's preference for wood or metal colour, but it does not change ownership, bed size or hobby.

### Lamps

A bedside lamp gives 450 lumens at 2,700 K, chosen as a small warm lamp. A desk lamp gives 500 lumens at 3,000 K and a night light 8 lumens at 2,200 K. The night light is on when its child is asleep. Register each as a [night light](night-light-rendering.md) fixture. Those take candela, not lumens. For an even point source, lumens / 4π gives 35.8, 39.8 and 0.64 candela. Until household routines exist, bedside and desk lamps are on from 18:00 to 23:00 Toronto time, chosen hours, and off otherwise. No service reports a home's window light or electricity failure today, and street windows glow by shader, so they may not match a lamp. Give each mains lamp one enable input for a later power service. Fixture rooms have no baked light atlas, so only these fixtures and the scene light them.

### Worked room layouts

Coordinates are metres. X runs along the first dimension, Z along the second and zero is the inside corner. These layouts are fixtures.

R1 is a 2.50 by 3.00 m single room. The door opening is on the Z = 3.00 wall at X 1.46 to 2.40, hinged at X 2.40. The bed envelope is X 0.02 to 1.03 and Z 0.02 to 1.97. The desk is X 1.58 to 2.48 and Z 0.02 to 0.57. The wardrobe backs onto the X = 0 wall at Z 2.18 to 2.98 and reaches X 0.62. Its opening space reaches 0.62 + 0.45 = 1.07, clear of the door swing that starts at 2.40 − 0.94 = 1.46. The chair needs Z up to 0.57 + 0.75 = 1.32. The door swing begins at Z 3.00 − 0.94 = 2.06. The bed side has 2.50 − 1.03 = 1.47 m of clear width between them. The window is on the X = 2.50 wall at Z 1.25 to 1.95, so its 0.10 m margins end at 2.05, before the parked door leaf at 2.06.

R2 is a 3.40 by 3.00 m double room. The full bed is X 0.90 to 2.40 and Z 0.02 to 2.02. This leaves 0.90 m on the left, 1.00 m on the right and 0.98 m at the foot. A bedside table is X 0.43 to 0.88 and Z 0.02 to 0.42. The other sleeper has an 0.18 m wide shelf fixed to the headboard wall. The wardrobe is X 2.60 to 3.40 and Z 0.02 to 0.62, and its opening space ends at Z 1.07. The door opening is on the Z = 3.00 wall at X 2.44 to 3.38, hinged at X 3.38. Its swing starts at Z 2.06, past the foot of the bed at 2.02. The window is on the X = 0 wall at Z 0.90 to 2.10.

R3 is a 3.60 by 4.20 m ordinary room. The door opening is on the Z = 4.20 wall at X 2.56 to 3.50, hinged at X 3.50. The window is on the X = 3.60 wall at Z 1.20 to 2.40. The sill is 0.90 m and the head 2.10 m high. All three rooms have a 2.60 m ceiling and a 1.20 m deep hallway stub outside the door.

## States and edge cases

- **Preparing.** Nothing appears until the unit's whole validated furnishing ticket is published.
- **Ready.** The room has its stage, owners, objects and use points. All pieces are ordinary persistent objects.
- **Failure or cancellation.** Drop the unfinished ticket, release its assets and keep the last valid room. Replace a missing optional asset with the next compatible family member. A missing mandatory asset fails the unit and names the family. Never show a stand-in.
- **Late result.** The furnishing generator releases a result from an older generation or revision, which cannot change the room.
- **Too small.** Drop wants from the last to the first, then try the smaller bed and storage. If mandatory pieces still do not fit, report the exact failed clearance to the layout generator.
- **Birthday or role change.** Keep the current room until `home-state-follows-life` asks for a change. Until that item exists, a stage is fixed when the room is first issued. A child is never left without a sleeping place during a change.
- **New baby.** The layout generator assigns the place first. The crib is a new object with a new issue number. Other possessions stay unless they block it.
- **Moving out.** Owned goods follow the ownership records. A furnished rental's bed and desk stay with the landlord.
- **Moved, stolen or broken things.** Inventory, interior changes and damage decide. Do not replace or tidy a missing thing on the next load.
- **Reload.** Rebuild unchanged rooms from the pinned recipe and seed. Save no separate bedroom record.
- **Changed asset catalogue.** Existing objects keep their family and variant. New homes use the new catalogue. A removed variant needs an explicit replacement with the same size and use points.
- **Occupied bed.** A resident using a bed changes bedding through the lying item. If that item is absent, the initial bedding remains still. Never pass bedding through a sleeping person.
- **Player or resident stands in a changing room.** Keep the current solids until the furnishing generator confirms that every body is clear.
- **Time, season and weather.** Sunlight enters as usual. Nothing in the room changes. The interior and weather items decide wetness from an open window.
- **Power failure.** When a power service is built, its enable input turns mains lamps and screens dark. Battery devices stay on. Nothing moves.
- **Vacant home.** Place only landlord goods. Do not create guest rooms or personal objects for a vacant unit.
- **Private room.** Room information does not reveal its owner through a wall. Entry needs the usual access.

## Interfaces

### What this item provides

Put code in `src/things/bedrooms-generator/`, Blender sources in `tools/things/bedrooms-generator/` and exports in `public/assets/things/bedrooms-generator/`. Register through `thing.ts` and [feature modules](feature-modules.md). Provide a `Bedrooms` service with these read-only functions.

- `programme(unit)` returns the immutable stage zones, their sleepers, wants, tidiness and missing inputs.
- `room(roomId)` returns the published stage list, bed object IDs, toy and hobby object IDs and revision. It returns undefined for an unknown room.
- `audit(source)` returns counts by stage, bed, gaming setup, hobby, missing input and deferred piece. It does not load meshes.
- `on('changed', listener)` relays a room change once after the furnishing generator publishes it, and returns a remover. Any other event name throws. Queue listeners after publication and catch each one's error, so a slow or broken listener cannot delay or undo a room.

A programme or family with an unknown stage, tag or duplicate ID throws and names it.

Tags on object definitions are `bed`, `bedding`, `crib`, `toy`, `poster`, `gaming`, `clothing`, `hobby`, `practice` and `valuable`. Later items use tags and do not search asset filenames. No current wishlist item names this item as a direct dependency.

### What this item uses

Built today: interior-shell-kit, inventory-and-ownership, resident-model, damage-model, level-of-detail, performance-budget, material-library, asset-pipeline, night-light-rendering and capture-harness. Specs only: room-furnishing-generator, interior-layout-generator, furniture-asset-contract, building-occupancy-registry, personality-traits and enterable-interior-runtime. `interior-finish-palettes` has no spec. Milestone 1 cannot start before the furnishing generator, layout and furniture contract are built.

`ctx.get(id)` throws unless `requires` lists the ID and it has a service. An unknown required ID or an error in `setup` stops every feature and the map. So list only modules already in the catalogue, and add an optional provider to `requires` in the change that lands it. Until then use a built-in null reader. `setup` registers data only. It does not fetch, await or throw for an asset. Tests catch a bad catalogue, and a bad GLB fails only its own unit.

| Source | Hook and decision |
|---|---|
| room-furnishing-generator | `registerProgramme`, `registerFamily`, `prepare`, `current`, `room`, `object`, `audit`, `on` and `walk.furnishingQA`. It decides fit, tier, order, clearance and publication. |
| interior-layout-generator | `LayoutService.current` and its assigned berths. It decides room and bed assignment. |
| interior-finish-palettes | A needed room record with era, renovation, wall, floor, trim, condition and finish tags. Not built, so read `selectShell` from interior-shell-kit until it is. |
| furniture-asset-contract | `define`, `catalogue`, `fit`, `bind` and `points` for bodies, support, sitting, lying and storage. |
| inventory-and-ownership | `Inventory.register` through the furnishing generator. Original goods have serial 0. It decides owner and custody. |
| personality-traits | `hobbies(personId)` and `has(id, trait)`. Until built, the null reader gives no hobby and no trait change. |
| resident-model and building-occupancy-registry | Today: age, `duty`, `partners`, tenure, income band and languages. Residents load by streamed page, so await the page before planning. The registry must add landlord furnishing and the effective household. |
| enterable-interior-runtime | `InteriorRuntime.apply` changes and saves a moved object. Milestone 3 needs it. |
| night-light-rendering | Lamp fixtures. |
| damage-model | Part registration through the furniture contract. |
| level-of-detail and performance-budget | Room parts, visible rooms and cost registration. |
| material-library and asset-pipeline | Shared materials and reproducible GLB export. |

Pass each sleeper's tidiness in the furnishing generator's supplied profile. If the built version accepts only one household value, use that for desks and the personal value for bedding, clothes, hamper and toys, and report `personal-tidiness-unavailable`.

The home object family items have no specs yet, so this item's starter set fills those roles. A later family owner takes priority when a new home is prepared. Issued objects keep the starter version.

No bedroom generator exists to replace. Keep `src/interiors.ts`, `src/furniture.ts`, `src/west-furnish.ts`, `src/west-jerome-residence.ts` and `src/household.ts` as they are, with their authored rooms.

The loopback control `walk.bedroomsQA` wraps `walk.furnishingQA`, which furnishing milestone 1 creates. It passes through `validate`, `traverse`, `command`, `hold`, `release`, `reject`, `advance`, `drain`, `capture` and `stats`. Milestone 1 adds `reset(room)`, `person(record)`, `draw(purpose,value)`, `prepare()`, `camera(name)`, `trace()` and `close()`. Milestone 3 adds `detail(mode)` and `reopen()`. Milestone 4 adds `audit()` and `terrace(count)`. `trace()` includes every assigned stage, count, draw, distance, unmet reason and loaded asset.

The control uses an isolated save namespace that survives a reload and never writes to a city home. A reload removes the fixture itself, so `reopen()` rebuilds the same room from that namespace and `close()` deletes it. Also register `prepare`, `ready`, `target`, `observe` and `dispose` with `registerCapture('bedrooms-generator', ...)`, or the harness reports a missing fixture.

Add `tests/bedrooms-generator.test.mjs`. At each milestone run it, `npm run check` and the room-furnishing-generator, rooms, home-life, household and west-jerome tests.

## Coverage

The generator serves every bedroom assigned by `LayoutService` in houses, duplexes, townhouses and apartments across Waterloo and Kitchener. This includes private rooms in shared student houses. Do not create bedrooms to meet a target. Authored rooms, the player's home, campus residences, hotels, hospitals and care homes are excluded unless their owner calls the service.

A script run on 23 December 2026 over the current `public/assets/population.json` gave 1,000 households and 2,493 people. It found 135 people aged 3 to 7, 169 aged 8 to 12, 230 aged 13 to 17, 1,613 aged 18 to 64 and 346 aged 65 or over. The youngest person is 4, so only fixtures show nurseries until population synthesis supplies a child aged 0 to 2.

The file has 552 couples and 1,389 other sleepers. That gives 552 + 1,389 = 1,941 sleeping zones and 552 × 2 + 1,389 = 2,493 sleepers. The single zones are 135 young children, 169 older children, 230 teens, 71 students, 640 adults and 144 seniors. Of the couples, 101 include a person aged 65 or over and 451 do not. A layout may combine child zones into one room, so zones are not a count of rooms. Only two of the current households have a linked building, so the audit must report the others as `no-home` until the occupancy registry assigns one.

The floor mattress rule has 172 candidates before furnished rentals are removed. The 24 students split 8, 9 and 7 by income pair and expect 8 × 0.25 + 9 × 0.12 + 7 × 0.05 = 3.43. The 148 other adults split 42, 58 and 48 and expect 42 × 0.12 + 58 × 0.04 + 48 × 0.01 = 7.84. The expected total is 11.27.

There are at least 3 starter designs for each large furniture family, one for each acquisition tier, 72 bedding combinations, 40 poster designs, 42 book spines, 12 child toy families plus 3 older-child replacements, 3 gaming kinds, 60 hobby pairs and 9 practice pieces. Never change a stable home because a neighbour looks similar.

## Art direction

Large shapes must identify the stage in silhouette. Mattresses have rounded corners and a visible seam. Duvets have thickness and folds that touch the bed. Pillows sink 15 to 25 mm into the mattress, chosen to stop them looking placed on top. Clothing is modelled garments.

Use the material library families `wood`, `metals`, `plastics`, `glass` and `fabric`. An unknown family throws, so add cotton, wool, carpet and painted metal as finishes with `registerFinish`. Reused furniture has rounded edges, small chips and one or two old screw marks. Standard furniture has light wear at handles. Premium furniture has cleaner edges.

Posters, labels and spines are printed into the material of paper or book meshes. Do not float text planes on objects. Make all art for this project and use no real brand, team, performer, film or game. Keep poster text readable at 1.5 m and book titles at 0.6 m, chosen as normal viewing distances.

Match the edge detail and material response of the approved brick window bay and bench references, rendered beside each room and wooden family.

### Geometry budgets

These are chosen full-detail limits in triangles. The asset pipeline needs three levels for every model and allows a `prop` 8,000, 2,000 and 500 triangles and a `small` one, up to 0.5 m, 2,000, 500 and 100. Export a double bed, bunk or gaming setup as separate frame, bedding or device models that each fit.

- Beds with bedding: single 5,500, double, queen or king 9,000, bunk 11,000, crib 5,000.
- Furniture: desk and chair together 6,500, wardrobe or dresser 3,000 each, armchair or glider 4,000, bedside table 1,200, filled bookshelf 3,000, lamp 1,000.
- Belongings: complete gaming setup 8,000, one person's hobby pieces 4,000, toy 500 average and 1,200 maximum, dropped garment 600, poster with tape or pins 300.

A full teen zone uses 5,500 + 6,500 + 6,000 + 8,000 + 4,000 + 5 × 600 + 6 × 300 + 2 × 1,000 + 1,200 + 3,000 = 41,000 triangles with a twin bed. Two teens in one room use 82,000. A full bed adds 3,500, so two such zones reach 89,000. The limit for one entered bedroom is 90,000. If larger combinations exceed it, use simpler members of the same family for wants before publication.

A room seen only through its window from 12 m or more has a limit of 6,000 triangles. The worst chosen view has one entered bedroom and 24 bedrooms across a street. It uses 90,000 + 24 × 6,000 = 234,000 triangles. If a reduced room looks different, keep the parts that differ at full detail up to 20,000 triangles in that room. The worst total becomes 90,000 + 24 × 20,000 = 570,000.

These totals fit the spare 1,326,631 laptop and 684,837 phone triangles in the performance spec's busiest sample, but that sample came from desktop and emulated touch profiles on Ralph, not real devices. They exceed a new owner's first allowance of 100,000 triangles, 32 calls, 32 MiB and 1 ms on a laptop, and 50,000 triangles, 16 calls, 16 MiB and 2 ms on a phone. One teen zone fits both and a two-teen room fits only the laptop. Milestones 1 to 3 stay within that allowance, and phones defer wants above it. Milestone 4 must land a separately versioned ledger allocation with a measured combined case.

Merge pieces by shared material. Use at most 8 new draw calls for the entered bedroom and 8 for all 24 distant rooms, 16 in total. No bedroom cost has been measured, so measure one room's calls and frame time before making the rest.

The reduced version keeps silhouette error at 0.005 m or less. At 12 m, 540 pixels and the capture harness's 56 degree view, one pixel covers 2 × 12 × tan(28°) / 540 = 0.0236 m, so the error is 0.21 pixels. In the 34 degree close view a pixel covers 0.0136 m and the error is 0.37 pixels. Either can still change an edge pixel, so the image test in check 17 decides, and a part that fails it stays at full detail. Each reduced level also needs the level-of-detail service's `proof(view, part)`. Openings are prepared by 74 m and required by 60 m. Change detail only through that service.

### Textures

No asset class allows a texture above 2,048 pixels. Use one 2,048-pixel colour atlas for paper. Eight columns of 256 pixels and five rows of 384 pixels hold 40 posters in 2,048 by 1,920 pixels. The remaining 128-pixel strip holds 42 book spines at 48 pixels wide, using 42 × 48 = 2,016 pixels. A poster has 256 / 0.61 = 420 texels per metre, more than the 267 screen pixels per metre at 1.5 m in a 540-pixel, 68 degree view. Use one 1,024-pixel colour atlas split into sixteen 256-pixel cells, with 6 bedding pattern, 2 rug and 8 small-object cells. Use one 1,024-pixel atlas with normals and roughness.

The game loads no KTX2 today. Milestone 1 must add a KTX2 loader and transcoder. As BC7 or ASTC 4×4 at one byte per texel, the textures use 4 + 1 + 1 = 6 MiB, or 8 MiB with mip levels. Uncompressed they use 24 MiB, or 32 MiB with mip levels, which breaks the phone allowance and fills the laptop's.

Milestone 1 must also load these atlases once, outside the GLBs, with a reference count, because `loadLevel` gives each model its own textures and disposes them on release. All visible rooms then share 8 MiB. Add no unique texture for a room.

## Milestones

```json
[
  {"title": "A correct bedroom for every life stage", "goal": "Build the starter set and register the programmes that furnish validated nursery, child, teen, student, primary, guest and senior bedrooms, including bunks, floor mattresses and the smallest legal rooms."},
  {"title": "Rooms show who lives in them", "goal": "Add hobbies, declared cultural practices, personal tidiness, toys, posters, gaming setups, bedding variety and matching finishes, with every choice stable for its resident."},
  {"title": "Bedrooms last and match from every distance", "goal": "Keep owned and moved belongings through reloads and home changes, clean up failed work, and make each bedroom look the same through a window as it does up close."},
  {"title": "Bedrooms across Waterloo and Kitchener", "goal": "Serve every assigned bedroom in both cities, report every missing input, and meet the scene budgets with the worst visible group of rooms."}
]
```

## Acceptance checks

### Common setup

Run on Ralph in desktop Chrome with Metal, at 960 by 540 CSS pixels and device scale 1. Use an empty profile and `?qa`. In a capture harness case set `when` to `2026-12-19T12:00:00-05:00`, `sky` to Clear and `seed` to 12345. Replacing `Date.now` alone does not set the game's date or clock. This is setup K in the [furnishing spec](room-furnishing-generator.md), including its freeze and room. Furnishing milestone 1 delivers its script, so none of these checks can be set up today. Travel to −391.60 m east and 72.27 m south, load RSH level 1, wait for `room.ready` and enter. Place the player at −390.091959 m east, 3.099 m elevation and 71.183208 m south. The live control view has yaw 1.9173197024 and pitch 0.14. Its wide eye is (−387.447883, 5.779, 72.096370), aimed at (−392.300248, 4.049, 72.841055), with a 76 degree vertical field. The furnishing spec's curator verified this pose, not this draft.

From K, `walk.bedroomsQA.reset` opens isolated room R1, R2 or R3 in the running game and supplies it as `physics.current`. Without that, the camera uses its outdoor distance and field. Fixture coordinates are X, elevation and Z in that room, with the floor at 0. Pin the fixture's world seed to 421. Unless a check changes them, use income band 3, a landlord-unfurnished tenancy, tidiness 0.50, no traits, no declared practice, intact parts and forced draw 0.50. Wait for furnishing `ready` and every asset named by `trace()`, with a 90 second watchdog. A missing event fails the check. Restore the K view after each check and require zero objects added to RSH.

Forward is (−sin yaw, −cos yaw), and positive pitch looks down. Player views use the game's own follow camera and record its field, which indoors is about 68 to 75 degrees. Do not force another value. Its boom can reach through the open door into the hallway stub. Wide views use 76 degrees through `bedroomsQA.camera`, because the harness's own recording cameras are fixed at 56. The recording camera never steers the player.

| View | Player X, Z | Player yaw, pitch | Wide eye X, elevation, Z | Wide yaw, pitch |
|---|---|---|---|---|
| R1 | 1.93, 2.40 | 0.453, 0.14 | 2.35, 2.35, 2.85 | 0.731, 0.615 |
| R2 | 2.91, 2.40 | 0.450, 0.14 | 3.30, 2.35, 2.90 | 0.735, 0.579 |
| R3 | 3.03, 3.55 | 0.462, 0.14 | 3.45, 2.35, 4.05 | 0.696, 0.415 |

In R2 the boom crosses the Z = 3.00 door line at X 2.91 + 0.60 × tan(0.45) = 3.20, inside the opening. All eyes were computed and none was seen.

The door stays parked open in these views. Save both images at the named event and open them before passing a check.

1. **Milestone 1, seven rooms from the player view.** In R3, prepare in turn a child aged 1, a child aged 5, a teen aged 15, a student aged 20, a couple aged 38 and 40, no assigned sleeper in an occupied home, and a single person aged 78. Use the R3 player view. Expect stages nursery, young child, teen, student, adult, guest and senior. Every "must" piece in the stage table is present, and the main bed or crib is visible in each image. Expect zero unmet mandatory pieces.
2. **Milestone 1, wide view.** Repeat check 1 with the R3 wide camera. No object may cross a wall, float more than 0.001 m above its support, cover glass with wall art or block the doorway. Render the brick window bay reference beside each room and the bench beside each wooden family, and compare edges and materials.
3. **Milestone 1, ages.** Call `programme` for ages 2, 3, 7, 8, 12, 13, 17, 18, 64 and 65 with `duty` other than `student`. Expect nursery, young child, young child, older child, older child, teen, teen, adult, adult and senior. With `duty: 'student'`, 18 and 64 give student, and 65 gives senior plus one desk. Remove an age and expect adult plus one `unknown-age` report.
4. **Milestone 1, smallest rooms.** Put a student aged 20 in R1 with a framed twin bed and a couple aged 38 and 40 in R2. Capture both named views of each room. Expect the worked layouts' envelopes to validate when supplied as candidates. In R2 the queen leaves 0.87 m and is rejected against the 0.90 m foot route, while the full bed leaves 0.98 m and passes. Walk a player and a resident from the door to each approach and back at 1 m/s, with an arrival tolerance of 0.05 m. Expect zero intersections and zero failed routes.
5. **Milestone 1, nursery limits.** In R3 supply the crib at X 0.02 to 0.77 and Z 1.20 to 2.60. The window wall is at X 3.60, so the gap is 2.83 m and it passes. Then test crib edges 1.000 m and 0.999 m from the window, and other furniture 0.300 m and 0.299 m from the crib. Expect pass, fail, pass and fail. Expect slats 0.055 m apart, a 0.12 m mattress and only a fitted sheet in the crib.
6. **Milestone 1, bunk limits.** In R3 assign siblings aged 6 and 9 and force the bunk draw to 0.349. Expect a bunk with the nine-year-old on top. Draw 0.350 gives separate beds. Ages 4 and 5 never give a bunk. Ceiling 2.350 m accepts the bunk and 2.349 m rejects it. The rail is 1.62 − 1.45 = 0.17 m above the upper mattress. Capture the accepted bunk from both R3 cameras.
7. **Milestone 1, floor mattress.** In R1 use a single unfurnished student tenant aged 20 in income band 1. Draw 0.249 gives a floor mattress and 0.250 gives a frame. Repeat 0.249 with a furnished rental, a mobility need, age 35 and a couple. `person(record)` supplies the first two, which no city record stores. Expect zero floor mattresses. In the accepted view the mattress is 0.23 m high, touches the floor and has bedding, a pillow and a lamp.
8. **Milestone 1, senior bed.** Use the age 78 room from check 1. Expect a 0.50 m mattress top, inside 0.457 to 0.584 m. The lamp switch must be no more than 0.60 m from the pillow centre in plan. A 0.90 m wide route runs from the bed to the door with no loose rug or clutter on it.
9. **Milestone 2, contrasting teens.** In R3 prepare teen A with tidiness 0, garage band as strongest hobby, poster draw 0.999, gaming draw 0.729 and setup draw 0.449. Expect one guitar and amplifier, 2 + floor(4.995) = 6 posters, one desktop computer, 5 garments on the floor and an unmade bed. Prepare teen B with tidiness 1, chess, poster draw 0, gaming draw 0.730 and the same other inputs. Expect one chess board, 2 framed posters, no gaming setup, no garments on the floor and a made bed. Capture both named views of each teen. The six posters have six different designs, visible edges and no overlap.
10. **Milestone 2, gaming cuts.** For income band 3 with gaming draw 0, test setup draws 0.449, 0.450, 0.799 and 0.800. Expect desktop, console, console and handheld. For band 1 test 0.249, 0.250, 0.599 and 0.600. Expect desktop, console, console and handheld. Each result keeps at least 0.45 m of clear desk width.
11. **Milestone 2, toys and tidiness.** In R3 prepare a child aged 5 with effective tidiness 0, 0.333, 1/3, 0.666, 2/3 and 1. Expect 8, 8, 3, 3, 0 and 0 toys on the floor, with 4, 4, 9, 9, 12 and 12 stored. Every total is 12. The clear 1.20 by 1.20 m play area, routes and door sweep contain zero toys. At tidiness 0 capture both named views and require one or two toy groups.
12. **Milestone 2, trait changes.** Base 0 with tidy and perfectionist gives 0 + 0.35 + 0.25 = 0.60. Base 1 with messy, lazy and scatterbrained gives 1 − 0.35 − 0.10 − 0.15 = 0.40. Base 0.50 with tidy gives 0.85, and with messy gives 0.15. A couple at 0.85 and 0.15 gives 0.50. The traits service is not built, so `person(record)` supplies traits here and hobbies in checks 9, 13 and 22.
13. **Milestone 2, hobbies and culture.** Request each of the 60 hobbies as strongest, then as second. Expect 60 main objects and 60 small signs, with no missing asset. Capture all 60 pairs in ten contact sheets of six. Then change only the resident's name and language. Expect zero plan changes except book spine text. With no practice expect zero practice pieces. Declare a prayer mat practice facing yaw 1.00 and expect one folded mat, one clear 0.70 by 1.10 m rectangle at yaw 1.00 and no other practice piece.
14. **Milestone 2, bedding and finish.** Force all 72 bedding combinations on a twin bed and expect 72 different palette and pattern keys. Capture them in six sheets of twelve. If `interior-finish-palettes` is built, supply one 1970s room record and expect that wall, floor and trim record to be unchanged. Until then, expect the finish that `selectShell` gives for the same request and one `finish-provider-unavailable` report.
15. **Milestone 3, reload and movement.** In R3 prepare teen A from check 9 and move the guitar to a legal place 1.00 m away through `InteriorRuntime.apply`, which must be built first. Await `changed` and the saved checkpoint, then reload the page. The fixture is gone after a reload, so repeat the common setup, call `reopen()` and await `ready`. Call `close()` at the end. Expect the same object ID and new position, all other pieces unchanged and no replacement guitar. Capture both R3 views before and after. The guitar is the only moved object.
16. **Milestone 3, failure and late work.** Hold the desk asset, request the room at test second 0 and cancel at second 1. Release the asset at second 2. Expect one `cancelled`, no `ready` and no visible piece from that request. Then fail the asset and request again. Expect one failure that names the desk family. Restore it, retry and expect one `ready`. Repeat ten successful prepare and release cycles and require zero growth in private buffers, listeners and pending jobs after `drained`.
17. **Milestone 3, same room through glass.** Put teen A in R3 at noon and then at night with its bedside lamp forced on. Put the recording eye at X 15.60, elevation 1.60 and Z 1.80, aimed at X 1.80, elevation 1.20 and Z 1.80. This has yaw 1.571 and pitch 0.029, and is 15.60 − 3.60 = 12 m from the glass. Capture full and reduced detail with `detail(mode)` and the same frozen frame. Repeat 24 and 48 m from the glass, with the same target. No colour channel of any pixel may differ by more than 1 out of 255. Save the difference image. Any retained full parts must keep the reduced room at or below 20,000 triangles.
18. **Milestone 3, player and wide continuity.** Use the noon room in check 17. Capture the player view and wide view after full detail becomes ready. Match every poster, bed, lamp and large hobby object by ID and transform against the reduced plan. Expect zero position, colour or design changes. Walk the test player from the hallway to the bed and back and expect no object to pop into view.
19. **Milestone 4, current population.** Run `Bedrooms.audit` in Node on the pinned 23 December 2026 `population.json`, sha256 starting `7fe0af0d911c`. The running game loads residents by streamed page and never holds them all. Expect 2,493 sleepers, 552 couple zones, 1,389 single zones and 1,941 total zones. Expect single zones of 0 nursery, 135 young child, 169 older child, 230 teen, 71 student, 640 adult and 144 senior. Their sum is 1,389. The gaming draw has 230 + 71 = 301 candidates and expects 219.73. Three standard deviations are 3 × √(301 × 0.73 × 0.27) = 23.1, so accept 197 to 242 before hobby additions. If the population file changed, recount it and use the new totals.
20. **Milestone 4, city coverage.** The occupancy registry and layout generator must be built first, because only two households have a linked building today. Run the furnishing audit over every assigned Waterloo and Kitchener home. Every bedroom zone must be ready to plan, or listed once with its missing home, layout, asset or clearance reason. Require zero wrong stages, duplicate berths, inferred cultural pieces or children under 6 on top bunks. Select the lowest stable building ID available for each of the eight stages. Open those rooms at their real addresses, use the entry player view and take a whole-room wide view. Use an R3 fixture, labelled as a fixture, when the city has no such stage.
21. **Milestone 4, performance.** Place two teens with full beds in R3 and call `terrace(24)`. The terrace has 24 R3 rooms with windows facing the player, in 3 floors of 8 rooms, 20 m from the player's window. First measure the entered room from its wide view. Then place the recording eye at X 3.30, elevation 1.50 and Z 1.80 with yaw −1.571 and pitch 0 to see the terrace. Use a 76 degree field. The entered room may add at most 90,000 triangles and 8 calls. The terrace may add at most 144,000 triangles and 8 calls, or 480,000 triangles if check 17 retained parts. This is above a new owner's first allowance, so first land the versioned ledger allocation with its measured combined case. Read `walk.info().calls` and triangles immediately after `walk.render()`, and subtract the same view without this item. Shared textures use at most 8 MiB. Unfreeze and record every `requestAnimationFrame` interval for 60 seconds in each view. The performance budget's `observe` only relays events, and `walk.info().ms` is a running average, so neither gives a percentile. Require a 95th percentile frame of at most 20 ms and no frame above 50 ms.
22. **Milestone 4, crowded edge case.** Use R1 with a student at tidiness 0, a desktop setup, a floor mattress and the main objects of two hobbies as candidates. Capture both R1 views. All mandatory routes remain at least 0.90 m wide. The room may defer a hobby object, clothes or posters, and `trace()` gives a reason for each. It may not defer the mattress, desk or clothes storage.

## Out of scope

- Walls, doors, windows and bedroom assignment: `interior-layout-generator` and `interior-shell-kit`. Paint, floors and renovation: `interior-finish-palettes`.
- General fit, clearances and furniture outside bedrooms: `room-furnishing-generator`.
- Expanded object families: `beds-and-bedroom-furniture`, `soft-furnishings`, `toys-and-kids-items`, `home-electronics`, `wall-decor-and-personal-items`, `hobby-and-sports-gear-home` and `books-media-and-paper`.
- Campus rooms: `residence-traditional-rooms` and `residence-suites-and-townhouses`. Care homes: `seniors-residences`. Whole student houses: `student-lodging-houses` and `student-rental-dressing`.
- The player's room: `player-home` and `home-furnishing-by-player`.
- Sleeping, sitting, opening and picking up: `lie-down-and-sleep`, `furniture-interactions`, `container-contents` and `pick-up-and-hold`.
- Daily mess, cleaning and household changes: `household-home-routines` and `home-state-follows-life`.
- Curtains, people in windows and window lights: `window-life` and `window-light-at-night`.
- Burglary and babysitting: `crime-burglary` and `job-babysitter`.
