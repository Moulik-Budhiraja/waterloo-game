# 3D printing

## Summary

The player can print small plastic parts on real printers in both cities. A print grows from the bed upward, one layer at a time, over 45 to 840 active seconds, and the player can walk away while it runs. Every print draws measured grams from a spool that visibly shrinks, and a print can fail in one of four recognisable ways. The player snaps the supports off a finished part by hand. The campus print room has 30 self-serve printers with a shared line, plus a desk that prints orders on 5 more. Thirty brackets, cases, toys and replacement pieces are available, each with two different ways to make it.

## References

All web pages were consulted on 24 December 2026. Frame counts were read from still frames of animated images, not from a running game.

- [Rapid Prototyping Centre](https://uwaterloo.ca/rapid-prototyping-centre/), current page. It is in E5 room 2002. It lists 18 P1S self-serve printers with black filament, 12 P2S self-serve printers with grey filament, and 2 H2D and 3 X1C for online orders only, 35 in all. Hours are 09:00 to 17:00 on weekdays in fall and spring and 09:00 to 19:00 on weekdays in winter. The last fall printing day is 17 December 2026, 18 December is for pickup only and the room reopens on 13 January 2027. Prints average 4 to 5 hours, and self-serve is usually faster.
- [Rapid Prototyping Centre printers](https://uwaterloo.ca/rapid-prototyping-centre/3d-printing/our-3d-printers), current page. Beds are 256 × 256 mm on the P1S, P2S and X1C, and the H2D prints 300 × 320 × 325 mm.
- [Rapid Prototyping Centre materials and cost](https://uwaterloo.ca/rapid-prototyping-centre/3d-printing/fdm-materials-and-cost), current page. PLA costs $0.06 per gram, PETG $0.07 and TPU 95A $0.08, charged on total mass including supports.
- [Rapid Prototyping Centre questions](https://uwaterloo.ca/rapid-prototyping-centre/frequently-asked-questions), current page. The room serves current Waterloo students, staff and faculty and reprints after an operator or machine error. Its rules for lines, failed self-serve prints and pickup are unpublished, so those are chosen below.
- [Waterloo Public Library 3D printer](https://www.wpl.ca/services/maker-tech-equipment/3d-printer/), current page. The Eastside Branch has one P1S. A reservation costs $2 for up to 2 hours, needs a library card, must end 30 minutes before closing and is charged even if the print fails.
- [Kwartzlab](https://kwartzlab.net/), search extract only. This Kitchener makerspace has 3D printers and opens to visitors on Tuesdays from 19:00 to 22:00. The same search said printing is paused at Kitchener Public Library.
- [P2S specifications](https://bambureviews.com/posts/bambu-lab-p2s-specs/), 1 December 2026, updated 22 December 2026. The printer is 392 × 406 × 478 mm, with an 854 × 480 five-inch screen.
- [Prusa print quality troubleshooting](https://help.prusa3d.com/article/print-quality-troubleshooting_1804), undated. It separates poor first layers, stringing, layer shift and clogs.
- [Subnautica fabricator clip](https://tenor.com/view/subnautica-crafting-fabricator-gif-14526990290058449390), undated. The [file](https://media.tenor.com/yZo8s5Z7ke4AAAAC/subnautica-crafting.gif) runs at about 30 frames per second. First sparks are at frame 4 (00:00.13) and the complete object at about 55 (00:01.83). Take growth from the base and a clear stop, but not its duration.
- [Animal Crossing workbench clip](https://tenor.com/view/acnh-animal-crossing-nintendo-switch-nintendo-crafting-gif-17651664), 28 June 2020, 20 frames per second. The [crafting spec](crafting-system.md) counted it: 0.35 s to the peak, 0.50 s to contact and 0.60 s to the end. Every short press here reuses that stroke. No clip of supports being snapped was found, so that use is chosen.
- [Crafting](crafting-system.md), [materials](crafting-materials.md) and [home workshops](home-workshops.md). Of these only crafting has code, for hand work on one wooden spoon. Makerspace-equipment, campus-maker-spaces and innovation-arena have wishlist entries but no spec or code.

## Player experience

The wall screen shows which printers are busy, how long each has left and who is next. You find a free one, press E and pick a shelf corner. Your hand touches the screen and the head draws the first layer. The screen reads "Layer 1 of 200" and "1:30". You can watch or leave and come back.

Halfway through, the door shows half a part with its honeycomb filling open and the head right above it. The spool gets thinner. At the end the head parks and the printer beeps twice. Press E, the plate flexes, and the part pops off into your hand.

A shelf corner has a small tree of plastic under its arm. Left click cracks it off and it drops to the floor. A robot figure has four of those, and it is not a toy until all four are gone.

Sometimes a corner lifts and the part slides, or the head keeps working above a nest of loose plastic. The nest has to be pulled off before anyone can print there again.

When the room is full, take a number at the wall screen. A notice tells you which printer is yours for two minutes. Or give the job to the desk, pay by the gram and collect it when the notice arrives.

A good version lets you judge progress from across the room by looking at the part. A bad version swaps an empty bed for a finished object, fails with only a message or has a line that never moves.

## Behaviour and numbers

### How crafting and printing divide the work

Crafting owns the job, the failure draw, the quality, practice, reservations and the finished object. This item owns the run length, the filament, the picture of the print, the failure appearance, collection, supports, the line and the order desk. Crafting alone decides whether a print succeeds. The discipline is always `printing`. Crafting reserves one draw per person and discipline, so **each person has one running print at a time**. Its code today allows one job of any kind. Its machine milestone must let a running print leave its owner free for other crafting.

Crafting's failure chance is F = max(0, 10D − 4S − 5B) percent, where D is difficulty, S is skill level from 0 to 10 and B is the printer's surplus level from 0 to 2. Quality is Q = min(100, 50 + 5S + 5B − 5D). At D = 5, S = 0 and B = 0, F is 50 percent and Q is 25. Never add a second failure roll.

### Printers

Register each printer as its own crafting station with one slot, family `3d-printer` and one tool with capability `fdm`. Give each its own owner name, `3d-printing:<printer id>`, because a new revision replaces every station of an owner and cancels their jobs. Report power, access and plate through the station's `sample`. Change a revision only while that printer is idle, and never inside a crafting event. The levels are chosen to follow crafting's domestic, workshop and specialist steps.

- Level 1 is an open-frame home printer with 220 × 220 × 220 mm of print space, chosen so that it fits every result it is allowed to make. The bed slides forward and back, and the gantry rises.
- Level 2 is an enclosed workshop printer with a 256 mm cube of space. The head moves in both horizontal directions and the bed descends.
- Level 3 is the order-only printer. Three machines have a 256 mm cube and two have 300 × 320 × 325 mm.

Difficulties 1 and 2 need level 1. Difficulties 3, 4 and 5 need level 2, chosen so that self-serve printers can make every result. Refuse a route when its print size does not fit the bed in either 90 degree orientation.
A printer accepts work when it is powered, permitted and open, has an empty plate and holds enough of the right filament. The standing point is 0.55 m in front of the door, chosen so an adult's hand meets the screen. Crafting's 1.2 m reach, 0.45 m height allowance and line of sight apply. The printer's own clear door does not block use.

### Run length and layers

Let T be the grams of part plus supports and purge. The run is R = 3T seconds, limited to 45 through 1200 s, and is always a whole number. One real printer hour becomes one active minute, so the campus average of 4.5 hours becomes 270 s, a 90 g print. The ratio is chosen so a print finishes during one visit, and the lower limit so the smallest clip can be watched growing. The upper limit is the run of 400 g, the largest catalogue filament unit.

Refuse a job over 400 g. The catalogue spans 5 to 280 g and 45 to 840 s. Pass R to crafting as the station's supplied run. Neither machine jobs nor a supplied run exist in crafting's code today.

Every part uses 0.20 mm layers, chosen as the usual setting for a 0.4 mm nozzle. The layer count is L = ceil(height in mm / 0.20). Parts have from 40 layers at 8 mm to 800 at 160 mm. With progress p = elapsed / R, the current layer is min(L, 1 + floor(p × L)). The visible height is p times the part height and moves continuously.
The head follows the outline of the current layer at no more than 300 mm/s and completes at most 2 loops per second, both chosen so the movement is readable. Its nozzle tip stays within 0.3 mm of the visible top surface. On a level 2 or 3 printer the bed descends by the visible height, and on level 1 the gantry rises by it. When the job pauses the head stops. When it finishes the head parks at the rear corner in 0.80 s, which is chosen.

### Filament

The campus prices per gram are 6 cents for PLA, which is common, 7 for PETG, which is uncommon, and 8 for TPU 95A, which is rare and flexible.

The first 18 self-serve printers hold black PLA and the other 12 hold grey PLA. Each campus spool starts at 1000 g, chosen as a usual retail size. Staff replace a campus spool below 400 g before its printer is offered again, so a campus user never meets a shortage. PETG and TPU are not kept on self-serve printers. The player brings a spool or orders at the desk, which stocks all three.

A loaded spool is an inventory unit of this item's kind `print-spool` with a polymer, a colour and remaining grams. Its size is 66 × 200 × 200 mm for a 1000 g spool and 25 × 100 × 100 mm for a catalogue unit of up to 400 g. Its mass excludes the empty reel, because the catalogue counts only polymer. Inventory accepts no mass below 1 g, so retire a spool that reaches 0 g and draw the bare reel from the printer's own state.

To load a spool, hold a filament unit within reach of an idle printer and left click. After one stroke with contact at 0.50 s, its owner retires the catalogue unit through the `recall` hook and this item then issues a `print-spool` with the same grams on the holder. The old spool goes to the player if they own it, or otherwise to the shelf beside the printer. If the player has no room for it, refuse the swap at the press. A loaded personal spool stays the player's property. An idle printer's recipe list also offers "Take spool", which uses the same stroke and puts the campus spool back.

Inventory lets only the producer that issued a unit change or retire it. So crafting must issue the filament it consumes, and this item changes only its own `print-spool`. A start runs in this order:

1. Compare the spool with T. If it has less, refuse and show the shortage, for example "Needs 30 g, 22 g left". Exactly T is accepted and leaves a bare reel, so a print never runs out part way.
2. At the press, save a pending record with the spool, its grams, T and the charge's name. Call crafting's `supply` for one charge of T grams, owned by the actor, in the printer's input store.
3. Call crafting's `preview` and `start`. If either refuses, or the stroke is cancelled, recall the charge and delete the record.
4. In the first update after crafting's setup contact, lower the spool by T and close the record. Do this outside the event, because inventory refuses a commit made inside a listener.

These are separate commits. On load, finish step 4 if the job passed contact, and otherwise recall the charge. Compare the spool with its recorded grams, so neither step can happen twice.

The visible coil radius is r = sqrt(ri² + (ro² − ri²) × g / g0), where g is the grams left and g0 the starting grams. During a run the displayed g falls evenly from the value before the job to the value after it. A campus spool uses ri = 40 mm and ro = 95 mm, so 500 g gives 72.9 mm. A catalogue spool uses ri = 20 mm and ro = 48 mm. These radii are chosen to fit the boxes above.

### The presses

Each press is one stroke. The press is at 0 s, the hand peaks at 0.35 s, contact is at 0.50 s and the hand is free at 0.60 s. Holding the button does nothing and no press is buffered. A cancel before contact leaves every object as it was. After contact the result stands even if the recovery is interrupted. An accepted press emits begin, contact, commit and finish, a cancelled press begin and cancel, and a refused press refusal alone.

1. **Start.** E on a printer opens this item's route list, with T, R, price, failure chance and quality worked out from this spec, because crafting cannot preview a route before its charge exists. Choosing a route starts the setup stroke. At contact crafting deposits the inputs. At 0.60 s the run begins and the player is free. Crafting refuses with `hands` if the player grips anything that is not an input, so show "Free your hands". Heating, levelling and file steps are left out.
2. **Collect.** E on a printer with a finished part flexes the plate. At contact, and not at the press as in crafting's own pickup, the part pops off and goes to a free hand, or to the bag if the hands are full. If neither has room, refuse the press and leave the part. The plate is free from contact.
3. **Clear.** E on a printer with a failed or stopped print pulls it off. At contact the plate is free and the plastic goes into the bin beside the printer, or onto the floor where there is no bin. It is worth nothing.
4. **Snap.** Left click with a part in hand that still has supports breaks one off. At contact there is a crack, that support disappears from the part and its pieces fall. The player can walk or run during it. A jump, a hit or changing the item before 0.50 s cancels that stroke only.

Crafting's `thing.ts` already offers its own work and pickup presses at every nearby station, at priority 160. Printer stations need the `ownOffers` hook to turn those off, or two E presses compete. The plate is crafting's output store, so a finished part holds the printer until it is collected.

Supports break in stored order, largest first. A part with n supports needs n presses, from 0 to 4, so the longest takes 4 × 0.60 = 2.40 s. The press that breaks the last support never also uses the part. Before that the part can be moved, given or sold, but not used or fitted. Its inventory mass is the part mass from the start, because crafting records the supports as waste.

The mark a support leaves depends on quality. Rough parts, with Q below 50, keep white stress marks about 3 mm wide at each break. Standard parts, 50 through 79, keep a faint 1 mm mark. Fine parts, 80 and above, show none. These sizes are chosen.

### Failed prints

At setup contact, take one integer v from 0 to 99 from this item's own stream, seeded with this item's saved seed and the job ID. Crafting's seed is private. The integer picks only the appearance, from the chosen split below. A second integer w from 0 to 99 places the visible failure at progress f = low + (high − low) × w / 99.

- **Lifted corner**, v from 0 to 39, f from 0.02 to 0.10. The part tilts 8 degrees and slides 30 mm. Loose strands collect from then on.
- **Bird's nest**, v from 40 to 69, f from 0.20 to 0.80. A support comes loose. The head keeps moving in clear air and drops a tangle that grows from 20 mm to 90 mm wide by the end.
- **Layer shift**, v from 70 to 89, f from 0.20 to 0.80. Everything printed above that height sits 6 mm to one side.
- **Clog**, v from 90 to 99, f from 0.10 to 0.90. The walls thin out over 4 mm of height, then stop growing while the head keeps moving.

The shape sizes are chosen to be recognisable through the door from 2 m. At the final marker crafting consumes the whole filament charge and gives 1 practice point. The plate is left dirty. Other inputs, such as a motor, return unchanged.

E on a printer from f onward offers "Stop print". This ends the job at once as the same failure, with the same 1 point and dirty plate. Crafting consumes the whole charge, and this item then raises its spool by the unused T − ceil(T × p) grams. If the spool reached 0 g and was retired, issue a new one.

### Stopping a good print

The owner may also stop a print that shows no failure. Crafting treats this as a cancellation, with no draw used, no practice and all inputs returned. This item then recalls the returned charge and raises the spool by T − ceil(T × p) grams. The rest is waste. The stub stays on the plate and must be cleared. The next attempt uses the same draw, so restarting cannot avoid a failure.

### The campus line

Self-serve printers are first come, first served, for residents and the player alike. The number of people wanting a printer is W = round(30 × u × k). The values are chosen, because the centre publishes no occupancy.

- For opening hours starting at 09, 10, 11, 12, 13, 14, 15 and 16, u is 0.30, 0.60, 0.80, 0.90, 1.00, 1.10, 1.10 and 0.80. In winter term, 17 and 18 use 0.60 and 0.40.
- k is 1.0 in the game clock's `classes` phase, 1.3 in `classes` when the date 21 days later is no longer in it, and 0.7 in `reading`, `preparation`, `exams` and `between`. In fall 2026 the 1.3 weeks run from 18 November to 8 December. On a closed day W is 0.

On open days W runs from 30 × 0.30 × 0.7 = 6.3, or 6, to 30 × 1.10 × 1.3 = 42.9, or 43. Printers in use are min(30, W) and residents waiting are max(0, W − 30), from 0 at W = 30 to 13 at W = 43.

Each resident job uses route A of one catalogue result of difficulty 1 through 3, drawn evenly from this item's seeded stream, with the same run R. A resident collects 20 s after the print ends (chosen as time to notice and walk over). A resident starts a new job only while fewer than W residents hold a printer or a number. These jobs are light records with a part, a run and a 10 percent failure flag, and create no inventory or practice. The people are drawn bodies, not city residents. The player cannot talk to them, because conversation needs a resident in `crowd.selected`.

When a printer is free and nobody holds a number, anyone may start it directly. Otherwise a new user takes a number at the wall screen with E. One person may hold one number and run one print, as crafting's single draw requires. A freed printer goes to the lowest waiting number and is held for that person for 120 active seconds, chosen as time to walk back from another floor. Until then the printer shows the number and refuses others. At exactly 120 s it lapses and passes to the next number. Give the player one notice when the hold begins and one if it lapses.

### The order desk

The desk prints on the 5 order-only printers. E at the desk opens the same recipe list with the total price and the expected wait. The player supplies any motor, sheet or strip in the route, and the desk supplies the filament. Each of the 5 printers has its own staff actor ID, such as `print-desk:1`, registered through crafting's `registerActor`, so 5 orders can run at once. The staff ID is crafting's actor and the player is the beneficiary, so the player gains no practice. Crafting has no such beneficiary or fixed skill today, so milestone 5 adds both hooks. A supplied insert also needs a `convert` grant to that staff ID, which only the insert's own producer can commit. Staff use skill level 8, chosen as experienced but not perfect. At D = 5 the printer has a surplus of 1, so F = 50 − 32 − 5 = 13 percent and Q = 50 + 40 + 5 − 25 = 70. At D = 1 the surplus is 2, so F = 0 and Q = 95.

The number of resident orders ahead is round(10 × u × k), from round(2.1) = 2 to round(14.3) = 14, chosen so the desk is usually slower than self-serve, as the centre says. Orders run in order of arrival on the first free printer that fits. A failed order restarts once at no charge ahead of new orders. If the reprint also fails, refund the whole price and return the other inputs. Staff remove the part and its supports, so an ordered part arrives ready to use. It stays on the pickup shelf until the player collects it.

### Prices and access

- At the campus desk and on campus self-serve spools, charge T × the price per gram at setup contact. A 30 g PLA part costs 180 cents and the largest, 280 g, costs 1680 cents before tax. Register each price row as `ordinary`, which adds 13 percent: 203 and 1898 cents. Cash rounds the total to 5 cents: 205 and 1900. The seller is `rpc-print-room`, chosen because `uw` already sells other products. The economy actor `world` must open its till before the first sale.
- Quote at the press and refuse a start the player cannot pay for. Settle with step 4 of the start. If that is refused, stop the job at 0 g used.
- A print on a personal spool costs nothing and is allowed on self-serve printers only.
- A failed self-serve print is not refunded, because its filament was used. A stopped print refunds the amount paid minus a new quote for the grams used. The seller is the refund's actor, because its position is debited.
- If the station fails permanently during a run, refund the whole charge.
- At the library, charge 200 cents per reservation, registered as `included` so nothing is added to the published $2. The 2 hour limit becomes 120 s by the same 60 to 1 ratio, so the largest print is 40 g. The charge stands if the print fails. A new job must end at least 30 minutes before closing.
- The campus room requires the access that campus-maker-spaces grants to current students, staff and faculty. Until that item exists, permit the starting student and refuse others.

The room's hours and its last print, pickup and reopening dates are not in game-clock or events-calendar. Keep them here as dated records with their source. Read the instant from `ctx.clock.current()` and pass it to the game clock's `at`. The clock stands still while the player has fixed the time of day, so runs, holds and the line count active seconds and only opening uses the date.

On campus refuse a self-serve start if now plus R is after closing. At closing, running jobs finish and the room refuses new jobs. Finished parts wait for the next open or pickup day.

### The thirty results

All sizes, weights and pairings below are chosen. Common routes use PLA with common stock. Sheets and strips are trimmed at setup and the trimmings are waste. In the print size, the third number is the height on the plate. "PLA 27+3, 1" means 27 g of part, 3 g of supports and purge, and 1 support to snap. Inserts weigh 24 g for acrylic, 9 g for wire, 20 g for knit, 15 g for cotton, 78 g for steel, 90 g for plywood, 27 g for aluminium, 95 g and 10 g for the precision and micro gearmotors and 10 g for the distance sensor. An insert is placed in the tray at setup and is part of the object when it leaves the plate. The two routes of a result weigh different amounts, but a crafting product has one mass today, so the `routeMass` hook sets it by route. Shelf-corner A weighs 27 g and B at most 16 + 78 = 94 g. Milestone 3 must list each trimmed mass. Difficulties 1 through 5 have 12, 7, 5, 4 and 2 results, as crafting requires. In that order the first 18 have two common routes, the next 6 have one common and one uncommon route, and the last 6 need a rare input on both. T is the sum in each route, and R follows from it.

|ID|Kind|D|Print size, mm|Route A|Route B|
|---|---|---|---|---|---|
|battery-cover|replacement|1|70×40×12|PLA 12+1, 0|PLA 8+1, 0, clear acrylic|
|blind-wand|replacement|1|180×14×14|PLA 14+1, 0|PLA 8+1, 0, copper wire|
|cable-comb|bracket|1|80×20×15|PLA 6+1, 0|PLA 4+1, 0, copper wire|
|card-case|case|1|95×65×12|PLA 22+1, 0|PLA 14+1, 0, polyester knit|
|coat-hook|bracket|1|60×40×70|PLA 15+1, 0|PLA 9+1, 0, mild steel strip|
|coin-tube|case|1|32×32×90|PLA 19+1, 0|PLA 12+1, 0, clear acrylic|
|drawer-pull|replacement|1|110×30×28|PLA 17+3, 1|PLA 10+3, 1, mild steel strip|
|goose-whistle|toy|1|50×25×30|PLA 9+1, 0|PLA 6+1, 0, plain cotton|
|ring-flyer|toy|1|200×200×8|PLA 24+1, 0|PLA 15+1, 0, polyester knit|
|shelf-corner|bracket|1|80×80×40|PLA 27+3, 1|PLA 16+3, 1, mild steel strip|
|spinning-top|toy|1|45×45×50|PLA 11+1, 0|PLA 7+1, 0, mild steel strip|
|stove-knob|replacement|1|45×45×30|PLA 16+3, 1|PLA 11+3, 1, mild steel strip|
|bike-light-mount|bracket|2|60×45×50|PLA 26+4, 2|PLA 18+4, 2, plain cotton|
|closet-roller|replacement|2|50×35×30|PLA 18+2, 1|PLA 12+2, 1, mild steel strip|
|glasses-case|case|2|165×65×45|PLA 54+6, 2|PLA 36+6, 2, polyester knit|
|marble-run|toy|2|180×120×110|PLA 72+8, 3|PLA 48+8, 3, pine plywood|
|phone-stand|bracket|2|90×80×100|PLA 40+5, 1|PLA 26+4, 1, pine plywood|
|remote-cover|replacement|2|160×45×15|PLA 29+3, 1|PLA 20+3, 1, clear acrylic|
|vacuum-latch|replacement|2|70×35×30|PLA 21+4, 2|PETG 17+3, 1|
|camera-mount|bracket|3|90×70×80|PLA 62+10, 3|PETG 46+8, 2|
|controller-case|case|3|170×120×60|PLA 88+12, 2|PETG 70+10, 2|
|laptop-hinge|replacement|3|90×40×25|PLA 34+8, 3, mild steel strip|PETG 26+6, 2, aluminium strip|
|robot-figure|toy|3|90×60×160|PLA 96+24, 4|PLA 60+14, 3, birch plywood|
|tablet-mount|bracket|3|200×150×90|PLA 118+17, 3|PETG 92+13, 2|
|bumper-case|case|4|160×80×15|TPU 45+10, 2|PLA 30+10, 2, white oak plywood|
|crawler-toy|toy|4|180×120×80|TPU 120+20, 4|PLA 130+25, 4, precision gearmotor|
|drone-guard|case|4|220×220×40|TPU 64+16, 4|PLA 48+14, 4, white oak plywood|
|sensor-bracket|bracket|4|120×80×70|PETG 58+12, 3, distance sensor|PLA 66+14, 3, mild steel strip, distance sensor|
|instrument-case|case|5|240×180×90|TPU 180+40, 4|PLA 150+30, 4, white oak plywood|
|walking-beast|toy|5|220×160×150|PLA 220+60, 4, precision gearmotor|TPU 160+50, 4, micro gearmotor|

### What the results do

Left click with the finished part in hand starts one stroke with contact at 0.50 s, and the target must be within 1.2 m and in clear view. Q is the part's quality from crafting. Each completed use costs one use point, as crafting specifies, except where a rule below says the part is installed.

- **Brackets** are installed on a wall, shelf, desk, bicycle or vehicle surface. They hold one object up to 0.05 × Q kg for difficulty 1, and 0.10 × Q kg for higher difficulties. At Q = 100 those limits are 5 and 10 kg. An object exactly at the limit holds. A heavier one snaps the bracket after 0.50 s and both fall. The cable comb holds up to 6 cables, the coat hook a garment or bag, the shelf corner a shelf board, and each stand or mount the object in its name.
- **Cases** hold or wrap one matching object. They take damage in place of it: each blow or fall removes 10 use points from the case, and at 0 the case cracks and the object takes later damage itself. The card case holds 6 cards, the coin tube 25 one-dollar coins, the bumper case one phone, the instrument case one instrument up to 180 × 120 × 60 mm, and the others one object of their name.
- **Toys** act. The goose whistle makes one honk. The game has no geese yet, so the later animals item must make those within 25 m turn toward it for 2 s. The ring flyer glides 12 to 20 m as Q goes from 25 to 100. The spinning top spins on a flat surface for 10 to 40 s over the same range. The marble run carries a marble through in 4 s. The robot figure is posed with each click through 5 poses. The crawler toy drives at 0.6 m/s for 60 s on a surface up to 20 degrees. The walking beast walks at 0.4 m/s for 60 s. The ranges are linear in Q.
- **Replacements** repair one matching broken object and are used up. At contact the target's broken part is replaced and its fault clears. No game object registers such a fault yet, so today only the fixture's test stove can be repaired.

All numbers in this list are chosen.

## States and edge cases

### Printer states

A printer is in exactly one state: idle, held for a number, setting up, running, paused, finished, dirty, out of service or closed. A cancelled setup returns to idle or held. Running goes to finished on success, dirty on failure or stop, and paused on power loss. Collecting or clearing returns the printer to idle. A closed printer can still hold a running, finished or dirty job.

### Interruptions

- **The player leaves.** The run continues, also when the room is streamed out or the player is detained. It uses active simulation time. Sleep skips, fast travel and suspended play add nothing, as crafting requires. The line and resident jobs use the same clock.
- **Power fails.** The screen goes dark and progress holds. When power returns the run continues from the same layer. The part keeps a visible 0.3 mm line at that height, which is chosen.
- **The door is opened or the printer is bumped.** Neither stops the print. Register each printer with damage-model's `registerPart` as a `fixture`. When a `subscribe` batch reports that part as `broken`, put the printer out of service and end its job as a stop.
- **The printer is destroyed.** End the run once, return whatever is still usable, issue no part and give no practice. The destruction owner makes the debris. Anyone holding that printer's number goes back to the front of the line with a new 120 s.
- **A finished part is taken by someone else.** Inventory's `take` keeps the title with the owner, but only crafting, as the part's producer, can call it. Until crafting offers a `take`, refuse the press on another person's part. A resident never takes the player's part. If a part waits 120 s while others hold numbers, the attendant moves it to the pickup shelf and frees the printer. That move is a crafting commit in the owner's name, through the `shelve` hook.
- **A failed print is left.** After 120 s the attendant clears it, during opening hours only. At home it stays until someone clears it.
- **The room closes.** Numbers are cancelled with one notice. Running jobs finish. The pickup shelf opens only on open and pickup days. On 18 December 2026 only collection is allowed. From 19 December until 13 January 2027 both are refused.
- **Two people press at once.** The lower actor ID wins at the same instant, as in crafting. The other gets a refusal and loses nothing.
- **A part with supports changes hands.** The support count stays with the object.

### Loading and saving

Save this item's seed, printer states, pending start records, failure integers, support counts by unit ID, held numbers, order records and the resident stream position. Inventory saves the spools. Register the stations again at every start, because crafting keeps them in memory only. On reload a running print continues from its saved progress with no wall time added. A reload during a stroke before contact returns to the earlier state, and the pending record recalls its charge. Reject invalid grams, progress, numbers or results and keep the last valid record.

If a part model fails to load, the job continues and the plate shows the plain solid of the same print size with layer lines. Try again once after 5 s (chosen to ride out a short network fault). Swap a model in only for the job that asked for it. An error thrown in this item's setup stops every feature and the map, so setup must not wait for models or for services that are not built.

### Contact between bodies

A snapped support falls as up to 3 small pieces with the hand's velocity plus 0.5 m/s downward (chosen so they land near the feet). They collide with the ground only and never push the player or a resident. Keep at most 40 pieces per room and remove the oldest unseen one first. A finished part is an ordinary body with its listed mass. When thrown it follows inventory's thrown object rules. The printer is fixed to its bench and solid.

### Time, weather and season

Weather and season change nothing about a print. Term dates change only demand and access.

## Interfaces

### What this item provides

Put code in `src/things/3d-printing/`, Blender sources in `tools/things/3d-printing/` and exports in `public/assets/things/3d-printing/`. No code in `src/` or script in `tools/` mentions 3D printers or filament, so this item replaces nothing. The `printRoom` in `src/city-court-services.ts` is an unrelated paper print and parcel shop at University Shops Plaza. Leave it alone. Every call below throws on an unknown printer, room, state, event or filter key.

- `registerPrinter({id, station, level, bed, holder, place, source, pose})` and `updatePrinter(id, state)`. Campus-maker-spaces, home-workshops, innovation-arena and hobby-makerspace-crafts call these. Reject a duplicate ID with different values and accept an identical repeat.
- `printer(id)` returns state, job, progress, layer, layers, seconds left, spool grams and holder number. It never returns the draw. It returns the failure appearance only from f onward.
- `room(id)` returns printers in use, the waiting numbers, the hold and the expected wait. `takeNumber(actor, room)` and `leaveLine(actor, room)` change the line.
- `order(actor, desk, route, serial)`, `orders(actor)` and `collectOrder(actor, id)` run the desk.
- `supports(unit)` returns the pieces left. Any item that uses a printed part must treat a count above 0 as unfinished.
- `subscribe(filter, listener)` publishes loaded, started, layer at each tenth of progress, paused, resumed, failing, finished, collected, cleared, snapped, held, lapsed, ordered and ready. Events have increasing sequence numbers and are published once, from this item's own update and never inside another service's event.
- `registerModel(resultId, loader)` accepts a print shape from another item. Prototype-gadgets uses it for printed housings and reads `supports` before fitting them. Hobby-makerspace-crafts reads `finished` and `collected`.

### What this item uses

The feature host has no optional requirements. List in `requires` only built features: crafting-system, inventory-and-ownership, interaction-arbitration, economy, game-clock, audio-system, damage-model, save-state, level-of-detail and performance-budget. Unbuilt items register into this one later.

- **Crafting-system** supplies `registerMaterials`, `registerRecipes`, `registerStations`, `registerActor`, `supply`, `preview`, `start`, `cancel`, `job`, `practice`, `collect`, `waiting` and `subscribe`. Machine jobs and supplied runs, from crafting's own milestone 2, must exist before this item's milestone 1 begins.
- **New crafting hooks.** None exists today. Each milestone here adds the ones it names, inside crafting-system:
  - Milestone 1: `recall(id, cause)` retires an unused unit that crafting issued. Crafting-materials must offer the same call for its filament units. A station's `ownOffers: false` turns off crafting's own E offers there.
  - Milestone 2: `stationOutcome(jobId)` tells only the owning station, after setup contact, whether the draw failed. It must not appear in `job`, `preview` or events. `failNow(jobId)` commits an already failed draw early. `registerUse(action, handler)` is needed here because inventory sends every press with a crafted product to crafting, which accepts only `stir`. Register `snap` first and check it before any other action.
  - Milestone 3: the use actions `mount`, `case`, `toy` and `replace`, and `routeMass`. `stir` keeps working unchanged.
  - Milestone 4: `shelve(id, place)`.
  - Milestone 5: `beneficiary` in the plan and a fixed `skill` on a registered actor.
- **Charge materials.** Crafting gives each material ID one set of properties and requires the kind to equal the ID. Register three with `registerMaterials`: `filament-charge-pla`, `filament-charge-petg` and `filament-charge-tpu-95a`, all with form `filament-charge`.
- **Crafting-materials** will supply the filament units with polymer, grams and diameter. It has no code, so milestone 1 can load only spools issued by the fixture. Loading a catalogue unit becomes reachable when that item ships.
- **Inventory** supplies `issue`, `update` and `retire` for `print-spool` only.
- **Makerspace-equipment** supplies the printer model with named parts: `bed`, `gantry`, `head`, `door`, `screen`, `holder`, `lamp` and `nozzle_tip`, and its running sound with a start, a gain and a stop. This item sets part positions and decides when the sound runs. Until then, only the QA fixture has plain test printers with the same part names.
- **Campus-maker-spaces** supplies room E5-2002, its access and the printer poses. **Home-workshops** supplies the household assignment. Until each exists, keep the site as an unloaded record that the service and the checks can read.
- **Audio-system** plays the snap, the pop and the two finishing beeps through `register`. Only the nearest 6 running printers have their own voice, and the rest share one room bed, because the system allows 48 voices in total.
- **Economy** supplies `registerPrices`, `quote`, `settle`, `refund` and `open`.
- **Notices** use `city.notify` and the wall screen, and each is kept in this item's record. Messaging-backend carries only fixed topics between phone contacts, and a business is not a contact, so a print room message needs a later sender there.
- **Game-clock** supplies the date, closed days and term phase. **Level-of-detail** and **performance-budget** own switching and accounting.
- **Repairs.** This item provides `registerFault(target, resultId, clear)`. The item that owns a broken object calls it. With no registered fault, refuse the use with "Nothing here needs this" and keep the part.

## Coverage

- **Campus print room, E5-2002, Waterloo.** 35 printers: 18 + 12 = 30 self-serve and 5 order-only, one wall screen, one desk and one pickup shelf. The current E5 model has no room 2002. Register the records against building E5, level 2 and room 2002, and let campus-maker-spaces give the poses.
- **Waterloo Public Library, Eastside Branch.** 1 printer of level 2, by reservation.
- **Kwartzlab, Kitchener.** The count is unpublished. Use 2 printers of level 2, labelled inferred. Visitors use them on Tuesdays from 19:00 to 22:00 and members at any time.
- **Innovation Arena, Kitchener.** The count is unpublished. Use 4 printers of level 2, labelled inferred. That item owns access.
- **Kitchener Public Library.** 0 printers while printing is paused.
- **Homes in both cities.** 2 in every 100 households own one level 1 printer, which is chosen. Home-workshops makes the draw per household ID and places the printer. A household printer uses PLA from a 400 g spool.

The named sites total 35 + 1 + 2 + 4 = 42 printers. Of these 6 are inferred. Every record carries its source and source date.

## Art direction

Makerspace-equipment owns the look of the printers. This item owns the part, supports, failed shapes, nozzle strand, coil, printer screen text and wall screen.

**Shape.** Model each part at its listed size with the holes, ribs, rounded corners and screw seats its job needs. Edges on the plate are square with a 0.3 mm flare, and other edges have a 0.5 to 1 mm radius. Supports are separate tree shapes with trunks 4 to 8 mm wide and tips 0.6 mm wide. A part cut by its current layer shows a wall 1.2 mm thick and a honeycomb filling with 6 mm cells. These dimensions are chosen.

**Surface.** Use the `plastics` family of the material library. Black is #1d1f21, grey is #8c9094 and white is #e9e9e4, all chosen. Roughness is 0.45 on walls and 0.30 on the face that touched the plate. Fine horizontal lines come from the normal map at the true 0.20 mm spacing. Below one pixel, blend them into roughness to prevent shimmer. Rough prints also have stray hairs 0.2 mm wide.

**Growing.** Load one finished mesh for each part and hide what lies above the current height in the material. Draw the cut face from the back faces with the honeycomb pattern. Shadows use the same cut.

**Text.** Printer screens show the state, layer, time left, grams and the owner's number. They use 6 mm type on 110 × 62 mm glass, readable from 1.5 m. The wall screen is 1.80 × 1.01 m with 45 mm type in 12 rows. Text is emissive and dims to 40 percent at night. No printer or software maker's name or logo appears anywhere.

**Sound.** The snap is one dry crack of 0.12 s. The pop is a softer flex and click of 0.25 s. The end signal is two beeps of 0.10 s, 0.20 s apart. These lengths are chosen. Use four crack recordings.

**Detail with distance.** Use the level-of-detail owner. The full part has at most 6,000 triangles, with 2,000 and 500 below that. [Level-of-detail](level-of-detail.md) sets how little a reduced version may differ, as check 14 states. If parts in one `batch` choose different levels, the whole batch draws at full detail, so give each printer its own batch.

**Budget.** These ceilings are chosen from the counts below and exclude the printers and the room. Nothing has been measured. Milestone 6 must first measure the empty room on the target computer.

- For each printer: 6,000 triangles for the part, 1,000 for supports or tangle, 1,500 for the coil, 100 for the strand and 2 for the screen. The total is 8,602.
- For 35 printers in one view: 35 × 8,602 = 301,070 triangles. The wall screen adds 200, giving 301,270.
- Draw calls in the colour pass: 1 for each part and 1 for its supports, so 35 × 2 = 70. Coils, strands and screens are instanced in 1 call each, and the wall screen takes 1. The total is 70 + 3 + 1 = 74.
- One shadow pass may add the parts and supports again: 70 calls and 35 × 7,000 = 245,000 triangles.
- The shared plastic maps are three 1024 × 1024 images (colour, normal, packed roughness) at 1 byte per pixel. With mipmaps they take 3 × 1.33 = 4.0 MB.
- The screens share one 2048 × 1024 image with 8 × 7 = 56 tiles of 256 × 144 pixels. It stays uncompressed at 2048 × 1024 × 4 bytes = 8 MB without mipmaps. Redraw a tile at most once per second and at most 4 tiles per frame. The wall screen uses its own 1024 × 576 image of 2.25 MB.
- The texture total is 4.0 + 8.0 + 2.25 = 14.25 MB at any number of printers up to 56.
- Exported models for all 30 results are at most 6 MB to download. Load only those in the current room.

**Reference.** The approved set has no printer or plastic object. Render parts beside the approved Arts Quad bench from [art-reference-set](art-reference-set.md) for finish, and beside the approved adult for size.

## Milestones

```json
[
  {"title": "Print one part layer by layer", "goal": "Register one test printer as a crafting station with a personal spool, start a shelf corner with one stroke and watch it grow to its full height over 90 s, including pause, reload, cancel and shortage."},
  {"title": "Collect, snap supports and handle failed prints", "goal": "Take a finished shelf corner or robot figure off the plate, break its supports one press at a time, show the four failures from their exact progress and clear the plate."},
  {"title": "Print and use all thirty results", "goal": "Add both routes, the model and the working use of all 8 brackets, 7 cases, 7 toys and 8 replacements, with every total and run matching the table and the run formula."},
  {"title": "Share the campus print room", "goal": "Run 30 self-serve printers with resident demand, visible jobs, numbered turns, a 120 s hold, notices, attendant clearing and closing hours."},
  {"title": "Order at the desk and pay by the gram", "goal": "Add the 5 order-only printers, staff jobs, one free reprint, pickup, campus prices and refunds, and the library's flat price and time limit."},
  {"title": "Cover both cities within budget", "goal": "Register every named site and household printer in Waterloo and Kitchener with its source, and pass the full-room cost and reduced detail comparisons."}
]
```

## Acceptance checks

These checks were worked out from the specs and code. None has been run.

**Common setup.** Milestone 1 provides `node tools/things/3d-printing/check.mjs MILESTONE OUTPUT_FOLDER`, using `registerCapture` from `src/things/capture-harness/thing.ts` under the ID `3d-printing`. Start loopback Chrome with `?qa` at 960 × 540 pixels, scale 1 and muted output. Each case sets `seed: 12345`, a Clear `sky` and `when: 2026-10-21T14:00:00-04:00`, which is 1792605600000 ms, a Wednesday in the clock's `classes` phase. Replacing `Date.now` alone does not set the game date. Wait for `walk.things.ready` and the gate `3d-printing/ready`.

The test stage exists only in the fixture and is delivered by milestone 1. It is an open area of Warrior Field, 12 m east to west and 10 m north to south, because the player always stands on the height that `physics.ts` returns, never on an added floor. Its centre is east −674.0, south −463.8. In `ground.bin` the whole area is level at 16.24 m, and `campus.json` has no building, tree, prop or street within 20 m. Positions below are local to that centre, with south positive. The fixture adds benches and printers with their colliders to `ctx.physics.outdoor`. `rooms.active` is undefined there. The harness puts the player in place with `walk.go`, so the normal view is `walk.go(-673.75, -462.725, 1.54, 0.14)`. After a reload the fixture is applied again before the save is read. Benches are 0.90 m high and printers face east. Printer A is centred at east −0.50, south 1.075. Milestone 4 fills five rows of 7 printers at a 0.55 m pitch, two rows at east −4.50, two at −2.50 and one at −0.50. Rows start 0.80 m either side of the middle aisle, and the last row is on the south side. A row is 7 × 0.55 = 3.85 m long and ends at 4.65 m, inside the 5.00 m half width. The wall screen stands on a test panel at east −6.0, 1.8 m high. The desk is at east 3.0, south −4.0.

- **Normal view:** player feet at (0.25, 0, 1.075), yaw 1.54 rad, pitch 0.14 rad, facing west toward printer A. The following camera's 4.85 m arm puts it about 4.80 m behind the feet, near east 5.05.
- **Aisle view:** the same angles with the feet at (5.20, 0, 0).
- **Wide view:** a separate camera at (5.60, 2.70, 4.60) looking at (−2.50, 1.00, 0), vertical field 76 degrees.
- **Close view:** a separate camera at (0.25, 1.45, 0.30) looking at (−0.50, 1.15, 1.075), vertical field 40 degrees. It stands 1.12 m away in the aisle, to one side of the player.

Separate cameras never change the player's aim. Capture the normal and wide views at the start and end of every check. Advance simulation time in 0.01 s steps under the fixture's control, splitting at exact requested times. Hold all other residents still. The fixture's controls are `reset`, `place`, `advance`, `draw(n)`, `appearance(v, w)`, `power`, `clock`, `demand`, `finishAt`, `cash`, `fault`, `reload` and `inspect`. Unless stated, printer A is level 2 and idle, the player has 0 printing points, empty hands and an owned 400 g black PLA spool already on the holder, and the draw is forced to 50. Time 0 is the start press.

1. Milestone 1, normal view. Choose shelf-corner route A at 0 s. Before the press the plate is empty. Expect peak at 0.35 s, contact and commit at 0.50 s and running at 0.60 s. T is 27 + 3 = 30 g, so R = 3 × 30 = 90 s and the spool ends at 400 − 30 = 370 g. In the close view at 45.60 s, p = 45 / 90 = 0.5, the visible height is 0.5 × 40 = 20 mm, the screen reads "Layer 101 of 200" and "0:45", and nothing solid exists above 20 mm except the nozzle. At 90.60 s expect finished, height 40 mm, layer 200 and one completed job. The wide view shows growth.
2. Milestone 1, normal view, edge case. Repeat check 1 and walk away to the aisle view at 0.70 s. Cut the power at 45.60 s, advance 50 s, reload, and restore the power. Expect layer 101 and 20 mm throughout the pause and after the reload, and a spool of 370 g once. Advance 45 s more and expect one finished part, since 45 + 45 = 90 s of run. Separately hold the part's model until after a cancel and a new job, then release it. Expect the late model to be discarded.
3. Milestone 1, normal view, edge case. Set the spool to 29 g. The start is refused with "Needs 30 g, 29 g left" and the spool stays at 29 g. Set 30 g and expect acceptance, a drawn bare reel and no `print-spool` unit. Reset to 400 g, press start and jump at 0.49 s. Expect begin and cancel, 400 g and no charge unit. Reset, start, and stop at 45.60 s with the draw forced to 50. Used filament is ceil(30 × 0.5) = 15 g, so the spool holds 370 + 15 = 385 g, practice stays 0 and a 20 mm stub is on the plate.
4. Milestone 2, normal view. Print and collect a robot figure by route A. T is 96 + 24 = 120 g and R is 360 s. It needs level 2. With D = 3 and B = 0, F = 30 and a draw of 50 succeeds. Q = 50 − 15 = 35, a rough part. Press E at 361.00 s and expect the part in the hand at 361.50 s and an idle printer. Then press left click at 0, 0.70, 1.40 and 2.10 s on a new clock. Expect a snap at 0.50, 1.20, 1.90 and 2.60 s, the count going 4, 3, 2, 1, 0, and white marks at the four breaks. Repeat one press and hit the player at 0.49 s. Expect no change in the count.
5. Milestone 2, close view. Start a shelf corner on the level 2 printer, where D = 1 and B = 1 give F = 10 − 5 = 5 percent. Force draw 4 and appearance v = 0, w = 99. The failure is at f = 0.02 + 0.08 × 99 / 99 = 0.10, which is 0.60 + 9 = 9.60 s. The part looks right at 9.59 s and has lifted and slid at 9.61 s. Let it run and expect failure at 90.60 s, 1 practice point, 30 g used and a dirty plate. A new start is refused until E clears it. Draw 5 succeeds with Q = 50 + 5 − 5 = 50. Before 9.60 s no value from `job`, `preview`, `printer` or an event may reveal the failure.
6. Milestone 2, close view. Force draw 4 and in turn v = 39, 40, 69, 70, 89, 90 and 99 with w = 0. Expect lifted corner, bird's nest, bird's nest, layer shift, layer shift, clog and clog, at f = 0.02, 0.20, 0.20, 0.20, 0.20, 0.10 and 0.10. At 90 s these are 1.8, 18, 18, 18, 18, 9 and 9 s into the run. For v = 40 stop at p = 0.5. Expect 1 point, 385 g left and no second result at 90.60 s. In the wide view a nest can be told from a good part.
7. Milestone 3, normal view. The driver prints every result by both routes, which is 30 × 2 = 60 runs, with draw 99, 100 points and spools and inserts supplied by the fixture. Compare each T with the table's sum and each run with max(45, 3T). Expect 60 successes, a smallest run of 45 s, a largest of 840 s and counts by kind of 8, 7, 7 and 8. Check that the first 18 have two common routes, the next 6 one, and the last 6 a rare input on both. Capture each result in the hand and on a bench in the wide view.
8. Milestone 3, normal view. Use one result of each action on a test target 1.0 m away, with Q set to 100 and no supports. A shelf corner holds 0.05 × 100 = 5 kg and falls 0.50 s after 5.1 kg is placed on it. A bumper case takes 10 falls and cracks on the tenth, since 10 × 10 = 100. A robot figure shows 5 poses. A stove knob repairs a broken test stove and is used up. Pressing with a stove knob at a sound stove is refused and keeps it. Repeat the robot figure with 1 support left and expect a snap with no pose change. Stand a glass pane with a collider between the player and the stove and expect a refusal.
9. Milestone 4, aisle view and wide view. Set ordinary demand at 14:00. Expect W = round(30 × 1.10 × 1.0) = 33, so 30 printers are in use and 3 residents wait. The player takes a number and is fourth. With `finishAt`, end four resident prints at 10, 20, 30 and 40 s and all others after 600 s. With 20 s to collect, printers become free at 30, 40, 50 and 60 s. The first three go to the residents in order. The fourth is held for the player from 60 s with one notice in this item's record. A start press at 179.99 s is accepted.
10. Milestone 4, aisle view, edge case. Repeat check 9 without a start press. The hold lapses at 60 + 120 = 180 s with one notice, and the next number, or anyone if there is none, may use the printer. Then run one case per date, each with its own `when`. On 17 December 2026 at 16:59:00 try a 90 s print, which is refused because it would end at 17:00:30. A 45 s print is accepted and ends in time. On 18 December at 12:00 collection is accepted and a start is refused. On 19 December both are refused. On 13 January 2027 at 09:00 a start is accepted.
11. Milestone 5, player at the desk at (3.0, 0, −3.0) facing north. Clear earlier orders, open the seller's till as `world` and pay in cash from the player's opening 4500 cents. Order a robot figure by route A. The price is 120 × 6 = 720 cents, 814 with tax and 815 in cash. With skill 8 and surplus 1, F = 30 − 32 − 5 gives 0 and Q = 50 + 40 + 5 − 15 = 80. Expect one ready notice 360.60 s after the desk's start, no supports and 0 practice for the player. Then order the walking beast by route A with a precision gearmotor that the fixture supplies through crafting with a `convert` grant. Force draw 12, and force 13 only after the first run ends, because crafting's test control holds one value. F is 50 − 32 − 5 = 13, so the first fails and the second succeeds. Expect one charge of 280 × 6 = 1680 cents, 1898 with tax and 1900 in cash, leaving 4500 − 815 − 1900 = 1785. Expect two runs of 840 s, one motor used in total and one ready notice. Capture the wide view while each order prints.
12. Milestone 5, normal view, edge case. Print a shelf corner from a campus spool and stop it at p = 0.5. In cash, 30 × 6 = 180 cents becomes 203 with tax and 205 paid. The 15 g used costs 90, or 102 with tax and 100 in cash, so expect a refund of 205 − 100 = 105. Fail another and expect no refund. Switch printer A to the library rules with closing at 20:00. A shelf corner costs 200 cents and is accepted at 19:28:30, because 90 s later is exactly 19:30:00. It is refused at 19:28:31. A phone stand by route A needs 135 s and is refused for exceeding 120 s.
13. Milestone 6, wide view. Place full-detail good prints at p = 1 in all 35 printers using the walking beast. Read `walk.info()` directly after rendering, with this item's meshes shown and then hidden, at the same pose. It adds up every pass, so first turn off this item's shadow casting and leave its meshes out of the occlusion pass. The difference must then be at most 74 draw calls and 301,270 triangles. With shadows on, one shadow pass may add 70 calls and 245,000 triangles. `walk.info()` counts textures but not their size, so add up this item's own texture list, at most 14.25 MB. The harness replaces `performance.now`, so time outside it, in a plain `?qa` page: 5 batches of 1,000 updates of all 35 printers. The median batch must take at most 200 ms, which is 0.2 ms per update, chosen as about 1 percent of a 16.7 ms frame and not yet measured. Repeat in the aisle view.
14. Milestone 6, wide view, aisle view and close view. For each of the 30 results at p = 0.5 and p = 1, render the automatic detail and forced full detail from the same frozen pose. No pixel may differ by more than 1 of 255 in any channel and coverage must match. Repeat 0.1 m either side of each switching distance.
15. Milestone 6, normal view at printer A and wide view, edge case. The driver lists every registered printer. Expect 35 for the campus room, 1 for the Eastside Branch, 2 for Kwartzlab, 4 for the Innovation Arena and 0 for Kitchener Public Library, totalling 42, with 6 marked inferred. Register everything twice and expect the same 42. For homes, compare each registered household ID with home-workshops' own assignment and expect an exact match. If that service is absent, report the homes as not placed. Unload a Kitchener printer during a print, advance to its end while the test room is visible, and expect exactly one finished part in its record. If campus-maker-spaces has no room E5-2002 yet, report that site as registered without poses.

## Out of scope

- Printer models, their running sound and the other workshop machines belong to makerspace-equipment.
- Room E5-2002, its furniture, cards and opening of doors belong to campus-maker-spaces and building-access-and-locks. The Kitchener hardware space belongs to innovation-arena.
- Which households own tools belongs to home-workshops, and the draw, quality and practice to crafting-system.
- Wiring inside a print belongs to electronics-bench, strange devices to prototype-gadgets and laser cutting to laser-cutting-and-cnc.
- Resin printers, colour changes and outside shapes. Guns and gun parts are never printable.
