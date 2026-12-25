# Customer and staff washrooms in businesses

## Summary

Every business in Waterloo and Kitchener gets the washroom its size and trade call for, from one locked room behind a convenience store till to a men's and women's pair in a restaurant. The rooms have steel stalls with working latches, urinals that flush after you step away, hand dryers, dispensers that run out and change tables that fold down. Some doors are open to anyone, some are for customers only and some need a key that the clerk keeps tied to a serving spoon. The player can use, lock, hide in, dirty and break these rooms, and can walk off with the key. Residents use the same fixtures on the same rules, and staff restock and clean them.

## References

I read the web sources on 23 and 24 December 2026 Toronto time. I read text and data only. I played no video for this spec and ran nothing in the game. Code statements come from reading it.

**Local evidence**

- [OpenStreetMap toilets data](https://www.openstreetmap.org/) through the Overpass API, data stamp 2026-12-24T07:29:06Z, ODbL. The query is under Coverage. It shows 29 venues with a `toilets` answer, 23 yes and 6 no, and four objects restricted to customers, including a McDonald's (node 2966312379) and a Tim Hortons (way 152094317). Take the venue answers as fixed evidence.
- [Nowhere to go: the public washroom shortage in Kitchener Waterloo](https://www.communityedition.ca/nowhere-to-go-the-public-washroom-shortage-in-kitchener-waterloo/), Fiona McAlister, The Community Edition, 10 June 2025. It says no public washroom in the region runs 24 hours a day all year and that both cities plan no more. This pressure is why some business washrooms are locked.
- [Tim Hortons, 2420 Homer Watson Boulevard, Kitchener, visitor reviews](https://www.tripadvisor.ca/Restaurant_Review-g181747-d4869353-Reviews-Tim_Hortons-Kitchener_Region_of_Waterloo_Ontario.html), Tripadvisor, review dates not visible to me. Read only through a search summary: customers report a locked washroom that staff must open. This is weak support for staff-controlled doors and does not fix the rule for that branch.

**Rules that shape the rooms**

- [Ontario Building Code 2024, section 3.7](https://www.buildcodes.ca/part-3/3-7-health-requirements/), in effect 1 January 2025, unofficial copy. Tables 3.7.4.3.-D and 3.7.4.7 give toilets by number of people of each sex. Urinals may replace up to two thirds of the men's toilets, or one of two. More than 40 seats needs separate staff facilities. A shop of 300 m² or less may have one toilet for everyone. Take the counts below.
- [Article 3.8.3.12, universal washrooms](https://codeindex.ca/article/3.8.3.12) and [article 3.8.3.11, lavatories and accessories](https://codeindex.ca/article/3.8.3.11), 2024 code. They give the 1,700 mm turning circle, a basin rim no higher than 865 mm, a mirror edge no higher than 1,000 mm and dispensers between 900 and 1,200 mm. [Section 3.8](https://www.buildcodes.ca/part-3/3-8-barrier-free-design/) adds the 1,500 mm circle in an accessible stall and a urinal rim no higher than 430 mm. Take these positions.
- [O. Reg. 493/17, Food Premises](https://www.ontario.ca/laws/regulation/170493), Ontario, read through a search summary: food premises washrooms need soap, single-service towels or a hot air dryer and a waste receptacle. Take that minimum set for every room.

**Products, for size and behaviour only.** Do not copy a logo or a name plate.

- [Hadrian Standard Series, headrail braced](https://lockproductos.com.mx/wp-content/uploads/2025/10/StandardSeries_HeadrailBraced_PowderCoated.pdf), file path dated October 2025. Doors and panels are 1,461 mm high and 25 mm thick, 305 mm above the floor. Pilasters are 32 mm thick with a 102 mm steel shoe, and the rail is 25 by 41 mm. Gravity hinges bring an unlatched door to a set rest angle. Hadrian's [phenolic specification](https://www.hadrian-inc.com/content/dam/hadrianv39/toilet-partitions/phenolic/3-part-specifications/3Part_Spec_Phenolic_Toilet_Partitions.doc), undated, gives 610 mm in-swing doors and 914 mm out-swing accessible doors.
- [XLERATOR technical data sheet](https://www.exceldryer.com/wp-content/uploads/2023/07/XLERATORTechnicalSheet.pdf), Excel Dryer, file path dated July 2023. The body is 298 by 322 by 170 mm. It dries hands in 8 s at 62 to 75 dB(A) and locks out after 35 s if hands stay under it.
- [Washbrook urinal sheet](https://lixil.cdn.celum.cloud/144680_spec_6590001_Washbrook_urinal_original.pdf), revision November 2018. The bowl is 360 mm deep, 480 mm wide and 664 mm high, and flushes on 0.5 L.
- [Sloan 111-1.28 flush valve](https://www.sloan.com/spec-sheet/3780046), sheet stamped 12 December 2026. It uses 4.8 L per flush. A [sensor model listing](https://www.kullysupply.com/sloan-royal-111-1-28-es-s-sensor-flushometer), undated and read through a search summary, gives a 3 s flush delay after the user leaves.
- [Koala Kare KB200 change station](https://www.corada.com/products/koala-kare-baby-changing-station-kb200), undated. It is 893 mm wide and 565 mm high, 102 mm deep closed and 589 mm open. It has a gas spring, a strap and a 200 lb limit.
- [Bobrick B-262 towel dispenser](https://www.bobrick.com/product/b-262/), undated, 275 by 355 by 100 mm, 400 C-fold towels. The B-2111 soap tank in the same search summary is 120 by 205 mm, 90 mm deep, and holds 1.2 L.
- [The Bathroom Chronicles](https://xtramagazine.com/power/the-bathroom-chronicles-21003), Ivan E. Coyote, Xtra, 2 August 2006, Vancouver. The author describes gas station keys tied to "a piece of hockey stick, a giant spoon, or a tire iron". Take the oversized objects.

## Player experience

In a small restaurant on King Street I see a plain door with a washroom plate beside it. I push it and walk into a narrow bay with a dryer on one side and a folded change table on the other. Two stall doors rest slightly open, so both are free. I step in, the door swings past me and the latch slides across with a click. From outside my friend sees the closed door, and my shoes under it only by bending down.

At the sink the soap gives one squirt per press. I pull two towels, or hold my hands under a loud dryer until they are dry. If the towels are gone, the slot shows an empty tray.

In a convenience store the washroom door is locked and a sign says to ask for the key. The clerk puts down a long steel spoon with a key wired to its handle. I carry it to the back, open the door and bring it back afterwards. If I walk out with it, the clerk calls after me. Next day the key is on something larger.

A bad version looks tidy in a still image and fails in use. Stall doors stand shut on empty stalls. A door passes through my chest. Every shop has the same grey room and signs. A clerk refuses the key to somebody who has just paid. Residents walk to a wall, vanish and come back clean.

## Behaviour and numbers

Lengths are millimetres unless marked. Values without a source above are chosen.

### Which rooms a business gets

A fixed survey or an existing authored room always wins. Otherwise use `people`, the seats plus the largest staff shift, and split it evenly: *n* = ceil(people ÷ 2) of each sex. *F* is the number of toilets and urinals together for one sex.

| Trade | Rule |
| --- | --- |
| Food and drink | 1 to 10 people: one single room (chosen so a takeout counter is not all washroom). Otherwise *n* 1 to 20 gives *F* 1, 21 to 70 gives 2, 71 to 105 gives 3, 106 to 135 gives 4 and 136 or more gives 5. More than 40 seats adds a staff single room. |
| Shops | At most 300 m² or 9 people: one single room. Above that, men get max(1, ceil(*n* ÷ 300)) and women max(1, ceil(*n* ÷ 150)), each limited to 1 up to 600 m² and to 5 above it. |
| Offices, clinics, salons | 1 to 10 people: one single room. Otherwise *n* 1 to 9 gives *F* 1, 10 to 24 gives 2, 25 to 49 gives 3, 50 to 74 gives 4 and 75 or more gives 5. |
| Industrial | At most 10 people or 300 m²: one single room. Otherwise use the office row. |

The limit of 5 is chosen; the code reaches it at 330 diners. The audit names every business it cuts.

*F* = 1 for a sex gives a single-user room signed for anyone. When both are 1, one of the two is the universal room. *F* of 2 or more gives a multi-stall room, and a business with any multi-stall room also gets one universal room.

Checks at the edges: 40 people give *n* 20 and *F* 1. 41 give 21 and 2. 140 give 70 and 2. 141 give 71 and 3. 330 give 165 and 5. 331 give 166, where the code asks for 6, so the limit keeps 5 and reports it. Zero people means a vacant unit, which keeps the rooms of its last tenant or one single room.

### The rooms

| Room | Clear size | Contents |
| --- | --- | --- |
| Single | 2,000 × 2,400 | Tank toilet, basin, mirror, soap, towels or dryer, bin, coat hook |
| Universal | 2,300 × 2,600 | The same, plus grab bars, a shelf, a change table and a wide leaf |
| Multi-stall | *W* × 3,700 | A 900 entry bay, stalls, urinals in men's rooms, basins, dryer, towels, bin and change table |

The single room is the default already reserved by [shop-layout-generator](shop-layout-generator.md). Use local coordinates with *x* along the wet wall and *y* out from it. In the single room put the toilet centre at *x* 460 and the basin centre at 1,540. In the universal room use 470 and 1,840. When the layout gives no door position, centre the door in the wall facing the wet wall, at *x* 1,450 in the single room and 1,700 in the universal one, hinged on the higher *x* side. The toilet projects 700. That leaves 2,600 − 700 = 1,900, enough for the 1,700 circle. Keep an 810 by 1,830 strip along the basin side free of fixed furniture for an adult change table. Letting it overlap the circle is a chosen reading.

For a multi-stall room with *s* toilets and *u* urinals:

*W* = 925 + 1,700 + 940 (*s* − 1) + (800 *u* + 25 if *u* > 0)

- The 925 is a 900 clear bay at the entrance end and the 25 panel that closes the first stall or urinal. The room door is in that end wall, centred at *y* 2,450, and swings in, hinged on the stall side.
- Standard stalls come next, 915 clear and 1,830 deep, with a 25 panel between neighbours. Urinals follow at 800 centres. The accessible stall is last, 1,700 clear and 2,200 deep.
- An accessible stall leaves 2,200 − 700 = 1,500 in front of the toilet and 3,700 − 2,200 = 1,500 in front of its door, which are the two circles the code asks for.
- The basin counter is 560 deep on the wall opposite, starting at *x* 925, with 760 for each basin. The aisle is 3,700 − 1,830 − 560 = 1,310.
- Basins number *L* = 1 + floor((*F* − 1) ÷ 2). They must end before the accessible stall's circle.
- The folded change table is on the wet wall in the bay, 893 wide in 900. The towel dispenser, dryer and bin are on the counter wall in the bay.

Women's rooms use *u* 0. Men's rooms use *u* 1 when *F* is 2, otherwise floor(2*F* ÷ 3), and *s* = *F* − *u*.

| *F* | Women *W* | Men *s*, *u*, *W* | *L* | Counter needed | Least available |
| ---: | ---: | --- | ---: | ---: | ---: |
| 2 | 3,565 | 1, 1, 3,450 | 1 | 760 | 825 |
| 3 | 4,505 | 1, 2, 4,250 | 2 | 1,520 | 1,625 |
| 4 | 5,445 | 2, 2, 5,190 | 2 | 1,520 | 2,565 |
| 5 | 6,385 | 2, 3, 5,990 | 3 | 2,280 | 3,365 |

Available width is *W* − 2,625, and the last column is the men's value. Put one drain stack at the middle of the fixtures on each wet wall. In the widest room they span 1,382.5 to 6,385 − 460 = 5,925, or 4,542.5 in all. Half of that is 2,271, inside the layout owner's 2,400 branch limit.

When the reserved rectangle is too small, step down in this order: fewer fixtures to *F* 2, two single rooms, one single room, then a confirmed shared washroom in the building. If none fits, record `none` with the reason. Never shrink a clearance.

### Heights and stall parts

- Set basin rims at 850, mirror edges at 990, soap at 1,050, towel slots at 1,100 and the dryer base at 1,090. The first two are under the code's limits and the rest are inside its 900 to 1,200 range.
- Set urinal rims at 430. Put a 457 by 1,067 screen, starting 457 above the floor, on each side that has no stall panel.
- Hang the open change table bed at 860, chosen to match the basin.
- Stall doors and panels run from 305 to 1,766. Pilasters end at the rail, whose top is 2,083. The standard leaf is 610 in a 622 opening and swings in. The accessible leaf is 914 and swings out.
- An unlatched empty door rests 30° open, chosen because the gap reads from the entry bay. In-swing doors open to 100°, so rest is 0.30 of the arc. Give the out-swing leaf the same arc and rest.

The stall is 1,830 deep so the door can close in front of a person. The player's body is 580 wide in [player-controller](player-controller.md). door-handling tests its leaves against a slightly wider body, radius 300. The hinge is at 152.5 from the stall side, and the body stands near the other side with its centre at 625, so 625 + 290 = 915 just touches the panel. The hinge pivot is on the leaf's centreline and 12.5 in from its edge, so the tip reaches 597.5. With half the 25 thickness and the 300 radius the centre must be at least 910 from the hinge. That puts it at √(910² − 472.5²) = 778 from the front. Use 795, whose distance is 924.8. The 300 volume then ends at 1,095. The toilet begins at 1,830 − 700 = 1,130, so 35 remains.

The universal room needs at least 860 clear. The shell kit offers only `large`, `compact` and `fold` openings, the largest giving 818.8 clear, so make one 965.2 by 2,032 leaf and its frame here in the kit's style, in an opening this item cuts and owns. At 90° it gives 965.2 − 34.9 − 15 = 915.3 clear, allowing 15 for the stop. It swings outward. A push plate and motor are not included.

### Using things

*A* and *H* are from [furniture-interactions](furniture-interactions.md): approach *A* = max(300 ms, ceil(1000 × metres ÷ 1.28)) and contact *H* = *A* + 150 ms. E starts each use. As in that spec, holding E adds nothing and a press during a use is dropped. The dryer is the one exception and is new work here: its hands stay while E is held. The tap keeps that spec's two 1 s passes. Moving away cancels. Before the commit nothing changes. After it the effect stays and the hand withdraws in 150 ms. A miss, where the part has moved more than 20 mm or is taken, commits nothing and withdraws in 150 ms.

| Action | Commit and result |
| --- | --- |
| Slide a stall latch | Contact at *H*, slides for 200 ms, commits at *H* + 200. An occupied stall refuses from outside. |
| Toilet | The timeline of furniture-interactions, with its flush commit at *A* + 2,450 ms. A flush valve uses 4.8 L over 4,000 ms and is ready again when the flow ends. The 4,000 ms is chosen. A tank toilet keeps that spec's refill. |
| Urinal | Settled at *A* + 250, stands for 4,000 ms with clothes on and the view behind, steps back 350 ms and ends at *A* + 4,600, 650 from the rim. That end counts as the departure. Leaving early sends no relief event, but the sensor still sees a departure. |
| Urinal sensor | Arms when a body has settled. Three seconds after the body is more than 600 away it runs 0.5 L over 2,000 ms. Returning before then cancels that flush and arms it again. |
| Soap | 1 ml at *H* if at least 1 ml is left. |
| Towel | One towel at *H*, 200 ms to pull it free, 1,500 ms to rub. Two towels dry a pair of hands. |
| Dryer | Starts 250 ms after wet or dry hands enter the 150 mm below the outlet and stops 2,000 ms after they leave. |
| Change table | Opens to 90° in 1,200 ms from *H* and stays. Closes in 1,500 ms on its gas spring. It cannot close on a child or an object. |
| Paper roll | 8 sheets for each toilet use, taken during the seated time. |

Wetness is 8,000 ms of drying after a tap. Air removes 1 ms for each ms after the motor reaches speed. Each towel removes 4,000. Two towels give 0, and so does one towel plus 4 s of air. Progress lasts 30 s without drying, then wetness holds until the person's clothes or skin owner dries it. At 35,000 ms of continuous running the dryer stops and will not restart until the hands have been out for 1,000 ms. At 34,999 ms it is still running.

Hand dirt belongs to furniture-interactions. Soap decides only whether the hands count as washed for food jobs. Skipping it brings no penalty.

### Doors, bodies and hiding

[door-handling](door-handling.md) moves every leaf. A stall leaf stops at a body and stays there. The person is not pushed, though the player shows its existing brace. With the body's centre 700 from the front the distance to the hinge is √(472.5² + 700²) = 844.5, less than 910, so the door stops. At 800 it is 929.1 and the door passes.

Below 305 and above 1,766 a stall is open to sight, sound and thrown objects. A standing eye at 1,580, 1,200 in front of the door, cannot see feet 800 behind it, because the sight line meets the leaf. They show only to an eye near the floor. A standing person of 1,740 shows no head to an observer at the same height. A person standing on the 430 seat reaches 2,170 and shows a head. The seat hides both ends only for a pose at most 1,766 − 430 = 1,336 tall. The controller has no such pose today, so publish that height for hiding-spots. The player's body cannot pass the 305 gap. A ball or a dropped spoon can.

Steel partitions, porcelain and walls block bodies. A closed room door blocks sight.

What residents notice follows perception. Its live scene does not read `physics.movingDoors`, where moving leaves live, so today a resident would see through a stall leaf. Register partitions and leaves through its `registerScene`, composed with any provider already there because only the last to return a scene counts. Indoor light is 0 outside the player's active room, and inside it without a light image. At 0 only motion within 4 m is noticed.

E on a latched stall or locked room gives door-handling's rattle. If somebody is inside they answer within 1,000 ms, chosen so the caller is still at the door, and the player learns nothing else.

### Who may go in

Each room has one access kind: `open`, `customers`, `key` or `staff`. A verified record wins. Otherwise take FNV-1a of business, room and the word `access`, modulo 100, against these chosen shares in the order open, customers, key, staff.
| Business | Open | Customers | Key | Staff |
| --- | ---: | ---: | ---: | ---: |
| Food, more than 40 people | 70 | 30 | 0 | 0 |
| Food, 40 or fewer | 40 | 35 | 25 | 0 |
| Convenience and gas | 10 | 20 | 50 | 20 |
| Other shops, 300 m² or less | 0 | 10 | 30 | 60 |
| Larger shops | 80 | 20 | 0 | 0 |
| Offices, clinics, salons | 50 | 0 | 40 | 10 |

A `toilets=no` record gives `staff`. `toilets:access=customers` gives `customers`. Extra staff rooms are always `staff`.

A customer is a person with a paid receipt from that branch in the last 60 minutes, an unfinished order, a seat there or an appointment. At exactly 60 minutes they still count. The game's receipts name no branch, so this item saves its own `{business, person, instant}` when a sale commits at a counter. Orders, seats and appointments count only once their services ship.

A `customers` room has no lock. The rule is social: a worker who sees somebody else go in, by perception's `motion` or better, says so once. Entry is not an offence unless the property owner has already told that person to leave. No gossip follows, because gossip carries only the station shove story.

**The key.** Ask at a staffed counter. `Connections.talk` in `src/connections.ts` accepts only somebody in `crowd.selected`, and its choices are fixed. Counter staff are `room.patrons` with numeric IDs, so milestone 4 adds a "washroom key" choice there, shown only for a worker at a business with a `key` room. After a yes the worker reaches for 1,200 ms and sets the object down for 400 ms, so it can be picked up 1,600 ms after the reply. Customers always get it if it is there. Others get it when FNV-1a of business, worker, person and local date modulo 100 is below 25. Asking again that day does not redraw it. If another person has the key the worker says so.

The object is held in one hand by [held-props-and-grips](held-props-and-grips.md). Its fixed profile modes have no utensil, so add one there for these five shapes. With the key in hand, E or left click on the door unlocks it at hand contact, 300 ms after the press. Doors take only E today, so offer the left click through interaction-arbitration while the key is held and the door is the target. Left click elsewhere gives that owner's light swing. The door locks again each time it closes, and it always opens from inside. Someone may hold it for the next person.

| Object | Length | Mass | First pick |
| --- | ---: | ---: | ---: |
| Serving spoon | 330 | 120 g | 60% |
| Ladle | 340 | 180 g | 15% |
| Spatula | 350 | 140 g | 10% |
| Hockey stick piece | 400 | 300 g | 10% |
| Painted wood block | 450 | 700 g | 5% |

All are below the one-hand limits of 600 mm and 5,000 g. Put it back on the counter with E. If a worker sees it leave through the shop door they call out once. Ten minutes after it leaves, or at closing time, the shop counts it missing. A spare is ready at the next opening on the next longer object, and the block repeats. The old key still works, because the lock did not change. Returning it brings thanks and retires the spare.

### Supplies, dirt and staff

| Supply | Full | Used per visit | Lasts |
| --- | ---: | ---: | --- |
| Towels | 400 | 2 per wash | 200 washes |
| Soap | 1,200 ml | 2 ml per wash | 600 washes |
| Paper | 2 rolls of 500 | 8 sheets | 62 uses per roll |
| Bin | 300 towels | 2 per wash | 150 washes |

At 300 the bin is full and later towels fall beside it, at most 40 as visible litter. Each visit adds 1 to dirt. Below 20 the room is clean, 20 to 59 is used and 60 or more is dirty. Each opened stall and basin carries its share of the marks.

Staff check a room every 2 hours while open. They fill towels below 100, soap below 200 ml and a finished roll, empty the bin at 225 or more, and mop, which sets dirt to 0. They write the time on a paper sheet behind the door. A shop with one worker checks only when no customer is waiting. A single room takes at most 60 ÷ 5 = 12 visitors an hour, so 24 between checks, which is used but never dirty.

Residents take 90 to 210 s in a stall or 30 to 60 s at a urinal, drawn evenly by person and visit. Of every 100 visits 85 wash for 20 s and dry for 3 s with towels or 8 s with air. The longest is 210 + 20 + 8 = 238 s, chosen to fit the 5-minute visit in daily-routine-planner's spec, which is not built. After the toilet or urinal commits, send resident-model the change `{kind:'relief', id, need:'bladder'}` once. It has that need, but nothing in the game relieves it today. Offscreen, apply the visits as counts with the same use per visit and no animation.

### Damage and water

Register each door, latch, hinge pair, panel, pilaster, mirror, fixture and dispenser as its own part. Every part in [damage-model](damage-model.md) has a fixed maximum of 100 CP. Its profile sets the CP lost for each dose point (DP).

| Part | Profile | DP to break | When it reaches 0 |
| --- | --- | ---: | --- |
| Stall latch | plastic | 100 | The door cannot lock and rests at 30° |
| Hinge pair | plastic | 100 | The leaf falls as one body |
| Door, panel or pilaster | metal | 200 | It buckles and comes off its brackets |
| Mirror | glass | 20 | It cracks in place, then sheds pieces |
| Urinal, toilet or basin | masonry | 400 | It breaks and its supply leaks |
| Dryer | metal | 200 | The cover hangs and the motor stops |
| Soap or towel dispenser | plastic | 100 | It opens and spills what it holds |
| Change table | plastic | 100 | One hinge fails and it hangs |

The steel latch and hinges take the plastic profile by choice, so they give way before the door. One contact carries at most 200 DP, so a bowl needs two or more hits. Each hit's loss is rounded down, so under 4 DP does nothing to porcelain. At 75 to 99 CP show scuffs, at 25 to 74 dents or a crack and at 1 to 24 a loose part that still works.

The change table holds 90.7 kg, or 890 N. Landing on it usually exceeds that. damage-model takes no force, so measure the load here. Above 890 N for 100 ms, send one `explicit` contact of 100 DP. The time is chosen.

A broken fixture leaks 20 L a minute and the floor drain takes 10. In the smallest women's room, 3.565 × 3.70 = 13.19 m², the remaining 10 L a minute raises 0.758 mm a minute. At 5 mm, after 6.60 minutes, water leaves under the door. A worker who sees it closes the stop valve in 60 s, and an unattended leak runs until its building supply stops. With no water, taps, valves and tanks give nothing. With no power, dryers stop and battery sensors still flush. Staff then hang an out-of-order sign at their next check.

## States and edge cases

- **Room.** `planned`, `loading`, `ready`, `closed` and `removed`. If one model fails, keep the walls, collision and exit, leave that fixture out, report its name and offer no action for it. A retry fills it in without resetting supplies. Do not show a stand-in block. Catch such errors inside this Thing: an exception from `setup` stops every feature and the map, and one from `update` removes this Thing and all that depend on it.
- **Fixture.** `free`, `reserved`, `inUse`, `running`, `empty`, `blocked`, `broken` or `noSupply`. Two people never hold one part. The later request joins queues-and-waiting or, for the player, is refused.
- **Interrupted use.** A fall, a hit, a phone call or travel cancels the approach and keeps committed effects. Water already flowing completes.- **Unload.** Save supplies, dirt, key location and customer sales here, and let `accepts` take every older version, because feature-modules drops new writes after a rejection. Door-handling already saves leaf states and damage-model saves parts. A running flush counts as finished. A person inside continues in the resident simulation and leaves at the planned time. On return, never place a second person in a locked stall.
- **Closing time.** Staff knock, wait 30 s and knock again. Nobody is trapped, and building access handles a person who stays.
- **Key lost in the world.** It stays an ordinary object with its owner and keeps its position through unloading. If destroyed, count it missing at once.
- **Worker absent.** Nobody grants the key. The player may take it from a hook in reach, and property access decides whether that was allowed.
- **Late results.** Ignore a reply, model or staff order with an older room revision. In a batch, read each row's revision just before its own commit, and on `stale` read again and retry once. A refund does not take back a key already granted.
- **Moving tenants.** A new business keeps the room, its damage and its fixtures, and draws a new access kind and sign set. Remove the old paper signs.
- **Repairs.** A removed stall door leaves an open stall that nobody chooses if another is free. A repaired part returns at 100 CP only when its space is clear.
- **Fire and vehicles.** Fire damage arrives through damage-model like any other. No vehicle reaches these rooms unless it breaks a wall, and then the same parts take its contacts.

## Interfaces

Put the runtime, types and tests in `src/things/commercial-washrooms/`, Blender scripts, survey records and the check driver in `tools/things/commercial-washrooms/` and exports in `public/assets/things/commercial-washrooms/`. Use one feature-modules Thing with `setup(ctx)`, `ctx.signal`, `ctx.onCleanup`, `update`, `save`, `version`, `accepts` and `teardown`. `ctx.get` reads only ids in `requires`, and an id there that is not installed stops startup for the whole game. A service that is not built yet must therefore connect later through `attach`.

**Offered service, `CommercialWashrooms`**

| Call | Result |
| --- | --- |
| `needs(input)` | The room list with sizes, wet walls and door positions. Pure, and runs in Node, so a layout can reserve space first. |
| `plan(rectangle, need, seed)` | Fixture transforms, clear zones, parts and `reason` when stepped down |
| `mount(owner, revision, plan)` | `ready` and a release that may be called twice |
| `read(room)` | Frozen state: access kind, free fixtures, supplies, dirt, parts, revision |
| `rooms(business)`, `find(point, person)` | The rooms, and the nearest one that person may use, with the reason for each refusal |
| `requestKey(business, person)`, `returnKey(object)` | The decision, or the refusal reason |
| `visit(person, room, kind)` | One resident visit with its reserved fixture and end time |
| `service(room, worker)` | One staff check |
| `on(filter, listener)` | Events, returning a function that stops them |
| `audit(city)` | The coverage report |
| `attach(name, service)` | Connects a later service from the list below and returns its release |

An unknown room, kind, fixture, service name or event filter returns `{ok: false, reason}` and changes nothing.

Events are `ready`, `failed`, `entered`, `left`, `occupied`, `vacated`, `flushed`, `dispensed`, `dryer`, `supplyEmpty`, `serviced`, `keyGiven`, `keyReturned`, `keyMissing`, `keyFound`, `refused`, `leak` and `partChanged`. Each carries the room, fixture, revision, city time and cause. State changes first and each event is sent once. Queue events and deliver them after the commit in the next `update`, with each listener's error caught, so a slow or failing listener cannot hold up a commit. A private person ID goes only to the simulation, never to an observer.

**Dependencies**

- `plumbing-fixtures` has no spec yet. Its wishlist entry does not mention urinals, so they belong here. This item needs four hooks from it: `fixture(kind, style)` for a model with its seat, tap and flush parts, `flush(id, litres, milliseconds)`, `run(id, on)` and `leak(id, litresPerMinute)` with the resulting water depth. Until it ships, use toilet and basin models made here, a counter for litres and a flat water sheet. Replace all four together.
- [interior-shell-kit](interior-shell-kit.md) supplies walls, floors, ceilings, the standard leaf and trim. In its code, `wallCuts` take the pipe and dispenser cuts, at most 8 to a wall run, and `read()` returns attachment planes. Floor tile starts from `bill.datum`, the minimum corner of the floor outline. It has no wall tile, so make that here as a thin layer whose joints start at `datum`. Keep its existing floor weights for use `washroom`.

**Other services.** Services described with "will", queues-and-waiting and breakage-and-debris are not in the code today. Each line says what this item does until they attach.

- [shop-layout-generator](shop-layout-generator.md) and back-of-house-rooms will call `needs` before solving and pass the final rectangle to `plan`. If the shop layout has already fixed its 2.00 by 2.40 m room, use one single room. Until then rooms mount only where the check or an authored shop asks, so no player meets one in the city.
- [furniture-asset-contract](furniture-asset-contract.md) will define, reserve and release every usable part. [furniture-interactions](furniture-interactions.md) will run toilets and taps, and its `register` receive the new urinal, dryer, soap, towel and change table actions. Until both ship, milestone 3 carries a small local reservation table and action timer with the same times, offered through interaction-arbitration, and passes them over on `attach`.
- [door-handling](door-handling.md) moves the leaves. Its `bind` accepts one set of plain leaves and the EIT entrance already holds it, so use `attach` and `install` from its `mounts.ts`. To release, take the entry out of the array that `mounts(host)` returns. A leaf there stays where it stops or, with `closer`, shuts. Milestone 2 adds `rest` to `Leaf` there, a fraction of the arc that an unlatched leaf swings to over 1.6 s after its 2 s wait. Leaves work only near the player, so set distant ones by state.
- [property-access-and-keys](property-access-and-keys.md) will own the lock, the key's rights and what counts as an offence. Bind each `key` room there, register the credential once and pass grants as loans. [building-access-and-locks](building-access-and-locks.md) will supply closing times. Until then use door-handling's `access` policy. It has one slot and the last caller wins, so wrap the policy already there, answer only for this item's own door keys and pass every other key through.
- [commercial-unit-tenancy](commercial-unit-tenancy.md) will supply branch, trade, staff and service points, [business-hours-and-staffing](business-hours-and-staffing.md) who is at the till, and shop-service-flow receipts and the counter queue. Until they ship, take the business from the map block, use fixed hours 09:00 to 19:00 (chosen), take workers from the room's counter staff and customers from the sale record above. With no queue service, serve requests in order of arrival.
- [sign-face-generator](sign-face-generator.md) prints the plates and notices, [room-plates](room-plates.md) supplies the plate form, [localized-text-system](localized-text-system.md) the text and [voice-pipeline](voice-pipeline.md) the spoken lines.
- [damage-model](damage-model.md), [physics-and-ragdoll](physics-and-ragdoll.md) and breakage-and-debris own parts, bodies and pieces. Register parts with `registerPart` and send hits with `applyBatch`. An unknown profile name there falls back to masonry with only a warning, so check names against the table above. Until breakage-and-debris ships, milestone 5 swaps in modelled broken pieces here. [audio-system](audio-system.md) and [perception](perception.md) receive the sounds. [level-of-detail](level-of-detail.md) selects models.
**Hooks for later items.** No wishlist item depends on this one directly. Queues-and-waiting gets `occupied` and `vacated` and the approach point. Hiding-spots gets the two open bands, latch state and the 1,336 mm height. Change-clothes and wardrobe-generator get a locked stall or single room as a private place. Wetness-dirt-and-washing gets washed hands and wet floors. Map-search-and-layers and indoor-floor-maps get public rooms with their access kind and never see staff rooms. Job-dishwasher, job-server and job-security-guard get staff checks and locked stalls. Shoplifting-and-loss-prevention gets items left in the bin or behind a toilet as ordinary objects.

**Existing game.** Delete nothing. `washrooms(r)` in `src/city-gallery-service.ts` and the rooms and doors marked as washrooms in the Renison, Grebel, Jerome, WMRC, PAC, Icefield, Health, SLC, optometry and student room files keep their geometry, collision and labels. So do the washrooms in `src/park-gallery.ts`, `src/park-servery.ts` and `src/city-gallery-room.ts`. Reuse the campus-room-registry `washroom` type, the map-icon-set `washroom` icon and `washrooms` filter, the localized Washroom text and the washroom plates in room-plates. No shop interior in the code has a washroom. The park washroom buildings in `src/park-shelters.ts`, `src/park-facilities.ts` and `src/park-plan.ts` stay with parks-operations. An authored room may adopt single fixtures later by naming its instance. On adoption hide only the matching box model.

## Coverage

**The two cities.** Every occupied business unit in Waterloo and Kitchener needs a room record: `surveyed`, `authored`, `generated`, `shared` or `none` with a reason. The records use tenancy's permanent unit and business IDs. The present map covers part of Waterloo. `public/assets/campus.json` holds 170 commercial blocks (135 retail, 29 office and 6 commercial) and 126 shops, of which 123 can be visited. Sole, CIBC and loop stay closed. Kitchener units are added by the same `needs` call when their map area arrives, with zero special cases. Until tenancy ships, key records by map block and shop ID. An authored shop with no washroom and no survey answer gets `none` with the reason `no reserved space`, and its counter says there is none.

**Known answers.** This request was sent to `https://overpass-api.de/api/interpreter`:

```
[out:json][timeout:50];
(nwr["amenity"="toilets"](43.38,-80.60,43.53,-80.40);
 nwr["toilets"](43.38,-80.60,43.53,-80.40);
 nwr["toilets:access"](43.38,-80.60,43.53,-80.40););
out tags center;
```

It returned 102 objects: 72 separate toilet facilities, 29 venues with a `toilets` answer and one object with only an access tag. Two venues match the present shop list, Shinwa (way 39606029) and Momoya (way 553610429), and both say yes. Their authored interiors have no washroom, so record `surveyed`, yes, with the reason `not modelled` until a layout has space. Pin the reply in the survey folder. This item uses only the venues.

**Variety.** Combine these by FNV-1a of the building, room and part name:

- Partitions: grey 35%, almond 25%, white 15%, dark blue 10%, dark green 10% and burgundy 5%.- Drying: towels only 40%, dryer only 25%, both 35%. Food premises with one device always keep it working at the start of the day.
- Soap: steel tank 40%, white plastic 45%, pump bottle on the counter 15% and only in single rooms.
- Walls: tile to 1,220 with paint above 60%, full paint 30%, full tile 10%.
- Basins in single rooms: wall hung 60%, small cabinet 40%.
- Small things: a plant, a stacked box of paper, an air freshener, a framed print of our own art, a wedge at the door, a plunger. Each single room gets one to three.

**Signs.** Print these on real plates or paper: Washroom, Women, Men, Staff only, Washrooms are for customers only, Please ask for the key, No public washroom, Employees must wash hands, Out of order, Please do not flush paper towels, and the check sheet. One in four paper notices is handwritten, from 12 lettering samples. A shop with a second public language may add it below the English.

## Art direction

Get these silhouettes right: stall doors floating above bare floor, pilaster shoes, the urinal's deep lip and chrome valve, and the dryer's rounded box. Give steel doors a folded edge and a small gap at each side. Model the latch, the hinge gap, the coat hook and the roll holder as separate parts.

Use [material-library](material-library.md): `metals` with paint for partitions, brushed metal for shoes and dispensers, chrome for valves, `concrete` under a ceramic glaze for porcelain and tile, `plastics` for the change table and bins, and paper through its fabric recipe. Porcelain is #F1EFE8 at roughness 0.18. Partition grey is #A9ACA8, almond #D8CCB2, blue #34475E, green #3C5448 and burgundy #6A3035, all at 0.45. These values are chosen.

Wear follows use. Paint rubs off within 60 mm of the latch, water spots gather below soap, grout darkens beside urinals and door corners carry scuffs up to 200 mm. One stall door in five has scratched initials and stickers inside, with our own text and no slurs or real marks.

A mirror shows the room. The game has render targets for single places but no shared room mirror, so this is new work and its cost has not been measured. Allow one live reflection at half the screen's width and height for the nearest unbroken mirror within 4 m in the player's own room. Other mirrors use a stored image of their room without people. Neither shows a person's body undressed, because clothes stay on.

| Sound | Audible to a hearing person | Note |
| --- | ---: | --- |
| Dryer | 12 m | Loudest thing in the room. The source sheet gives 62 to 75 dB(A). |
| Flush valve | 10 m | A sharp start and a falling hiss |
| Urinal | 5 m | |
| Tap, soap, towel | 3 m | |
| Latch or rattle | 6 m | |
| Key against a spoon | 4 m | While walking |

The distances are chosen by loudness. Pass each to perception as an explicit `R`, because it rejects an unknown sound kind without one. A closed door adds 8 m to the path there and a wall or partition 16 m, so a closed room silences all but the dryer and flush at its door. Emit stall sounds from the open band above the leaf, 1,900 up at the stall front. Perception's live scene never sets its ambient term, so nothing masks speech today. Milestone 3 sets 4.5 m of ambient in a room with a running dryer. Words need a cost within half their range, so 12 m speech is then understood to 12 ÷ 2 − 4.5 = 1.5 m.

| Model | L0 | L1 | L2 |
| --- | ---: | ---: | ---: |
| Toilet and valve | 6,000 | 1,800 | 400 |
| Stall front, panel and door, or a urinal screen | 1,600 | 500 | 120 |
| Urinal and valve | 5,000 | 1,500 | 300 |
| Basin and tap | 4,500 | 1,200 | 250 |
| Mirror | 200 | 60 | 20 |
| Dryer | 2,500 | 700 | 150 |
| Towel dispenser | 1,200 | 400 | 80 |
| Soap | 1,000 | 300 | 60 |
| Change table | 3,500 | 1,000 | 200 |
| Bin | 800 | 250 | 60 |
| Roll holder | 900 | 300 | 60 |
| Grab bar set | 1,200 | 400 | 80 |
| Sign | 300 | 80 | 20 |
| Wall tile and pipes | 2,000 | 600 | 100 |

These are chosen triangle limits; nothing has been built or timed. The largest women's room has 5 toilets, 5 stall sets, 3 basins with mirrors and soap, 5 roll holders, 3 signs and one of each other item, for 71,700 at L0. The largest men's room has 66,000, counting its extra bay panel and two screens as 3. The worst view chosen is both at once through open doors: 137,700 at L0, 40,740 at L1 and 8,760 at L2. Allow 140,000, 41,000 and 9,000 triangles and 24, 12 and 6 draws. The live mirror may add one more pass of the player's room at L1, at most 21,500 triangles and 12 draws. Before building it, milestone 5 must measure that pass alone.

Use the shared library maps, one 1,024 square sign atlas and no other textures. The atlas is one byte per pixel in KTX2, or 1.05 MB, and 1.40 MB with mip levels. It loads once for the city.

Render every fixture beside the [art reference set](art-reference-set.md) family `bay` in the same light. Until an approved bay exists, use its marked calibration entry and leave approval open.

## Milestones

```json
[
  {"title": "Build the single-user washrooms", "goal": "Plan the right rooms for any business and mount complete single and universal washrooms with fixtures, dispensers, change table, wide door and printed signs."},
  {"title": "Build the multi-stall washrooms", "goal": "Add women's and men's rooms for two to five fixtures with swinging, latching stall doors, urinals, screens, basins and correct sight lines above and below."},
  {"title": "Make the fixtures work", "goal": "Let the player and residents use toilets, urinals, soap, towels, dryers and change tables with exact timing, supplies, cancellation and shared reservations."},
  {"title": "Add keys, signs and upkeep", "goal": "Run open, customer, key and staff access, lend and lose the key on its object, and have staff restock and clean through the day."},
  {"title": "Add breakage and finish the map", "goal": "Break and flood separate parts, give every occupied unit a room record, and prove reduced detail, mirrors and frame cost on the full map."}
]
```

## Acceptance checks

### Shared setup

Milestone 1 supplies `node tools/things/commercial-washrooms/check.mjs --case N --out DIR` and a local QA adapter `walk.washroomQA` with `mount`, `stand`, `press`, `clock`, `read`, `state`, `load`, `fail` and `dispose`. Model both on the shell kit's `check.mjs`, `qa.ts` and `thing.ts`. Neither exists yet. Later milestones add only the actions they deliver. Run on Ralph in a fresh local Chrome context with `?qa` on localhost, 1,440 by 900 at scale 1. Setting the browser clock alone does not set the game's. As the kit's check does, fix it at 2026-10-06T17:00Z, answer `**/conditions` with that instant and no report, seed `Math.random` at 37 with multiplier 1,664,525, increment 1,013,904,223 and modulus 4,294,967,296, freeze and set clear sky and minute 780. Any capture-harness case uses `when` "2026-10-06T13:00:00-04:00" and `seed` 37.

Advance actions with `walk.update(dt)` in 60 Hz steps and calendar time with game-clock's `skip`. Checks give times from the start of the case. Use business `qa`, room `w1` and force each option named in a check. The QA floor is outdoors and is not a game Room, so it has daylight but no counter staff. Mount the fixtures again after any reload.

Poses C and W come from [interior-shell-kit](interior-shell-kit.md), whose author reports running them. I did not. Freeze, call `walk.go(57.8,58.1,0,0.15)` and expect dry ground at 5.207 m. Coordinates are metres east, up and south, and angles are radians.

- **C** is the chase view, camera at (57.8, 7.311775, 62.895540), yaw 0, pitch −0.15 as `walk.go` sets it.
- **W** is an independent camera at (63, 10.5, 62) looking at (57.8, 6.5, 55.7).
- **I** is an independent camera inside the room at eye height, 5.407 + 1.60 = 7.007, placed 0.30 m from the entrance end and 0.30 m from the front, looking at the centre of the farthest toilet. It uses a 75° field of view.
- **T** is an independent camera 2.60 m above the room floor, over the front line of the stall in use, looking at its toilet. Partitions hide that toilet from I.

The kit hides bystanders only within about 2.1 m of (57.8, 56.4). Hide them here within the room plus 1 m. Mount the room on the QA floor at 5.407 m with no ceiling. Its front edge is at 57.5384 south and its middle at 57.8 east. A point (*x*, *y*) in metres is at east 57.8 + *x* − *W*/2 and south 57.5384 − depth + *y*. Replace the front wall with a clear 4 mm pane that carries the same mounting points, so C and W can see in. In multi-stall rooms the counter and mirrors on that pane hide part of the stalls from C, so judge those from W, I and T. Wait for `ready`, shader compilation and settled detail. In every case capture C at 1 s, W at 2 s and I at 3 s. Start actions at 4 s. Record motion from I, and from T for a stall. Timing has a tolerance of one 60 Hz frame, 16.7 ms, and lengths 1 mm unless stated.

1. **Milestone 1, room choice.** In Node call `needs` for food with 10, 11, 40, 41, 140, 141, 330 and 331 people. Expect one single room, then *F* 1, 1, 2, 2, 3, 5 and 5, with a limit note only on 331. For shops with 200 people test 300, 301, 600 and 601 m². Expect one single room, then *F* 1 for each sex at 301, 600 and 601, since *n* is 100. At 700 m² test 300 and 302 people. Women get 1 at *n* 150 and 2 at 151, and men get 1 at both. For offices test 10, 11, 18 and 19 people. Expect one room, then *F* 1, 1 and 2. Repeat 100 times and require identical bytes.

2. **Milestone 1, the rooms.** Mount the single room, *W* 2.00 and depth 2.40. The toilet centre must be at east 57.8 + 0.46 − 1.00 = 57.26 and the basin at 58.34. In the universal room, *W* 2.30, expect 57.12 and 58.49, a 1.70 m clear circle and 915.3 mm through the open wide leaf. That leaf swings over the player's mark, so first move the player 1.5 m west, probing the ground there. Measure rim 850, mirror 990, soap 1,050 and towel slot 1,100. Read all three signs from I. In C both fixtures and the door must be recognisable. For the edge case request 1,999 by 2,400 mm with no shared room. Expect `none` with a reason and no mesh. Then fail the basin model. Expect the walls, the exit and the toilet to stay, no basin action and one `failed` event. Retry and expect it to appear once.

3. **Milestone 2, layouts.** Mount all eight rooms for *F* 2 to 5. Require the widths in the table, the basin counts 1, 2, 2 and 3 and no overlap of clear zones. For the women's *F* 2 room the standard toilet centre is at *x* 0.925 + 0.4575 = 1.3825, or east 57.8 + 1.3825 − 1.7825 = 57.400. In I both empty doors rest at 30° ± 1°. Capture the men's *F* 5 room from W with three urinals, their screens and two stalls in view. Walk an actor with a 0.58 m body from the door to every fixture and back. Require zero penetration and no stop.

4. **Milestone 2, doors and sight.** In the first stall of women's *F* 2, stand at 625 mm across and 800 mm in from the front. Close and latch at 4 s. The leaf reaches zero degrees, since 929.1 mm is more than 910. Reset with the body at 700 mm. The leaf stops with a gap of 0 to 2 mm, the body moves less than 1 mm and no latch commits. Then latch correctly and pull from outside at 6 s. Expect a refusal. Reset, vacate the stall and expect the new `rest` to bring the leaf to 30° ± 1°. Cast rays from 1.2 m in front of the closed stall, which is inside the aisle, to a person 0.80 m behind the leaf. A level ray at 100 mm reaches the feet and one at 1,000 mm hits the leaf. From an eye at 1,580 mm the ray to the feet hits the leaf and the ray to a target at 2,170 mm passes over it. Require perception's scene, with this item's provider registered, to give the same four answers. Roll a 220 mm ball under the 305 mm gap and require it to pass. Require the player's body to stop.

5. **Milestone 3, drying and supplies.** With hands wet at 8,000 ms, put them under the dryer at 4.000 s. Expect the motor at 4.250, dry at 12.250 and, with hands removed at 12.250, silence at 14.250. Repeat with removal at 8.250 for 1 s and return. The remaining time is 4,000 ms and the motor never stops, because 1,000 is less than 2,000. Hold for 40 s and expect lockout 35 s after the motor starts, no restart until the hands have been out for 1 s, and one restart after. Then use one towel and 4 s of air and expect exactly 0. Set 1 towel and press twice. Expect one towel, one `supplyEmpty` and a refusal. Set the soap at 1 ml and repeat.

6. **Milestone 3, toilets, urinals and the table.** Start each player use 1.28 m away, so *A* is 1,000 ms. A stall toilet flushes at 1,000 + 2,450 = 3,450 ms after the press and runs 4.8 L until 7,450. At the urinal the player settles at 1,250, ends at 5,600, and the flush runs from 8,600 to 10,600 with 0.5 L. Return at 8,000 in a second run and require no flush until 3 s after leaving again. Cancel an approach at 500 ms and require no change. Open the change table and measure 1,200 ms and 589 mm. Put a 1 kg box on it and require a refusal to close. Send two residents, by `visit`, to one toilet in the same tick and require one reservation and, after its commit, one bladder `relief` in resident-model. Record I and T throughout and check that hands meet the parts and clothes stay on.

7. **Milestone 4, the key.** This milestone delivers the talk choice and a fixture worker with a numeric ID. Add the worker to `crowd.selected` after each crowd refresh, which rebuilds that list. Force access `key`, a serving spoon and that worker at a counter 3 m from the door. Write the sale record directly, and use `skip` to age it. A customer with a receipt 60 minutes old asks at 4 s and the reply is accepted at once. The spoon is free at 5.600 s. Unlock the door by E, and in a repeat by left click. Leave the room and require the door to lock when it closes and to open from inside with no key. At 60 minutes and 1 ms, with the non-customer draw forced to 25, expect a refusal. Force 24 and expect a yes. Ask three more times and expect the same answer. Carry the spoon out through the shop door. Expect one call and `keyMissing` after 10 minutes. Advance to the next opening and find the spare on the ladle. Return the spoon and require one key again. Require the EIT doors' access answers to be the same before and after. In C and W the spoon and the sign must be readable as objects, with no floating text. In one real shop, buy an item at its counter and require a sale record naming that shop.

8. **Milestone 4, access and upkeep.** Run all 100 buckets through each access row. Counts must equal the table. Force each kind and walk a customer, a stranger and a worker to the door. Record the three decisions for all four kinds. Set 100 towels, 224 used towels and dirt 59, then check. Expect no towel refill, no bin emptying and dirt 0. Repeat with 99 and 225 and expect 400 and 0. With game-clock's `skip`, pass one 10-hour open day at 12 visits an hour with 85% washing. Before staff checks are applied the use is 120 visits, 102 washes and 204 towels. With a check each 2 hours the largest dirt is 24. Play the same day in 1-minute steps and require identical totals.

9. **Milestone 5, breakage.** In women's *F* 2 send `explicit` contacts through damage-model. Send 99 DP to the latch and expect 1 CP and a working latch. Send 1 more and expect failure and a door resting at 30°. Send 200 and then 196 DP to a basin and expect 50 and 1 CP. Send 3 and expect no change, since 3 ÷ 4 rounds down to 0. Send 4 and expect it to break. After 60 s net water is 10 L and the depth 0.758 mm ± 0.01. Let it run to 6.60 minutes and require water at the door. Close the valve and require the leak to stop. Load the change table at 889 N for 1 s and at 891 N for 99 ms and expect no loss. At 891 N for 100 ms expect it to hang. Save, unload and restore. Require the same parts and no replayed sounds. Capture C, W and I after each failure.

10. **Milestone 5, the map.** Run `audit` for the whole installed map. Every occupied business has exactly one of the five record kinds. On the current map require all 126 shops, both cities as separate totals and no duplicate rooms. Require Shinwa and Momoya to read `surveyed`, yes, `not modelled`, and other authored shops without a washroom to read `none`, `no reserved space`. Until shop-layout-generator ships there are no generated shops, so on the QA floor put a 4 m shop bay with a public door in front of a single room and require a clear walk from door to room. Afterwards repeat it in every generated shop. In Tandoori Zaika, which has no washroom, from `walk.go(422.8,-233.1,0.46,0.14)` at 10.163 m, capture the chase view before and after and require it unchanged. Compare the existing authored rooms before and after in fixed views. Require no pixel change where nothing was adopted.

11. **Milestone 5, detail.** At C, W and I, and from straight above at 24.311775, 79.311775 and 202 m, freeze one state of the two largest rooms. Render L0 and then each proposed level. Require at most 2 of 255 difference in any channel and identical coverage. Refuse the level at that distance if one pixel fails. Repeat with a half-open door, an empty dispenser, a broken panel and the mirror in view. Walk from the shop to the stall over 10 s and require no change larger than that limit at any switch.

12. **Milestone 5, cost.** Mount the two largest rooms with every door open: the women's at the usual place and the men's north of it with the wet walls back to back and 0.15 m between, so its floor runs from 53.6884 to 49.9884 south. Mount both without map collision. At C, W and I compare the same frozen frame before and after. Warm 5 renders and time 20, with a one-pixel GPU read each time. Use samples 10 and 19 for the median and 95th percentile. Allow at most 2 ms more at the median and 4 ms more at the 95th percentile, including one live mirror. These allowances are chosen. Judge against the same run's own base. Require at most 140,000 triangles and 24 draws before the mirror pass, and 1.40 MB of new texture memory. For the closed case replace the clear pane with a solid front, add a ceiling, close the room doors and require zero washroom draws at C. This item does that culling itself from the leaf state in door-handling's `read`. Mount and release 20 times and require the counts to return to their start.

## Out of scope

- Home bathrooms, portable toilets, park washroom buildings and the Uptown Loo belong to their own items.
- Toilets, basins, pipes, floods and flush sounds move to plumbing-fixtures when it ships.
- Decisions about theft, trespass and bans stay with the access and crime items.
- Bladder or hygiene needs for the player, nudity and any reward for using a washroom are excluded.
- Codes on a receipt, coin locks, powered door operators and adult change tables are left for later work.
- Campus and landmark washrooms keep their own plans unless their owner adopts parts from here.
