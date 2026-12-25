# Traditional residence rooms

## Summary

Every traditional-style bedroom in the University of Waterloo residences and the four affiliated colleges exists as a real room with its own size, outline, built-in furniture, beds and window. The item supplies 18 room types and places 3,240 rooms holding 4,453 student beds across 38 building footprints. Each bed's half of the room belongs to one resident, and that resident's personality decides the posters, string lights, bedding, mini fridge and mess found there. The player sees these rooms through lit windows and open doors, walks in when allowed, and can touch, take or break what is inside. Move-in, reading week, vacated beds and theft change the rooms, and the changes survive a reload. Landmark and common-space items own the shells, corridors, washrooms and lounges.

## References

All web pages were checked on 24 December 2026 and are undated unless stated. No video was watched, so nothing is timed from footage.

- [Village 1](https://uwaterloo.ca/campus-housing/residences/v1). 1,381 residents, 26 houses, one Don per house, singles and interconnecting rooms of 3.0 × 2.9 m and doubles of 3.6 × 4.6 m. Photographs show orange-oak closets with two tall doors, a centre mirror over five black drawers, cream block walls, an oak desk, three wall shelves, a white swing-arm lamp, a black swivel chair and dark grey-green carpet. It links 360-degree tours at [75DDhbsOOmg](https://youtu.be/75DDhbsOOmg) and [IskMfn3d5r0](https://youtu.be/IskMfn3d5r0). They were not viewed.
- [Traditional-style residences](https://uwaterloo.ca/campus-housing/traditional-style). Bed split, used for coverage: V1 has 1,111 singles and 270 beds in double or interconnecting rooms, REV 960 beds, CMH 96 singles and 480 double beds, the New Residence Building 140 singles and 280 double beds, and Minota Hagey 70.
- [Ron Eydt Village](https://uwaterloo.ca/campus-housing/residences/rev). 3.6 × 4.4 m doubles, in an L of 24 per floor plan. The drawing shows two mirrored halves, desks at a full-width window, beds in the middle and wardrobes beside a centred door.
- [Claudette Millar Hall](https://uwaterloo.ca/campus-housing/traditional-style/claudette-millar-hall). 539 residents, 49 beds per floor, a desk with a built-in light, two stackable dressers under each bed and a half wall in the double. Room sizes are scaled from its drawing by the published bed length and labelled inferred.
- [New Residence Building](https://uwaterloo.ca/campus-housing/traditional-style/new-residence-building). Opens in 2027 with 510 residents, bedroom floors 3 to 12 and a two-door washroom between paired rooms. Room sizes are scaled from its drawing and labelled inferred.
- [Minota Hagey](https://uwaterloo.ca/campus-housing/residences/minota-hagey). It gives 70 single rooms of 4.6 × 2.8 m with a stepped outline and a sink vanity.
- [Conrad Grebel rooms](https://uwaterloo.ca/grebel/housing-student-life/future-students/residence-information/what-does-grebel-look/rooms). Every room is a 3.4 × 5.5 m double. The photograph named `room-2024.jpg` shows a full-width mullioned window, a heater below it, dark curtains, red-brown beds with drawers, white block walls, photo garlands and grey-brown carpet. [OUInfo](https://ouinfo.ca/universities/waterloo-conrad-grebel/) gives 142 undergraduates.
- [St. Jerome's facts and figures](https://uwaterloo.ca/st-jeromes/facts-and-figures). Finn has 38 singles of 16 × 10.5 ft. Siegfried and Ryan have singles of 13 × 10 ft and doubles of 16 × 11 ft, with a sink by the door and a total capacity of 360. Photographs show high black metal beds over dark two-drawer dressers, light plank floors and a black mini fridge.
- [Renison residence suites](https://uwaterloo.ca/renison-student-experience/residence/suites). It gives 84 traditional doubles, 8 Luxton singles, 16 Link doubles and 16 Link singles. Its drawings are not to scale, so the dimensions here are chosen.
- [United College moving in](https://uwaterloo.ca/united-college/live-at-united/undergraduate-residence/moving-and-out-residence). It gives 330 undergraduates, a 36 × 79 × 6 in bed, desk, dressers, shelves, corkboard and two mirrors, and it permits putty only on walls.
- [Campus Housing packing list](https://uwaterloo.ca/campus-housing/packing-list). A mini fridge may hold at most 5 cubic feet, which is 0.1416 m³. Posters are allowed. Candles, incense, extension cords, halogen lamps, air conditioners and cooking appliances are not. University furniture must stay in the room. String lights are neither listed nor banned, so their use here is labelled unconfirmed.
- `public/assets/campus.json`, read on 24 December 2026. Its `blocks` array gives the 38 footprints, levels and heights. `src/west-grebel-res.ts` spaces residence doors every 3.567 m, which matches a 3.4 m room and a 0.167 m wall. The facade in `src/west-united-skin.ts` repeats every 3.654 m, which suggests 3.5 m rooms.

## Player experience

The player walks past Ron Eydt Village at night and sees a wall of rooms, each different. One window has a string of warm lights and posters, the next has a made bed and one desk lamp, and a third is dark because the resident is out. Moving sideways reveals real depth, with beds and wardrobes sliding behind the window frame.

Inside, an open door shows the whole room at once. In a REV double the two halves mirror each other exactly in furniture and differ completely in belongings. One bed is made and the desk is clear. The other has clothes on the floor, mugs on the desk and six posters. The fridge by the door hums and lights up when opened.

The player's own room follows the same rules. At a drawer, closet, fridge, lamp, chair or bed, the player sees the usual prompt and left clicks or presses E. There are no new keys. Posters peel off the wall and can be carried. A resident who sees the player take one gets a perception observation. Nothing installed today turns that into a reaction, and gossip carries only the station shove story, so a later owner must supply the reaction.

A good version feels specific to its building. A bad version uses one generic dorm room with a different carpet, repeats the same poster in the same place, centres every object neatly, blocks the door with laundry, or shows a flat picture behind the glass. Mess must not look randomly sprinkled. Clothes belong beside the bed and closet, mugs on the desk, and shoes by the door.

## Behaviour and numbers

### Room frame

Each room uses its own frame in whole millimetres. The x axis runs along the corridor wall, and z runs from that wall towards the window. Rectangles below are written `x0,z0,x1,z1`. The word mirrored means that x becomes W − x, where W is the room width. The clear ceiling height is 2,400 mm in every building, chosen because the V1, REV and Minota Hagey shells have 2.55 to 2.90 m per storey and need space for the slab. Those figures are `h / levels` in `campus.json`. Corridor doors are 800 or 850 mm wide by 2,032 mm high and swing into the room. The width follows each door span below, and the height is chosen as the common 6 ft 8 in leaf.

A script tested every layout below, with fridges, on 24 December 2026. It found no overlap, nothing outside a room and nothing inside the door swing. A 300 mm radius body starting inside the door could get within 120 mm of every piece. The interconnecting pair was tested as two single rooms, without its connecting door. This was geometry and not a test in the game.

### Room types

| Type | Size (mm) | Floor area | Beds | Dimensions |
| --- | --- | --- | --- | --- |
| v1-single | 3,000 × 2,900 | 8.70 m² | 1 | published |
| v1-interconnecting | two of 3,000 × 2,900 | 17.40 m² | 2 | published |
| v1-double | main 3,600 × 4,600 plus passage and closet room | 20.86 m² | 2 | main published, rest inferred |
| rev-double | 3,600 × 4,400 | 15.84 m² | 2 | published |
| cmh-single | 2,740 × 3,000 | 8.22 m² | 1 | inferred |
| cmh-double | 5,070 × 4,520 with an alcove | 19.59 m² | 2 | inferred |
| mh-single | 2,800 × 4,600 stepped | 11.53 m² | 1 | published |
| nrb-single | 3,300 × 6,200 less the washroom | 16.33 m² | 1 | inferred |
| nrb-double | 4,600 × 4,900 less the washroom | 17.70 m² | 2 | inferred |
| grebel-double | 3,400 × 5,500 | 18.70 m² | 2 | published |
| sju-single | 3,048 × 3,962 | 12.08 m² | 1 | published |
| sju-double | 3,353 × 4,877 | 16.35 m² | 2 | published |
| finn-single | 3,200 × 4,877 | 15.41 m² | 1 | published |
| renison-double | 3,600 × 4,900 | 17.64 m² | 2 | chosen |
| renison-single | 2,700 × 4,900 | 13.23 m² | 1 | chosen |
| link-double | 4,000 × 5,200 less the washroom | 17.81 m² | 2 | chosen |
| link-single | same shell as link-double | 17.81 m² | 1 | chosen |
| united-double | 3,500 × 4,600 | 16.10 m² | 2 | width from facade, depth chosen |

A nineteenth programme entry, united-single, uses the united-double shell with one furniture set. It is a variant and not a separate type. The chosen Renison and United sizes sit between the published REV and Grebel doubles.

### Furniture positions

The bed is 960 × 2,050 mm everywhere, taken from beds-and-bedroom-furniture.

- **v1-single.** Bed 0,0,2050,960 along the corridor wall. Desk 0,1250,600,2450. The closet recess is 0,2900,2200,3500, outside the room rectangle. The window spans x 2250 to 2950 on the wall at z 2900. The door spans x 2150 to 2950. The fridge is at 2500,2400,3000,2900.
- **v1-interconnecting.** Two v1-single rooms mirrored about a shared wall. A connecting door spans z 1400 to 2250 on that wall, which keeps it clear of the corridor door swing ending at z 800 and the fridge starting at z 2400. The drawing does not dimension this door, so its place is chosen. The front room, marked "f" on its plate, has the corridor door. The back room, marked "b", has none and is reached only through the front room.
- **v1-double.** The main room is 0,2100,3600,6700. The entry passage is 1750,0,2600,2100. The closet room is 0,0,1600,1500, reached through an opening in its side wall at z 400 to 1200. Beds are at 0,4650,960,6700 and 2640,2250,3600,4300. Desks are at 2200,6100,3400,6700 and 250,2100,1450,2700. Dressers are at 0,0,700,480 and 850,0,1550,480. The door spans x 1775 to 2575. The fridge is at 0,500,500,1000.
- **rev-double.** Wardrobe 0,150,600,1200. Bed 0,1250,960,3300. Desk 0,3350,600,4350. All three are mirrored for the second resident. The door spans x 1400 to 2250. The aisle between the beds is 3,600 − 2 × 960 = 1,680 mm. The fridge is at 600,0,1100,500.
- **cmh-single.** Wardrobe 0,20,650,920. Bed 0,950,960,3000. Nightstand 1000,2520,1450,2970. Desk 2140,1850,2740,2850. The door spans x 950 to 1800. The fridge is at 1450,2500,1950,3000.
- **cmh-double.** The half wall occupies x 1740 to 2120 from z 2410 to the window wall. The left alcove ends at z 3070. Desk A 0,0,600,1000, bed A 0,1020,960,3070 and nightstand A 1250,2600,1700,3050. Bed B 2120,2470,3080,4520, desk B 4470,3450,5070,4450 and nightstand B 4620,2900,5070,3350. Wardrobes 4420,300,5070,1300 and 4420,1350,5070,2350. The door spans x 2350 to 3200. The fridge is at 3970,4010,4470,4510.
- **mh-single.** The outline joins 0,540,1180,4000 and 1180,0,2800,4600. Bed 1840,2550,2800,4600. Desk 0,2800,600,4000. Shelf 0,1450,350,2700. Vanity 1700,0,2800,550. Dresser 1190,0,1670,500. Closet 2200,900,2800,1800, a chosen position because the drawing does not label it. The door spans x 200 to 1050 at z 540. The fridge is at 1180,4100,1680,4600.
- **nrb-double.** The washroom notch is 2740,0,4600,2600. Beds 0,2850,960,4900 and 3640,2850,4600,4900. Desks 1100,4300,2100,4900 and 2200,4300,3200,4900. Wardrobes 0,150,600,1300 and 0,1350,600,2500. The door spans x 1700 to 2550. The washroom door spans z 650 to 1500 on x 2740. The fridge is at 600,0,1100,500.
- **nrb-single.** The washroom notch is 1850,0,3300,2850. Bed 2340,2900,3300,4950. Desk 0,4700,600,5900. Wardrobe 0,3000,650,4200. The door spans x 300 to 1150. The washroom door is centred on z 1425 on x 1850 and is 850 mm wide. The fridge is at 0,4200,500,4700.
- **grebel-double.** Wardrobe 0,100,600,1000. Bed 0,1700,960,3750. Desk 0,4200,600,5400. All are mirrored. The door spans x 1275 to 2125. The fridge is at 0,1000,500,1500.
- **sju-single.** Wardrobe 0,100,600,1300. Bed 0,1900,960,3950. Sink 2248,0,3048,900. Dresser 2548,1750,3048,2550. Desk 2448,2600,3048,3800. The door spans x 1000 to 1850. The fridge is at 0,1300,500,1800.
- **sju-double.** Wardrobe 0,100,600,1400. Beds 0,2800,960,4850 and 2393,2800,3353,4850. Desks 0,1500,600,2700 and 2753,1500,3353,2700. Sink 2553,0,3353,900. The door spans x 1250 to 2100. The fridge is at 2850,900,3350,1400. The residents share the wardrobe.
- **finn-single.** A partition fills z 1600 to 1700 except for an opening at x 960 to 2200. Hanging rail 0,200,600,1400. Dresser 2700,200,3200,1000. Bed 0,1750,960,3800. Fridge 0,4300,500,4800. Desk 2600,3400,3200,4600. Lounge chair 2300,1750,3100,2550. Side table 2700,2700,3150,3150. The door spans x 1150 to 2000.
- **renison-double and renison-single.** Closet 0,50,600,950. Dresser 0,1000,500,1750. Bed 0,1800,960,3850. Desk 0,3900,600,4850. The double mirrors all four. The door spans x 1375 to 2225. The fridge is at 600,0,1100,500.
- **link-double and link-single.** The washroom notch is 2700,0,4000,2300. Closet 0,100,600,1300. Desk A 0,1350,600,2350. Dresser A 0,2400,500,3050. Bed A 0,3100,960,5150. Sink 2100,150,2700,1350. The double adds bed B 3040,3100,4000,5150, desk B 3000,2350,4000,2950 and dresser B 1650,4700,2400,5180. The door spans x 1000 to 1850. The fridge is at 2400,4700,2900,5200 in the double and 2200,1350,2700,1850 in the single.
- **united-double and united-single.** Wardrobe 0,100,600,1100. Bed 0,1150,960,3200. Desk 0,3250,600,4450. The double mirrors all three. The door spans x 1325 to 2175. The fridge is at 600,0,1100,500.

### Windows

A landmark's `supply` call gives the real window. Until it does, use one window centred on the wall opposite the corridor door, with its sill at 820 mm and its head at 2,250 mm. The sill follows the 0.822 m value already in `src/west-united-skin.ts`, and the head is chosen to leave 150 mm below the ceiling. United itself uses that file's 2,394 mm head. Widths are 3,200 mm in four panes for REV, 3,000 mm for Grebel with four mullioned panes, 700 mm for V1 singles at the span given above, 1,000 mm for St. Jerome's and Finn, and 1,600 mm for every other type. In cmh-double each half has its own 1,200 mm window. The REV, Grebel and St. Jerome's widths are scaled by eye from pictures, and the others are chosen. Side windows appear only when the shell has them. Furniture higher than 820 mm never stands in front of a window.

### Fixed furniture sizes

All desks have their top at 750 mm, chosen as the usual office height. Wall shelves in V1 are three boards of 900 × 250 × 20 mm at 1,250, 1,550 and 1,850 mm above the floor, scaled by eye from the photograph and labelled inferred. Wardrobes and closets are 2,000 mm high. Dressers are 750 mm high, except the under-bed dressers in CMH and St. Jerome's, which are 600 mm high. Vanities and sinks have their rim at 850 mm. These are chosen as ordinary furniture heights.

At St. Jerome's and CMH the bed support is raised to 900 mm, chosen so a 600 mm dresser fits beneath with 300 mm of space. Every other bed uses the 460 mm support in the beds spec. That spec defines one residence bed, in light wood, and its `provideDefaults` sets bedding states, not frames. This item therefore builds the raised frame, in black metal and pale laminate, and the red-brown Grebel drawer frame, in its own folder. The beds owner still supplies mattress and bedding. If a frame fails to load, use the standard bed, leave out the dressers beneath it and list the substitute in the audit.

Each student has one desk, one chair, one lamp, one waste basket of 300 mm diameter and one bookshelf or shelf set. V1, REV and Minota Hagey chairs are black swivel chairs. St. Jerome's chairs have mesh backs. The rest use a four-leg wood chair, which is chosen. Drawers extend 350 mm in 0.45 s and hinged closet doors open 95 degrees in 0.60 s. Both timings are chosen, and the furniture interaction owner may replace them.

### Mini fridge

There are two models. The short model is 445 mm wide, 470 mm deep and 500 mm high. The tall model is 480 mm wide, 500 mm deep and 830 mm high, with a rated capacity of 4.4 cubic feet, or 0.1246 m³. Both fit the 500 × 500 mm place and stay under the 0.1416 m³ limit. The short model's whole outside volume is only 0.1046 m³. The sizes are chosen as common retail classes, and the masses are chosen as 17 and 26 kg. Inventory refuses more than 20 kg carried, so the short model needs both hands and the tall one can only be pushed or moved by an event. Choose tall when the draw is below 60, and short otherwise.

The door opens 100 degrees in 0.50 s, and an inside light of 40 lumens at 4,000 K comes on when it passes 5 degrees. The compressor runs for 10 minutes and rests for 20 minutes, with its phase set by the unit seed. All of these are chosen. The hum is sent as the event `running`. No sound owner listens yet, so it is silent until one does. Its target is 38 dBA at 1 m, chosen to be lost under conversation.

### Who decides the decoration

The room is divided into halves by bed. A half contains the bed, its desk, its storage and the nearest 1,950 mm of wall. Its resident decides everything in it. Shared floor, the fridge and the door area belong to the room.

Read trait IDs with `traits(personId)` from personality-traits. That item is only a spec today, so until its owner connects, use an empty trait list and the base values below. Never guess traits from a name, programme or appearance.

Random choices use the seed rule in enterable-interior-runtime, with the `contents` channel extended by the compact JSON array of the bed path, the resident ID and the decision name. Draws below are written as a whole number from 0 to 99, equal to floor(value × 100 / 4,294,967,296). Because the resident ID is in the path, a new resident gets a new half and the roommate's half does not change. The decision names are `lights`, `posters`, `size-0`, `size-1` and so on for each poster size, and `fridge` and `fridge-model` under the path `room`.

**Mess score.** Start at 2. Add 2 for `messy`, 1 for `lazy` and 1 for `scatterbrained`. Subtract 1 for `tidy` and 2 for `perfectionist`. Clamp the result to 0 to 4, since raw values run from −1 to 6.

| Mess score | Bed | Items on the floor | Items on desk and shelves | Drawers left open |
| --- | --- | --- | --- | --- |
| 0 | made, pillow square | 0 | 2 | 0 |
| 1 | made | 1 | 4 | 0 |
| 2 | rumpled | 3 | 6 | 0 |
| 3 | unmade | 6 | 9 | 1 |
| 4 | unmade, blanket hanging | 10 | 12 | 2 |

The counts are chosen so that each step is visible from the door. Of the floor items, 60% are clothes, 20% are shoes and 20% are bags, books or packaging, rounded down in that order with the remainder added to clothes. At score 4 this gives 6, 2 and 2. At score 1 it gives 1, 0 and 0. Clothes lie within 700 mm of the bed or closet, shoes within 600 mm of the door or bed end, and the rest within 500 mm of the desk.

A floor item up to 40 mm high does not block walking. A higher item is accepted only if the 300 mm body can still reach the door, bed, desk, closet and fridge. Try 24 positions in seed order, a chosen limit, and drop the item if none works.

**Posters.** Draw a base count using the weights 15, 20, 25, 20, 12, 5 and 3 for zero to six posters. The weights total 100 and average 2.21 posters. Add 1 if the resident has any of `party-animal`, `artistic`, `musical` or `nerdy`. Subtract 1 if the resident has either `frugal` or `private`. Clamp to 0 to 6. Choose each size with weights of 50 for 279 × 432 mm, 35 for 457 × 610 mm and 15 for 610 × 914 mm. Stop before the first poster that would take the half above 1.20 m², chosen to leave most of the block wall visible. Two of the largest use 2 × 0.5575 = 1.1151 m², and a third is refused.

Hang posters on the wall beside the bed, between 750 and 2,100 mm above the floor. The field is 1,950 × 1,350 mm. Pack them in columns with 40 mm gaps, then rotate each by up to 2 degrees and shift it by up to 15 mm. The tallest column is two medium posters at 610 + 40 + 610 = 1,260 mm, so it fits. Remove any part of the field covered by a window, shelf or detector clearance of 460 mm, and skip a poster that no longer fits. Use putty and never pins. The subject comes from wall-decor-and-personal-items using the resident's hobbies and traits. Two posters in one room never share a design. A room can hold 12 posters, so this item ships 16 plain original designs in its small-items texture for use until that owner is installed.

**String lights.** The base chance is 45%. Add 20 points for any of `party-animal`, `cheerful`, `artistic` or `dramatic`. Subtract 25 points for any of `gloomy`, `frugal` or `perfectionist`. The possible chances are 20, 40, 45 and 65%. A string is 5.0 m long with 50 warm lamps at 2,700 K and gives 50 lumens in total. It follows the shelf edge or the top of the poster field at 2,150 mm. Its 2.0 m lead must reach an outlet without crossing the floor or using an extension cord. If it cannot, leave the string out. The numbers are chosen, and the university's permission is unconfirmed.

**Mini fridge.** The base chance is 55% per room. Add 15 points if any resident is a `foodie` or `party-animal`. Subtract 15 points if every resident is `frugal`. The possible chances are 40, 55 and 70%. St. Jerome's rooms always have one, because the college photographs show it as part of the room. A room never has two.

**Bedding.** Each resident draws one of eight plain colour sets, numbered 0 to 7 and listed in this item's recipe, because the beds spec supplies states and no list of patterns. The colours go to the beds owner through `provideBedding`, until soft-furnishings takes that hook. Roommates never have the same set. When they draw the same one, the resident with the higher bed key takes the next set in ID order, wrapping at the end.

**Garlands and plants.** A resident with `artistic` or `cheerful` gets one photo garland of 1.8 m with 12 prints. A resident with `outdoorsy` gets one plant on the window ledge. These follow the Grebel and Renison photographs, and the trait links are chosen.

### Worked example

Use seed 12345, recipe 1, footprint 145078448 and test unit `A-01`. Resident `qa-1` in bed A is `tidy` and `musical`. Resident `qa-2` in bed B is `messy` and `party-animal`. These values were calculated with a script for this spec.

| Decision | Hash | Draw | Result |
| --- | --- | --- | --- |
| room, fridge | 1782761027 | 41 | below 70, so a fridge |
| room, fridge-model | 1604844851 | 37 | below 60, so tall |
| bed-a, qa-1, lights | 1079286351 | 25 | below 45, so lights |
| bed-a, qa-1, posters | 2508392942 | 58 | base 2, plus 1 is 3 |
| bed-b, qa-2, lights | 2108693985 | 49 | below 65, so lights |
| bed-b, qa-2, posters | 671040076 | 15 | base 1, plus 1 is 2 |

The full string for the first row is `[1,12345,"145078448","A-01","contents[\"room\",\"fridge\"]"]`. Bed A's size draws, `size-0` to `size-2`, are 87, 63 and 83, giving one large and two medium posters. Their area is 0.5575 + 2 × 0.2788 = 1.1151 m². Bed B's size draws are 98 and 47, giving one large and one small poster. Their area is 0.5575 + 0.1205 = 0.6781 m². Bed A has mess score 2 − 1 = 1 and bed B has 2 + 2 = 4. With no traits, bed B would have no lights and one poster.

### Taking and opening things

Left click or E starts the action. Register one provider with `interaction-arbitration`. Each offer states its own reach, because the system has no shared one: 1.40 m for posters and 1.20 m for furniture, both chosen. Do not offer a target behind a wall, closed door or glass. A poster peels for 0.60 s, chosen as a careful pull. Releasing the button does not cancel it, but moving more than 0.5 m away does. At 0.60 s the item commits one inventory change. If inventory accepts, the poster is in the hand, the putty dots appear and `redecorated` is sent, in that order. If it refuses, for example because the hands are full, the poster settles back and nothing is sent. A second press during the pull is ignored. Inventory needs both hands for anything longer than 600 mm, so the small poster takes one hand and the medium and large ones take two. A resident's poster is a `take` change with place and location. The player's own is a `hold`.

Drawers, closets and the fridge change state at the press and can be reversed at any point from their current position. If a body is in the way they stop at contact and wait there, and the body is not pushed.

Inventory tells perception nothing. Just before the commit, call `perception.prepare` with action `transfer`, a `hand` point and an `object` point of detail `action`, 30 mm in front of the wall. Call the returned `commit()` only after inventory accepts. A witness must be within range and view angle with a clear line, and in a dark room nobody recognizes the action.

### Light and life

A room's lamp is on when a resident is awake inside it and the game's `twilight` value is above 0.5. That threshold is chosen, because night-light-rendering has none. Register these lamps with gate `owner`. String lights follow the same rule, and stay on for one resident while the other sleeps. Everything except the fridge is off when nobody is home. The desk lamp gives 450 lumens at 3,000 K and the ceiling light 1,600 lumens at 3,500 K, both chosen. The light registry takes candela, so divide lumens by 4π: 35.8 for the desk lamp, 127.3 for the ceiling light, 3.98 for a string and 3.18 for the fridge. Its shortest range is 1 m. Each window keeps its curtain state in the seed: 50% open, 30% half open and 20% closed when residents are awake, and closed when all residents sleep. These shares are chosen so most lit rooms can be seen into.

## States and edge cases

**Bed states.** Each bed is `bare`, `boxes` or `settled`. A bare bed shows only the mattress, empty furniture and an empty wall. A bed with no assigned resident is always bare. In `boxes`, the half also has six cartons of 450 × 350 × 350 mm in two stacks of three, on the bed and desk. Six is chosen. In `settled`, the full decoration rules apply. The housing assignment decides bare or settled. Only the move-in event may select `boxes`.

**Changing residents.** When a resident leaves, remove that person's belongings when no camera can see the room, or when the moving event carries them out. Residence furniture stays. The other half does not change. If a resident's traits change, the poster and light choices already made stay, and only the mess score follows the new traits on the next unseen refresh.

**Mess over time.** Mess returns to its score at 04:00 game time when the room is unseen. An item the player moved, took or broke is not restored by this. A resident who cleans, through household-chore-actions, lowers the shown mess by 1 until the next 04:00.

**Away.** During an absence, the resident's lamps and string lights are off and the bed is shown at its normal mess score. The fridge keeps running. Reading week and holidays use the assignment and schedule supplied by the housing registry or the event. Never empty a building because of the month alone.

**New Residence Building.** Footprint 1581001101 is under construction in 2026. Its rooms have no occupants, preparation or way in until a provider reports the building open in 2027. Tests may force the date.

**Locked and private.** Door locks and permission belong to the door and housing owners. The back room of an interconnecting pair needs permission from its own resident, and it is reached through the front room. If the front resident refuses passage, the back resident still has a right of way. The shared washroom in the New Residence Building opens from both rooms. When either side is occupied and locked, both doors are locked. Leaving unlocks both.

**Theft.** A taken poster leaves four 10 mm dots of putty and no wall mark. A taken fridge leaves its place empty. Residence furniture belongs to the residence, and personal items belong to the resident. A stolen item is not replaced by the seed. A resident may replace it through their own life and economy systems.

**Damage.** Each piece of furniture, each fridge, each lamp and each string is one damageable part. A broken string goes dark as a whole. A fridge knocked over stops running, and spills its contents once container-contents exists. `damage-model` saves only changed parts, so registering a loaded room's parts costs no save. Always register a part with the same terms, because it throws on different ones. Fixed furniture stops the player and stays still. Chairs, baskets, cartons and fridges move according to the physics owner. An item up to 40 mm high neither stops the player nor moves.

**Weather and season.** Closed windows stop rain and wind. Curtains sway only when the window is open. The only wetness is a resident's shoes near the door for 30 minutes, a chosen time, after rain or snow.

**Loading.** Preparation begins at 74 m and must be ready by 60 m, as set by the interior runtime. A cancelled preparation releases every handle and publishes nothing. A late result from an older request is discarded by its generation number. If one model fails to load, show the simpler level of the same piece, report the asset key and retry once at the next preparation. `loadLevel` does not do this, so this item must. If the room plan is invalid, refuse the unit with a reason and keep its door locked. Never show an empty box. An error thrown in setup stops every feature and the map, so setup loads no models and catches a bad recipe or save by refusing the affected units.

**Saving.** Save only bed phases set by an event and choices fixed for a current resident, with `ctx.checkpoint`. Changed objects are saved by inventory and damage. An untouched room saves nothing. Inventory journals every `register` call permanently, so register an object only when it is first taken or moved, never when a room loads. On reload, a room with the same residents looks identical.

## Interfaces

Put the code in `src/things/residence-traditional-rooms/`, the recipes and Blender scripts in `tools/things/residence-traditional-rooms/` and the exports in `public/assets/things/residence-traditional-rooms/`. The default descriptor uses world scope and version 1. An unknown ID in `requires` stops the feature host, so list only installed items: `asset-pipeline`, `material-library`, `inventory-and-ownership`, `damage-model`, `level-of-detail`, `night-light-rendering`, `save-state`, `world-streaming`, `game-clock`, `interior-shell-kit`, `interaction-arbitration` and `perception`. `ctx.get` throws for any ID outside `requires`, so there is no way to look for an optional item. Add `enterable-interior-runtime`, `housing-registry` and the other specs named below to `requires` in the change that connects them.

Today no code exists for enterable-interior-runtime, housing-registry, beds-and-bedroom-furniture, wall-decor-and-personal-items, home-electronics, container-contents, personality-traits, furniture-asset-contract, furniture-interactions, room-furnishing-generator or any residence landmark. Their calls below come from specs.

### What this item provides

The service is `TraditionalRooms`.

- `types()` returns the room types with outline, door and window spans, furniture places, sockets and source label.
- `programme(footprint)` returns the ordered list of units per level, with type, bed keys and whether each split is published, inferred or chosen.
- `supply(footprint, revision, runs)` lets a landmark give the real door and window positions, level and orientation for each unit. A landmark's runs replace this item's fallback for the whole footprint at once.
- `plan(unit, revision)` returns the complete room, and `half(bed)` returns one resident's places, mess score and belongings by object key.
- `setPhase(bed, phase, receipt)` accepts `bare`, `boxes` or `settled`. A repeated receipt changes nothing. An unknown bed or phase returns `refused` with a reason.
- `subscribe(listener)` sends `ready`, `phase`, `redecorated`, `running` and `released`, each with unit, bed, revision and reason. Events are queued and sent after the change can be read. An error in one listener is reported and does not stop the others.
- `audit()` returns rooms, beds, substitutes, refused units, unplaced units and window or door mismatches per footprint.

### What it gives its dependents

- **village-1, ron-eydt-village, claudette-millar-hall, new-residence-building, minota-hagey and st-jeromes-residences** call `programme` and then `supply`. They own shells, corridors, windows and doors, and their positions override this item's fallback. This item always decides the inside of the room.
- **event-move-in** uses `setPhase` and the `phase` event, and reads carton positions from `half`. Carts and traffic are its own.
- **event-orientation-week** reads `half` for room visits and posters. It owns banners and crowds.
- **event-reading-week** marks residents away through housing-registry. It gets dark rooms, reachable belongings and object keys for burglaries.
- **job-residence-don** reads units, beds, occupants, lights and the `ready` event for rounds. Noise and rule breaking are its own. This item never places banned appliances or candles, so an incident must.
- **conrad-grebel, renison and united-college** also use `supply`, although their wishlist entries do not list this item.

### What it uses

- **enterable-interior-runtime.** Call `register` with the plans, `prepare` for a lease, `apply` for changes and `openings` for windows. Until it is installed, a local adapter prepares one isolated unit at a time with the same seed and the same lease rules, on a stage reached only through `?qa`. Milestones 1 to 6 need nothing more. Milestone 7 cannot start until the runtime is installed.
- **interior-shell-kit.** `openShell` builds the staged room's plain walls, floor, ceiling and door openings. Painted block faces stay with this item.
- **interaction-arbitration and perception.** Register one provider and report poster takes, as described above.
- **housing-registry.** Read `building`, `unit`, `occupants` and `subscribe`. Room keys sit under the unit key and bed keys under the room key. Until it is installed, the `residents` control supplies test people under `?qa`, and in ordinary play every bed is bare.
- **asset-pipeline.** Build every model through `asset.mjs` with `recipe.json` and `build.py`, and read it with `partsFor`, `shapesFor`, `socketsFor` and `loadLevel`.
- **material-library.** Open it, wait for `ready` and bind wood, plastics, metals, fabric and glass in clean, used and worn states. Painted block and plaster stay with this item, because the library leaves paint to the owner.
- **inventory-and-ownership.** Call `register` once per object, at its first interaction, with its own source name and revision 1. Repeating it with identical terms does nothing, and different terms throw. Residence furniture is `fixed` and owned by the residence, and personal items by the resident. If registration throws, cancel that interaction only. Read each current revision just before a `commit`. The item's listener queues its work, because inventory listeners run inside the commit.
- **beds-and-bedroom-furniture.** It owns beds, mattresses and bedding, called through `place` and `setBedding`. This item owns residence desks, closets and wardrobes, because that spec excludes them. Until it is installed, use a plain residence bed built in this item's folder to its published dimensions, then delete that model when the owner arrives.
- **wall-decor-and-personal-items.** Call `poster`, `hang`, `take` and `provide`. This item chooses the count and size, and that item chooses the picture. Until it is installed, use this item's 16 designs. The atlas from `tools/posters.mjs` holds shop menus and notices, so do not use it.
- **home-electronics.** Computers and televisions come from `definitions`. The mini fridge is not in that spec, and its `extend` accepts only support services, so this item owns the fridge and exposes it through `plan`.
- **container-contents** decides what is in drawers and fridges. Until it is installed, they open empty.
- **personality-traits, furniture-asset-contract, furniture-interactions and room-furnishing-generator** are used when installed. Register these rooms as authored programmes, so the furnishing generator never adds to them.
- **night-light-rendering.** Use one owner handle per prepared room, with no slash in its name, and `patch` with a rising revision. The service can be undefined when there is no renderer.

### Existing code

Keep `src/student-rooms.ts`, which is the Student Life Centre and not a dorm. Keep `src/west-grebel-res.ts`, `src/west-united-skin.ts`, `src/west-jerome-residence.ts`, `src/home-life.ts`, `src/city-rev-plan.ts` and `src/city-rev-room.ts`. No bedroom exists in any of them, so nothing is replaced or deleted. The St. Jerome's sleeping floors are only locked stair doors today, and stay so until its landmark calls `supply`.

Two existing things affect these rooms. First, `residenceDoors` in `src/west-college.ts` already draws rows of closed bedroom doors in Grebel, Finn, Renison and United. They are decoration. The landmark's `supply` must use those positions or replace the rows, so that no room sits behind the wrong door. Second, only blocks with `visit` in `campus.json` can be entered: CMH, Grebel, Finn, Ryan and Siegfried, Renison and United. Village 1, REV, Minota Hagey and the New Residence Building cannot be entered until the runtime and their landmarks open them.

The tests `west-jerome`, `west-grebel`, `west-renison`, `west-united`, `west-village`, `west-houses`, `home-life`, `city-rev`, `city-mkv` and `resident-model` in `tests/` must still pass.

## Coverage

The item covers these 38 footprints from `public/assets/campus.json`.

| Residence | Footprints | Rooms | Student beds | Room mix |
| --- | --- | --- | --- | --- |
| Village 1 | 26 | 1,329 | 1,381 | 1,111 singles, 52 doubles, 83 interconnecting pairs |
| Ron Eydt Village | 4 | 480 | 960 | 480 doubles |
| Claudette Millar Hall | 1 | 308 | 528 | 88 singles, 220 doubles |
| New Residence Building | 1 | 280 | 420 | 140 singles, 140 doubles |
| Minota Hagey | 1 | 70 | 70 | 70 singles |
| Conrad Grebel | 1 | 71 | 142 | 71 doubles |
| St. Jerome's Finn | 1 | 38 | 38 | 38 singles |
| St. Jerome's Ryan and Siegfried | 1 | 300 | 360 | 240 singles, 60 doubles |
| Renison | 1 | 124 | 224 | 84 doubles, 8 singles, 16 Link doubles, 16 Link singles |
| United College | 1 | 240 | 330 | 150 singles, 90 doubles |
| Total | 38 | 3,240 | 4,453 | |

An interconnecting pair counts as two rooms and two beds. V1 beds are 1,111 + 52 × 2 + 83 × 2 = 1,381. Don rooms belong to residence-common-spaces and are not counted.

The Village 1 footprint IDs are North 182922421, 182922418, 182922417, 182922411, 141712440 and 182922401. South is 141712447, 293225024, 293225025, 293225026, 141712436, 293225028, 350394202 and 141711588. East is 182922415, 141718251, 182922400, 182922407, 141718267 and 182922404. West is 293219222, 141712434, 141712451, 293219226, 293219227 and 293219228. REV is 145078340, 145078401, 145078448 and 145078454. The others are CMH 382872689, New Residence Building 1581001101, Minota Hagey 43250609, Grebel 43250610, Finn 2146362001, Ryan and Siegfried 440380006, Renison 1246717243 and United 43250608.

Some splits are not published, and the programme labels them.

- V1 has 270 beds in doubles and interconnecting rooms. The split is chosen as two doubles and three or four pairs per house. The published 14 to 16 students per floor on three mapped levels gives at most 48 per house, while 1,381 / 26 is 53.1. The fallback therefore allows up to 18 beds per floor, and the landmark must resolve the difference.
- CMH publishes 12 floors, 49 beds per floor and 539 residents. Twelve floors would give 588, and eleven give 11 × 49 = 539. Use bedroom floors 2 to 12, labelled inferred. Each has 8 singles, 20 doubles and 1 Don. The general page's 576 beds are not used.
- REV has five named floors of 48 beds in each quad, but the shells have three levels. A quad needs about 5 × 890 = 4,450 m², and the smallest shell offers 3 × 2,748 = 8,244 m², so the rooms fit. The assignment of floors to levels is inferred.
- Ryan and Siegfried publish a capacity of 360, and United publishes 330 students. Their single and double splits are chosen.
- Some modelled facades disagree with the room widths. Ryan and Siegfried windows repeat about every 2.74 m, but the rooms are 3.048 and 3.353 m wide. Renison windows repeat every 3.072 m and end at 2,447 mm, above the 2,400 mm ceiling. Its Link doors repeat every 3.02 to 3.10 m, and United's doors every 3.18 to 3.52 m. Keep the room size, list each mismatch in `audit()` and let the landmark's `supply` settle it.

Before a landmark calls `supply`, pass the programme for each level to the layout service through enterable-interior-runtime. It must place every room against an outside wall and a corridor. A room that cannot be placed is refused and listed as unplaced, never squeezed. Exclude Wilfrid Laurier residences and Mackenzie King Village 148285604.

## Art direction

**Silhouette.** Each building must be recognizable from its furniture alone: V1 by its built-in closet wall and centre mirror, REV by strict symmetry, CMH by the short dividing wall and pale furniture, Minota Hagey by its stepped wall and vanity, Grebel by the wide window and drawer beds, and St. Jerome's by high black beds.

**Colours and materials.** Chosen values are matched by eye to the photographs and written in sRGB. V1 oak is #B9783F, its walls are #E9E1CC and its carpet is #474C45. Grebel's beds are #6B3427, its walls are #EFEDE6 and its carpet is #6A6259. St. Jerome's floor is #B99A74, its dressers are #3A2A22 and its bed frames are #1C1C1E. Renison Link has #4B372B planks and #B98A55 oak. REV uses V1 oak with #E6E2D6 walls. CMH and the New Residence Building use #CDB38E laminate with #F0F0EC walls. United and Minota Hagey use #A9764A wood with #EAE4D6 walls. The last three groups have weaker photographic evidence and are labelled chosen. Ordinary Renison rooms use the Link colours, Finn uses the St. Jerome's colours, and any wall or floor not listed uses the V1 value, all chosen.

**Wear.** Desk fronts and drawer pulls are used, chair seats and door edges are worn, and wardrobes are clean or used. Vary wear by unit so that neighbouring rooms differ. Block walls have real joints of 10 mm around faces of 390 × 190 mm. Carpet and wood vary by world position, so no pattern repeats.

**Text.** Room numbers belong to room-plates and stay small. Fridge badges and book spines use invented names. No real brand, band, film or team appears on a poster.

**Detail by distance.** L0 is used in the occupied room and any room seen through an open door. L1 is used behind windows up to 25 m, and L2 beyond that. The 25 m figure is a chosen start. `level-of-detail` allows a level only when it is marked qualified and its size on screen is within that level's limit, so the builder must measure those limits first. Posters, string lights and mess remain in every level.

**Budgets.** One double room at L0 has at most 64,000 triangles and 28 draw calls. The parts are two beds at 8,000, two desks at 4,000, two wardrobes at 3,000, two chairs at 4,000, two shelf sets at 1,500, two dressers at 2,500, one fridge at 3,000, posters and lights at 3,000, and 44 small items at 250, which total 63,000. L1 has at most 14,000 triangles per room and L2 has 2,400. At L2 the two beds use 1,000, the desks 500, the chairs 400, the wardrobes 120 and everything else 380.

The densest open place found is (466, −30). Four footprints lie within 74 m: Claudette Millar Hall, the New Residence Building and two REV quads. They hold 308 + 280 + 240 = 828 rooms. A camera sees at most half of the room faces, so plan for 414 rooms. Allow 2 rooms at L0 and 16 at L1, a chosen limit for windows within 25 m, which leaves 396 at L2. The total is 2 × 64,000 + 16 × 14,000 + 396 × 2,400 = 1,302,400 triangles. That is 26% of the laptop limit of 5,000,000 and 33% of the phone limit of 4,000,000. These counts are chosen, not measured. The builder must first measure the scene there without this item.

Draw calls are 2 × 28 = 56 for L0, plus at most 60 instanced calls for L1 and 40 for L2. The total of 156 is 10.4% of 1,500 and 13% of 1,200.

This item's own textures are two sets of three 1,024-pixel maps at 4.194384 MB each and two sets of three 512-pixel maps at 1.048656 MB each. The total is 8.388768 + 2.097312 = 10.486080 MB in KTX2, transcoded to BC7 or ASTC 4×4 with mipmaps. One 1,024 set holds the furniture details and the other holds the small items. The fridge and lamps use one 512 set, and the cartons and block walls use the other. Library materials, posters and bedding are charged to their owners.

**Reference asset.** Render the V1 desk and the fridge beside the existing `public/assets/campus-bench.glb` under the same light. Their edge softness, material contrast and texture density must look like the same game.

## Milestones

```json
[
  {"title":"One Village 1 single room, complete and enterable","goal":"Build the oak closet, desk, shelves, lamp, chair and dresser models, the room frame and plan reader, the inspection stage and its controls, and show a furnished v1-single at full detail with working drawers and doors."},
  {"title":"Village 1 doubles and interconnecting rooms","goal":"Add v1-double with its passage and closet room, and the interconnecting pair with its connecting door and front and back access rules."},
  {"title":"Ron Eydt, Claudette Millar and Minota Hagey rooms","goal":"Add rev-double, cmh-single, cmh-double and mh-single with their own furniture finishes, half wall, stepped wall and vanity."},
  {"title":"New Residence Building and college rooms","goal":"Add both New Residence Building types with the two-door washroom link, and the Grebel, St. Jerome's, Finn, Renison, Link and United types."},
  {"title":"Rooms decorated by their residents","goal":"Add mess, posters, string lights, bedding, garlands, plants and mini fridges chosen per resident from traits and fixed seeds, with walkable floors."},
  {"title":"Moving in, leaving, theft, damage and saving","goal":"Add bed phases, resident changes, away rooms, taking and breaking belongings, failed loads and exact restoration after a reload."},
  {"title":"All 38 residence footprints at every distance","goal":"Register every programme, place rooms through the fallback or a landmark supply, add L1 and L2 with matching pictures, and meet the frame, triangle and memory budgets."}
]
```

## Acceptance checks

### Common setup

Milestone 1 delivers `node tools/things/residence-traditional-rooms/check.mjs --through N --out DIR`, which runs all checks up to milestone N on Ralph. None of this exists today. It also delivers a capture adapter named `residence-traditional-rooms`, registered with `registerCapture` only on localhost with `?qa`. An adapter has only `prepare`, `ready`, `target`, `observe` and `dispose`, so `prepare` applies the fixture and `ready` is the wait. Everything else sits on a separate `walk.residenceRooms` object with the same restriction. It has the controls `stage(type)`, `pose`, `observer`, `press`, `advance`, `inspect`, `forceDetail`, `permission` and `reset`. Milestone 3 adds `forceFridge`, which places the plain fridge volume before the finished fridge exists. Milestone 5 adds `residents` and `draw`. Milestone 6 adds `phase`, `away`, `fillHands`, `failAsset`, `receipt` and `reload`. Milestone 7 adds `register`, `openDate` and `cost`. The capture harness stops on a page reload or a failed request and replaces the page's clock. Reloads and frame times therefore run in `check.mjs`'s own browser session, and `failAsset` rejects inside this item's loader without a network request. After a reload the check applies the same fixture IDs again before reading the room.

`stage(type)` prepares one isolated room, with plain outside walls, its fallback window and a corridor strip 1.5 m deep. It needs no landmark. Room poses are given as x, height, z in millimetres in the room frame. The game camera follows behind the player and is shortened by walls, so it is never at the player's eyes. In a player view, put the body at the stated point and take the picture with a harness `fixed` camera there, 1,600 mm high. Also save the ordinary `player` camera, without judging its exact framing. The observer is another `fixed` camera. Harness cameras have a 56 degree vertical field, about 87 degrees wide at 960 × 540. Each pose names a target point, so no angle depends on the building's direction.

Set the case field `when` to `2026-12-19T12:00:00-05:00`, which is minute 720 in Waterloo. Night checks use `2026-12-19T20:30:00-05:00`, minute 1230. Set `sky` to `Clear` and `seed` to 12345. The stage has no other people. Capture at 960 × 540, and also at 390 × 844 for the performance check. Before each capture, wait for the event `ready`, for all textures to load and for document fonts. Input times count from that point.

Outdoor poses use metres east and south, then yaw and pitch in radians. Take them with `fixed` cameras 1.6 m above the ground, where a negative pitch looks up. They lie outside every footprint in `campus.json`, but trees and slopes were not checked.

### Checks

1. Milestone 1, player view. Stage `v1-single`. Stand at 2550, 1600, 350 and look at 1100, 1000, 2900. The closet with its mirror and black drawers stands beside the window on the far wall, and the desk and three shelves are on the side wall. The bed is outside this frame, so take a second still from 1500, 1600, 2600 looking at 1300, 500, 480, where it runs along the corridor wall. `inspect` returns a floor area of 3.0 × 2.9 = 8.70 m² and every furniture rectangle within 1 mm of the listed values.
2. Milestone 1, wide view. Put the observer at 2900, 2200, 100 and look at 800, 500, 2400. Render the desk beside `campus-bench` under the same light. If that asset is not available, use the asset pipeline's `court-bench` and report the substitution. No surface shows a repeated pattern, and block joints are 10 mm.
3. Milestone 1, edge case. From 1300, 1600, 2200 press E on the top dresser drawer at 0 s and again at 0.20 s, with movement set to constant speed for the check. The drawer reaches 350 × 0.20 / 0.45 = 156 mm, within 13 mm for one frame at 60 Hz, then closes fully. Next, stand at 2550, 1600, 700 and close the corridor door, which is hinged at x 2950. The door stops at contact and the player does not move.
4. Milestone 2, player view. Stage `v1-double`. Walk from 2175, 1600, 350 to 2175, 1600, 3500. The passage opens into the main room, with one bed near the entry and one in the far corner by the window wall. The body is never blocked, and `inspect` reports 20.86 m².
5. Milestone 2, wide view. Put the observer at 3500, 2200, 6600 and look at 900, 600, 3600. Both beds and the passage opening are visible, and no wall has a gap to the outside.
6. Milestone 2, edge case. Stage `v1-interconnecting`. The back room has no corridor door. Refuse permission for the back room and press E at the connecting door. It stays closed. Allow permission and press again. It opens clear of the corridor door swing and the fridge place.
7. Milestone 3, player view. Stage `rev-double`, stand at 1825, 1600, 350 and look at 1800, 1000, 4400. The furniture on each side is mirrored about x 1800 within 1 mm, and the clear width between beds is 3,600 − 1,920 = 1,680 mm.
8. Milestone 3, wide view. Capture `cmh-double` from 3800, 2200, 200 looking at 1200, 500, 2800, and `mh-single` from 1400, 2200, 4450 looking at 1700, 700, 600. The first shows the half wall between two beds. The second shows the stepped wall and most of the vanity, with its right end behind the closet.
9. Milestone 3, edge case. Stage `cmh-single`, the room with the least walking space, with a fridge forced on. Move the 300 mm body along the path returned by `inspect`. It gets within 120 mm of the bed, desk, wardrobe, nightstand and fridge.
10. Milestone 4, player view. For `nrb-single`, `nrb-double`, `grebel-double`, `sju-single`, `sju-double`, `finn-single`, `renison-double`, `renison-single`, `link-double`, `link-single` and `united-double`, stand 350 mm inside the centre of the door and look at the centre of the window. Each room matches its rectangles within 1 mm. Its material colours equal the listed values within 1 step per sRGB channel, read from the material and not from the lit picture.
11. Milestone 4, wide view. Place those eleven rooms in one row with 2 m between them, remove their ceilings with a stage option and capture from 12 m above each room's centre in turn. No furniture crosses a wall, and the washroom notches in the New Residence Building and Link rooms are empty.
12. Milestone 4, edge case. Stage `nrb-single` and `nrb-double` joined by their washroom. Occupy and lock it from the single room. Both washroom doors refuse. Leave through the single room. Both doors open.
13. Milestone 5, player view. Stage `rev-double` as footprint 145078448, unit `A-01`, with `qa-1` and `qa-2` and the traits in the worked example. Stand as in check 7 at minute 1230. The results equal the worked example: a tall fridge, lights on both sides, 3 and 2 posters covering 1.1151 and 0.6781 m², and mess scores of 1 and 4. Floor items are 1 and at most 10, and each of the ten dropped for clearance is reported.
14. Milestone 5, wide view. Put the observer at 1800, 2250, 100 and look at 1800, 700, 3600. Bed B's half looks disordered and bed A's half looks neat. No poster crosses a window, shelf or another poster. No two posters match.
15. Milestone 5, edge case. Remove all traits and force every draw to 0, then to 99. At 0, each half has 0 posters, both have lights and the room has a fridge. At 99, each half draws 6 posters, no lights and no fridge. Every size draw of 99 chooses the largest poster, so only 2 are hung, because 3 × 0.5575 = 1.6726 m² exceeds 1.20 m². Then restore the worked example and replace `qa-2` with `qa-3`. Every object key and transform in bed A's half is unchanged.
16. Milestone 6, player view. From the room in check 13, stand at 1300, 1600, 2275 with empty hands and press E on the nearest poster beside bed A at 0 s. The wall is 1.30 m away, inside the 1.40 m reach. The poster is in the hand, or both hands if it is longer than 600 mm, at 0.60 s within one frame. Four putty dots remain, one `redecorated` event is recorded and one perception sample is committed. Reload in the check's own browser session and apply the same residents. The poster is still missing from the wall and every other object is identical.
17. Milestone 6, wide view. Use the observer from check 14. Set bed B to `bare`, then `boxes`, then `settled`. The half shows only furniture, then six cartons, then the original decoration. Send the last receipt again. Nothing changes and no event is sent. Mark both residents away. All lamps are dark and the fridge keeps its 10-minute and 20-minute cycle.
18. Milestone 6, edge case. Reset, fill both hands and try to take a poster. It returns to the wall, and no `take` is committed and no perception sample is sent. Use `failAsset` to reject the desk's L0. The room appears with the desk at its simpler level, one error names the asset key, and the desk loads fully at the next preparation. Cancel a preparation before it is ready. No handle remains, and the late result publishes nothing.
19. Milestone 7, coverage. Register all footprints and run `audit()`. It lists 38 footprints, 3,240 rooms and 4,453 beds, with each residence equal to its row in the coverage table. Placed and unplaced rooms add to 3,240, and every unplaced room has a reason. Where no landmark has called `supply`, this measures the inferred fallback and not the real building's positions.
20. Milestone 7, player view. This check needs the runtime, with test residents from `residents`. At minute 1230, view Waterloo Court from (533.6, 15.6), yaw −0.90 and pitch −0.10, which is 15 m from its longest open wall. Repeat at V1 South 2 from (−616.9, −113.7), yaw 2.01, and Minota Hagey from (−23.5, 453.6), yaw 2.46. Rooms are visible in depth through open curtains and neighbouring rooms differ. Where a landmark has not yet opened the windows, use the runtime's window openings on the existing walls and report the footprint as awaiting its landmark.
21. Milestone 7, wide view. At minute 1230, view the first two walls from 40 m away, at (514.0, 31.1), yaw −0.90, and at (−594.3, −124.3), yaw 2.01. Also view Claudette Millar Hall from (559.3, −60.8), yaw 2.27. Use pitch −0.10 for all three. The 39 m tall hall does not fit whole in this frame. Render once with normal detail and once with `forceDetail` at L0 from the identical pose. Every 8-bit RGB channel of every pixel differs by at most 1. Repeat while the observer slides 0.5 m sideways in 1 s, sampled at 0, 0.5 and 1 s. A `fixed` camera cannot slide, so use a `follow` camera on a moving target that the adapter returns from `target`.
22. Milestone 7, edge case. With the date in December 2026, the New Residence Building at 1581001101 has 280 rooms in the audit, 0 prepared rooms and no way in. Force its opening with `openDate`. Floors 3 to 12 prepare normally, with 14 singles and 14 doubles on each of 10 floors, or 280 rooms.
23. Milestone 7, performance. Stand at (466, −30), at minute 1230 with the New Residence Building forced open. If a tree or slope blocks it, use the nearest open point and save it with the result. Turn a full circle in 20 s in the check's own browser session, first without this item's rooms as a baseline and then with them. This item uses at most 1,302,400 triangles, 156 draw calls and 10.486080 MB of its own textures. The whole frame stays within the performance-budget limits: 20 ms at the 95th percentile and 50 ms for any frame on a laptop, 35 and 70 ms for the phone preset. Ralph measures only its own hardware, so neither result certifies the laptop or phone.

## Out of scope

- Residence shells, facades, corridors, stairs, room doors and exact door positions belong to the nine residence landmark items named under Interfaces.
- Front desks, lounges, laundry, shared kitchens, shared washrooms and Don rooms belong to residence-common-spaces. The fixtures inside the New Residence Building and Link washrooms also belong there. This item supplies only their outline and door rule.
- Suites, apartments and townhouses, including Mackenzie King Village, UW Place, Columbia Lake Village and the two-bedroom units in the New Residence Building, belong to residence-suites-and-townhouses.
- Beds, bedding, poster art, computers, televisions and container contents belong to the owners named under What it uses.
- Move-in traffic, orientation, reading week burglaries and Don incidents belong to their event and job items.
- Room number plates belong to room-plates, and sound playback to the audio items.
