# Search engine

## Summary

Gander is the home page of the in-game internet, at the address `gander.loo`. The player types a few letters and gets places, sites, news, events and public profiles from the real game data of Waterloo and Kitchener, in a sensible order. A place result opens a page with its hours for the week, whether it is open now, its phone number and a small street map, and one press can call it or pin it. A button called "Take a gander" opens a random site. Nothing in the results is invented: every row leads to something that exists in the world, and people who chose not to be listed never appear.

## References

I read these on 24 December 2026. I could not run the game or play video on this computer. Counts described as "from my prototype" come from a script that read this folder's data, called the real clock, landmark, calendar and phone directory code in Node, and applied the rules below. It was rebuilt from this text during the code check, so a builder can reproduce it. Values marked "chosen" are my own and need confirmation in the running game. Nothing in this item is built, and no acceptance check has been run.

- [Game direction](../direction.md) sets the GTA V benchmark, our own names and art, both cities, and no artificial help buttons.
- [GTA Wiki, Eyefind](https://gta.wiki/w/EyeFind), last edited 3 December 2026. The GTA V home page shows the player's location and weather, a search field, categories and a button to random sites. Its maps can be seen but not used. Take the home page, and make the map useful.
- [Grand Theft Wiki, Eyefind](https://www.grandtheftwiki.com/Eyefind), last edited 20 April 2014. In GTA IV the news link reports what the player did, and a mistyped address lands on the search page. Take both.
- [Google, how local results are ranked](https://support.google.com/business/answer/7091?hl=en), copyright 2026. Local order comes from relevance, distance and prominence, and nobody can pay for a better place. Take the three parts and the rule.
- [Algolia, typo tolerance](https://www.algolia.com/doc/guides/managing-results/optimize-search-results/typo-tolerance/in-depth/configuring-typo-tolerance), undated. One typo is accepted from 4 letters and two from 8. Take both lengths.
- [Lucene BM25](https://lucene.apache.org/core/10_4_0/core/org/apache/lucene/search/similarities/BM25Similarity.html), version 10.4.0. Considered and rejected. Our records are mostly short names, and a score in steps can be checked by hand.
- [W3C combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/). Down moves into the suggestions, Enter accepts, Escape closes, and focus stays in the field. Take all four.
- [Baymard on autocomplete](https://baymard.com/blog/autocomplete-design), read as a search extract only. It advises 4 to 8 suggestions on a phone and at most 10 on a desktop. Take 6 and 8.
- [University of Waterloo, WatIAM privacy](https://uwaterloo.ca/watiam/privacy), copyright 2026, and [Campus directory](https://uwaterloo.atlassian.net/wiki/spaces/ISTSERV/pages/42595025092/Campus+directory), updated 8 December 2021. People can hide themselves, and birth dates and ID numbers are never published. Take both for profiles.
- [IANA list of top-level domains](https://data.iana.org/TLD/tlds-alpha-by-domain.txt), version 2026122400. `.loo` is not a real domain ending, so our addresses cannot point at a real site.
- [OpenStreetMap](https://www.openstreetmap.org/copyright), through an Overpass count on data of 24 December 2026. The box from 43.38, −80.62 to 43.53, −80.38 holds 9,600 road ways. Use it for the small street maps, with its credit.
- GTA V phone crop, 3 March 2024, 20 frames per second, counted by [phone-shell](phone-shell.md) and [phone-in-hand](phone-in-hand.md). A screen is replaced within one 50 ms frame with no blank frame between. Take that for changing pages.
- Project sources: the specs and code for [landmark-register](landmark-register.md), [campus-building-registry](campus-building-registry.md), [events-calendar](events-calendar.md), [phone-network-and-numbers](phone-network-and-numbers.md), [map-icon-set](map-icon-set.md), [ui-framework](ui-framework.md) and [phone-contacts-and-call-screen](phone-contacts-and-call-screen.md). web-browser-and-sites, in-game-web, phone-shell, laptop-desktop-shell, business-hours-and-staffing, city-map-data, waypoints-and-gps-route and the Contacts app are not in `src/things` today. The first is this item's dependency and must be installed before milestone 1. This spec states what it needs from it.

## Player experience

I am standing in the Arts Quad at noon and I want pizza. I open the browser on my phone. Gander is already there: a goose, one search field, a line saying "Waterloo · Thu Sep 17 · 12:00 p.m." with the weather, and three things happening soon. I type "piz". The suggestions change with each letter. I press Enter and the results are there in the next frame. Pizza Nova is first, 520 m northeast and open until 10:00 p.m. Campus Pizza is second and closer, and stays open until five in the morning. I open Pizza Nova, see where it is on a small street map, and press "Show on map". The phone closes and the map opens with a pin by the door, ready for the map's own "Travel" button.

After ten at night the same search puts Campus Pizza first, because Pizza Nova has closed. If I type "libary", Gander shows results for "library" and tells me so. If I search "Kitchener Market" on a Thursday, it says "Closed · opens Saturday 7:00 a.m.", which is true.

Later I search a name I heard at a party. If that person has a public page, I find it. If not, I get "No results", the same answer as for a name that belongs to nobody.

A bad version gives the same ten links for any query, lists the pages of the search site instead of the city, shows a business with no hours, makes me wait behind a fake loading bar, or lists every resident with home and phone number.

## Behaviour and numbers

### Name and home page

The product is called Gander, from "take a gander" and from the geese of Waterloo. One web search found no search engine with that name. The browser opens `gander.loo` as its home page. An address that no site owns also lands here, as a search for the typed words with the line "No site at that address".

The home page contains, from the top:

1. The goose mark and the name.
2. The search field, with the placeholder "Search Waterloo and Kitchener".
3. One line with the city the player is in, the date, the time and the weather from the live weather state. Update it when the game minute changes. `waterloo.value.celsius` always holds a number, but it is a made-up default, such as 19 for Clear, unless `reported` or `simulated` is true. Show the sky word always and the temperature only when one of those is true.
4. Eight category buttons, of which milestone 1 shows the first six: Food, Coffee, Groceries, Pharmacies, Libraries, ION stations, Events and All sites. The first six run the queries "restaurant", "coffee", "grocery", "pharmacy", "library" and "ion station". Events opens the News & events tab. All sites lists every registered site from A to Z.
5. "Happening soon": the next three public events by start time, at most one from each series, with ties broken by ID. When a news outlet is registered, its two newest stories come first and one event remains.
6. "Take a gander", which opens a random site.

There are no advertisements and no paid results. A later advertising item may add a strip under the results marked "Ad", but it may never change the order.

"Take a gander" picks from every registered site except Gander, `about:` pages and sites marked `unlisted`. For press number n since the save began, take the site with the lowest FNV-1a hash of `gander/random/` + n + `/` + address, after removing the last five sites opened this way. If five or fewer sites exist, remove only the last one. Never use `Math.random`. The capture harness replaces it with one seeded sequence for the whole game, so an extra call would change every other recording. With no other site registered, the button is not shown.

### What can be found

The index holds five kinds of record.

| Kind | Source today | Count in this folder |
|---|---|---|
| Place | landmark-register, campus shops and food points, campus-building-registry | 2,639 |
| Site and site page | the browser's site registry | 0 until sites exist |
| News story | the news outlet's site | 0 until an outlet exists |
| Event | events-calendar, public rows of 2026 and 2027 | 1,224 |
| Person | population.json, only people who are listed | 769 |

A place comes from up to three files, so join them. A campus shop joins a landmark record on the same map block when the words of one name contain all the words of the other, ignoring "and" and "the". Otherwise it joins a record with the same name or alias within 150 m. A food point uses the 150 m rule. A campus place uses the same rule at 300 m, because its anchor may be the middle of a long building. A name on either side may match an alias on the other. All three distances are chosen. Only campus rows of kind `building` or `outdoor` that are open or under construction become places: 356 of the 404. The other 48 are 13 excluded rows, 10 groups and 25 parts. The name and code of a group become aliases of each building in it, and those of a part become aliases of its building, so "V1" and "UWP" find something.

My prototype started from 2,185 landmark records, joined 70 shops and added 56, added all 45 food points, and joined 3 campus places and added 353. That gives 2,185 + 56 + 45 + 353 = 2,639, and every one has a position.

The position of a place is the `main` entrance point of its landmark record, else the middle of the shop's outline, the food point or the campus anchor. Most landmark entrances are inferred, so this point can lie in or against a wall. It is good for distances but not for standing.

The category of a place is its landmark category plus, for a campus shop, the icon key in the `tenants` table of `src/things/map-icon-set/campus.ts`. The map-icon-set service does not publish that table, so the build tool reads it through the exported `entrances(blocks)`. Another 355 places have no category today. Call them "Campus building", "Outdoor area", "Shop" or "Food counter" by their source.

The build tool gives Dana Porter Arts Library and the William G. Davis Computer Research Centre the extra category "library", because both hold a university library and the source rows do not say so. Keep this short table in the tool, with a source link for each line.

### Reading a query

Trim the query and cut it at 64 characters. Apply NFKD, remove combining marks, lower the case, drop apostrophes and full stops, turn "&" into "and", and split at every other character that is not a letter or a digit. Expand the street words that landmark-register expands: st, rd, ave, dr, blvd, n, s, e, w, ne, se, sw and nw. Treat names and addresses the same way. The register keeps its own word table private, so copy the thirteen pairs and test them against `landmarks.search`.

Then remove intent words, repeating until none is left:

- "near me" or "nearby" at the end, and "nearest" or "closest" at either end, mean near. Only places are searched, and prominence is 0.
- "open now" at the end keeps only places known to be open.
- "hours", "phone", "number", "menu", "directions", "address", "map" or "website" at the end is dropped when another word remains. So "nuri village hours" finds Nuri Village.

Drop "the", "and", "of" and "at" unless nothing else remains. Give each name and alias a second form with those words dropped, or "The Works" cannot equal its own query.

If the whole remaining query is a category word, also match by category. Take the categories described above. For a synonym, also search with the first word of its line and keep the better score, so "bibliothèque" finds what "library" finds. The lines, in both languages, are coffee, cafe and coffee shop; tea and bubble tea; pizza; burger; restaurant, restaurants and food, for every meal category; grocery, supermarket and épicerie; pharmacy, drugstore and pharmacie; library and bibliothèque; clinic, doctor and walk-in clinic; dentist and dentiste; hospital and hôpital; bar and pub; hotel; mall; movies and theatre, for theatres; ION, station and ion station, for platforms; church and mosque, for worship; school; bakery; clothes; convenience store; optician; police and fire station, for response.

### Spelling

A word is known if it is in any name, alias, address or category word, or begins one of them. All 56 first names in the population are also known words, whether or not anyone with that name is listed. Leave known words, words with a digit and words under 4 letters alone.

Correct any other word to the known word with the smallest number of edits, where an edit adds, removes or changes a letter or swaps two neighbours. Allow 1 edit from 4 letters and 2 from 8. The first letter must match. Break ties by how many records contain the word, then alphabetically. Then search once with the corrected words and show "Showing results for library" above them, with a link "Search for libary instead".

"libary" becomes "library" and "blackbery" becomes "blackberry". "farmacy" stays as typed, because its first letter differs, and gives no results. "nora" stays because it is a name.

### Ranking

Each record gets a text score from the best line that applies. A record with no line does not appear.

| Text match | Score |
|---|---|
| A name or alias equals the query | 100, or 85 if the whole query is a category word |
| The query starts with a number, has two or more words and equals the address | 90 |
| A name or alias starts with all the query words in order | 85 |
| The record is in the category that was typed | 80 |
| Every query word is a word in one name or alias | 75 |
| As above, but the last word, of 2 letters or more, only begins a word | 65 |
| Every query word is in the name, address, city or category, and at least one is in the name, city or category | 55 |
| Every query word is in those fields, all of them in the address | 40 |

A site uses its address as an alias. A story uses its headline as the name and its text at 40. A person matches only by the first two lines, by name start, or by a beginning of 2 or more letters. "kitchen" must not list everyone who works in one. A query that is only a city name gives 55 to every place there and 40 to its campus places, unless a name equals it.

Then add:

- **Distance**, for places: 20 ÷ (1 + d), with d in kilometres in a straight line. That is 20.00 at 0, 10.00 at 1 km, 3.33 at 5 km and 1.60 at 11.5 km.
- **Prominence**, for places: 10 for a landmark record whose own ID is also the `item` of one of its `mentions`, 176 today, and for campus buildings with a code, 3 for other campus places, 0 for the rest. A site's own front page gets 10. A person the player has met gets 10.
- **Open now**: 6 for a place that `landmarks.availability` calls open, only for a category or "near" query.
- **Time**, for events: 8 ÷ (1 + w), with w the weeks until it starts and 0 once it has started. An event that has ended is removed.
- **Freshness**, for news: 20 × 2^(−a ÷ 2), with a the age in days. That is 20.00 when published, 10.00 after 2 days and 0.63 after 10. A story whose publishing time is in the future is not indexed.

Sort by score, highest first, then by ID in plain character order. The largest possible score is 100 + 20 + 10 = 130. A place 12 km away with exactly the typed name still has at least 100 + 20 ÷ 13 = 101.54. A place that only starts with the typed words needs 16.54 points of distance and prominence to pass it, so it must be within 209 m of the player, or prominent and within about 2 km. That is right for a short word, and the coverage test below shows that full names still come first or second.

All these weights are chosen. I set them by looking at the results of about 50 queries in the prototype. Keep them in one table in `src/things/search-engine/rank.ts`.

Results at pose Q at noon on Thursday 17 September 2026, from my prototype. Event rows need milestone 3:

| Query | First results with score |
|---|---|
| pizza | Pizza Nova 104.18, Campus Pizza 100.26, Pizza Pizza 98.93, Pizza Depot 97.16, Red Swan Pizza 96.53 |
| library | Dana Porter 108.16, Laurier Library 105.97, Davis Centre 104.58, Waterloo Public Library - Main 104.30 |
| subway | one block of 11 locations, the nearest at 421 m, 114.07 |
| kitchener market | the market 113.20, its ION station 113.18, the next market day 106.37 |
| 300 king street east | the market 103.20, the next market day 96.37 |
| coffee open now | Williams Fresh Cafe 100.34, Coffee Culture 94.91 |
| dc | Davis Centre 124.58, Tim Hortons - DC 89.71 |
| ray | one block of 18 people |
| nora | nothing |

Pizza Nova is worked out as 85 + 20 ÷ 1.518 + 0 + 6 = 85 + 13.18 + 6 = 104.18.

### Results page

Merge records of the same kind with the same normalised name into one block. Never merge an ION platform with anything else. A block shows its best record. Under it a line such as "All 11 locations" opens the list, nearest first. For people the line is "People named Ray (18)", and for a series "67 dates".

Tabs are All, Places, News & events and People, with counts of blocks. All contains every kind, and sites appear only there and under All sites. Show 10 blocks, and "More results" adds 10 up to 100. After that the page says "Add a word to narrow this down".

A place block has the category icon, the name, the address, the distance and direction, and the open state. A site has its name, address and one line of its own description. A story has headline, outlet and age. An event has name, venue and start. A person has first name and occupation. Bold the matched words in the name.

Distances round to 10 m below 995 m and to 0.1 km from there. Below 20 m say "Here". Directions use the eight compass names, each 45° wide. So 421 m is "420 m northeast", and 5,243 m is "5.2 km southeast".

Fix the player's position and the order when the query is submitted. Update the open state each game minute without reordering, so that a row never moves under the finger.

The framework's 1 to 9 keys click the first nine buttons that lie inside a `div` in the panel. So put result buttons in the only `div`, and use `header`, `nav` and `form` for the rest.

### Suggestions

From the first letter, show up to 6 suggestions on a phone and 8 on a laptop. First come up to 2 of the player's earlier queries that begin with the text, then the category words that begin with it, then names from the ranking above, each text once. One letter gives only earlier queries and category words. Update in the same frame as the input event. There is no added delay anywhere: results replace the page in place, as the counted GTA V phone does.

Down and Up move through the suggestions and wrap. Enter searches the selected text, or the typed text if none is selected. Escape closes the list. A second Escape does what it does everywhere in the phone, which is to close the phone, and the typed text is there on return. The browser's Back button is a separate control. All letters and digits, including P and M, are typed literally while the field has focus. The phone's 1 to 9 shortcuts work on results only when the field does not have focus.

These keys do not reach the field today. While a panel is open, `ui-framework` stops every key event in the capture phase, before the field sees it, and Escape closes the whole phone. Typing still works, because the default action still fires `input`. So the field is an `<input>` in a `<form>`: read text from `input` and Enter from `submit`, never from `keydown`. Arrow keys and Escape need the small hook listed under Changes to existing code.

Keep the last 8 different queries. An empty field with focus shows them, with "Clear" at the end.

### Place page

Show in this order: name, category, address with city, distance and direction, open state, actions, map, hours for the week, "Upcoming here" with up to three events at the same landmark, and the source line. An alias that differs from the name appears as "Also called".

| Situation | Text |
|---|---|
| Open, closes in more than 60 min | Open · closes 10:00 p.m. |
| Open, closes in 60 min or less | Closing soon · 10:00 p.m. |
| Open for all 1,440 min on all seven days | Open 24 hours |
| Closed, opens later today | Closed · opens 5:00 p.m. |
| Closed, opens tomorrow | Closed · opens tomorrow 9:30 a.m. |
| Closed, opens within 7 days | Closed · opens Saturday 7:00 a.m. |
| Closed, opens later than that | Closed · opens October 13 |
| No opening in the week and no exception | No public hours |
| No record of hours | Hours not listed |

The 60 min limit is chosen. Call `landmarks.status(id, service)` with the first of the record's `services`. The service name is required, and an unknown one returns nothing. It gives `open`, `phase` and `nextOpening`, and already handles the calendar's exceptions and hours past midnight. The Kitchener Market has the phase `restoration` and still opens, so trust `open`, not the phase.

`nextChange` is not the closing time. For bars and nightclubs it also marks the moments when late entry starts or stops, at 22:00 or midnight. At 9 p.m. on Friday 18 September, 33 open bars and clubs have a next change at which they stay open. So follow `nextChange` with further `status` calls until `open` is false, at most 8 steps, chosen. A range that ends at 1740 is shown as "11:00 a.m. – 5:00 a.m.". List the week from today, with today in bold. A holiday exception inside the next seven days replaces that day and shows "Holiday hours". Of the 2,185 landmark records, 1,714 mark their hours as inferred. On those pages add "Hours may differ". The 454 places without a landmark record show "Hours not listed" until business-hours-and-staffing supplies them. When that item or commercial-unit-tenancy knows a business, its answer replaces the landmark one.

Actions:

- **Call** uses the listed number from `business(key)` of the phone network, where the key is made from the shop's block, the food point, or the block of one of 46 other buildings. The directory has only these 217 rows, so most places have no number and show none. On a phone the button runs `callBusiness(key)` of the Contacts app, once that app attaches it. Without it, or on a laptop, show the number as text.
- **Show on map** calls `city.map(false)`, which closes the phone and opens the map, and then places the game's one map pin. It works where `insideWorld` of `src/geo.ts` is true: a 1,300 m circle and a few extensions at its edge. 571 of the 2,639 places are inside, 555 of them in the circle. Elsewhere the button is disabled and says "Outside the map for now". The map moves every pin to the nearest clear outdoor spot, up to 110 m away, and says "Safe landing · 1 m from pin". It also offers "Travel" there. Closing the map removes the pin, as it does today. Do not promise more than that. When waypoints-and-gps-route exists, the button becomes "Directions" and sets its waypoint.
- **Website** opens the registered site whose `place` is this record. Without one, there is no button. Never link to the real website stored in the source data.

### Small map

The map is 256 × 160 CSS px in the phone panel and up to 560 × 240 on a laptop or in Full view. One pixel is 2 m, so the panel shows 512 × 320 m. North is up. Draw streets in three widths, 6 px for main roads, 4 px for collectors and 2 px for others, with names on the longest straight part of the main roads and collectors, up to 8 names that do not overlap. Mark the place with its category icon and the player with an arrow. If the player is outside the frame, put the arrow at the nearest edge. The map is a picture with an accessible label, such as "Map: 140,150 University Avenue West, 520 m northeast of you". It does not pan.

city-map-data will be the source when it is installed. Until then `tools/things/search-engine/streets.mjs`, run by hand and never by the build, prepares an extract from OpenStreetMap under `public/assets/things/search-engine/streets/`: class, name and simplified line for each road from motorway to residential, with a tolerance of 2 m, in square cells of 1,000 m. The 2,639 places lie in 176 such cells. A page loads only the cells its frame touches: at most 4 in the panel and at most 6 on a laptop. Limits, all chosen, are 40 kB for one cell and 1.5 MB for all. With 9,600 roads, an assumed 12 points each and 4 bytes per point, the lines alone are about 461 kB. Show "© OpenStreetMap contributors" under each map.

If a cell cannot be loaded, show the frame with the pin, the distance and direction in words, and "Map unavailable". Everything else on the page still works.

### News and events

News comes only from a registered outlet, which in turn reports only what happened in the game. Before an outlet exists, the tab lists events and says "No news stories yet". Never write a filler story.

Events come from `events.list` with the consumer `events-listings-site`. An event page shows name, venue, date and time, and the next five dates of the same series, with a link to the place page. Varsity rows have raw names such as "laurier whock vs Guelph". Add a table for the 33 pairs of school and sport code, so this row reads "Laurier women's hockey vs Guelph", and index both forms. The builder fails if a varsity row has no entry in the table.

At noon on 17 September 2026 "Happening soon" is therefore Laurier women's hockey vs Guelph (today 7:00 p.m.), Laurier women's soccer vs Brock (tomorrow 6:00 p.m.) and Kitchener Rangers vs Owen Sound Attack (tomorrow 7:00 p.m.).

### Public profiles

Most residents are not listed, and Gander never says that a hidden profile exists. A person is listed if they are 18 or older and u = FNV-1a(`gander/listed/` + ID) ÷ 2³² is below the rate for their work. The rates are chosen: 0.6 for office and remote support, 0.5 for student, library assistant and between jobs, 0.3 for shop, retail clerk, kitchen, driver and care, 0.2 for retired, and 0 for anything else. In the population of 2,493 this lists 769 of 1,959 adults and none of the 534 minors.

A profile shows the first name, an occupation and, if known, the employer with a link to its place page. The registry has no occupation text. Its `duty` field holds plain English keys such as "between jobs", "care" and "shop", so add a small table of messages in both languages, such as "Works in a shop". Its `work` field names a real workplace for only one resident of 2,493, who is not listed, so no profile shows an employer today. It never shows home, phone number, age, birthday, schedule, traits, opinions, relationships or the current position. Reading a profile does not count as meeting the person and gives the player no new conversation options. resident-home-pages may replace the page for one person or set a person to hidden.

The population has no surnames and only 56 first names, so a search for "ray" gives one block with 18 people, told apart by occupation. That is all the game knows today.

A resident who dies stays listed until news-outlets or resident-home-pages changes the page, as on the real web. Someone whom `current(id)` marks `absent` is removed from the next search. Do not remove a person because `get(id)` returns nothing. Outlying households load in pages, so that only means they are not loaded yet.

### Connection

A submitted search or an opened page is one request to the phone network, checked through the browser. I chose 200,000 bytes for each. Suggestions, tabs, "More results" and Back use what is loaded and cost nothing. The request goes through the player's phone: `{actor:'player', device, channel:'data', event, bytes}`, with a new `event` text for each search, because a repeated one is refused as a duplicate. `admit` charges the bytes at once, and `complete` says whether the answer arrived. Data needs two bars. The refusals are "no service", "weak signal", "data exhausted", "airplane", "flat" and "suspended". Outdoors there are always four bars. With any refusal, keep the current page and show the browser's own message. The player can still read and scroll. A search is never sent again by itself.

## States and edge cases

- **Setup errors.** A setup that throws stops every feature and the map, not only this one. So `setup` neither waits for the pack nor throws when it is missing. Start loading when the browser first opens, and turn every failure into the states below. An `update` that throws removes this item and everything that requires it.
- **Index not ready.** The home page appears at once. A query submitted early shows "Still looking" and is answered when the pack has loaded. If the pack fails, try once more after 2 s, chosen, then show "Gander can't be reached" with "Try again". Sites and events still work, because they do not come from the pack.
- **Late answers.** Each query and each map cell has a generation number. Drop any answer from an older one.
- **Interrupted.** When the phone goes away, a call comes in, or the player is knocked down or arrested, the browser suspends the page. On return the typed text, the results, the tab and the scroll position are as before.
- **Reload.** The browser owns page history. This item saves only recent queries and the number of random presses. A reloaded results page runs its query again at the current place and time.
- **A site is removed or closes.** Its records leave the next search. A link on an old results page opens the browser's "No site at that address" page.
- **A business closes for good or moves.** The owner's change event replaces the record. An open page shows the new state at the next game minute.
- **No results.** Say "No results for zzzz" and show the category buttons. Give no reason.
- **Empty query.** Enter does nothing and focus stays in the field.
- **Other alphabets.** "大統華" finds the T&T supermarket, because all letters are kept.
- **Markup in text.** Treat queries, titles and site descriptions as plain text only. Never insert them as HTML.
- **Time.** Use the game clock and its time zone. At a season change the landmark hours change on their own date. Weather only changes the line on the home page.
- **Borrowed or stolen phone.** The browser decides whose session it is. Recent queries belong to the player and are not shown in another person's session.
- **Saved data.** Version 1 holds up to 8 queries of 64 characters and one counter, under 2 kB, with an `accepts` function. If the save is malformed, start empty. The save store then keeps the old bytes and this item runs from memory.

## Interfaces

### What this item provides

The Thing is `src/things/search-engine/thing.ts` with ID `search-engine`.

- `open(query?, tab?)` opens Gander in the browser, with results if a query is given.
- `openPlace(id)` opens a place page. Phone apps, texts and other sites use it to link to a business.
- `find(query, options)` returns ranked record IDs, kinds, titles and scores without any page. Options are kind, position, instant and limit. Residents and other items may use it, and it costs nothing.
- `registerSource(owner, source)` adds records that do not belong to a site. It returns a removal function.
- `attachProfiles(owner, provider)` lets resident-home-pages supply the page or hide a person. One holder at a time.
- `attachMap(owner, provider)` lets city-map-data replace the street cells. One holder at a time.
- `attachBusinesses`, `attachCalls` and `attachRoute`, with the same two arguments, let business-hours-and-staffing or commercial-unit-tenancy, the Contacts app and waypoints-and-gps-route supply hours, `callBusiness` and a waypoint. Each returns a removal function, and each has one holder for every kind.
- An attach call with a missing function or a second holder throws, so nothing is accepted and then ignored. A throw during setup stops the game, so each caller needs a test for it.
- `read()` and `subscribe(fn)` give the current query, blocks, tab and index revision.

```ts
type SearchRecord = Readonly<{
  id: string, kind: 'site' | 'news' | 'event', title: string,
  words?: readonly string[], text?: string, address: string, route?: string,
  published?: number, starts?: number, ends?: number, place?: string, city?: 'Waterloo' | 'Kitchener'
}>
type Source = Readonly<{
  revision(): number, records(): readonly SearchRecord[],
  query?(words: readonly string[], limit: 20): readonly SearchRecord[]
}>
```

A source has at most 2,000 records, a title 120 characters and a text 400, all chosen. A larger catalogue, such as library-catalogue-site, answers `query` from local data in under 2 ms instead. Skip a malformed record and report it once. A source that throws is left out of that search, and the others still answer.

### What it needs from web-browser-and-sites

That item has no spec. This one needs:

1. A registry of sites with `address`, `name`, `description`, optional `place`, `unlisted` and `search: Source`, plus `list()` and `subscribe`. Every site is findable by name, address and description even if it supplies no `search`.
2. `home: 'gander.loo'` as the default page, and a handler for addresses that no site owns.
3. A page mount with `present`, `open(address, route)`, `back`, `cleanup`, page state that survives suspension, and the size of the host: phone panel, phone Full or laptop.
4. One way to ask for data with a byte count, through `can`, `admit` and `complete` of the phone network. A laptop has no connection of its own today, so the browser decides what it uses.
5. A page host that is not itself a `div`, so that the 1 to 9 keys count only results.

Keep the names it ships in one file, `src/things/search-engine/port.ts`. If the browser ships its own search contract, use that and delete the copy here.

### What it uses today

Require only features that are installed: web-browser-and-sites, landmark-register, campus-building-registry, map-icon-set, events-calendar, phone-network-and-numbers, resident-model, ui-framework, localized-text-system, game-clock and save-state. `ctx.get` throws for an ID outside `requires`, and an uninstalled ID in `requires` stops the start. There is no optional lookup. So commercial-unit-tenancy, business-hours-and-staffing, city-map-data, waypoints-and-gps-route and phone-contacts-and-call-screen must list `search-engine` in their own `requires` and attach through the hooks above. News outlets come in as registered sites.

Two searches exist already and stay as they are. `landmarks.search(text, city)` returns exact and then beginning matches on names, aliases and addresses, without distance, categories, spelling or a score. `resolve(text)` of the campus registry finds one building by exact code or name. Neither covers shops, food counters or events, so Gander needs its own index.

For the identity of a business, commercial-unit-tenancy decides, then landmark-register, then the campus file. For hours, business-hours-and-staffing decides, then landmark-register. This item stores neither.

### Changes to existing code

- `tools/things/search-engine/pack.mjs` exports `pack(out)`, which writes the place and profile records to `out/assets/things/search-engine/`. Add the usual optional line for it in `tools/build.mjs`, beside the one for navigation and before the files are compressed. landmark-register has no call that lists all its records, and the other place files are not all in the game, so the pack is needed. In the prototype the places were between 480 and 656 kB as JSON, depending on the fields kept, and 85 to 96 kB with gzip. The people were 22 kB and 4 kB.
- The pack stores the revision of the landmark catalogue. At load, compare it with `coverage()`. If they differ, still show the records, but take name, address and hours from `publicView`, and report it once.
- `src/hud.ts` places a pin only from a click. Split `dropPin(clientX, clientY)` so that a new `pinAt([x,z])` does the work after the click has been turned into a position, with the same permission, preview, `landing` and refusal. It works only while the map has the focus, so open the map first. Its two callers are the map's `onclick` and the Enter or Space key in `src/things/ui-framework/map.ts`. Keep `tests/pin-clearance-browser.mjs`, `tests/short-map-browser.mjs` and the two `map-check.mjs` files of ui-framework and map-icon-set passing.
- `src/things/ui-framework/thing.ts` gains `fieldKeys(field, handler)`. Its `keyboard` function asks the handler about ArrowUp, ArrowDown and Escape in that field before its own rules, and a true answer means handled. It is an addition for every later page with a search field. If web-browser-and-sites already ships one, use that.
- `src/things/localized-text-system/messages.ts` gains the interface text in both languages. `tools/things/localized-text-system/inventory.mjs`, which the build runs, stops on any French gap that is missing from `fr-CA-pending.json`.
- `tools/things/capture-harness/schema.mjs` accepts only eleven letter keys. Checks need `Key[A-Z]`, `Backspace` and, for `goosewatch.loo`, `Period`. phone-contacts-and-call-screen asks for the first two. Whichever is built first makes the change, and extends `schema.test.mjs`.
- `src/main.ts` gains `walk.searchQA` on loopback with `?qa`, beside `phoneQA`, with `find`, `open` and `bench`.

Later items: business-websites, online-shopping, rental-listings-site, marketplace-service, course-portal and the other sites give their pages through `search`. phone-maps-app and map-search-and-layers own search on the map itself and may call `find` for places. room-and-building-finder owns rooms, so "DC 1350" finds the building here and links to that item when it exists.

## Coverage

The index covers both cities: every landmark record, campus shop, food point, campus place and public event, every listed adult, and every site that registers. At present 22 wishlist items depend on the browser and add sites. None needs a change here.

I tested findability with the prototype. I searched the full name of each of the 2,639 places from the Arts Quad. In 2,624 cases it was in the first block, in 15 in the second and in none lower or missing. All 280 different names of events still to come at that instant were in the first three blocks. `node tools/things/search-engine/audit.mjs` must repeat this for every place, event, site and story, print the misses, and fail if a name is not in the first three blocks. It also prints places without a position, category or hours, and possible duplicates: two places with the same name within 150 m, 152 pairs in the prototype, mostly sports fields.

Page variants are phone panel, phone Full and laptop; English and French; day and evening; text scale 1 to 2; touch and keyboard. Interface text needs both languages. Names stay as they are in the source.

## Art direction

Gander looks like a small local company that likes its geese, not like a large real search engine. The mark is a goose with a long neck that forms the G, drawn as one SVG path in one colour, legible at 24 px. Do not use coloured letters for the name or any real company's layout colours.

| Use | Day | Evening |
|---|---|---|
| Page | #f6f4ec | #1c2422 |
| Main text | #1f2a24, 13.48:1 | #eceae0, 13.14:1 |
| Secondary text | #55605a, 5.95:1 | #a9b5ae, 7.48:1 |
| Links and names | #0b5c55, 7.13:1 | #7fd1c4, 8.92:1 |
| Open | #1d6b3a, 5.93:1 | #8fd6a2, 9.29:1 |
| Closed | #a3271f, 6.65:1 | #ffb0a6, 9.07:1 |
| Field outline | #84887e, 3.29:1 | #7b867f, 4.20:1 |

The main button is white on #0b5c55 by day, 7.85:1, and #1c2422 on #7fd1c4 in the evening, 8.92:1. The beak colour #e7a321 is only an ornament, because it measures 1.97:1 on the day page. Evening uses the same hours as the phone shell. "Open" and "Closed" are always written as words.

Use Inter as the framework defines it: 20/25 for page titles, 16/22 for names and 14/19 for the rest. The reference asset is the results page for "pizza" on the 256 px panel: one icon, one name and two lines per block, 12 px between blocks, and rows at least 44 px high. At least three full blocks must fit in the 346 px below the header with the field shown. Results use the 720 px column on a laptop.

Category pictures come from map-icon-set. Do not add photographs of real businesses or their logos. On the map, streets are #ffffff with a 1 px #b8b4a4 edge on #eceae0 by day, and #3a4643 on #252f2c in the evening.

Budget: 0 draw calls, 0 triangles and 0 MB of textures in WebGL. The place and people packs are at most 1 MB raw and 150 kB with gzip. The index in memory is at most 6 MB. All pages together have at most 600 elements. No picture of this item belongs in the 3D world. The phone's small screen in the hand is drawn by phone-in-hand.

Search time must be at most 4 ms in the median and 12 ms at worst for one input event on Ralph, both chosen so that typing fits in a 16.7 ms frame. My prototype scans every record, and on this computer it needed 4 to 22 ms in the median, and one search took 133 ms. So build an index from word to records, and look up the beginnings of words in a sorted list. Build it when the browser first opens, 200 records per frame, chosen, so about 4,600 records take 24 frames. Count records and not milliseconds, because the capture harness stops `performance.now` during a frame. Lower the number if a slice takes more than 4 ms on Ralph.

Opening hours are the slow part. In Node on this computer one `availability` call took 0.14 ms in the median and one `status` call about 1.1 ms, with rare calls above 20 ms. "restaurant" matches 376 places, and asking for each one made that search 54 ms. So keep an open flag for each landmark record. Fill the flags with `availability` in slices after the index, 10 records per frame from the nearest outwards, chosen, and go through all of them again each game minute. Ranking reads only the flags. Call `status` only for the rows on screen and the open place page, at most two rows per frame, and show those rows without a closing time until then. In the harness the readiness gate fills everything at once.

## Milestones

```json
[
  {
    "title": "Home page, place search, suggestions and ranking",
    "goal": "Build the place pack and the word index, and make gander.loo the browser's home page with field, suggestions, spelling, ranked and merged place results, distances and open state in both cities. A result opens a plain page with name, address, distance and open state."
  },
  {
    "title": "Place pages with hours, map, phone and pin",
    "goal": "Complete the page of any place with the week's hours, exceptions, a street map from on-demand cells, the listed phone number, a call where Contacts allows it, and a pin on the player's map."
  },
  {
    "title": "Sites, news, events and public profiles",
    "goal": "Index every registered site and its pages, news stories by freshness, public events with readable names and listed adult residents, with the tabs, the last two category buttons, the random-site button and the hooks for later sites."
  },
  {
    "title": "Every screen, language, failure and the full audit",
    "goal": "Finish phone, Full and laptop layouts, French, large text, evening colours, connection loss, saving and suspension, and pass the findability audit and the performance limits."
  }
]
```

## Acceptance checks

No check has been run, and nothing they test exists yet. The harness, clock, landmark, calendar, phone and map code they rely on exists today. Everything called Gander, the capture adapter, `check.mjs`, `audit.mjs` and `walk.searchQA` come with the milestone named in each check. The browser page and the laptop come from web-browser-and-sites and its own dependencies, which must be installed first.

Run `node tools/things/search-engine/check.mjs N ../proof` for the checks through milestone N, writing to a new folder. It uses `run` from the capture harness, at 60 ticks per second.

Unless a check says otherwise, use device desktop, viewport 960 × 540, `when` 2026-09-17T12:00:00-04:00 (a Thursday), sky Clear, seed 37, a new save, text scale 1 and en-CA. Pose Q is `[57.8, 58.1, 1.438, 0.084]` in the Arts Quad, yaw and pitch in radians, ground 5.207 m. Record two cameras: `player`, and `wide`, a `fixed` camera with `at` (61.632, 7.267, 58.612) and `angles` [1.438, 0.219], which looks at (57.8, 6.407, 58.1) through the harness's 56° lens. Only the `player` picture shows pages. The `wide` picture shows the student and the phone in the hand. Wait for `game`, `fonts`, `terrain`, `pose` and this item's gate `search-engine/ready`. The harness waits for its gates before tick 0, so the adapter's `ready` must load the pack and build the whole index and the open flags itself, without waiting for the browser to open. The street cell checks also wait for `search-engine/map`, which loads the cells of the place under test.

The capture adapter takes a list of steps in the case's `fixtures` and does each one when `observe(tick)` reaches its tick. It opens the browser on the phone or a laptop, puts the focus in the field, registers test sites and stories, attaches test providers, sets the network state, language and text scale, holds or fails the pack, and replaces the position used for distances. It sets language and scale with `configure({locale, text})`. The network state comes from `walk.phoneQA.place('unknown')`, which gives 0 bars, and `place()`, which ends it.

Three limits of the harness shape these checks. An input listed at a tick works from the next tick, and each key needs its own `down` and `up`. A case ends with an error if the page navigates or any request fails, so test reloads and lost files another way. The clock is pinned to `when` and does not run. A `skip` by another owner releases it, and after that 60 ticks are one second of game time.

`observe` returns the query, tab, blocks with score, focus and page rectangle on every tick, with `null` and never `undefined` for a missing value. Expected scores may differ by 0.01. If the source data has changed since 24 December 2026, first run the audit and update the expected rows from it.

1. **Milestone 1, a search at Q, player and wide views.** Open the browser at tick 30. Expect the home page with the mark, the field, "Waterloo", "Thu Sep 17", "12:00 p.m.", the word for the sky without a temperature, and the first six category buttons. Focus the field at tick 60 and type "pizza", one key every 6 ticks from tick 66 to tick 90. Press Enter at 102. Expect the results by tick 104 and their closing times by tick 110, 25 records in 19 blocks. The first five are Pizza Nova 104.18, Campus Pizza 100.26, Pizza Pizza 98.93, Pizza Depot 97.16 and Red Swan Pizza 96.53. Pizza Nova says "520 m northeast" and "Open · closes 10:00 p.m.". No observed tick shows an empty page. Take stills in both cameras at 50, 92 and 120. The wide view shows the student standing with the phone and no page in the world.

2. **Milestone 1, merged chains and a second city.** At Q search "subway". Expect one block, "All 11 locations", with score 100 + 20 ÷ 1.421 = 114.07 and "420 m northeast". Open the list and expect 11 rows from 421 m to 9,594 m, 8 in Waterloo and 3 in Kitchener. Then set the search position to (4717.22, 2462.00), at Kitchener Market, and search again. The first is now 250 King Street West in Kitchener at 933 m, 100 + 20 ÷ 1.933 = 110.35.

3. **Milestone 1, opening hours change the order, edge case.** At Q search "pizza" at 2026-09-17T21:59:00-04:00. Pizza Nova is first with 104.18 and says "Closing soon · 10:00 p.m.". Repeat with `when` 22:00. It has lost 6 points and is third with 98.18, after Campus Pizza 100.26 and Pizza Pizza 98.93, and says "Closed · opens tomorrow 11:30 a.m.". At 2026-09-18T03:00:00-04:00 search "restaurant open now". Expect Harvey's 101.23, Campus Pizza 100.26, Subway 100.07 and Burger King 98.83 as the first four.

4. **Milestone 1, spelling, codes and nothing found.** At Q search "libary", "dc", "farmacy", "300 king street east" and an empty query. Expect "Showing results for library" with Dana Porter Arts Library 108.16 first, then the William G. Davis Computer Research Centre 124.58 first, then "No results for farmacy" with the category buttons, then Kitchener Market 103.20 first. The empty query changes nothing and the field keeps the focus. Then type "p" and "m" with the field focused, and expect the text "pm", the phone still open and the map still closed.

5. **Milestone 1, keyboard and suggestions.** Install the `fieldKeys` hook first, because without it Down does nothing and Escape closes the phone. At Q in a new save type "lib". Expect at most 6 suggestions in the phone and 8 on the laptop, with "library" first, in the tick after each key. Press Down once and Enter. Expect the results for "library". Type "lib" in the field again, press Escape and expect the list closed with the text kept and the phone open. Press Escape again and expect the phone closed. Open it and expect "lib" still in the field. The accessibility tree gives the field the role combobox and names the active option.

6. **Milestone 2, a place page at Q, player and wide views.** Search "kitchener market" and open the first block. Expect 300 King Street East, Kitchener, "5.2 km southeast", "Closed · opens Saturday 7:00 a.m.", six days closed and Saturday 7:00 a.m. – 2:00 p.m. The map is 256 × 160 px and covers x from 4,461.22 to 4,973.22 and z from 2,302 to 2,622, which needs only cell (4, 2). The player's arrow is at the northwest edge. "Show on map" is disabled with its reason, because the market is outside the playable area. Compare the streets in the still with the same area of OpenStreetMap. Take stills in both cameras. The wide view does not change when the page opens.

7. **Milestone 2, call and pin.** At Q search "subway" and open the nearest. Expect "Open 24 hours" and 226-074-3740. Attach a test provider with `attachCalls`, press Call and expect one `callBusiness` with `["shops","Waterloo",39606027,39606027]`. Remove it, and expect the number as text and no button. Repeat with the real Contacts app when it exists. Press "Show on map". Expect the phone closed, the map open and exactly one `pin` event. The place is at (327.98, −265.23), a few centimetres outside the shop's wall. So `landing` moves the pin to (327.98, −266.23), and the map says "Safe landing · 1 m from pin". Expect the pin within 1 px of that position. Take a map still in the player view, and a still of the paused street in the wide view. Close the map and expect no pin, as after a click today. In a second case call `hud.pinAt` while the map is closed, and expect no pin and no event.

8. **Milestone 2, holiday and midnight, edge case.** Use `when` 2026-09-19T06:59:00-04:00 and open the page of Kitchener Market. Expect "Closed · opens 7:00 a.m.". At tick 120 the adapter calls `walk.phoneQA.advanceTo` for 06:59:58 and expects the status `complete`. The clock now runs. Within 180 more ticks expect "Open · closes 2:00 p.m." with no reload and no change of scroll position. Then use 2026-10-12T12:00:00-04:00, Thanksgiving, and open Waterloo Public Library - Main. Expect "Closed · opens tomorrow 9:30 a.m." and "Holiday hours" on Monday. A search for "library" now gives it 104.30 − 6 = 98.30. Then open Campus Pizza at 2026-09-18T01:30:00-04:00 and expect "Open · closes 5:00 a.m.".

9. **Milestone 3, sites and news, player and wide views.** Register a test site "Goose Watch" at `goosewatch.loo`, and a test outlet with the stories "Library branch reopens after flood", published 1 day ago, "Library hours change", published 6 days ago, and one to be published in 1 hour. At Q search "goose watch" and `goosewatch.loo`. Expect the site first both times with 100 + 10 = 110.00. Search "library". On All the first story has 85 + 20 × 2^(−0.5) = 99.14 and follows Carnegie Library, 99.31. On News & events the order is 99.14, then 85 + 20 × 2^(−3) = 87.50. The future story is absent. Remove the site and expect "No results for goosewatch.loo". Take stills in both cameras.

10. **Milestone 3, events and the home page.** With no outlet, expect "Happening soon" to list Laurier women's hockey vs Guelph, today 7:00 p.m.; Laurier women's soccer vs Brock, tomorrow 6:00 p.m.; and Kitchener Rangers vs Owen Sound Attack, tomorrow 7:00 p.m. No text on any page contains "whock" or "wsoc". The News & events tab for "zzzz" says "No news stories yet". Search "ribfest" and expect one block with 3 dates and 100.18.

11. **Milestone 3, privacy, edge case.** Search "ray" and expect one block with 18 people and p0057 first. Open that profile and expect "Ray" and the message for the duty "care", and nothing else. On the People tab search "nora", "bea", "ivo" and "maya", the only four names in the population that no listed adult has, and then "qqqq". The page text is the same five times apart from the query. Compare the profile pack with population.json: 769 IDs, none of the 534 minors, and no field except ID, first name and occupation. After reading the profile, `known('player','p0057')` still returns what it did before. A listed person who is not loaded, so that `get(id)` returns nothing, is still found.

12. **Milestone 3, forced random site.** Register 7 test sites and press "Take a gander" 7 times in each of two new saves. Expect the same order both times, no site twice within 5 presses, and never Gander or a site marked `unlisted`. Repeat the 14 picks in a Node test in which `Math.random` throws, and expect the same order. With no other site registered, the button is absent.

13. **Milestone 4, connection lost and suspended, edge case.** At Q search "pizza". Set the network to 0 bars at tick 200 and submit "library" at 210. Expect the refusal "no service", the pizza results still readable, the browser's message, and the same `used` bytes in the phone plan. Restore at 300 and expect no search by itself. In a second case leave out the ready gate and let the adapter hold the pack after its request has finished, because the harness waits for open requests. Submit "pizza", then "library", then release it. Only library results appear. Let the adapter fail the pack twice, and expect "Gander can't be reached" after 2 s, with the game, the map and event results still working. In a third case put the phone away with half a query typed, wait 600 ticks, open it, and expect the same text, tab and scroll position. Last, in a plain browser page outside the harness, reload the game and expect the saved recent queries. Repeat with a damaged save and expect none, and no error.

14. **Milestone 4, every screen and language, player and wide views.** Repeat check 1 and check 6 with device `phone` at 320 × 480, 480 × 320 and 768 × 1024, with the phone in Full, on a laptop, in fr-CA, at text scale 2, and at 2026-09-17T19:00:00-04:00 for the evening colours. Expect no text cut off, no sideways scrolling, all targets at least 44 × 44 px, and three full blocks in the panel at scale 1. In French, "bibliothèque" gives the same blocks and scores as "library". Measure the contrast of each pair in the colour table from the stills.

15. **Milestone 4, findability audit.** Run `node tools/things/search-engine/audit.mjs`. With this folder's data expect 2,639 places, with 2,624 in the first block by their full name, 15 in the second and none lower, and all 280 event names in the first three blocks. Every place has a position. 454 places have no hours and 355 no category. The pack is under 1 MB raw and 150 kB with gzip, each street cell is under 40 kB and all are under 1.5 MB.

16. **Milestone 4, performance at Q, player and wide views.** Freeze the scene, and read `walk.info()` after `walk.render()` with the phone's Home open and then with the results for "pizza" open. Expect 0 added draw calls, triangles and textures. Outside the harness, which replaces the clock, run `walk.searchQA.bench()`: the queries "pi", "pizza", "library", "restaurant", "waterloo", "libary", "coffee near me" and "300 king street east", 200 times each. Expect a median of at most 4 ms and a maximum of at most 12 ms on Ralph, no index, flag or `status` slice above 4 ms, and at most 6 MB of added heap after the index is built.

## Out of scope

- The browser, address bar, history, bookmarks and site hosting belong to web-browser-and-sites, and the first sites to in-game-web.
- The laptop belongs to laptop-desktop-shell, and the phone frame to phone-shell.
- Writing news belongs to news-outlets and local-news-outlet. Personal sites belong to resident-home-pages, business sites to business-websites.
- Search on the map, routes and shared locations belong to map-search-and-layers, waypoints-and-gps-route and phone-maps-app.
- Finding rooms belongs to room-and-building-finder. Course lookup belongs to course-portal.
- Hours and staffing belong to business-hours-and-staffing, tenants to commercial-unit-tenancy, and calls to phone-contacts-and-call-screen and phone-calls.
- Reviews and star ratings are not shown, because the world has no such data yet.
- Picture search, voice search, search in private messages and paid placement are not included.
