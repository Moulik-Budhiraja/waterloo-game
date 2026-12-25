# Pharmacy and drugstore interiors

## Summary

This item gives every pharmacy in Waterloo and Kitchener a working interior. A large drugstore has a raised dispensary, a consultation booth, cosmetics, over-the-counter aisles, a seasonal aisle, a photo centre and front checkouts. A small pharmacy leaves out the parts it has no room for. Residents and the player drop off prescriptions, wait, pick up a paper bag and sometimes sit down with the pharmacist. When the pharmacist goes home, a shutter closes the dispensary. The three pharmacies that already have rooms in the game keep their layouts and gain the missing staff gate, booth and back-counter equipment.

## References

All links were read in December 2026. Values marked "chosen" are design decisions.

**Rules and dimensions**

- [Ontario College of Pharmacists, community pharmacy accreditation assessment criteria](https://ocpinfo.com/wp-content/uploads/2025/05/community-pharmacy-accreditation-assessment-criteria.pdf), updated October 2026. Take the minimum pharmacy area of 18.6 m², the minimum dispensary of 9.3 m² closed to the public, the minimum work surface of 1.12 m², the double sink, the separate consultation area with acoustical privacy, the 10 m limit for Schedule III goods, the dispensary-only sale of Schedule II goods, and the required signs. It gives no size for the consultation area.
- [Ontario College of Pharmacists, operating a Lock and Leave](https://ocpinfo.com/pharmacies/operating-a-community-pharmacy/operating-a-lock-leave/). Take the rule that the front shop may keep selling ordinary goods without a pharmacist if barriers close off the drugs.
- [Ontario College of Pharmacists, time-delayed safes](https://ocpinfo.com/pharmacies/operating-a-community-pharmacy/time-delayed-safes/). Take the minimum delay of 5 minutes, solid metal construction, electronic lock, floor fixing, and the 11 × 17 inch signs at public entrances.
- [Ontario Building Code article 3.8.3.14, counters](https://codeindex.ca/article/3.8.3.14). Take an accessible section at least 800 mm long and no higher than 865 mm, with knee space at least 800 mm wide, 685 mm high and 485 mm deep.
- [Elite Custom Fixtures, small pharmacy layout ideas](https://www.elitecustomfixtures.com/blog/small-pharmacy-layout-ideas/). Take the 915 mm main work surface, low gondolas that keep the dispensary in view, and solid booth panels.
- [Iyubo, pharmacy counter design guide](https://www.iyubocustom.com/pharmacy-counter-design-guide/). Take a counter depth of at least 610 mm and about 1,520 mm for each workstation. This manufacturer's page is a guide only.
- [DNS Display, pharmacy millwork and dispensary design in Ontario](https://dnsdisplay.com/pharmacy-millwork-dispensary-design-ontario/). Take roll-down grilles, lockable shelving, will-call bins behind the counter, and privacy screens between stations.
- [Straight Dope message board, why pharmacies are higher off the floor](https://boards.straightdope.com/t/why-are-pharmacies-higher-off-the-floor/2153), July 1999. Take a raised work area of about 150 mm. This anecdote is the weakest source here.

**Look and local services**

- [Photograph of a Shoppers Drug Mart interior, 5033 Hurontario Street, Mississauga](https://commons.wikimedia.org/wiki/File:5033_Hurontario_St_Shoppers_Drug_Mart_Interior_2023.jpg), 2023, by Canmenwalker, CC BY 4.0. Take the white deck, speckled tile, white gondolas, cosmetics island with sloped trays, hanging aisle blades, and wall band lettered PRESCRIPTIONS. It is not a local store. Do not copy its brand.
- [Wikipedia, Shoppers Drug Mart](https://en.wikipedia.org/wiki/Shoppers_Drug_Mart). Take cosmetics facing the entrance, the pharmacy counter at the back and convenience food by the front cash.
- [Open hours listing, 658 Erb Street West, Waterloo](https://waterloo.open-closed.ca/shoppers-drug-mart-hours-658-erb-st-w). Take the 8:00 to 24:00 daily hours and the presence of a photo lab, passport photos and a postal counter.
- [Waterloo Wellington Healthline listing, King Street West](https://www.wwhealthline.ca/displayService.aspx?id=209141). Take real dispensary hours: Monday to Friday 8:00 to 21:00, Saturday 8:00 to 18:00, Sunday 10:00 to 18:00.
- [OpenStreetMap shop key](https://wiki.openstreetmap.org/wiki/Key:shop). The pharmacies were counted from an Overpass extract with a base time of 2026-07-28, about five months old. Coverage gives the result.

**Project files**

- [shop-layout-generator](shop-layout-generator.md), [shop-merchandise-generator](shop-merchandise-generator.md), [retail-shelving-and-displays](retail-shelving-and-displays.md) and [checkout-counters-and-tills](checkout-counters-and-tills.md) are the four dependencies. This item uses their interfaces and dimensions and does not redefine them.
- [shop-stock-and-assortment](shop-stock-and-assortment.md) owns prices and stock counts. [back-of-house-rooms](back-of-house-rooms.md) owns the staff rooms and the cash safe. None of these six is built yet.
- `src/shopgoods.ts`, `src/shops-west.ts` and `src/student-rooms.ts` hold the three existing pharmacy rooms. A script measured them from the code.

No video was watched or timed for this spec. All motion times are chosen or come from the dependency specs.

## Player experience

You walk into a drugstore in October. Low cosmetics islands are on the right, and the tills are on the left. Straight ahead, over the shelves, a wide band on the back wall says PRESCRIPTIONS.

One aisle is orange and black. At the back, a pharmacist stands slightly above you behind a long counter. A resident is being served, and the next person waits a clear step back. Someone else sits in the closed booth, and you hear only a murmur.

If you have a prescription waiting, press E at the pickup counter. The clerk finds your bag and sets it down. You pay, take it and leave. If it is not ready, the clerk gives you a real time.

Late in the evening the front of the store is still open, but the dispensary shutter is down and clear locked covers close some medicine shelves. You can still buy toothpaste, but not the strong cold tablets.

The small pharmacies do the same things more slowly. E uses what you are facing, left click uses the held item, and no menu lists possible outcomes.

## Behaviour and numbers

### Coordinates and terms

Room positions are written as (u, v) in metres. In a room with yaw y, +v points along (sin y, cos y) in (east, south) and +u is a quarter turn further. The reference drugstore, called D, has its origin at (0, 0) with yaw 0, so u is east and v is south. Its back wall is at v = −20 and its front wall is at v = 20.

"Schedule I" goods need a prescription. "Schedule II" goods need no prescription but are kept behind the counter. "Schedule III" goods may be picked from a shelf near the dispensary. "Unscheduled" goods are ordinary shop goods.

### Store classes

The class comes from the clear indoor area A. Direct evidence about a store, such as a photograph or an authored room, overrides the class.

- **Drugstore**, 600 m² or more, has every part in this spec.
- **Community**, 90 m² to under 600 m², has the dispensary, booth, over-the-counter goods, and small cosmetics and seasonal displays.
- **Clinic**, under 90 m², has the dispensary, booth and one or two shelves of over-the-counter goods.
- **Hosted**, any size, has only the dispensary and booth. The host store owns everything else.

The 600 m² limit is chosen because it falls in a real gap: among the pharmacies with mapped outlines, the largest independent is 431 m² and the smallest chain drugstore is 1,038 m². The 90 m² limit is chosen because a smaller room cannot hold the dispensary, the booth, a 1.20 m main route and a gondola together.

The dispensary area is `clamp(0.07 × A, 10, 84)` m², always above the legal 9.3 m². The 7% share is chosen so that D's 1,200 m² of sales floor gives its 12 × 7 m dispensary. Authored rooms keep their existing counters and do not use this formula.

### The raised floor

A generated dispensary of 14 m² or more, which means A = 200 m² and above, stands on a platform 150 mm high. The 14 m² limit is chosen because a smaller dispensary would lose too much floor to the ramp. The staff ramp has a slope of 1:12, so it is 1.80 m long. It is 0.90 m wide with a 50 mm raised edge on its open side. The platform is a solid floor for actors, dropped objects and physics. A person can only reach it through the staff gate or by climbing the counter.

The customer side of the counter top is 1,065 mm above the sales floor, and the staff side is 915 mm above the platform. Level dispensaries use the same heights, with a 150 mm ledge in front of the staff work surface. The counter is 600 mm deep, chosen to match the compact checkout depth.

The accessible section has its top at 860 mm, under the 865 mm limit. It is 1,200 mm long, with knee space 900 mm wide, 700 mm high and 500 mm deep. On a platform its staff side is 860 − 150 = 710 mm high, so the clerk serves it from a stool.

For an eye at height e, a 1.70 m gondola at distance d and a target at distance D, the lowest visible height is `e + (1.70 − e) × D / d`. With the gondola 4 m away, a 1.55 m eye on a level floor sees the top 12.5 mm of a 1.75 m person at 5 m and nothing at 9 m. From the platform the eye is at 1.70 m and sees the top 50 mm at any distance.
### Reference drugstore D

D has 30 × 40 m of sales floor and dispensary and 30 × 10 m of back rooms, 1,500 m² in total. The median outline of the ten measured chain drugstores is 1,507 m². The ceiling is an exposed deck at a chosen 4.5 m.

**Dispensary.** It occupies u −6 to 6 and v −20 to −13. The counter runs along v = −13 to −13.6. From left to right:

- Drop-off is 1.80 m, u −6.0 to −4.2.
- Pickup 1 is 1.80 m, u −4.2 to −2.4.
- Pickup 2 is 1.80 m, u −2.4 to −0.6.
- The accessible section is 1.20 m, u −0.6 to 0.6.
- The display for Schedule II boxes is 1.80 m, u 0.6 to 2.4.
- The consultation booth is 2.40 m, u 2.4 to 4.8.
- The staff gate and ramp are 1.20 m, u 4.8 to 6.0.

The lengths add up to 12.0 m. Each 1.80 m station exceeds the 1.52 m guide. Privacy screens 600 mm high and 450 mm deep stand between stations.

From front to back the dispensary has a 0.60 m counter, a 1.20 m aisle, a 0.90 m bench, a 0.90 m aisle, a 0.60 m stock row, a 0.90 m aisle, a second 0.60 m stock row, a 1.00 m aisle and 0.30 m back shelves. These add up to 7.0 m.

- The filling bench is 3.60 × 0.90 m = 3.24 m², at u −4.8 to −1.2. That is 2.9 times the legal minimum work surface. It holds two counting trays, a label printer and a screen.
- The double sink is 1.20 × 0.60 m on the left wall, at v −16.9 to −15.7.
- The two stock rows hold 4 faces of 8 bays, which is 32 bays. The back wall holds 10 bays of 900 mm, then a 0.70 m fridge, a 0.60 m safe, a 0.60 m gap and a 1.10 m door to the back rooms. That is 9.0 + 3.0 = 12.0 m and gives 42 bays in total.
- Each bay has 7 shelves with an inside width of 864 mm. Bottles are 60 mm wide with 10 mm gaps, so a shelf holds floor(864 / 70) = 12. That gives 84 bottles for each bay and 84 × 42 = 3,528 in total.

**Will-call bins.** The face of the filling bench has 6 × 3 = 18 bins. Each is 600 mm wide. Bags are 130 × 80 × 200 mm and need 90 mm each, so a bin holds floor(600 / 90) = 6 and the dispensary holds 108. When every bin is full, a finished bag waits on the bench and no new job starts filling.

**Consultation booth.** It is 2.40 × 2.40 m and uses the specialist station size from the layout generator. The customer half is 1.50 m deep at sales-floor level, so a 1.50 m wheelchair turning circle fits. The staff half is 0.90 m deep on the platform. A window wall at v = −14.5 separates them. Its opening is 1,200 × 1,000 mm above an 860 mm sill, with two sliding panes and the same knee space as the accessible section. The booth has solid side walls, a sliding door with 900 mm clear width, one fixed seat and room for a wheelchair beside it.

The audio system takes no decibel value. `audio-system/geometry.ts` uses the strongest surface between speaker and listener: wall 1, solid door 0.75, glass 0.5, opening 0. It multiplies gain by 4^−strength and filters above 16,000 × 16^−strength Hz. So a wall gives −12.0 dB, a closed solid door −9.0 dB above 2,000 Hz, glass −6.0 dB and an open door nothing. Register the booth door as a solid door with `surface(owner, key, shape, material)` and update its opening. Captions outside a closed booth must show a murmur and never the words.

Residents use perception's separate rule. A voice reaches 12 m, and words are understood only at a cost of 6 or less. An interior barrier costs 16, so no resident outside hears a closed booth. With the door open, words carry 6 m.

**Privacy queue.** Queue places in front of a pickup station are 0.45, 2.25 and 3.15 m from the counter. The place at 1.35 m that ordinary tills use is left empty. The queue ends at 3.15 + 0.35 = 3.50 m, which is v = −9.5. The first gondola starts at v = −8.3 and leaves 1.20 m for the main route. A floor decal at 1.80 m from the counter reads PLEASE WAIT HERE.

**Aisles.** The usable width is 30 − 0.90 = 29.1 m. With 0.90 m gondolas and aisles of at least 1.50 m, the number of rows is floor((29.1 − 1.5) / 2.4) = 11, and each of the 12 aisles is (29.1 − 9.9) / 12 = 1.60 m wide. Row centres are at −12.5 + 2.5i for i = 0 to 10. Aisle j, numbered from 1, is centred at −13.75 + 2.5(j − 1).

Each row has a rear block of four 1.80 m modules at v −8.3 to −1.1, a 2.0 m cross aisle, and a front block of four modules at v 0.9 to 8.1. That is 88 double gondolas. Each 9 × 7 m area beside the dispensary holds two rows of two modules: home health on the right, and baby and household goods on the left. The totals are 96 doubles, up to 41 wall units and 8 end caps. The sum of 145 stays under the display owner's limit of 600.

**Signs above the aisles.** Aisle blades hang from 2.50 to 2.90 m at the front ends only. The PRESCRIPTIONS band runs from 2.90 to 3.50 m on the wall over the counter, with letters 450 mm high. From the arrival square at (1.5, 19.05), a 1.55 m eye looking at the bottom of the band passes 2.011 m above the floor at v = 8.1 and 2.399 m at v = −1.1. Both are above the 1.70 m gondolas and below the blades. At 32 m, with the game's 56° vertical field, a 450 mm letter is `0.45 / (2 × 32 × tan 28°) × 1080` = 14.3 pixels high on a 1080-pixel screen and 7.1 on a 540-pixel screen.

**Front of the store.** The entrance is a 1.80 m sliding pair centred at u = 1.5 on v = 20. The arrival square is u 0.75 to 2.25, v 18.3 to 19.8.

### Goods zones

This item gives zones to the merchandise and display owners. It does not make its own packages for them or set prices.

- **Drugstore D.** Unscheduled medicines fill the rear block of aisles 4 to 9, except that Schedule III goods take modules 1 and 2 of aisles 5 to 8. Cosmetics have six islands, a beauty counter and the right wall. Seasonal goods have the 8 fronts of the front block in aisle 5. Personal care, snacks and household goods take the rest.
- **Community.** Unscheduled medicines take at least half of the fronts. Schedule III goods stay behind the dispensary counter. Cosmetics have one 900 mm wall bay, plus an island at 200 m² or more. Seasonal goods have two fronts or one end cap. Personal care, snacks and household goods take the rest.
- **Clinic.** All fronts hold unscheduled medicines, and Schedule III goods stay behind the counter.

**The 10 m rule.** The distance from a shelf point to the dispensary is `hypot(max(0, |u| − 6), v + 13)`. A front may hold Schedule III goods only if its farthest corner is within 10 m. For modules 1, 2 and 3, the farthest corners are at 6.50, 8.30 and 10.10 m in aisles 5 to 8, at 6.67, 8.43 and 10.21 m in aisles 4 and 9, and at 7.63, 9.21 and 10.86 m in aisles 3 and 10. Module 3 fails everywhere. Schedule III goods use both sides, which is 4 × 2 × 2 = 16 fronts. The four central aisles are chosen so that staff at the counter can see down each one.

**Cosmetics.** Six islands stand to the right of the entrance at u 4.95, 7.95 and 10.95 and v 11.0 and 14.6. Each is 1,800 × 1,350 × 900 mm with four trays sloped at 15°. A tester stand and a tilting mirror sit on top. A 1.80 × 0.60 m beauty counter stands on the right wall. These sizes are chosen from the reference photograph.

**Seasonal aisle.** The theme changes at local midnight on these chosen dates:

- 27 December starts Valentine and winter care.
- 15 February starts spring and Easter.
- Easter Monday, 29 March in 2027, starts summer and garden.
- 1 August starts back to school.
- The day after Labour Day, 8 September in 2026, starts Halloween.
- 1 November starts winter holidays.

Staff restock two fronts each night while the store is closed, or from 02:00 to 04:00 if it never closes. The 8 fronts of D take four nights and a community shop takes one. Old goods return to stock and are never deleted while a shopper holds one.

### Photo centre and front checkouts

A photo centre appears in drugstores only, or where evidence shows one. In D it fills u −14.5 to −8.5 and v 16.6 to 19.9, which is 19.8 m². It is open on its v = 16.6 side.

- The counter is 2.40 × 0.75 m, centred at (−11.6, 18.2) and facing +u.
- The print machine is 1.5 m along u, 0.9 m along v and 1.3 m high, at (−13.7, 18.2).
- Two kiosks, each 0.60 × 0.60 × 1.50 m, stand at (−9.9, 19.55) and (−8.9, 19.55).
- A white passport panel, 1.0 × 2.1 m, is fixed at u = −14.5, centred at v = 17.1. The subject walks in from the open side and stands 0.50 m in front of it and the staff member stands 1.50 m from the subject.

The kiosk lists photos from the player's phone when `phone-photo-gallery` exists. Prints are 102 × 152 mm. By choice, the machine warms up for 90 s when cold and then makes one print every 6 s, so 10 prints take 150 s from cold and 60 s when warm. A passport set is two 50 × 70 mm prints and is ready 10 minutes after the photo. The camera flashes once for each photo, with at least 0.40 s between flashes. That is 2.5 flashes a second at most, below the limit of 3.

The number of staffed tills is `clamp(ceil(S / 600), 1, 3)`, where S is the sales area in m². The step is chosen so that D, with S = 1,200, has two. D has straight checkout wraps at (−3.5, 15.0) and (−6.5, 15.0), with customers on the −v side, and two self-checkouts at (−9.2, 14.4) and (−10.7, 14.4). A community shop under 200 m² may use one desk for both retail and prescriptions, bound under two separate checkout keys.

### Prescription work

A prescription job has these stages: `received`, `entered`, `filling`, `checking`, `bagging`, `ready`, `collected`. It can also be `held` or `returned`. Entry takes 2 minutes, filling 5, the pharmacist's check 3 and bagging 2. The total is 12 minutes of game time. These values are chosen, with no source. Assistants do entry, filling and bagging, which is 9 minutes for each job. Only a pharmacist checks.

With no assistant or one, jobs do not overlap, so job n is ready at 12n minutes and the 10th at 120. With a = 2 or more assistants, a new job starts every `max(9 / a, 3)` minutes. That is 4.5 minutes for two. For three it is 3 minutes, so job n is ready at 12 + 3(n − 1) and the 10th at 39. Serving a customer pauses the server's own job and never loses it. A job that would finish after the dispensary closes stops at its stage and continues at the next opening.

The clerk quotes the ready time rounded up to the next 5 minutes. A bag not collected after 14 days returns to stock and the job becomes `returned`. The 14 days is chosen as two weekly pay periods.

When `clinics-pharmacies-and-health-cards` exists, it owns who has a prescription, what it is for and what it costs. Until then a local `PrescriptionSource` adapter makes resident jobs. It creates at most one job every 15 open minutes in a community shop and one every 6 in a drugstore. Both are slower than the matching work rates of 12 and 3 minutes, so the queue cannot grow without limit. Each fallback bag costs 1,200 cents, which is the existing price of the pharmacy box in container-contents. The adapter never gives the player a job.

### Player pickup timeline

This is the timeline for a ready bag at a staffed station with a clerk free. Reach and card times come from the checkout owner. The other times are chosen to look unhurried.

- At 0.00 s E is pressed. The clerk faces the player and asks for a name.
- At 3.00 s the name is found on the screen.
- At 3.50 s the clerk has turned to the bins, and at 3.80 s lifts the bag.
- At 4.30 s the clerk has turned back.
- At 4.60 s the bag is on the counter and the price shows on the reader.
- At 5.60 s, an example time, the player presses E again to pay by card. The game waits for this.
- At 5.79 s the card makes contact and payment settles once.
- At 6.17 s the reader is back and the hand starts towards the bag.
- At 6.47 s the hand makes contact and the bag moves to the player.
- At 6.77 s the hand has recovered and the next input is accepted.

These rules cover the other outcomes:

- **Hold and release.** Holding E does nothing more than a press. Releasing it does not cancel.
- **Buffer.** One press made in the last 0.20 s before a decision point is kept and used at that point. Any other early press is ignored. Arbitration has no buffer, so this item keeps the press itself.
- **Cancel.** Walking more than 1.20 m from the station before 5.79 s cancels the pickup. The clerk returns the bag to its bin in 0.80 s. Nothing is charged.
- **After payment.** Leaving after 5.79 s leaves a paid bag on the counter. It stays the player's. The clerk returns it to the bin after 60 s, and the player can collect it later at no cost.
- **Miss.** If the hand cannot reach the bag because something blocks it, the bag stays on the counter and the arm recovers in 0.30 s.
- **Zero price.** Payment is skipped and the reach begins when the bag is set down.
- **Not ready.** At 3.00 s the clerk gives the quoted time and the exchange ends at 4.00 s.
- **Theft.** Grabbing an unpaid bag will go through `ShopStock.take`. Until that exists, no grab is offered.

Drop-off uses the same start. The player gives the paper at 0.30 s contact, and the job is `received` at 1.00 s.

### Consultation

About one pickup in ten needs a talk. The share is chosen so that the booth is often free. The resident enters, closes the door in 0.70 s, sits, talks for 180 s and leaves. The pharmacist cannot check jobs during that time. The booth holds one customer and one companion. The player can use it, open the door on others, or knock. Opening the door makes both people stop talking and look up. The talk restarts 2 s after the door closes and ends after 20 s if it stays open.

### Pharmacist absence

The dispensary has its own hours, from published data where they exist. If none are known, it uses the store's hours and the record says `hours: inferred`. The pharmacist must be on the premises for any Schedule I, II or III sale.

At dispensary closing time, or when the last pharmacist leaves:

1. The three pickup and drop-off stations stop taking new customers. A customer already being served is finished.
2. The shutter closes the opening from 1.065 to 2.90 m. At 0.20 m/s the 1.835 m takes 9.2 s.
3. Staff lock the 16 Schedule III covers by hand at 1.2 s each, which is 19.2 s plus walking. Each cover is a clear 1.8 × 1.7 m panel.
4. The staff gate and booth lock.
5. Front tills keep selling unscheduled goods and refuse any scheduled line. The screen says PHARMACIST REQUIRED.

Opening runs the same steps in reverse. If the shutter comes within 50 mm of a body or object, it stops, rises 0.30 m and waits 3 s. It never pushes, crushes or damages anyone. An arm or bag in the opening counts as an obstacle. After three failed attempts the staff member clears the counter by hand.

In a community shop with no front staff, the whole shop closes when the pharmacist leaves.

### Safe

Every dispensary has one drug safe, 600 × 600 × 900 mm and about 160 kg, bolted to the floor. The mass is chosen. It is this item's own model and delay timer: the three safes planned in back-of-house-rooms are smaller, hold money, and their `authorise` only records that somebody learned the code. An authorised opening takes 300 s after the code is entered, which is the 5-minute legal minimum. The keypad shows the remaining time. Notices 279 × 432 mm at each public entrance and in the dispensary say that the safe has a time delay. The contents, alarms and any break-in belong to `heist-pharmacy-safe`.

### Contact, breakage and materials

- **Counter.** It is solid to people and objects. Its top uses a `laminate` physics material, which milestone 1 must register because physics rejects unknown names. Items can be placed on it. A player may climb it through the normal climbing rules, which counts as entering a staff area.
- **Booth walls.** They are solid partitions. The door is a solid leaf with a narrow frosted strip. The staff window panes are glass and use the damage model's glass profile. A broken pane becomes an opening with strength 0 in the audio system.
- **Bottles and boxes.** Dispensary bottles are plastic. They fall as physics objects from the nearest six bays only, and cause no damage when they hit a person.
- **Cosmetics.** Glass tester bottles can break and powder compacts can crack. Both leave marks through the damage owner.
- **Shutter and covers.** Hits dent the aluminium shutter but bare hands do not open it. The clear polycarbonate covers flex rather than shatter.
- **Two bodies at a door.** The booth door stops and reopens when it meets a body. Neither person is moved or hurt.

### Existing rooms

The three rooms below were measured from the code. Layouts stay as they are, and all three keep level floors. The additions are inferred, because no interior photograph of these shops was found.

The rooms already hold standing residents called patrons: P has one, behind its register, and W has three, behind the rear counter. They never move. Reuse them as the first pharmacy staff. `crowd.ts` and `perception/rooms.ts` build each one's resident ID from its position in `room.patrons`, so add new patrons at the end only. Removing or reordering one makes residents swap identities and memories.

**P, the Pharmasave at 170 University Avenue West, block 39606062.** The room is 135.2 m². Its staff area is a sealed pocket: there is no way for a worker to walk in.

- Cut a 0.90 m staff gate in the divider at u 1.30 to 2.20, v = −3.755.
- Build the consultation booth in the empty nook at u 1.22 to 3.465, v −3.755 to −1.42. It has about 2.25 m of clear width, a full partition, a 0.90 m sliding door on the v = −1.42 side, and a window onto the return desk. Staff cannot use the new gate during a consultation, because it opens into the booth. The booth's right wall stands against the existing wall shelves, so their first 2.0 m, v −3.43 to −1.42, is emptied.
- Keep the one register and bind it as both the retail and the prescription checkout.
- Put a 0.90 m seasonal end cap at the front end of the wellness island, u 0.854 to 1.754. It replaces the NATURAL end unit that `shelving` builds there today.
- Queue places are the counter at (−0.816, −0.87), then (−0.016, 0.9) and (−0.016, 1.8). The second place is 1.94 m from the first customer.

**W, the Westmount Place Pharmasave, block 7030787399.** P and W are on game level 1. The room is 348.4 m² with four registers. Its staff side is also sealed to a body: the gaps at the counter ends are 0.43 m and a walking player needs 0.58 m.

- Cut a 0.90 m hatch gate in the rear counter, centred at u = −2.46.
- Build the booth at the left end of the counter, u −6.265 to −3.60, with its front at v = −2.72. Its inner depth is 1.34 m plus 0.485 m of knee space, which is 1.825 m. It leaves a 1.45 m route to the islands. The register at u = −4.267 becomes the protected consultation key.
- Keep the postal counter and the front till. The front till is the ordinary checkout.
- Queue places are (−0.651, −3.67), then (−0.651, −1.87) and (0.25, −1.87).

**S, the Student Health Pharmacy in the Student Life Centre, block 43250627, level 0.** The room is 149.5 m².

- Keep the 7.3 m desk as the prescription counter. Its staff side is open at both ends today. Three closures are needed: a gate at u = −38.8 across v −2.87 to −1.28; a partition with a 0.90 m staff gate at v = 6.6 across u −42.43 to −40.42, from the wall to the first market shelf; and a fixed panel at v = 6.0 across u −39.81 to −39.26, from that shelf to the desk. A flood fill of the room's barriers, for radii of 0.29 and 0.35 m, reached the staff side with the first gate alone and not with all three.
- Add bins, sinks, a fridge and the safe on the staff wall at u = −42.43. Put the booth beside the waiting benches at u −33.4 to −31.0, v −2.85 to −0.45, with its door on the v = −0.45 side.
- The map source says level −1 and the game places it on level 0. Keep the game's level.

### Interfaces to numbers owned elsewhere

Once connected, the dependencies supply arrival squares, route widths, till and gondola sizes and checkout contact times. If one changes, this item reruns its layout check.

## States and edge cases

- **Open with a pharmacist.** All stations are active.
- **Open without one.** The shutter is down, covers are locked and front tills sell unscheduled goods.
- **Closed.** Front doors are locked, night lights are on and no residents are inside.
- **Seasonal change.** Two fronts are empty or mixed and a stock cart stands in the aisle.
- **Power cut.** The shutter stays where it is and can be cranked by hand in 40 s. The reader, kiosks and fridge light go off. The safe stays locked. The fridge keeps its goods for 4 hours, a chosen limit, then jobs that need it become `held`.
- **All bins full.** New jobs stop at `checking`.
- **Player inside at closing.** The closing owner asks them to leave. The booth is not locked until it is empty.
- **Player behind the counter.** The space is a restricted region. No shared trespass owner is built, so until one is, staff only stop serving.
- **Two residents want one station.** The first claim wins and the other takes the next place. A fourth resident shops, sits down or returns 30 minutes later.
- **Resident dies, leaves town or is removed.** Their job is `held`, then `returned` after 14 days.
- **Clerk interrupted by violence.** The exchange cancels. An unpaid bag stays on the counter. A paid bag belongs to the payer.
- **Save during a pickup.** Before payment, reload at the start with the bag in its bin. After payment, reload with the bag paid and ready to collect.
- **Save during a shutter move.** Reload at the saved height with the move continuing.
- **Time skip or unloaded store.** Jobs, closing steps and seasonal nights advance by calculation, with the same result as waiting.
- **Daylight saving change.** Jobs use elapsed seconds. Hours and seasonal dates use the local calendar.
- **Room too small for the class.** Drop the photo centre, then cosmetics islands, seasonal fronts and the second pickup station. Never drop the booth, accessible section, sinks or safe.
- **Room under 18.6 m².** Refuse the pharmacy layout and report the unit for review.
- **Hosted pharmacy with no host interior.** Publish the record as `waiting-for-host` and build nothing.

## Interfaces

Code lives in `src/things/pharmacy-interiors/`, Blender sources in `tools/things/pharmacy-interiors/` and models in `public/assets/things/pharmacy-interiors/`. The feature starts from `thing.ts` with `setup(ctx)`.

### What this item offers

```ts
interface PharmacyInteriors {
  current(unit: string): PharmacyRecord | undefined;      // class, zones, station ids, evidence
  station(unit: string, role: PharmacyRole, observer?: string): StationPose | undefined;
  jobs(unit: string): readonly PrescriptionJob[];         // id, owner, stage, readyAt
  submit(unit: string, order: PrescriptionOrder): Receipt; // refused if closed, held or duplicate
  collect(unit: string, job: string, actor: string): Receipt;
  dispensary(unit: string): { open: boolean; shutter: number; covers: boolean; reason: string };
  openSafe(unit: string, actor: string, code: string): Receipt; // starts the 300 s delay
  region(unit: string): RestrictedRegion[];               // dispensary, booth staff side, photo staff side
  theme(unit: string, at: number): SeasonalTheme;
  audit(): PharmacyAudit;                                  // one row for every map record
  subscribe(listener: (event: PharmacyEvent) => void): () => void;
}
type PharmacyRole = 'drop-off' | 'pickup' | 'accessible' | 'consult-customer' | 'consult-staff'
  | 'entry' | 'fill' | 'check' | 'will-call' | 'safe' | 'photo' | 'beauty';
```

Events are `job-stage`, `presented`, `consultation-started`, `consultation-ended`, `dispensary-opened`, `dispensary-closed`, `safe-opened`, `theme-changed` and `photo-ready`. `Receipt` carries an ID, a result and a reason. Sending the same order ID twice returns the first receipt.

### What this item uses

List only built features in `requires`: `door-handling`, `inventory-and-ownership`, `economy`, `damage-model`, `physics-and-ragdoll`, `level-of-detail`, `localized-text-system`, `audio-system`, `game-clock`, `resident-model`, `perception`, `interaction-arbitration` and `save-state`. A missing required ID, or any error thrown in `setup`, stops every feature and the map, so "missing" below never means a failed built feature. `ctx.get` throws for an ID that is not in `requires`. Export `connectPharmacies(ctx, {layout, shelving, goods, checkout, stock, staff, rooms, queues, health, photos, lane})`, which each later provider calls when it is built. An unknown key throws. Until then the third column applies.

None of these owners is built:

| Owner | Use | Until it is connected |
| --- | --- | --- |
| shop-layout-generator | `prepare`, `station`, `routeBatch`, `validate`. P, W and S are passed as fixed observations | Only P, W, S and the test room D exist, from the positions here |
| retail-shelving-and-displays | `propose`, `fit`, `bind`, `zones`, `points` | Existing shelves remain. D uses plain blocks of the same sizes |
| shop-merchandise-generator | `registerFixture` and `plan` | Existing printed shelf faces remain |
| checkout-counters-and-tills | `propose`, `bind`, `begin`, `contact`, `cancel`, `receipt`, with separate retail and prescription keys | A local pickup adapter runs the timeline above and settles through economy |
| shop-stock-and-assortment | `line`, `quote`, `hold`, `pick`, `checkout`, `take`, `recover`. It keeps every price and the prescription gate | A local list sells the prescription bag and one test line, toothpaste |
| business-hours-and-staffing | `roster`, `duties`, `windows` | During published hours, one pharmacist with one assistant, or with three in a drugstore |
| back-of-house-rooms | Stock and staff rooms | The rear door is locked |
| queues-and-waiting | Queue claims | A local list of three places for each station |
| clinics-pharmacies-and-health-cards | Prescriptions, coverage and price | The `PrescriptionSource` adapter |
| phone-photo-gallery | Photos for the kiosk | The kiosk says OUT OF SERVICE. Passport photos still work |
| drive-through-lanes | A window at AlphaMed, the one mapped drive-through | The indoor counter works |

These are built:

- `economy` supplies `registerPrices`, `quote`, `settle` and `receipt`. Its catalogue has no pharmacy line, and `quote` reports `missing` until one is registered. Register prescriptions with tax class `zero` and toothpaste as `ordinary`.
- `damage-model` and `physics-and-ragdoll` supply material profiles, bodies and `drive` for the shutter. Debris waits for breakage-and-debris, which is not built.
- `door-handling` mounts the booth door and staff gates.
- `game-clock` takes a participant for jobs, closing and seasonal nights, so a skip and waiting agree.
- `audio-system` plays the shutter motor, label printer and bag, and takes the booth door surface.

Interaction uses the shared arbitration slot `interact` with intent `use` and priority 150. Arbitration ranks direct aim before priority, so aiming at the clerk's body can choose Talk, which has priority 100. Make the clerk's body a target of the pickup offer while a station is active. Talk finds only residents in `crowd.selected`, so pickup must not depend on it.

Residents in rooms stand still today. Nothing walks them to a queue or a chair. Milestone 3 must add those bodies and their routes, and must add them to `crowd.selected` if the player is to talk to them.

### Hooks for later items

- `job-pharmacy-assistant` uses the `entry`, `fill`, `will-call` and `pickup` stations, `submit`, `collect` and the job stages. The `presented` event carries the shown paper, so a forged prescription can be refused.
- `heist-pharmacy-safe` uses the `safe` pose, `openSafe`, the `safe-opened` event, `region` and the shutter state.
- `health-care-workers` uses the `check` and `consult-staff` stations. The October flu-shot queue uses the booth and its queue.
- `shoplifting-and-loss-prevention` uses `region` and ordinary sight.

### Saved data

The save holds jobs that are not finished, the shutter height, cover locks, the seasonal change position, photo orders and the paid bags waiting at a counter. It uses the feature's own world version 1. A job is estimated at 80 bytes, so 108 jobs take about 8.6 kB. Milestone 3 must measure this. Models, zones and routes are never saved. A job that cannot be read is dropped, and any amount paid stays in this save as a credit note.

### Existing code to change

- `src/shopgoods.ts` and `src/plaza.ts` for P.
- `src/shops-west.ts` and `src/shops-west-plan.ts` for W.
- `src/student-rooms.ts` for S.
- `src/shops.ts`, which dispatches to both Pharmasave rooms and serves shop actions.
- These need a check but probably no change: `src/arcade.ts`, `src/buildings.ts`, `src/shops-portico.ts`, `src/life-market.ts`, `src/room.ts`, `src/interiors.ts`, `src/service.ts`, `src/crowd.ts`, `src/sound.ts`, `src/venues.ts`, `src/things/perception/rooms.ts`, and `campus.ts` and `catalogue.ts` in `src/things/map-icon-set/`. The pattern in `venues.ts` picks a floor-plan style, not opening hours.
- Tests to rerun, all in `tests/` and ending `.test.mjs`: `shops`, `shops-art`, `shops-photos`, `shops-seats`, `plaza-fascia`, `life-centre`, `life-centre-photos`, `rooms`, `occlusion` and `city-life`. `tests/world.mjs` is their shared helper. Also run `npm run check`, `tools/shops-check.mjs`, `tools/shop-marks.mjs` and `tools/plaza-signs.mjs`.
- `tools/world/findings/contributor-activity-2/replay.mjs` expects no action at Pharmasave. Update it when pickup arrives.

Neither Pharmasave sells anything today, so no current sale has to be moved.

## Coverage

The wishlist says 44 pharmacies. The map extract, between 43.3 and 43.6° N and 80.3 and 80.7° W, has more:

- 88 features in the two cities: 79 tagged `amenity=pharmacy` and 9 tagged only `shop=chemist`. 17 of the 88 are mapped as outlines.
- By name: Shoppers Drug Mart 17, Pharmasave 14, Rexall 7, Costco 2, Sobeys 1, Walmart 1, unnamed 3, and 43 others.
- 32 have opening hours. One has a drive-through.

Two pairs are probably duplicates. The two Shoppers records on Ottawa Street North, n12922031801 and n2508919563, are 50 m apart. The Rexall outline w145438893 and the unnamed node n1616131240 are 80 m apart. A person must review both pairs before either record is dropped.

The audit has one row for each of the 88 records, with one of these outcomes: `authored`, `hosted`, `generated`, `duplicate`, `closed`, `waiting-for-host` or `needs-unit`. Today 3 records are authored rooms (P, W and S) and 4 are hosted inside a Sobeys, a Walmart and two Costcos. The other 88 − 3 − 4 = 81 must each reach an outcome. The item is complete only when no row is empty and every `needs-unit` row names the missing building or unit.

Six records lie inside the current detailed map: P, W, S, the Shoppers at 75 King Street South, Cure Plus and University Pharmacy. The last three wait for buildings with interiors.

Real names stay as map data. Signs inside use fictional marks from the sign generator.

## Art direction

- **Drugstore.** It is bright, clean and slightly too full, with white shelving, pale speckled tile, and a white deck with straight lines of light. Each chain has one strong colour on shelf lips, blades and the wall band. The dispensary is calm white and light wood.
- **Community.** It is warm and a little worn, with ceiling tiles, wood-grain laminate, handwritten notices, a small plant and a wall clock that shows the right time.
- **Cosmetics.** Fixtures are darker, with small bright spots, glossy trays and a mirror with a cheap reflection of the room.
- **Light.** The sales floor is 4,000 K and the cosmetics area 3,000 K. The booth has its own soft light, so the frosted strip in its door glows when it is in use.
- **Text.** Drug labels use invented names and numbers. No real drug, brand or pharmacy logo appears. The required notices are the project's own designs: a point-of-care symbol at the entrance, a notice to patients, a usual fee notice at the counter and the safe notice.
- **Wear.** Kick plates are scuffed and the counter has a shiny patch at each pickup station.

**Sound.** The label printer chatters for 1.2 s. Pills rattle on a tray, bags crackle and a stapler clicks. The shutter motor hums for the full 9.2 s and ends with a soft thud.

**Models and detail levels.** Use three shared 512 × 512 maps for the item: base colour, normal, and packed surface values. They take 1.05 MB compressed as BC7 or ASTC, or 4.19 MB uncompressed. Bottles are instanced, with labels from an atlas.

These full-detail triangle counts for D are chosen:

- The dispensary has 78,000: counter 24,000, booth 14,000, 42 bays at 600, and bench, sinks, fridge and safe 14,800.
- Six cosmetics islands at 8,000 have 48,000, and the photo centre has 26,000.
- 16 locked covers at 800 have 12,800, and signs have 2,400.
- Bottles have 120,960: the 504 nearest at 96 and 3,024 at 24.
- The total is 288,160.

The full bottle model is used in the six nearest bays, normally within 6 m. The 24-triangle model follows, then flat shelf cards with depth beyond 18 m. At 6 m a 60 mm bottle is `0.06 / (2 × 6 × tan 28°) × 540` = 5.1 pixels wide, and at 18 m it is 1.7. The level-of-detail service chooses by projected size in pixels, not by metres, so pass it these sizes as limits. If a level fails the detail check at these distances, move its change farther away. Do not loosen the pixel limit.

The art bench decides the final look. If this item has no approved picture, calibrate exposure on the Arts Quad bench and record that choice.

## Milestones

```json
[
  {"title": "Dispensary counter, platform and consultation booth", "goal": "Build the counter kit, accessible section, privacy screens, platform with ramp, staff gate and consultation booth, and fit them to both Pharmasave rooms and the reference drugstore."},
  {"title": "Dispensary stock, medicine aisles, cosmetics and seasonal zones", "goal": "Fill the bays with instanced bottles, assign scheduled and ordinary goods to zones under the 10 m rule, and add cosmetics islands and the dated seasonal displays."},
  {"title": "Prescription drop-off, filling, pickup and consultation", "goal": "Let residents and the player hand in, wait for, pay for and collect prescriptions, with the privacy queue, will-call bins, booth talks and saved jobs."},
  {"title": "Pharmacist absence, shutter, locked covers and safe", "goal": "Close the dispensary while the front shop keeps trading, refuse scheduled goods at the tills, and provide the time-delayed safe and its hooks."},
  {"title": "Photo centre and front checkouts", "goal": "Add print kiosks, the print machine, passport photos, staffed tills and self-checkouts to drugstores, with working fallbacks when phone photos are missing."},
  {"title": "Every pharmacy in both cities", "goal": "Give each of the 88 map records an audited outcome, build every pharmacy with an available unit, retrofit the Student Health Pharmacy, and pass the performance and detail checks."}
]
```

## Acceptance checks

### Common setup

None of these checks has been run. A script built the P, W and S positions from the room code and found each at least 0.45 m clear of today's barriers. The builder of milestone 1 must confirm the camera views in the running game on Ralph, the project's Mac mini.

Only the capture harness exists today. Milestone 1 supplies `tools/things/pharmacy-interiors/check.mjs --case N --out DIR`, which writes harness cases, and a `registerCapture('pharmacy-interiors', {prepare, ready, observe, dispose})` fixture that builds a stage, places actors and reports a snapshot. Its parameters grow by milestone: 3 adds jobs, money and clerks; 4 adds rosters and power; 5 adds photos; 6 adds audit and stress.

- Use Chrome with Metal at 960 × 540 pixels, scale 1, en-CA, Toronto time, muted, with fresh storage.
- Set the case fields `when` to `2026-10-06T13:00:00-04:00`, `sky` to `Clear` and `seed` to 421. Replacing `Date.now` alone does not move the game's clock. Set `level` to 1 for P and W and 0 for S.
- Set `wait` to game, fonts, terrain and pose, and the fixture's `ready` to the room and models.
- A case runs at most 216,000 ticks, one hour at 60 Hz. Reach later times with a game-clock skip.
- A new player has 4,500 cents in cash and 0 in chequing, so for card checks the fixture posts 4,500 cents to chequing through economy and supplies a card credential.
- Pitch is 0.20 unless stated. Yaw and pitch are in radians. Positions are at the feet.
- Hold unrelated residents and traffic still. The floor is dry and level.
- In every check, capture the normal view and the wide view at the start and after each result.
- Time 0 is the first input. Release each key press after 0.05 s. Allow one 60 Hz frame, 0.017 s, on every timed event, and 0.001 m on every length.

Floor heights are 6.423 m in P, −0.603 m in W, −0.409 m in S and 0 in D. Yaw is −0.688 in P, 0.677 in W, −0.291 in S and 3.142 in D, except 0.883 at P booth.

Each pose has its room position first and its world position (east, south) second:

- P normal: (−0.016, 2.8), (245.498, −206.139).
- P counter: (−0.816, −0.87), (243.787, −202.795).
- P booth: (1.67, −2.6), (240.768, −203.036).
- P door: (1.09, 7.0), (247.309, −210.087).
- W normal: (0, −1.87), (375.338, 930.705).
- W front: (−3.96, 12.9), (369.172, 916.711).
- W counter: (−0.651, −3.67), (376.973, 931.700).
- S normal: (−35, 2), (−266.540, −194.865).
- S far: (−33.5, 2), (−266.109, −196.302).
- D counter: (−1.5, −11.0), from D's origin.
- D arrival: (1.5, 19.05), from D's origin.

D is a test room that is never saved in the city. The harness refuses a pose that is blocked or outside the world, so the milestone 1 fixture must build D at a clear origin inside the world, which the builder chooses and records, and add it to every D position here.

The normal view of a check is the player's camera at the "normal" pose of its room, or D counter in D. The wide view is a fixed harness camera with a 56° vertical field, which all pixel sizes here assume. The player's own camera starts at 55°. D's wide camera has its eye at (1.5, 3.60, 19.0) and looks at (1.5, 1.40, −13.0). In P and W it stands at P door and W front, 2.40 m above the floor, and looks at the middle of the counter top.

### Checks

1. **Milestone 1, normal and wide view in P.** Expect one counter, one booth with a closed door, and one gate in the divider. The gate's clear width is 0.90 m. A 0.35 m radius actor walks from P door through (−0.016, 6.6) and (−0.016, 0.9) to P counter with no contact. The path is 1.18 + 5.70 + 1.94 = 8.82 m long. A worker walks from (2.3, −0.8) through the booth and gate to (1.75, −4.3).
2. **Milestone 1, reference drugstore.** Measure D's counter sections. They are 1.80, 1.80, 1.80, 1.20, 1.80, 2.40 and 1.20 m and add up to 12.0 m. The customer top is 1.065 m, the accessible top is 0.860 m with knee space of 0.90 × 0.70 × 0.50 m, the platform is 0.150 m and the ramp is 1.80 m long.
3. **Milestone 1, edge case at the booth door.** Set P booth. At 0 s press E on the door, and at 0.30 s place a second actor in the doorway. The door stops and reopens. Neither actor moves more than 0.01 m and neither loses health. Remove the actor at 2.0 s and press E at 2.5 s. The door is closed at 3.2 s. For a line from the seated customer through the door to (2.3, −0.8), the audio system's strength is 0.75, a gain of 0.354 with a 2,000 Hz filter. Open it, and the strength is 0. In W, confirm that the booth leaves at least 1.45 m of route to the islands from W normal.
4. **Milestone 2, zones in D.** The audit reports 88 + 8 = 96 double gondolas and 16 Schedule III fronts. The largest distance from the dispensary to a Schedule III front is 8.30 m. Force one Schedule III line into module 3 of aisle 5. The planner refuses it, because 10.10 m is over 10 m. In P and W no Schedule III line is on a public shelf.
5. **Milestone 2, sight from the entrance.** Use D arrival with pitch 0. Cast a ray from 1.55 m above the feet to (1.5, 2.90, −13). It passes 2.011 m high at v = 8.1 and 2.399 m at v = −1.1, and it hits nothing. In the wide view at 1920 × 1080, the band's letters are 14 ± 1 pixels high, and PRESCRIPTIONS can be read.
6. **Milestone 2, edge case in the seasonal calendar.** Stage D with `when` just before each date. At 23:59 on 31 October 2026 the theme is Halloween, and at 00:00 on 1 November it is winter holidays. After one closed night 2 of the 8 fronts are new, and after four nights all 8 are. On 28 March 2027 the theme is spring and Easter, and on 29 March it is summer and garden. A shopper who holds an old item during the change keeps it. The total stock count is the same before and after.
7. **Milestone 3, pickup in P.** Set P counter with one ready bag at 1,200 cents, a clerk free and 4,500 cents in chequing, posted by the fixture. Press E at 0 s and again at 5.60 s. The bag is on the counter at 4.60 s, payment settles at 5.79 s, the bag moves at 6.47 s and control returns at 6.77 s. Chequing has 4,500 − 1,200 = 3,300 cents and cash is unchanged. Aiming at the clerk's body still selects the pickup, not Talk. Extra presses at 1.0 s and 6.0 s change nothing.
8. **Milestone 3, edge cases in pickup.** Repeat check 7 four times from a reset. (a) Walk 1.30 m away at 5.0 s. The bag is back in its bin 0.80 s after the player crosses 1.20 m, and chequing has 4,500 cents. (b) Pay, then walk away at 5.90 s and stay away for 70 s. The bag is in the bin, marked paid, and a second pickup charges nothing. (c) Put a solid box between the hand and the bag. The bag stays, and the arm recovers in 0.30 s. (d) Save at 5.0 s and at 6.0 s and reload each. The first has no charge and the bag in its bin. The second has one charge of 1,200 cents and a paid bag.
9. **Milestone 3, work rate and queue.** Stage D with one pharmacist and three assistants, then submit 10 orders at 0 s. The jobs are ready at 12, 15, 18 and so on up to 39 minutes. In P, with one of each, they are ready at 12, 24 and so on up to 120 minutes. Run both as 120 clock skips of 1 minute and again as one 120-minute skip, and play the first 12 minutes of P live. The stages match exactly. Three residents at pickup 2 stand 0.45, 2.25 and 3.15 m from the counter. A fourth does not join the queue.
10. **Milestone 3, consultation in P.** Send a resident who needs a talk and watch from (2.3, −0.8). The door closes in 0.70 s and the talk lasts 180 s. No job is checked in that time. The player hears the voices at strength 0.75, and the captions show a murmur with no words. A resident standing beside the player gets no understood words from perception.
11. **Milestone 4, closing in D.** Set the dispensary to close at 21:00 and the store at 24:00. At 21:00 the shutter starts, and it is closed 9.2 s later. All 16 covers are locked. At 21:05 the front till, which is a plain local till until milestone 5, sells toothpaste at 399 cents plus 52 cents tax, 451 in total, and refuses a Schedule III line with PHARMACIST REQUIRED. No scheduled line can be picked, held or sold until opening.
12. **Milestone 4, edge case under the shutter.** Start the shutter and place the player's arm in the opening at 1.40 m height. The shutter stops when its edge is within 0.05 m, rises 0.30 m and waits 3 s. The player loses no health and is not pushed. Cut the power halfway through a second run. The shutter stays at its height, and a crank closes it.
13. **Milestone 4, safe.** Send an authorised opening at 0 s in D. The safe is still locked at 299 s and opens at 300 s. A second request during the delay does not restart it. An unauthorised request returns a refusal. The entrance notice, beside the door at u 0.3 on v = 20, faces the street behind the D wide camera. So photograph it from (1.5, 1.6, 23.0) looking at (0.3, 1.5, 20.0). It measures 0.279 × 0.432 m.
14. **Milestone 5, photo centre and tills.** Put the player at (−9.9, 0, 18.7) in D with yaw 0 for the normal view, and use a wide recorder at (−7.0, 2.8, 14.0) looking at (−12.0, 1.1, 18.2). The fixture connects a test photo provider with 10 images, because `phone-photo-gallery` is not built. Order 10 prints with a cold machine. The last print is ready at 90 + 10 × 6 = 150 s. Order 10 more at once, and they take 60 s. Take a passport photo, and two 50 × 70 mm prints are ready after 10 minutes. The audit reports 2 staffed tills and 2 self-checkouts.
15. **Milestone 5, edge cases.** Repeat the views of check 14. Start without the test photo provider. Both kiosks say OUT OF SERVICE, no error is logged and the passport service still works. Press the camera button 10 times in 1 s. No more than 3 flashes appear in any second, and the shortest gap is at least 0.40 s. Stage W, and no photo centre appears.
16. **Milestone 6, Student Health Pharmacy.** S far is the wide view. The desk is the prescription counter, and a clerk walks from (−39.9, −2) to (−41, 2) with no contact. Today a public actor can reach (−41, 2) by the front gap and by (−41.5, 7). For the edge case, close both gates. The same actor cannot reach it by either way or between the shelf and the desk, and the restricted region reports entry only if the actor climbs over.
17. **Milestone 6, both cities.** Generated rooms need shop-layout-generator to be built and connected first. Run the audit against the dated extract. It returns 88 rows and no empty outcome. Authored plus hosted is 3 + 4 = 7, and the other 81 rows each have an outcome. Each duplicate row names the person who reviewed it. Every generated room has a dispensary of at least 9.3 m², a booth, an accessible section, two sinks, a safe and a clear route from the door to pickup. Capture P, W and one generated room of each class that exists.
18. **Milestone 6, performance.** On Ralph, stage D with 30 residents. Let it run for 120 frames, then record 600 frames with the item and 600 without it. The item adds at most 40 draw calls, 288,160 triangles and 2.0 ms at the 95th percentile. These three limits are chosen and nothing has been timed. Milestone 1 must first measure P, W and an empty D on Ralph, then register the cost with performance-budget, whose `limits` throws without a calibrated session. The three maps use at most 1.05 MB compressed. Enter and leave the store 20 times. The counts of geometries, textures and listeners return to their first values.
19. **Milestone 6, reduced against full detail.** Freeze D at the D counter pose and compare each detail level with full detail at its change distance, 6 m for bottles and 18 m for shelf cards, in daylight and at night. Use 960 × 540 without temporal smoothing. The covered pixels are identical, and no pixel differs by more than 1 code value out of 255 in any colour channel. Repeat in the wide view.
## Out of scope

- Illness, prescribing, drug effects and health card coverage belong to `clinics-pharmacies-and-health-cards` and `healing-and-treatment`.
- Working in a pharmacy, forged prescriptions and flu shots belong to `job-pharmacy-assistant`.
- Robbing the safe, its contents and alarms belong to `heist-pharmacy-safe`.
- Prices, stock counts, delivery and theft rules belong to the stock and loss-prevention owners.
- The four dependencies supply shelf, till and package models.
- The lane item owns the drive-through lane outside AlphaMed.
- Hospital dispensaries, the rest of host stores and the postal counter in W are not changed.
- The game never shows real drug names, doses or medical advice.
