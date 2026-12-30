# What is inside drawers, cupboards, fridges and closets

## Summary

Open a kitchen drawer in a Waterloo bungalow and there is a cutlery tray with enough forks for the people who live there. The bathroom cabinet holds a prescription with a resident's name on it. One bedroom drawer may hide an envelope of cash under folded clothes.

This item decides what every generated store contains, issues each object once through [Inventory](inventory-and-ownership.md), places it so it can be seen and lifted, and makes the owner notice when it is gone. An emptied store stays empty until somebody refills it.

[Furniture interactions](furniture-interactions.md) opens fronts, [pick up and hold](pick-up-and-hold.md) lifts objects and [the furnishing generator](room-furnishing-generator.md) supplies stores and their users.

## References

The web sources were read on 23 December 2026. No video was played, so no timing here was counted from footage. The check setups and engine behaviour below were tested in the running game that day on an M3 Pro Mac.

- [Red Dead Redemption 2 looting discussion](https://steamcommunity.com/app/1174180/discussions/0/1750142582988927026/) and a [mod that shortens the same animations](https://www.nexusmods.com/reddeadredemption2/mods/1958). A search summary reports up to about five seconds for every drawer, which is player report and not a measurement. Show everything at once.
- [Nintendo Life review of Thief Simulator](https://www.nintendolife.com/reviews/switch-eshop/thief_simulator), 14 May 2019. The reviewer describes "slowly opening drawers and cupboards in search of jewellery or cash". Valuables must therefore be uncertain and unmarked.
- [PCGamesN on burglars in The Sims 4](https://www.pcgamesn.com/the-sims-4/robbery-burglars), 25 February 2025. Residents there react strongly to a thief. Here one who saw nothing knows only that something is missing.
- [Understanding decisions to burglarize, summarised 14 September 2020](https://www.activeresponsetraining.net/understanding-decisions-to-burglarize-from-the-offenders-perspective). More than 400 imprisoned burglars sought cash (79%), jewellery (68%), electronics (56%) and prescription drugs (44%), and went first to the main bedroom and bathrooms. This item therefore puts valuables in bedrooms and medicine in bathrooms.
- [Bank of Canada 2024 Methods-of-Payment Survey](https://www.bankofcanada.ca/2025/08/staff-discussion-paper-2025-12/), August 2025. In 2024, 22% of Canadians held cash outside a wallet, purse or pocket, with a median of $200 among holders (section 3.1.1 and Table 2, read in the paper). They hold $20 notes most often. [BNN Bloomberg's report](https://www.bnnbloomberg.ca/business/economics/2025/08/14/canadians-are-holding-more-cash-in-their-wallets-bank-of-canada-finds/) of 14 August 2025 adds that lower-income respondents held the least cash.
- [Statistics Canada, prescription medication use 2016 to 2019](https://www150.statcan.gc.ca/n1/daily-quotidien/210628/dq210628e-eng.htm), 28 June 2021. At least one prescription in the past month was used by 38% of ages 18–39, 56% of ages 40–59 and 81% of ages 60–79. Three or more were used by 7%, 22% and 52%.
- [Koporec and Pers, 2019](https://openaccess.thecvf.com/content_ICCVW_2019/papers/ACVR/Koporec_Deep_Learning_Performance_in_the_Presence_of_Significant_Occlusions_-_ICCVW_2019_paper.pdf). A search summary gives an average household refrigerator occupancy of about 30%. I use it as an upper fill limit for fridges.
- [Furniture interactions](furniture-interactions.md) cites a chest that opens in 400 ms, and [Inventory](inventory-and-ownership.md) one whose contents can be targeted within one 50 ms frame of opening. I reuse both and measured neither.

## Player experience

I am in a kitchen that is not mine. I press E on the top drawer and it slides out under my hand. I see a cutlery tray and two wooden spoons at once, with no list, loading bar or sparkle. The next drawer has batteries and a tape measure.

The bathroom cabinet has toothpaste, a box of pain relief and a small amber bottle with a printed name. The top dresser drawer looks like clothes. I lift one folded bundle and find a plain envelope under it. I hear a car outside. Do I open the other three drawers?

At a student house the fridge has four people's milk and leftovers, the drawer has mismatched forks, and nobody owns a jewellery box. A retired couple has more medicine, photographs and filing.

I return the next day. The drawer I emptied is still empty. The owner opened it last night, knows that her ring is gone and has asked her partner. She does not know it was me unless she saw me, or somebody who saw me told her. Had I put the ring back before she looked, nothing would have happened. Nobody ever mentions one missing fork.

## Behaviour and numbers

All dimensions, masses, values, probabilities and times in this section are chosen unless a source is named. Values are replacement prices in Canadian cents for noticing and reporting.

### What exists today

Inventory, Economy, the resident model, Perception, the game clock, FoodItems, localized text, save state and the capture harness are built. Furniture, Furnishings, pick up and hold, held-item use, property keys, breakage, building occupancy, daily routines and household shopping are specs or wishlist names only. There are therefore no live stores, no working fronts and no way to lift an object out of one, so a stage control supplies real test stores. The running game loads 10 households with 26 people, and two have a home on the map. `public/assets/population.json` holds the 1,000 households used in the audit.

The kitchen cupboards now drawn by `kitchenette()` in `src/west-grebel-lobby.ts` are decorative panels in front of one solid block, 715 mm deep and 2.337 m high. `src/home-life.ts` draws a mug, plates and a sponge at the RSH kitchen sink and has a resident wash up there at set hours. None of these is an Inventory unit. Do not adopt, count or issue them.

### Find the stores and their jobs

Read stores only from Furnishings and Furniture, with their anchor, opening and interior in millimetres, payload in grams, count limit, orientations, closure, lock and access point. Never invent a store behind a decorative front. Report such a front to its furniture owner.

Give each store one role from its room function, furniture family and slot type. Use an authored role when supplied. Otherwise sort eligible stores in a room by family key, then permanent slot key, and assign the roles below in table order. A spare store repeats the room's last suitable role with a new copy number. A room with fewer stores drops roles from the bottom.

The symbols are n for household members, a for the adults who use the room, p for place settings and b for income band 0 through 5. Use p = min(6, max(4, 2n)). For n of 1, 2, 3 and 6 this gives 4, 4, 6 and 6. Above six use p = n. "Up to" includes the endpoint. Lines are in placement order.

| Role | Room | Lines and counts |
|---|---|---|
| Cutlery drawer | Kitchen | 1 tray holding p forks, p knives, p spoons and p teaspoons, then 2 utensils |
| Utensil drawer | Kitchen | 1 kitchen knife, or 2 at b 4–5, then 5 utensils |
| Odds drawer | Kitchen | 1 battery pack, 1 hand tool, 1 charger, 1 stationery item |
| Dish cupboard | Kitchen | p plates, p bowls, p glasses, n + 2 mugs |
| Food cupboard | Kitchen | 2 + n tins, 4 + n dry packets up to 10, 4 spices |
| Pan cupboard | Kitchen | 2 pans at b 0–1, 3 at b 2–3, 5 at b 4–5 |
| Under the sink | Kitchen | 3 cleaning bottles, 1 paper pack |
| Fridge | Kitchen | 1 carton, or 2 when n ≥ 3; ceil(n/2) tubs; n + 1 produce; 1 cold box; up to 4 drinks, one per person |
| Freezer | Kitchen | 1 + ceil(n/2) frozen pouches |
| Medicine cabinet | Bathroom | Prescriptions, 2 pharmacy boxes, 1 care tool per person up to 4, 2 toiletries |
| Vanity | Bathroom | 2 toiletries, 1 paper pack, 2 towels |
| Bedside drawer | Bedroom | 1 paperback, spectacles for ages 45 and over, 1 charger |
| Top dresser drawer | Bedroom | 3 garment bundles, valuables, 1 watch for each adult who uses it at b 3–5 |
| Closet shelf | Bedroom | 1 album for ages 35 and over, 1 hobby kit, valuables if there is no dresser |
| Desk drawer | Any | 3 stationery, 2 notebooks, 1 charger |
| Filing cabinet | Any | Folders from true facts, then 1 passport per adult |
| Hall drawer | Hall | Spare keys supplied by their owner, 1 stationery, 1 battery pack |
| Living-room cabinet | Living | 4 media boxes, 2 paperbacks, 1 hobby kit |
| Linen cupboard | Hall or laundry | 2n towels up to 8, 2 cleaning bottles |
| Toy chest | Child's room | 5 toys per child up to 10 |
| Pet cupboard line | Kitchen or laundry | 3 pet supplies when a pet is recorded for the household |
| Staff kitchen cupboard | Workplace | 6 mugs, 2 dry packets, 1 cleaning bottle |
| Office drawer | Workplace | 3 stationery, 1 notebook, 1 dry packet |
| Office filing cabinet | Workplace | 6 folders naming the actual employer |
| Staff locker | Workplace | 1 garment bundle, 1 toiletry, owned by the assigned worker |

The resident model has no pet, interest or tidiness field. Read a pet from Furnishings or a fact written by the pet's owner, and tidiness from Furnishings. With no record there is no pet row and tidiness is 0.5.

A rail and ordinary clothing drawers belong to `closet-and-wardrobe-contents`. Until it is installed put 3 garment bundles in each clothing drawer and leave rails empty. Never add to goods for sale, beverage cases or tills.

Food uses the forms in [food and drink items](food-and-drink-items.md), including its pantry tin and frozen pouch. If every member is 19 or over, each drink is a tall can of an alcoholic recipe on a draw below 0.5. Otherwise it is a nonalcoholic cold bottle.

FoodItems does not know about household food today. Its journal reads only receipts from `city-property`, and its `issue` needs the destination to be held by the actor. Milestone 2 therefore adds an adoption hook in `src/things/food-and-drink-items/journal.ts` and `index.ts`. It accepts a unit already registered by a named outside source, with its recipe, purchase instant and owner. Build the unit with `create` and `definition` from `state.ts`, so its size and mass match FoodItems.

The hook has three duties. Keep adopted units apart from the receipt units, because a count mismatch on load blocks all food. Pass the store's temperature, because FoodItems assumes 21 °C without one. Send later changes to an adopted unit through this item, because Inventory refuses them from `city-property`. Eating still needs `eat-and-drink`.

### Object families

The variants column is the minimum number of different definitions, and a different tint alone never counts. Class controls noticing.

| Family | Box, mm | Grams | Cents | Class | Variants |
|---|---|---:|---:|---|---:|
| Cutlery tray | 340×260×50 | 300 | 1,500 | C | 3 |
| Fork | 200×25×15 | 45 | 200 | C | 4 |
| Table knife | 225×20×10 | 80 | 250 | C | 4 |
| Spoon | 195×40×15 | 55 | 200 | C | 4 |
| Teaspoon | 140×30×15 | 25 | 150 | C | 4 |
| Utensil | 320×80×50 | 120 | 800 | C | 8 |
| Kitchen knife | 330×45×25 | 180 | 3,500 | B | 4 |
| Plate | 260×260×20 | 450 | 600 | C | 6 |
| Bowl | 160×160×60 | 300 | 500 | C | 6 |
| Glass | 75×75×130 | 220 | 400 | C | 4 |
| Mug | 120×85×95 | 330 | 700 | C | 10 |
| Pan | 300×250×140 | 1,400 | 4,500 | B | 6 |
| Cleaning bottle | 90×60×230 | 750 | 450 | C | 5 |
| Dry packet | 140×80×220 | 500 | 450 | C | 12 |
| Spice jar | 45×45×100 | 70 | 500 | C | 10 |
| Battery pack | 100×85×20 | 100 | 1,200 | C | 2 |
| Hand tool | 200×80×30 | 250 | 1,500 | B | 8 |
| Charger | 120×80×40 | 120 | 2,500 | B | 4 |
| Prescription | 40×40×80 | 45 | 2,000 | A | 6 |
| Pharmacy box | 110×50×60 | 60 | 1,200 | C | 8 |
| Toiletry | 65×45×180 | 300 | 800 | C | 10 |
| Care tool | 190×50×40 | 60 | 900 | B | 6 |
| Towel | 350×250×60 | 400 | 1,500 | C | 6 |
| Cash envelope | 160×90×15 | 10 plus notes | its balance | A | 1 |
| Jewellery box | 180×120×80 | 300 | 3,000 | A | 4 |
| Jewellery piece | 60×50×15 | 20 | drawn | A | 16 |
| Garment bundle | 300×250×60 | 350 | 2,000 | C | 12 |
| Paperback | 180×110×25 | 250 | 1,500 | C | 8 |
| Spectacles | 160×60×40 | 80 | 15,000 | B | 3 |
| Boxed watch | 100×80×60 | 90 | 12,000 | A | 5 |
| Small electronics | 250×175×30 | 500 | 30,000 | A | 4 |
| Folder | 300×235×10 | 150 | 0 | B | 8 |
| Passport | 125×88×5 | 35 | 16,000 | A | 1 |
| Stationery | 160×60×30 | 80 | 400 | C | 6 |
| Notebook | 230×160×20 | 300 | 500 | C | 6 |
| Toy | 180×120×120 | 250 | 2,000 | B | 10 |
| Media box | 190×135×15 | 100 | 3,500 | B | 8 |
| Hobby kit | 220×160×80 | 600 | 3,000 | B | 8 |
| Pet supply | 150×100×60 | 300 | 900 | C | 3 |
| Paper pack | 120×110×110 | 100 | 300 | C | 4 |
| Photo album | 280×220×40 | 900 | 0 | A | 4 |

The variants add up to 251. The food forms are additional. Later owners replace definitions through the registration below. An issued object keeps its old definition.

The cutlery tray has four compartments, each 240×75×45 mm inside, or 810,000 mm³. Six spoons take 6 × 195 × 40 × 15 = 702,000 mm³, or 86.7%, so the tray is exempt from the 60% fill limit below. Cutlery of one kind nests, and each piece after the first adds a chosen 5 mm. Six spoons are 15 + 5 × 5 = 40 mm high and fit under 45. Issue a further tray for each further six settings.

### Choose variants and personal goods

Draw with `geo.random`. Its seed is the 32-bit FNV-1a hash of compact JSON `[1, worldSeed, ownerKey, role, line, copy, purpose]`, using the constants of `seed` in the resident model. No world seed exists in the game, and the capture harness seed changes only `Math.random`. This item therefore owns and saves `worldSeed`, a chosen constant of 1. Only the stage control may set another, before the first issue. Take the first value only. Never use opening order, clock time, screen or array position.

Choose a variant with floor(v × draw), where v is the number allowed. One household uses one plate, bowl, glass and cutlery pattern, except unrelated housemates, who draw a pattern per copy. Use the furnishing tier for a line where the family has basic and premium designs. Prefer a hobby kit, media box or paperback that matches a recorded interest. If none is known use a general design and record no new fact.

For each adult decide stored cash on a draw below 0.22, from the Bank of Canada figure. Use a second draw for the amount.

| Amount, dollars | 40 | 80 | 120 | 200 | 400 | 800 | 2,000 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Chance at b 2–5 | 0.12 | 0.15 | 0.15 | 0.22 | 0.18 | 0.12 | 0.06 |
| Chance at b 0–1 | 0.27 | 0.15 | 0.22 | 0.18 | 0.12 | 0.06 | 0 |

The upper row reaches 0.42 at $120 and 0.64 at $200, so its median is the surveyed $200. The lower row moves each result down one step, following the report that lower-income people held less. A holder at b 2–5 has $366.80 on average, so an adult has 0.22 × 366.80 = $80.70 on average and most have none. Notes are $20 each and weigh a chosen 1 g. The largest envelope is 10 + 100 = 110 g.

An adult has a jewellery box on a draw below 0.25 at b 0–1, 0.40 at b 2–3 and 0.60 at b 4–5. It contains 1 + floor(4 × draw) pieces, from 1 through 4. Each piece is worth 1,500 cents with chance 0.45, 6,000 with 0.30, 25,000 with 0.18 or 120,000 with 0.07. The mean is $153.75 a piece and, at 2.5 pieces, about $384 a box. Two adults at band 2 have neither cash nor jewellery with chance 0.78² × 0.60² = 0.219.

An adult has one item of small electronics in the bedside drawer on a draw below 0.30.

Prescription counts use one draw u per person and these cuts, from Statistics Canada except the middle column.

| Age | Three when u is below | Two when u is below | One when u is below |
|---|---:|---:|---:|
| Under 3 | 0 | 0 | 0 |
| 3–17 | 0 | 0 | 0.25 |
| 18–39 | 0.07 | 0.190 | 0.38 |
| 40–59 | 0.22 | 0.352 | 0.56 |
| 60 and over | 0.52 | 0.632 | 0.81 |

The middle cuts add 0.387 of the gap between the outer two. The survey's overall 55%, 36% and 24% for at least one, two and three give (36 − 24) / (55 − 24) = 0.387. The 0.25 for children rounds the survey's "nearly one-quarter" of ages 3–19. Applying the 60–79 row to older people is an assumption. The label shows the resident's name, a general class such as blood pressure, a count and a fictional pharmacy, and no real product name. If a health owner records a treatment, use that instead.

Put a prescription in the medicine cabinet when the draw for its place is below 0.75, otherwise in its owner's bedside drawer. With no such store use the other one.

Folders exist only for recorded facts: home or lease, utilities, vehicle, employment, school and pet. Make at most one of each type per household, and one employment folder per worker. Until the document owner supplies pages the cover shows the type and household name. A folder never reveals a password, a code or a fact its owner does not know.

This item never issues firearms, ammunition, illegal drugs, bank cards, wallets, phones or keys. Their owners can place an existing object in a store through Inventory.

### Ownership

Kitchen, linen, living-room and cleaning goods belong to the household, and every member may use them. Prescriptions, valuables, garments, spectacles and passports belong to the named person. In a partner bedroom each partner has a separate bedside drawer. Shared drawers keep a named owner on each object.

Inventory records `permitted` but does not consult it when somebody lifts an object. Anybody who neither owns nor holds the unit can move it only through a command from its issuer, which is this item. Supply that callback to pick up and hold. It uses `hold` for the owner or a permitted member, and `take` with a case, location and destination for anybody else, including the player.

For unrelated housemates give each fridge, food-cupboard and mug copy j to member j modulo n in canonical resident order. Do not permit the others. Shared pans and cleaning goods follow the landlord or household record.

Workplace goods belong to the premises owner. Locker goods belong to the assigned worker, and an unassigned locker is empty. A vacant home, an unsold display home and a store with an unknown owner contain nothing. The player's own stores start empty except for objects placed by the player's home owner.

### Fit before issue

Prepare the whole role before writing anything. For each line test Inventory's allowed orientations against the opening and the inside, then the count, volume and payload.

Limit generated goods to 60% of a store's volume, 30% for a fridge, and 80% of its payload. Use integers and accept equality.

Place objects in rows from the left front corner of a drawer or other pull-out, and from the left rear corner of every other store. A drawer in the furniture spec opens only 75% of its depth by default, so a 450 mm drawer shows its front 337.5 mm. An object behind the confirmed travel is covered and cannot be targeted. Leave a chosen 5 mm to every wall and between objects. Use upright poses for bottles, jars, cups and cartons, and the largest face down for the rest. A new row starts when the next box does not fit the remaining width. Its depth is the deepest box in the row. Keep the first dimension of the box across the width, with no quarter turn on the shelf. A store with several shelves uses them from top to bottom before it reports a shortage. Plates, bowls, folders, towels, garments and media boxes may stack to the inside height less 5 mm. Other families form one layer.

Use yaw of zero for tidiness of 2/3 and over, up to 8 degrees below 2/3, and up to 20 degrees below 1/3. Enlarge the box to width × cos + depth × sin in one direction and width × sin + depth × cos in the other. Try zero yaw before rejecting the object. Never shrink an object or register one that has no pose.

Inventory checks box size, mass, volume and count, but it does not test a layout or store a pose. Write the pose into the contained place's free `position` text as whole millimetres for x, y and z, yaw in thousandths of a degree, and layer. Work out cover from these poses.

If a line does not fit, try other stores with the same role, then report the shortage. A missing cutlery tray, fridge food or medicine-cabinet line is a coverage error. A missing optional line is a warning.

Place valuables in the owner's top dresser drawer, then a bedside drawer, then a closet shelf. Hide the envelope and jewellery box beneath a garment bundle when a draw is below 0.40 and a bundle is present. Draw separately for each object and hide it only when the stack above still fits. The covered object has no target or hint until every bundle above it is lifted.

### Issue once

Plans are calculated and never saved. Turn that plan into Inventory units at the first of these moments: an accepted opening press or resident opening in a loaded interior, breakage, moving the furniture, or a request for a particular object by an authorised owner. A store with a transparent or no front does this before its room is ready.

The store itself must already be an Inventory unit with a bin, registered by its furniture owner. Do the work in the accepted opening press, before the hand contacts the handle 150 ms or more later. Register one batch under source `container-contents:` plus the household or premises key. Use consecutive source revisions from 1 and one permanent key per line and copy. Original issue serial is 0. A line therefore cannot appear twice after a layout change or move.

`Inventory.register` throws on any failure and writes nothing, so catch the error. It replaces the definition of an existing key and refuses a whole batch that contains a retired key, so remove both kinds of key first. It throws `busy` when called inside an Inventory listener or commit, so retry on the next update. It sends no event, so this item sends its own `issued` event afterwards.

Each registration and transfer also rebuilds the whole object graph and saves the whole journal. Registering a 19-unit drawer took 3 to 9 ms for the first 20 stores, a median of 18 ms with 20 to 120 issued, and a median of 64 and maximum of 143 ms with 200 to 320. Lifting one object then took 80 to 136 ms, and loading took 6 seconds longer. Each store saved 4.2 kB, so browser storage would fill at about 1,150. Milestone 4 therefore changes `register`, `commit` and the reload in `src/things/inventory-and-ownership/index.ts` to update only the affected units, build the graph once on reload and join saves for up to 1 second. A command that touches cash forces that save first, so money and its envelope cannot disagree. Larger storage belongs to `save-state`.

Read the current household at this moment. Later facts never rewrite issued objects.

Choose a purchase time for each food unit as the issue instant less floor(4,000 × draw) game minutes. A Grocery item then has at most 4,000 / 4 = 1,000 effective minutes at fridge temperature, below its fading point of 1,080. FoodItems counts milliseconds, so convert the minutes. Use 4 °C for a powered fridge and −18 °C for a freezer until the appliance owner supplies temperatures.

Open an Economy cash account for each envelope once at issue from the opening-capital clearing account. Register the envelope first, because Economy checks its instrument. Then call `Economy.open` with actor `world`, this item's own producer and its next serial. The envelope's unit ID is the instrument, so lifting it moves custody of all the money.

Economy lets only an account's owner spend from it, so a player who holds a resident's envelope would now be refused. Milestone 2 adds one bearer rule to the authorise callback in `src/things/economy/thing.ts`. The present holder may debit a cash account whose instrument is an Inventory unit of kind `cash-envelope`. Test the kind, because residents' wallets are Inventory units with cash accounts too. Wallets, bank accounts and cards keep their present rule. In a trial this paid the holder and refused everybody else.

Using the envelope counts the cash into the holder's wallet, which for the player is `["player","cash","purse"]`. Transfer the whole balance 500 ms after the click and finish at 800 ms. Release before 500 ms does not cancel. A hit, drop or E does, with no transfer. A second click before 800 ms does nothing. At 500 ms reread the holder, balance and revision. The empty envelope remains. An Inventory `update` from this item changes its definition to 10 g. If a stop falls between the payment and that update, reload finds a zero balance and repeats only the update.

`src/household.ts` also keeps a small fictional `money` figure for each household. It is not in Economy. Do not use it.

### Notice what is missing

A resident notices only by looking. A look happens when an owner opens the store, or when one on screen has a clear view into an open store within 1.5 m. An owner is the object's owner, or any household member aged 13 or over for shared goods.

Opening the store counts as a look without a view test, because a person standing over a drawer sees it more than 45 degrees below a level head. For the other case use `Perception.probe` and one point of detail `motion`. Measure 1.5 m in three dimensions from the eye, which is 1.58 m above the feet of a standing adult. Never put the point inside the store, because furniture blocks count as walls even when a front is open. For a cupboard use the centre of the opening, 50 mm in front of it. For a drawer use the centre of the open tray, 50 mm above its rim and in front of the cabinet block. Require the confirmed open state too. Perception sees 55 degrees to each side and 45 above and below the head direction. `motion` works without light, while `appearance` and `action` read zero in a dark room or before its baked light image loads.

Real openings come from resident routines. Until a routine owner supplies them, use the looks in the table. If the person is not at home and awake then, try the next one.

No service now says who is at home and awake at a given minute. Until `daily-routine-planner` or `building-occupancy-registry` does, use this rule. The person has no recorded death, `current(id).absent` is false, and the household is not off the map. No condition is `sleep`, `sleeping` or `unconscious`. The minute is between 07:00 and 23:00 and outside the person's `shift`, including a shift that passes midnight. `Residents.at` is not enough, because it is true for a person's home even when they are elsewhere.

| Store | Local times |
|---|---|
| Fridge, food cupboard, cutlery and dishes | 07:30, 12:30, 18:00 |
| Freezer, pans and utensil drawer | 18:00 |
| Pet supplies | 07:30 |
| Medicine cabinet and vanity | 07:30, 21:30 |
| Toy chest | 17:00 |
| Bedside drawer | 22:30 |
| Clothing and dresser drawers | 07:30 |
| Odds, desk, hall, living, linen and under-sink stores | 19:00 on one drawn weekday |
| Closet shelf | 10:00 on one drawn Saturday or Sunday in each two weeks |
| Filing cabinet | 19:00 on day 1 of each month |
| Workplace stores | Start of the owner's or first present worker's shift |

An off-screen look does not issue an untouched store.

At each look compare objects last known in that store with those present. Ignore a removal by the owner, a permitted member or a recorded sale, use or authorised move.

- Class A is noticed at the first look. This includes the contents of a jewellery box.
- Class B is noticed on a draw below 0.5 at each look. The chance after one, two and three looks is 0.5, 0.75 and 0.875.
- Class C is noticed only when at least half of that family in that store has gone since the last look that found it complete. One fork of four is 0.25 and is ignored. Two are 0.5 and are noticed.

If an envelope remains but its cash is gone, that is a Class A loss. A disturbed but complete drawer creates no loss. An owner who first sees an open front, a broken lock or damage checks that room's stores in slot order at 5 seconds each, then their own valuables. A walking or household owner must accept the task before a body moves.

Every resident commit now takes 150 to 300 ms in the game. Nearly all of it is a listener in `src/things/landmark-register/operations.ts` that recalculates every place's opening hours even when no changed person works at one. Milestone 3 makes it return first when its list of places is empty.

On noticing, make one `Residents.commit` for all owners found in the same update, with two changes for each.

- An observation with `actor: null`, the owner as `source`, channel `direct`, event `missing`, the home as `place` and `objects: []`. `objects` accepts only books and resident-model item keys, and an Inventory ID makes the whole commit invalid. Set `consequential` for a Class A loss, because ordinary memories are limited to 32 for each person.
- A fact with provider `container-contents` whose value holds the Inventory ID, store, last-seen minute, noticed minute and state. The resident model stamps its own current minute, so the due minute belongs in this value.

Name no suspect. A sighting or conversation can be linked only through that resident's own recall. Never read the actor from Inventory's theft record.

If a resident may see the taking itself, call `ctx.city.perception.prepare('purchase', target)` when the player's take is accepted, and run the function it returns at the transfer. Its action is named `transfer`. Do not pass `transfer` as the kind, because that makes no hand or object point and nobody can see the act. The object point is 0.38 m above the target, so give a target 0.38 m below the object. The memory it saves has a null actor. A visible face is the only evidence of identity.

The owner first asks present household members, one question each. This is saved, not spoken. The [gossip service](reputation-and-gossip.md) carries only the station shove story, and the player can talk only to a person in `crowd.selected`, which needs a numeric city ID. Give each asked member an observation with channel `retelling`, the owner as `source`, `actor: null` and `objects: []`, and a fact with the same object. A member who saw a take may pass on that perception account through `Perception.relay` with kind `conversation`. If a member borrowed it the loss closes. Otherwise send one `missed` event. Set `reportable` when the unexplained total is at least 5,000 cents, when there is forced entry, or when any Class A object except an album is gone. The crime owner decides what follows.

An object returned before a look is no loss. If it comes back later, or is elsewhere in the home, the next look there records it as found and closes the loss. A return does not erase a sighting or report already made.

### Use, restocking and moving

Residents consume or buy goods only through an actual routine, meal or shopping result, which `home-state-follows-life` owns. It calls `restock` after a shopping trip with the shopper, funds and bags. For each food or cleaning line buy max(0, planned count − present count), in table order, until money, bag capacity or shelf space ends. Use Inventory `issue` with new serials from 1 for each line key. Post the purchase through Economy once, at the price quoted in the command. The shopping owner must first open and fund the payer's Economy account, because residents have none now. Without a payer return `unfunded` and add nothing.

Until then neither runs. Restocking never replaces a fridge, valuable or passport. Cutlery and dishes return only by an actual purchase.

On a household move transfer only the units on the mover's manifest. Unissued personal lines stay with the household key and appear in its new home. Goods left behind keep their owner until the property owner disposes of them.

## States and edge cases

A store is planned, issuing, issued or unavailable. An issued store never returns to planned, even when it is empty, except after the crash described below.

The opening owner has the only timeline. With E accepted at 0 ms and an approach of A, at least 300 ms, contact is A + 150, access is A + 550 and the arm finishes at A + 850. Issue at 0, show objects from contact and permit taking at the confirmed open stop. Holding or releasing E early changes nothing, and a second press is not buffered. A rejected press issues nothing. If an accepted press is cancelled, the issued goods remain unseen behind the closed front.

If issue fails, roll back the whole store, keep access closed and allow a fresh press after 1 second. Tell the player "It's stuck" through localized text. Localized rows are static, so Milestone 1 adds `container-contents.failure.stuck` to `src/things/localized-text-system/messages.ts` in English and French ("C'est coincé"), then runs `tools/things/localized-text-system/inventory.mjs`. Furniture's spec lets no other item refuse access after the press, so ask its owner for that result. A failed definition uses its family's fallback shape. A failed store blocks no other.

If a player closes a drawer, freeze poses at the start of travel and revoke targets. If a protruding object would hit the frame, the front stops through Furniture's obstruction rule. Contents move with the drawer in the same frame and have no bodies of their own. Hands, dropped objects and sight rays do not pass through a closed front, wall, floor or glass. Contents behind glass can be seen but not lifted until its door is open.

Only the drawer owner may author travel beyond 75%.

If two actors reach for one object, Inventory's expected revision decides one taker and the other gets a normal pickup miss. An object its own resident is holding is not missing to them.

If an owner looks while the player is taking an object, resolve completed transfers first at an equal instant, then the look. A later transfer waits for the next look.

If the furniture breaks, issue first, then let `breakage-and-debris` place every child. If no safe spill exists keep the children linked to the broken object and make them available from its access point. Fire, flood or collapse must retire or move every child in one commit.

Without power use 21 °C for the fridge and freezer from the recorded cut until power returns. Opening a powered door does not change the temperature. Weather, season and night do not change contents or targets.

Existing objects follow estate, move and property records. If the owner is dead, stop routine looks and let an authorised heir look. Children under 13 can notice their own toys and tell an adult.

Save the world seed, issued store keys, source revision, last complete look, noticed losses, look counters, the instant through which looks are finished, and serial marks in one version 1 payload. It must be plain JSON with no undefined values, and `accepts` must return exactly true. After reload compare rebuilt plans with Inventory. Inventory wins. If a crash left Inventory issued and this payload old, adopt the units found under that source and do not register them again. If this payload names a store whose units Inventory never saved, return it to its plan. If cash opening is missing, repeat its original command. Save state keeps a corrupt payload and starts this item with no data. Read its status, disable new issue and keep existing objects usable. When browser storage is full play continues, but progress since the last good save is lost on reload.

On teardown cancel subscriptions and visual loads and remove drawings. Late model loads check their store generation before attaching. `GameClock.skip` runs in one synchronous call, so its participant only records the instant reached. Later updates then process the due looks in time order, in steps of at most 4 ms, and one Residents commit at the end saves everything found. After a reload the game date follows the real clock again while the resident model keeps its later minute, as seen after a 30-day skip. Run no look until the clock passes the saved look instant. An opening or look at a store waits until its earlier looks are finished.

## Interfaces

Put runtime code and tests in `src/things/container-contents/`, with `thing.ts` and `index.ts`, and the role tables, audit and check driver in `tools/things/container-contents/`. No exported asset is required. Use `setup(ctx)`, `ctx.signal`, `ctx.onCleanup`, `ctx.saved` and `ctx.checkpoint`. Export `ContainerContents` through `ctx.get('container-contents')`.

List only built features in `requires`: `inventory-and-ownership`, `economy`, `resident-model`, `perception`, `game-clock`, `food-and-drink-items`, `localized-text-system`, `save-state` and `material-library`. A missing ID or an error thrown by `setup` stops every feature and the map, and optional requirements do not exist. Catch this item's own setup errors, start with new issue disabled and report them. Add Furniture and Furnishings when they are installed.

- `register(owner, revision, definitions, roleRows)` adds or replaces future definitions and rows. An identical repeat does nothing. Refuse a gap, unknown role, unsafe integer or changed repeat.
- `role(store)` returns its role, owners, provenance and reason.
- `plan(store)` returns a detached plan for tests and authorised world systems. It never goes to a player, resident or police view.
- `issue(store, cause)` returns issued, existing, empty or failed, with exact IDs and revisions.
- `view(observer, store)` returns only objects allowed by Inventory view and the current opening.
- `poses(store)` returns local poses, support and cover links for issued objects.
- `look(actor, store, minute, evidence)` accepts an actual look and returns new losses and finds.
- `count(command)` moves an envelope's whole balance to its holder's wallet once, with a producer and serial.
- `restock(command)` accepts the producer, consecutive serial, shopper, minute, store, funds, bags and expected revisions.
- `on(event, listener)` sends issued, changed, missed, found, restocked and failed after commit. It returns an idempotent remover.
- `audit(city)` returns stores, roles, owners, shortages, families and fallback definitions without issuing anything.

When built, read `Furnishings.current`, `room` and `object`, and Furniture's catalogue, points and confirmed access. Use `Inventory.register`, `contents`, `preview`, `commit`, `view` and `subscribe`. Use `Residents.household`, `members`, `get`, `facts`, `current` and `commit`. Use `Economy.open` and `transfer` for envelopes and purchases. `Inventory.serial` returns the next serial, but `Residents.serial` returns the last one, so add 1 to it.

Extend the existing tests for each shared change: `tools/things/landmark-register/operations.test.mjs`, `tests/inventory-and-ownership.test.mjs`, `tests/resident-model.test.mjs`, `src/things/economy/ledger.test.mjs` and `tools/things/economy/check.mjs` for the bearer rule, `src/things/food-and-drink-items/journal.test.mjs` for food adoption and `tools/things/perception/perception.test.mjs` for the look point.

Pick up and hold must accept the pose, cover link and open-stop evidence. Held-item use must accept the envelope's use through the Inventory binding. Until then the envelope can be carried but not counted.

Requests to other owners:

- `room-furnishing-generator` and later `kitchen-appliances`, `beds-and-bedroom-furniture`, `desks-and-office-chairs-home`, `office-furniture`, `bathrooms-generator` and `storage-and-shelving-home` supply true stores and roles. Without them report zero live stores for those families.
- `closet-and-wardrobe-contents` registers rails and garments and takes over clothing drawers.
- `kitchenware-and-pantry`, `laundry-and-cleaning-items`, `home-electronics` and `books-media-and-paper` replace fallback definitions and shapes.
- `crime-burglary` subscribes to `missed`. Until then no police arrive.
- `held-item-use` or a health owner decides medicine effects. Until then it has none.
- `property-access-and-keys` places spare keys.

## Coverage

Cover every store reported by Furnishings and Furniture in both Kitchener and Waterloo: homes, residences, offices, staff rooms, clinics and campus kitchenettes. An unknown specialised store, such as a laboratory cabinet, stays closed and reported until its room owner supplies a role.

The dependency specs give the counts. Furniture interactions reports 13 kitchenettes with 220 cupboard fronts and 41 beverage cases. The 1,000 generated households have 2,493 people. The 2021 census has 99,812 dwellings in Kitchener and 47,040 in Waterloo.

The audit visits every live store in canonical order. Its planned, assigned, excluded and unavailable stores must add up to the live total. It runs all 1,000 households separately in labelled test homes.

## Art direction

Use each family owner's mesh, or until then a plain fallback from its recorded box: cylinder for bottles and jars, folded slab for cloth, sleeve for folders and envelopes, shallow dish for plates and bowls, handled shape for utensils and pans, and a box for the rest. Use at most 300 triangles and existing material-library finishes.

Show no glow, outline or price.

Merge an open store into at most three draws, for opaque, clear and printed surfaces. Forty objects of 300 triangles make at most 12,000 triangles. Draw the nearest eight open or transparent stores within 8 m, so the limit is 24 calls and 96,000 triangles. Keep a selected store until 10 m to avoid flicker. A closed opaque store draws nothing.

## Milestones

```json
[
  {"title":"Fill and open one kitchen store","goal":"A stage control supplies a real test store at RSH. Stores receive roles, stable plans, fitting objects and exact poses. Opening the store issues its contents once, shows them and lets one be taken, including reload and failure."},
  {"title":"Reflect the room and its owner","goal":"All role rows, 251 object definitions, food, medicine, folders, valuables, concealment and ownership vary with real household facts, and removed goods never refill. Economy gains the bearer rule for envelopes and FoodItems gains the adoption hook."},
  {"title":"Make people notice what is gone","goal":"Actual or fallback looks produce the correct losses, household questions, finds and reportable events without revealing an unseen thief. A resident commit no longer recalculates unaffected opening hours."},
  {"title":"Cover stores across both cities","goal":"Every live store is assigned, excluded or reported, restocking uses actual purchases, and consumers can replace definitions. Inventory updates and saves only what changed, so the city audit and performance limits pass."}
]
```

## Acceptance checks

None of these checks has been run, because nothing here is built. Their poses, cameras, clock steps and calls to existing services were tried in the running game. Start each in a clean muted desktop browser at 960 × 540 CSS pixels, scale 1, on Ralph, the Apple silicon Mac mini. Use a capture harness case with `when` of `2026-10-06T12:00:00-04:00`, which is minute 720, `seed` 1, Clear sky, empty hands and no duty. Wait for `body.ready` and `walk.things.ready`, freeze, load and enter RSH level 1, and await `room.ready`. Checks 5, 15 and 19 measure time, so run those parts outside the harness, which replaces `performance.now`. There, replace `Date` before loading and answer `/conditions` with the harness's fixed reply.

Use pose T: feet (−392.382759, 3.099, 72.954260) m, yaw 0.734633 and pitch 0.52 rad. At pose K of furniture interactions the player's body hides a drawer in front of it, and the drawer hits it at full travel. RSH has 13 decorative fronts, each about 534 mm wide, counted here from the window end. Stage a drawer at the sixth front with its rim 0.70 m above the floor, a fridge or dresser drawer across the sixth and seventh, and the medicine cabinet at the sixth upper front.

The wide camera is at (−390.671480, 5.459, 72.137909) m and looks at (−393.152005, 4.099, 72.465010) m. The fridge camera is at (−390.520859, 5.199, 72.204828) m and looks at (−392.240840, 3.849, 71.867224) m. Both have a 55 degree vertical lens. The label camera is at (−392.278065, 4.799, 72.175091) m, looks at (−392.586423, 4.799, 71.833749) m and has a 30 degree lens.

With plain boxes as stand-ins, the tray and both utensils were visible in the normal and wide views, and all three fridge shelves in the fridge view. A 40 mm label is a few pixels wide in the normal view. The dresser drawer was not tried.

Milestone 1 adds `walk.contents.stage(role, household, store)`, available only with `?qa` on localhost. It sets item seed 421, removes the decorative fronts named above, the matching part of the solid block and anything drawn on it, and puts a real test store there. It registers the store as an Inventory unit with a bin, the household through `Residents.register` with its home at RSH, 440380006, and the members' wallets through `Inventory.adopt`. A person without a home counts as off the map and gets no looks. Until furniture interactions exists it supplies the opening times and confirmed open state. It also draws test owners and witnesses and gives their poses to `Perception.track`.

Registered households are not saved. For a check that reloads, the stage registers the fixture again at its next revision. That fails once a member has a saved memory, so a check that reloads after a notice uses the town household h0001.

Use household fixtures S, N and F from the furnishing spec. S is a couple aged 68 and 71 at band 2 with tidiness 1. N is four unrelated students at band 1 with tidiness 0. F is two adults and two children at band 4 with a dog. Give F's adults shifts of 09:00 to 17:00 and S none, so all are home at 07:30. Test drawers travel their full depth unless a check says otherwise. Test stores, with chosen inside width × depth × height, are a drawer of 500×450×120 mm, 12,000 g and 24 units; a fridge of 600×500×1,200 mm, 60,000 g and 40 units; a medicine cabinet with three shelves, each 400×120×195 mm, 2,000 g and 8 units; and a dresser drawer of 800×450×220 mm, 10,000 g and 24 units.

Log forced draws. Save normal and wide pictures for each visual check.

1. Milestone 1 at T stages S's cutlery drawer. Press E at 100 ms with the 300 ms approach. Expect issue at 100, contact at 550, half travel at 750, access at 950 and finish at 1,250 ms. Require one tray, 4 of each of four cutlery kinds and 2 utensils, or 1 + 16 + 2 = 19 units. Direct drawer volume is 340 × 260 × 50 + 2 × 320 × 80 × 50 = 6,980,000 mm³, or 25.9% of 27,000,000. Mass is 300 + 4 × (45 + 80 + 55 + 25) + 240 = 1,360 g. In the normal view all three direct objects are visible. In the wide view none passes through the front or worktop.
2. Milestone 1 checks the same layout numerically. The tray takes 260 mm of depth and each utensil 80. With four 5 mm gaps the total is 260 + 80 + 80 + 20 = 440 mm, inside 450. Its width with two gaps is 350 mm, inside 500. Repeat with depth 440 and require success, then 439 and require the second utensil to be omitted with one warning. No object may be resized. Then stop the 450 mm drawer at 337.5 mm. The tray spans 5 to 265 mm from the front and can be targeted. The utensils span 270 to 350 and 355 to 435, so neither can.
3. Milestone 1 takes one utensil after access. Pick up and hold is not built, so the stage sends the issuer's `take` command. Once that owner exists, repeat through E and expect transfer 580 ms after acceptance. Close, reopen, reload and reopen. Require 18 units in the store, the same IDs and poses, and the held utensil's original ID. Repeat with E held, released early and pressed twice. Require one opening and one issue.
4. Milestone 1 forces register to fail once by making the stage wrap it with one thrown error. Require no units, a closed access state, "It's stuck" and no empty drawer picture. Retry after 1 second and require all 19 units. Then stop after Inventory's checkpoint but before this item's. Reload and require the same 19 IDs with no second registration. Last, make this item's `setup` fail and require the map and every other feature to start.
5. Milestone 1 measures the first 20 fresh drawer issues at T in each of five clean saves on Ralph, 100 in all. Require the 95th percentile of plan, fit and commit to be at most a chosen 16 ms, about one frame at 60 Hz. Record the time and saved bytes with 100 and 300 stores issued, which have no limit before check 19. Compare the opened drawer with the same drawer drawn empty. Require at most 3 more draw calls and 12,000 more triangles.
6. Milestone 2 stages the fridge for F at T, where n = 4. Require 2 cartons, 2 tubs, 5 produce bands, 1 cold box and 4 drinks, or 14 units. Volume is 4,241,750 + 3,750,000 + 8,640,000 + 1,156,320 + 4,312,000 = 22,100,070 mm³. That is 6.1% of 360,000,000 and below 30%. Mass with cold bottles is 2,080 + 1,570 + 1,510 + 320 + 2,120 = 7,600 g. The three rows need 385 mm of the 500 mm depth. Children are present, so no drink is alcoholic. Require FoodItems to read each unit's condition through the adoption hook. Reload and require the same conditions, with FoodItems still able to issue food. Inspect the normal and fridge camera pictures for upright cartons and bottles.
7. Milestone 2 repeats the fridge for N. Require the same 14 counts, but personal owners by copy modulo four. A drink draw of 0.49 gives a tall can and 0.50 gives a cold bottle, because every student is at least 19. Taking another student's carton is recorded as a theft. Taking one's own is not. Put the thermostat at 4 °C and use the oldest purchase, a draw of 0.99999. Its age is floor(3,999.96) = 3,999 minutes, or 999.75 effective minutes, and must still be fresh.
8. Milestone 2 stages S's medicine cabinet. Force u to 0.519, 0.520, 0.631, 0.632, 0.809 and 0.810 for one person. Expect 3, 2, 2, 1, 1 and 0 prescriptions. Force a place draw of 0.749, then 0.75. Expect the cabinet, then the bedside drawer. Read the label with the label camera and require the right resident and no real product.
9. Milestone 2 stages S's dresser drawer. Force cash 0.219, amount 0.43, a jewellery box, one 25,000 cent piece, envelope concealment 0.399 and box concealment 0.9. Expect a $200 envelope of 10 + 10 = 20 g. Three stacked bundles over the envelope take 3 × 60 + 15 = 195 mm, below 220 − 5 = 215. The bundles and box take 300 + 180 + 3 × 5 = 495 mm of the 800 mm width. The covered envelope has no target until all three bundles are moved. With concealment 0.40 it is visible. Repeat cash 0.22 and require no envelope.
10. Milestone 2 lifts that envelope and counts it by calling `count` from the stage. Without the bearer rule Economy answers `unauthorized`. A person who does not hold the envelope must still be refused, and so must a player who holds a resident's wallet. At 499 ms the envelope has 20,000 cents. At 500 ms it has zero and the wallet has gained 20,000 once. At 800 ms the action ends. Interrupt a second copy at 499 ms and require no transfer. Empty the drawer, advance 30 game days without a shopper, which took 12 seconds in the game, reload and require it to stay empty.
11. Milestone 2 plans every role for S, N and F and runs all 251 definitions through Inventory validation. Check the variant total by family, permitted orientations and exact owners. S has no toy chest. F has 10 toys and 3 pet supplies. A household without a vehicle fact has no vehicle folder. At T compare S's tidy drawer and N's untidy one in normal and wide views. Require yaw of 0 in S and no more than 20 degrees in N. The open-store limits from check 5 still apply.
12. Milestone 3 issues S's medicine cabinet, records a complete look and removes one prescription at minute 720 without a witness. Keep its owner awake and home. The next fallback look is 21:30, minute 1,290. Use `walk.city.elapse` to reach each minute (569 minutes, then 1) and update until the look queue is empty. Expect no memory at 1,289 and one at 1,290. The fact names the object, and the observation has a null actor and an empty object list. Return the object at 1,289 in a second run and expect no loss. Return it at 1,300 in a third and expect found at 07:30 the next day. Repeat the first run with h0001, reload and require the loss to remain. The game date is then behind the saved look, so require no look until it catches up.
13. Milestone 3 takes one of S's four forks at minute 720. Expect no loss at the 12:30 and 18:00 looks, because 1/4 is 0.25. Take another at 19:00. At 07:30 expect a loss, because 2/4 is 0.5. Total value is 400 cents, so `reportable` is false. For one Class B pan force look draws 0.5 and 0.499. Expect no notice at the first and notice at the second.
14. Milestone 3 uses F, whose band 4 adults each have a boxed watch, and checks a partner who borrowed one. At the owner's 07:30 look require one saved `retelling` observation for the present partner, then close the loss without a report. No spoken line is expected. Repeat with a stranger. Expect one `missed` event with `reportable` true and no name. Then place a witness at (−391.096, 3.099, 71.792) m facing the player, who is at T, and repeat the take with `prepare('purchase', target)`. Require only the details seen, and none for an act behind a closed door.
15. Milestone 3 stages a standing owner with a level head beside the open drawer. The look point is (−392.263652, 3.849, 72.191046) m, 0.75 m above the floor and 0.83 m below the eye. With feet at (−392.781240, 3.099, 73.314235) m and yaw −0.431815 the eye is 1.489 m away and looks down 33.9 degrees. Require a look. With feet at (−392.800533, 3.099, 73.331664) m the distance is 1.509 m, so require none. Straight in front at this distance is a chair. Keep the player at (−391.096, 3.099, 71.792) m, clear of both. A closed front or a point inside the cabinet block also gives none. An owner who opens the drawer must notice without this test. Capture the owner from the wide view with no body crossing the counter. Queue 10,000 due looks, ten of them with a loss, by one clock skip. Require time order, no played animation, one Residents commit of at most 12 ms, and at most 50 ms of work on Ralph over the following updates, in steps of at most 4 ms apart from that commit. These limits are chosen. The commit takes about 350 ms before the opening-hours change.
16. Milestone 4 supplies one completed shopping trip for F with 3 of 5 produce bands and 1 of 2 cartons remaining. No shopping owner exists, so the test opens and funds the shopper's Economy account and sends quoted prices. Without that account expect `unfunded`. Expect 2 + 1 = 3 new units and one matching payment. With funds for one unit expect the carton only. Repeat the same serial and expect no change. With no shopper expect no goods and no payment. Reload and check new IDs use serials from 1.
17. Milestone 4 audits both cities and prints every live store by building, room, family, role and result. Its four categories must be mutually exclusive and total the live count. Compare the 13 kitchenettes, 220 cupboard fronts and 41 beverage cases with the integrated revision, and explain changes. No beverage case or till receives a generated item. Run the audit twice in different orders and require identical plans and zero new Inventory units. Until Furniture and Furnishings are built the audit must print a live total of zero, and also run on the staged stores.
18. Milestone 4 runs plans for all 1,000 households in `public/assets/population.json` in test homes. Count adults as A and envelopes as E. Require E/A to be within 4 × sqrt(0.22 × 0.78 / A) of 0.22. At A = 1,000 that tolerance is 0.0524. Print medicine shares by age, fallback definitions and every shortage. Require no missing cutlery, fridge food or medicine-cabinet role where a suitable store exists.
19. Milestone 4 opens eight stores within 8 m of T in a test copy, then a ninth. Require at most 24 added calls and 96,000 added triangles, with the eight nearest drawn. Move one from 7.9 to 9.9 m and require it to stay unless a nearer store needs its place. Past 10 m it disappears. Inspect the normal and wide views for popping. On Ralph require this item's own update and draw submission to stay at or below a chosen 1 ms at the 95th percentile, from the paired runs in `tools/things/performance-budget/pairs.mjs`. Whole frames are locked to 16.7 ms. Then issue 300 stores. Require one issue and one lift to take at most 8 ms each at the 95th percentile, and loading to grow by at most 1 second. Both are chosen.
20. Milestone 4 changes the layout after one drawer has been issued, moves the household and leaves another drawer unissued. Require the first drawer's objects to follow only the move manifest, the second plan to appear once in the new home and no duplicate line key. The stage stands in for the unbuilt mover and breakage owners. It supplies the manifest and moves the children to floor anchors. Break an unopened store and require its issued child count before and after the spill to match.

## Out of scope

This item does not model furniture, sell stock, hang garments, control routines, call the police or set a fence's price. It adds no locks, safes, weapons, search minigame, loot markers or respawning loot. It does not describe the belongings at any real address.
