# Supermarket and grocery interiors

## Summary

A shopper at T&T takes a cart from the row by the doors, pushes it past tables of fruit, has a clerk net a live fish and rolls on through the frozen aisle to a belt or a self-checkout. Everything they pick goes into that cart and is still there at the till. A smaller shop gives them a hand basket and narrower aisles. Each grocer in Waterloo and Kitchener gets departments that suit its size and shelves, sacks, counters and signs that match the food it is known to sell. A Portuguese store has salt cod and chouriço, a Korean one has kimchi and short-grain rice, and neither is a repainted copy of the other. Clerks, shoppers, thieves and the player all use the same carts, counters and stock.

## References

I checked every source on 31 December 2026, Waterloo time. Undated pages carry that observation date.

- [OpenStreetMap shop tags](https://wiki.openstreetmap.org/wiki/Key:shop) place the stores. The query under Coverage corrects the wishlist's Waterloo count from 64 to 25.
- [Canadian Grocer, 17 December 2018](https://canadiangrocer.com/tt-supermarket-opens-waterloo-ont) describes the 33,000 square foot T&T in Waterloo, with more than 40 types of seafood in tanks, a hot table with barbecued meats and dim sum, a sushi bar, over 900 snacks and 200 sauces. The [authored room](../../src/shops-market.ts) already has the matching departments. Keep their positions.
- [Waterloo Central's photographs](https://www.waterloocentralsupermarket.com/) show [green pedestal produce tables](https://www.waterloocentralsupermarket.com/img/slideshowimg/3/1-3-produce.jpg) with tilted baskets, bag rolls on the pedestals and cartons stored underneath, beside open cold shelves under a green canopy. The [fish and meat counter](https://www.waterloocentralsupermarket.com/img/slideshowimg/3/1-9-fish-meat.jpg) has an ice bed, curved glass and scales on top. Copy those arrangements, not the packages.
- [Field Agent's Longo's visit in Kitchener, 29 January 2025](https://www.fieldagentcanada.com/blog/virtual-store-tour-longos-kitchener) has a [photo survey](https://6064788.fs1.hubspotusercontent-na1.net/hubfs/6064788/Blog/Longos%20Kitchener.pdf). Pages 3, 7, 16 and 21 show wood-clad fruit tables, low bakery tables, a stepped wall of vegetables and gravity bins of coffee. Use it for the large Canadian supermarket.
- The University of Waterloo's undated [culturally specific food list](https://uwaterloo.ca/food-future-waterloo-region/sites/default/files/uploads/documents/information-for-mapping-food-access-for-vulnerable-populations-working-group-culturally-specific-food.pdf) assigns named local stores to East Asian, Korean, Lao and Thai, Filipino, Indian, Pakistani, Middle Eastern, Egyptian, Iranian and Afghan, Portuguese, Eastern European, Balkan, Italian, Latin American and Caribbean food. It is the main evidence for store culture.
- [CBC, 20 May 2017](https://www.cbc.ca/news/canada/kitchener-waterloo/andrew-coppolino-five-foods-victoria-day-1.4124465) reports chouriço, presunto, bread, custard tarts and Thursday fish at Torreense Store on Mill Street, an old stopped conveyor belt at its checkout, and lupini and olives scooped from pails at Peixaria Micaelense. It also describes the J and P Filipino hot table and pakora and ladoo at Taaza. [CBC, 12 May 2019](https://www.cbc.ca/news/canada/kitchener-waterloo/downtown-kitchener-grocery-store-tour-1.5124717) reports plantains, tortillas and adobo chiles at Mi Tienda Latina and green coffee beans at Afri-Can. [CBC, 16 October 2021](https://www.cbc.ca/news/canada/kitchener-waterloo/andrew-coppolino-halal-food-store-zerka-mya-kitchener-1.6212045) reports about 100 spices at Roua Food Market, with Medjool dates, pistachios, red lentils, yogurt, lamb chops and freekah.
- The [Regency 460SHPCRT64G sheet](https://www.webstaurantstore.com/documents/specsheets/regency_mobile_products_460shpcrt64g.pdf) gives a cart 39 13/16 inches long, 23 1/4 inches across the handle and 40 inches high, rated for 350 lb, with two fixed and two swivel 5 inch casters. The [Polycart E28 basket](https://www.blauer-engel.de/en/products/polycart-e28-eco-korb) is a 28 L basket of 490 × 341 × 273 mm with a 30 mm nesting step. I read those basket figures in a search result because its data sheet no longer opens. [HL Display](https://hl-display.com/uk/catalogue/packaging-free/gravity-bins/gb4e150fs-125) gives a 150 × 525 × 350 mm, 12.5 L gravity bin.
- The [game direction](../direction.md) takes free movement and physical crowds from GTA V. I did not time a cart interaction from a released game. The push controller reuses the numbers in [moving-boxes-dollies-and-pallets](moving-boxes-dollies-and-pallets.md), and the few new intervals here are chosen.

## Player experience

I walk in and pull a cart off the end of the row. It comes away with a rattle. The front wheels swing round as I turn. When I let go at a run, the cart keeps rolling down the front of the store until something stops it.

The fruit sits in tilted crates at hip height. I take an orange, there is a dent where it was, and the orange is in my cart. I can put a bag on the scale and watch the needle settle. The greens along the wall get a few seconds of mist now and then. At the back a clerk lifts one fish out of the tank I pointed at, and that tank has one fewer fish.

In the frozen aisle two carts can pass. In Temi's there is no room for a cart and nobody offers me one. I carry a basket past the plantains to the sacks. In the Portuguese shop the checkout belt does not move and the clerk reaches over it. With the signs covered I could still tell which shop I am in.

These would break the scene: fruit painted on a flat top, a cart that empties when I turn away, a cart that slides sideways, a shopper walking through a cart, the same six products in every shop, or a clerk selling a fish that is still swimming.

## Behaviour and numbers

Every dimension, count, rate, threshold and test input here without a source is chosen. They keep the three authored rooms' footprints, fit the sibling fixtures, read clearly from the chase camera and give tests fixed boundaries. Room distances are in metres. Equipment is given as width × height × depth in millimetres, mass in grams and money in Canadian cents. Motion uses unpaused simulation seconds.

### Choose the departments

Read the branch, its evidence, its floor and its Stock range at one clock instant. Use the floor area inside the walls the public can reach, in square metres. Below 300 is small, 300 up to but not including 1,200 is medium, and 1,200 or more is large. So 299.9 is small, 300 and 1,199.9 are medium and 1,200 is large. The three rooms in the game measure 144.0 at Temi's, 1,162.5 at Waterloo Central and 3,502.2 at T&T, which makes them small, medium and large.

Photographed or authored equipment always wins over this table, including a confirmed zero. The table takes its produce, frozen, island and lane counts from those three rooms and fills the remaining cells by choice.

| Request | Small | Medium | Large |
| --- | --- | --- | --- |
| Produce tables | 1 half table | 4 | 10 |
| Weighing posts, one per four tables rounded up | 1 | 1 | 3 |
| Open produce cases | 1 | 4 | 8 |
| Dairy and other chilled cases | 2 | 6 | 8 |
| Frozen | 1 upright | 2 wells | 6 wells |
| Staffed counters | 1 if the culture needs it | 1 | 3: deli, meat and fish |
| Bakery | 1 shelf run | 1 island | 2 islands and a pastry case |
| Sack stacks, if the range has sacks | 1 | 2 | 2 |
| Bulk modules | 0 | 1 | 2 |
| Checkout positions | 1 wrap | 3 short lanes | 8 |
| Basket stands | 1 | 2 | 4 |
| Nested carts, if the aisles allow them | 0 | 8 | 20 |

A bulk food store such as Bulk Barn uses 4, 8 or 16 bulk modules by size and drops produce, staffed counters and frozen wells unless evidence shows them. A frozen food store such as M&M keeps only the cold rows and one checkout wrap. For eight checkout positions the [Checkouts](checkout-counters-and-tills.md) rule replaces every fourth with a self-checkout, giving 8 − 2 = 6 long lanes and 2 kiosks where a qualified attendant is on duty. Retain T&T's nine positions and its conversion kiosks at lanes 2, 5 and 8.

Send one programme to [ShopLayouts.prepare](shop-layout-generator.md). Order the departments along the walk from the door: baskets and carts, produce, bakery and staffed counters on the side and back walls, dairy on the back wall, frozen wells in front of it, dry aisles in the middle and checkouts beside the exit. Keep its 1.20 m public routes, 0.90 m staff routes, 1.50 m arrival square and 2.60 m queue. If the plan does not fit, remove one unit at a time in this order until it does: carts, bulk modules, the second sack stack, the second bakery island, extra produce tables down to one, then extra wells down to one. Never remove the exit route, one checkout, one produce table or one cold case to make space. If those do not fit, report the failed request and keep the previous room.

### Produce

Use a double-sided table of 2,530 × 1,109 × 1,755, the exact blocker of the existing stands. Each side has four crates with clear openings of 600 × 800 and 180 deep. Across, 2 × 35 end frames + 3 × 20 dividers + 4 × 600 = 2,530. Front to back, a 55 spine + 2 × 50 lips + 2 × 800 = 1,755. Tilt the crates 12 degrees toward the shopper. Their front lips are at 800, and 800 × sin 12° = 166 puts the rear edge at 966. The remaining 1,109 − 966 = 143 holds the tag rail. The half table has one side and two crates: 2 × 35 + 20 + 2 × 600 = 1,290 wide, 1,109 high and 50 + 800 + 55 = 905 deep. Rate each crate for 25,000 g.

Register the crates with [Merchandise](shop-merchandise-generator.md) as bins. Its 5 mm side margin and 10 mm headroom give an 80 mm fruit floor(600 / 90) × floor(800 / 90) × floor(170 / 80) = 6 × 8 × 2 = 96 places. At 190 g each, 96 weigh 18,240 g. At 260 g they weigh 24,960 g and still fit. At 261 g the rating allows floor(25,000 / 261) = 95. Leave the dent where a piece is taken. Put a tag with the seller's price basis on the rail in front of its crate.

Build two finishes on the same frame: wood boards over a steel base for T&T and inferred supermarkets, and Central's green pedestals with wicker baskets, a bag roll on each pedestal and closed cartons underneath. Those cartons are fixed dressing until Stock assigns real reserve units to them.

A weighing post stands 1,500 high at a table end with a 300 mm pan at 1,150 and a dial from 0 to 15,000 g. Show the nearest 50 g, with halves rounding up, so 1,224, 1,225 and 1,237 g show 1,200, 1,250 and 1,250. Above 15,000 g hold the needle on its stop. The needle moves to a new value in 0.40 s at constant angular speed. This dial is only a guide. The price always comes from Economy's measured quote at the till. The post's roll issues one 300 × 400 mm bag per press, rated for 5,000 g, from 200 per roll.

Use ColdCases open dairy modules for the vegetable wall, with this item's canopy and a mist bar above the top shelf. While powered, mist for the first 4 s of every 300 s, counted from the branch's stored powered time. At 0 and 3.999 s it is on, at 4 and 299.999 s off and at 300 s on again. The mist is visual and audible only. It never changes freshness or makes the floor wet.

### Bakery, staffed counters and tanks

A bakery island is 1,024 high and 1,653 deep, like the two at T&T. Divide its length by 487 and round down for the trays on each side. The 5,483 and 7,116 islands have 11 and 14 per side, or 2 × (11 + 14) = 50 trays. Give each tray a clear 371 × 623 area and 2,000 g rating. Loaves of 120 × 250 take floor(371 / 130) × floor(623 / 260) = 2 × 2 = 4 per tray. Use [FoodDisplays](menu-boards-and-food-displays.md) for the glazed pastry case and RetailDisplays for the bread wall. Keep T&T's pastry, sushi and hot lunch orders where they are.

Use ColdCases deli modules for deli and butcher counters, with staff behind them. Add a counter scale facing the customer, a wrap roll and one ticket set for each staffed department with two or more modules. A ticket set prints one number per press. For the nth ticket since opening show ((n − 1) mod 99) + 1, so n = 1, 99 and 100 print 1, 99 and 1. The display shows the number being served. If nobody holding that ticket comes within 2.50 m in 30 s, call the next one. At 29.999 s the ticket is still good and at 30 s it lapses. A lapsed customer may take a new ticket. Without tickets, serve in arrival order.

The ice bed for fish is 1,800 × 1,000 × 950 with a 1,700 × 800 bed sloping 10 degrees toward the customer. Keep each fish separate and half sunk in ice. Use a drain and a fixed clear guard on the customer side.

Live tanks adopt T&T's two stepped tiers of four 1.881 m bays, giving 2 × 4 = 8 tanks. Each has clear water space of 1,820 × 940 filled to 500 deep, or 1,820 × 940 × 500 / 1,000,000 = 855.4 L. A small shop uses one single bay. Put tanks only on a ground slab or a floor the building owner rates for them. Stock issues each animal as its own unit. Show at most five per tank, as the current room does, for 8 × 5 = 40. Fish swim slow loops at 0.05 m/s, keep 100 mm from the glass and turn away from each other. Crabs and lobsters rest on the bottom with banded claws.

To buy a live animal the player aims at it and presses E, and a clerk must be on duty. The clerk reaches over at 1.0 s, nets it by 2.0 s, lifts it out by 3.0 s and carries it behind the screen. A wrapped pack with the same unit ID is handed over at 6.0 s. The tank holds one fewer animal from 2.0 s. Cancelling before 2.0 s leaves the animal in the tank. After 2.0 s the clerk finishes, and a pack nobody collects goes on the counter as unsold stock. Do not show cleaning.

If a tank's glass breaks, lower the water at 12 L/s to the bottom of the lowest hole. A full tank with a hole at its base empties in 855.4 / 12 = 71.3 s. Report one spill at the floor and tell Stock which animals are out of water. Do not flood the room.

### Dairy, frozen and dry aisles

Request open or glazed dairy cases, frozen wells, uprights and ice cream from [ColdCases](drink-coolers-and-freezers.md). Keep glazed doors at T&T's dairy wall and the curved meat case at Central. Put [RetailDisplays](retail-shelving-and-displays.md) gondolas in the aisles, one end cap at each aisle end facing the main route, and no end cap where it would cut the aisle below the cart width. Hang an aisle number and up to three line names from the Stock range at each end. A line name disappears when the branch stops stocking it, not when it sells out.

### Sacks, bulk, brine, cod and sausages

- **Sack stack.** Keep Central's 1,990 × 933 × 1,614 blocker with its 181 mm base. Use 18,144 g sacks (40 lb) of 440 × 110 × 680. They fit floor(1,990 / 450) × floor(1,614 / 690) × floor((933 − 181) / 110) = 4 × 2 × 6 = 48 per stack, or 870,912 g. One sack is under the 20,000 g solo lift.
- **Bulk module.** It is 900 × 1,700 × 450. The upper row has five HL-size gravity bins: 5 × 150 + 4 × 20 + 2 × 35 = 900. The lower row has three lidded scoop bins: 3 × 260 + 2 × 25 + 2 × 35 = 900. Sell in whole 50 g measures, each a Stock unit. A gravity bin gives one measure for each complete 0.50 s the gate is open, so 0.499 s gives none and 0.500 s gives one. The gate shuts when the bin is empty or the 5,000 g bag is full. Show the fill through the window as remaining volume / 12,500 mL of its 400 mm height, so 0, 6,250 and 12,500 mL show 0, 200 and 400 mm.
- **Brine pails.** A 1,300 × 600 × 350 step carries four 300 mm wide, 330 mm high pails of olives, lupini or pickles with ladles and lids. Sell 250 g tubs.
- **Salt cod box.** A 1,000 × 300 × 600 clear board box on a 500 mm stand holds dried sides of 600 × 30 × 250 and 900 g. They fit floor(1,000 / 610) × floor(600 / 260) × floor(290 / 30) = 1 × 2 × 9 = 18, or 16,200 g, under its 20,000 g rating.
- **Sausage rail.** An 1,800 mm rail runs behind the deli case glass line, over the staff side, with its lowest sausage at least 1,450 above the floor. Twenty hooks at 90 mm pitch carry 1,000 g each.

### Baskets

The basket is 490 × 273 × 341 and weighs 1,400 g. Its clear inside is 430 × 224 × 290, or 27.9 L. It takes at most 12 units and 10,000 g. Twelve nested baskets on a 65 mm base stand 65 + 273 + 11 × 30 = 668 mm high, which is exactly the height of T&T's four basket blocks. Those four hold 4 × 12 = 48. E lifts the top basket with the ordinary [Pickup](pick-up-and-hold.md) timeline into one hand. An empty basket returns to any stand with fewer than 12. A basket with goods in it cannot be nested.

### Carts

The cart is 1,012 long, 591 wide at the handle and 1,016 high, the Regency sizes rounded up to whole millimetres. Its front casters swivel and its rear ones are fixed. Choose 25,000 g empty, a tapered basket with a 740 × 400 × 380 clear box and a working limit of 60,000 g and 40 units, well under the 158,757 g rating, so a full cart still moves well. Nest at the 273 mm pitch already used outside by [big-box-stores](big-box-stores.md). A row of n is 1.012 + 0.273 × (n − 1) m long, so ten take 3.469 m.

At T&T use two rows of ten in the free corner left of the entrance. Centre the rows at v = 15.32 and 16.02, with the handles at u = −15.00 and the noses at −15.00 + 3.469 = −11.531. The nearest partition face is at −11.14. I measured that rectangle as empty in the current room. The 2 × 17 = 34 handles outside stay with big-box-stores.

Offer carts only when two can pass along one connected route that joins the door, a face of every department, every dry aisle longer than 5 m and the approach to the lanes. Two widths and three 0.15 m gaps need 2 × 0.591 + 3 × 0.15 = 1.632 m. Other gaps, such as the one between Central's frozen islands, may take one cart at a time if they are at least 0.591 + 2 × 0.15 = 0.891 m wide. The main dry aisles measure 2.042 m clear at T&T, 1.638 m at Central and 1.254 m at Temi's. T&T and Central get carts, Central with 6 mm to spare, and Temi's gets baskets only. Each aisle end needs a 1.80 m turning square. Around the fixed rear axle, 0.20 m ahead of the handle, the front corner sweeps √(0.812² + 0.2955²) = 0.864 m. A lane passage at T&T is 1.190 m between barriers, which leaves (1.190 − 0.591) / 2 = 0.299 m on each side of one cart. Carts cannot pass there, so lanes are one-way toward the exit.

At T&T the queue rope leaves only 8.2985 − 7.1655 = 1.133 m in front of the lanes, which is too tight for that turn. In milestone 1 move the whole rope line 0.667 m toward the aisles, from v = 7.143 to 6.476. That leaves 8.2985 − 6.476 − 0.0225 = 1.800 m. Keep its post spacing, both openings, both ends and the Checkouts queue places at v = 8.64 and 7.74. I found nothing else standing between the old and new lines.

The push uses MovingLoads' controller unchanged: a 1.4 m/s forward and 0.8 m/s reverse request, yaw to 1 rad/s, a 0.35 s approach, at most 90 N and 18 N·m at the hands, and 0.18 m/s² rolling resistance. Held at full forward, speed settles where push equals resistance, at 1.4 − 0.18 × 0.35 = 1.337 m/s for any load up to the limit. With 25,000 g and 85,000 g gross I simulated 6.235 m and 5.628 m in the first 5 s at 1/60 s steps. Releasing at 1.337 m/s lets the cart roll 1.337² / (2 × 0.18) = 4.965 m in 1.337 / 0.18 = 7.43 s on a flat floor. Holding the handle with no input brakes it.

One timeline covers the cart:

1. E down at 0 on the last cart's handle reserves it if the player is within 0.94 m with both hands free. Holding, repeating and releasing E add nothing, and no press is buffered.
2. At 0.58 s both hands must be on the handle. That contact commits control and detaches the cart from the row. Before it, moving away, a blocked path or a hit cancels with the cart still nested. A miss reports miss, frees the reservation and lets the player try again.
3. At 1.12 s the pose is finished. Movement now pushes the cart.
4. E again, sprint or jump releases at once. The cart keeps its velocity and the controls are normal in the same step.
5. Near a row, an empty cart whose nose is within 0.30 m and 10 degrees of the last cart's line offers Return cart. E nests it over 0.50 s. A cart with anything in it is refused with the reason.

While pushing, or with a basket in hand, E on a shelf offer puts the unit straight into that container. Check the container's count, mass and fit before the reach starts. At Merchandise's accepted contact make one Inventory commit from the shelf slot to the container, and let the pack travel for 0.35 s so the player sees it land. A full container shows Cart full or Basket full and takes nothing. The 40th unit and a total of exactly 60,000 g are accepted. The 41st and 60,001 g are refused. The goods remain the shop's until the Checkouts receipt. Picking a unit out of the container uses the same path in reverse, to a hand or to a shelf that Merchandise accepts.

A moving cart is a physical body. A wall or shelf stops its inward motion and lets it slide along. A person is pushed, steps aside or stumbles through the crowd and physics owners, once per contact. Resolve two carts in one step. Spill goods only if the cart tips past 45 degrees or an impact owner ejects them, and let each drop once.

Until parking-lot-fixtures takes over outdoor carts, the front wheels lock when the nose crosses the outer door line. The player can let go or pull back, and unpaid goods stay in the cart. When that item registers, hand over the same cart ID, pose, velocity and contents at the threshold.

### Match the store's culture

Give each branch one profile, or several for a mixed store, from the best evidence available:

- Grade A is the store's own page or a dated photograph of its shelves.
- Grade B is an OSM cuisine or origin tag, the university list or dated press.
- Grade C is a trade name that states a cuisine or nationality in words, such as Indian, Caribbean or Korean.

Any other name proves nothing. A store without evidence gets the general profile, a review flag and no second language. Where grades disagree use A, then B, then C, then the newest date.

Count the dry shelf faces F, where a gondola has two and a wall run one. Give ceil(F / 2) of them to the store's culture and the rest to general groceries. F = 0, 1, 5 and 6 give 0, 1, 3 and 3. Temi's has 2 × 2 + 2 = 6 faces, so 3 are African. Central has 11 doubles and a wall, 11 × 2 + 1 = 23, so 12. T&T has 10 doubles and the front snack wall, 10 × 2 + 1 = 21, so 11. Several profiles share the culture faces equally in profile order, and the first ones take any remainder. Start with the face nearest the entrance. General supermarkets use one face for an international section if Stock supports it.

Ask [ShopStock](shop-stock-and-assortment.md) for the lines below on top of its Grocery, Produce, Butcher, Fishmonger, Deli and Bakery profiles. Lines in bold are reported in a local store by the references. The others, and every pack size, are chosen as common foods of that cuisine. Mark them inferred and replace them when a store's own range is known. Stock sets all prices.

| Profile | Lines | Distinct fixtures |
| --- | --- | --- |
| Chinese | **Live fish and crab**, light soy sauce 500 mL, oyster sauce 500 g, 18,144 g jasmine rice, gai lan, firm tofu 450 g, dried shiitake 200 g, frozen fish balls 400 g | Tanks, sack stack, ice bed, hot table |
| Korean | **Napa kimchi 1 kg**, **pickled radish 500 g**, gochujang 500 g, chilli flakes 500 g, short-grain rice 6.8 kg, frozen mandu 700 g, roasted seaweed, ramyeon five-pack | Kimchi tubs on an open cold case, freezer for dumplings |
| South Asian | **Pakora and ladoo at the counter**, basmati 4.5 kg, atta 9 kg, toor dal 1.8 kg, turmeric 200 g, ghee 800 g, okra, paneer 400 g | Sack stack, bulk spices, sweets by the till |
| Middle Eastern | **Medjool dates 1 kg**, **freekah 900 g**, **red lentils 900 g**, **pistachios 400 g**, **yogurt 1 kg**, **lamb chops**, flat bread, olives | Spice wall, butcher counter, bread rack, brine pails |
| Portuguese | Salt cod side 900 g, **chouriço 300 g**, **presunto 100 g**, **custard tarts**, **lupini 250 g**, **olives 250 g**, **bread**, tinned sardines 125 g | Cod box, sausage rail, brine pails, pastry case, stopped belt |
| Eastern European | Kielbasa 500 g, rye loaf 800 g, frozen pierogi 900 g, sauerkraut 900 g, dill pickles 1 L, farmer's cheese 400 g, buckwheat 900 g, poppy seed roll | Deli counter, sausage rail, brine pails, bread rack |

Salt cod is reported at Central Fresh Market in an [older local food guide](https://cs.uwaterloo.ca/~browndg/kwfood.html), not at a Portuguese shop, so it is inferred here. Kimchi and pickled radish come from one customer review of KW Korean that I saw only in a search result. I found no published range for an Eastern European grocer here, so that whole row is inferred from the list's classification.

Use the same rule with four lines each for the other cultures in the data. African stores carry plantain, chin chin and malt drink, which Temi's already sells in the game, and **green coffee beans**. Ethiopian and Eritrean stores carry injera, berbere, teff flour and lentils. Caribbean stores carry plantain, salt fish, hard dough bread and ginger beer. Latin American stores carry **tortillas**, **adobo chiles**, **plantains** and masa flour. Filipino stores carry **saba bananas**, **grilled fish**, **noodles** and banana ketchup. Lao, Thai and Vietnamese stores carry fish sauce, sticky rice, rice paper and lemongrass. Italian stores carry dried pasta, tinned tomatoes, hard cheese and cured ham.

Print a second language on department signs only if grade A evidence shows one in that branch. Take the exact wording from it. Shape Arabic and Persian right to left through [SignFaces](sign-face-generator.md), and put the two languages on separate lines. For testing, and for no live store, use the produce signs 蔬果, 농산물, خضار وفواكه, फल और सब्ज़ियाँ, Frutas e legumes and Owoce i warzywa. They are my translations, so a fluent reader must approve any that later reach a store.

Show a halal sign or sell an item as halal only if the branch's own name, sign or page says so. Such a branch never stocks pork or alcohol, including inside a general line. Never infer religion from the food, the language or the people in the shop.

## States and edge cases

Build the whole replacement before showing it. Keep the old room until every fixture, route, station, cart space and sign is ready, then switch once through the building owner. If any part fails, undo what this attempt created in reverse order, keep the old room and report the part and reason. Each attempt has a generation number. Ignore and release anything that arrives late from an older one. Stopping twice does nothing the second time, and a restart gets a new generation.

Use the branch's actual hours and exceptions in Toronto time. Stop new orders at closing, finish accepted receipts and let people leave. Cases, pumps and night lights follow the building's power. In an outage the mist, pumps, ticket display and belts stop, dial scales still work and Stock learns how long the tanks had no air. Resume from stored powered time without replaying mist or calls.

Without a clerk, staffed counters and tanks refuse new orders and say why. Self-service fruit, shelves, baskets and carts still work. If the clerk leaves during an order, the next authorized clerk continues from the last committed step. If none comes before closing, cancel an order that has not reached 2.0 s and keep a later one on the counter.

Rain and snow do not fall inside. Wet tracks belong to the floor owner. Carts roll the same way on a wet floor but their handles give no extra grip. A slope inside a store uses the same controller and gravity.

If the player dies, travels, enters a vehicle or starts an activity while pushing, release the cart at its last supported pose with its contents. If that pose is blocked on return, move the cart to the nearest clear floor position in the same room within 3.00 m, searching outward in 0.10 m rings from north clockwise. If there is none, put the cart in a staff recovery list with its goods. Never delete goods to solve a collision.

An abandoned empty cart or basket stays where it was left while anyone is on that floor. After closing with no visitors inside, a worker returns it. Until store workers can do this, return it to its row at the same moment. A cart with unpaid goods waits for a worker to put them back through Stock. Until then it stays where it is, and it still blocks the aisle.

A thief can push a cart of unpaid goods to the door. Ownership stays with the shop, and [shoplifting-and-loss-prevention](../wishlist/city-systems.json) decides who notices. Nothing in this item alerts staff by itself.

Breaking a crate, basket, scale, tank or bin follows the damage owner once. Goods that lose support fall once with their existing IDs. A broken cart wheel drags and halves the top speed request to 0.7 m/s, and a missing wheel prevents pushing. An unsupported second cart never appears in the row after a theft or a reload.

On blur, pause or a panel opening, hold input stops, a bulk gate closes and a pushed cart brakes. A paused game freezes mist, needles, fish and rolling carts. Touch uses the same offers, with a held button for the bulk gate. Residents submit the same requests, and two people aiming at one cart or ticket are ordered by the host's accepted sequence.

## Interfaces

Put TypeScript, tests, `index.ts` and `thing.ts` in `src/things/supermarket-and-grocer-interiors/`, Blender sources, the check driver and audits in `tools/things/supermarket-and-grocer-interiors/` and GLBs, KTX2 files and manifests in `public/assets/things/supermarket-and-grocer-interiors/`. Follow [feature modules](feature-modules.md) with `setup(ctx)`, `requires`, `ctx.get`, `ctx.rooms`, `ctx.scene`, `ctx.clock.current()`, `ctx.signal`, `ctx.onCleanup`, `ctx.saved`, `save()` and `ctx.checkpoint`.

Export `GroceryInteriors` with:

- `plan(request)`, `bind(plan, providers, signal)` and `ready(key, revision)`. Bind returns a disposer that can be called twice.
- `at(branch)` with programme, size, culture profiles and their evidence, departments, revision and unmet requests.
- `departments(branch)` with each department's outline, signs, shelf and case keys and staff side.
- `points(key, role, actor)` for produce crates, scales, bag rolls, counters, tanks, tickets, bulk bins, basket stands and cart rows.
- `containers.read(id)`, `take`, `put`, `release`, `nest` and `transfer(id, place, evidence)` for carts and baskets.
- `tickets.take(counter, actor)`, `call(counter, clerk)` and `read(counter)`.
- `audit(city)` and `subscribe(filter, listener)`.

Return undefined for a missing object and an empty list for no matches. Keys are tuples of city, building, unit, branch, level, department, fixture, issue and part. Writes carry actor, generation, expected revision and a serial starting at 1. Repeating an identical write returns its first receipt. Refuse gaps, changed repeats and old generations. Publish ready, taken, filled, emptied, released, nested, ticketed, called, netted, handed over, spilled, unavailable and removed once each, in order, after indexes are updated. One failing listener must not stop the others.

Use providers as follows, and name the fallback in diagnostics when one is missing:

- **ShopLayouts** plans rooms. Until it exists, bind only the three authored rooms at their measured footprints. Use its documented contract in isolated tests. No live inferred store appears without it.
- **RetailDisplays and ColdCases** supply shelves, produce bins and refrigerated cases through `catalogue`, `propose`, `fit`, `bind`, `zones`, `points`, `audit` and `subscribe`. Until each exists, keep the authored runs from `stock` and `island`.
- **Merchandise and ShopStock** own every product, price, tag and hole. Call `registerFixture` from revision 1 for each fixture listed above and wait for `ready`. Until they exist, leave painted goods and the current 17 orders in place, and use isolated stock for tests. Painted fruit never becomes sale stock.
- **[Checkouts](../../src/things/checkout-counters-and-tills/thing.ts)** is built. Use `propose`, `bind`, `atStation`, `points`, `attach`, `receipt` and `subscribe`. Its `city.ts` already lists this item's needs as belt, queue, weight, bag and attendant. Hand it the container ID. It reads the units from Inventory and returns bags. A Torreense-style stopped belt is a short lane with belt supply off.
- **[Inventory](../../src/things/inventory-and-ownership/index.ts), [Economy](../../src/things/economy/thing.ts), [Pickup](pick-up-and-hold.md), [reach-and-press](reach-and-press.md), [physics](physics-and-ragdoll.md), [DamageModel](damage-model.md), [breakage](breakage-and-debris.md), [audio](../../src/things/audio-system/index.ts) and [interaction arbitration](interaction-arbitration.md)** are built. Register containers, contacts, bodies, parts, sounds and offers with them. Keep one winner for E.
- **MovingLoads** owns pushing. Register the cart with `bindController('shopping-cart', owner)`. Until it exists, run a controller with the same numbers in this folder behind the same call, and remove it when MovingLoads registers. Never run both.
- **FoodDisplays** owns pastry, sushi and hot cases. Until it exists, keep T&T's authored cases.
- **Parking-lot-fixtures** later calls `containers.transfer` for outdoor carts and owns corrals, slopes, riding and ramming. It must reuse this cart model and IDs.
- **Workers and [job-grocery-clerk](job-grocery-clerk.md)** read `at`, `departments`, `points` and Checkouts for the lane and kiosk IDs, scale, belt, reader, queue, bag supports, exits, shelves, closure status and floor outlines that job asks for. Provide named sockets for a reserve tray at each department, two pallet places of 0.80 × 0.60 m, a tool rack, a staff panel and a deposit point. Back-of-house-rooms supplies the stockroom and walk-ins.

Costco-waterloo and waterloo-central-supermarket pass their surveyed fixtures to `plan`. Job-grocery-shopper and shopping-behaviour use `containers` and `tickets` with resident actors. Vending-and-self-checkout-screens reads kiosk keys through `at`. Newcomer-and-cultural-community-life filters `audit` by profile.

Save version 1 holds container IDs, kinds, poses, velocities, nests, ticket counters, called numbers, powered mist time and open tank orders. Accept only finite numbers, known IDs and values within the limits above. Contents, money, damage and stock stay in their owners' saves. An invalid container row goes to the recovery list without touching its goods.

### Existing rooms

Delete no file. These builders and callers stay:

- [shops-market.ts](../../src/shops-market.ts) exports `market`, `stock`, `island` and `crates`. `market` is imported by shops-west. `island` and `crates` are imported by [city-supermarket.ts](../../src/city-supermarket.ts). `stock` is also imported by city-icon-food, city-court-services, shops-west, city-retail-rooms, city-lester-service, city-albert-rooms and shops-west-food. Shops outside this item keep the same geometry and random sequence.
- `centralMarket` is called from city-university-rooms. The `market` function in [city-lester-service.ts](../../src/city-lester-service.ts) also builds unit 113, a convenience store. Adopt only unit 115, Temi's.
- Record optional spans for each adopted stand, tank, island, rice stack, basket block and Temi's table before Room.render combines the batches. When a replacement is ready, hide exactly that span and its collision in the same commit. Restore them only on a safe handback with no live goods.

[tests/shops.test.mjs](../../tests/shops.test.mjs) expects one market behind both T&T doors, nine registers, five department signs within 1 m of their places, at least nine orders and more than 24 standing positions for each. It must pass unchanged. So must tests/checkout-loading.test.mjs, the checkout check driver, tools/shops-check.mjs, shop-marks, city-marks, map, the food coverage and game probes, the held-prop counter probe and the pickup order probe, which all name these stores. Keep Life.offer, CityState.purchase, supply.issue, the waterloo.city.1 save, paymentSequence, #act, #phonePanel, walk.action and walk.info. The linked census scripts in tools/world/findings read these builders' names and sizes, so leave the signatures alone. Lightmaps and shop-art keep their current keys.

## Coverage

The wishlist's 64 Waterloo supermarkets come from an area search for any place called Waterloo. I repeated that on the OSM data of 31 December 2026 and got 64 records, of which 39 are elsewhere: 25 in the United States, 13 in Belgium and 1 in Quebec. This query keeps to Ontario:

```text
[out:json];area["ISO3166-2"="CA-ON"]->.o;
rel(area.o)["boundary"="administrative"]["admin_level"="8"]["name"="Waterloo"];map_to_area->.w;
rel(area.o)["boundary"="administrative"]["admin_level"="8"]["name"="Kitchener"];map_to_area->.k;
nwr["shop"="supermarket"](area.w);out count;nwr["shop"="supermarket"](area.k);out count;
nwr["shop"~"^(greengrocer|grocery|butcher|seafood|deli|cheese)$"](area.w);out count;
nwr["shop"~"^(greengrocer|grocery|butcher|seafood|deli|cheese)$"](area.k);out count;
nwr["shop"="frozen_food"](area.w);out count;nwr["shop"="frozen_food"](area.k);out count;
```

At data time 2027-01-01T01:28:34Z, which is 20:28 on 31 December in Toronto, it returned 25, 46, 3, 18, 1 and 4. That is 25 + 46 = 71 supermarkets, 3 + 18 = 21 specialist food shops and 1 + 4 = 5 frozen food shops, or 97 records. Another 16 records tagged convenience are cultural grocers. Twelve have evidence: both Onkars, Torreense, J and P Filipino, Lao-Thai, Mi Tienda Latina, America Latina, Eurocan, Al-salem, Taaza, Full Circle and Afri-Can. Four state a cuisine in their names: SMK African Foods, Midat African-Caribbean, Hiwet Habesha and Water Convenience & Indian Grocery. This item asks tenancy to confirm grocery as their main trade. Until then [convenience-store-interiors](convenience-store-interiors.md) keeps them, so no shop gets two kits. The review list is therefore 97 + 16 = 113.

Applying the evidence rule to the 71 supermarkets gives:

| Profile | Waterloo | Kitchener |
| --- | --- | --- |
| General, including Farm Boy, health food and four Bulk Barns | 17 | 27 |
| Chinese and other East or Southeast Asian | 2: T&T, Waterloo Central | 2: New City, Siêu Thi Bến Thành |
| Korean | 0 | 1: KW Korean |
| South Asian | 2: India Food and Grocery, Swagat Indian | 6: Asian Food Land, Om India, Onkar, Tasty Grains Indian, two Indian Supermarkets |
| Middle Eastern, Iranian and Afghan | 2: Kishki Halal, Noor | 5: Amiri, Ammar Halal, Oma, Roua, Sadaqat |
| Italian | 1: Vincenzo's | 0 |
| Caribbean | 0 | 1: Beerbaul Caribbean |
| Ethiopian | 0 | 1: Tena Injera |
| No evidence yet, general stock and a review flag | 1: Rong Natural Food | 3: Chelsea Market, Eastern Prince, Italo Foods |
| Total | 17 + 2 + 2 + 2 + 1 + 1 = 25 | 27 + 2 + 1 + 6 + 5 + 1 + 1 + 3 = 46 |

No Portuguese or Eastern European grocer has the supermarket tag. Torreense is tagged convenience. The Eastern European and Balkan shops are Glogowski (greengrocer), Montenegro Foods and Taste of Europe (butcher), Dorel's, Jasna's European and Tasty Deli (deli) and Eurocan (convenience). Searching supermarkets alone would miss all of them. Peixaria Micaelense appears only in the 2017 article, so add it only if tenancy confirms it still trades. Costco, Walmart's other departments, bakeries and health food shops belong to their own items. Walmart's grocery departments use this kit.

On the 13 December 2026 campus extract, three grocers have rooms today: T&T 225058918, Waterloo Central 555850424 and Temi's 2100280115. Running the [shelving census](../../tools/world/findings/spec-retail-shelving-and-displays/audit.mjs) and keeping those three gives 27, 21 and 6 recorded fixtures, 9, 4 and 1 registers, and 9, 6 and 2 food orders, or 54, 14 and 17 in total. T&T has ten produce stands. Central has four and two rice stacks. Two more supermarket records fall inside the map in apartment blocks without shop rooms: Rong at 308 Lester, block 565144326, and India Food at 272 Larch, block 438272567. They wait for commercial-unit-tenancy to make a ground-floor unit. Temi's is in the game but not in the OSM results, so match it by address.

As the map grows, rerun the query, the tenancy directory and the room census. Report every record as built, waiting for a room, closed, duplicate, owned elsewhere or unresolved. Compare each city's total with its query result and list every difference. Never invent a shop to reach a count.

## Art direction

Model everything in Blender from scripts, with separate parts for wheels, casters, handles, crates, glass, lids, gates, needles and lamps. From the chase camera the tables must read as sloped rows of round fruit, the carts as open wire with daylight through them, and the tanks as deep blue water with moving shapes. Cart wire is real geometry up close and an alpha-tested weave only at the far level.

Use the [material library](../../src/things/material-library/catalog.ts). Metals are at 0.25 m repeat with roughness 0.33 on carts and 0.45 on worn counter tops. Wood is at 0.50 m and 0.57. Plastics are at 0.25 m and 0.41. Glass is at 0.11 roughness and 0.18 opacity. Keep T&T's #CFCEC4 steel bases and its own greens, Central's #95AC36 green and #F2E9D8 cream, and Temi's #387258 sage. For inferred stores use oak #C99861, charcoal #393838 and ivory #E2DDCF. Water is #1585AB, as in the current tanks, with a moving surface and caustics on the tank floor only.

Show use. Put rub marks along cart corners and on the lowest shelf, polish on the handle, leaf scraps and a few onion skins under produce, flour on the bakery tray edge, scratches in the ice bed steel and frost at the freezer rim. Use clean, used and worn states from the damage owner. Print original labels through Merchandise. Never copy a real brand's pack.

Compare the finished cart, produce table and tank beside the approved Arts Quad backed bench from [art-reference-set](art-reference-set.md) in the same light. If that approval is missing, say so and use the current yellow bench for calibration only.

Count one assembly for each table, post, canopy, island, tank bay, ice bed, counter set, sack stack, bulk module, pail step, cod box, rail, basket stand, cart and hanging sign. Allow 8,000, 2,000 and 500 triangles and 8, 4 and 2 draw calls at the full, middle and far levels, the same limits as the cold cases. Choose far up to 20 pixels of longest side, middle above 20 through 96 and full above 96, so 20, 21, 96 and 97 pixels select far, middle, middle and full.

A large store has at most 80 assemblies. In the worst ordinary view allow 12 full, 28 middle and 40 far: 96,000 + 56,000 + 20,000 = 172,000 triangles and 96 + 112 + 80 = 288 calls before batching. Instance carts, baskets, crates and signs to stay within 90 calls after batching. For a view through several storefronts allow three large stores, with two all far: 172,000 + 2 × 80 × 500 = 252,000 triangles and 288 + 2 × 80 × 2 = 608 calls before batching, and 120 after. Forty fish at 400 triangles add 16,000. Goods, cases, shelves and tills count against their owners' budgets. Never hide a visible part to meet a limit.

Share three 512 × 512 KTX2 maps for colour, normal and packed surface. Four by four cells of 120 pixels with a 4 pixel border on each side fill 4 × (120 + 8) = 512. In BC7 or ASTC 4×4 each map with mips is 349,552 bytes, so all three are 1,048,656 bytes or 1.05 MB, once for the city. Uncompressed they would be 3 × 349,525 × 4 = 4,194,300 bytes. Store signs use SignFaces' atlas.

## Milestones

```json
[
  {
    "title": "Shop T&T's produce hall with baskets and carts",
    "goal": "Replace the painted fruit stands with working tables, scales and bags, add nested baskets and pushed carts that hold real goods, and clean up fully on failure or release."
  },
  {
    "title": "Run the bakery, fish, meat, bulk and frozen departments",
    "goal": "Add live tanks, staffed counters with tickets, bakery islands, sacks, bulk bins, mist and cold department links at T&T and Waterloo Central."
  },
  {
    "title": "Match stock, fixtures and signs to each grocer's culture",
    "goal": "Build six distinct cultural stores from evidence in isolated units, adopt Temi's, and enforce the language, halal and unknown-name rules."
  },
  {
    "title": "Account for every grocer in Waterloo and Kitchener",
    "goal": "Reconcile all records with tenancy, serve the jobs and later stores through the shared interface, persist carts and prove visual parity and budgets."
  }
]
```

## Acceptance checks

Milestone 1 delivers `node tools/things/supermarket-and-grocer-interiors/check.mjs --case N --out DIR` and a loopback `walk.groceryQA` with `reset`, `mode`, `stock`, `place`, `actor`, `advance`, `press`, `power`, `damage`, `fail`, `restart`, `release` and `capture`. Later milestones extend it with their own fixtures. It runs the real game in a private build with DIR outside the source. Use a 960 × 540 window at scale one, clear sky, Tuesday 6 October 2026 at 13:00 in Toronto (17:00 UTC), random seed 421, fresh storage, $45 and empty hands. Hold weather reports empty. Freeze on the ready body, then go to the store's first door, load level 1, await Room.ready, `GroceryInteriors.ready` and fonts, enter and place the player and the 4.5 m chase camera. Freeze unrelated residents. Advance in 1/60 s steps and split a step exactly at a stated time. Waits name an event and fail after 90 s of real time.

The recording camera is separate from the player's aim. Each wide view below gives eye and target in room u, height above the floor and v, then the vertical field of view. Poses give metres east, elevation and metres south, then yaw and pitch in radians. Room coordinates follow in brackets. I loaded all of them in the current game. Every one was inside the named store on level 1, unblocked and dry. The pairs are draw calls and triangles for chase and wide, for orientation only. Compare any change against a fresh run of the same build.

- E, T&T 225058918: (318.592915, −0.613, 830.876387, 0.677000, 0.14) [−2.9, 12.2] looks in from T&T's entrance, with the aisles ahead, a basket block at the right and produce beyond. Wide (6.2, 3.9, 13.2) to (−4, 1, 2), 72°. 502 and 2,439,662; 465 and 2,044,774.
- P, T&T 225058918: (309.887645, −0.613, 809.391495, 0.677000, 0.3) [3.774, −10] faces a red fruit stand in the third row. Detail shows its front edge and blank price card. Wide (1.3, 3.4, −8.3) to (4.4, 0.9, −12.4), 70°. Detail (3.774, 1.75, −10.55) to (3.774, 0.95, −12.033), 50°. 443 and 1,954,772; 438 and 2,002,797.
- B, T&T 225058918: (277.956779, −0.613, 821.712056, 0.677000, 0.2) [−28.833, −20.4] faces the bakery wall, which still shows crisps and boxes, with the prompt Pick up a pastry at $3. Wide (−25.2, 3.4, −17.6) to (−29.2, 1, −22.3), 72°. 454 and 1,963,720; 352 and 1,553,081.
- S, T&T 225058918: (283.513016, −0.613, 831.126645, 2.247796, 0.2) [−30.4, −9.581] faces the two blue tank tiers, which hold painted blocks. Wide (−27.9, 3.2, −5.6) to (−32.3, 1, −9.9), 70°. 328 and 1,700,010; 362 and 1,717,390.
- H, T&T 225058918: (298.053904, −0.613, 833.399708, 2.247796, 0.2) [−20.49, 1.3] faces the shelf in aisle 7. Wide looks down the aisle between signs 8 and 7. Wide (−20.6, 3.5, 5.6) to (−20.6, 1, −2), 70°. 367 and 1,821,902; 523 and 2,244,709.
- W, T&T 225058918: (288.847926, −0.613, 820.342715, 0.677000, 0.38) [−19.486, −14.645] is the sibling cold-case pose at a frozen island with the dairy wall behind. Wide (−16.45, 3.4, −13.84) to (−19.486, 0.96, −15.921), 74°. 446 and 2,061,935; 329 and 1,672,106.
- N, T&T 225058918: (310.531458, −0.613, 841.358267, −0.893796, 0.2) [−15.75, 15.32] stands in the empty corner left of the entrance. The outside cart rows show through the glass. Wide (−17.2, 3.6, 11.8) to (−13.2, 0.6, 15.6), 70°. 397 and 2,294,881; 445 and 2,499,734.
- K, T&T 225058918: (294.406647, −0.613, 840.051596, −0.893796, 0.2) [−27.5, 4.2] starts the clear line along the front of the aisles, which has at least 0.70 m on each side from u = −29 to −11. One authored shopper stands beside it, so clear that person for timed runs. Wide (−29.6, 3.6, 3.2) to (−22, 0.8, 4.4), 72°. 457 and 2,338,931; 488 and 2,548,353.
- L, T&T 225058918: (297.607333, −0.613, 839.660177, 3.818593, 0.2) [−24.76, 5.9] faces lanes 3 and 4 across the queue rope. Wide (−20.6, 3.6, 5.2) to (−24.6, 0.9, 9.6), 70°. 396 and 1,930,253; 310 and 1,847,099.
- C, Waterloo Central 555850424: (568.654113, 10.056, −328.413156, 0.450000, 0.3) [6.218, 11.57] faces a fruit stand at Waterloo Central with the frozen islands to the right. Wide (9.6, 2.8, 13.6) to (6, 0.9, 8.6), 72°. 463 and 1,396,999; 773 and 2,254,201.
- R, Waterloo Central 555850424: (558.349351, 10.056, −323.235488, 0.450000, 0.28) [−5.313, 11.75] faces the first of Central's two rice stacks. Wide (−0.4, 2.8, 13.2) to (−4.6, 0.8, 9.2), 70°. 521 and 1,529,660; 768 and 2,320,539.
- M, Temi's 2100280115: (522.337665, 12.784, −644.201052, 0.493586, 0.25) [0.272, 4.5] faces Temi's plantain table, till and door. Talk is a candidate but no prompt shows. Wide (−2.9, 2.9, 3.2) to (0.4, 0.8, 6.6), 74°. 422 and 1,175,841; 470 and 1,312,402.
- A, Temi's 2100280115: (523.477394, 12.784, −642.656707, −2.648007, 0.2) [0, 2.6] looks down Temi's centre aisle under the Snacks and Rice signs. Wide (2.9, 2.9, 8.6) to (−0.4, 1, −1.5), 74°. 620 and 1,594,937; 568 and 1,529,525.

Where a check needs stock, people or a provider that is not built yet, the driver supplies it through the documented contract and lists it as simulated. A missing clearance, route or adopted span cannot be simulated.

1. Milestone 1 at P and C views the tables in chase, wide and P's detail. Require ten tables at T&T at the positions in the census, each 2.530 × 1.755 m, and zero painted fruit in the submitted index ranges of adopted stands. Central's four stay authored until milestone 2. In P's front left crate stage 96 pieces of 80 mm and 190 g. At 0 press E on the nearest piece. At the accepted contact require one orange in hand, 96 − 1 = 95 in the crate and a visible dent. Repeat the packing at 260 g for 96 and at 261 g for 95. All earlier standing positions and both doors must stay in one route component.
2. Milestone 1 at P, in chase and wide, uses the post at that table. Place bags of 1,224, 1,225, 1,237 and 15,001 g in turn. At 0.40 s after each release require 1,200, 1,250, 1,250 and the needle on its stop. At 0.20 s after the first, require half of 1,200 = 600. Ask for a till quote on 1,237 g and require exactly 1,237 g on it, not 1,250. Press the roll twice 1.00 s apart and require two bags and 200 − 2 = 198 left.
3. Milestone 1 at N presses E at 0, repeats it at 0.10 s and lets go at 0.20 s. Require one reservation, no cart movement before 0.58 s, hands on the handle and nine carts left in the row at 0.58 s, and the finished pose at 1.12 s. In a fresh run put a pane between hand and handle at 0.50 s. Require a miss, ten carts and free controls. Check two rows of 3.469 m inside the measured corner in both views. Lift one basket and require 48 − 1 = 47. A stand with 12 refuses a thirteenth.
4. Milestone 1 at K, in chase and wide, holds full forward for 5.00 s from rest with an empty cart, then releases. Require 1.337 m/s within 0.01 at 5.00 s, 6.235 m travelled within 0.05 and a further 4.96 m within 0.05 before rest at 12.43 s within 0.05. Repeat at 85,000 g gross for 5.628 m. During the push the cart may not move sideways at its rear axle by more than 5 mm per metre. Put a fixed block 3.00 m ahead of the nose and require a stop with no overlap above 2 mm and no push on the player. Put a standing resident there instead and require one contact event and neither body passing through the other.
5. Milestone 1 compares aisle and lane fit in all three rooms. Require 2.042, 1.638 and 1.254 m in the main dry aisles within 2 mm, and the connected 1.632 m route at T&T and Central. Require a cart offer at those two and none at Temi's. Measure 1.800 m between the moved rope and the lanes. Enter the rope opening centred at u = (−21.992 − 19.038) / 2 = −20.515, turn along the front of the lanes at v = 7.40 and push an empty cart through lane 4's passage at u = −24.76 to v = 13.40, with no contact and at least 0.25 m on each side in the passage. View the result from L. Turn a cart through 180 degrees in T&T aisle 7 at H, which needs 0.864 m of its 1.021 m half width.
6. Milestone 1 at P pushes a cart beside the table and adds 40 test units of 1,500 g, one per press. Their mass is 40 × 1,500 = 60,000 g. Require all 40 and refuse a 41st before any reach. In a fresh trial give the 40th unit 1,501 g, for 39 × 1,500 + 1,501 = 60,001 g, and require a refusal at 39. Save, reload and require the same 40 IDs, cart ID and pose within 1 mm, all still owned by T&T and $45 in cash. Push it to the outer door line and require locked front wheels and no lost goods.
7. Milestone 2 at S, in chase and wide, stages five animals in each of eight tanks. Aim at one in the near tank and press E at 0 with a clerk on duty. Require 40 until 2.0 s, 39 from 2.0 s and one wrapped pack with the same ID at 6.0 s, one debit and no second animal. Repeat with a cancel at 1.9 s for 40 and no debit, and with no clerk for a refusal. Break the pane of a full tank at its base. Require 855.4 − 12 × 10 = 735.4 L at 10 s, empty at 71.3 s within 0.1 and one spill report.
8. Milestone 2 at B, C, R and sibling pose W checks the other departments. Require 50 bakery trays, four pedestal produce tables and 48 sacks in each of two stacks at Central, its curved staffed meat case and six frozen wells at T&T through ColdCases or the retained authored ones, reported by name. Hold a gravity bin from 0 to 2.30 s with contact at 0.30 s. Require floor(2.00 / 0.50) = 4 measures, or 200 g. Set the mist clock to 299.0 s and require mist from 1.0 to 5.0 s later and none after. Issue 100 tickets and require the last to print 1. Leave a called number unanswered and require it valid at 29.999 s and lapsed at 30 s. In a fresh run cut power 1.0 s into the mist and require it to stop, with the dial scale still working.
9. Milestone 3 builds six isolated 12 × 20 m stores, one for each row of the profile table, on the ShopLayouts contract. Each is 240 m², so small, and has six dry faces with three given to its culture. Record each from its entrance in chase and from above the door in wide with all signs hidden. Require all eight lines and every distinct fixture of the row, and no more than one line shared between any two stores' culture faces. At the Portuguese store require 18 cod sides and a belt that never moves while a sale completes. In the Middle Eastern store set the halal declaration and require zero pork or alcohol lines, then offer one and require a refusal.
10. Milestone 3 at A and M adopts Temi's. Require 3 of 6 dry faces African, the plantain table at its authored place, the chin chin and malt drink orders still working, a basket stand and no carts. Feed the resolver four test shops: one with an OSM cuisine tag, one called Example Indian Market, one called Italo and one with conflicting grades B and C. Require B, C, general with a review flag, and B. Print the six test signs and require no missing glyphs, right-to-left Arabic and one language per line. Without grade A evidence require English only.
11. Milestone 4 reruns the Coverage query on a stored copy of its reply, the census and both city audits. Require 25, 46, 3, 18, 1 and 4 from that copy, 113 review records each with exactly one outcome, no shop claimed by two interior items and a named list of every difference on fresh data. From L and A fire both consumer probes, job-grocery-clerk and a resident shopper. Require the same station keys, a cart taken by one of them only, and one event per listener. Close the branch at 1.0 s with a cart of goods on the floor and require no new orders, no deleted goods and a working exit.
12. Milestone 4 at E, P, B, S, H, N, C, R, M and A captures chase and wide at forced full detail and at selected detail, with the same pose, light, stock and animation phase. Require every colour channel of every pixel within 1 of 255. Test the selector at 20, 21, 96 and 97 pixels. Read walk.info() after two identical frozen renders for the same unbound and bound build and require the added cost within 172,000 triangles plus 16,000 for fish and 90 calls, and within 252,000 and 120 in the three-store test. Count texture bytes against 1,048,656. Fail a bind half way, deliver its late result, then bind, release and reload ten times. Require the first valid room throughout and no extra listeners, sounds, bodies, containers, tickets or textures at the end. Milestones 1 to 3 run this same comparison at the poses they change.

## Out of scope

Commercial-unit-tenancy decides which shops exist, their hours and staff. ShopLayouts owns partitions and routes. RetailDisplays, ColdCases, FoodDisplays and Checkouts own their hardware. Merchandise, ShopStock, Inventory and Economy own goods, prices, title and money. Parking-lot-fixtures owns carts outside the door, corrals, slopes, riding and ramming, and big-box-stores owns the covered rows and storefronts. Back-of-house-rooms owns stockrooms and walk-ins, and store-deliveries-and-restocking refills the floor. Job-grocery-clerk, job-grocery-shopper and shopping-behaviour own the work and the shoppers' choices. Shoplifting-and-loss-prevention owns detection and consequences. Cafe-and-bakery-interiors owns stand-alone bakeries, convenience-store-interiors owns corner stores, and costco-waterloo and waterloo-central-supermarket own their landmark surveys. Food-and-drink-items owns how each food looks and is eaten. Ambience-retail-interiors owns store music.
