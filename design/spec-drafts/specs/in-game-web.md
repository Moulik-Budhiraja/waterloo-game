# Websites for businesses and services

## Summary

When this item is finished, the phone, the laptop and the campus workstation each have a Web choice that opens a small original web of 217 sites. The sites are one portal, 204 business sites, two banks, two city sites, one course site, two news sites, one listings site and four odd personal sites. Pages are built from live game data as they open. Every site offers something to do, such as pinning a place on the map, setting a reminder, paying a debt or signing a guestbook. All brands, addresses and text are our own. Later browser, search and site items plug into the same page service.

## References

No gameplay footage was timed, because the writing computer cannot play video. How long a page takes to appear is chosen and must be confirmed in the running game.

- [Internet in GTA V, GTA Wiki](https://gta.wiki/w/Internet_in_GTA_V), undated wiki page, read December 2026. It says the in-game web is reached from the phone and from computers, has back, forward and history, and that sites have at least one function. Take that last rule.
- [Eyefind.info, GTA Fandom](https://gta.fandom.com/wiki/Eyefind.info), undated, seen as a search summary only. It describes a portal that groups sites by topic. Take that idea, but no name, layout or text.
- [HTTP Archive Web Almanac 2025, Page Weight](https://almanac.httparchive.org/en/2025/page-weight), published 15 January 2026 from July 2025 data. The median mobile home page weighs 2.56 MB and the median mobile inner page 1.77 MB. Use both as the phone data cost of a page.
- [City of Waterloo website](https://www.waterloo.ca/), read 24 December 2026. Its sections include recreation, parking, bylaws, roads and city events. Take the topics, not the wording or look.
- [Waterloo parking rules and bylaws](https://www.waterloo.ca/parking/parking-rules-and-bylaws/), read 24 December 2026. There is no overnight street parking from 2:30 to 6:00 a.m. unless registered, and a three-hour limit. The listed fines are $42 overnight, $42 over three hours, $84 at a hydrant and $420 in an accessible space. The same four fines are already in `src/things/economy/prices.ts`.
- [City of Kitchener website](https://www.kitchener.ca/), read 24 December 2026. Its sections differ from Waterloo's, so there are two city sites.
- [Kitchener Market, Saturday farmers market](https://www.kitchenermarket.ca/shop-eat/saturday-farmers-market/), read December 2026. It runs on Saturdays from 7 a.m. to 2 p.m. at 300 King Street East. This agrees with the events calendar's session.
- [IANA list of top-level domains](https://data.iana.org/TLD/tlds-alpha-by-domain.txt), version 2026122400. It has no LOO entry, so `.loo` addresses cannot be real websites today.
- [Toast, how guests discover new restaurants](https://pos.toasttab.com/blog/data/how-guests-discover-new-restaurants) and [Carpolab, what guests look for](https://carpolab.com/en/news/restaurant-website-what-guests-look-for), seen as search summaries only. In an August 2025 survey of 763 consumers, 40% looked for the menu, 29% the location and 28% the hours. Offer all three on a restaurant site.

## Player experience

The player presses P and chooses Web. In the same frame the panel becomes the portal, called Townline. It shows the address, the time and the weather, and eight choices. The player chooses Near you and sees the six closest businesses with their direction and distance. Choosing one opens its site: what it is, its phone number, where it is, whether it is open, and links to the menu and the map. Choosing Show on map closes the phone and opens the map with a pin at the door. Back returns one page at a time and always works, even in a tunnel.

A player outside Alderbank Grill at 17:03 reads that it is open until 03:00 and that a chicken and rice bowl costs $12.00, and then pays exactly $12.00 at the till. A news page reports events that are really in the calendar.

On the phone, pages use the monthly data plan and need two bars. In a steam tunnel the player sees a page that says "No service" and offers the saved copy of a page read earlier. On a laptop or workstation nothing is charged.

The builder must avoid each of these faults:

- It invents facts, such as opening hours nobody has published.
- It prints a price that the till does not charge.
- It adds a fake loading bar.
- It opens a page that looks finished but offers nothing to do.
- It shows a refusal as a street hint, which is hidden while the phone is open.
- It uses a real company's name in a page title or a real web address.
- It publishes the player's crimes as news. That belongs to a later item with its own delay and descriptions.

## Behaviour and numbers

### The panel and its choices

Every page is shown with the existing `Connections.show(title,text,choices)`. On the phone it appears in the handset, which is min(304 px, 92% of the width) by min(494 px, 88% of the height) and scrolls. At 960 by 540 pixels that is 304 by 475 px, with about 377 px left for the page. On the laptop and the workstation it uses the existing panel for those devices. `ui-framework` owns the keys, focus and pointer checks for all of them.

- A page has at most nine choices, because the digit keys 1 to 9 press the first nine buttons and there is no 0 key.
- A list page has up to six items, then More if a further page exists, then Back. That is at most eight choices. Six is chosen to leave room for both controls. Eight 44 px buttons with gaps are about 380 px, so a full list scrolls slightly.
- An article page has up to seven links or actions, then More if there is more text or more links, then Back. That is at most nine choices.
- Back is always the last choice.
- The first line of the body is the address, for example `alderbank-grill.loo`. The rest has at most twelve lines before More (chosen, because a longer body pushes every button off the handset).
- The page title is the site's name, or the site's name and the page's name, at most 48 characters (chosen, to limit wrapping). The longest business alias, "Lanternside Trading Post", has 24 characters. Event names reach 78 characters, so an event or story page prints the name in the body under the site's title.
- Every choice on a page has a different English label, because the panel uses it as the button's `data-control`. Event and story choices therefore start with the day and time. "Hack the North" appears three times in one week.
- Page lines and choice labels are passed as text references, so that an open page can change language.

### Opening the web

`Connections.phone()` gains one optional hook, `web?:(choices:Choice[])=>void`, called last so that no existing choice changes its index. For the phone it runs after `mobile.options(choices)` and before `mobile.open(choices,summary)`. When `mobile` is absent it runs before `home(summary,choices)`. For the laptop and computer it runs just before the final `show`. The hook appends one choice with the message key `in-game-web.home.open`, whose English text is "Web". The choice is not marked `physical`, so a flat phone hides it with the other network choices.

The phone home already has about twelve choices, so Web has no digit key. Pointer, touch, Tab and the arrow keys reach it. An earlier place would change digits players already use.

### One press, from start to finish

1. **Press.** Digit keys act on key down. Enter, Space, mouse and touch follow the browser's ordinary button click, as in every existing panel.
2. **Hold.** Holding does nothing more. The panel ignores key repeat.
3. **Release or cancel.** Sliding the pointer off a button before release cancels it. No data is charged and the page stays.
4. **Decision.** At the click, the service checks in this order: the player may still use the menu (`activity.can('menuChoice',{owner})`, with the same owner that `show` passes), the target page exists, the page builds without an error, and the network admits it. A page that fails to build therefore costs nothing. The carrier charges at `admit`. `complete` then checks the signal again and can still return false. That shows the not-opened page and the bytes stay charged, as for every existing request.
5. **Contact.** The new page replaces the old one in the same call. The added delay is 0 ms (chosen, because no cited source describes a wait).
6. **Buffered input.** There is no buffer. The old buttons leave the page at step 5, and `ui-framework` drops a click whose pointer went down before the panel changed. A second full press lands on the new page.
7. **Recovery.** The new page accepts input at once.

Facts on a page are final when it opens. An action rechecks its own facts when pressed. The till's price decides what is paid.

### Data, signal and saved copies

Each request uses this many bytes on the phone:

- First page of a site: 2,560,000 (Web Almanac 2025, median mobile home page).
- Any other page: 1,770,000 (the same source, median mobile inner page).
- An action that sends something: 1,024 (the carrier's existing default).
- Back, and opening a saved copy: 0.
- Any request from a laptop or workstation: 0 (the existing `remote()` rule).

A page counts as a first page only when the address changes to a site's root. Portal lists such as Near you, and later pages of any list, are inner pages.

The plan holds 3,000,000,000 bytes a period. That allows 1,171 first pages (from 1,171.875) or 1,694 inner pages (from 1,694.9). A page is refused when fewer bytes remain than it needs, and the used total does not change.

Data needs two bars, as the carrier already defines: four bars outdoors, three indoors, one in a first basement and none in deeper levels, lifts and tunnels.

The session keeps the last 20 page views as snapshots of title, text, choices and load time (chosen, to cover a normal visit). When a 21st is added the oldest is dropped. Back shows the previous snapshot and removes the current one from the stack. A snapshot's actions still recheck their facts when pressed. Going forward to a page always loads it again.

When a request is refused, the page "This page did not open" appears. It gives the address and exactly one reason from the existing phone messages, such as "No service", "Weak signal", "Airplane mode", "Suspended" or "Data exhausted". The reason is the string that `admit` returned, not `status().reason`, which tests a request of 0 bytes and misses a page too large for the remaining data. The choices are Try again, Saved copy if a snapshot of that address exists, and Back. Saved copy shows the snapshot with the line "Saved copy from 17:03". Try again repeats the same request once per press.

### Names and addresses

An operator is one business or building. Branches of one operator share a site. The phone directory lists 217 lines, and these branch groups reduce them to 205 operators: the `Subway`, `Tim Hortons`, `Starbucks`, `Pharmasave`, `OpenText`, `Shell` and `EngSoc C&D` lines, with 3, 6, 2, 2, 2, 2 and 2 lines. These names are data keys in a build table and are never printed by a page.

The alias rule is fixed:

1. Sort the 205 operators by the first of their directory keys, in code-unit order. Let g be the position, starting at 0.
2. The stem is entry g mod 72 of the stem list.
3. The noun is the first noun of the operator's trade. If that full name is already taken, use the second noun, and then the third.
4. The address is the name in lower case with spaces replaced by hyphens, then `.loo`.

The stems, in order, are Alderbank, Amberline, Appleyard, Barnlight, Beechwalk, Birchgate, Bluebird, Bramble, Bridgeway, Brightside, Burrow, Butterfield, Candlewick, Cardinal, Chestnut, Cobbler, Copperpot, Cottonwood, Crabtree, Creekside, Daylily, Dovetail, Driftwood, Drumlin, Eastwind, Elderberry, Emberside, Fernhill, Fiddlehead, Finch, Firefly, Flaxen, Foxglove, Gablefront, Gooseberry, Greenway, Hawthorn, Hazelnut, Heron, Hickory, Honeycomb, Inkwell, Juniper, Kettle, Lanternside, Larkspur, Longtable, Marigold, Meadowlark, Milkweed, Millrace, Moonrise, Mulberry, Nettle, Northgate, Oakleaf, Orchard, Paddock, Pepperbox, Pinecone, Quarry, Rambler, Riverbend, Sage, Saltbox, Snowberry, Sparrow, Sugarbush, Thistle, Trillium, Turnstile and Wickerwork. None of them is a stem reserved by the banking spec.

Over the current data the rule gives 205 different names and addresses. Nine operators use a second noun and none a third. The one bank operator is fixed as Laurel Ledger Bank, from its own spec.

The build script writes the result to `src/things/in-game-web/catalogue.ts`, keyed by directory key. A later run keeps every stored name and only names new operators, starting from g = the number of stored operators, so a new shop never renames the others.

Shop signs, the map and the phone directory show older names until their own items replace them. The phone number and location on each business page connect the two. If `commercial-unit-tenancy` later publishes a public name for a branch, that name replaces the alias everywhere on the web.

### The portal, Townline (`townline.loo`)

The body shows the date and time, the temperature in whole degrees Celsius with the sky word, and the number of public events in the next 48 hours. The choices are, in this order, Near you, Businesses, City and campus, News, Listings, Banks, Personal pages and Back. Back from the portal returns to the phone home.

- **Near you** lists operators by the distance from the player to their closest branch, in a straight line on the ground plane. It lists the nearest 18 in three pages of six (chosen, because trades cover the rest). Ties sort by address. Each item shows the name and the existing `bearing()` text, an arrow and whole metres.
- **Businesses** lists 14 trades in pages of 6, 6 and 2. A trade lists its operators by name, six to a page. The largest trade has 27, so 5 pages with 3 on the last.
- **City and campus** lists the two city sites and the course site.
- **News** lists the two news sites. **Banks** lists the two banks. **Personal pages** lists the four personal sites. **Listings** opens the listings site directly.

### Business sites

The first page shows the address, the trade, the phone number, the direction and distance, and the opening line. With several branches, the page describes the closest and offers Branches, a list of all. The other choices are Menu for food trades or Services for other trades, Show on map, and Back.

**Opening line.** The sources are tried in this order, and the first that answers decides:

1. The hours owner's `publicView(place,instant)`, once `business-hours-and-staffing` is attached.
2. For Alderbank Grill only (shop 39606010), the existing `serviceNotice(roster,minute)` in `src/shifts.ts`. It returns an empty string when nothing is wrong, and a closed notice from minute 180 up to but not including minute 660. This item writes its own words from that rule: "Open until 03:00" from 11:00 to 02:59 and "Closed. Opens at 11:00" from 03:00 to 10:59. If the notice reports a missing cashier or a paused counter, which it can only do from minute 840 to 1319, the page prints that notice instead. Today the rule stops sales only at the shop's bowl till. Its meal till at (386.702, -241.016) still sells at night, and `business-hours-and-staffing` owns closing it.
3. Everyone else prints "Hours not posted online. Call before you go." and the phone number.

**Menu.** Each food trade has six original dishes, each tied to a product class that the game's tills sell. `src/things/food-and-drink-items/directory.ts` records the product at every till. An operator has a known till when a till's building or shop ID exactly equals the operator's shop or block ID.

- An operator with a known till lists only the dishes whose class it sells, each with the live price from `prices` in `src/city-state.ts`. A class with no dish in the trade's row uses the general dish for that class.
- Any other food operator lists all six dishes under "Prices at the counter". Campus counters share buildings, so matching them would be a guess.
- If the economy later provides a quote for a branch and class, the quote replaces `prices`.

|Trade|Six dishes, with product class|
|---|---|
|campus-meals|Roast of the day (meal), Grain bowl (bowl), Grilled burger (burger), Cup of soup (snack), Filter coffee (coffee), Fountain drink (drink)|
|campus-cafe|Filter coffee (coffee), Steeped tea (tea), Morning muffin (snack), Soup bowl (bowl), Toasted sandwich (meal), Cold bottle (drink)|
|pizza|Cheese slice (pizza), Garden slice (pizza), Mushroom slice (pizza), Folded pizza pocket (meal), Garlic knots (snack), Cold bottle (drink)|
|tea-and-dessert|Milk tea with pearls (tea), Roasted oolong (tea), Fruit cooler (drink), Slice of cake (snack), Shaved ice bowl (bowl), Filled waffle (meal)|
|cafe-and-pub|Filter coffee (coffee), Fish and chips (meal), Stacked sandwich (meal), Fruit crumble (snack), Soup and bread (bowl), Sparkling lemonade (drink)|
|burgers-and-chicken|House burger (burger), Crispy chicken plate (meal), Seasoned wedges (snack), Chicken and rice bowl (bowl), Filter coffee (coffee), Cold bottle (drink)|
|wraps-and-curry|Garlic chicken wrap (meal), Chickpea curry plate (meal), Rice and salad bowl (bowl), Spiced fries (snack), Lentil soup (snack), Mint yogurt drink (drink)|
|noodles-and-hot-pot|Beef noodle soup (bowl), Mushroom broth pot (bowl), Stir-fried noodles (meal), Pork dumplings (snack), Cucumber salad (snack), Barley tea (tea)|
|japanese-and-korean|Salmon rice bowl (bowl), Spicy beef bowl (bowl), Cutlet plate (meal), Rolled rice (snack), Pickled radish (snack), Citrus soda (drink)|
|groceries|Filter coffee (coffee), Cold bottle (drink), Packaged snack (snack), Ready meal (meal), Salad bowl (bowl), Fruit cup (snack)|

The general dishes are Filter coffee (coffee), Cold bottle (drink), House tea (tea), Plate of the day (meal), Small bite (snack), Pizza slice (pizza), House burger (burger), House bowl (bowl), Soft cone (cone), Large rice box (rocks), Two-skewer plate (sticks) and Small rice box (half). The current prices in dollars are coffee 3, drink 2, tea 5, meal 11, snack 3, pizza 4, burger 8, bowl 12, cone 4, rocks 14, sticks 14 and half 13. The code reads them live. Buying still happens at the counter.

**Services.** Each remaining trade has one page of three plain lines (chosen, because they promise nothing the game contradicts).

- health-and-beauty: "Appointments by phone." "Bring your health card." "Please arrive ten minutes early."
- shops-and-repairs: "Browse in person." "Ask about repairs and parts." "Keep your receipt."
- culture-and-clubs: "Visitors welcome during open hours." "Ask about memberships." "Room bookings by phone."
- offices-and-buildings: "Visitors sign in at the front desk." "Deliveries to the main entrance." "Leasing questions by phone."

### City sites

**Waterloo City Desk (`waterloo-desk.loo`)** has these pages:

- *City events* lists the public sessions in Waterloo from `list(now, now+7 days, {city:'Waterloo',public:true})`, six to a page, in the calendar's order. An event page shows the name, the date and times, the address, the admission and whether the time is confirmed or estimated, as the calendar states it. Its actions are Remind me and Show on map. Names are printed as the calendar stores them, even short codes such as "laurier whock vs Guelph".
- *Parking* prints the overnight rule, the three-hour limit and the four fines from the economy service's `price(key,instant)`: $42.00, $42.00, $84.00 and $420.00. The key is `{seller:'Waterloo',city:'Waterloo',product,variant:'standard',unit:'offence',channel:'parking'}`, with the products `overnight`, `over-three-hours`, `hydrant` and `accessible`. If it returns `'missing'`, that line is left out.
- *Weather and roads* prints the current temperature, sky, wind and any rain or snow from `current().effective`. `wind` is a pair of east and south speeds in metres a second, so the wind speed is `Math.hypot(...wind)` times 3.6 in km/h.
- *Pay what you owe* appears only while `state.data.owed` is above 0. It shows the amount and one action, Pay. Pay calls the existing `state.repay()`, which pays the smaller of the player's cash and the debt. The phone's Wallet page keeps its own copy of this action. `repay()` returns nothing, so the page compares cash and debt before and after, then shows the amount paid and the amount left. If nothing changed, it says "The payment did not go through". Unpaid bicycle-rental bills are not in `owed` and are not shown. With $0.00 in cash the page says "You have no cash to pay with" and offers no Pay choice.

**Kitchener City Desk (`kitchener-desk.loo`)** has *City events* for Kitchener, *The Saturday market* with the next market session from the calendar, and *Weather and roads*. Its parking page says "Kitchener sets its own parking rules. Call the city before you park overnight." No Kitchener fines are printed, because the economy catalogue has none.

A calendar session has a position only when its `parcel` is not null, as `parcel.east` and `parcel.south`. Show on map is offered only when there is a parcel and `insideWorld(east,south)` is true. Every other event prints "Not on the map yet" and its address. In the week from 17 September 2026 at 17:03, 3 of the 28 events in the two cities qualify: two at the Waterloo Memorial Recreation Complex arena and one at the university stadium. No position is guessed from an address. An empty city list, which happens in 3 of the 104 city-weeks after that instant, all in Waterloo, says "Nothing is scheduled this week" and still offers *Weather and roads*.

### Course site, Course Shelf (`courseshelf.loo`)

The first page reads `status()` from the timetable service. While `ready` is false, as it is today, the page says "This term's timetable is not published yet" and offers *My courses*, which calls the existing `learning.page()`. It does not display unready rows.

When `ready` is true, the page lists subjects in alphabetical order, six to a page, then that subject's course numbers, then its sections. A section shows its code, days, times, room code and "79 of 96 places taken" from `total` and `cap`. Either can be null, and the line is then left out. Its action is *My courses*. The page asks for `sections(status().term)`. If that returns an object with `status:'unknown'` instead of sections, the page uses the not-published text.

### News sites

**The Grand River Lantern (`lantern.loo`)** covers both cities. **The Goose Quill (`goosequill.loo`)** covers the campus. Both build stories from public facts when the page opens, and store none.

- The Lantern's first story is the weather. The next stories are service notices that any customer could see at a till. The rest are public sessions of both cities in the next 48 hours, by opening time.
- The Goose Quill lists public campus sessions in the next 48 hours. A campus session has a series that starts with `warriors`, or its site is `slc`, `e7`, `cif-arena` or `warrior-field`. This includes the university teams' games in Kitchener.
- A session that closed within the last 24 hours follows the upcoming ones, up to six of them, with the word "ended".
- Cancelled sessions are not listed. The calendar's `list` already leaves them out.

The headline comes from one of four patterns chosen by the FNV-1a 32-bit hash of the session ID, modulo 4: "{name} opens {day} at {time}", "{day}, {time}: {name}", "What to know before {name}" and "{place} gets ready for {name}". An ended session always uses "{name} has ended". A story has three sentences: what it is and where, when it opens and closes, and how to get in. Its actions are Remind me and Show on map. The weather story's action is *Is it umbrella?*, which opens that personal site. Until milestone 4 builds that site, the action is *Weather and roads* on the Waterloo site.

No story names or describes the player, a resident or a crime. `news-outlets` and `local-news-outlet` own reporting and replace these builders by address.

### Listings site, Curbside Finds (`curbside.loo`)

The first page offers *Used laptops* and *Used phones*. They call the existing `devices.search(true)` and `devices.search(false)`. Those pages request 1,024 bytes themselves, so the web does not charge again. When refused, `search` shows only a short notice hidden behind the open phone. The web therefore first asks the carrier's `can` with the same 1,024 bytes, which charges nothing. If the answer is not `ok` it shows the not-opened page instead. From the used-goods page, Back goes to the phone's Listings as today, which requests another 1,024 bytes. The first page also shows how many of the existing offers are still unsold, or "Nothing for sale today" for 0. When `classifieds-and-marketplace` is built it registers this address and replaces the page. Homes for rent and jobs belong to `rental-listings-site` and `co-op-job-portal`.

### Bank sites

Laurel Ledger Bank (`laurel-ledger-bank.loo`) and Millwright Credit Union (`millwright-credit-union.loo`) list their branches and machines from the banking spec's `locations(city)` when it is attached. Until then they show the authored branch rows: for Laurel Ledger the branch at King and Erb (shop 150152313) with its directory phone number, and for Millwright 50 Kent Avenue, suite 101, Kitchener, with "Phone number not listed". Both offer Show on map for places inside the world. Millwright's branch is outside the world, so its action is *Weather and roads* on the Kitchener site. Both say "Online sign-in is not available yet". Neither calls the player's cash a bank balance. `phone-banking-app` owns accounts.

### Personal sites

All text here is original and chosen for tone.

- **Geese I Have Met (`geese.loo`):** "I keep a list. Number 14 stood on my sandwich. Number 15 watched. I no longer eat by the creek." *Sign the guestbook* offers "I have met number 14.", "The geese are fine." and "Please send help."
- **Ring Road Sock Museum (`socks.loo`):** "Every sock here was found on Ring Road. None has been washed. Visitors choose the sock of the day." *Vote* for Grey Left, Grey Other or The Argyle.
- **Lifts, Reviewed (`lifts.loo`):** "The slow one: three stars, good for thinking. The one with the carpet: two stars, why carpet. The one that hums: five stars." *Agree* or *Disagree*.
- **Is It Umbrella? (`umbrella.loo`):** one word, then one line, from the live weather, and *Check again*.

Is It Umbrella? reads `current().effective`. If `rain` is above 0 it prints "Yes." and "Bring the big one." Otherwise, if `snow` is above 0 it prints "No." and "That is a hat problem." Otherwise it prints "No." and "Enjoy it." Both are strengths from 0 to 1, and rain decides if both are set. *Check again* loads the page again and is charged as a first page.

The other three accept one entry per site per calendar day in Toronto. The entry is final at the press. The next page prints it with the date, and no second one is offered that day. The guestbook shows the player's own last ten entries, newest first, above three fixed entries from other visitors: "Number 9 is worse.", "He knows my schedule." and "Moved to Guelph. They followed."

### Show on map

`Hud` gains `pinAt(x,z):Promise<boolean>`. It is the part of the existing `dropPin(clientX,clientY)` after the coordinate conversion, moved with its guards, and `dropPin` calls it. It returns true only when a pin was placed. The web closes the phone through `map(false)`, which opens the map and pauses the game as today. The activity rules can still refuse the map, so the web calls `pinAt` only when the map's `#overlay` is visible. Otherwise one notice says "The map is not available now". The pin, its label, Travel, clearing and the "blocked" text are the map's own. For a shop or building the target is the centroid of its polygon in `public/assets/campus.json`, and for a campus food counter it is the coordinate in its directory key. The map decides the final landing point and prints its offset.

### Remind me

Remind me is offered when the session opens more than 60 minutes from now and has no reminder. The notice is due 60 minutes before opening (chosen, to leave time to cross the campus). At most 12 reminders are kept (chosen, to fit two list pages). At 12 the choice is replaced by the line "You have 12 reminders". The portal's body gives the count, and an event page with a reminder offers *Cancel reminder* instead.

The rule compares `game-clock`'s `now().instant` with the earliest due time once per frame. When a reminder is due and the event has not opened, the player gets one existing `notify` hint, "Starts in {minutes} minutes: {name}", for the usual 4 seconds, and the reminder is removed. If the phone or map is open, the notice waits until both are closed. If the event has already opened, the reminder is removed silently. A session exactly 60 minutes away offers no reminder.

### Performance

These limits are chosen and nothing has been timed. The builder must first time the existing Listings page on Ralph with the method of check 26. If that page alone takes more than half of a limit, report it and reset the limit from the measurement. Opening a page, from the click to the end of `show`, has a median of at most 4 ms and a maximum of at most 8 ms over 50 opens. While no web page is open, the item does one comparison per frame and allocates nothing. The added download is at most 40 KB compressed, from an estimated 40 KB of rows and text before compression.

## States and edge cases

- **Closed.** The state at start and after the panel closes. It ends when Web is chosen.
- **Page.** A request succeeded. Any choice works. It ends with another page, Back or closing.
- **Loading.** A later owner's page returned a promise. This item's own pages build immediately and never enter it. It shows the address, "Loading" and Back. It ends with the result, an error, or the not-opened page after 8 seconds of running game time (chosen, so the player gets an answer).
- **Not opened.** A request was refused or failed. It ends with Try again, Saved copy or Back.
- **Saved copy.** Entered by Back or Saved copy. Any choice works, and actions recheck their facts.

These cases need care:

- **Late results.** Each request has a number. A result with an old number is dropped, uncharged. An outside page is charged when shown.
- **Closing.** Closing the panel with P, Escape, the close button, an arrest or a shutdown cancels the current request and keeps the snapshots. Opening Web again starts at the portal.
- **Startup errors.** An error thrown in any feature's setup stops every feature and the map. Setup therefore only reads the generated table and its own save, attaches its hooks and subscribes. A missing optional source never throws.
- **Stopping and restarting.** Features stop and restart only all together. On teardown the item removes its `web` hook only if the hook is still its own, removes its calendar and hours subscriptions, forgets the snapshots and drops late results. Setup again gives the same built-in sites and saved reminders. Other owners must attach their sites and sources again.
- **Page errors.** If a site's builder throws, the error is logged once per address per session, and the not-opened page says "The site has a problem". Other sites keep working. If a source service is missing or returns nothing, its page prints the empty text given above.
- **Refusal by activity.** If the player may not use menus, for example during an arrest, the press does nothing and charges nothing.
- **Driving.** Opening the phone in a car sets the brake, as today.
- **Device loss.** If the phone is left behind, revoked or flat, the existing device rules decide before the web hook runs.
- **Moving or waiting while reading.** The game clock keeps running. Distances and opening lines are those at load.
- **Event moved.** The calendar's notice carries only the session's ID and revision, so the item reads the row again with `get(id)`. When the revision is higher, the reminder's due time is recalculated. If the new due time has passed and the event has not opened, the notice appears at once.
- **Event cancelled.** The row from `get(id)` then has a `cancelled` value that is not null. The reminder is removed and one notice says "Cancelled: {name}".
- **Time skips.** After sleep or a wait, reminders are checked once at the arrival time by the same rule. A skipped event gives no notice.
- **Weather, season, walls and floors.** Weather changes page text and never blocks a page. Only the carrier's signal depends on the building and level.
- **Language.** All fixed text has English and Canadian French messages. Names, addresses and event names are printed as stored. A language change redraws an open page through the existing rebinding, without a request.

The item saves version 1 data under `in-game-web`: up to 12 reminders with session ID, revision, opening instant and name, up to 10 guestbook entries with date and phrase number, and the last vote and last review answer with their dates. Snapshots, scroll position and history are not saved. If the saved data is unreadable or rejected by `accepts`, the existing storage reports it, starts the item empty and protects the old record. New reminders and entries then last only for that session. A reminder whose session no longer exists after a reload is removed silently.

If two rules could both decide an outcome, this order applies: custody and activity first, then device loss and power, then the carrier, then the page. Prices are decided by the till, hours by the hours owner, event facts by the calendar and landing points by the map.

## Interfaces

### What this item provides

The service is `ctx.get<Web>('in-game-web')`:

- `register(site)` adds or replaces a site and returns a function that removes it. A site has `{address, owner, title, section, page(path,view)}`. `page` returns `{title, lines, links, actions}` or a promise of it. A link has a label and an address with a path. An action has a label and a `run()` that returns the next path or nothing, and says whether it sends data.
- Registering an address already held by `in-game-web` replaces it and restores it on removal. Registering an address held by another owner is refused with a logged error and returns a function that does nothing.
- `resolve(address)`, `list(section)` and `open(address,path?)` return stable, frozen data. `open` follows the full press sequence above.
- `present(presenter)` gives the display to one browser. The presenter receives the same page model, and has `show(page,state)` and `close()`. Its returned function gives the display back to the phone panel. Only one presenter may be attached, and a second is refused.
- `provide(kind,source)` attaches one later data owner. The kinds are `names`, `hours`, `quotes`, `listings`, `stories` and `banks`. It returns a removal function, after which the built-in rule applies again. An unknown kind, or a second source for a kind that is taken, is refused with a logged error and returns a function that does nothing. It never throws.
- `subscribe(listener)` delivers its reports in the next frame's update, so a listener cannot delay the page. One that throws is removed and logged. A slow one delays that later frame, so listeners must only note the event. It reports `opened`, `refused`, `acted` and `siteChanged` with address, path, instant and reason. `opened` is sent after the page is visible. `acted` is sent after the action's effect is final. A refusal sends only `refused`.

The exact sequence for a successful choice is build, admit, complete, show, `opened`. A refusal is build, refused, show the not-opened page, `refused`. An action is recheck, admit when it sends data, effect, save, show, `acted`.

### What later items use

- `web-browser-and-sites` (direct dependant): `present`, `register`, `resolve`, `list`, `open`, `subscribe`. It receives the snapshot stack.
- `search-engine`: `list` and `resolve` for its index, and `register` for its own address.
- `business-websites`: `register` for each operator address, by the catalogue's directory key. It replaces the templates and keeps the addresses.
- `course-portal`, `city-services-portal`, `news-outlets`, `local-news-outlet`, `resident-home-pages`, `phone-banking-app`: `register` for their addresses, or `provide` for their data.

### What this item uses

- `phone-network-and-numbers`: `numbers`-directory `listings`, `business(key)` and `businesses()`; the carrier's `can`, `admit`, `complete`, `status` and `plan`. In `src/things/phone-network-and-numbers/live.ts`, `remote()` is split. A new `request(bytes=1024)` contains its body and returns an empty string on success or the refusal reason. `remote()` calls `request()`, shows its notice as today and returns the same boolean. `Connections` gains `request(bytes)` that returns an empty string when `mobile` is absent. A public `signal(reason)` label lookup is exported for the not-opened page.
- `business-hours-and-staffing`: `publicView(place,instant)` and `subscribe(filter,listener)`. It is a spec and is not built, so it is not in `requires`, where an unknown ID stops the session. When built, its adapter calls `provide('hours',source)`.
- `events-calendar`: `list(from,until,filter)`, `get(id)` and `subscribe(filter,listener)`, with the filter first.
- `weather-system`: `current().effective`.
- `uw-course-timetable`: `status()` and `sections(term)`.
- `game-clock`: `now()`, `at()` and `boundary()`. `now()` returns a dated record, and its `.instant` is the time in milliseconds.
- `economy`: `price(key,instant)` for the parking rows. `state.repay()` is in `src/city-state.ts`.
- `save-state`, `ui-framework` and `localized-text-system` as other items use them.

The existing IDs in this list go in `requires`. `commercial-unit-tenancy`, `classifieds-and-marketplace` and `banking-and-cards` attach through `provide`.

### Existing code to keep, change and check

Keep `Connections.show`, `home`, `listings`, `wallet`, `map`, `bearing`, `learning.page` and `devices.search` as they are. Delete nothing. The shared edits are the `web` hook and `request` in `src/connections.ts`, the split in `live.ts`, `pinAt` in `src/hud.ts`, the text keys in `src/things/localized-text-system/messages.ts`, and one `get webQA()` line in the `walk` object of `src/main.ts`. There is no feature list to edit: the build finds `thing.ts` by its folder and literal `id`.

These existing users must keep working:

- Eight `remote()` call sites in `src/connections.ts` and `src/device-services.ts`: same boolean, 1,024 bytes and notice.
- `dropPin` callers `src/hud.ts` and `src/things/ui-framework/map.ts`: same arguments, pin and `mapEvent('pin')`.
- Phone-home choices selected by index, name or digit: unchanged, because Web is last.
- `tests/contact.mjs`, `custody-play`, `household-play`, `learning-play`, `play`, `response-play`: rerun. Any that count all choices expect one more.
- Checks of `phone-network-and-numbers`, `messaging-backend`, `localized-text-system`, `map-icon-set`, `ui-framework` and `hud-core-readouts`: rerun. A stored picture of the phone home gains one button.

No saved value of another item changes. The carrier's usage list gains one entry for each charged page. That list is saved, never shortened and searched by each request. At an estimated 110 bytes an entry, 1,000 pages add about 110 KB. In milestone 5 the builder must measure the save size and page time with 1,000 entries. `phone-network-and-numbers` owns any trimming.

### Files

Item code goes in `src/things/in-game-web/`: `thing.ts` for setup, `index.ts` for the service, `catalogue.ts` for the generated rows, `menus.ts` for the dish and service tables, `sites.ts` for the page builders, `stories.ts` for news, `reminders.ts`, and `qa.ts` for the check probe. The build script is `tools/things/in-game-web/sites.mjs`, and the tests and checks sit beside it. There are no Blender sources and no exported models.

## Coverage

The web works wherever the phone, laptop or workstation does, across the whole map. The phone directory has 217 lines: 126 shops, 45 campus food counters and 46 buildings. All are in Waterloo and have a position. A script over the current files gave these counts:

|Trade|Operators|Lines|Known tills|First noun, second, third|
|---|---:|---:|---:|---|
|campus-meals|24|24|1|Dining Hall, Canteen, Servery|
|campus-cafe|15|22|1|Coffee Stop, Study Cafe, Snack Bar|
|pizza|5|5|5|Pizza, Slice House, Pie Shop|
|tea-and-dessert|18|18|18|Tea House, Dessert Bar, Sweet Shop|
|cafe-and-pub|8|8|3|Public House, Cafe, Taproom|
|burgers-and-chicken|15|17|14|Grill, Fry House, Sandwich Bar|
|wraps-and-curry|15|15|15|Kitchen, Wrap House, Curry House|
|noodles-and-hot-pot|18|18|18|Noodle House, Hot Pot, Dumpling Room|
|japanese-and-korean|13|13|13|Rice Bowl, Sushi Counter, Table|
|groceries|11|13|8|Market, Corner Store, Pantry|
|health-and-beauty|14|14|no menu|Care Clinic, Wellness, Studio|
|shops-and-repairs|12|12|no menu|Trading Post, Outfitters, Workshop|
|culture-and-clubs|9|9|no menu|Hall, Society, Gallery|
|offices-and-buildings|27|28|no menu|Works, Partners, House|
|bank|1|1|no menu|fixed name|
|Total|205|217|96||

The ten food trades have 142 operators. Of these, 96 print live prices and 46 print "Prices at the counter".

The membership below is the authored input to the build script. Names only find the directory row. A directory line that no row names goes to offices-and-buildings and is printed as a build warning.

- **campus-meals:** Servery, Grebel Dining Hall (Caf), Smarty Pants, The Bomber, Wok Stop, Chaska, Rolltation, Teriyaki Experience, Chef and the Farmer: Smokehouse, Quesada Burritos & Tacos, Shawarma Hub, Pizza Pizza, Masala - Flavours of India, Brubakers Food Court, Flock Stop, Doug Letson Community Centre, Watson's Eatery, Renison Cafeteria, UW Food Services Administration, Village 1 - Mudie’s, REVelation - Ron Eydt Village, South Side Marketplace, The Market, Graduate House.
- **campus-cafe:** Ev3rgreen Café, Math C&D, CEIT Café, the six Tim Hortons lines, Jugo Juice - SLC, Browsers Café, Funcken Café, the two Starbucks lines, Warriors Fuel, ML’s Diner, ES Coffee Shop, SciSoc C&D, the two EngSoc C&D lines, ASU Tuck Shop, Liquid Assets Café.
- **pizza:** Pizza Depot, Popular Pizza, Campus Pizza, Pizza Nova, Red Swan Pizza.
- **tea-and-dessert:** Machi Machi, Dairy Queen Grill & Chill, Yi Fang Taiwan Fruit Tea, Indian Sweet Master, Heytea, Hooland Cafe, Now Tea, BerryBir & Beans, Gong Cha, Tsujiri, O.Hime Bakery, Souper Hot Pot & Tea, D Spot Dessert Cafe, Chungchun, Hero Tea, Sweet Dreams Teashop, The Bingsu Café, The Alley.
- **cafe-and-pub:** Huether Hotel, Park Inn Concession, The Cooperage, Sole, loop, Molly Bloom’s Irish Pub, Williams Fresh Cafe, Mel’s Diner.
- **burgers-and-chicken:** the three Subway lines, bb.q Chicken Village, Popeyes Louisiana Kitchen, Zacks, Banh Mi Saigon, Gladiator Burger, Bowl’d Up & Sliders Shack, Top Chicken, Roosters Fried Chicken & More, Aunty’s Kitchen & Cluck Clucks, Slap Burgers, Baba Chicken Grill, iPotato, Harvey's, Burger King.
- **wraps-and-curry:** Shawarma Royale, Tahini’s, Naija Jollof, Kabob Place, Manna’s Food Express, Tandoori Zaika, Kismet Restaurant, Fresh Burrito, Rani Chettinad, Lazeez Shawarma, Farah Foods, Agha Turkish Cuisine, Shawerma Plus, Kabob Shack, Kabob Hut.
- **noodles-and-hot-pot:** Hou Kee Chinese Bistro, The Redbox, Kuroki Shabu Shabu, Zhangliang Spicy Hotpot, Qing Shu Hot Pot, Xiang Hotpot, Home Garden, Yummy Chongqing, Mom’s Pan-Fried Bun, Dine Stination, Yunshang Rice Noodle & Yang’s Braised Chicken Rice, Fantastic Wok!, Phở Anh Vũ, Hakka Nation, Gol’s Lanzhou Noodle, Mizu Restaurant, iPho Vietnamese Cuisine, Ye House.
- **japanese-and-korean:** Izna Poke Plus, Myung Ga Korean Restaurant, Ken Sushi House, LooBapBap, Poketopia, Nuri Village, Shinwa Asian Cuisine, Seoul Soul, Sowon, Onnuri, Momoya Japanese Restaurant, Brown Donkatsu, Asakusa.
- **groceries:** 7 Star Convenience, the two Shell lines, In and Out Convenience, Lester Convenience, Temi’s Afro Mart, T&T Supermarket, University Convenience, the two Pharmasave lines, Campus Convenience, Waterloo Central Supermarket, Growers Retail.
- **health-and-beauty:** Waterloo Eye Institute, Serona Centre, Waterloo Park Dental, SHORE Centre, Skin 101 Medical Spa, Truwell Medical Services, Premier Optical, Icon Dental Clinic, City Style Salon & Barber Shop, University Vision Centre, Popeye’s Supplements, Akkila Dental Clinic, Waterloo Walk-in Clinic, Pedi N Nails.
- **shops-and-repairs:** Ford, Valley Blades, YouPackWeStore, Quality Auto Repair, U-Haul Neighborhood Dealer, UniClaw, PPX Reasoning Cave, The UPS Store, University Wireless, WEVE Waterloo, Michaels, Vivian Lee Boutique.
- **culture-and-clubs:** CIGI Campus, Canadian Clay and Glass Gallery, Grist Mill, KW Granite Club, Waterloo Potters' Workshop, Waterloo Tennis Club, Delta Waterloo, Waterloo Public Library - Main, KW Switchboard.
- **offices-and-buildings:** the remaining 28 lines except the bank, including the two OpenText lines.

These rows are controls. If the build script gives another alias, its sorting or grouping is wrong.

|g|Alias|Directory key|Phone|Till classes|
|---:|---|---|---|---|
|31|Flaxen Hall|block 43251385|548-016-3447|none|
|57|Paddock Grill|three branches|226-007-6338, 226-091-0039, 226-074-3740|drink, meal|
|94|Laurel Ledger Bank|shop 150152313|548-082-2930|none|
|102|Firefly Pizza|shop 2100131001|226-091-7958|pizza, snack|
|140|Thistle Kitchen|shop 39606003|226-070-4145|meal|
|144|Alderbank Grill|shop 39606010|548-071-2064|bowl, meal|
|152|Bridgeway Noodle House|shop 39606021|226-073-5821|bowl|

The total is 205 operators + portal 1 + city sites 2 + course site 1 + news sites 2 + listings 1 + Millwright 1 + personal sites 4 = 217 sites. The directory's 217 lines are a coincidence.

Kitchener has its city site, events, credit union and share of the Lantern, but no businesses in the phone directory yet. When it gains lines there, each needs only a trade row, with no code change.

## Art direction

This item adds no model, texture or world object, so it uses no triangles, draw calls or texture memory. It shows only text and buttons in the existing panels, with the `ui-framework` type, colours and spacing.

Sites differ by wording and order, not by decoration. No logo, photo, emoji or coloured banner is added, and nothing imitates a real page design. Text size, contrast, margins and button height must match the existing Listings page in the same handset.

## Milestones

```json
[
  {
    "title": "Page service, portal and network rules",
    "goal": "Add the Web choice, the page service with snapshots and Back, the split carrier request, the not-opened page, the walk.webQA probe, the generated name catalogue, and the Townline portal with Near you listing named businesses by distance. Links to sites of later milestones open a free page that says the site is not open yet."
  },
  {
    "title": "Business sites with menus, prices, hours and map pins",
    "goal": "Give all 205 operators a site under the alias rule, with phone number, place, opening line, menu or services, live till prices and Show on map through Hud.pinAt."
  },
  {
    "title": "City, course and news sites with reminders",
    "goal": "Build both city sites, the course site and both news sites from the calendar, weather, timetable and economy, with Pay what you owe and saved event reminders."
  },
  {
    "title": "Listings, banks and personal sites",
    "goal": "Add the listings site, two bank sites and four personal sites, with the daily guestbook, vote and review entries saved across a reload."
  },
  {
    "title": "Replacement hooks and full coverage",
    "goal": "Finish register, present and provide with late-result and removal rules, confirm all 217 sites open and offer something to do, and meet the page-opening budget."
  }
]
```

## Acceptance checks

None of these checks has been run. Expected numbers come from the current code and data, or are chosen limits.

**Common setup.** Run the game on Ralph from the loopback server with `?qa`, in Chrome with Metal, at 960 by 540 pixels, scale 1, touch enabled. Follow `tools/things/phone-network-and-numbers/check.mjs`: seed `Math.random` with 12345 using its generator, fix `Date.now` at 2026-09-17T21:03:00Z, which is Thursday 17:03 in Toronto, answer `/conditions` with `{clock:<that instant in milliseconds>,report:null}`, and store the sky as Clear without a minute. Use a new save: $45.00 in cash, no job, no custody and a full, unplugged phone. Wait for `walk.things.ready`, the page's `ready` class and a loading opacity of 0, then freeze the game with `walk.residents.pin()`. After each `walk.go`, set the chase distance to 2.7 m, place the camera at the given yaw and pitch, and call `walk.update(0,true)` and `walk.render()`.

Move time only with `walk.phoneQA.advanceTo(milliseconds)`, require a receipt with the status `complete`, and then call `walk.step(1/60)`. This moves the real game clock, forward only. Do not use `walk.clockQA.pin`, which changes the displayed time but not `game-clock.now()`. Choose buttons by `data-control`. Read data use as the difference in the carrier's `plan().used`.

The checks use a probe, `walk.webQA`, which does not exist today. Milestone 1 delivers it, present only with `?qa` on the loopback server, like `walk.weatherQA`. Capture-harness adapters cannot be used, because they register only in a page that the harness opened. It has these parts:

- `read()`: the current address, snapshot count, site list, reminders, subscription count and last 50 opening times. Milestone 1.
- `laptop()`: the player's own bought laptop. It calls `walk.city.state.money.adjust(9500)`, then the existing `arrange` and `settle` from `src/device-market.ts` for the model `fold` with the seller at `walk.city.stops[1]`. The laptop costs $50.00, so cash is $45.00 again. Milestone 1.
- `fixture(source,value)`: replaces this item's own reading of the weather or the timetable, and never the source service. Milestone 3.
- `cancel(id)`: calls the live calendar's `register('web-check',1,[change])`, where the change is `{id,expected:row.revision,action:'cancel',reason:'test',source:'https://example.com/'}`. The calendar saves this, so each use needs a new save. Milestone 3.
- `site(definition)` and `source(kind,value)`: call the public `register` and `provide` as a test owner. Milestone 5.

**Poses.** Coordinates are metres east and south. The recording camera for wide views is set by the check and does not follow the player.

- **L**, open ground: `walk.go(461.62,-688.55,-.32,.17)`, with a chase distance of 2.7 m. Wide camera at (459, 15.22875, -685), looking at (462.8, 12.42875, -689.15), with a 72° field of view.
- **D**, plaza by shop 39606010: `walk.go(376.5,-244.87,-1.1088,.16)`. Wide camera at (369, 12, -242), looking at (379, 10, -244), with a 76° field of view.
- **T**, tunnel at level 0 of E2 with no signal: load E2 level 0, then place the player at (91.528847, -52.766168), height 1.157268, yaw 0.463022251, pitch 0.14. Wide camera at (93.026327, 3.307268, -51.669558) looking at the player, with a 78° field of view.

1. **Milestone 1, normal view.** At D, press P and choose Web, then Near you. The portal has eight choices ending in Back and shows `townline.loo`. Near you lists Alderbank Grill, Hazelnut Kitchen, Birchgate Noodle House, Wickerwork Grill, Bluebird Tea House and Bramble Care Clinic in that order. Their computed distances are 11.09, 18.74, 28.81, 29.22, 30.55 and 31.46 m, so the page shows 11, 19, 29, 29, 31 and 31 m, each within 1 m. Data used is 2,560,000 + 1,770,000 = 4,330,000 bytes.
2. **Milestone 1, wide view.** At D with the portal open, capture the wide camera. The player stands on the plaza, the panel lies wholly inside the frame, no button text is cut sideways, every button can be reached by scrolling, and the world outside the panel matches a capture with the phone's Listings page open.
3. **Milestone 1, Back.** From check 1, choose Back twice. The portal returns first and the phone home second. Data used stays 4,330,000 bytes. Then choose Web and Near you again. Data used becomes 8,660,000 bytes.
4. **Milestone 1, edge case.** At D, open the portal, close the phone, move the player to T and wait until the carrier's status reads 0 bars. Open the phone and choose Web. The not-opened page shows `townline.loo`, "No service", Try again, Saved copy and Back. Data used is unchanged. Saved copy shows the portal with "Saved copy from 17:03". Try again shows the not-opened page again. Capture the wide camera at T with the not-opened page visible.
5. **Milestone 1, data limit.** At L with a new save, call `walk.phoneQA.usage('web-limit',2997440001)`, which must return true and leaves 3,000,000,000 − 2,997,440,001 = 2,559,999 bytes. Choose Web. The not-opened page gives the "Data exhausted" reason and the used total is unchanged. With another new save and 2,997,440,000 bytes used, exactly 2,560,000 remain. The portal opens and 0 remain.
6. **Milestone 1, computer.** Give the player the bought laptop with the probe's `laptop()`. At L open the phone, choose Laptop, then Web, then Near you. Both pages open and data used changes by 0 bytes. The first three names are Millrace Tea House, Moonrise Kitchen and Mulberry Market, at 68, 69 and 72 m, each within 1 m.
7. **Milestone 1, unchanged behaviour.** Compare the phone home's `data-control` list with a build from before this item. It is identical except for one added final entry, Web. Call the old `remote()` once at L and once at T. It returns true with 1,024 bytes used, and then false with the same notice as before.
8. **Milestone 2, normal view.** At D, open Web, Near you, Alderbank Grill. The page shows `alderbank-grill.loo`, 548-071-2064 and "Open until 03:00". Choose Menu. It lists exactly Crispy chicken plate $11.00 and Chicken and rice bowl $12.00. Data used from the start is 2 × 2,560,000 + 2 × 1,770,000 = 8,660,000 bytes.
9. **Milestone 2, price at the till.** After check 8, close the phone, unfreeze the game and buy the bowl at that shop's bowl till, at (384.322, -245.796). Cash goes from $45.00 to $33.00, because 45 − 12 = 33.
10. **Milestone 2, opening boundary.** In one run, advance the clock to 02:59, 03:00, 10:59 and 11:00 on 18 September 2026, Toronto time (06:59, 07:00, 14:59 and 15:00 UTC), in that order. At each, load the Alderbank Grill page again from Near you, because Back shows the old snapshot. It prints open until 03:00, closed, closed, and open until 03:00.
11. **Milestone 2, map pin and wide view.** At D, choose Show on map on the Alderbank Grill page. The phone closes, the map opens, and one pin appears within 25 m of (387.591, -245.084), as the map reports its own landing offset. The Travel button is visible. Capture the full map. Closing the map clears the pin as today. Then open the map and call `walk.hud.dropPin` with the client coordinates of the same point, as unrounded fractions, by reversing the conversion in `src/hud.ts`. The pin's text is the same and its position differs by at most 0.01% of the map's width.
12. **Milestone 2, edge case.** Open Paddock Grill. Branches lists three numbers: 226-007-6338, 226-091-0039 and 226-074-3740. The menu lists Crispy chicken plate $11.00 and Cold bottle $2.00. Open the site for the directory line "Wok Stop". Its menu has six dishes, no dollar sign and "Prices at the counter", and its first page says "Hours not posted online".
13. **Milestone 2, catalogue test.** Run the build script twice. The output is byte-identical. It has 205 names, 205 addresses, the trade counts in Coverage and the seven control rows. No name or address contains a directory name of a shop, food counter or building as whole words. A person reads the fixed page text for the same fault, because names such as "loop" match ordinary words. Add one fake line to a copy of the directory. All 205 names stay the same.
14. **Milestone 3, normal view.** At D, open Web, City and campus, Waterloo City Desk, City events. The four pages have 6, 6, 6 and 5 events, 23 in total, and all labels differ. The first event, at the arena, offers Show on map. The second, at the alumni field, prints "Not on the map yet". The Kitchener list has 5 events on one page, including Kitchener Market on Saturday 19 September from 07:00 to 14:00. Parking on the Waterloo site prints $42.00, $42.00, $84.00 and $420.00.
15. **Milestone 3, news.** Open The Grand River Lantern. It has 16 stories in pages of 6, 6 and 4: the weather and the 15 public sessions of the next 48 hours, with none ended in the last 24 hours. The first event is Thursday at 19:00. The Goose Quill has 8 stories in pages of 6 and 2. No story names the player.
16. **Milestone 3, reminder and wide view.** At L, set a reminder on the event that opens on 17 September at 19:00. It opens 117 minutes after 17:03, so the choice is offered, and it is due at 18:00. Close the phone and advance the clock to 17:59. No notice appears after one step. Advance to 18:00. One notice says it starts in 60 minutes. Capture it with the wide camera. Advance to 18:01. No second notice appears, and the probe lists no reminder.
17. **Milestone 3, reminder edge cases.** Repeat check 16 five times, each from a new save. First, advance to 17:30, call `walk.things.flush()` and reload the page without resetting the save. The clock resumes from its own save, and the notice still appears once at 18:00. Second, advance straight to 19:01. No notice appears and the reminder is gone. Third, open the phone before advancing to 18:00. The notice appears after the phone closes. Fourth, call the probe's `cancel(id)` for that session. One cancelled notice appears. Fifth, set no reminder and advance to 18:00 exactly. A newly loaded event page for that session offers no reminder.
18. **Milestone 3, debt.** At L, call `walk.city.state.money.issue('web-check',2000)`, so the player owes $20.00. Open Pay what you owe and choose Pay. Cash is 45 − 20 = $25.00 and the debt is $0.00. From a new save, issue 8,000 cents in the same way for an $80.00 debt. Pay leaves $0.00 in cash and 80 − 45 = $35.00 owed, and the page then offers no Pay choice.
19. **Milestone 3, courses.** With the real service, Course Shelf says the timetable is not published and My courses opens the existing course page. With a probe timetable fixture of `ready:true` and one section with a cap of 96 and a total of 79, the section page prints "79 of 96 places taken".
20. **Milestone 4, normal view.** At L, open each of the four personal sites and take its action. Each second page shows the entry with 17 September 2026. Opening the site again the same day offers no second entry, except for Check again. Call `walk.things.flush()` and reload the game. The entries remain. Advance the clock to 00:00 Toronto time on 18 September (04:00 UTC). A new entry is offered.
21. **Milestone 4, umbrella edge case.** Using the probe's weather fixture, set rain and snow strength to 0 and 0, 0.6 and 0, 0 and 0.6, then 0.6 and 0.6. The answers are "No. Enjoy it.", "Yes. Bring the big one.", "No. That is a hat problem." and "Yes. Bring the big one."
22. **Milestone 4, listings, banks and wide view.** At D, open Curbside Finds and choose Used phones. The existing used-phones page opens and that press uses exactly 1,024 bytes. Repeat with 1,023 bytes left on the plan, set with `walk.phoneQA.usage` after Curbside Finds has opened. The not-opened page appears and no data is used. Laurel Ledger Bank shows 548-082-2930 and says that online sign-in is not available. No bank page shows $45.00. Capture the bank page with D's wide camera. It meets the panel conditions of check 2.
23. **Milestone 5, every site.** At L on the laptop, visit all 217 addresses from the probe's list by a fixed script. Each opens without an error, has 1 to 9 choices, ends in Back and has at least one other choice. No body before More exceeds twelve lines after the address. Capture Alderbank Grill, one site from each other section and the longest title with the normal camera, and one page with L's wide camera. No text is cut or overlaps.
24. **Milestone 5, replacement and late results.** On the phone at L, use the probe's `site` to register a test owner on `curbside.loo` whose page resolves on command. Open it. Loading appears with Back. Choose Back, then resolve the page. The screen does not change and data used does not change. Open it again and resolve it. The page appears and 2,560,000 bytes are used. Open it again and never resolve it. After 479 calls of `walk.step(1/60)` it still says Loading, and by call 482, just over 8 seconds, the not-opened page appears. Remove the owner. Curbside Finds is the built-in page again. A second owner for an address already taken by the test owner is refused.
25. **Milestone 5, providers and restart.** Provide a quote of 500 cents for a bowl at shop 39606010. The Alderbank Grill menu prints $5.00 for it. Remove the provider and open the menu again. It prints $12.00. Providing an unknown kind logs one error and changes nothing. With one reminder set and a page open, call `walk.things.stop()` and then `await walk.things.restart()`, which stop and start every feature. There is one Web choice, one calendar subscription from this item and no page error, and the saved reminder is unchanged.
26. **Milestone 5, performance.** In an ordinary page, not one opened by the capture harness, at D with a new save, unfreeze the game, open and close the portal once to warm up, and then open Near you, a business page and a menu in turn for 50 opens, waiting for each to be visible. The probe measures from the click handler to the end of `show` with `performance.now()`. The median is at most 4 ms and the maximum at most 8 ms. Then record 600 frames at D with the phone closed, in this build and the one before this item. The medians differ by at most 0.1 ms.

## Out of scope

- Address bar, forward, lasting history, bookmarks and richer pages: `web-browser-and-sites`. Search: `search-engine`.
- Business designs, catalogues and photos: `business-websites`. Ordering: `online-orders` and `online-shopping`.
- Real hours: `business-hours-and-staffing`. Public names on signs and maps: `commercial-unit-tenancy`.
- Permits and problem reports: `city-services-portal`. Coursework: `course-portal`. Publishing the timetable: `uw-course-timetable`.
- Crime, crash and council news: `news-outlets` and `local-news-outlet`.
- Other used goods: `classifieds-and-marketplace` and `marketplace-service`. Homes: `rental-listings-site`. Jobs: `co-op-job-portal`.
- Accounts and cards: `banking-and-cards` and `phone-banking-app`. Residents' pages: `resident-home-pages`.
- Routes to a pin: `waypoints-and-gps-route`. Tickets and registration: `tickets-and-venue-entry` and `recreation-registration-site`.
- Phone plans, signal and numbers: `phone-network-and-numbers`.
