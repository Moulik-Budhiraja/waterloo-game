# Pharmacy interiors

## Summary

Every pharmacy in Waterloo and Kitchener gets a working dispensary that stands 0.15 m above the shop floor, so the pharmacist looks out over the shelves. Residents and the player queue at the counter, hand in a slip, wait and leave with a bag from a numbered bin. A lowered window with side screens gives one person at a time a private talk with the pharmacist. The large drugstores add cosmetics, over-the-counter aisles, one aisle that changes with the season, a photo centre and two front checkouts. The three pharmacies already in the game keep their rooms and signs, and staff can walk behind their counters for the first time. Later jobs and the night burglary use the same counters, gates, bins and safe.

## References

I checked these sources on 31 December 2026, Waterloo time. Undated pages take that date.

- [OpenStreetMap](https://wiki.openstreetmap.org/wiki/Key:shop) supplies the branches. I ran the query under Coverage against data stamped 1 January 2027 01:12 UTC. Use it for names, positions and hours.
- [Ontario Regulation 264/16](https://www.ontario.ca/laws/regulation/160264), consolidated 1 January 2026, sells Schedule I drugs from the dispensary only, Schedule II from the dispensary or an area closed to the public, and Schedule III from open shelves while a pharmacist is available. It also requires privacy.
- The Ontario College of Pharmacists' [schedule summary](https://ocpinfo.com/pharmacy-professionals/expanded-scope-of-practice/injection-and-inhalation/) puts Schedule III shelves "within 10m/30ft of the dispensary".
- The College's [time-delayed safe page](https://ocpinfo.com/pharmacies/operating-a-community-pharmacy/time-delayed-safes/) asks for a solid metal safe inside the dispensary, fixed to the structure, with a delay of at least five minutes and no override. It asks for 11 × 17 inch signs at public entrances and an 8.5 × 11 inch sign by the dispensary.
- The [Smoke-Free Ontario Act, 2017](https://www.ontario.ca/laws/statute/17s26), section 6(1), bans tobacco and vapour sales in a pharmacy and in a shop that contains one. No variant has a tobacco cabinet.
- [Ontario Regulation 191/11](https://www.ontario.ca/laws/regulation/110191), section 80.41, requires a new service counter a seated person can use. Ottawa's [accessibility standards](https://documents.ottawa.ca/sites/documents/files/documents/accessibility_design_standards_en.pdf), made 3 November 2015, give a top from 730 to 865 mm and knee room 760 mm wide, 480 mm deep and 685 mm high.
- The [July 2026 pharmacy benchmarks](https://neighbourhoodpharmacies.ca/sites/default/files/2026-07/Public%20Benchmarks%20-Business%20Insights%20Pharmacy%20Performance%20Benchmarks%20July%202026%20F2.pdf) give Ontario 19.0 prescriptions a year for each resident. Use that for demand.
- Shoppers Drug Mart's pages for [store 727](https://www.shoppersdrugmart.ca/en/store-locator/store/727) and [store 1440](https://www.shoppersdrugmart.ca/en/stores/1440-shoppers-drug-mart-laurelwood-commons/) list passport photos at both, a post office at 727 and a beauty department at 1440.
- Kodak's [G20 kiosk sheet](https://business.kodakmoments.com/sites/default/files/wysiwyg/retailers/KodakMoments_KioskG20_SellSheet_LTR_EN.pdf), made 2 August 2023, gives an order station 522 × 533 × 385 mm.
- Canada's [passport photo rules](https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-passports/photos.html) ask for a 50 × 70 mm print, a face 31 to 36 mm from chin to crown and a plain white or light background.
- [Campus Pharmasave](https://www.pharmasavecampus.com/team.html) lists consultations and flu shots. Its photo page guided the [current room](../../REFERENCES.md), and I could not open those images. I found no source for the floor height behind any local counter, so the raised floor is inferred everywhere.

## Player experience

I walk into Campus Pharmasave and see the counter across the shop. The pharmacist stands a little higher than I do and can see me over the shelves. The customer ahead says a name, and the assistant walks back to a wall of numbered bins, pulls a paper bag and sets it on the ledge. The customer taps a card, takes the bag and goes. I can do the same. If I only have a slip I lay it on the sheet, hear how long it will take and sit or browse.

At the end of the counter is a lower window with a screen on each side. Someone in a wheelchair can roll right up to it. The pharmacist sits there to explain a medicine, and the words are for that customer only. Beside it is a half gate for staff, with a step up behind it. My hand rattles the latch and it stays shut.

In a large drugstore the beauty department is lit at the front on my right. Long aisles run back toward the dispensary under numbered signs, with cough and cold, pain and allergy nearest the pharmacist. One aisle is full of pumpkins in October and lunch boxes in August. On the left I can print my photos or stand for a passport picture.

A good pharmacy reads at a glance. The counter is the brightest and highest thing at the back, the medicine behind it is out of reach, and the queue never blocks an aisle. A bad one has shelves of toiletries behind the pharmacist where drugs should be, a worker sealed into a counter, a glass panel hanging in the air, a seasonal aisle that never changes, or books on the shelves. The current rooms have all of those faults.

## Behaviour and numbers

Every number without a source is chosen, for clear shapes, working clearances or a readable pace. Use metres in rooms and millimetres for width × height × depth of equipment. Times are advancing simulation seconds unless a rule says game minutes.

### Pick the variant

Read the branch from tenancy. Use the **full drugstore** for Shoppers Drug Mart and Rexall branches, the **department** for a pharmacy inside another retailer, and the **community pharmacy** for everything else. Dated evidence about a branch overrides these defaults. Let S be the public floor area in square metres, measured after the staff side is taken out.

Public floor S | Front tills | Seasonal goods | Cosmetics | Private talk
--- | --- | --- | --- | ---
below 150 | 0, the dispensary till serves | one 0.90 m end cap | one 0.90 m bay | window
150 to below 300 | 1 | one double run | one 3.60 m wall run | window
300 to below 600 | 1 | one double run | one 3.60 m wall run | window and room
600 and above | 2 | one aisle, both faces | three aisles and four glass cases | window and room

At 149.9, 150, 299.9, 300, 599.9 and 600 m² that gives rows one, two, two, three, three and four. A department takes the host's tills, seasonal goods and cosmetics and adds none. Fit a photo centre when S is at least 600 or when a dated source lists photo service. Fit a postal counter only with dated evidence. Never add a till, photo centre, postal counter or consultation room to an existing authored room without evidence.

Let W be the clear width of the dispensary wall in metres, less 0.90 m when the staff gate stands in it. Fit n = min(8, floor(W ÷ 1.50)) counter modules. W of 1.49, 1.50, 2.99, 3.00, 11.99 and 12.00 gives 0, 1, 1, 2, 7 and 8. With n = 0 the fit fails and is reported. With n = 1 one module takes slips, hands out bags and has a fold-down seated shelf. With n of 2 or 3 use a consultation window and a shared intake and collection module. From n = 4 give each its own module. Fill the rest with plain modules.

### The raised dispensary

Raise the staff floor by 0.150 m. This is chosen. It is under the [player's 0.20 m step limit](../../src/things/player-controller/support.ts), so a person walks up without jumping, and it suits both sides of the counter:

- The main counter top is 1.060 m above the shop floor and 1.060 − 0.150 = 0.910 m above the staff floor.
- The consultation shelf is 0.860 m above the shop floor, inside the 0.730 to 0.865 m range, and 0.710 m above the staff floor.

It also lets staff watch the shop. In the full drugstore below, a pharmacist with eyes 1.60 m above their feet looks over 1.70 m shelves 6.50 to 27.50 m away at someone 28.10 m away. From the raised floor the last shelf hides what is below 1.75 − 0.05 × 28.10 ÷ 27.50 = 1.699 m, so heads above 1.70 m show. From a flush floor the nearest hides what is below 1.60 + 0.10 × 28.10 ÷ 6.50 = 2.032 m, which is everyone.

Build one solid platform with a 30 mm rounded nosing in a contrasting strip and a hollow footstep sound. It stops at the inner face of the counter. Register it in `Room.decks` before `Interiors.enter` reads that list, so everything shares one height. Keep 2.10 m of headroom above it. If the ceiling gives less, or dated evidence shows a level floor, set the rise to 0 for that branch and keep every other part.

Use a ramp at least 0.90 m wide and 0.150 × 12 = 1.80 m long where the staff side also has a 1.20 m landing at its foot. Otherwise use the single 0.150 m step directly behind the gate. Put a 1.00 m guard on any open side of a ramp.

### Counter modules

Each module is 1.50 m wide and 0.80 m deep. The public side has a ledge 0.20 m deep at 0.760 m, where a bag or a handbag rests. The body behind it is 0.60 m deep with a 40 mm top. Measure a customer's distance from the front of the ledge. Staff stand 0.45 m behind the counter, as Checkouts asks, which is 1.15 m from the middle of the ledge and inside its 1.20 m reach.

- **Plain** holds two drawers and a shelf on the staff side.
- **Intake** has a 320 × 230 mm slip sheet on the top, a pen on a cord and a hung sign reading "Drop off".
- **Collection** has a till socket 400 × 400 mm, a card reader on the public side, a 450 × 350 mm tray on the ledge and a hung sign reading "Pick up".
- **Consultation** has the 0.860 m shelf across its full width. Under it leave knee room 0.760 m wide, 0.480 m deep and 0.685 m high on the public side. Add a side screen at each end, 50 mm thick, 1.80 m high and 0.60 m beyond the front edge. Above the shelf leave a 0.160 m gap for speech and hands, then clear glass from 1.020 to 1.860 m. Put a stool on the staff side only, so a wheelchair fits. Hang a sign reading "Private consultation".

Hang all signs with their lower edge 2.10 m above the floor below them. Put a 0.05 m wide line on the floor 1.50 m in front of the consultation window, and no waiting point inside it.

Talk at the window or in the consultation room is private. Publish a volume that covers the customer's place, the staff stool and 0.60 m around both. A listener outside it hears a murmur and gets no words, subtitle or memory of it. The player always hears their own talk.

### Behind the counter

Line the back wall with 0.90 × 2.10 × 0.45 m bays, or lower ones where a room below says so. Where a platform stops in front of them, stand them on a plinth of the same height.

- **Cabinets** have two closed white fronts, each 0.44 m wide, that slide out 0.40 m on rails in 0.50 s. Each front carries a letter range. A 1.20 m staff aisle leaves 0.80 m to pass an open front. Show a drug pack only when Inventory has a real item there, and never paint one.
- **Collection bins** fill the bay nearest the collection module. Use five rows of three bins, each 280 mm wide, at 0.340 m spacing with the lowest 0.300 m above the raised floor. A bag is 130 × 240 × 80 mm and stands upright. Each bin is 400 mm deep and takes eight, two across and four deep, so a bay holds 15 × 8 = 120. Use one bay, or two in a full drugstore.
- **The time-delay safe** is 500 × 700 × 500 mm of solid steel, bolted through the floor inside the dispensary. It has a keypad, a red and a green lamp, and a door hinged on the left with a 0.46 m leaf.
- **The vaccine fridge** is 600 × 850 × 600 mm with a solid door and a small temperature display. **A hand sink** comes from the plumbing owner and needs a real water point.

A correct code starts a delay of 300 s, the five minutes the College requires. The red lamp counts down in the open. At exactly 300 s the green lamp lights and the door can be opened for 120 s, chosen so a worker who walked away can return, and then locks again. Closing the door locks it at once. Nothing shortens the delay, including a second code, a manager, a robber or a reload. A time skip moves it on by the seconds skipped. The lock has its own battery, so a power cut changes nothing. Print both signs at the College's sizes by each public entrance and the counter.

Put Schedule I and II goods only behind the counter. Put a Schedule III line only on a shelf module whose farthest corner is within 10.00 m, in a straight line on plan, of the nearest point on the dispensary counter front. When no pharmacist is on duty, cover those modules with a printed roller blind and refuse the sale with "Needs a pharmacist". A line with no recorded schedule stays in the back room and on the report.

### The staff gate and the night grille

The gate is a half-height leaf 0.90 m wide from 0.20 to 1.06 m above the floor, so it swings over the 0.150 m step. It weighs 14,000 g. Staff with a grant press E. The hand reaches the latch at 0.300 s, the leaf turns 90 degrees away from them in 0.60 s, and it closes over 0.80 s once the path has been clear for 1.50 s. If a body is in the way, it stops on contact, opens 10 degrees and waits. It never pushes anyone. From the shop side, a person without a grant gets one rattle of the latch and no movement. From the staff side it always opens. Climbing the 1.06 m counter stays possible and counts as trespass.

A dispensary with shorter hours than its store closes alone, and only then needs a grille. Lower one grille for each counter module from a 0.25 m box at the ceiling to the counter top in 3.0 s when the last dispensary worker starts the closing task. If it meets a hand or an object it stops within 20 mm and rises 0.10 m.

### The full drugstore

Use this reference plan for every full drugstore without a surveyed plan, then let ShopLayouts shorten or extend it in whole shelf modules. The inside is 30.00 × 42.00 m with a 3.60 m ceiling. That is 1,260 m², among Shoppers and Rexall buildings of 1,037 to 1,951 m² on the map. Let x run from the left wall for a person walking in, and z from the front wall to the back. In room coordinates u = x − 15.00 and v = 21.00 − z.

Part | x | z
--- | --- | ---
Vestibule, door centred on x = 13.80 | 11.30 to 16.30 | 0 to 2.40
Theft gate posts, 1.36 m apart | 13.12 and 14.48 | 3.60
Till counters, 1.80 × 0.75 m each | 5.70 to 7.50 and 8.10 to 9.90 | 4.65 to 5.40
Staff strip behind the tills | 5.70 to 9.90 | 3.55 to 4.65
Photo bench | 0 to 0.75 | 3.00 to 6.60
Passport panel on the front wall | 2.80 to 4.00 | 0.06
Four glass cases, two by two | 22.80 to 25.20 | 5.00 to 6.10
Front shelf bank, eleven doubles | see below | 9.30 to 18.90
Back shelf bank, eleven doubles | same | 21.30 to 30.90
Left wall, 12 single modules | 0 to 0.45 | 9.30 to 30.90
Right wall, one mirror bay and 15 modules | 29.55 to 30.00 | 3.00 to 30.90
Dispensary counter, 8 modules | 12.00 to 24.00 | 35.70 to 36.50
Preparation island, 0.75 m deep | 14.00 to 22.00 | 37.70 to 38.45
Back wall bays | 12.00 to 24.00 | 40.05 to 40.50
Staff ramp in the back office, gate at its top | 24.00 to 25.80 | 38.80 to 39.70
Consultation room, clear inside | 9.12 to 11.88 | 35.82 to 38.58
Receiving, staff and wash rooms, staff doors at x = 1.50 and 27.00 | 0 to 9.00 and 24.00 to 30.00 | 35.70 to 42.00

Centre the double runs every 2.40 m, five from x = 2.40 to 12.00 and six from 15.60 to 27.60. Each is five 1.80 m modules and two 0.30 m end caps, 9.60 m long. Aisles are 1.50 m wide, except the sixth at 2.70 m, in line with the door, so the dispensary is visible on entry. On a 0.05 m grid, a 1.20 m wide path reaches all 24 aisle halves, the photo bench and the glass cases from the door.

Three people at a till leave a 1.30 m cross aisle behind them, and three at the dispensary leave 2.20 m. Along the back wall eleven bays, two of them for bins, take 9.90 m and the fridge, sink and safe take 1.70 m at the ramp end, 11.60 of the 12.00 m.

From the left, the counter modules are consultation, plain, plain, collection, plain, intake, plain and plain. Collection is centred on x = 17.25, intake on 20.25 and consultation on 12.75. Give intake and collection their own queues. Put four fixed seats against the wall at x = 4.00 to 8.00 and leave a 0.90 m place for a wheelchair beside them.

Number the aisles 1 to 12 from the left, F for the front bank and B for the back. Hang one 0.90 × 0.40 m sign over each at 2.60 m. Put medicine nearest the pharmacist:

- Cosmetics in F10 to F12, skin and hair in F8, F9 and B11.
- Cough and cold, pain, stomach and allergy, and first aid in B6, B7, B8 and B9.
- Vitamins and home health in B1, B2 and B10, foot care and travel in B5.
- Mouth, shaving and washing in B3, B4 and B12.
- Food and drinks in F1 and F6, household in F2 and F3, the season in F4, cards, toys and school in F5 and baby goods in F7.

Of the 220 shelf faces on the doubles, 36 lie within 10.00 m of the counter. Keep Schedule III lines on the 4 × 2 × 2 = 16 of them in aisles B6 to B9, the two modules nearest the dispensary on each side.

The consultation room has a 1.20 × 0.75 m desk, three chairs, a door to the shop and, up the 0.150 m step, one to the dispensary.

### Cosmetics and shelves

Use RetailDisplays hardware throughout. In F10 to F12 use its 28-hook slatwall units in alternate wall modules and shelves elsewhere, under a lit header 0.25 m high. The mirror bay is 0.90 × 1.80 × 0.45 m with a 0.60 × 0.90 m mirror and eight open testers, each tethered by a 0.60 m cord.

ShopStock's pharmacy profile already has everyday lines. Register these invented lines through `registerRange`, so the game names no real brand. Each gives its class, size in millimetres, mass in grams and price in cents, all chosen.

- Stomach relief, 28 tablets: Schedule III, 70 × 110 × 35, 45 g, 1999.
- Cough liquid, 250 mL: Schedule II, 65 × 170 × 65, 330 g, 1799.
- Lip colour: open sale, 20 × 80 × 20, 25 g, 1299.

### The seasonal aisle

The seasonal area always shows one theme. Dates are local, start at 00:00 and run until the next row starts. Easter is the Western date. The windows are chosen to lead each holiday by two weeks or more.

Theme | First day | Lead goods
--- | --- | ---
Fresh start | 2 January | resistance bands, water bottles
Valentine's | 16 January | boxed chocolate, cards
Easter and spring | 15 February | chocolate eggs, baskets
Summer | second day after Easter Sunday | sunscreen, insect spray
Back to school | 15 July | lunch boxes, pencil cases
Hallowe'en | day after Labour Day | treat bags, pumpkin lights
Holidays | 1 November | gift wrap, string lights
Clearance | 26 December | unsold holiday stock

In 2026 Easter Sunday is 5 April and Labour Day is 7 September. From 2 January the rows last 14, 30, 51, 99, 55, 54, 55 and 7 days, 365 in all. Easter falls from 22 March to 25 April, so no row is ever empty.

A person changes the goods. At the first closing time on or after the day before the new theme, a stock worker starts at the end nearest the door and moves one zone at a time. A zone is one module face or one end cap and takes 10 game minutes, half to clear and half to fill. The full drugstore's aisle has 2 × 5 faces and 2 end caps, 12 zones or 120 minutes. A community double run has two faces and its door-side cap, 3 zones, and a small shop has 1. Change the header card with the first zone. Apply the same times off screen and through a time skip. If nobody is working, keep the old goods until someone is.

### The photo centre

Use a bench 3.60 m long, 0.76 m high and 0.75 m deep in two halves. The first has two order kiosks, each 522 × 533 × 385 mm. The staff half has two printers of 360 × 280 × 380 mm, a cutter and a tray for finished orders.

To order prints the player presses E at a kiosk, agrees to share the phone gallery, picks 1 to 40 photos and pays 49 cents each before tax. Printing takes 8 + 3n seconds for n prints: 11 s for 1, 38 s for 10 and 128 s for 40. Each print is a real 100 × 150 mm object in the tray with the player's own picture on it. Without a phone gallery the kiosk reads "Phone transfer unavailable" and sells nothing. Residents use a kiosk for 90 s and collect plain envelopes.

For a passport photo the player asks at the till, pays 1,999 cents and stands on a mark 0.50 m in front of a white panel 1.20 × 2.00 m. The worker stands 1.50 m from the player. A lamp on the camera counts three seconds, then the picture is taken from there at the player's eye height. With h as the height from chin to crown, a 34 mm face on a 70 mm print needs a vertical field of 2 × atan(h × 70 ÷ 34 ÷ 2 ÷ 1.50), or 15.63 degrees at h = 0.200 m and 20.23 at 0.260. Two 50 × 70 mm prints are in the tray 11 s later. Leaving the mark by more than 0.25 m before the picture cancels the order and returns the money.

### Collecting a prescription

One order moves through these steps. The prescription owner decides whether it is valid and who may have it.

1. **Ordered.** A slip or an electronic order reaches the branch. The worker quotes min(60, 15 + 1.5k) game minutes for k orders ahead: 15 for none, 30 for ten and 60 for thirty or more.
2. **Ready.** A sealed bag goes into the lowest numbered bin with room, and the order keeps that number. When every bin is full the bag stays on the preparation bench and the report lists it.
3. **Waiting in line.** A customer takes the first free queue place. Three people fit, at 0.45, 1.35 and 2.25 m from the counter. A fourth sits, browses or comes back later.
4. **Served.** The customer faces the worker and speaks for 2.00 s. The worker walks to the bin at 1.28 m/s, grips the bag 0.300 s after arriving, settles for 0.100 s, walks back and sets the bag on the ledge at 0.300 s, letting go 0.117 s later. The name check takes 0.300 s. If money is due the reader answers after 0.38 s. The customer then grips the bag at 0.300 s.
5. **Gone.** The customer leaves by the free side. A bag not collected in 14 days returns to stock.

The bag changes owner only at the customer's grip. Before that, walking away, a refused card or a blocked hand leaves it with the shop, and the worker returns it to the same bin.

The player uses the same steps. E at the front place starts the service, and a second E takes the bag from the ledge with contact at 0.300 s. E at the intake sheet with a slip in hand lays it down at 0.300 s. Holding or repeating E does nothing more. Leaving the place by more than 0.60 m ends the service unless the bag is in hand. Aiming at the bag or sheet offers these, and aiming at the worker offers Talk.

Twenty in 100 customers then go to the consultation window for 5 game minutes. Draw 0 to 99 once per order, seeded by the branch, order and day, and let 0 to 19 talk.

### How many residents come

Use the routine planner's errands when it supplies them. Until then one person makes 19.0 ÷ 365 ÷ 2.5 = 0.02082 visits a day, about one every 48 days. The 2.5 prescriptions for each visit are chosen because people collect several together. The [population spec](population-synthesis.md) gives 4,157 people for each of the 91 pharmacies.

For each branch and day multiply the simulated residents who use it by 0.02082, add the fraction left from the day before, take the whole number and keep the rest. Share them over opening hours with these weights, chosen for a lunch and an after-work peak: 1.0 from 09:00 to 12:00, 1.3 from 12:00 to 14:00, 1.0 from 14:00 to 16:00, 1.5 from 16:00 to 18:00 and 0.7 at any other open hour. Over a 09:00 to 19:00 day the weights add up to 11.3, so 87 visits give 87 ÷ 11.3 = 7.70 an hour in the morning. Only a resident who is free and can reach the branch goes, and nobody is created for a visit. During a pharmacy assistant shift at Campus the job's own visitors come and this rule adds nobody.

### The three rooms already in the game

Keep everything in these rooms except what follows. Positions are (u, v) in the room's own frame. I ran the game's walker along the staff routes in checks 2, 5, 6 and 8 with these plans swapped in memory. It reached every point, there and back, within 0.045 m, with its feet at the heights those checks give.

**Campus Pharmasave, building 39606062, level 1.** S is below 150, so the dispensary till is the only till.

- Raise the floor for −3.424 < u < 0.518 and −5.049 < v < −2.021. The desk tops stay at 1.073 m, so the job spec's tray and reader heights stay valid.
- Shorten the right return from 2.680 to 1.284 m, centred on (0.861, −2.038), and make it the consultation window. Its screens stand at v = −2.680 and −1.396 and are only 0.45 m deep, to keep the way past. The visitor stands at (1.68, −2.038) and the pharmacist at (0.05, −2.60).
- Put the gate on u = 0.861 from v = −2.680 to −3.580 and close the last 0.177 m up to the partition with a fixed panel. The step is at u = 0.518.
- Collection and intake share the front desk. The customer stands at (−0.40, −0.85), then at the job spec's (0, 0.39), (0, 1.31) and (0, 2.23).
- Replace the toiletries on the rear mahogany shelf with the safe at (−3.00, −5.34) and four bays, centred on u = −2.097, −1.197, −0.297 and 0.603 and v = −5.340. They are 2.00 m high, to clear the lit headings, which stay 2.04 m above the platform. The third holds the bins, where the job spec expects them, and the rest are cabinets.
- Put the fridge at (3.60, −5.46) and the sink at (2.70, −5.53), in the hidden empty space behind the white partition, which stays at shop floor level.
- Close the left wellness run behind v = −2.021 to the public. Every shelf in front is within 9.89 m of the desk, so any may hold Schedule III lines.
- Use the door-side cap of the right double run, near (1.30, 5.46), for the season.
- Lift the worker at (−0.794, −2.496) and the chair at (−1.938, −2.344) with the floor. That worker serves collection from (−0.65, −2.50).

**Westmount Place Pharmasave, building 7030787399, level 1.**

- Cut the rear counter in two. The dispensary part runs from u = −5.822 to 2.700 with five modules, 0.787 m deep like the rest, and a 1.022 m plain filler. The postal part runs from 2.830 to 4.900 at its present height of 0.973 m. The gate fills 4.900 to 5.800.
- Raise the floor for u < 2.700 and −7.400 < v < −4.923. Run the ramp from u = 2.700 down to 4.500 along the back wall, −7.400 < v < −6.400, with a guard on its open side.
- Take away the glass panel that hangs in the air at (2.767, −5.526). Stand a 2.10 m partition with a glazed upper half at u = 2.767 from v = −6.400 to −4.920.
- Shorten the rear shelf from 7.763 to 6.300 m, centred on u = −2.630, as six cabinets and one bin bay at u = −3.530. Make them 1.80 m high, with four rows and 12 bins, to leave the wall sign clear. Put the safe at (2.42, −5.25), the fridge at (2.37, −5.85) and the sink at (0.90, −7.17).
- The modules, centred on u = −5.072, −3.572, −2.072, −0.572 and 0.928, are consultation, collection, plain, intake and plain. Move the tills at −4.267 and −0.651 to −3.572 and −0.572, 1.060 m high, and their workers to (−3.400, −5.370) and (−0.651, −5.370), lifted 0.150 m. Leave the postal worker and till. Queue along the counter at (−3.40, −3.686), (−2.50, −3.686) and (−1.60, −3.686).
- Put the seasonal goods on the front right double at (3.393, 7.522) and replace its "Essentials" card with the theme. The 10 m limit ends at v = −4.136 + 10 = 5.864, so only the rear four doubles may hold Schedule III lines.

**Student Health Pharmacy, Student Life Centre 43250627, level 0.**

- Replace the green desk with four green modules, 6.00 m long, centred on (−38.796, 2.631) and facing the door. Put consultation at v = 0.381, a plain module at 1.881, collection at 3.381 and intake at 4.881. Move the worker to (−39.65, 3.381), lifted 0.150 m.
- Raise the floor for −42.43 < u < −39.196 and −2.87 < v < 5.65. Close the staff side with a partition at v = 5.70 and another on the counter line from v = −1.32 to −2.87. The gate fills v = −0.369 to −1.32, with the step behind it. Along the back wall put the safe at (−42.15, −2.55), the fridge at (−42.10, −1.90), the sink at (−42.20, −1.25) and seven bays centred on v = 2.350, with the bins at v = 3.250.
- Queue straight back from collection at u = −37.95, −37.05 and −36.15.
- Remove the shelf at (−40.113, 6.593), which would stand in the partition. Redraw the other two, which show books today, with the plaza rooms' `toiletries` goods. Use the cap nearest the door for the season.
- S is 145.8 − 27.6 = 118.2 m², so there is no front till.

## States and edge cases

Prepare everything in private and publish it in one step between frames. If any part fails, keep what was there before, release what was made in reverse order and report the reason. After every wait compare the generation and the abort signal. A late result from an earlier start releases only itself. Stopping cancels unfinished actions and frees queue places.

A station is open only when the branch trades, the right worker is there, the route is clear and its parts are whole. Collection and retail need an assistant. Consultation and Schedule II and III sales need a pharmacist. A pharmacist working alone serves every station one at a time, oldest request first.

Hours come from tenancy. Without it use the hours OpenStreetMap gives: Campus Monday to Friday 09:00 to 19:00 and Saturday 09:00 to 15:00, and Westmount Monday to Friday 09:00 to 20:00, Saturday 09:00 to 18:00 and Sunday 11:00 to 17:00, closed on holidays. Use 09:30 to 16:30 on weekdays for the student pharmacy, [published for summer 2026](https://uwaterloo.ca/daily-bulletin/2026-07-31) and inferred for the rest of the year. At closing admit nobody new, finish the person at the counter and ask the rest to leave. Today Campus is lit, staffed and ready to talk at 02:00. Once bound it offers no service then.

If the worker leaves during a service the customer waits 30 s, then returns to the head of the queue. Order two people who reach a place at the same instant by permanent ID. A customer blocked for 10 s tries the other free side, then leaves without the order.

A power cut stops the till, reader, kiosk, printers, fridge display and lit headers. The gate and safe still work, and a print job resumes where it stopped. A worker can lower a grille by hand in 12 s.

DamageModel owns damage. Broken window glass leaves an opening a hand or an object can pass. A broken bin drops its bags on the staff floor as the same objects. The safe's body, door, bolts and lock are separate parts, and losing the keypad never opens it. During a robbery, fire alarm or fight, stop new services and leave bags where they are.

Save version 1 holds, for each branch, the plan revision, the bin of each waiting order, the safe phase with its remaining seconds, gate and grille positions, the theme with the number of zones changed, the carried visit fraction and unfinished print orders. On load put an interrupted service at the head of the queue with the bag in its bin. Reject negative, missing or repeated values, keep the bad save untouched and start that branch closed. Stock, money, damage and people stay in their own saves.

## Interfaces

Put code and tests in `src/things/pharmacy-interiors/`, Blender sources and the check tool in `tools/things/pharmacy-interiors/` and models in `public/assets/things/pharmacy-interiors/`. Follow [feature modules](feature-modules.md).

Export `Pharmacies` from `index.ts`:

- `variant(facts)` and `plan(request)` return the programme and every position, each marked with its source or as inferred. They change nothing.
- `bind(plan, providers, signal)` publishes a branch and returns one remover. `ready(branch, revision)` resolves or gives the failure.
- `at(branch, observer)` returns public state. `points(branch, role, observer)` returns places for `intake`, `collection`, `consultation`, `queue`, `seat`, `gate`, `bench`, `bins`, `fridge`, `safe`, `kiosk`, `passport`, `photo-tray`, `season` and `till`, each with its stance, facing, level and the reason when closed.
- `dispensary(branch)` returns the platform outline and rise, gate, cabinets, bins, sight points and privacy volumes. `schedule(branch, module)` returns whether Schedule III goods are allowed and the distance.
- `season(branch, instant)` returns the calendar theme, its dates and the zones changed.
- `order(branch, id, observer)` and `move(command)` read and advance an order's place. Only its customer and authorised staff see the bin.
- `safe(branch, observer)` returns locked, delaying, open to release or open, with the seconds left for someone who can see the lamp.
- `audit(city)` lists every branch with its variant, sources, counts and skipped parts. `subscribe(filter, listener)` reports opened, queued, handed, returned, talk, gate, grille, safe, season, printed, damaged and removed.

Commands carry the branch, generation, expected revision, actor, producer and a serial from 1. The same command twice returns the first answer. Refuse a changed repeat, a gap or an old generation.

### From the dependencies

- [ShopLayouts](shop-layout-generator.md): pass the programme, fixed positions, staff boundary and specialist stations to `prepare`. Read `current`, `station`, `validate` and `routeBatch`.
- [RetailDisplays](retail-shelving-and-displays.md): use `catalogue`, `propose`, `fit`, `bind`, `zones`, `points` and `audit` for every shelf, hook unit, cap, case and theft gate frame.
- [Merchandise](shop-merchandise-generator.md): let each display register its own supports. Call `registerFixture` once for the mirror bay, slip sheet, bins and photo tray. Mark cabinets, bins and Schedule II shelves as restricted regions.
- [Checkouts](checkout-counters-and-tills.md): use `propose`, `bind`, `atStation`, `points` and `attach` with a `retail` key for each till and one `consultation` key for each branch, as its [city table](../../src/things/checkout-counters-and-tills/city.ts) names them. Consultation has a card reader and no cash drawer.

Only Checkouts is in the game today, and only in part. Until ShopLayouts exists return the fixed plans in this spec from `plan`. Until RetailDisplays and Merchandise exist keep the painted goods in the existing rooms, and draw empty shelves in the test drugstore. Until ShopStock exists sell nothing new. Report each as waiting, and never let a test double stand in for a missing owner in normal play.

Register counters, cabinets, gate, grille, safe, fridge and photo equipment with `Furniture.define`, `fit` and `bind`, and each damageable part with DamageModel once. Use these masses in grams and values in Canadian cents, chosen: counter module 60,000 and 120,000, cabinet or bin bay 48,000 and 90,000, safe 95,000 and 120,000, fridge 42,000 and 180,000, kiosk 18,000 and 250,000, printer 14,000 and 150,000, grille 22,000 and 70,000. Register the resident actions `pharmacy.dropoff`, `pharmacy.collect`, `pharmacy.talk` and `pharmacy.print` with [SmartActions](smart-object-actions.md), with the station as the shared resource. Send player offers through the interaction-arbitration live adapter at priority 150, as Checkouts does. Seats come from WaitingRoom, back rooms from BackRooms, the sink from plumbing-fixtures, theft gates from alarm-and-security-hardware and the gate's grant from building-access-and-locks. Branches and hours come from CommercialTenancy and staff from Employers. Where one is missing use the positions and hours above and grant the gate to the room's own worker and any pharmacy assistant on shift.

### For later items

- **clinics-pharmacies-and-health-cards** owns prescriptions, cards and coverage. It supplies `orders(branch, instant)` with an opaque ID, the person allowed to collect and the cents due. Until then supply a plain sealed bag, with nothing due, for a resident chosen by the visit rule. It has no health effect and names no drug.
- **job-pharmacy-assistant** reads `dispensary`, `points` and `order` and refits its positions by role. Its fallback return, 1.284 m at (0.861, −2.038), is the one built here. Its Bench and Stock starts rise to 6.573 m with the floor. During its shift its own timing decides what staff do.
- **health-care-workers** gets pharmacist points at the stool, bench and collection module, assistant points at intake and the bins, and the gate and station states.
- **heist-pharmacy-safe** gets the doors, gate, grilles, glass, sight points, till keys, the safe's parts and phases, and mounts for an alarm panel inside the gate, motion sensors in the two back corners and a contact on each outside door. The 300 s delay binds it too.
- **shoplifting-and-loss-prevention** gets sight points, the theft gate crossing and the staff boundary. **ambience-retail-interiors** gets the fridge, printer, grille and gate sources. **shop-window-displays** reads `season` so the window and aisle agree.
- Landmark and plaza items call `plan` with their unit outline. Their own dated service points win.

### Existing code

Delete and move nothing. Give `pharmacy` in [shopgoods.ts](../../src/shopgoods.ts), `pharmacy` in [shops-west.ts](../../src/shops-west.ts) and `basement` in [student-rooms.ts](../../src/student-rooms.ts) an optional list of named parts to leave out. They are `return`, `rear-shelf`, `chair` and `staff` at Campus, `counter`, `tills`, `glass`, `rear-shelf`, `card` and `staff` at Westmount, and `desk`, `shelf-0`, `shelf-1` and `shelf-2` at the student pharmacy. `basement` passes `desk` to the one pharmacy `storefront` call, which still hangs the sign. With no list the room stays byte-for-byte as it is. A skipped part still takes its random draws, so nothing else shifts. Pass the list only when this item holds a prepared plan for that branch. The shared helpers keep their defaults.

These read or test the rooms and must keep working:

- shops.ts and shops-west.ts pick the builder by building ID. shops-west-plan.ts, plaza.ts, arcade.ts, shops-portico.ts, buildings.ts and venues.ts place the shell, door, sign and name. slc.ts calls `basement` for level 0. None changes.
- The map icons, phone directory, `tools/map.mjs`, `tools/shop-marks.mjs` and `tools/plaza-signs.mjs` use the two IDs and names, which stay.
- Run `tests/shops.test.mjs`, `tests/shifts.test.mjs`, `tools/shops-check.mjs` and `tools/shops-westmount.mjs` before and after.

Keep the decorative workers and their Talk offer until a real worker takes the point.

## Coverage

I ran this query for Waterloo and for Kitchener.

```
[out:json][timeout:50];
area["boundary"="administrative"]["admin_level"="8"]["name"="Waterloo"]["wikipedia"~"Ontario"]->.a;
(nwr["amenity"="pharmacy"](area.a);nwr["shop"="chemist"](area.a);
 nwr["healthcare"="pharmacy"](area.a);nwr["dispensing"](area.a););
out center meta;
```

It returned 27 and 64 records. Cover all 91 and treat the wishlist's 44 as an old estimate.

- **Full drugstore, 24.** Shoppers Drug Mart has 6 in Waterloo and 11 in Kitchener. Rexall has 2 and 5.
- **Department, 6.** These are Costco 12718391586 in Waterloo, and Costco 12718396665, Sobeys 7129489433, Walmart 7129489436, 1616131240, noted as inside a Sobeys, and 1616144221, operated by Food Basics, in Kitchener.
- **Community pharmacy, 61.** Pharmasave has 6 and 9. The other 12 and 34 are smaller names, with one unnamed record, 4991154240, to keep as unresolved.

Shoppers nodes 2508919563 and 12922031801 are 49.8 m apart at 1005 Ottawa Street North and are probably one store. Build one and keep both IDs. Boardwalk Pharmacy at 430 The Boardwalk and Carriage Crossing Pharmacy at 105 Oak Park Drive are missing from OpenStreetMap. List them as additions.

Three of the 91 fall inside the map the game ships now: 39606062, 7030787399 and node 1584710927 in the Student Life Centre. Bind those in normal play. Publish the programme for the other 88 through `audit`, and bind each when a landmark, plaza or building item gives it a shell. Join branches by physical unit and dates, never by name. Report each as bound, waiting for a shell, duplicate, closed or unresolved.

## Art direction

The dispensary should look clean, closed and a little old. The counter is the anchor: a long horizontal line with one lower notch, a lit band of signs above and quiet white fronts behind. In the existing rooms match the counter already there. For rooms without evidence choose white cabinets #E8E8E2, a mid-oak counter #B58D5E, a pale stone top #CFCBC0, a teal sign band #1F6F6B, which no chain here uses, and a graphite kick #3A3D40.

Use [material library](../../src/things/material-library/catalog.ts) wood, stone, painted steel, plastic, paper and glass at their own scale and roughness. Show wear where hands and feet go: a polished patch on the ledge by the reader, scuffs on the gate and step and a lighter ring around cabinet pulls. Every screen, sign and grille box has a bracket or hanger that reaches a surface.

Write original text through the localised text service, with French on the safety and accessibility signs. Copy no chain's private artwork in new rooms.

Count each room by assembly. A full drugstore has 8 counter modules, 9 cabinets, 2 bin bays, 4 island sections, 2 photo bench halves and six single sets, 31 in all. Budget for 32, plus 8 grilles and 12 aisle signs. Westmount is the largest community room at 18, and a department gets 10 assemblies and 4 grilles.

Detail | Assembly | Grille | Sign | Full drugstore | Community | Department
--- | --- | --- | --- | --- | --- | ---
Full | 4,000 | 1,500 | 200 | 142,400 | 72,000 | 46,000
Middle | 1,000 | 400 | 200 | 37,600 | 18,000 | 11,600
Far | 300 | 120 | 200 | 12,960 | 5,400 | 3,480

The figures are triangles. Batch by material and allow 20 draw calls for a room at full detail, 8 at middle and 4 at far. Shelves, stock, tills and people count against their own owners.

Share one 1024 × 1024 atlas in three maps: colour, normal and packed roughness. Store it as KTX2 in BC7 or ASTC 4×4 with mips, 3 × 1,398,128 bytes or 4.194 MB. Photo prints use one 1024 × 1024 RGBA8 sheet with mips, 5,592,404 bytes, loaded only when a print is visible. Its 256 × 384 cells hold 4 × 2 = 8 pictures. The eight nearest prints show theirs, and prints lie face down in the tray. The total is 9.787 MB, shared by every branch.

Choose full detail when the longest side of an assembly covers more than 96 pixels, middle from above 20 to 96 and far at 20 or fewer. Each level keeps the counter notch, gate gap, screens and platform edge, and must match full detail within one code of 255 in every channel at the same pose. If it does not, keep the finer one.

Render the finished counter beside the approved [Arts Quad backed bench](art-reference-set.md) for timber, metal and contact with the floor. If its approval record is absent, use the court bench calibration and say so.

## Milestones

```json
[
  {
    "title": "Raise and open the Campus Pharmasave dispensary",
    "goal": "Build the raised floor, step, staff gate, consultation window, cabinets, numbered bins, fridge and safe, let staff walk in and out, and supply the replay control."
  },
  {
    "title": "Fit Westmount Place and the Student Health Pharmacy",
    "goal": "Give the other two rooms their counters, ramp, partitions, queues, pharmacy shelves and a seasonal area that a worker changes on the right date."
  },
  {
    "title": "Build the full drugstore",
    "goal": "Assemble the reference drugstore in an isolated test room with cosmetics, medicine aisles, the seasonal aisle, photo centre, front checkouts, consultation room and night grille."
  },
  {
    "title": "Let residents and the player collect prescriptions",
    "goal": "Run drop-off, waiting, collection, private talks, payment and refusal for residents and the player, with daily demand, closing time, interruption and reload."
  },
  {
    "title": "Cover every pharmacy in both cities",
    "goal": "Classify all 91 records, publish the department variant and the hooks for later items, bind every branch that has a shell, and prove detail parity, budgets and clean release."
  }
]
```

## Acceptance checks

Milestone 1 delivers `node tools/things/pharmacy-interiors/check.mjs --case N --out DIR` and a loopback-only `pharmacyReplay` control. The control sets every input the cases name, can show the room in original mode and advances time in steps of at most 10 ms, split at every marker. Later milestones extend it.

Start each case with fresh storage in Chrome with Metal, 960 × 540 at scale 1, English Canada, Toronto time, the clock pinned to Tuesday 27 October 2026 at 17:00 UTC (13:00 local), clear and dry, seed 421. Wait for `walk.things.ready`, the ready class, `walk.go` to the building's first door, `Room.ready` on the named level, `document.fonts.ready` and the branch's `ready`. Freeze, teleport to the start, set the chase camera to 2.70 m and update once with no elapsed time. The separate wide camera's eye and target are room coordinates (u, height, v) in metres, followed by a vertical field in degrees. Record both views at the start and after each result.

I ran every start below in the current game on 31 December 2026 and none was blocked. Positions are east, height and south in metres, then yaw and pitch in radians. Costs are whole-scene draw calls and triangles from `renderer.info.render`, chase view then wide view.

- **C1, Campus counter.** Building 39606062, level 1, at (243.477942, 6.423, −203.074619), 2.454, 0.24. Wide from (2.94, 2.60, 1.46) to (−0.83, 1.05, −1.92), 60. Cost 526 and 3,951,599, then 607 and 4,012,943. The worker offers Talk.
- **C2, Campus gate.** At (240.196368, 6.423, −202.702900), 4.024796, 0.20. Wide from (3.20, 2.70, 0.40) to (−0.40, 0.90, −3.60), 70.
- **C3, Campus staff side.** At (242.303786, 6.423, −201.644983), 5.595593, 0.20. Wide from (−3.10, 2.50, −4.70) to (0.90, 0.90, −1.50), 75. Use height 6.573 once the floor is raised.
- **W1, Westmount collection.** Building 7030787399, level 1, at (379.125794, −0.603, 929.990362), −2.464593, 0.20. Wide from (5.20, 2.80, 0.60) to (−0.60, 1.00, −5.20), 70. Cost 431 and 845,255, then 512 and 1,487,994.
- **W2, Westmount gate.** At (372.150064, −0.603, 935.358210), −2.464593, 0.20. Wide from (0.60, 2.80, −1.90) to (4.60, 0.90, −5.60), 75.
- **W3, Westmount season.** At (366.517812, −0.603, 923.334903), −2.464593, 0.17. Wide from (2.258, 2.70, 12.60) to (2.258, 0.90, 6.00), 70.
- **S1, student counter.** Building 43250627, level 0, at (−266.792144, −0.409, −191.934351), 2.850396, 0.20. Wide from (−31.60, 2.90, 9.20) to (−39.20, 0.90, 1.90), 70. Cost 700 and 3,038,569, then 756 and 2,770,358.
- **S2, student gate.** At (−270.006964, −0.409, −193.294584), 2.850396, 0.20. Wide from (−34.20, 2.70, −2.40) to (−39.60, 0.90, 0.60), 72.

The full drugstore is a separate scene with its floor at height 0. Its starts are the plan's x and z at pitch 0.20, facing the back wall. D1, just inside the door, is (13.80, 4.60). D2, at collection, is (17.25, 35.25). D3, in the seasonal aisle, is (8.40, 10.20). D4, at the photo bench, is (1.20, 3.90) and faces the left wall. The wide view is from (x 28.50, height 3.20, z 34.50) to (12.00, 0.90, 20.00), and for D4 from (8.00, 3.20, 1.00) to (1.00, 0.90, 5.00), both at 75 degrees.

1. Milestone 1 at C1, C2 and C3 looks at the room. In the C1 chase view require the worker's feet 0.150 m above the player's, the lit headings, white cabinet fronts and 15 numbered bins. In the C2 wide view require a lower window with two screens, a shut half gate, a visible step and no gap by the partition. Measure the desk at 1.073 m, the window shelf at 0.860 m and the staff floor at 6.423 + 0.150 = 6.573 m. At C3 require no toiletries on the back wall. In original mode require the same meshes as a build without this item.
2. Milestone 1 at C2 walks a granted worker through (1.90, −0.85), (1.90, −3.13), (−0.40, −3.13), (−0.65, −2.50), (−0.35, −4.40), (−3.00, −4.50), (0.30, −4.45) and (2.10, −4.80), then back. Stop at each once within 0.045 m and require foot heights of 0, 0, five times 0.150 and 0 m. After E at the gate require latch contact at 0.300 s, an open leaf at 0.900 s and a shut leaf 1.50 + 0.80 = 2.30 s after the path clears. From the shop side without a grant require one rattle and no movement. Stand a person in the closing leaf and require it to stop and open 10 degrees without moving them. Take the grant away while the worker is inside and require the gate to open for them.
3. Milestone 1 at C3 enters the safe's code at 0 s. In separate runs try the door at 299.9, 300.0, 419.9 and 420.0 s and require refused, opened, opened and refused. Enter the code again at 100 s, cut the power at 50 s, and save and reload at 150 s, one per run, and require release still at 300.0 s. Skip 200 s at 50 s and require release 300 − 50 − 200 = 50 s later.
4. Milestone 1 at C1 injects failures. Fail the safe model on the first load and require the original room and one named reason. Retry and require success. Start generation two, publish three, then deliver two late and require no change. Set the test ceiling to 2.249 m and require a rise of 0, since 2.249 − 0.150 = 2.099 m is below 2.10 m. At 2.250 m require 0.150. Give dated evidence of a level floor and require a rise of 0.
5. Milestone 2 at W1 and W2 checks Westmount. In the W1 chase view require both dispensary workers' feet 0.150 m above the player's. In the W2 wide view require no hanging glass, a standing partition, the postal counter at 0.973 m and a ramp with a guard. Walk a worker through (4.60, −2.30), (5.31, −3.50), (5.31, −6.00), (4.95, −6.90), (1.60, −6.90), (1.60, −5.70), (−0.651, −5.370), (−3.400, −5.370) and (−5.072, −5.70), then back. Require 0 m at the first four and 0.150 m at the last five, with 0.150 × (4.50 − 3.60) ÷ 1.80 = 0.075 m at u = 3.60 on the ramp. Fill the three queue places and require a fourth person to walk freely from (4.60, −2.30) to (−5.072, −2.30).
6. Milestone 2 at S1 and S2 checks the student pharmacy. Walk a worker through (−34.00, 6.84), (−34.00, 2.60), (−37.88, 2.60), (−36.90, 0.40), (−37.30, −0.87), (−40.20, −0.87), (−39.65, 3.381) and (−40.20, 5.10), then back. Require 0 m at the first five points and 0.150 m at the last three. In the S1 wide view require no books and a partition from the counter to the left wall.
7. Milestone 2 at W3 and C1 checks goods and dates. At Campus ask `schedule` for the farthest public corner, (3.484, 8.200). From the desk end at (0.861, −1.336) it is √(2.623² + 9.536²) = 9.89 m and is allowed. In the isolated test force 10.00 and 10.01 m and require allowed and refused. Remove the pharmacist and require blinds on every Schedule III module. Then set Saturday 31 October 2026, when Westmount closes at 18:00. Require Hallowe'en goods at 17:59. With one stock worker require the first zone and the Holidays card at 18:10 and the third zone at 18:30. With none require Hallowe'en goods until one arrives. On 6 and 7 April 2026 require spring and summer.
8. Milestone 3 at D1, D2 and D3 checks the drugstore. Require the dispensary sign visible from D1. Count 22 double runs, 44 end caps, 27 wall modules, one mirror bay, four glass cases, two tills, eight counter modules and 12 signs. Require a 1.20 m wide path from D1 to all 24 aisle halves. Put an eye 1.60 m above the raised floor at z = 37.10 and a card at z = 9.00 in line with a double run. Require a card top at 1.75 m visible and at 1.65 m hidden. With a rise of 0 require 2.10 m visible and 1.95 m hidden. Walk a worker through (27.00, 35.10), (27.00, 36.60), (26.40, 39.25), (24.90, 39.25) and (23.10, 39.25), then back, stopping the same way, and require 0, 0, 0, 0.075 ± 0.004 and 0.150 m. Require exactly 36 double faces within 10 m and Schedule III goods only on the 16 in B6 to B9.
9. Milestone 3 at D4 runs the photo centre with 41 test pictures. Order 1, 10 and 40 prints and require the last at 11, 38 and 128 s after payment, prices of 49, 490 and 1,960 cents before tax and the right picture on each print as it is picked up. Refuse 41. At the passport mark, with h = 0.235 m, require a field of 18.32 degrees, a face of 34 mm ± 1 mm and two prints at 11 s. Step 0.26 m off the mark 2 s into the count and require the money back and no picture. Step 0.24 m and require the picture.
10. Milestone 3 at D2 closes the dispensary while the store stays open. Require eight grilles down in 3.0 s, no service at the counter and both tills still working. Hold an arm under one grille and require a stop within 20 mm and a rise of 0.10 m. At D3 set 31 October 2026 with one worker at closing and require all 12 zones changed after 120 game minutes.
11. Milestone 4 at C1 serves one resident. Put the ready bag in the bin bay, the worker at (−0.65, −2.50) and the reach place at (−0.35, −4.40). The walk is √(0.30² + 1.90²) = 1.9235 m, or 1.5028 s at 1.28 m/s. From arrival require the grip at 2.000 + 1.5028 + 0.300 = 3.803 s and the bag on the ledge 0.100 + 1.5028 + 0.300 s later, at 5.706. The name is checked at 5.706 + 0.117 + 0.300 = 6.123, the card answered at 6.503 and the customer's grip made at 6.803. Allow 0.10 s for turning. Repeat for the player with E at 0 and again once the bag is on the ledge, and require contact 0.300 s after the second press. Aim at the worker and require Talk.
12. Milestone 4 at C1 and W1 covers the other outcomes. One per run, walk the customer away at 4.0 s, refuse the card and take the worker away at 3.0 s. Each time require no change of owner and the bag back in its bin. Close the shop at 3.0 s and require the customer at the counter to finish. Save between the ledge and the grip, reload and require the bag in the bin and the customer first in line. Force talk draws of 19 and 20 and require a talk and none. Put a listener 2.0 m from the window and require no words or subtitles. Offer one bag to two people at the same instant and require one owner.
13. Milestone 4 at C1 runs demand with drawing off. For 0, 300 and 4,157 residents require 0, 6 and 86 visits on the first day, since 300 × 0.02082 = 6.25 and 4,157 × 0.02082 = 86.55. On the second day the last gives floor(86.55 + 0.55) = 87. With 87 visits from 09:00 to 19:00 require expected hourly counts of 7.70, 10.01, 11.55 and 5.39 for weights 1.0, 1.3, 1.5 and 0.7. Turn on the Campus job shift and require zero visits from this rule.
14. Milestone 5 runs `audit` on the saved query result. Require 91 records, 24 full, 6 department and 61 community. By state require three bound, one duplicate, one unresolved and 91 − 5 = 86 waiting for a shell. Build one department with n = 4 in the test scene and require no tills, seasonal goods or cosmetics. Read `points`, `dispensary`, `safe` and `season` as job-pharmacy-assistant, heist-pharmacy-safe and health-care-workers would, and require every position on a real floor with a clear approach. At C1 set 02:00 on 28 October and require no pharmacy service.
15. Milestone 5 compares detail and cost at C1, W1, S1, D1 and D2 in both views, and straight down from 96 m above room (0, 0) in C1 and W1 with a 55 degree field. Today those last two read 1,067 calls and 6,367,275 triangles, then 343 and 851,737. Capture selected and forced full detail from the same pose, exposure and animation, and require at most one code of 255 difference in every channel at every pixel. Test the selector at 20, 21, 96 and 97 pixels and require far, middle, middle and full. Measure this item's own draws by turning only its meshes on and off in the same frozen view. Require no more than 142,400 triangles and 20 calls at D1, 72,000 and 20 at W1, 661,320 and 364 for the 91-branch set at far detail and 9.787 MB of textures. Bind and release each branch ten times and require no remaining listeners, points, blockers, decks or textures.

## Out of scope

Clinics-pharmacies-and-health-cards owns prescriptions, health cards, coverage and any effect on health. Job-pharmacy-assistant owns the player's work, pay and forged slips. Health-care-workers owns pharmacists as people. Heist-pharmacy-safe, alarm-and-security-hardware and police-response own break-ins and the response. Shoplifting-and-loss-prevention owns theft of goods. ShopStock, Merchandise, RetailDisplays and Checkouts own goods, shelves and payment. ShopLayouts and the building items own shells, walls, doors and drive-through windows. Supermarket and big box items own the stores around a department. Phone-photo-gallery owns the player's photos. The landmark with the postal counter owns mail.
