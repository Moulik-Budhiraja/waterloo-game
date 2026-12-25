# Map search, filters and legend

## Summary

The full map gains a Search button and a Filters button. Search finds addresses, streets, businesses, buildings and the player's contacts in Waterloo and Kitchener. When an address exists in both cities it asks which one. It knows that King Street is North and South in Waterloo and West and East in Kitchener. Filters turns ten groups of marks on and off and doubles as the legend. The map remembers the filters. A fixed limit on marks, and a rule that a mark never displaces a street name, keep the streets readable however many layers are on.

The search and filter services have no interface of their own, so `phone-maps-app` can use them later.

Nothing here is built. It stands on `full-map-screen`, which is specified but not built, and on `city-map-data`, which has no spec. The map icon set, the UI framework and the campus building registry exist today.

## References

- [GTA V pause map guide](https://fivem-minimaps.com/guides/fivem-pause-menu-map), updated 11 September 2026. The legend stands beside the map and groups marks by name. A search summary, not the page, adds that a legend entry can be stepped through mark by mark. Take the legend beside the map and the stepping. GTA V has no text search and hides nothing for clarity. Both are added here, because this map covers two real cities whose addresses a player will already know.
- [King Street, Waterloo Region](https://en.wikipedia.org/wiki/King_Street,_Waterloo_Region), Wikipedia, edited 7 February 2025. Waterloo labels King north and south, divided at Erb Street. Kitchener labels it east and west, divided at Queen Street. Take the naming.
- [Region of Waterloo civic address service](https://services.arcgis.com/ExP11I9o3OS7Krz9/ArcGIS/rest/services/Address/FeatureServer/0), last data edit 24 April 2024, read 24 December 2026. Active addresses in the two cities without a unit number give 98,481 points on 2,530 street names, 31,836 in Waterloo and 66,645 in Kitchener. All address counts below were computed from that download with a scratch script.
- [OpenStreetMap](https://www.openstreetmap.org/copyright), Overpass extract of 24 December 2026, 15:33 UTC. Take the counts of shops and amenities in both cities, which set the limits on marks.
- [Game accessibility guidelines](https://gameaccessibilityguidelines.com/full-list/), undated, and [WCAG 2.2](https://www.w3.org/TR/WCAG22/), W3C Recommendation, both already used by the icon set spec and not reopened here. Never rely on colour alone, and give every pointer action a keyboard route.
- [WAI-ARIA combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), undated and known here from general knowledge, not opened for this spec. Take focus staying in the text field while arrows move through the list.
- [Full map](full-map-screen.md), [map icon set](map-icon-set.md) and [pause menu](pause-menu.md). The first is specified. The second is built in `src/things/map-icon-set/`.
- `public/assets/campus.json`, dated 13 December 2026. It has 407 named blocks with 392 different names, 126 shops, 45 food places and 106 different road names, or 179 with paths and other lines. It has no street addresses. The running game does not load this file. The sheets it loads keep streets, shops and food places, but drop the names of 125 low blocks that have no code, shop or visit.

No reference gave timings that could be measured here, so every motion value below is chosen.

## Player experience

I am standing in the Arts Quad and want to visit a friend at 115 Park Street. I press M, then the slash key. The travel list at the left gives way to a search field, and the map stays where it was. I type "115 park". One line asks "115 Park Street is in both cities. Which one?" with two buttons, Waterloo and Kitchener. I press Waterloo. The panel closes, the map glides south-east, and a gold pin stands on the house with the usual travel card.

Next I type "220 king". The same question appears, because the number is in both cities. I pick Kitchener and get two rows, 220 King Street West and 220 King Street East. I never have to know which half I meant before I ask.

I open Filters. Ten rows each show a drawing, a name, a switch and a count. I turn on Food. Marks appear with clear gaps between them, and King, University and Columbia stay named. The row says "39 of 239 shown. Zoom in to see more." I zoom in on University Plaza and more of them appear. Hospitals is already on, but there are none in this view. Its row says "None here. Nearest: WRHN @ Midtown, 2.8 km" and pressing it takes me there.

The next day I open the map and Food is still on.

## Behaviour and numbers

### Two buttons

Add a `#mapFind` group inside `#overlay` but outside `#chart`, because `Hud.pins` and `Hud.orientPin` treat every button in `#chart` as a numbered place. Position it from the chart rectangle, 4 px in from its top and left edges. It holds Search and Filters, each 44 by 44 px with a 4 px gap, which are the sizes `#mapTools` uses. The group is 92 px wide and ends 48 px below the chart's top.

At opening the highest numbered place is Waterfowl Field at 0.334 of the chart's height. On the smallest tested chart, 196.4 px, its 22 px button starts 54.6 px down, so the group clears it by 6.6 px. Larger charts leave more room. Drawings are a magnifying glass and three stacked sheets. A small white dot on Filters shows that the current filters differ from the defaults.

| Input | Action |
|---|---|
| Slash, read from `event.key` so that it works on French keyboards | Open Search with the text selected, unless a text field has focus. The slash itself is not typed |
| L | Open or close Filters, unless a text field has focus |
| Escape | Close the open panel. A second press resumes the walk |
| M outside a text field | Same as Escape, as today |
| M inside a text field | Types the letter |
| Up, Down | Move through results or filter rows without leaving the text field |
| Enter | Choose the marked result, or the first when none is marked |
| Left, Right on a filter row | Step to the previous or next mark of that layer |

Slash and L are chosen because neither is used by the map or the pause menu, and slash is a common web shortcut for search. `room-and-building-finder` also specifies slash and a search field on this map. There must be only one field. Whichever item is built first adds it, and the second joins it as described under Interfaces. Q, E and digits already do nothing special inside a text field under the pause menu's rules.

### The panel

One panel, `#mapFindPanel`, replaces `#travel` while it is open and takes the same place: the left column on wide layouts, the space below the chart on portrait ones. The chart keeps its size, so nothing on it moves. Only one of Search, Filters and the weather panel can be open. The panel is a child page through `ui.mapSubview`, which already gives Escape its meaning. `mapSubview` throws while another child page is open, so switching between Search and Filters first calls the remover it returned and then opens the new page.

- On wide layouts it uses the same top, bottom and width rules as `#travel` in `src/main.css`, so it starts below the map title and clears the credit. When the pause menu exists it follows `--pause-top` with `#travel`.
- On portrait layouts, focusing the text field makes the panel fill `visualViewport`, because the on-screen keyboard leaves too little room for both. It returns to its place when the field loses focus or a result is chosen.
- The panel fades in over 120 ms, matching the map's label fade. With reduced motion it appears at once.
- The body scrolls inside itself. The field and heading stay in view.

Dragging and zooming the chart leave Filters open, so I can watch the effect. A press on a mark selects it through the layer's `hit`, which must be asked before a pin is dropped. Any other press drops a pin. Both close either panel and show the travel card. Today `Hud.dropPin` does not know about child pages, so this item closes its panel when `full-map-screen` reports `select`.

### What can be found

| Kind | Source | Matches | Second line of the row |
|---|---|---|---|
| Address | `city-map-data` address points | Number and street | City |
| Street | `city-map-data` roads. The names file described under Interfaces until it exists | Name with or without type and direction | City |
| Building | The names file, then map data | Name, short name, former name, code | Code, then city |
| Business | Published public record of the unit's tenant | Name, brand | Address or street, then city |
| Contact | `contacts('player')` | The name saved in the player's phone | Address if the player knows it, or "Address not known" |
| Layer | The ten filters | Name | "Show on the map" |

Rooms such as "MC 4020" belong to `room-and-building-finder`. Until it registers, that text finds the building MC and says "Rooms are not on this map". A contact row never shows where a person is now.

### Reading the text

1. Limit the text to 80 characters. Lower the case, remove accents and apostrophes, turn hyphens and other punctuation into spaces, turn "&" into "and", and join repeated spaces.
2. Read a number at the start, with a letter or a half after it: `145B` and `82 1/2` both occur in the address data. In "3-145 Columbia" and "145 Columbia unit 3", the unit is dropped and the row adds "Unit not shown".
3. Read a city name at the end, or the short forms "wloo" and "kw". "kw" means both cities and asks nothing.
4. Read a direction: n, s, e, w, the English words, and the French words nord, sud, est, ouest and o.
5. Read a street type. The data uses St, Ave, Cres, Crt, Dr, Pl, Rd, Blvd, Lane, Way, Trail, Cir, Terr and Pky. Accept each full word and the common variants Ct, Court, Ln, Tr and Parkway, and the French words rue, avenue, chemin and boulevard before the name.
6. "St" first in the name means Saint, as in St George St. "St" after a name means Street.
7. A postal code is ignored with the line "Search by street, not postal code", because the source has none.

Always print the full form: "220 King Street South, Waterloo".

### Matching and order

Put each match in the best class that fits.

| Class | Rule | Example |
|---:|---|---|
| 0 | Whole code, name or address | `dc` gives Davis Centre |
| 1 | Name starts with the text | `davis` gives Davis Centre |
| 2 | Every typed word starts a word of the name, in any order | `centre davis` |
| 3 | One wrong, missing or extra letter for 4 to 7 letters, two for 8 or more | `colombia` gives the names with Columbia |

Use class 3 only when the others give fewer than three results. These limits were tried against all 2,530 street names: "colombia" gives only Columbia, "philip" only Phillip, "univercity" only University, and "westmont" gives Westmount first and Weston second. Text under four letters is never corrected, so "kng" finds nothing.

Within a class, order by fewer corrections, then kind in the order contact, building, street, business, address, then fewer words in the name, then distance from the player, then stable ID. The word count puts Davis Centre before "Davis Centre · CIM", which is nearer to the Arts Quad. Join records with one name within 60 m of each other into one row, because the campus data lists places such as Molly Bloom's as both a block and a shop. The 60 m is chosen. Text that starts with a number puts addresses first. Show 8 rows, then a "Show more" row that adds 8 up to 48. Eight rows of 44 px are 352 px, chosen to fit the left column at 720 px height.

Three or more places with one brand become one row, such as "Tim Hortons, 50 places". Until the data has a brand field, the brand is the name before " - ", because the campus food places are stored as "Tim Hortons - SLC". In the extract 18 are in Waterloo and 32 in Kitchener. Choosing it lists the nearest first and offers "Show all on the map", which adds a temporary layer that obeys the same limits and ends when the search is cleared or the map closes.

### Which city

The city comes only from the tag on the address point. Never work it out from the direction, a line on the map or the postal town. Two real points prove the need: 976 and 980 King Street West carry Waterloo's tag, while 972, 11 m from 976, carries Kitchener's.

1. Collect the points that match the number, name, and any type and direction typed.
2. If a city was typed, keep only that city.
3. If points remain in both cities, show the question "115 Park Street is in both cities. Which one?" with two 44 px buttons in the order Waterloo, Kitchener. The order is fixed so that it never surprises. Each button adds the distance from the player.
4. If one city remains with several points, list them with their directions.
5. If one point remains, it is an ordinary result.

The question applies to addresses only. It stands above the results, takes the place of the matching address rows, and never opens by itself as a dialog. Typing on removes it.

The exact same number, street, type and direction exist in both cities for 31 addresses: 13 on Park Street and 18 on Waterloo Street. When the direction is left out, 315 numbers match in both cities. For example, 220 King Street has four answers.

| Street | City | Numbers in the data | Points |
|---|---|---|---:|
| King Street North | Waterloo | 1 to 665 | 219 |
| King Street South | Waterloo | 2 to 244 | 100 |
| King Street West | Waterloo | 976 and 980 | 2 |
| King Street West | Kitchener | 1 to 972 | 212 |
| King Street East | Kitchener | 1 to 4611 | 375 |

A wrong pair gets help, not an empty list. "King Street South Kitchener" shows "In Kitchener, King Street is West and East" above those two rows. Build that line from the directions present in the data for any street name, so Weber and Westmount work the same way.

If the number does not exist, offer the nearest number on the same side of the street, up to 20 away, labelled "No 301 King Street North. Nearest is 303". Beyond that, offer the street alone. The limit of 20 is chosen to stay within about one block. Never place a pin at an invented position between two houses.

A street row is one row for each name and city. Fifteen names occur in both cities, such as Park Street and York Street, so the city is always printed. Choosing a street fits its whole length with 12.5 percent spare on each side, between 400 m and 22,000 m, and draws a 3 px gold line along it until the card closes. The pin goes to the point of that street nearest the player. The card for a King Street row also says "Becomes King Street West at the city line", or the matching sentence for the other parts.

### Choosing a result

| Time from the choice | What happens |
|---:|---|
| 0 ms | Play the select sound, close the panel, move focus to `clearPin` once the card shows, or to `resume` until then |
| 0 to 450 ms | `focus` flies to the point. An address or business uses 600 m, a building or contact 1200 m |
| 450 ms | `select` places the one gold pin and card with the full name |
| Later | On built land the usual landing check decides whether Travel appears, and the pin moves to the landing it returns, up to 110 m away. Elsewhere the pin stays on the point |

A span of 600 m is chosen because residential street names appear from 3 metres per pixel, and 600 m is 0.78 on a 774 px chart and 1.85 on a 323.7 px one. If the player drags, presses Escape or chooses something else during the flight, `focus` resolves as cancelled and no pin is placed. Reopening Search in the same map visit keeps the text and results.

### Layers

| Order | Layer | Icon tag | Default | What it holds |
|---:|---|---|---|---|
| 1 | Food | `food` | Off | Restaurants, cafes, bars, takeaways |
| 2 | Shopping | `shopping` | Off | Shops |
| 3 | Services | `services` | Off | Banks, clinics, pharmacies, libraries, fuel and the rest of the tag |
| 4 | Transit | `transit` | On | Bus stops, ION and railway stations, plus the layer of `transit-map-overlay` |
| 5 | Parking | `parking` | Off | Public lots, garages, bicycle racks, chargers |
| 6 | Washrooms | `washrooms` | Off | Washrooms the public may use |
| 7 | ATMs | `atms` | Off | Machines, including those inside a bank |
| 8 | Hospitals | `hospitals` | On | WRHN @ Midtown, Queen's Blvd. and Chicopee |
| 9 | My places | `properties` | On | The player's homes and property |
| 10 | Commitments | `commitments` | On | Journal entries with a known place |

The defaults are chosen so that a new map is calm and shows only what helps a new arrival. The ION track itself is part of the map and is not switched off. A place with two tags, such as a bank with a machine, is one mark that shows when either layer is on. The Services tag also includes machines, washrooms and hospitals, so Services shows those too. A lot marked private or customers only is left out, unless the player holds a permit for it. A customers-only washroom is listed with those words in its name.

### How many marks

Marks are the icon set's 20 px tiles. Three rules protect the streets.

1. **Total.** The limit is floor(C² ÷ 12,000) marks for a chart of side C, and at most 120. Each mark covers 400 px², so marks can never cover more than 3.34 percent of the chart. This gives 49 on a 774 px chart, 8 at 323.7 px and 3 at 196.4 px. The divisor is chosen to give a phone the eight marks the icon set already allows.
2. **Spacing.** Two marks must be at least 44 px apart, centre to centre, across or down. That leaves a clear strip of 24 px between them, which is 91 m of ground at the opening scale and wider than any road there. It also makes each press target 44 px.
3. **Names first.** Place marks after the labels of priorities 2 to 9 in the full map's list, which hold cities, highways, codes, stations, neighbourhoods, parks and every street name. A mark must keep 4 px from them, and from the numbered buttons, the A to J discs, the pin, the player's arrow, the keyboard cursor, `#scale`, `#credit`, `#mapTools` and `#mapFind`. Building names and path names give way to marks.

The selected mark, commitments and the player's homes are placed first, in that order. They ignore the spacing and names rules but count toward the total, and stop at the total.

Share the total fairly. Order the layers that are on by the number of their places in view, fewest first, then by the table above. Go round them, taking one mark from each until the limit is reached or none fits. Within a layer, take marks already on screen first, then the others by a fixed 32-bit FNV-1a hash of the ID. Hash order spreads marks over the view and never depends on where the player stands, so marks do not jump while panning. Recalculate only when the full map recalculates its labels. Between those moments marks move with their points. Fade in and out over 120 ms.

I ran this rule offline over the OpenStreetMap extract, with approximate positions and without boxes for labels or map controls. Real results will be lower, and a builder must measure by how much.

| View, all seven public place layers on | Chart | Places in view | Marks |
|---|---:|---:|---:|
| Opening, 2949 m | 774 px | 794 | 49 |
| Both cities, 22,000 m | 774 px | 5,317 | 49, including all 3 hospitals |
| Downtown Kitchener, 1200 m | 774 px | 482 | 49 |
| Opening, 2949 m | 323.7 px | 694 | 8 |

With Food alone the opening view has 239 places and shows 39, because the spacing rule stops it before the limit. There are no number bubbles for hidden places, because a bubble would itself cover streets. The count in the legend tells the truth instead.

### The legend

Filters is the legend. Each row has the drawing, the name, a switch and one line of text.

| Case | Line |
|---|---|
| Off | Number in both cities, such as "1,010 places" |
| On, all fit | "12 shown" |
| On, some hidden | "39 of 239 shown. Zoom in to see more" |
| On, none in view | "None here. Nearest: WRHN @ Midtown, 2.8 km" |
| On, none exist | "None yet" |

The nearest distance is a straight line from the player: metres rounded to 10 below 1000 m, then kilometres with one decimal. From the Arts Quad at (58, 58) to WRHN @ Midtown at (2392.74, 1523.98) it is √(2334.74² + 1465.98²) = 2757 m, so 2.8 km.

Pressing the text of a row opens its kinds, such as Pizza and Cafe under Food, with a count for each kind in view. Pressing a kind, or Left and Right, flies to its places one by one, nearest to the player first, and selects each. Below the ten rows a Map key lists the fixed signs: you, travel pin, waypoint, city line, ION, unbuilt land, numbered places and A to J. A "Reset filters" button returns to the defaults.

### Speed

| Step | Limit |
|---|---:|
| Wait after the last key before searching | 80 ms |
| Last key to new rows, 95th percentile | 150 ms |
| Search in the worker, 95th percentile | 50 ms |
| Placing marks once, 95th percentile | 2 ms |
| Switch pressed to marks drawn | 100 ms |
| "Getting addresses" line appears after | 200 ms |
| Address data counts as failed after | 8 s |

The waits are chosen to feel immediate while skipping work for a fast typist. None of the other limits has been measured. They are chosen targets, and a builder must time each on Ralph before relying on it. The 2 ms sits inside the full map's 4 ms of map work.

## States and edge cases

- **First use.** The Search panel shows the field, the hint "Address, street, building, business or contact" and three rows for Food, Washrooms and Transit.
- **Nothing found.** Show "Nothing found for" and the text, with the hint to try a street name. Do not move the map.
- **Address data loading.** Fetch it on the first opening of Search, not with the page. Other kinds work meanwhile. When it arrives, run the current text again and keep the marked row if it is still present.
- **Address data failed.** Show "Addresses are unavailable" with a Retry button. Everything else still works. A retry replaces the old request.
- **Late results.** Every search has a rising number. Discard an answer whose number is not the latest or that arrives after the panel closed.
- **Worker failure.** Restart it once. If it fails again, load the names file on the main thread and search it there without corrections, and report addresses as unavailable.
- **Composing text.** While an input method is composing, neither search nor treat Enter as a choice.
- **Unbuilt land.** A result there is found and shown, and the card says "Not built yet" without Travel, as the full map specifies.
- **Closed or moved business.** Its row stays while the public record stays and says "Closed for good" if that is published. Opening hours belong to `maps-app-backend`.
- **Place removed while selected.** Keep the pin, because it marks a point. Remove the mark at the next placement.
- **Private facts.** A layer's owner sends only what the player may know. Records that a source marks private carry a `permitted` field, new in this item, and the search drops any that is not exactly `true`. A phone contact has only an ID, type, name, digits, number and origin, with no address or permission field. A removed contact disappears from results at the next contact event. Query text is never saved, logged or sent anywhere.
- **Map refused or closing.** Travel, a lift, flying or indoors hides marks as today. Closing the map cancels the search, closes the panel and drops the temporary layer.
- **Weather panel.** Its button is inside `#travel`, so the player must close Search or Filters to reach it. If a script opens it, this item closes its own panel. The two buttons hide while the weather panel is open.
- **Start and stop.** An error thrown from this feature's `setup` would stop every feature and the game's start. Catch failures of the worker, names file and surface handle there, report once, and return a service whose searches give no results. Keep the two buttons hidden in `index.html` until setup succeeds. Features stop and restart only all together.
- **Saved filters.** Save only the switches, for this device. An unknown layer ID is kept and written back, so a layer from an absent feature returns with its feature. Call `ctx.checkpoint()` after each change. `accepts` must allow unknown IDs with true or false values. A damaged or newer record gives the defaults. The save store protects such a record and refuses to replace it, so changes then last only until the page closes, and Filters says "Filters cannot be saved here". Reload, death and starting a new character do not change filters. Loading an older save does not either.
- **Two tabs.** The first tab to save after both loaded wins. The store marks the other tab's later write as a conflict and does not store it. That tab keeps its switches until it closes and shows the same line.
- **Language or text size.** Labels change at once, and typed text stays. Directions and types print in the player's language, but proper names are not translated. At large text the rows grow and the list scrolls.
- **Colour.** On and off are shown by the switch position and the words "On" and "Off", never by colour alone.
- **Empty view.** At 120 m or over open country with nothing in view, rows show "None here" and nothing errors. A chart with zero size places no marks.

## Interfaces

Put runtime code in `src/things/map-search-and-layers/`, and tools, tests and test data in `tools/things/map-search-and-layers/`. Export a Thing with ID `map-search-and-layers`, `scope: 'device'`, `version: 1` and an `accepts` guard, that requires `ui-framework`, `full-map-screen`, `map-icon-set`, `localized-text-system`, `campus-building-registry` and `save-state`, whose `snapshot(id).status` tells whether the switches are stored. The feature host does not compare scopes, so a device Thing may require world Things. `scope: 'device'` only keeps the record out of saved games. `ctx.get` throws for an ID missing from `requires`, and a listed ID that is not installed stops the start, so add each later item to the list in the change that adopts it.

Ship one asset, the names file `public/assets/things/map-search-and-layers/names.json`. A build tool, `names.mjs`, makes it from `campus.json` and the campus building registry's published records: kind, name, short name, former names, codes and point for each named building, shop and food place, and the lines of each named road. It is needed because the game's sheets drop 125 building names, and the registry's `resolve` matches only whole names and codes. Load it in the worker on the first opening of Search. `city-map-data` replaces it.

**One search field.** If `room-and-building-finder` is installed first, move its field into this panel and add these kinds through its `source(id, provider)`. If this item is first, the finder registers a `room` source here and adds no field. Either way slash has one owner. The Escape rule is the one in the table above.

### Provided

- `search(text, {near, limit, signal})` resolves to `{id, question?, note?, results, more}`. A result has `{id, kind, title, detail, city, east?, south?, extent?, reason?}`. It opens nothing and moves nothing.
- `source(owner, {kind, records(signal), changed})` adds a searchable kind and returns a remover. A second owner for the same kind and an unknown kind are both rejected with an error. The kinds are `address`, `street`, `building`, `business`, `contact` and `room`. A source that throws or takes over 8 s is left out of that answer and reported, and never delays the others.
- `layers.register(owner, {id, label, icon, default, records, draw?})` adds a switch and returns a remover. A repeated ID or an unknown icon is rejected. `draw` is for an owner such as `transit-map-overlay` that draws its own lines.
- `layers.read()`, `layers.set(id, on)`, `layers.reset()` and `layers.subscribe(fn)`.
- `open('search' | 'filters', text?)` and `close()` for the map panel.
- Events `query`, `results`, `question`, `chosen`, `cancelled`, `layers` and `placed`. `placed` reports shown and total counts for each layer.

### Used, with fallbacks

| Item | Used for | Until it exists |
|---|---|---|
| `full-map-screen` | `view`, `project`, `focus`, `select`, `layer`, `subscribe`. None exists in code yet. It names layer visibility as a use but defines no call for it, so visibility lives here. Add an optional `after` priority to a layer definition, which places that layer after labels of that priority and hands `draw` their boxes | Required. Its first milestone must be installed for Milestone 1, and its third, which draws labels, for Milestone 3 |
| `map-icon-set` | `render`, `list(tag)`, `lookup` and `attach` | Built |
| `city-map-data` | One new call, `addresses(signal)`: a version, and for each street its ID, name, type, direction, city and points of number, suffix, east, south. Also businesses and roads. No spec exists | The names file. No address search, and the hint leaves out the word. Do not make a private address extract for the game |
| `commercial-unit-tenancy` | Public tenant name, brand and unit | Map data, then the shops in the names file |
| `phone-network-and-numbers` | `contacts('player')`, and `subscribe('player', fn)` with the event type `contactsChanged`. The same call also reports phone status events, so ignore other types. Drop entries of type `business` | Built. No contact rows until Milestone 4 adds it to `requires` |
| `waypoints-and-gps-route` | Its `resolver('contact', …)` for an address the player knows, and a Set waypoint action on the card | "Address not known", and no action |
| `player-home`, `housing-registry` | My places | The row is absent |
| `commitments-journal` | Entries with a place | The row is absent |
| `transit-map-overlay` | Its drawing under the Transit switch | Stops and stations only |
| `commercial-washrooms`, `in-world-atm-and-bank-screens` | Whether a washroom or machine can be used | Map data |
| `interface-sound-set` | Select, back and switch sounds | Silent |

The address calls must fit in 1 MB of download. The same 98,481 points grouped by street came to 1.87 MB of JSON and 0.72 MB with gzip in my trial. Parse and hold them in the worker, never on the main thread.

### Drawing without duplicates

The icon set's own placement stops at eight marks, so it cannot be used for layers. Attach to its `chart` surface as the first real owner and publish an empty record list. That retires the built-in campus marks on the chart and leaves the minimap alone. Then draw through one `layer` of order `mark`, using `render` for each tile. `placement.ts` stays unchanged. If this feature fails to start or stops, remove the handle, so the campus marks return. `attach` gives `undefined` when another owner holds the surface. In that case draw no marks and report it once.

`render` returns an SVG element, but a map layer draws on a canvas. Turn each SVG into a decoded image once for each icon, state, style and pixel ratio, and skip a mark until its image is ready. The icon set has no way to read its style or hear a change, so add `style()` and a change listener to its service.

The icon set also writes the hidden description of the chart's marks, `#map-icons-chart`, from its own list, which is now empty. This item must write its own hidden list of the shown marks.

### Existing code

- `src/things/ui-framework/map.ts`: in `keyboard`, let `KeyM` pass when focus is in a text input. Today the Escape and M rule runs first, so typing "m" would close the map. The method stops the event at the window before anything else, so no listener on the panel ever hears a key. It also drops every key for a child page after Escape, M and Tab. Call this item's key handler directly after the Escape and M rule, before the input, repeat and child tests, and call `preventDefault` when it reports the key as handled. `full-map-screen` specifies one optional handler for zoom keys. Make that a short ordered list, with this item first, so that both can register.
- `src/input.ts`, the `Escape` and `KeyM` rule in the `keydown` listener: apply the same test to `KeyM`, for pages where the framework has not started. A range input, such as the clock slider, is not a text field and keeps today's behaviour.
- `src/things/ui-framework/thing.ts`: the lift picker's own M rule stays.
- `src/things/map-icon-set/views.ts`: add `#mapFind` and `#mapFindPanel` to the chart exclusions. They protect only the built-in marks, which return when this item stops.
- `src/things/map-icon-set/index.ts` and `thing.ts`: the style reading and listener above.
- `src/things/localized-text-system/messages.ts`: every label, in English and French.
- `src/main.css`: import this item's style file. `tools/build.mjs`: add the search worker to `entryPoints`, which lists each worker by name.
- `index.html`: add the two buttons and the panel inside `#overlay`, all hidden. Add nothing to `#chart` or to a `nav`, so the 20 matches for `nav button,#chart button` at opening stay.
- `src/hud.ts` and `src/main.ts` need no change.

Rerun `tests/play.mjs`, `tests/conditions.mjs`, `tests/short-map-browser.mjs`, `tests/pin-clearance-browser.mjs`, `tests/plaza-shortcut-browser.mjs`, `tests/plaza-shortcut.mjs`, `tests/map-icon-set.test.mjs` and `tests/ui-framework.test.mjs`, with `tools/things/ui-framework/map-check.mjs` and `tools/things/map-icon-set/map-check.mjs`. The last one expects campus marks on the chart, and also attaches its own test owner to `chart`, which would get `undefined` while this item holds it. Run it in a build whose feature list leaves this item out, and cover the new owner in this item's own tests.

### Items that depend on this one

`phone-maps-app` calls `search` and `layers` and draws its own list. `room-and-building-finder` registers a `room` source. `maps-app-backend` adds hours and ratings to result details. `transit-map-overlay`, `hobby-geocaching` and job marks register layers. `gamepad-support` maps its stick to the same moves as the arrows.

## Coverage

| Part of the request | Where it is met |
|---|---|
| Addresses in both cities | Every active address point in the map data, 98,481 without units in the April 2024 service |
| Streets | Every named road in both cities, one row for each name and city |
| Businesses | Every published tenant in both cities, with brands joined into one row |
| Buildings | Every named building, former names and all University codes |
| Contacts | Every entry in the player's phone, with an address only if known |
| Asks which city | All 31 exact doubles and all 315 doubles without a direction |
| King Street | All 908 points on the four parts, including the two Waterloo points on King Street West |
| Ten layers | The table of layers, each with a switch, count and drawing |
| Legend | Filter rows, kinds inside each row and the map key |
| Remembers the last filters | The device record |
| Streets stay visible | Total, spacing and names-first rules |

The check tool reads the published map data and lists every address, street, business and building that a search for its own full name does not return in the first eight rows. The list must be empty before the last milestone is finished. Places that share one name and city are met by their joined row. The tool also lists every place record whose icon has none of the ten tags. Only `campus`, `water` and `place`, which mark scenery and landmarks, may appear there.

## Art direction

- Use the full map's colours and fonts: panel on the page ground `#1c2928`, text `#f6f4eb`, detail text `#b9c7c2`, Inter for rows and Barlow Condensed capitals for the two headings. Gold `#ffcf36` stays reserved for the player and the selection, so a switch that is on is off-white with a dark knob, not gold.
- The search field is one line, 44 px high, with 16 px text, so phones do not zoom the page on focus. The caret and focus ring are white.
- A result has a 20 px drawing, one 16 px line and one 14 px line, with a thin rule between rows. The typed letters are bold in the result. There are no cards, shadows or coloured category blocks.
- The city question is one sentence and two equal buttons. Neither looks preferred.
- A switch is 36 by 20 px inside a 44 px row, with On or Off in words beside it.
- Marks are the icon set's tiles without changes. No glow, pulse or bubble is added. The gold street line has a 1 px dark edge, so it reads over pale land and buildings.
- At night, in rain and in every season the panel looks the same, because the map page does.
- Nothing here is drawn at reduced detail. It adds no triangles and no world draw calls. Tiles are vector drawings kept as images of 20 px at the screen's pixel ratio: 80 icons in two states at ratio 2, the map's highest, are 80 × 2 × 40 × 40 × 4 bytes = 1.0 MB in one style, inside the full map's 128 MiB. The worker may hold at most 12 MiB, chosen as about six times the raw address text.

## Milestones

```json
[
  {
    "title": "Search names on the map",
    "goal": "Add the Search button and panel, the worker, text reading, matching and order, and find buildings, codes, shops and streets in a names file built from the present campus data with mouse, touch and keyboard, including typing the letter M."
  },
  {
    "title": "Find addresses in both cities",
    "goal": "Read city-tagged address points from the map data, ask which city when both have the address, handle the four King Streets, offer the nearest real number, and recover from slow or failed data."
  },
  {
    "title": "Switch layers and read the legend",
    "goal": "Add the ten switches with counts, kinds and the map key, place marks under the total, spacing and names-first rules, retire the old campus marks on the chart, and remember the switches after a reload."
  },
  {
    "title": "Connect businesses, contacts and the player's places",
    "goal": "Join brands into one row, show all results on the map, add contacts without leaking addresses, and connect the player's places, commitments and transit drawing through the source and layer calls."
  },
  {
    "title": "Finish both cities, languages and speed",
    "goal": "Pass the full data check for both cities, English and French, large text, small screens and gamepad commands, meet the time and memory limits on Ralph, and leave all existing map tests passing."
  }
]
```

## Acceptance checks

No check has been run, because nothing in this item is built. The setups were only traced through the code. Run them on Ralph as Playwright browser tests in `tools/things/map-search-and-layers/`, started the way `tests/short-map-browser.mjs` starts: open the page with `?qa` and wait for `body.ready`. The capture harness cannot run them, because it replaces `performance.now` and `setTimeout` and always uses pixel ratio 1. Use it only for desktop still pictures, with a case whose `when` is `2026-10-13T10:00:00-04:00`, `sky` Clear and `seed` 41. Nothing below depends on the date or weather.

The desktop view is 1280 × 900 at pixel ratio 1, which gives a 774 px chart. The phone view is 390 × 844 at ratio 2 with touch, which gives 323.7 px. Start from the game's own start in the Arts Quad, 57.8 east and 58.1 south, yaw 1.438, pitch 0.084. Open the map and wait for `walk.hud.fullMap.settled()`, which the full map's first milestone delivers, before the first input. Type with 60 ms between keys and wait for `results`, never for a fixed time.

Milestone 1 delivers `hud.mapFind` with `?qa`, which tests reach as `walk.hud.mapFind`, the way the framework sets `hud.ui`. It has `hold(n)` and `release(n)` for worker answers, `fail('worker' | 'addresses')`, `records(kind, rows)`, `boxes()` for marks and label boxes, `counts()` and `events()`. Milestone 2 adds `tools/things/map-search-and-layers/addresses.json`, a small test extract of the real points on King Street, Park Street and Waterloo Street in both cities. Tests give it to `records('address', rows)`, because no address data exists in the project today. Fixtures given to `records` last until the page reloads and must be given again after one.

1. **Milestone 1, player view.** On desktop press Slash and type `dc`. The first row is Davis Centre. Press Enter. The map settles at a 1200 m span with the record's point at the chart's centre, within 1 px of (387, 387). The point is inside a building, so the pin's tip is at the landing the game returns, within 1 px of its projection and at most 110 × 774 ÷ 1200 = 71 px from the centre. `clearPin` has focus. Then try `mc`, `e7` and `centre davis`. The first rows are Mathematics & Computer, the building stored as `PSE` with E7 as a former code, and Davis Centre ahead of "Davis Centre · CIM". `colombia` lists Columbia Icefield, Columbia Crossing, Columbia Place and Columbia Street West.
2. **Milestone 1, wide view.** Zoom out with the wheel to 22,000 m, open Search and type `king street`. The view stays at 22,000 m until a row is chosen. The present data gives exactly two street rows, King Street North and King Street South, both in Waterloo. The chart rectangle is the same before and after opening the panel.
3. **Milestone 1, edge case.** Type `Molly Bloom` with real key events, including M. The map stays open and the text is complete. Press Escape once and the panel closes. Press M and the walk resumes. The game cannot start without the framework, so test the rule in `src/input.ts` with a unit test that builds `Controls` on stub elements and installs no filter. M from a text input does not call `toggle`, and M from a range input does. Press Slash, then L, then Slash again, and expect one open panel each time and no error from `mapSubview`. Then hold answer 1, type another letter, release answer 2 and then answer 1. Only the rows of answer 2 appear, and `events()` has no `results` for answer 1. Fail the worker twice and `dc` still finds Davis Centre.
4. **Milestone 2, player view.** Load the test extract. Type `115 park street`. The question appears with Waterloo first, and no address row stands beside it. Choose Waterloo. The pin is at (1604.6, 1170.1) at a 600 m span. Repeat with Kitchener and expect (3092, 2343.4). Both lie outside the built world today, so the pin stays exactly there and the card says "Not built yet". Type `115 park street kitchener` and expect no question.
5. **Milestone 2, wide view.** Type `220 king`. Expect the question. Waterloo gives North at (1427.4, −578.8) and South at (2043.6, 1197.7). Kitchener gives West at (3963.1, 2035.9) and East at (4585.8, 2401.5). Compare the results' points, because only the North one is on built land, where the pin moves to its landing. Then choose the street King Street North. Its address points run from −4381.2 to 527.6 south, so with the extract as its extent the span is 4908.8 × 1.25 = 6136 m, and the gold line is wholly inside the chart.
6. **Milestone 2, edge case.** `980 king street west` gives one row in Waterloo and `972 king street west` one row in Kitchener, both without a question. `301 king street north` says the nearest is 303. `300 king street south` offers only the street, because the highest number is 244 and 300 − 244 = 56 is more than 20. `king street south kitchener` prints the West and East line. Run all 31 exact doubles and expect 31 questions. Hold the address data for 8 s, expect the failure line, press Retry, release it, and expect the rows for the text still in the field.
7. **Milestone 3, player view.** On desktop at the opening view, give Food the 45 food places of the names file, or the city data once it exists. Open Filters and turn on Food. Marks appear within 100 ms. The row's shown number equals the number of food marks in `boxes()`, and its total equals the records inside the chart. Reload the page, open the map and find Food on. Take screenshots with every layer off and with every layer on. Each street name in the first is also in the second at the same place.
8. **Milestone 3, wide view.** At 22,000 m give Food a test grid of 40 × 40 records, 500 m apart, centred on the view, and give Hospitals its three records. Turn on all layers. Expect no more than 49 marks, since floor(774² ÷ 12,000) = 49, covering at most 49 × 400 ÷ 599,076 = 3.27 percent. Every two marks are at least 44 px apart across or down. All three hospitals are shown unless a protected label covers one. On the phone expect no more than 8 marks.
9. **Milestone 3, edge case.** Use the three hospital records only. In the opening view the Hospitals row says 2.8 km to WRHN @ Midtown, and pressing it flies there. Drag 20 px back and forth ten times across a full Food layer. A mark that stays inside the chart and clear of labels does not go and come back. Write a damaged record to the storage key `waterloo.thing.1.map-search-and-layers` and reload. Expect the defaults, the line that filters cannot be saved, and the damaged text unchanged after a switch is pressed. Call `walk.things.stop()` and `walk.things.restart()` 20 times, which stops every feature together, and expect the counts of listeners, workers and layers to return to their first values. In a unit test attach to `chart`, remove the handle and require the campus marks to return, since the whole game's stop also stops the icon set. Make the worker, the names file and `attach` fail during setup, one at a time, and require the game and the map to start.
10. **Milestone 4, player view.** Supply 18 Tim Hortons records in Waterloo and 32 in Kitchener. Type `tim h`. Expect one row reading 50 places, then the nearest first. Show all on the map gives no more than 49 marks, and clearing the text removes them. With the names file alone the row reads 6 places: five food places and one shop, whose block joins it.
11. **Milestone 4, wide view.** At 22,000 m register a home, a commitment and a transit line from test owners. Home and commitment are drawn even with every public layer on. Turning Transit off hides the line and stops and leaves the ION track.
12. **Milestone 4, edge case.** With `records('contact', rows)` add one contact with a known address and one without, since a real phone contact has no address. The second shows "Address not known" and no action, and its position appears nowhere in results, events or the page. Set `permitted` to false on the first while its row is marked. The row goes at the next contact event and Enter does nothing. Registering a second contact source is rejected.
13. **Milestone 5, player view.** In French, type `220 rue king sud waterloo` and expect 220 King Street South at (2043.6, 1197.7), printed in the French form. At the largest text size on the phone, the field, question buttons and first row fit without sideways scrolling, and every target is at least 44 px high.
14. **Milestone 5, wide view.** Run the coverage tool on the published map data. For each city expect no unfound name and no untagged icon except `campus`, `water` and `place`. Turn on all layers at 22,000 m, in the opening view and in downtown Kitchener centred on (4200, 2230) at 1200 m. Compare each with every layer off. All labels of priorities 2 to 9 match.
15. **Milestone 5, edge case.** At 320 × 480 and 480 × 320, open both panels. The two buttons cover no numbered place at opening, the credit stays visible, and a 196.4 px chart takes no more than 3 marks. With Filters open, call `click()` on `#conditions` from the test, because the panel covers that button, and expect Filters to close and the weather panel to open. Close it and expect the two buttons to return. Run every test listed under Existing code.
16. **Milestone 5, performance.** Load both cities' full address data. Type `220 king street west kitchener` 20 times at 60 ms for each key, then switch all ten layers on and off 20 times, then drag across downtown Kitchener for 10 s. Last key to rows is at most 150 ms, worker search at most 50 ms and one placement at most 2 ms, each at the 95th percentile. No main-thread task from this feature exceeds 12 ms, and the worker holds at most 12 MiB.

There is no check of reduced against full detail, because this item draws nothing at reduced detail.

## Out of scope

- The camera, labels, pin, travel card, city tabs and built edge belong to `full-map-screen`. The drawings belong to `map-icon-set`.
- Address points, roads and place records, and their licences and credit, belong to `city-map-data`.
- Room numbers and the way to a room belong to `room-and-building-finder`. Opening hours, ratings and directions belong to `maps-app-backend`.
- The waypoint and the route belong to `waypoints-and-gps-route`. Bus lines and live vehicles belong to `transit-map-overlay`.
- Search by voice, postal code, coordinates or a sentence with conditions, such as "cheap pizza open now", is not included.
- Saved or recent searches are not kept, because the request asks only for filters to be remembered.
- The minimap keeps its own marks and does not follow these switches. `minimap-radar` decides that.
