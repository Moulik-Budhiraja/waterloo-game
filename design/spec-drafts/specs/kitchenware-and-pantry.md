# Dishes, cookware, food and pantry items

## Summary

This item supplies the loose things in a kitchen: 123 designs of dishes, cutlery and cookware and 74 kinds of food, each with a real size, weight and price.

A kitchen shows how its household cooks. One student owns a frying pan, instant noodles and ketchup. The family next door has a pressure cooker, a spice box and an 8 kg bag of basmati rice.

Dishes hold food, become dirty, stack and break. Every piece is one object in [Inventory](inventory-and-ownership.md), so a plate that is taken, dirtied or smashed stays that way.

[Food and drink items](food-and-drink-items.md) keeps portions, ageing and eating. [Container contents](container-contents.md) decides how many pieces go in each cupboard and places them.

## References

The web sources were consulted on 24 December 2026. No video was played and the game was not run. Coordinates marked calculated come from the source code.

- [UWaterloo Campus Wellness, "Eating Well"](https://uwaterloo.ca/engineering-wellness-program/sites/default/files/uploads/documents/eating_well_apr11_acc.pdf), undated, perhaps April 2011. It lists the equipment and food of a student kitchen. Take the everyday pieces.
- [Renison residence meal plan and My Pantry](https://uwaterloo.ca/renison-student-experience/residence-meal-plan), a cooking area revamped in December 2022. Students share burners and a stocked pantry, so shared kitchens need ordinary cookware too.
- [VICE, a look inside the fridges of Toronto students](https://www.vice.com/en/article/xd7n5j/a-look-inside-the-fridges-of-toronto-students), 4 March 2016. One fridge holds old takeout, another is almost empty and another is full of produce. Take the difference between students.
- [IKEA FÄRGKLAR plate](https://www.ikea.com/gb/en/p/faergklar-plate-lilac-90600432/), undated: 26 cm wide, 2.5 cm high and 0.68 kg. Take the width and the raised rim.
- [IKEA 365+ frying pan](https://www.ikea.com/ca/en/p/ikea-365-frying-pan-stainless-steel-10582738/), undated: 28 cm wide, 5 cm high, 49 cm long with its handle, 0.98 kg and CAD 24.99.
- [IKEA 365+ pot, 5 L](https://www.ikea.com/ie/en/p/ikea-365-pot-with-lid-stainless-steel-60484250/), undated: 22 cm wide, 31 cm with handles and 18 cm high with its lid. A search result gave 1.33 kg and CAD 29.99.
- [Cuisinart 14-inch wok](https://nlisolutions.com/product/cuisinart-14-carbon-steel-wok-with-premium-wood-handle/), undated: 362×625×152 mm and 1.86 kg, converted from inches and pounds.
- [Vinod 5 L pressure cooker](https://www.vinodsteel.com/products/vinod-doniv-titanium-triply-stainless-steel-pressure-cookers-5-ltr), undated, read only as a search result: 43×27×22 cm and 2.6 kg. Search results also gave 0.65 kg for a 28 cm aluminium griddle, and 203×203×69 mm and 920 g for a seven-cup spice box.
- [Y&Y jasmine rice, 8 kg](https://canadalocal.ca/product/yy-jasmine-scented-rice-8-kg/), undated: 44×30×15 cm, 8.3 kg and CAD 20.89.
- [Cereal box dimensions](https://packlim.ca/cereal-box-dimensions/), undated and read only as a search result, gives about 305×203×63.5 mm. The [Maruchan noodle cup](https://go-upc.com/search?q=041789001215), undated, is 4.199×3.71 inches and holds 64 g. An [egg carton guide](https://bonitopak.com/12-egg-carton-size-layout-and-label-guide/), undated and read as a search result, gives 300×105×75 mm for twelve eggs.
- [CFIA net quantity rules](https://inspection.canada.ca/en/food-labels/labelling/industry/net-quantity), modified 13 February 2026. Numerals must be at least 6.4 mm high on a main panel of 258 to 645 cm² and 9.5 mm up to 2,580 cm². Labels are bilingual and metric.
- [Health Canada front-of-package symbol](https://www.canada.ca/en/health-canada/services/food-nutrition/nutrition-labelling/front-package.html), updated 17 November 2026. A black and white magnifying glass with "High in" has been [required since 1 January 2026](https://globalnews.ca/news/11602686/canadas-new-front-package-nutrition-warning-labels/).
- [Statistics Canada, 2021 Census, Kitchener](https://www12.statcan.gc.ca/census-recensement/2021/as-sa/fogs-spg/page.cfm?lang=E&topic=9&dguid=2021A00053530013). The page refused access, so I use only its search summary. Main immigrant birthplaces include India, the United Kingdom, Romania and China, so shelves must be varied. This never decides what one household cooks.
- [Mug materials drop test](https://www.qualitylogoproducts.com/blog/mug-materials/), undated. On concrete, 1 of 6 ceramic mugs broke from 44 inches and 3 of 6 from 74.5 inches. The mug breaking rule is fitted to these two results.

## Player experience

I am in the community kitchen, looking over a player's shoulder at the counter. Three places are set. The plates have rims and a slight shine, the forks have four tines, and one mug says "Not my mug".

I open a cupboard in a student's flat. I see four bricks of noodles, a packet of spaghetti, pepper, cinnamon and three cans. Across the street the cupboard is packed. A big rice bag lies on the bottom shelf, with lentils, flour and oil above it. I pick up the rice and need both hands.

At supper I hold a bowl near a pot of stew and press E. The bowl fills and the pot goes down by one helping. I eat it, and a brown ring is left in the bowl. When I come back later it is still there, dry and harder to wash.

Somebody runs into me and the bowl falls. On the kitchen tile it breaks and stew spreads around it. Yesterday it fell on carpet and only rolled over.

A bad version would have the same plate and three boxes in every home, with blurred labels. Dishes would clean themselves when I left, and drops would always or never break.

## Behaviour and numbers

Sizes are width×depth×height in millimetres. Weights are in grams and prices in Canadian cents. Every value is chosen unless a reference or named source gives it. In code, Inventory and FoodItems sizes use the order width, height, depth.

### What exists today

Inventory, FoodItems, held props and grips, the crafting system, the material library, the damage model, physics, interaction arbitration and localized text are built. Container contents, furniture, kitchens, pick up and hold, held-item use, material impact sounds, breakage and the cooking owner are specs or wishlist names only. This item therefore works first through its own test stage. The stage issues units under this item's own Inventory provider, draws them and offers to lift them.

FoodItems already has a `plate` form, a 420 g plate with 480 g of food, and `bowl` and `pint` forms. Each is dish and food in one unit and is never refilled. They stay for restaurants and halls. Homes use the separate dishes below. Crafting also makes a `wooden-spoon` product of 60 g, which keeps its own kind.

`src/home-life.ts` draws dish stacks, a mug, a washing plate and a sponge from `public/assets/sink.glb` at the RSH sink, and a resident washes up there at set hours. `kitchenette()` in `src/west-grebel-lobby.ts` draws three cups on each worktop, joined into the room's mesh. Both are fixed scenery, not Inventory units, and nothing here may count, take or dirty them. The Renison `vessel` is an Inventory unit of `inventory-and-ownership/providers.ts`. Leave it to that provider.

### Dishes and cookware

Container contents already defines 13 kitchen families besides its dry packets. Keep its size, weight, price and theft class for them and replace only their shapes. They have 73 designs. Each line gives size, then weight/price/designs.

- Cutlery tray: 340×260×50, 300/1,500/3
- Fork: 200×25×15, 45/200/4
- Table knife: 225×20×10, 80/250/4
- Spoon: 195×40×15, 55/200/4
- Teaspoon: 140×30×15, 25/150/4
- Utensil: 320×80×50, 120/800/8
- Kitchen knife: 330×45×25, 180/3,500/4
- Plate: 260×260×20, 450/600/6
- Bowl: 160×160×60, 300/500/6
- Glass: 75×75×130, 220/400/4
- Mug: 120×85×95, 330/700/10
- Pan: 300×250×140, 1,400/4,500/6
- Spice jar: 45×45×100, 70/500/10

Add 18 families with 50 designs. That makes 123 designs of ware in 31 families.

- Frying pan: 280×490×50, 980/2,499/4
- Stock pot with lid: 310×220×180, 1,330/2,999/4
- Wok, two hands: 362×625×152, 1,860/4,500/2
- Flat griddle: 280×450×25, 650/2,500/2
- Pressure cooker: 270×430×220, 2,600/7,500/2
- Seven-cup spice box: 203×203×69, 920/3,000/2
- Chopsticks, pair: 240×20×10, 30/150/4
- Mixing bowl: 260×260×120, 400/1,200/3
- Baking sheet: 430×300×25, 700/1,500/2
- Casserole: 330×230×60, 1,500/2,000/3
- Cutting board: 380×250×15, 700/1,500/2
- Colander: 250×250×110, 350/1,200/2
- Spice rack: 310×60×110, 450/1,800/3
- Food tub with lid: 170×120×60, 45/300/4
- Dish rack: 420×300×130, 900/2,000/2
- Serving dish: 320×320×70, 1,100/2,000/3
- Teapot: 230×140×140, 700/2,500/4
- Steamer: 250×250×150, 500/2,000/2

The eight utensils are a wooden spoon, spatula, ladle, whisk, masher, peeler, grater and tongs. Container contents' hand tools own the can opener.

A lid is part of its pot, tub or teapot, never a separate object. Put a pot's lid upside down beside its handle while it is served from.

A hand can carry up to 5,000 g and 600 mm under Inventory's rule. The wok is 625 mm long, so it needs two hands. Every other ware fits one hand.

### Pantry food

Add 14 forms with 54 recipes to FoodItems. The sizes for noodle cups, cereal, large rice and eggs come from the references. The rest are chosen from ordinary supermarket packs.

Each line gives size, pack+food weight, portions/price, then recipes.

- Noodle brick: 130×105×35, 5+85, 1/99. Chicken, Beef, Vegetable, Spicy
- Noodle cup: 94×94×107, 10+64, 1/149. Chicken, Beef, Vegetable, Spicy
- Cereal: 203×64×305, 60+340, 8/549. Oat rings, Corn flakes, Bran, Honey puffs
- Large rice bag: 300×150×440, 300+8,000, 80/1,999. Basmati, Jasmine, Long grain, Medium grain
- Small grain bag: 130×60×200, 10+900, 9/399. White rice, Red lentils, Bulgur, Chickpeas
- Flour: 140×85×290, 25+2,000, 20/549. All-purpose, Whole wheat, Corn, Teff
- Pasta and noodles: 90×45×270, 10+500, 5/249. Spaghetti, Penne, Rice noodles, Egg noodles
- Oil: 75×75×280, 40+920, 20/699. Canola, Olive, Sunflower, Sesame
- Sauce: 60×60×200, 250+340, 17/399. Soy, Hot, Ketchup, Fish
- Jar: 85×85×110, 35+500, 25/549. Peanut butter, Jam, Pickles, Chutney
- Eggs: 300×105×75, 50+680, 12/449. White, Brown
- Loaf: 110×260×120, 5+675, 15/349. White, Whole wheat, Rye, Raisin
- Flatbread: 250×250×30, 5+450, 6/399. Naan, Pita, Tortilla, Injera
- Block: 120×65×65, 5+400, 8/649. Butter, Cheddar, Paneer, Tofu

Eggs, loaves, flatbreads and blocks use FoodItems' Grocery quality of 1,440 minutes. All others use Dry quality of 10,080 minutes. Noodle bricks, grains, flour, pasta, oil and eggs are `raw`, so FoodItems offers no bite and only its `cook` action can take portions from them. A noodle cup is also raw until the cooking owner adds hot water.

The large bag weighs 8,300 g when full, above the one-hand limit. With one portion left it weighs 400 g and still uses two hands, because its definition does not change.

FoodItems already has tins, milk, yogurt, hummus, produce, frozen food, takeout boxes and drinks. Do not make them again.

The prices above are replacement values for theft and loss. Shops set their own.

### Food on a dish

Add five served forms with 20 recipes and no packaging weight. Each line gives size, food weight/portions, then recipes. Boxfuls use Grocery quality and the rest Meal.

- Helping: 200×200×30, 450/4. Rice and curry, Pasta and tomato, Eggs and toast, Roast and vegetables
- Bowlful: 120×120×40, 350/4. Stew, Noodle soup, Cereal and milk, Rice and lentils
- Boxful: 150×100×45, 450/2. Rice and curry, Pasta, Stew, Roast and vegetables
- Cupful: 70×70×80, 250/3. Coffee, Tea, Milk tea, Hot chocolate
- Glassful: 60×60×110, 250/3. Water, Milk, Juice, Lassi

Each dish has one Inventory bin named `food` that holds one served unit. Inside sizes and limits are plate 220×220×60 and 900 g, bowl 130×130×50 and 700 g, food tub 160×110×55 and 600 g, mug 75×75×85 and 400 g, and glass 65×65×120 and 400 g. Food may stand above a plate's rim. Every served form fits its dish. A full plate weighs 450 + 450 = 900 g.

The dish and its food are two units, so the dish keeps its identity through every meal. After the last portion FoodItems' `finish` normally issues an empty shell, but a served form's shell would weigh 0 g, which Inventory refuses. For these forms `finish` must retire the unit with no successor. Then mark the dish dirty. If the game stops between those two steps, reload finds a saved serving record whose food has gone and marks the dish dirty.

The cooking owner makes food in a vessel. Until then the stage supplies a cooked pot. When the player holds a clean, empty dish and aims at a ready vessel or serving dish within 1.6 m of the feet, measured along the floor and chosen, E reads "Serve". The offer goes through interaction arbitration with priority 160, above the 150 of the RSH coffee counter beside the stage. At 500 ms after acceptance issue one served unit into the dish and reduce the vessel by the same grams. The action ends at 800 ms. Both times follow container contents' counting action. Releasing E changes nothing. A hit, a drop or movement of either unit before 500 ms cancels with no transfer. A second press before 800 ms does nothing.

The food and the vessel have different Inventory providers, so one commit cannot change both. First save a pending record with the food ID, vessel ID and grams. Then issue the food, reduce the vessel and clear the record. On reload, finish the vessel step if the food exists, and otherwise drop the record. FoodItems lets only the owner eat, and the server owns the food, so everybody serves themselves.

If the vessel has less than one full helping, serve the remaining whole portions. FoodItems rounds the weight of the portions left down to a whole gram. With 200 g of stew and portions of 350 / 4 = 87.5 g, serve floor(200 / 87.5) = 2 portions, or 175 g. The unit keeps a `count` of 4 and starts with `left` at 2, because a smaller count would change the size of a portion. The last 25 g stay in the pot as residue and the pot becomes dirty and empty.

Eating and drinking use FoodItems' `portion` on the served unit inside the held dish. FoodItems refuses this today, because the food itself must be gripped. Milestone 3 lets it accept food whose direct parent is a dish gripped by the same person. A plate or bowl meal also needs a fork, spoon or pair of chopsticks within 0.6 m of the dish, except for toast and flatbread. If none is there, say "You need a fork or spoon." Residents obey the same rule.

### Clean, dirty and washed

Every dish, pot, pan and piece of cutlery is clean or dirty. A clean piece has no saved record.

- A dish becomes dirty when its last portion goes, when its food is emptied or when it is served from. Cutlery becomes dirty with the meal it was used for. Cookware becomes dirty when the cooking owner reports use.
- Residue is wet for 120 game minutes, a chosen time, and dry from exactly 120.
- Washing takes 1 unit of work wet and 2 units dry. The chore owner decides the motion and time of a unit and calls `wash` on each confirmed contact. The piece becomes clean only when all its units are complete. Partial work is saved.
- Read dryness at the first contact. A wash that starts at minute 119 needs 1 unit even if it ends at 121.
- A dirty dish refuses food with "That needs a wash." A cup or glass may be refilled with the same recipe while dirty.
- A backward clock correction keeps the greatest age already reached.

A washed piece looks wet for 10 game minutes, also chosen. It may be used at once.

### Stacks

Pieces of one family and design stack. Mixed plate designs may also stack.

Each added piece raises the stack by this much, up to the given number of pieces: plate 7 mm, 8; bowl 22 mm, 6; food tub with its lid under 12 mm, 6; cutlery of one kind 5 mm, 6; baking sheet 6 mm, 2.

Six plates stand 20 + 5×7 = 55 mm high and six bowls 60 + 5×22 = 170 mm. Mugs and glasses never stack.

Only the top piece can be taken. It leaves with the ordinary lift of pick up and hold, whose transfer is 580 ms after acceptance. A dish with food in it, or a dirty dish on a clean one, cannot go into a stack. Dirty dishes may stack together. A whole-stack move is one Inventory commit for all pieces or none.

### How a household cooks

There are six cooking styles, named after food and equipment and not people: quick, everyday, baker, rice-wok, flatbread-and-spice and stew-and-grain.

If Residents holds an explicit cooking preference, use it. No such fact exists today. Otherwise make a repeatable draw. Never use a name, language, appearance, birthplace or income, because guessing from them would be a stereotype.

A related household, a couple or a person living alone has one style. In a household of type `nonFamilyShared` each member has their own. Weights are percentages.

| Who | Quick/Everyday/Baker/Rice-wok/Flatbread-and-spice/Stew-and-grain |
|---|---|
| Student living alone or in a shared home | 35/25/10/10/10/10 |
| Everybody else | 0/40/15/15/15/15 |

A student is a person whose `duty` is `student`. A family with a student child counts as everybody else.

Use the draw of container contents: the first value of `geo.random` seeded with the 32-bit FNV-1a hash of compact JSON `[1, worldSeed, ownerKey, role, line, copy, purpose]`. World seed is 1. The owner key is the household ID, or the member ID in a shared home. The three style draws have role `kitchen`, line `style` and copy 0.

1. Purpose `first` picks the style. Take floor(100×draw) and find it in the running totals of the row.
2. Purpose `has-second` gives a second style when it is below 0.5.
3. Purpose `second` picks it, with equal chances, from the styles other than quick and the first one, in the order listed above.

Calculated on `public/assets/population.json`, this gives 1,168 cooks. Their first styles, in the same order, are:

- 890 homes outside the student row: 0/365/134/145/126/120
- 37 students: 15/9/4/3/3/3
- 241 other housemates: 0/86/36/46/32/41

Of the 1,168, 615 have a second style. In 81 of the 93 shared homes the members do not all have the same first style.

### Which packs a household has

Container contents gives a food cupboard 4 + n dry packets, up to 10, for n members. Replace each packet with one pack chosen here. Number them j from 0. In a shared home packet j belongs to member j modulo n, and that member's copy number c is floor(j / n). Otherwise c equals j.

1. Packet 0 is oil. If its owner's first style is quick it is a noodle brick.
2. An owner's first packet after that is their staple: noodle brick for quick, pasta for everyday, flour for baker, large rice for rice-wok, flour for flatbread-and-spice and small grain for stew-and-grain. The owner of packet 0 takes the staple at their next packet.
3. Draw every later packet with the odds below, role `Food cupboard`, line `pack`, copy c and purpose `form`. Take floor(20×draw) and read along the first style's line. When c modulo 3 is 2 and there is a second style, use its line.
4. A household has at most one large rice bag. A further one becomes a small grain bag. It also has at most two oils, and a further one becomes pasta.

The order is Brick/Cup/Cereal/Large rice/Small grain/Flour/Pasta/Oil/Sauce/Jar.

- Quick: 8/4/3/0/1/0/2/0/1/1
- Everyday: 1/0/5/0/2/1/5/2/2/2
- Baker: 0/0/2/0/2/8/2/3/1/2
- Rice-wok: 3/1/1/3/1/0/4/2/4/1
- Flatbread-and-spice: 1/0/1/3/5/4/0/3/1/2
- Stew-and-grain: 0/0/1/2/5/5/1/3/2/1

Each line adds up to 20. By the same calculation the 1,000 households get 6,493 packs: 256 bricks, 43 cups, 535 cereals, 341 large rice bags, 895 small grains, 1,024 flours, 1,214 pastas, 1,430 oils, 418 sauces and 337 jars.

Choose the recipe with purpose `recipe` and the same role, line and copy. Take floor(k×draw) from the k recipes listed for the style whose line was used.

- Quick: all bricks and cups; Corn flakes, Honey puffs; White rice; Spaghetti, Penne; Ketchup, Hot; Peanut butter, Jam
- Everyday: Chicken and Beef bricks; all cereals; White rice, Chickpeas; All-purpose; Spaghetti, Penne; Canola, Olive; Ketchup, Hot; Peanut butter, Jam, Pickles
- Baker: all cereals; White rice, Chickpeas; All-purpose, Whole wheat; Spaghetti, Penne; Canola, Sunflower; Ketchup; Peanut butter, Jam
- Rice-wok: all bricks and cups; Corn flakes, Honey puffs; Jasmine, Long grain, Medium grain; White rice; Rice noodles, Egg noodles; Canola, Sunflower, Sesame; Soy, Hot, Fish; Pickles, Peanut butter
- Flatbread-and-spice: Vegetable and Spicy bricks; Oat rings, Corn flakes; Basmati; White rice, Red lentils, Chickpeas; All-purpose, Whole wheat; Canola, Sunflower; Ketchup, Hot; Pickles, Chutney
- Stew-and-grain: Oat rings, Bran; Long grain; Red lentils, Bulgur, Chickpeas; All-purpose, Corn, Teff; Spaghetti, Penne; Olive, Sunflower; Ketchup, Hot; Peanut butter, Pickles

If a replacement in step 4 leaves a form with no list for that style, use white rice for small grain and spaghetti for pasta. In flatbread-and-spice this makes a third oil spaghetti.

Put a large rice bag on the lowest shelf, lying on its back, 440 mm wide, 300 mm deep and 150 mm high. Container contents fills shelves from the top, so its hook must accept this choice. If the bag does not fit, issue a small grain bag instead and report it. Other packs stand upright.

Add one bread. Quick, everyday and baker homes draw a loaf from all four. Flatbread-and-spice homes draw naan or tortilla, and stew-and-grain homes injera or pita. Rice-wok homes have none. Its purchase is at most floor(1,000×draw) minutes earlier, because bread begins to fade at 1,080 minutes at room temperature. Other Dry packs use container contents' limit of 4,000 minutes.

The four spices also follow the style. Quick has only pepper and cinnamon.

- Everyday: Pepper, Oregano, Basil, Cinnamon
- Baker: Cinnamon, Ginger, Pepper, Oregano
- Rice-wok: Pepper, Ginger, Chili, Coriander
- Flatbread-and-spice: Cumin, Turmeric, Chili, Coriander
- Stew-and-grain: Paprika, Cumin, Chili, Ginger

With a second style, replace the last two spices by the first two of its list that are not already present. A home of two or more people keeps its jars in a spice rack when a draw is below 0.5. The rack has six places in one bin of 300×45×105 mm and 500 g. Six jars take 6×45 = 270 mm and 420 g.

### Cookware and fridge

Add these pieces to the pan cupboard for the first style, and those of the second style when n is 3 or more. Do not add the same family twice.

- Quick: frying pan.
- Everyday: frying pan, stock pot and colander.
- Baker: baking sheet, mixing bowl and casserole.
- Rice-wok: wok, and a steamer when n is 3 or more.
- Flatbread-and-spice: flat griddle and pressure cooker, with a seven-cup spice box in the food cupboard when n is 3 or more.
- Stew-and-grain: stock pot, casserole and colander.

Container contents asks for 2, 3 or 5 pans by income band. Issue max(1, that number − added pieces other than colanders) of its general pans. Every home has one cutting board. A home of 3 or more also has a serving dish and two spare food tubs. Any home has a teapot when a draw is below 0.4. A rice-wok home adds p pairs of chopsticks to the utensil drawer, where p is container contents' number of place settings. These extras are optional: leave out and report any that does not fit.

Add to the fridge one egg carton, one block, one sauce and one food tub with a boxful of leftovers. A quick home has an existing FoodItems takeout box instead of the tub. The block is butter or cheddar for quick, everyday and stew-and-grain, butter for baker, tofu for rice-wok, and paneer or butter for flatbread-and-spice. A home whose residents have a recorded food restriction gets no block, egg or leftover that breaks it. No such record exists today, so only a stage value can test this.

Staff kitchens use the everyday style with their existing counts. Vacant homes and unsold display homes stay empty.

### Worked example

Fixture F of container contents is two adults and two children. Its fridge holds 14 units, 22,100,070 mm³ and 7,600 g. Add eggs of 2,362,500 mm³ and 730 g, a block of 507,000 mm³ and 405 g, a sauce of 720,000 mm³ and 590 g, and a tub of 1,224,000 mm³ and 45 + 450 = 495 g.

The total is 18 direct units, 26,913,570 mm³ and 9,820 g. Three fridge shelves of 600×500×390 mm hold 351,000,000 mm³, so that is 7.7%, below the 30% limit.

The heaviest food cupboard in the population is that of h0979, six people, with 26,224 g of packs, tins and spices, or 26,904 g with a 680 g loaf.

### Breaking

The built damage model turns an impact into floor(v×√(m / 60)) points, with m in kilograms. A 0.45 kg plate at 4.2 m/s gives floor(0.36) = 0, so dishes would never break there. Do not register dishes with it. This item decides their breakage.

Plates, bowls, glasses, mugs, teapots, casseroles, serving dishes, spice jars and sauce bottles can break. Nothing else can.

Find the impact speed v in metres per second.

- For a piece dropped after a hit, `Grips` moves it without a physics body. Use the height h between its `dropped` and `settled` poses, and v = √(2×9.81×h). Only a hit sends these two events. An ordinary release does not.
- For a thrown piece use `closing`, in metres per second, from the solver's `impact` event. Today the player can throw only the city's own food item, so the stage must send this event until the throwing owner registers dish bodies.

Multiply v by the surface factor: 1 for concrete, tile, stone, brick, metal and glass; 0.75 for wood, vinyl, plastic and furniture; 0.4 for carpet, fabric, grass, snow, soil and a body. An unknown surface uses 1. The factors are chosen.

Neither event names the floor, and the solver's `hard` covers tile, wood and carpet alike. Read it from `floorType` in `src/sound.ts`, which gives asphalt, grass or paving outdoors, carpet in the LIB building and tile in every other room. Asphalt and paving use 1. No live room is wood or vinyl yet, so only a stage value can test 0.75.

The chance is p = (v×factor − a) / (b − a), limited to 0 through 1.

- For mugs, a = 4.0 and b = 8.2. A fall of 1.1176 m gives 4.683 m/s and 0.163, against 1 of 6 in the drop test. A fall of 1.8923 m gives 6.093 m/s and 0.498, against 3 of 6.
- For everything else a = 3.0 and b = 6.0, chosen because plates and glasses are thinner than mugs. A fall of 0.9 m gives 4.202 m/s, so p is 0.401 on tile, 0.051 on wood and 0 on carpet. A fall of 0.45 m gives 2.971 m/s and never breaks.

Draw once per impact from the FNV hash of `["kitchenware-break", unit ID, unit revision]`, using the revision in the `settled` event or, because `impact` carries none, the revision at launch. Reloading cannot change the result. Break when the draw is below p. Test at most one impact per dish in 250 ms, so one bounce is not counted twice.

A break takes two commits, because the food and the dish have different providers. First save a pending break with the dish ID, revision and place. Spill any food with FoodItems' `spill`, which accepts only opened food, so served units are issued opened. Then, in one commit, retire the dish and issue one `dish-shards` unit of the same weight at the same place, with the dish's footprint and 20 mm high. On reload finish a pending break from its first missing step. If the spill fails, the whole dish stays with its food. If only the second commit fails, the whole dish stays, empty and dirty, and the record is cleared.

Only a unit's own provider may retire it. Stage dishes belong to this item. Dishes issued by container contents need that item to retire them and issue the shards on request. Shards cannot be put away as a dish, eaten from or repaired. The breakage spec works from damage parts and does not mention this unit, so the hand-over must be agreed when it is built. This item draws dropped dishes and shards itself, because held props does not draw them.

Putting a dish down never breaks it. When a stack falls, test each piece separately. If two dishes hit each other, test each with the full closing speed and factor 1. A window or car handles the same `impact` event through its own owner. A dish cannot pass through a wall, closed glass, a closed door or a floor. Injury from a knife belongs to the damage and injury owners.

## States and edge cases

A ware is clean or dirty, empty or holding one serving, stored, stacked, held or placed, and finally retired. A broken dish becomes a new shards unit.

- **Full hands.** Refuse to serve or lift with the existing Inventory reason. Nothing moves.
- **No room in a cupboard.** Report the line and leave it out. Never shrink an object.
- **Changed household.** Style draws use permanent IDs, so moving home keeps the style. Goods already issued never change when people join, leave or learn to cook.
- **Unknown household data.** Use everyday. Without a duty the person is not a student.
- **More than six people.** Packs stop at 10. Place settings follow container contents. The largest household today has six.
- **Shared home.** Each pack, mug and fridge item keeps its named owner. Pans and plates belong to the household.
- **Save and reload.** Save only dirty records, partial washing, serving records and pending breaks under a named section with version 1. The Thing's `accepts` checks only the outer shape. If it refused one bad row, the whole section would be set aside and never saved again. `setup` drops an unknown record, a retired unit or a bad number with one warning, and that piece is clean.
- **Dish destroyed elsewhere.** If its unit disappears, delete its record.
- **Load failure.** A model or atlas has 8 seconds, then one retry after 2 seconds with 8 more, as in FoodItems and Grips. A failure ends at 18 seconds. Until then and afterwards draw a plain box or cylinder of the ware's size and main colour. The object remains usable. Report the file once. A missing label atlas gives a plain pack with no text. An error thrown in `setup` stops every feature and the map, so these loads start after `setup` and catch their own errors.
- **Late result.** Every load carries a token. A result after leaving the room, unloading or restarting is freed and never drawn.
- **Stopping the feature.** Release every mesh, texture and subscription. Inventory units and saved records remain.
- **Time jump.** Ageing belongs to FoodItems. Dryness is calculated from the clock, so a jump of a month costs no work.
- **Child or pet.** Residents under 13 are not assigned kitchen knives, the pressure cooker or hot pans. Pet bowls belong to pet items.
- **Two people reach for one plate.** Inventory's expected revision lets the first commit win. The other gets "Somebody took that."
- **Food runs out while two people serve.** Each serve commit rereads the vessel. The second gets the remaining portions or "The pot is empty."

## Interfaces

Put code in `src/things/kitchenware-and-pantry/`, Blender scripts and the audit in `tools/things/kitchenware-and-pantry/`, and exports in `public/assets/things/kitchenware-and-pantry/`. The build finds `thing.ts` there by its folder, so its literal `id` must be `kitchenware-and-pantry`. It requires inventory-and-ownership, food-and-drink-items, material-library, game-clock, save-state, held-props-and-grips, resident-model, localized-text-system, interaction-arbitration and physics-and-ragdoll. There are no optional requirements. Add every message in English and French to `src/things/localized-text-system/messages.ts`, because rows cannot be added while the game runs.

`Kitchenware` supplies:

- `wares()` and `ware(key)`: frozen definitions with family, design, size, weight, price, class, bins, stack step, break pair, grip and materials.
- `style(ownerKey)`: first style, second style or null, and whether it came from a recorded preference.
- `choose(store, family, copy)`: the definition for one line of a store. It returns undefined for a family that this item does not own.
- `extras(store)`: the added cookware, bread, chopsticks and fridge lines, each marked needed or optional.
- `serve(command)`, `soil(unit, minute)`, `wash(unit, actor, contact)` and `condition(unit)`.
- `stack(units)`: the poses and total height, or a reason for refusal.
- `impact(unit, speed, surface)`: the breaking rule, for owners that report their own contact.
- `on(event, fn)` for `served`, `emptied`, `soiled`, `washed`, `broken` and `failed`. Each event carries unit, actor, minute and place. An unknown event name throws. Send events after the save, and let a listener that throws affect nobody else. Return an unsubscribe function.
- `stage(name, options)` as `walk.kitchenware.stage`, only with `?qa` on localhost.

Four existing or planned items need changes. Make each one in the milestone that first uses it.

1. **FoodItems, milestones 2 to 4.** Its saved food is checked against its built-in recipes while it loads, before this item starts. Put the 74 recipes in a data file with no other imports and let `catalogue.ts` include them. Adding them later would make a reload with one saved pack reject all saved food. Models can come later: add `forms(source, revision, forms, load)`, which registers only the loader and grips for those forms. Existing form names cannot be replaced, and an unknown form still throws. Present callers of `register` and `new FoodItems(load)` keep working. FoodItems' `validate` accepts this item's manifest name for these forms. Keep its limit of 768 triangles, one `grip-right` socket within 1 mm and all quality rules. Milestone 3 adds `left` to an issue, eating from a held dish and retiring a served unit without a shell. Milestone 4 uses the present `spill`.
2. **Held props and grips, milestone 1.** Add one `handle` mode: one hand around a bar 20–40 mm thick, with the piece hanging level in front. It needs new cases in `profiles.ts`, `families.ts` and `flight.ts`. Start it from the `cup` hold centre of (0.22, −0.32, 0.29) m, chosen because that pose already clears the body. Use it for pans, pots, the griddle, the pressure cooker, the teapot, knives and utensils. Mugs and glasses use `cup`. Plates, boards and small packs use the one-hand `closed` variant of `book`. Large pieces, the wok and the rice bag use the two-hand `tray`. Profiles are found by Inventory `kind`, and FoodItems gives every pack the kind `snack`, `meal`, `bowl` or `drink`, so packs also need a profile chosen by form.
3. **Container contents, milestone 5.** It calls `choose`, `extras` and `condition` while planning, lets FoodItems own the pantry units, and retires or updates its own dishes when asked. Until it exists this item's stage makes the same plan in test stores. Without this item it keeps its own equal choices.
4. **Residents, milestone 5.** Read two optional facts with `facts`, provider `kitchenware-and-pantry` and keys `cooking-style` and `food-restriction`. Nothing writes them in this item, and the stage supplies test values.

Other owners use these calls:

- hobby-cooking, hobby-baking, collect-recipes and cooking-in-kitchens read tools and pantry portions. Each ware definition lists level 1 capability names: `cut` for the kitchen knife, `board` for the cutting board, `fry` for the frying pan, general pan and wok, `boil` for the pan and stock pot, `griddle`, `pressure`, `mix`, `bake` for the sheet and casserole, `steam`, `strain`, and `stir` for the wooden spoon, spatula and whisk. This is data only. Crafting's tools belong to its stations and its one product use is `stir`, so the cooking owner must add the link. It also decides how much spice a recipe uses. Spices never run out here.
- comp-bake-off-chili and comp-eating-challenge use `serve` for judged and timed portions.
- social-dinner-parties, social-holiday-dinners, event-thanksgiving-dinners, social-birthdays and event-cultural-festivals set tables with these wares.
- kitchens-generator and dining-rooms-generator give anchors for dish racks and place settings. kitchen-appliances owns fridge temperature and storage-and-shelving-home the shelves.
- household-chore-actions and job-dishwasher call `wash`. laundry-and-cleaning-items owns soap and sponges.
- home-state-follows-life decides who leaves dirty dishes. eat-and-drink owns the gestures.
- breakage-and-debris can subscribe to `broken` once its owner agrees the hand-over. material-impact-sounds reads the ceramic, glass, sheet metal, wood, plastic, cardboard and paper sound families from the definitions.
- commercial-kitchen-equipment may reuse stock pots, but restaurants keep their own larger pans.

Load the atlases and only the wares in view. Release them a chosen 10 seconds after the last user.

## Coverage

Canned food, takeout boxes, produce and drinks are existing FoodItems recipes that container contents places. Everything else is defined above, and the styles give the household's cooking culture.

The totals are 123 ware designs, 54 pantry recipes and 20 served recipes, or 197 definitions.

The planned audit, `node tools/things/kitchenware-and-pantry/audit.mjs`, checks both cities' live kitchen stores through container contents and issues nothing. It prints building, room, household, style, families, shortages and fallback shapes. Until container contents and the kitchens are built it must print a live total of zero and then run the 1,000 households in test cupboards. It fails if any definition is never reachable, any household has two large rice bags or any style came from a name, language or income.

RSH, the Renison and Grebel kitchenettes and the west residence pantries keep their scenery until kitchens-generator replaces it.

## Art direction

**Reference.** Put each piece beside a 1.75 m resident and a 100 mm test cube. Once the unbuilt [art-reference-set](art-reference-set.md) has an approved `bench`, compare material and contact with it.

**Silhouette.** A plate has a 3 mm rim edge, a 12 mm raised lip and a foot ring. Bowl walls are 4 mm thick. Mug handles leave a hole for fingers of at least 25×55 mm. Forks have four separate tines. Frying pan handles rise 12 degrees. The wok has a round base and one long and one short handle. The pressure cooker has a side handle, a lid lug and a weight on top. Bags sag at the corners and have a flat base. An opened cereal box has one loose flap.

**Materials.** Reuse FoodItems' `food-ceramic` for glazed pieces, `food-board` for boxes and `food-foil` for noodle packs, and the material library's metals, glass, wood and plastic. Register only four new finishes with `registerFinish`: cast iron, brushed steel, matte stoneware and woven plastic sack. Glass is clear with a green edge of at most 10% tint. Keep one highlight per curved surface, so a plate reads as glazed and not as wet plastic.

**Designs.** Plates are plain white, cream with a brown rim, blue rim, speckled green, grey stoneware and a small leaf border. Bowls match. Mugs are five plain glazes, two stripes, one speckle and two with words: "Not my mug" and "Good morning / Bonjour". No real company's logo appears.

**Wear.** Use the library's clean, used and worn levels of 0, 12 and 36%, with chances of 0.3, 0.5 and 0.2. Worn pans have dull centres and heat colour near the base, boards have knife marks and old plates have fine grey cutlery lines. No piece has a missing chunk, because that is damage.

**Food and dirt.** Food rises 2 mm or more above the dish, with separate grains, noodles and pieces at its edge, and touches the dish everywhere. After each portion a side is gone. The whole does not shrink. Residue is a ring, streaks and a few crumbs, darker and matte when dry.

**Labels.** Every pack has a printed front and back in English and French with the metric net quantity, for example "Red lentils / Lentilles rouges, 900 g". Use invented makers: Grand Bend Mills, Three Gables, Maple Cart, Blue Heron Foods, Lotus Lane and Hearth & Field. Search the Canadian trademarks database before release and replace any food maker found. Add the black and white "High in / Élevé en" sodium symbol to noodles, soy sauce, fish sauce and pickles. Backs show ingredients, a plausible nutrition table, a best-before date and a barcode that encodes no real product. An import may add one line in Simplified Chinese, Hindi, Arabic or Amharic, with real font shaping and checked by a reader before release. Remove any wrong line.

**Triangle limits.** Per piece, at full/reduced/far detail:

- Cutlery and chopsticks: 240/160/48
- Plate, bowl, glass, spice jar: 300/200/72
- Mug and teapot: 480/260/96
- Cookware, large wares: 900/300/96
- Pantry packs: 400/200/48
- Served food: 400/240/96

Container contents allows 12,000 triangles per store. A full dish cupboard for six people has 18 pieces of 300 and 8 mugs of 480, or 9,240. A full food cupboard has 8 existing tins of up to 768, 10 packs of 400 and 4 jars of 300, or 11,344. Nine cookware pieces of 900 are 8,100.

**Loose pieces.** Pieces on tables and counters share four `BatchedMesh` groups: ceramic, metal, clear, and printed or opaque. That is 4 draw calls and 3 more for shadows, because glass casts none. The project's three.js has `BatchedMesh`, but nothing uses it yet. Without multi-draw support, use one `InstancedMesh` per shape and report the call count.

Budget for the nearest 160 pieces at 64,000 triangles full, the next 240 at 72,000 reduced and the next 400 at 38,400 far. The peak is 174,400 triangles, plus 64,000 for shadows of the nearest 160. These are chosen, not measured. A set table for 12 has 12×2,340 = 28,080 triangles. With 64 more pieces at an average of 500 the scene has 60,080. A piece that may not yet use reduced detail stays full even over the budget, and the audit reports it.

**Distance detail.** Use the rule in FoodItems' spec, which its code does not yet contain: reduced at up to 64 pixels across and far at up to 12, only for shapes that pass the pixel check. Measure pixels from the live lens and picture height. The normal 56 degree lens at 540 pixels high gives 540 / (2×tan 28°) = 508 pixels per metre at 1 m, so a 260 mm plate is 64 pixels wide at 2.06 m and 12 at 11.0 m. Text and rim colour never disappear between levels. Change only one level at a time, with 10% extra distance before changing back.

**Textures.** Use KTX2 with ASTC 4×4 on the Mac and BC7 elsewhere, both at 1 byte per pixel, with mip levels.

Labels at 2048² take 5,592,432 bytes, patterns at 1024² take 1,398,128, and residue and wear at 512² take 349,552. The total is 7,340,112.

The label sheet has 60 places of 192×256 pixels at the upper left for 54 fronts, 64 of 128×128 below for 54 backs, and 24 of 128×64 at the right for 10 spices. The pattern sheet has 12 of 256² for plates and serving dishes and 16 of 128² for bowls and mugs. Each place includes a 4-pixel border.

Make net quantity numerals at least 12 sheet pixels high. On a 203 mm wide cereal box this is 12×203 / 192 = 12.7 mm, above the required 6.4 mm for its 619 cm² front. On a 300 mm rice bag it is 18.75 mm, above 9.5 mm for 1,320 cm².

## Milestones

```json
[
  {"title":"Real plates, mugs, cutlery and pans on the kitchen counter","goal":"Players can see and lift 123 correctly sized designs of dishes, cutlery and cookware on the RSH test counter, with a proper hold for handles. Neither shape nor contact with the counter may look wrong up close."},
  {"title":"Cereal, rice, noodles and other pantry food with readable labels","goal":"Players can lift 54 new packs of food, read their English and French labels and use their portions through FoodItems. A full rice bag needs two hands."},
  {"title":"Food served on dishes that become dirty and need washing","goal":"Players can serve a helping onto a real plate or bowl, eat it and be left with the same dish, now dirty. Clean dishes stack, dirty ones stay dirty through a reload, and washing clears them."},
  {"title":"Dropped dishes break or survive depending on the floor","goal":"Plates, mugs and glasses that fall or are thrown break by a repeatable chance that depends on speed and floor. A broken dish leaves shards of the same weight and spills its food once."},
  {"title":"Cupboards and fridges that show how each household cooks","goal":"Every household gets food, spices and cookware from a stable cooking style, from a student with instant noodles to a large family pantry. Unrelated housemates each have their own style and food."},
  {"title":"Set tables and full kitchens that stay fast at any distance","goal":"Hundreds of loose pieces draw in a few calls, distant pieces look the same as full ones, failed files leave usable objects and an audit covers both cities."}
]
```

## Acceptance checks

None of these checks has been run, and none can be set up today, because `walk.kitchenware.stage` does not exist. Milestone 1 delivers it with the 123 wares, test surfaces, forced draws and an offer to lift pieces. Later milestones add their own setups. Expected numbers were worked out from the code, the population file and the values above.

**Setup.** Use a clean muted desktop browser at 960×540 and scale 1 on Ralph, the Apple silicon Mac mini, with `?qa`. Use a capture harness case with `when` of `2026-10-06T12:00:00-04:00`, seed 1, Clear sky, empty hands and no duty. Its `thing` is `kitchenware-and-pantry/<name>`, registered with `registerCapture`. Its `prepare` waits for `body.ready` and `walk.things.ready`, freezes the walk, calls `walk.go(-391.6, 72.27, 0)`, loads level 1, awaits `room.ready` and enters RSH, building 440380006. Its `ready` waits for the named assets. Then teleport, call `walk.update(0, true)` and `walk.render()`. The harness's own still cameras always use 56 degrees, so for W and L set position, target and lens on `walk.chase.camera` before `walk.render()`. Measure time outside the harness, because it replaces `performance.now`. Pass game time with `walk.city.elapse`, never by replacing `Date.now` alone.

Coordinates are east, height, south in metres.

- **Normal view T.** Feet (−392.382759, 3.099, 72.954260), yaw 0.734633, pitch 0.52. Authors of another spec tested this standing place in the game.
- **Stage.** The worktop is 4.0295 m high. Between the sink and the coffee machines it is 1.80 m long, from (−392.756, 71.893) to (−391.420, 70.687), but the three fixed cups fill 0.510–0.890 m of that. Zone 1 is the first 0.500 m from the sink end, to (−392.385, 71.558). Zone 2 is the last 0.900 m, from (−392.088, 71.290), with its middle at (−391.754, 70.988). All are calculated. Fill zone 1 and then zone 2 from the sink end, 20 mm apart, at most 640 mm deep.
- **Wide view W.** Eye (−390.560012, 5.459, 72.981867), looking at (−392.101737, 4.0295, 71.275091), 55 degree vertical lens, calculated. At 2.71 m the picture is about 5.0 m wide.
- **Label view L.** Eye (−391.352, 4.35, 71.434), looking at (−391.768, 4.13, 70.973), 30 degree vertical lens. It is calculated. One metre is about 1,700 pixels at the front of a pack in the middle of zone 2.
- **Test stores.** Use container contents' stage position at the sixth and seventh fronts, looking at (−392.263652, 3.849, 72.191046). The food cupboard has three shelves of 1,000×340×320 mm, each rated 35,000 g and 24 units. The fridge has three shelves of 600×500×390 mm, each rated 25,000 g and 24 units. The pan cupboard has two shelves of 800×640×340 mm, each rated 20,000 g. For these stores also use the fridge camera at (−390.520859, 5.199, 72.204828), looking at (−392.240840, 3.849, 71.867224), 55 degrees. These stores hide the drop point of check 11, so never stage both together.

`stage` may force named draws and block a file, and it logs both. It issues real units with this item's provider, so they survive a reload. Save unscaled normal and wide pictures for each visual check. Reset between checks.

1. Milestone 1 stages all 123 ware designs in listed order, filling zone 1 and then zone 2. With 20 mm gaps this takes 28 groups. View each at T, W and L, moving pieces to the middle of zone 2 for L. Require every bounding box within 1 mm of its listed size, the lowest point within 1 mm of 4.0295 m, no overlap and one `grip` socket. Mug handles show the wall through them. At W no piece passes through the splashback or upper cupboards, which begin 0.68 m above the worktop.
2. Milestone 1 stages three settings of 450 mm, one in zone 1 and two in zone 2: plate, bowl on the plate, glass, mug, fork, knife, spoon and teaspoon. Cutlery is turned to point at the wall. That is 3×8 = 24 pieces and 3×(3×300 + 480 + 4×240) = 3×2,340 = 7,020 triangles at most. At T require all three plates visible beside the player's body. At W compare plate and hand size with a resident. Count at most 7 added draw calls.
3. Milestone 1 tests holding at T. The stage gives the player a frying pan of 980 g, then a stock pot, a kitchen knife, a mug and the wok. Require one hand for the first four and two for the 625 mm wok. With another item in the left hand the wok must be refused and both objects stay put. View each hold at T and W. No finger may enter a handle by more than 2 mm, a chosen limit.
4. Milestone 2 stages all 54 packs, which take 8 groups. Require the listed sizes and gross weights: a brick is 90 g, cereal 400 g and a large rice bag 8,300 g. View at T and W. At L, with each pack moved to the middle of zone 2, and a second picture with eye and target 0.15 m higher for packs over 250 mm high, read both language names, the maker and net quantity on every front. The numerals on cereal are 12.7 mm, or about 21 pixels, and must be at least 18. Compare the front with the source artwork for spelling and script shaping.
5. Milestone 2 takes portions through FoodItems. Rice is raw, so `portion` must be refused. With the owned bag in both hands, the stage calls `cook` for a test recipe, using one 100 g portion and putting the output in the player's pack. The bag then weighs 8,200 g and keeps its ID. Eat one portion of held cereal, which goes from 400 to 60 + floor(340×7 / 8) = 357 g. Click with an uncooked brick and require no bite. Lift the rice with one hand full and require a refusal. Register the existing form name `tin` through `forms` and an unknown form through `register`. Both must throw and change nothing. Reload with one saved pack and require all saved food to load. Rerun `food.test.mjs` and `journal.test.mjs` in the FoodItems source folder and `tools/things/food-and-drink-items/check.mjs`. View the lifted rice bag at T and W.
6. Milestone 2 checks ageing. Set 21 °C and advance eggs by 1,080 minutes. Require FoodItems' fading point, then spent at 1,440. At 4 °C the same ages need 4,320 and 5,760 minutes. Oil at 21 °C is still fresh after 4,000. Reload halfway and require the same ages.
7. Milestone 3 stages a stew pot with 800 g in the middle of zone 1, 1.24 m from T along the floor, and three clean bowls in zone 2. The stage puts each bowl in the player's hand in turn. Press E on the pot at 1.000 s. At 1.499 s the bowl is empty. At 1.500 s it has 350 g and the pot 450 g. The action ends at 1.800 s. Fill the second bowl, leaving 100 g. For the third, serve floor(100 / 87.5) = 1 portion, or floor(87.5) = 87 g, and leave 13 g as residue. View the bowls at T, W and L. Food touches the bowl and stands inside its rim.
8. Milestone 3 repeats check 7 with a hit at 1.499 s and with a second press at 1.600 s. The first gives no transfer. The second gives one transfer. Fail the food commit once and require unchanged bowl and pot. Stop the game between the food and vessel commits, reload and require one serving and a pot of 450 g. Offer a dirty bowl and require "That needs a wash." Offer a clean plate with no fork within 0.6 m and require the fork message when eating starts.
9. Milestone 3 eats all four portions of a bowlful. Require the bowl's original ID, a weight of 300 g, no serving unit and a wet dirty state at minute t. Stop the game after the food retires and before the dirty record is written. Reload and require the same dirty bowl. At t + 119 one unit of washing cleans it. In a second run at t + 120 one unit leaves it dirty and the second cleans it. Reload between the two units and require one remaining. View wet and dry residue at T, W and L.
10. Milestone 3 stacks six plates and six bowls. Require heights of 55 and 170 mm and no visible crossing at L or W. Require a ninth plate to be refused. Aim at the third plate and require the top one to be lifted, at 580 ms once pick up and hold exists. Try to add a dirty plate to the clean stack and require a refusal.
11. Milestone 4 drops a plate in front of T at (−392.076653, 72.397868), calculated as clear floor when no test store is staged. The stage calls `Grips.hit` on the held plate once and requires its own `dropped` and `settled` events to reach the rule. It then repeats the drop with set heights, surfaces and draws. Set the surface to tile and the height to 0.900 m. The speed is 4.202 m/s and p is 0.401. A forced draw of 0.400 breaks it and 0.402 does not. On wood p is 0.0505, so 0.050 breaks it and 0.052 does not. On carpet a draw of 0 does not. At 0.450 m on tile a draw of 0 does not. For a mug at 1.1176 m a draw of 0.162 breaks it and 0.164 does not. View whole and broken plates at T and W, with all shards on the floor and none in the cupboard.
12. Milestone 4 drops a bowl with two portions of stew and forces a break. Require one shards unit of 300 g, no bowl, no served unit in the bowl and one FoodItems spill. Send the same impact again 100 ms later and after a reload and require no change. Fail the spill and require a whole bowl with its food. In another run fail only the second commit and require a whole, empty, dirty bowl and one spill. Stop the game between the two commits, reload and require one shards unit and one spill. No dish can be thrown yet, so the stage sends a plate's `impact` event with a `closing` speed of 8 m/s at a wall point. Require a break on the near side only. Drop a stack of four and require four separate draws. View at T and W.
13. Milestone 4 places a mug on the counter 20 times with the ordinary place action and moves a frying pan and food tub through a 1.9 m fall. Require no breaks. Require the existing sink dishes in the RSH kitchen to be unchanged in every picture of this milestone.
14. Milestone 5 runs the style draw on `public/assets/population.json`. Require 1,168 cooks, the 3 lists of style counts, 615 second styles and 81 mixed homes out of 93. Reverse the household order, then change every name, language and income band in a copy, and require identical results each time. Change one adult student's duty and require only that person's style to be able to change.
15. Milestone 5 compares two food cupboards at T, with the wide view W and the fridge camera. The running game loads only 10 households, so in checks 15 to 18 the stage passes rows read from `public/assets/population.json`. Household h0426 is a student living alone with the quick style. Its packs are brick, brick, pasta, brick, brick, or 4×90 + 510 = 870 g, with 2 spices and 3 tins. Household h0001 is a couple with the rice-wok style and no second. Its packs are oil, large rice, pasta, oil, sauce, pasta, or 11,830 g. With 4 tins of 443 g and 4 spices of 70 g the total is 13,882 g. The rice lies on the lowest shelf. A person who has not read this spec must pick out the student's in both views.
16. Milestone 5 plans the shared home h0264, six people. In member order the first styles are stew-and-grain, rice-wok, everyday, everyday, baker and baker. The packs are oil, large rice, pasta, pasta, flour, flour, grain, cup, grain, sauce. Packs 0 and 6 belong to the first member and 1 and 7 to the second. The stage makes Inventory `take` changes with a case ID. A housemate who takes another's cup leaves a recorded theft, and the owner does not. View at T and W.
17. Milestone 5 stages fixture F's fridge with a forced flatbread-and-spice style. Require 18 direct units, 26,913,570 mm³ and 9,820 g, and one boxful inside the tub. Require paneer or butter, and no egg when the stage supplies an egg restriction. Force everyday, baker, rice-wok and stew-and-grain in turn on the pan cupboard with n of 4. Require the listed cookware, or one report for each optional piece that does not fit. View at T, W and the fridge camera.
18. Milestone 5 plans all 1,000 households in the test food cupboard. Require 6,493 packs in the ten counts given above, no more than one large rice bag or two oils each, and no shortage. The heaviest, h0979, has 26,224 g before bread and 26,904 with a loaf, below 80% of one shelf's 35,000 g, which is 28,000. Narrow the shelf depth to 299 mm and require small grain bags in place of all 341 large ones, with 341 reports.
19. Milestone 6 stages the largest table: 12 settings and 64 mixed pieces in a cleared test copy, seen from T and W. Require at most 7 added draw calls and 60,080 added triangles without shadows, then 800 pieces with at most 174,400 and 64,000 more in shadows. The 800 are drawings only, not Inventory units. Others measured the room alone at 223 calls and 1,374,295 triangles. On Ralph use the paired runs of `tools/things/performance-budget/pairs.mjs`. Require this item's update and draw submission to take at most 0.5 ms at the 95th percentile, chosen as half the container contents limit and not timed yet, and texture memory of at most 7.34 MB.
20. Milestone 6 compares full with reduced detail for all 197 definitions, at exactly 64 pixels across, and full with far at 12 pixels. Use the same light, pose and camera at T, W and a side view. In the piece's own box require no pixel to differ by more than 24 of 255 in any channel and at most 0.5% to differ by more than 8. For a 64×64 box that is 20 pixels. These limits are chosen. A shape that fails keeps full detail. On clear outdoor ground, walk from 1.0 to 13 m from a plate and back and require no visible change of rim, label or outline.
21. Milestone 6 blocks the label file, then one plate model. Require failures at 8 + 2 + 8 = 18 s, one report each, a plain shape of the right size and working lift, serve and wash. Leave the room at 5 s and deliver the file at 7 s. Require it to be freed and never drawn. Stop and restart the feature twice and require no leftover mesh, texture or subscription. View the plain shapes at T and W.
22. Milestone 6 runs the audit on both cities and the population file. Require 197 reachable definitions, zero new Inventory units, equal results in reverse order and a printed live store total. That total is zero until container contents and the kitchens are built. Require no change to the sink scene, Renison `vessel` or `kitchenette()`. Save 200 dirty records, reload and require all 200 and at most 20 kB of saved text, or 100 bytes each, a chosen limit.

## Out of scope

- Cooking, heat and burning: cooking-in-kitchens and hobby-cooking.
- Kettles, toasters, rice cookers, ovens and fridges: kitchen-appliances.
- Cupboard counts, opening and noticing theft: container-contents and furniture-interactions.
- Washing motion, soap and dishwashers: household-chore-actions, laundry-and-cleaning-items and plumbing-fixtures.
- Portions, ageing, food effects and existing food: food-and-drink-items.
- Flying fragments, cuts and sweeping: breakage-and-debris and the injury owners.
- Shopping and selling prices: the stores.
- Restaurant cookware: commercial-kitchen-equipment.
- Hunger does not exist in this game and is not added.
