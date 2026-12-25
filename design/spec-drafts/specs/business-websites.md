# Websites for every business

## Summary

Every business in the game's web has its own website, built by a generator from the business's real type, street address, opening hours, and the menu or catalogue with the prices its till really charges. Eleven original templates make a cafe, a dentist, a car dealer, a repair shop and a library look and read differently, and two businesses of the same kind still differ in colour, type and arrangement. The first version covers the 204 operators that `in-game-web` lists besides the bank, and later branches from `commercial-unit-tenancy` get a site without new code. A missing fact is said to be missing, never invented. Once a service can take an order, an Order online page hands the player to it.

## References

All web sources were read on 24 December 2026. No footage was timed, because this item adds pages and has no timed movement.

**Facts about the businesses**

- [OpenStreetMap API 0.6](https://wiki.openstreetmap.org/wiki/API_v0.6), read on 24 December 2026 for 38 tiles of 240 m around the directory's businesses. Element edit dates run from 2013 to 10 December 2026. It gives the type, posted hours, address and delivery tags used below. Take the facts by element ID, and credit OpenStreetMap contributors.
- [Region of Waterloo civic address layer](https://services.arcgis.com/ExP11I9o3OS7Krz9/ArcGIS/rest/services/Address/FeatureServer/0), a live layer that `tools/city-address.mjs` already uses. It has `AddressNumber`, `FullStreetName`, `UnitNumber` and `LifeStatus`. Take the street address of each building.
- `design/specs/in-game-web.md` and `src/things/food-and-drink-items/directory.ts` (extract of 13 December 2026). Take the operators, addresses on the web, dishes and tills.

**What real sites of each kind contain**

- [Words Worth Books, contact page](https://www.wordsworthbooks.com/contact), undated, showing December hours. It has the address, a table of hours with dated exceptions, parking, phone numbers and accessibility. Take the order: where, when, how to reach us.
- [Applewood Dentistry](https://applewooddentistry.com/), undated, seen only as a search summary. It leads with services, new patients, weekday hours and appointments. Take that order for the clinic template.
- [RCDSO advertising rules, summarized by Metabaz](https://metabaz.ca/rcdso-dental-advertising-rules/), undated secondary source. Ontario dentists may not use testimonials, claims of superiority or incentives. Take these as writing rules.
- [Most Wanted Cars](https://www.mostwantedcars.ca/vehicles/) and [Kitchener Ford, used cars](https://www.kitchenerford.com/vehicles/used/), undated, seen only as search summaries with 175 and 122 vehicles. Both filter by price, year and distance. Take these three as the sorting keys.
- [OMVIC, all-in price advertising](https://www.omvic.ca/news/selling/all-in-price-advertising-what-dealers-and-salespeople-need-to-know/), 20 May 2026. An advertised price includes every fee except HST and licensing, and says so. Pictures must show the car's present condition. Take the price line and the caption on drawn cars.

**How it plays**

- [Legendary Motorsport, GTA Wiki](https://gta.wiki/w/Legendary_Motorsport), undated. A GTA V vehicle site where the player filters and sorts by price and reads each car's statistics. Take the direct path from list to car. Do not take its name, colours, layout or text.

**Readability**

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/), W3C Recommendation, 12 December 2024. Text needs a contrast of 4.5 to 1, and large text 3 to 1. Take both limits.
- [Bitter](https://github.com/google/fonts/tree/main/ofl/bitter) and [Nunito](https://github.com/google/fonts/tree/main/ofl/nunito), families in the Google Fonts repository's Open Font License folder. The builder checks and stores each licence file. Take one bold weight of each for site names.

## Player experience

The player stands on the plaza at 17:03, opens the phone's web and chooses Hazelnut Kitchen from Near you. The site appears in deep green on a pale ground. It has the name in its own type, a picture of a plate of food, "Wraps and curry" and "160 University Avenue West", and today's posted hours. One press on Menu shows the dishes with small pictures, and the price beside each is what the till asks for.

The player goes back and opens Bramble Care Clinic, further down the same list. It is pale and quiet, starts with "Dental office" and what the office treats, and explains how appointments work. A repair shop shows a thick coloured bar and a list of jobs. A car dealer shows a list of actual cars on its lot, cheapest first, each with year, distance and price. Choosing one shows a drawing in that car's real paint colour and the stall where it stands. The player can walk there and find it.

If a restaurant delivers, its home page says so. Once a delivery service exists, Order online leads to it. Nothing is ordered or paid for on the website itself.

Reading and links use the press sequence of `in-game-web` and add no wait.

**A good version** answers three questions without scrolling on the phone: what is this place, where is it, and when is it open. Prices match the till to the cent. Neighbours in a list look like different companies. Text appears at once, and a missing fact is stated plainly.

**A bad version** has the same page in eleven colours, invented hours, "Open now" beside a locked door, prices that differ from the counter, an Order button that leads nowhere, or text that jumps when a picture loads.

## Behaviour and numbers

### Who gets a site

`in-game-web` lists 205 operators on 217 directory lines. This item replaces the pages of 204 of them. It leaves out Laurel Ledger Bank, because the bank's address belongs to `in-game-web` and later to `phone-banking-app`, and an address held by a second owner would be refused.

Two operators have a wrong trade in `in-game-web`. OpenStreetMap records shop 150152317 and shop 1654542145 as clothing shops, and neither has a till for food. Move both to `shops-and-repairs` in the input of `tools/things/in-game-web/sites.mjs`, a script that `in-game-web` has still to create. Its later runs keep every stored name, so moving the trade alone renames nothing. Also replace the stored name and address of these two rows once, by key:

|Position g|Directory key|Old name|New name and address|
|---:|---|---|---|
|95|shop 150152317|Drumlin Public House|Drumlin Outfitters, `drumlin-outfitters.loo`|
|98|shop 1654542145|Emberside Grill|Emberside Outfitters, `emberside-outfitters.loo`|

No operator already uses either new name, and no other name or address changes. A name such as "Sage Care Clinic" for a hair salon stays, because the type line says what it is. `in-game-web` saves no addresses, so the rename loses nothing.

### The facts of one business

A build script writes `src/things/business-websites/facts.ts`. It holds one row for each directory key with the type, template, look, address, posted hours, pickup and delivery flags, and the source and date of each fact.

**Matching.** An OpenStreetMap element belongs to a line in two cases. Either its ID equals the line's shop or block ID and its name is equal, or its name is equal and it lies within 60 m of the block's middle, taking the nearest. Names are compared without accents, spaces, punctuation or case. The 60 m limit is chosen. On 24 December 2026 this matched 98 of the 172 shop and building lines by ID and 22 by name, and left 52 without a match. The builder pins its own snapshot in `tools/things/business-websites/` and reports every difference from these counts by key.

**Address.** The sources are tried in this order:

1. The address in `publicView` of `commercial-unit-tenancy`.
2. The civic address layer, when all active points inside the block give one number and street. Unit numbers from this layer are not printed, because several units share one mapped block and the tenancy item owns units.
3. `addr:housenumber` and `addr:street` of the matched OpenStreetMap element.
4. For a campus food counter, "Inside {building name}", when its point lies in exactly one mapped building.
5. "Street address not listed", followed by the distance and Show on map. There is no guess from the nearest neighbour, which is the rule `tools/city-address.mjs` already follows.

Street words are written out, so "University Ave W" becomes "University Avenue West". A list such as "49,51,53" prints as "49 to 53". Over the current data, the 172 lines divide into 102 from the layer, 16 from OpenStreetMap and 54 not listed. Of the 45 campus counters, 44 are inside exactly one building. The two sources disagree at two operators. The layer wins at both, and the script reports them: Candlewick Public House (9 Father David Bauer Drive against 83 Erb Street West) and Larkspur Rice Bowl (280 Lester Street against 140-280 Lester Street).

**Hours.** The sources are tried in this order, and the first that has an answer decides:

1. `hours(branch,channel,instant)` of `commercial-unit-tenancy`, or the hours owner that `in-game-web` has attached. An answer of "unknown" counts as an answer and prints "Hours not posted online. Call before you go."
2. The existing `serviceNotice` rule for Alderbank Grill, exactly as `in-game-web` words it.
3. The posted hours in `facts.ts`, printed as "Posted hours today: 11:00 to 22:00". This is what the business advertises, not a claim about the door, so the page never says "Open now" from it.
4. "Hours not posted online. Call before you go." and the phone number.

"Open until" and "Closed. Opens at" are printed only from sources 1 and 2. Those sources also decide whether the counter serves.

The script reads the `opening_hours` tag by these rules. Rules are separated by a semicolon, or by a comma followed by a day name and a time. Later rules replace earlier ones for the same day. "off" and "Closed" both mean closed. "24/7" prints "Open 24 hours". A day that no rule names prints "Not posted". Months are honoured, and outside them each day prints "Not posted this month". Public holiday rules are kept but not shown, since no holiday calendar decides them. An end at or before the start runs past midnight and belongs to the day it starts. An interval longer than 22 hours that is not 24/7 is treated as a typing error and that day prints "Not posted" (chosen, because the longest believable value found is 07:00 to 05:00, exactly 22 hours). That rule rejects one value: Sunday 12:00 to 11:00, 23 hours, at Butterfield Rice Bowl.

Of the matched lines, 58 have posted hours, one of which is the bank. That leaves 57 lines at 56 operators, because Paddock Grill has two.

**Pickup and delivery flags.** Each is yes, no or unknown. Tenancy's flags decide first, then the OpenStreetMap tags. A value of `yes` or `only` means yes. The tags give delivery yes at eight operators: Hickory Rice Bowl, Burrow Rice Bowl, Butterfield Rice Bowl, Candlewick Pizza, Driftwood Noodle House, Foxglove Rice Bowl, Hazelnut Kitchen and Heron Public House. They give delivery no at Cottonwood Public House. Everywhere else delivery is unknown, and the page does not mention it.

### Types and templates

The type is a plain phrase that comes from the matched element or, where there is none, from the trade. The template follows from the type.

|Template|Used for|Operators|
|---|---|---:|
|`counter`|Campus cafe 15, tea and dessert shop 18, cafe 1 (Fiddlehead Cafe)|34|
|`table`|Noodle and hot pot restaurant 18, Japanese and Korean restaurant 13, and five of the cafe-and-pub trade: Cobbler, Fiddlehead, Candlewick, Beechwalk and Heron Public House|36|
|`slice`|Campus food counter 24, pizza takeout 5, burgers and chicken 14, wraps and curry 15, park snack bar 1 (Cottonwood Public House)|59|
|`shelf`|The 11 groceries, and one supplement store (Turnstile Care Clinic)|12|
|`clinic`|Dental office 3 (Bramble, Cottonwood, Rambler), optician 2 (Orchard, Trillium), eye clinic (Birchgate), counselling clinic (Daylily), medical clinic (Milkweed), walk-in clinic (Firefly)|9|
|`chair`|Hair salon and barber (Sage), nail salon (Pepperbox), skin clinic and spa (Juniper)|3|
|`lot`|Truck and trailer rental (Kettle Trading Post), and every car dealer once `car-dealerships` supplies one|1|
|`bay`|Car repair (Driftwood), storage rental (Bridgeway), industrial blades (Bluebird Trading Post)|3|
|`rack`|Clothing 3 (Drumlin and Emberside Outfitters, Paddock Trading Post), craft shop (Sparrow), game shop (Elderberry), phone shop (Lanternside), parcel and print shop (Honeycomb), shop (Nettle)|8|
|`hall`|The 9 of culture-and-clubs, and one amusement arcade (Copperpot Trading Post)|10|
|`desk`|The 27 of offices-and-buildings, and two offices (Barnlight Trading Post and Drumlin Care Clinic)|29|
|Total||204|

34 + 36 + 59 + 12 + 9 + 3 + 1 + 3 + 8 + 10 + 29 = 204.

Within groceries the types are supermarket (Snowberry, Nettle), pharmacy (Flaxen), fuel and convenience (Creekside), cannabis store (Pinecone), African grocery (Northgate) and convenience store for the other five. Within `table`, the public houses are "Pub and restaurant" for Cobbler, "Cafe and pub" for Fiddlehead, "Restaurant" for Candlewick, "Pub" for Beechwalk and "Diner" for Heron. Paddock Grill is a "Sandwich shop". In `hall` the types are research institute (Alderbank), gallery (Amberline), heritage mill (Chestnut), sports club (Copperpot Hall), pottery studio (Crabtree), tennis club (Dovetail), hotel (Fernhill), library (Flaxen) and community space (Mulberry). In `desk`, Flaxen Works is "Food court building", Juniper Partners is "Apartment rentals", and the rest are "Offices".

Barnlight Trading Post's directory line is a car maker, but OpenStreetMap tags it as an office with no lot, so it must not get the car dealer template.

### Pages and choices

The limits of `in-game-web` stay: at most nine choices, unique labels, Back last, a title of at most 48 characters and at most twelve body lines before More.

**Home.** The body is, in this order: the web address, the type, the street address, the phone number, the direction and distance, the hours line, one sentence of introduction, and "Delivery offered" when that flag is yes. That is eight lines at most. The choices are, in this order:

1. The catalogue page: Menu for the four food uses (`counter`, `table`, `slice` and `shelf` operators with a dish list), Cars for a dealer, Services for everyone else.
2. Order online, only under the rule below.
3. Hours and location.
4. About.
5. Branches, only with more than one branch.
6. Show on map.
7. Back.

The largest home page therefore has seven choices.

**Menu.** It uses the dish lists, till matching and live prices of `in-game-web` without change. This item adds a picture of the product class where it fits the dish. An operator without a known till keeps the heading "Prices at the counter" and prints no price. Turnstile Care Clinic has a drink till but its trade has no dishes, so it uses Services.

**Services.** Four lines for each type, listed below.

**Cars.** Six cars to a page, then More, Sort and Back, which is nine choices at most. Each car is a choice that reads, for example, "2019 Test Hatch, 84,000 km, $14,495". Labels on a page must be unique, so two equal labels each get their stock number at the end.

**Sort.** The choices are Price, low to high; Price, high to low; Newest first; Lowest distance; Under $15,000; Under $30,000; All cars; and Back, which is eight. A sort choice returns to page 1 of Cars. The default is price, low to high (chosen). Ties sort by stock ID. "Under" is strict, so a car at exactly $15,000 is not under $15,000. The selected order lasts until the site is left. An empty result reads "No cars match. Choose All cars." The limits of $15,000 and $30,000 are chosen to split used from nearly new cars.

**Car.** It shows year, make and model, price, distance, paint, the stall and the stock number. It then prints "All-in price. HST and licensing extra." and "Drawing, not a photo. See the car before you buy." The choices are Show on map and Back. Show on map uses the premises' position.

**Hours and location.** It shows the address, the distance and seven lines from Monday to Sunday, then the source line "Posted hours, checked {month and year}" when they come from `facts.ts`. The choices are Show on map and Back.

**About.** It shows the introduction, one line on access and one line on payment. The access line is "Ask us about step-free access" unless an owner supplies a fact. The payment line is "Pay at the counter" for food and shops and "Ask about payment when you book" for the rest. The choice is Back.

### Text

The writer may state only the type, the address and what the catalogue lists. A site never prints a founding year, an award, a rating, a review, a staff name, a comparison such as "best", or a health claim. Clinics also print no testimonial, no discount and no before-and-after picture. A lint in the build script rejects these words in the message table: best, award, leading, trusted, cheapest, guaranteed, state of the art, cutting edge, testimonial, free.

Each template has two introductions, chosen by the arrangement (A or B) of the operator. All are original and have a Canadian French message.

|Template|Introduction A|Introduction B|
|---|---|---|
|`counter`|Something warm, something sweet, and a place to put your bag down.|Order at the counter. We will call you when it is ready.|
|`table`|Come hungry and bring someone to share with.|Sit down, look at the menu, and take your time.|
|`slice`|Made to order, handed over hot.|Short menu, quick counter, plenty of napkins.|
|`shelf`|The things you ran out of are probably here.|Milk, snacks, and whatever you forgot.|
|`clinic`|We explain what we find before we do anything.|New patients can call to ask about an appointment.|
|`chair`|Tell us what you want changed and what you want left alone.|Book ahead or ask about a free chair.|
|`lot`|Walk around it, look under it, then ask us questions.|Everything listed here is parked outside.|
|`bay`|Tell us the noise it makes. We have heard it before.|We look first and quote second.|
|`rack`|Come in and have a look around.|Ask if you cannot find it. It may be in the back.|
|`hall`|Come in, look around, and ask what is on.|There is usually something happening here.|
|`desk`|Please check in when you arrive.|Visitors, deliveries and questions start at the front desk.|

The pharmacy, cannabis, supplement and fuel sites always use introduction A. The lint has one exception, for "free chair".

The Services lines are these:

- **Dental office:** Check-ups and cleaning. Fillings and repairs. Toothache visits. Fees explained before treatment.
- **Optician:** Eye tests by appointment. Glasses and lenses. Frame adjustments. Bring your prescription.
- **Eye, medical, counselling and walk-in clinics:** Appointments by phone. Bring your health card. Please arrive ten minutes early. In an emergency call 911.
- **Hair salon and barber:** Cuts. Beard trims. Washing. Ask about prices at the chair.
- **Nail salon:** Hands. Feet. Repairs. Ask about prices at the desk.
- **Skin clinic and spa:** Consultations first. Skin care. Appointments by phone. Ask about fees.
- **Truck and trailer rental:** Trucks. Trailers. Bring your licence. Return it with the same fuel.
- **Car repair:** Brakes. Tires. Oil and fluids. We call before extra work.
- **Storage rental:** Small units. Large units. Bring your own lock. Ask about monthly rates.
- **Industrial blades:** Cutting blades for machines. Drawings welcome. Orders by phone. Deliveries at the rear.
- **Shops in `rack` and the supplement store:** Browse in person. Ask about sizes and stock. Keep your receipt. Returns at the counter.
- **Amusement arcade:** Games on the floor. Prizes at the counter. Ask for change. Watch your fingers.
- **`hall`:** Visitors welcome during open hours. Ask about memberships. Room bookings by phone. Please keep bags with you.
- **`desk`:** Visitors sign in at the front desk. Deliveries to the main entrance. Leasing questions by phone. Please bring identification.

### Prices

The website stores no price. Each row is read when the page is built, from the first source that has it:

1. At a known food till, the quote attached to `in-game-web`, otherwise the live `prices` record in `src/city-state.ts` through its till match. `CityState.purchase` charges `prices` today, so no other source may set this price. A catalogue owner may only mark such a row sold out. An item that later changes the charge attaches its quote in the same change.
2. An attached catalogue owner for that branch, such as `ShopStock.range` with `quote`, the salon's rows, or `car-dealerships` with `stock` and `item`.
3. `price(key,instant)` of the economy for the branch as seller.
4. No price. A menu row then stands under "Prices at the counter" and a service row has no amount.

`price` returns `'missing'` when it has no row. That must lead to rule 4 and never to a zero. Prices with the tax kind `final`, `included` or `zero` print the amount alone. Kinds `hot` and `ordinary` print the amount followed by "plus tax". Cars print whole dollars with a thousands comma, and other rows print two decimals. A car whose price is missing prints "Ask for the price". It sorts after every priced car in all orders and is left out of both "Under" lists.

A sold-out row stays in the list with "Sold out" in place of its price. For cars, the adapter turns the stock states of `car-dealerships` into row states:

- `display` and `showing` become `available`.
- `testDrive` becomes `away`, printed "Out on a drive".
- `held` becomes `unknown`, printed "Ask if it is still here".
- `sold`, `stolen`, `recovered` and `damaged` leave the list at the next page load. The site never says that a car was stolen.

### Order online

A channel is offered when all of these are true at the time the home page is built:

- **Pickup:** an ordering owner is attached that has a real order screen to open, and `styles(branch)` of `food-service-orders` lists order-ahead for at least one product point. That spec offers order-ahead only at the SLC and South Campus Hall counters and has no remote order screen. Until some item supplies one, Pickup is offered nowhere.
- **Delivery:** the branch's delivery flag is yes, and a delivery owner is attached that says it serves this branch.

Order online is present if at least one channel is offered. Its page lists only the offered channels, then Back. A channel that is closed for now stays on the page as a line with its reason and next opening, not as a choice. The home page says "Delivery offered" from the flag alone.

One press on Delivery runs as follows. As for every web button, it counts on release, and moving off the button first cancels it. A second press before the hand-over ends is ignored.

1. Recheck the flag, the owner and the branch at the current instant.
2. If any fails, stay on the page, redraw it, and show the reason. Nothing is charged.
3. Ask the carrier for 1,024 bytes, as for every sending action.
4. Call the owner's `open(branch,origin)`. The phone has one shared panel, so the owner replaces the page in it with its own `Connections.show` and then returns true. After that this item must not call `close()` or show a page, which would remove the owner's screen. The web forgets its page and sends `acted`. An owner cannot use a blocking `ui-framework` modal, which is refused while the phone panel is open.
5. If it returns false or throws, the web page stays, says "Ordering did not open. Try again or call us." and the error is logged once per owner per session. The 1,024 bytes stay used, because the request was sent.

The reasons are "Closed now", "Sold out", "Too busy. Try again later." for an expected time above 1,800 seconds (the limit of `food-service-orders`), "Not available at this address" and "Service not available". This item never creates an order, a payment, a fee or a courier. The page prints the owner's delivery fee, or "Fee shown before you pay" when it gives none.

### Layout and look

The page model stays the text model of `in-game-web`. A page may also carry `layout`, a list of blocks: `banner`, `picture`, `facts`, `rows`, `text`, `car` and `slot`. A slot names the choices that stand at that position. The renderer moves the panel's real buttons into the slots, in the same order as the choice list, so number keys, focus order and `data-control` do not change. Any button without a slot goes at the end.

The mount must respect how the panel works today:

- `Connections.show` returns without a page when the activity refuses the phone. Mount only when it built the page.
- Digit keys choose from `div button` in document order, so each slot stands inside a `div`. Arrow keys compare `offsetTop`, so no slot or parent inside the panel is positioned.
- The panel's CSS sets `div`, `p` and `strong` by the ID `#phonePanel`. Layout rules need that ID too.
- A language change repaints only text made with `bindLines`, so all fixed layout text uses it. Restyle the existing `strong` as the site name, because the panel takes its label from it. Hide the `p` while the layout shows its lines, and show it again on cleanup.

The layout uses the width of its mount:

|Width of the mount|Arrangement|
|---|---|
|below 480 px|One column, 12 px side margins. Picture height 96 px.|
|480 px and above|Two columns of 60% and 40%, with a 16 px gap, inside a column at most 720 px wide. Picture height 200 px.|

The 480 px limit is chosen because two columns of about 280 and 190 px are the narrowest that hold a menu row. 720 px is also chosen, to keep lines short. Today the handset gives 256 px and the laptop panel at 960 px wide gives 370 − 34 − 2 = 334 px, so both always use one column. Two columns appear only when `web-browser-and-sites` supplies a wider mount.

On the handset the first view must hold the first choice. The heights are banner 56, picture 96, three fact lines 57, two address lines 38 and five gaps of 8, which is 287 px. The first 44 px button then ends at 331 px, inside the 377 px that the handset leaves at 960 by 540.

The templates differ in structure, not only in colour:

|Template|Structure|
|---|---|
|`counter`|Rounded picture across the top, centred name, menu rows with round 48 px pictures|
|`table`|Name in a full-width band, picture below it, menu in ruled lines with prices at the right|
|`slice`|Large picture with the name on a solid label at its lower left, menu in two-line cards|
|`shelf`|Narrow name bar, row of three small pictures, list with thin dividers|
|`clinic`|No large picture. Name at the left with a 4 px rule, services first, then a boxed "Before your visit" with the hours|
|`chair`|Tall picture at one side (at the top in one column), services as a price card|
|`lot`|Name bar, then the first three cars at once as plain rows, not choices, then the facts|
|`bay`|12 px diagonal hazard band in accent and ink, services as a numbered job list|
|`rack`|Grid of two pictures, name under them, facts in one line each|
|`hall`|Wide picture, hours in a table on the home page, introduction in larger type|
|`desk`|No picture, one column of facts like a sign in a lobby|

Arrangement A follows the table. Arrangement B puts the facts before the picture and the choices, and aligns the name to the left where A centres it, or the reverse.

**Colours.** There are twelve palettes, all chosen. The three ratios were computed with the WCAG formula.

|Palette|Paper|Ink|Accent|On accent|Ink on paper|On accent|Accent on paper|
|---|---|---|---|---|---:|---:|---:|
|clay|`#fbf6ef`|`#2b211c`|`#a4432c`|`#ffffff`|14.61|6.14|5.71|
|moss|`#f6f7f0`|`#1f2a1f`|`#3f6b3a`|`#ffffff`|13.82|6.22|5.77|
|night|`#16202b`|`#f3f1ea`|`#f2b84b`|`#16202b`|14.57|9.20|9.20|
|berry|`#fdf5f7`|`#2d1a22`|`#9c2f5a`|`#ffffff`|15.27|7.08|6.60|
|lake|`#f3f8fa`|`#16262e`|`#1f6a86`|`#ffffff`|14.52|6.06|5.66|
|mustard|`#fffaf0`|`#2a2415`|`#f0b429`|`#2a2415`|14.82|8.27|1.79|
|slate|`#f5f6f7`|`#1f262b`|`#46586a`|`#ffffff`|14.16|7.33|6.78|
|mint|`#f2faf7`|`#17302a`|`#1d7a62`|`#ffffff`|13.26|5.23|4.93|
|brick|`#241816`|`#f8eee6`|`#ff9d6e`|`#241816`|15.09|8.46|8.46|
|plum|`#f8f5fb`|`#251d33`|`#5f4596`|`#ffffff`|14.93|7.56|7.00|
|rust|`#f7f3ee`|`#29211a`|`#b24a16`|`#ffffff`|14.33|5.41|4.89|
|sky|`#f4f8fd`|`#182338`|`#2b5fb3`|`#ffffff`|14.74|6.19|5.81|

Text in the accent colour on paper is allowed only where the last column is at least 4.5, so mustard never uses it. All body text is ink on paper.

Each template uses six palettes, numbered 0 to 5 in this order:

- `counter`: clay, mint, mustard, berry, night, sky.
- `table`: brick, moss, night, clay, plum, rust.
- `slice`: rust, mustard, brick, lake, berry, moss.
- `shelf`: moss, sky, mustard, mint, clay, slate.
- `clinic`: lake, mint, sky, slate, plum, moss.
- `chair`: berry, plum, night, clay, mint, slate.
- `lot`: slate, night, rust, sky, brick, lake.
- `bay`: rust, slate, mustard, night, moss, lake.
- `rack`: plum, clay, slate, berry, lake, mustard.
- `hall`: moss, plum, rust, lake, clay, slate.
- `desk`: slate, lake, sky, mint, plum, clay.

**Type.** The site name uses one of three faces: 0 is Inter 700, 1 is Bitter 700 and 2 is Nunito 800. It is 24 px on 28 px lines, and 32 px on 36 px lines in two columns. All other text uses the `ui-framework` type tokens.

**Choosing a look.** Sort the operators of a template by their position g and number them n = 0, 1, 2 and so on. The look is c = (7 × n) mod 36. The palette is c mod 6, the arrangement is A when floor(c / 6) is even and B when it is odd, and the face is floor(c / 12). Since 7 and 36 share no factor, 36 operators in a row all differ, and the largest template, with 59, uses no look more than twice. Neighbours in number always differ in palette, because 7 mod 6 = 1. The result is stored in `facts.ts`, and a new operator takes the next n without changing the others.

### Pictures

There are 45 pictures, all made for the game:

- 12 pictures of product classes (coffee, drink, tea, meal, snack, pizza, burger, bowl, cone, rocks, sticks and half), 240 by 180 px. Those models are filed by shape, not by class. Render in Blender the model that `baseline` in `src/things/food-and-drink-items/catalogue.ts` gives each class, for example `roll-1` for meal and `bottle-1` for drink. Some tills hand over another model, and some dish names do not fit the class's model: "Chickpea curry plate" is a meal, whose model is a wrap. Keep a reviewed list of the dishes whose name fits the picture. Any other dish row has no picture.
- 27 template pictures, 640 by 400 px: three for each of nine templates, since `desk` and `clinic` have none. An operator uses picture n mod 3 on its home page. `shelf` shows all three and `rack` two.
- Six car drawings as SVG: hatchback, sedan, coupe, SUV, pickup and van, in side view, with the body in the car's catalogue paint.

The template pictures show things, never people, signs, brands or a recognizable shop front, because the game's shop fronts still carry older names.

## States and edge cases

A site page uses the states of `in-game-web`: closed, page, loading, not opened and saved copy. This item adds two conditions inside a page.

- **Picture pending.** Text, buttons and the reserved picture box are drawn at once, with the box in the palette's accent. The picture appears when it has been decoded, with no change in any other position. A picture that arrives after the page was left is dropped.
- **Picture failed.** The box keeps the accent colour and a simple pattern of the template. The file is tried once more the next time a page needs it, and one warning is logged per file per session.

These cases need care:

- **Layout failure.** If the renderer throws, remove its nodes, put the buttons back in their list and show the text page. The player loses only the look. Log the error once per template per session.
- **Facts change while a page is open.** The page stays as loaded. A new load shows the new facts. Order online rechecks at the press.
- **A source goes away.** When an owner detaches, the next page load uses the next source in the order. A dealer without `car-dealerships` shows "Call for the current list" and no cars.
- **Handover.** One website belongs to one branch key. When tenancy publishes a handover, the new branch gets a new site with its own facts and look, and none of the old catalogue. The old address then shows the old name, "This business has closed" and Back, for 90 days of game time (chosen as one season), and is then removed. The 90 days count from the effective instant in tenancy's `history(unit,sequence)`, read again at every setup, so a reload neither loses nor restarts them. Orders for the old branch are refused with "Not available at this address".
- **Temporary closure.** A suspension reason from tenancy replaces the hours line, for example "Closed for repairs". The rest of the site stays.
- **Several branches.** The home page uses the closest branch at load for its address, hours, menu and ordering. Branches lists the others in pages of six. Choosing one opens the home page for that branch.
- **Midnight.** "Today" is the calendar day in Toronto. At 00:30 on Saturday a place whose Friday hours run to 02:00 prints "Posted hours today" for Saturday, preceded by "Friday until 02:00".
- **Late results.** All pages build at once from memory. An owner that returns a promise puts the page into loading, with the 8 second limit and the numbered requests of `in-game-web`.
- **Stop and restart.** On teardown the item removes its site registrations, which restores the plain pages, detaches its sources, drops pending pictures and unmounts an open layout. Setup again gives the same sites and looks.
- **Startup.** Setup only reads `facts.ts` and registers sites. An error thrown in setup stops every feature and the map, so there is no fallback for this item alone. Catch and log an error in one row or adapter, and leave that site as the plain page of `in-game-web`.
- **Language.** All fixed text exists in English and Canadian French. Names, addresses and car names are printed as stored. A change of language redraws the open page without a request and keeps its scroll position.
- **Reduced motion.** There is no animation at any setting.
- **Reload.** Nothing is saved. Sites, looks and facts come from files and live owners. The chosen car order is forgotten when the site is left.
- **Weather, season, walls and floors.** Only the carrier's signal and month rules in hours have an effect.

When two rules could decide the same outcome, the till decides the price, tenancy or the hours owner decides whether a place is open, the ordering owner decides whether an order is accepted, `in-game-web` decides whether a page loads, and this item decides only how it looks.

## Interfaces

### What this item provides

The service is `ctx.get<BusinessSites>('business-websites')`:

- `site(key)` returns a frozen record with the web address, name, type, template, look, street address, hours source, and pickup and delivery flags, for a directory key or a tenancy branch key. `search-engine` and `phone-maps-app` may use it.
- `sites()` returns all records in address order.
- `provideCatalogue(template,source)` attaches a catalogue owner. The source has `rows(branch,instant)` and returns rows of `{id,name,detail,cents,tax,state,picture}`, where `cents` may be null and `state` is `available`, `soldOut`, `away` or `unknown`.
- `provideOrdering(channel,owner)` attaches one owner for `pickup` or `delivery`. The owner has `offers(branch,instant)`, which returns `{state,reason,until,feeCents}` or nothing when it does not serve the branch, and `open(branch,origin)`, which returns a boolean.
- `subscribe(listener)` reports `siteAdded`, `siteChanged` and `siteClosed` in the next frame. A listener that throws is removed and logged. A slow one delays that frame, so listeners only note the event.

Each `provide` call returns a function that removes the source. An unknown template or channel, or a second owner for the same one, is refused with one logged error and returns a function that does nothing.

No wishlist item lists `business-websites` as a dependency. These neighbours have a use for its hooks:

- `food-delivery-backend` and `phone-food-delivery-app`: `provideOrdering('delivery',owner)`. Neither has a spec yet. Until one attaches, delivery stays a printed fact without a button.
- `food-service-orders`: an adapter reads `styles(branch)` for the pickup rule. The service has `quote` and `place` but no `open`, so the item that builds a remote order screen attaches it with `provideOrdering('pickup',owner)`.
- `online-orders` and `online-shopping` own shipped goods. They may attach a catalogue to `rack` and `shelf` sites.
- `search-engine`: `sites()` and `subscribe`.

### What this item uses

- `in-game-web`: `register`, `list`, `subscribe`, the operator catalogue, and its functions for the dish list, opening line and distance. If those functions are private, export them from its `menus.ts` and `sites.ts` and do not copy them. Its service passes the optional `layout` property through to the presenter unchanged. Its action sequence ends with `show`, which would cover an ordering screen, so an action may also return `handedOver`, which skips that `show` and drops the web's page. This item makes both small edits there.
- `web-browser-and-sites`: it has no spec yet. This item needs its presenter to call `mountLayout(host,page,buttons)` from `src/things/business-websites/layout.ts` after `show`, and to call the returned function before the next page. If it has another way to draw rich pages, the adapter belongs in this item. Until it exists, or if it does not call the hook, the phone panel mounts the layout itself: after `Connections.show` has built the page, mount into the `.ui-pages` element, or the panel when there is none, and store the cleanup in `removeDetails`. Today that private field in `src/connections.ts` is set only for the Wallet page, and `show` and `close` both run it. Add a bound hook beside `readouts` for this.
- `commercial-unit-tenancy`: `find(city,area,trade,instant)`, `branch`, `publicView(observer,branch,instant)`, `hours(branch,channel,instant)`, `history(unit,sequence)` and `subscribe(filter,listener)`, with the filter first. It has no call that lists every branch, so collect them with `find` for each trade over the city's whole rectangle and remove duplicates by branch key. It exports no flag names, so read the pickup and delivery flags from the service flags of the branch record. An absent flag means unknown.
- `economy`: `price(key,instant)`, and `registerPrices` only in tests.
- `car-dealerships`: `find(area)`, `premises(id)`, `stock(premise)` and `item(stockId)`, and `vehicle-catalogue`: `row(id)` and `paint(id,key)`. Neither is built. `item` returns no paint, and `paint` throws on an unknown row, so check `row` first and use the same key as the car on the lot. If `car-dealerships` does not expose that key, leave out the paint line and draw the car in grey.
- `hair-salon-and-barber-interiors`: its economy rows, when registered. `clinics-pharmacies-and-health-cards` supplies clinic fees later. Until then no fee is printed.
- `localized-text-system` for messages, `ui-framework` for tokens and `game-clock` for `now()`.

Put `in-game-web`, `economy`, `game-clock`, `ui-framework` and `localized-text-system` in `requires`. `ctx.get(key)` throws unless the key is in this item's own `requires`, and an unknown ID there stops every feature and the map. An owner therefore cannot be looked up "if present" at run time. When building, look for the folder of each other owner in `src/things/`. If it exists, add its ID to `requires` with its adapter. If it does not, leave both out, and that owner later calls `provideCatalogue` or `provideOrdering` from its own setup. This also applies to `commercial-unit-tenancy`, which must be built before milestone 6.

On 24 December 2026 none of the services in this list has code except `economy`, `game-clock`, `ui-framework` and `localized-text-system`. The names given for the others come from their specs, so compare them with the code when it exists.

### Existing code to keep, change and check

Keep `Connections.show`, `home`, `map` and `bearing`. Delete nothing. `in-game-web`, its catalogue, build script, checks and `walk.webQA` do not exist yet, so its milestones come first. The shared edits are the `layout` pass-through, `handedOver` and the mount call in `in-game-web`, the mount hook in `src/connections.ts`, the two corrected operators in its build input and generated catalogue, the message keys in `src/things/localized-text-system/messages.ts`, and one `get siteQA()` line in the `walk` object of `src/main.ts`.

- `in-game-web` checks that open business pages: rerun. The Menu, Services, Branches, Show on map and Back labels keep their names, so its scripts still find them. Alderbank Grill keeps its hours text and both prices. Home pages gain Hours and location and About.
- `in-game-web` counts: cafe-and-pub becomes 7, burgers-and-chicken 14 and shops-and-repairs 14. Food operators become 140, of which 96 keep live prices and 44 have none. The total stays 205. Update the expected numbers in its tests.
- `tests/contact.mjs`, `custody-play`, `household-play`, `learning-play`, `play` and `response-play`: rerun without expected change, since the phone home does not change.
- Saved games: no key is added or changed.

### Files

Code goes in `src/things/business-websites/`: `thing.ts`, `index.ts` for the service, `facts.ts` as the generated table, `pages.ts`, `layout.ts`, `looks.ts`, `ordering.ts` and `qa.ts`. The build script `facts.mjs`, the picture script, the pinned source snapshots and the checks go in `tools/things/business-websites/`. Pictures and the two font files go in `public/assets/things/business-websites/`.

## Coverage

All 204 operators have a site from milestone 1. They stand on 216 directory lines, all in Waterloo: 217 less the bank's one. The lines divide into 101 addresses from the civic layer, 16 from OpenStreetMap, 54 not listed and 45 campus counters, and 101 + 16 + 54 + 45 = 216.

These rows are controls for the script. The facts are those of 24 December 2026.

|g|Site|Template, look|Type|Address|Thursday's posted hours|Delivery|
|---:|---|---|---|---|---|---|
|22|Driftwood Trading Post|`bay`, mustard, A, face 1|Car repair|159 Erb Street West|none|unknown|
|31|Flaxen Hall|`hall`, plum, A, face 1|Library|35 Albert Street|09:30 to 21:00|unknown|
|133|Rambler Care Clinic|`clinic`, moss, B, face 2|Dental office|330 Phillip Street|none|unknown|
|135|Sage Care Clinic|`chair`, plum, B, face 0|Hair salon and barber|330 Phillip Street|10:00 to 20:00|unknown|
|144|Alderbank Grill|`slice`, moss, B, face 2|Burgers and chicken|not listed|from `serviceNotice`|unknown|
|150|Bluebird Tea House|`counter`, berry, B, face 0|Tea and dessert shop|160 University Avenue West|13:00 to 24:00|unknown|
|151|Bramble Care Clinic|`clinic`, mint, A, face 1|Dental office|not listed|none|unknown|
|172|Fiddlehead Cafe|`counter`, clay, B, face 2|Cafe|170 University Avenue West|08:00 to 22:00|unknown|
|181|Hazelnut Kitchen|`slice`, moss, B, face 0|Wraps and curry|160 University Avenue West|11:00 to 22:00|yes|

For example, Hazelnut Kitchen is n = 53 in `slice`, so c = 371 mod 36 = 11: palette 5 (moss), B, and Inter.

**Growth.** When `commercial-unit-tenancy` is attached, every branch with an authorised public name and no operator in the catalogue gets a site. Branches with the same operator share one. This is how Kitchener is covered. Its web address is the public name in lower case, without accents, with each run of other characters replaced by a hyphen, then `.loo`. If it is taken, append `-waterloo` or `-kitchener`, and then `-2`, `-3` and so on. The type comes from the trade in the branch record. A trade without a type uses its own label and the `rack` template for a shop or `desk` for anything else, and is listed in the build report.

Car dealers enter the same way. `car-dealerships` counts 57 candidate premises, 36 in Kitchener and 21 in Waterloo, and none lies inside the present playable edge. Therefore no dealer site is listed today, and the template is finished against the test dealer below.

## Art direction

Compare each product picture with its model in `public/assets/things/food-and-drink-items/` under the same light: colours, garnish and container must be the same. The interface reference is the existing Listings page in the handset, whose text size and 44 px button height stay the minimum.

- **Silhouette.** A viewer must recognize the kind of business from a page reduced to 100 px wide, by the arrangement of picture, bands and lists.
- **Pictures.** One soft light from the upper left, a plain ground in a palette colour, a 50 mm lens and no depth blur. Use the material library's ceramic, paper, steel, wood and fabric, with ordinary wear. No text appears in a picture.
- **Text and marks.** No logo, badge, star rating, map tile or real brand. The name in its face is the only mark.
- **Distance.** The pages are drawn only on the player's own screens, over the game view, so no reduced version has to be compared.

**Budgets.** The item uses no triangles and no world draw calls. Its pictures are WebP files, not game textures, and the browser decodes them to 4 bytes per pixel.

|Page|Pictures|Decoded size|
|---|---|---:|
|`shelf` home, the largest|3 × 640 × 400 × 4 bytes|3,072,000 bytes, 2.93 MB|
|Other home|1 × 640 × 400 × 4 bytes, or 2 for `rack`|1.02 or 2.05 million bytes|
|Menu with six dishes|6 × 240 × 180 × 4 bytes|1,036,800 bytes, 0.99 MB|

At most two pages hold pictures at once, during a change of page, so the limit is 2 × 2.93 = 5.86 MB, rounded up to 6 MB. One template picture may have 45 KB, a product picture 12 KB, a car drawing 6 KB and a font file 30 KB (all chosen). Together that is 27 × 45 + 12 × 12 + 6 × 6 + 2 × 30 = 1,215 + 144 + 36 + 60 = 1,455 KB on disk. No picture is loaded before a page needs it.

A page adds at most 160 elements (chosen). The largest, a Cars page, needs about 9 + 6 × 12 + 20 = 101.

## Milestones

```json
[
  {"title":"Real facts for every business","goal":"Build the pinned facts table with type, street address, posted hours and delivery flag for all 204 operators, correct the two misfiled clothing shops, and register a site for each with Home, Services or Menu, Hours and location, and About as text pages, with the siteQA probe."},
  {"title":"Three templates that look like different businesses","goal":"Add the layout renderer, palettes, faces, looks and pictures for the counter, slice and clinic templates in the handset and the laptop panel, with the text page as the fallback when a layout or picture fails."},
  {"title":"All eleven templates","goal":"Finish table, shelf, chair, lot, bay, rack, hall and desk with their pictures, both arrangements and all palettes, so every operator has its stored look."},
  {"title":"Live catalogues and the car list","goal":"Read menu, service and car rows from attached owners, the economy and the tills in the fixed order, with sold-out rows, missing prices, and the dealer's list, sorting and car pages shown on the test dealer."},
  {"title":"Order online","goal":"Offer Pickup and Delivery only where the business and an attached owner support them, recheck at the press, hand over to the owner, and keep the page with a reason when the hand-over fails."},
  {"title":"Every branch in both cities","goal":"Create, change and close sites from tenancy branches and handovers in Waterloo and Kitchener, finish the French text, and pass the sweep of every site within the time and memory budgets."}
]
```

## Acceptance checks

None of these checks has been run. The expected numbers come from the current code, the saved data and the arithmetic shown.

**Common setup.** Use the common setup, time control and poses D and L of `in-game-web`: loopback server with `?qa`, 960 by 540 pixels at scale 1, `Math.random` seeded with 12345, `Date.now` fixed at 2026-09-17T21:03:00Z, which is Thursday 17:03 in Toronto, `/conditions` answered with `{clock:<that instant in ms>,report:null}` because `Date.now` alone does not set the game clock, a Clear sky, a new save with $45.00, residents pinned, and a wait for `walk.things.ready`. D is `walk.go(376.5,-244.87,-1.1088,.16)`, with its fixed wide camera at (369, 12, -242) looking at (379, 10, -244) and a field of view of 76°. L is `walk.go(461.62,-688.55,-.32,.17)`, with its fixed wide camera at (459, 15.22875, -685) looking at (462.8, 12.42875, -689.15) and 72°. The laptop comes from `walk.webQA.laptop()`, which `in-game-web` delivers. Choose buttons by `data-control`. Advance time only with `walk.phoneQA.advanceTo` followed by `walk.step(1/60)`.

The probe `walk.siteQA` does not exist today. It is present only with `?qa` on the loopback server. Its fixtures are not saved and vanish on a reload or a restart of the features. Milestone 1 delivers `mode`, `open` and `read`. Each later part arrives in the milestone named.

- `mode('survey')` makes this item ignore tenancy and the hours owner and use the control rows above and `facts.ts`. `mode('live')` uses all sources. Checks use `survey` unless they say otherwise.
- `open(address,path)` opens a page by the normal `in-game-web` sequence. `read()` returns the record, body lines, choices, layout state, picture states, element count, decoded bytes and the last 250 mount times.
- `fail(kind)` makes the next `picture` or `layout` fail, and `hold('picture')` delays pictures until `release()`. Milestone 2.
- `dealer(true)` registers the test dealer `test-lot.loo` at (376.5, -244.87) with the eight cars below, each with a paint colour. `dealer(false)` detaches its source and keeps its site. `car(stock,state)` sets the stock state of one test car. `catalogue(template,rows)` attaches rows through `provideCatalogue` and returns its removal. Milestone 4.
- `owner(channel,behaviour)` attaches a test ordering owner that behaves as `open`, `closed`, `false` or `throw`, and records its calls. With `open` it shows a page titled "Test order" through `Connections.show` and returns true. Calling it again changes the behaviour, and `owner(channel,null)` removes it. Milestone 5.
- `handover(key)` feeds this item one tenancy change with a new branch. `branches(n)` feeds n made-up branches. `resolves(address)` asks `in-game-web` whether an address has a site. Milestone 6.

The test cars are asking prices rounded by the rule of `car-dealerships`, 500 × ceil(value / 500) − 5 dollars:

|Stock|Car|Distance|Value|Price|
|---|---|---:|---:|---:|
|T1|2019 Test Hatch|84,000 km|14,230|$14,495|
|T2|2015 Test Sedan|152,000 km|8,100|$8,495|
|T3|2022 Test SUV|41,000 km|22,600|$22,995|
|T4|2023 Test Pickup|38,000 km|31,000|$30,995|
|T5|2012 Test Van|211,000 km|5,400|$5,495|
|T6|2021 Test Coupe|56,000 km|18,900|$18,995|
|T7|2024 Test SUV|12,000 km|27,499|$27,495|
|T8|2018 Test Sedan|97,000 km|missing|Ask for the price|

1. **Milestone 1, normal view.** At D press P, choose Web, Near you, Hazelnut Kitchen. The body shows `hazelnut-kitchen.loo`, "Wraps and curry", "160 University Avenue West", 519-083-8768, a distance of 19 m within 1 m, "Posted hours today: 11:00 to 22:00" and "Delivery offered". The choices are Menu, Hours and location, About, Show on map and Back, in that order. There is no Order online. The words "Open now" and "Open until" do not appear.
2. **Milestone 1, hours page.** From check 1 choose Hours and location. Monday to Saturday read 11:00 to 22:00 and Sunday reads "Not posted", because the source has no Sunday rule.
3. **Milestone 1, unlisted facts.** At D open Bramble Care Clinic from Near you. It reads "Dental office", "Street address not listed", 519-073-5821 and "Hours not posted online. Call before you go." It has Services and no Menu. Open `alderbank-grill.loo`. It still reads "Open until 03:00", and its Menu lists exactly Crispy chicken plate $11.00 and Chicken and rice bowl $12.00.
4. **Milestone 1, facts audit in Node.** Run the build script's `check` on the pinned snapshot. It reports 204 operators, 216 lines and the template counts 34, 36, 59, 12, 9, 3, 1, 3, 8, 10 and 29. All nine control rows match. For the snapshot of 24 December 2026 it also reports address sources of 101, 16, 54 and 45, posted hours on 57 lines, delivery yes at 8 operators and no at 1. With a newer snapshot it lists each difference by key. `drumlin-outfitters.loo` and `emberside-outfitters.loo` exist and the two old addresses do not.
5. **Milestone 1, edge case, hours parser in Node.** "Mo-Su 07:00-05:00" gives 22 hours and is kept. "Su 12:00-11:00" gives 23 hours and prints "Not posted". "Mo 11:30-22:30; Tu Closed; We-Su 11:30-22:30" prints Tuesday as Closed. "Mo-Fr 15:00-22:00, Sa,Su 12:00-22:00" gives Saturday 12:00 to 22:00. "Jun: Mo-Fr 10:00-18:00; Jun: Sa-Su 10:00-20:00; Jul-Sep: Mo-Su 10:00-20:00" gives 10:00 to 20:00 on 17 September and "Not posted this month" on 1 October.
6. **Milestone 1, wide view.** At D with check 1's page open, capture the fixed wide camera. The street view is unchanged behind the handset, no text leaves the handset, and the page scrolls to Back.
7. **Milestone 2, normal view of three businesses.** At D capture the home pages of Hazelnut Kitchen, Bluebird Tea House and Bramble Care Clinic with the normal camera. `read()` reports `slice` moss B face 0, `counter` berry B face 0 and `clinic` mint A face 1. The first two have one picture and the clinic has none. In each, the bottom of the first choice is inside the visible handset without scrolling. Every text and ground pair in use has a contrast of at least 4.5.
8. **Milestone 2, wide view on the laptop.** At L open `fiddlehead-cafe.loo` on the laptop. The panel gives about 334 px, so it has one column. Capture the panel and the fixed wide camera. Then call `mountLayout` on test elements 479, 480 and 1,000 px wide and require one, two and two columns, with content at most 720 px wide in the last.
9. **Milestone 2, same buttons.** On Hazelnut Kitchen press 1. Menu opens. Go back, press Tab through the page and record the focus order. Apart from the panel's own close button, which comes first, it equals the choice order of check 1. Menu lists exactly Garlic chicken wrap $11.00, Chickpea curry plate $11.00 and Mint yogurt drink $2.00, the live `prices` of `meal` and `drink`. The wrap and the drink have pictures and the curry has none.
10. **Milestone 2, edge case, failures.** Call `hold('picture')` and open Hazelnut Kitchen. The box is filled with the accent `#3f6b3a`. Record every button's rectangle, call `release()` and wait for the picture state `ready`. No rectangle has changed by more than 0.5 px. Open Bluebird Tea House with `hold`, go back and release: the page shown does not change. With `fail('picture')` the box keeps its pattern and one warning is logged. With `fail('layout')` the text page appears with all its choices working and one error is logged.
11. **Milestone 3, normal view of every template.** At L, on the phone, open Fiddlehead Cafe, Birchgate Noodle House, Alderbank Grill, Snowberry Market, Rambler Care Clinic, Sage Care Clinic, Kettle Trading Post, Driftwood Trading Post, Paddock Trading Post, Flaxen Hall and Barnlight Trading Post. `read()` reports the templates `counter`, `table`, `slice`, `shelf`, `clinic`, `chair`, `lot`, `bay`, `rack`, `hall` and `desk` in that order. Barnlight reads "Offices" and lists no car. Capture each page. Reduced to 100 px wide and in grey, no two captures have the same order of picture, band, facts and list blocks.
12. **Milestone 3, wide view.** At L open Driftwood Trading Post on the laptop and capture the fixed wide camera and the panel. The hazard band is 12 px high in `#f0b429` and `#2a2415`, and no text uses the accent on paper.
13. **Milestone 3, edge case, looks.** In Node compute the looks of all 204 operators. No template uses one look more than twice, only `slice` uses any look twice, and it does so for 59 − 36 = 23 looks. Consecutive operators in a template always have different palettes. Adding one made-up `slice` operator gives it n = 59 and changes no other row.
14. **Milestone 4, normal view of the dealer.** At D call `dealer(true)` and open `test-lot.loo`, then Cars. Page 1 lists $5,495, $8,495, $14,495, $18,995, $22,995 and $27,495, then More, Sort and Back, which is nine choices. More lists $30,995 and "Ask for the price".
15. **Milestone 4, sorting.** Choose Sort, then Under $15,000. Three cars remain: T5, T2 and T1. Newest first begins with T7 (2024) and T4 (2023). Lowest distance begins with T7 and T4 (12,000 and 38,000 km). In both, T8 is last because its price is missing. Under $30,000 shows six cars and leaves out T4 and T8.
16. **Milestone 4, car page.** Open T1. It shows its paint in the drawing, $14,495, 84,000 km, "All-in price. HST and licensing extra." and "Drawing, not a photo. See the car before you buy."
17. **Milestone 4, one price.** Through the test owner of `in-game-web`, provide 500 cents for a bowl at shop 39606010. The Alderbank Grill Menu prints $5.00 for the bowl. Remove it and reload: $12.00. With `catalogue('slice',rows)` give the same bowl 900 cents: it still prints $12.00, because the till decides. Give it the state `soldOut`: the row says "Sold out" and has no price. With `catalogue('rack',rows)` give Paddock Trading Post a row with the tax kind `ordinary` and 1,525 cents: it prints "$15.25 plus tax". A key for which the economy returns `'missing'` never prints $0.00.
18. **Milestone 4, edge case and wide view.** Call `car('T1','testDrive')` and load Cars again from the home page, without reloading the browser: it reads "Out on a drive". Call `car('T1','sold')` while its page is open: the page stays, and after a new load of Cars it is gone. The same holds for T2 with `stolen`, and no text mentions theft. Call `dealer(false)` and load Cars: it reads "Call for the current list". Capture the fixed wide camera at D with the Cars page open.
19. **Milestone 5, normal view.** At D attach a delivery owner with `owner('delivery','open')`. Load Hazelnut Kitchen again from Near you. The choices are now Menu, Order online, Hours and location, About, Show on map and Back. Order online lists Delivery and Back, without Pickup. Choose Delivery. The owner records one `open` call with that branch, the panel stays open and shows "Test order" with no part of the web page left, and data use for the press is 1,024 bytes. Cash is still $45.00.
20. **Milestone 5, wide view and unknown delivery.** With the owner still attached open Alderbank Grill. Its delivery flag is unknown, so it has neither "Delivery offered" nor Order online. Capture the fixed wide camera at D.
21. **Milestone 5, edge cases.** Open Order online at Hazelnut Kitchen, then switch the owner to `closed` and press Delivery. The page shows "Closed now", the owner has no new `open` call and data use does not change. Load Order online again before each next case. With `false` and then `throw`, the page reads "Ordering did not open. Try again or call us.", one error is logged in all, and each press uses 1,024 bytes. Press Delivery twice within one frame with `open`: one call is recorded and "Test order" stays. Remove the owner and load the home page: Order online is gone and "Delivery offered" remains.
22. **Milestone 6, normal view of a handover.** In `live` mode at D open Hazelnut Kitchen and call `handover` for its branch. The open page does not change. Load the old address: it reads "This business has closed" and has only Back. The new branch has its own address, type and look, and shows no dish of the old one. Close the phone. Advance to 90 days less one minute after the handover: `resolves` is true for the old address. Advance two minutes more: it is false. Do not test this through the phone, because its 48-hour battery is then empty and its plan is unpaid.
23. **Milestone 6, every site.** At L on the laptop open the home, catalogue, hours and about pages of all 204 sites from `sites()`. That is 4 × 204 = 816 pages. None logs an error, has more than nine choices, lacks Back, has two equal labels or cuts off text. Repeat in Canadian French. No fixed text remains in English. Capture one page of each template and the fixed wide camera at L.
24. **Milestone 6, edge case, growth and restart.** Call `branches(4000)`, half in each city, including two with the same name in different cities. All addresses differ, and the second of the pair ends in its city's name. Registration is spread at 200 branches per frame (chosen), so it completes in 4,000 / 200 = 20 frames. Then stop and restart all features. There are again 204 sites plus the live branches, one subscription to each source, and the looks are unchanged. The 4,000 made-up branches are gone. Feed them again: every address is the same as before.
25. **Milestone 6, performance.** On Ralph at D, with pictures loaded once, open the home pages of the eleven sites of check 11 in turn, 20 times each, for 220 mounts. Read the mount times, measured with `performance.now()` around `mountLayout`. The median is at most 4 ms and the maximum at most 12 ms (both chosen to fit in one 16.7 ms frame, and not measured). Before milestone 2, time the plain page of `in-game-web` in the same way and record it as the baseline. No page has more than 160 elements, and the decoded pictures never exceed 6 MB. With the page open and idle for 10 seconds, this item runs no timer and no frame work.

## Out of scope

- The browser and its windows: `web-browser-and-sites` and `laptop-desktop-shell`.
- Web addresses, loading, data use, the portal and all other sites: `in-game-web`. Search: `search-engine`.
- Which business is in which unit, its public name and hours: `commercial-unit-tenancy` and `business-hours-and-staffing`.
- Food orders: `food-service-orders`. Couriers, fees and tracking: `food-delivery-backend` and `phone-food-delivery-app`.
- Shipped goods: `online-orders` and `online-shopping`.
- Buying and driving cars, and their prices: `car-dealerships` and `vehicle-catalogue`. Clinic fees and appointments: `clinics-pharmacies-and-health-cards`.
- Reviews, ratings and resident pages: `resident-home-pages` and later social items.
- Signs, menu boards and screens in the shops: `business-signage-family` and `menu-boards-and-food-displays`.
