# Maps app

## Summary

The Map tile on the phone opens a live street map of Waterloo and Kitchener with the player's own marker on it. The player searches for a business, sees whether it is open, its rating and its phone number, and gets there on foot, by transit or by car. They can call the business or text the place to a friend from the same card. Friends who agree to share their location appear on the map until the share ends, and the player can share back and stop at any time.

The app draws the same map data as the pause map. It owns the phone's map view, the place card, the directions card and the location shares. It does not own the search, the routes, the opening hours, the ratings or the calls. It asks their owners for them.

## References

All pages were read on 24 December 2026. No footage could be played for this spec, so every press count and every time below that comes from no page is marked chosen. Milestone 3 asks for a measured comparison.

- [Get directions in Google Maps](https://support.google.com/maps/answer/144339?hl=en&co=GENIE.Platform%3DAndroid), undated live help page. The order is place, Directions, then a way of travelling, and each way shows its own time. Take that order and the time on each way. Leave out leaving later, several stops and saved routes.
- [Search locations in Google Maps](https://support.google.com/maps/answer/3092445?hl=en&co=GENIE.Platform%3DAndroid), undated live help page. A place shows its address, hours, phone number, rating and reviews, and a search can be a category. Take the contents of the card. A search summary, not the page, adds that the hours row says open or closed and opens into the week, and that the rating carries its count in brackets. Take both.
- [Google Maps location sharing](https://support.google.com/maps/answer/7326816?hl=en&co=GENIE.Platform%3DAndroid), undated live help page. Sharing is off until a person turns it on, is given to named people and can be stopped for each one. Take all three. Leave out the battery level, which tells the player nothing useful.
- [WhatsApp live location](https://faq.whatsapp.com/480865177351335/?cms_platform=android), known only from a search summary. It offers 15 minutes, 1 hour and 8 hours. Take the three lengths.
- [Mobile Phone, GTA Wiki](https://gta.wiki/w/Mobile_Phone), edited 2 December 2026. In GTA V the player keeps moving while a call is up, and calls bring taxis and services. The page documents no map app on the phone. Take the call that starts from a place and the freedom to walk. The phone map itself follows real phones, not GTA V.
- [Interaction Menu, GTA Wiki](https://gta.wiki/w/Interaction_Menu), known only from a search summary. Quick GPS sets the nearest shop of a kind as the waypoint in a few presses. This app must reach a nearby café in no more presses than its own count in "Player experience".
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/), 12 December 2024. Take 4.5:1 for text, 3:1 for symbols and a control for every drag.
- [OpenStreetMap copyright](https://www.openstreetmap.org/copyright). The map must show the credit "© OpenStreetMap contributors".
- Project specs: `phone-shell`, `waypoints-and-gps-route`, `map-search-and-layers`, `full-map-screen`, `phone-calls`, `business-hours-and-staffing` and `reviews-and-ratings`, all in `design/specs/`. `city-map-data` and `maps-app-backend` have only wishlist entries. This spec states what it needs from both under "Interfaces".

## Player experience

**Lunch near the plaza.** The player opens the phone and presses Map. Streets appear with their marker in the middle, pointing the way they face. They press Food. Five marks and a list appear, nearest first. Lazeez Shawarma is 30 m away. They press it. The map moves to it and a card says it is open until a given time, with its rating and its number.

**Going there.** They press Directions. Walk, Transit and Drive fill in one after another as each route is found. They press Walk, then Start. The same violet route appears on this map, on the minimap and on the ground. From the phone’s Home page to a route is six presses: Map, Food, the row, Directions, Walk and Start. Walk is already chosen for a player on foot, so five are enough.

**Calling first.** The card says the kitchen is closed. They press Call anyway. The phone's call screen opens and the after-hours message plays. When the call ends they are back on the same card.

**Telling a friend.** They press Share and choose Sam. The text "Lazeez Shawarma" goes to Sam with the place attached. One press sends one text.

**Finding Sam.** They open People and press "Ask where Sam is". Sam is nearby and free, and a moment later texts "I’m at South Side Marketplace." Sam is a friend, so Sam's marker also appears on the map for an hour. It moves along the street as Sam walks. When Sam goes into a building the marker rests on the building and names it, but never the floor or the room. The player presses Directions and the route follows Sam.

**Being found.** The player shares their own location with Sam for 15 minutes. A line at the top of People says who can see them and until when, with Stop beside it. Stop works at once.

**What it feels like.** The map answers the finger. The world does not pause and the marker keeps moving while the player reads. Nothing on the card is invented. If the hours are not known, the card says so.

## Behaviour and numbers

### Opening and layout

The app takes the Map tile that `phone-shell` reserves for it at index 3. Its root page is `map`. The other pages are `results`, `place`, `directions`, `people`, `share` and `review`. Back returns one page, and Back on `map` goes Home.

The numbers in the phone column come from `phone-shell`: a 304 × 494 px panel with an 8 px border, 16 px padding, a 44 px header and a 4 px gap. That leaves 304 − 48 = 256 px by 494 − 48 − 48 = 398 px.

| Part | Panel | Full |
| --- | --- | --- |
| Content | 256 × 398 px | Up to 720 px wide, whole safe height |
| Search field | 204 × 44 px, then 8 px and a 44 px Filters button | Same height, field fills the row |
| Map | The rest: 398 − 52 = 346 px high | The rest |
| Place card with a one-line name | 137 px, leaving 209 px of map | Same card, 360 px wide at the lower left |
| Place card with a two-line name | 162 px, leaving 184 px | Same |
| Directions card, no search field | 184 px, leaving 214 px | Same |

The place card is 8 px padding, a 25 px name line, a 22 px status line, a 22 px detail line, an 8 px gap, 44 px buttons and 8 px padding: 8 + 25 + 22 + 22 + 8 + 44 + 8 = 137 px. The directions card is 8 + 22 title + 8 + 56 ways + 8 + 22 detail + 8 + 44 Start + 8 = 184 px.

When the content is under 300 px high, as it is on a phone held sideways, a card takes the whole content area and a Map button returns to the map. This limit is chosen because a 137 px card and its search row leave under 111 px of map below it.

The card scrolls when its text is larger than its space. Its buttons stay visible. Directions, Call and Share are 80 px wide with 8 px gaps, 3 × 80 + 2 × 8 = 256 px. When any label does not fit on one line at the chosen text size, the buttons stack at full width.

On the map stand four 44 px buttons with 8 px gaps: plus, minus and Locate on the right, 148 px in total, and Full map on the lower left. The credit is 12 px text below Full map. Buttons and credit stay above any card.

Hand view shows one line: the next turn and distance when a route is on, else the name of the open place, else "Map". It takes no input.

### Camera

North is up. The projection is x = W × (0.5 + (east − centreEast) ÷ span), where W is the map width and span is the metres across it. The same scale applies to y, with south down the page.

| Value | Number | Source |
| --- | --- | --- |
| Opening span | 600 m, centred on the player | Chosen: 600 ÷ 256 = 2.34 m per px, so a five minute walk of 399 m stays near the view |
| Smallest and largest span | 120 m and 22,000 m | `full-map-screen` |
| Plus and minus | Span ÷ 2 and × 2 | Chosen: 600 m reaches 120 m in 3 presses |
| Wheel | 100 px of wheel changes the span by √2, about the pointer | `full-map-screen` |
| Zoom ease | A time constant of 80 ms, so 95 % is done in 240 ms | `full-map-screen` |
| Move to a place | 450 ms, or at once with reduced motion | `full-map-screen` |
| Drag starts after | More than 6 px | `full-map-screen` |
| Arrow keys | 64 px for each press | Chosen: a quarter of the panel's width |
| Span at a chosen place | The smaller of the present span and 600 m | Chosen: the place's street and its neighbours are named |

The camera follows the player until the player drags, zooms about another point or opens a place. Locate centres the player again and turns following on. Turning in the world turns the marker and never the map.

A press moves nothing until it has travelled more than 6 px. Release at 6 px or less is a press on what lies below: a person first, then a mark, then a business, then a building. If nothing lies there, a pin drops at that point and opens a card with the nearest address, or "Dropped pin" when no address lies within 50 m, a chosen limit of about two house lots. A second finger turns the press into a pinch and cancels it as a press. Escape, lost capture, a locked phone or a hidden page cancels the press. No input is stored for later: a press on a button that is not ready does nothing.

Marks follow the limits of `map-search-and-layers`: floor(C² ÷ 12,000) marks, at most 120, 44 px apart, never over a street name. C is the shorter side of the visible map. At 209 px that is floor(3.64) = 3 marks and with no card, at 256 px, floor(5.46) = 5. A chosen result is always drawn and counts as one. `map-icon-set` already accepts a `phone-map` surface in `attach`, which nothing uses today. It stops at 8 marks 20 px wide, too few for Full, so draw the marks here with `render` and leave that surface free.

### Search

The field calls `search(text, {near, limit, signal})` 80 ms after the last key and cancels the one before it. `near` is the player. Rows are 44 px high. The first 8 show, and "More" adds 8 up to 48. A row shows the icon, the name, the status and the distance, for example "Lazeez Shawarma, Open, 30 m". Distance is a straight line, rounded to 10 m under 1,000 m and to 0.1 km above.

With the field empty, three rows offer Food, Washrooms and Transit, then the other groups. A category lists its places by distance. Open places are not moved ahead of closed ones, because the list must not reorder while it is read at closing time. The list keeps its order until the next search.

The Filters button shows the ten switches of `layers`. They are the same switches as on the pause map, so turning Parking on in one turns it on in the other. When an address exists in both cities the app shows the question and the two city buttons that `search` returns. The search text is never saved.

### Place card

| Line | Shows | When not known |
| --- | --- | --- |
| Name | Up to two lines, then an ellipsis. The full name is in the accessible label | Always known |
| Status | "Open until 22:30", "Closes in 25 min", "Opens at 07:30", "Opens Monday at 16:00" or "Closed" | "Hours not known" |
| Detail | Rating and count, kind, distance: "4.2 (18), Food, 30 m" | "No ratings yet" |
| Buttons | Directions, Call, Share | See below |
| Below, by scrolling | Address, phone number, the week's hours, notices, photos, reviews | The line is left out |

Hours come from `publicView(place, instant)` at the game clock's instant. A place is open from its opening minute up to and not including its closing minute. "Closes in" replaces "Open until" in the last 30 minutes, a chosen value that covers the 8 minute walks between campus and the plaza with time to order. Minutes round up, so the last shown is "Closes in 1 min". An opening more than 6 days ahead shows its date, "Opens January 4 at 16:00", because a weekday alone would mean the wrong week. The week starts with today, lists seven days and prints an exception, such as a holiday, in place of the usual hours. The card updates when the clock reaches `nextChange` and when the owner reports a change, not on every frame.

The status describes posted hours. When the owner says the place is not serving inside its hours, the card shows its notice, for example "Kitchen closed today", in place of the status.

The rating is the owner's whole number of tenths, printed with one decimal, never rounded again. "Write a review" shows only when `canReview` allows it. The review page has five stars, "Add a line" and a text field. Its limit is 280 characters and 900 bytes. Post waits for the owner's receipt. A failed post keeps the draft.

### Call

Call passes the place's business key to `phone-calls` with the origin `maps`. The call starts on release, once. The button is disabled from the press until the owner returns a serial or a refusal, so a second press makes no second call. The app is suspended while the call screen is up. When the call ends the same card returns with the same scroll and focus.

A closed business can be called. A place with no number has no Call button. When the phone has no service the button stays, disabled, with the reason under it.

### Directions

Opening `directions` asks `preview(goal, travel, signal)` for Walk, Transit and Drive at the same moment. Each way shows a small moving line until its answer arrives and then its time and distance. The answers may arrive in any order and never move the buttons.

- **Walk:** the time is the route's seconds at 1.33 m/s, rounded up to a whole minute with a least value of 1.
- **Transit:** the time includes waiting. The detail line names the first departure, the line and the stop. If walking takes no longer, the detail says "Walking is quicker".
- **Drive:** shows the distance. It shows a time only when `maps-app-backend` returns seconds that include traffic. Until then no time appears, because `waypoints-and-gps-route` found that a time without traffic misleads.

The chosen way is Drive when the player is in a car and Walk in all other cases. The map fits the chosen route inside a margin of 32 px. "Steps" opens the list of turns.

The start is the player's position when the page opens. When the player has moved more than 15 m, the same distance that replaces a route in `waypoints-and-gps-route`, the app asks again for the ways that have answered. A way keeps its old figure until the new one arrives.

Start calls `set` with the goal, the label and the chosen way. The card changes to "On your way" with the distance left and Stop. Stop calls `clear`. If a job already holds a route through `guide`, the waypoint owner shows only the newest request, so the player's route replaces the job's on screen and the job's returns when the player's ends. The card then says "Your other route returns after this one". If a job starts a route later, the player's waypoint is hidden, not lost, and the card says "Paused for your current job".

The walking time carries the words "at least" when the owner marks the wait at lights as unknown (`unknownWait`), for example "570 m, at least 8 min". The waypoint clears by itself on arrival, within 8 m on foot, and the card then says "You have arrived".

### Share a place

Share lists the player's contacts by most recent message. Pressing a name and then Send sends one text through `messaging-backend` with intent `note`, the place name as its body and a `location` attachment. The attachment key is `place:` and the place's key, or `pin:` and a number for a dropped pin. A dropped pin goes to the nearest metre.

`messaging-backend` fixes how a send is made. Every command carries `{producer, event, serial, expected, instant}`. `serial` must be `serial(producer) + 1`, `expected` must be the present `revision()` and `instant` the present game instant. Any message between residents raises the revision, so make the stamp on release of Send, never when the page opens. Use the producer `phone-maps-app` and an event ID made from the page's own number, and act on the result:

| Result | What it means | What the app does |
| --- | --- | --- |
| `committed` | The line exists, and may still be `queued` | Follow its status in `history` |
| `stale` | Another line was written first. Nothing was saved | Make a new stamp with the same event ID and send again, at most 3 times, a chosen limit |
| `duplicate` | This exact command was saved before | Treat it as committed |
| `invalid` or `unavailable` | Nothing was saved | "Not sent" with the reason and Try again |

If the app does not know whether a command was saved, send the identical command again. The same event with any changed field returns `invalid`, so never restamp a command that may have been saved. When a saved line later becomes `failed`, Sam never received it. Try again then makes a new line with a new event ID.

The page shows Sending while the line is `queued`, Sent once it is `sent`, `delivered` or `read`, and "Not sent" with Try again when it is `failed`. Any committed send deletes the player's unfinished draft to that person. Before sending a place or a question, read `draftText('player', person)`, and after the commit write it back with a `draft` command.

### Shared locations

People has two parts: "Can see you" on top and "You can see" below it.

**Asking.** "Ask where Sam is" sends the existing `location` intent, "Where are you?", to one contact. A group cannot be asked. The thread screen already has the same question as a button, and an answer to either press counts.

Today every resident answers "I’d rather keep my location private." `messaging-backend` can also say "I’m at" and a place, but only when its optional `access.place(actor, to, instant)` source returns a name, and `src/things/messaging-backend/thing.ts` supplies none. Milestone 5 adds that source, as "Interfaces" describes. It returns nothing for a rival, or when the resident's position is not known.

The answer is not instant. The resident reads the question 1,034 ms of game time after it is delivered and answers 734 ms later, 1,768 ms in all, and only while free. A resident who is asleep, on shift, in class or driving, and anyone between 23:00 and 07:00, answers later. Until then the row says "Asked at 14:05. No answer yet". The app adds a live share only after an "I’m at" answer, by how the resident feels about the player at the instant the answer line is created.

| Stage from Sam to the player | After "I’m at" |
| --- | --- |
| Rival | Never says "I’m at". The private answer is the only one |
| Stranger or acquaintance | No share. The text is the only answer |
| Friend | Live for 1 hour |
| Close friend | Live for 8 hours |
| Partner | Live until either stops it |

The lengths are those of the live location reference. Matching them to closeness is chosen, so that knowing someone well is worth something. Times are game time. Asking the same person again within 10 game minutes shows their last answer and sends nothing. That wait is chosen to stop a player from flooding a friend.

**Showing.** While the map or People is on screen, the app reads each shared person every 2 s of game play. At a walk of 1.33 m/s that is 2.7 m, about 1 px at the opening span. In a car at 50 km/h it is 27.8 m, or 12 px. The marker moves straight to each new point with no guessing ahead. The app reads nothing while it is hidden.

A person outdoors is shown at their position to the nearest metre. Indoors they are shown at the building's main entrance with the building's name. The app never shows a floor, a room or a home's unit number. When the provider returns no point, the person stays at their last point, greyed, with "Last seen 14:05". Residents have no battery or signal in the game today, because the phone network models only the player's phone, so the app never claims that a resident's phone is off.

**Following.** Directions to a person sets a waypoint with their name. When their point has moved more than 15 m from the waypoint, the app calls `set` again. A walker needs 15 ÷ 1.33 = 11.3 s to go that far, so with a reading every 2 s the waypoint moves every 12 s. Reaching Sam clears the waypoint by the owner's 8 m arrival rule. Following ends there, the app calls `set` no more, and the card says "You have reached Sam" with Directions to start again. Clearing the waypoint anywhere, or setting another, also ends following. When the share ends the waypoint stays at the last point, and the card says "Sam stopped sharing".

**Ending.** A share ends at its time, when either person stops it, when the stage falls below friend, when the contact is blocked or removed, or when the person dies. Stages also fall by themselves, because closeness decays each week. Learn of these through `relationships.subscribe({from: person, to: 'player'}, fn)`, the phone network's `subscribe('player', fn)` with the type `contactsChanged`, and `death` on the resident's record, and check all three again at each read. The network's listener runs inside its change, so only mark the shares there and settle them in the next update. At that step remove the point from the map, the list, the accessible text and the QA record, and refuse later reads. "Sam stopped sharing" is the only wording, whatever the reason.

**Sharing back.** The player chooses a person and 15 minutes, 1 hour or "Until I stop". Sharing is off for everyone until then. A small location symbol stands in the app's header while anyone can see the player. Sam's own behaviour may read the share through `whereIs`, for example to meet the player. It must not be used to place Sam near the player.

### Order of events

For one press on Start:

1. Release lands on the same enabled button.
2. Check that the goal still exists and that the reader may still see it.
3. Call `set` and read its result.
4. On success change the card, then announce "Route to Lazeez Shawarma". On `outside` or `invalid` keep the card and show the reason.

For a share that ends: refuse new reads, remove the marker, freeze the waypoint, change the list, save, then notify.

## States and edge cases

- **Phone locked, taken away or borrowed.** Blank the map, the search text, the card and the people at once. Cancel all requests. A borrowed phone shows the map with no player marker of its own, no people and no reviews to write.
- **No service, airplane mode or no data left.** The streets, the player's marker, search by name, and walking and driving routes still work, because a player must not be stranded. Hours, ratings, photos, transit, Call, Share and People need service. They show the reason and Try again. Details already on screen stay with "Updated 14:05".
- **Flat battery.** The phone is off and the app is gone. An active waypoint stays, because the player already knows the way.
- **Data cost.** Opening a place's online details admits 1,024 bytes once, as the network's default page does. This applies only once an owner of hours, ratings or place details is installed, because `places.json` is part of the game and costs nothing. Returning to the same card within the same session is free. The network saves every used event ID for good, so the ID must hold a session number that is saved and raised at each start, as well as the place key. Map sheets cost nothing. Messages and calls are admitted by their own owners and never twice.
- **Slow or failed map data.** Draw what has arrived and hatch the rest. "Part of the map could not load" appears with Retry. The app's own load gives up after 5,000 ms, as the shell sets.
- **Slow or failed directions.** After 5,000 ms a way shows "No answer" and Try again. The other ways are not held up.
- **No route.** Show "No way to walk there" and keep Start off for that way only. Transit with no more service shows the text the waypoint owner returns, such as "No service before 05:42".
- **Late results.** Every request carries the page's number and an `AbortSignal`. An answer for an earlier search, place or start is dropped.
- **A place closes, moves or is demolished while open.** Closing changes the status. A retired place shows "No longer here" and loses its buttons. The map stays.
- **Closing minute.** At the closing instant the card says closed. A call or route begun before it goes on.
- **Closed roads.** The route owner replans. The card takes the new time without a message.
- **Player indoors, underground or on another floor.** The marker stands at the building's entrance point with an outline, and routes begin through the building as `navigation` allows. The app does not draw floor plans.
- **Player in a vehicle.** A passenger may use everything. The shell decides what a driver may open. The app adds no rule of its own.
- **Outside both cities or on an unbuilt block.** The map keeps drawing. A place that is not built says "Not built yet" and offers no Start.
- **Fight, fall, arrest or death.** The shell closes the phone. The route stays by the waypoint owner's rules. After a respawn People keeps the shares that have time left.
- **Two places with one name.** Rows show the street or the building under the name. If the names and lines still match, add the distance.
- **Time jump.** Sleep or a clock change ends every share whose time has passed, in one step, before the map is drawn.
- **Reload.** Save live shares in both directions with their ends, the session number, the grants for places that were sent, the last command whose result is not known, and dropped pins that were sent. Do not save positions, search text, the camera or the open page. After a reload the app opens on the player. `messaging-backend` keeps its own serials and lines.
- **A place still queued at a reload.** Messaging checks every queued line during its own setup, which runs before this app can attach its adapters. The line therefore fails with "Not sent". Try again on it makes a new line, and Sam sees one message because the failed one never arrived. An unanswered question is kept by messaging. Any answer it writes before this app has attached its place source is the private one.
- **Limits.** Keep at most 32 live shares and 64 sent pins. Both are chosen to be above any contact list a player is likely to fill. The oldest pin goes first, and its text then says "Place no longer available".
- **Storage refuses a write.** The share works for the session and People says "Not saved".
- **Something fails at startup.** The feature host has no partial start. An error thrown from this app's `setup`, or an ID in `requires` that is not installed, stops every feature and the map. So `setup` must catch its own failures. If `places.json` or a style file is missing or invalid, log one line, start without it and show "Place details could not load". If the shell refuses the registration, leave the old tile, which opens the pause map.
- **Something fails while running.** An error thrown from `update` makes the host release this app and everything that requires it, and the rest of the game goes on. The registration's remover then runs and the tile opens the pause map again. Errors in button handlers and promises do not reach the host, so catch them in the app.
- **Stop and restart.** The host stops and starts all features together, never one alone. Late answers from before a stop are dropped by `ctx.signal`.
- **Large text, long names and right-to-left text.** The longest name in the campus data is 50 characters, "Yunshang Rice Noodle & Yang’s Braised Chicken Rice". It takes two lines at normal size and must never push a button off the card. The map itself is never mirrored.

## Interfaces

Put runtime code in `src/things/phone-maps-app/`, tests and tools in `tools/things/phone-maps-app/`, and icons that the map icon set lacks in `public/assets/things/phone-maps-app/`. Export a Thing with ID `phone-maps-app`, `scope: 'world'`, `version: 1`, an `accepts` guard for the saved record and `save()`, and call `ctx.checkpoint()` after each change to a share, grant or sent pin. Read the record from `ctx.saved`. It requires these services, which are installed today: `ui-framework`, `map-icon-set`, `game-clock`, `player-activity-state`, `localized-text-system`, `save-state`, `world-streaming`, `navigation` and `phone-network-and-numbers`, from Milestone 4 `messaging-backend`, and from Milestone 5 `relationships` and `resident-model`. `phone-shell` joins the list at Milestone 1. Add each other design-only dependency to `requires` in the change that adopts it. `ctx.get` throws for an ID that is not listed, and a listed ID that is not installed stops the start. Release everything through `ctx.onCleanup`.

**What must exist before each milestone.** None of these items has code today.

| Milestone | Needs |
| --- | --- |
| 1 | `phone-shell` Milestone 3, which delivers `registerApp`, app mounts and suspension |
| 2 | Nothing more. Search, hours and ratings use fallbacks or fixtures |
| 3 | `waypoints-and-gps-route` Milestone 4, and its Milestone 5 for the Transit way |
| 4 | `phone-calls` Milestone 2 for Call, and the waypoint item's Milestone 4 for the player's `location` adapter |
| 5 | The same waypoint milestone. A `people` provider for residents who are not nearby |
| 6 | `city-map-data` for Kitchener |

If one of these is missing, build the part that does not need it, keep the fallback in the table below and list the checks that could not run.

The app gives other items these calls:

- `open(route, reference)` opens the phone on a page, for example `open('place', key)`. It returns `ok` or the shell's reason.
- `pick(owner, {title, start, accept, signal})` lets the player choose a point on the map and returns its position, label and place key, or nothing when cancelled. `accept(point)` may refuse a point with a reason. Ride hailing and food delivery use it.
- `track(owner, {id, label, icon, read, open})` adds a moving marker and returns a remover. `read(instant)` returns a point or nothing. It is read every 2 s, like a shared person. One owner may have 4 markers, a chosen limit that covers a ride, two orders and a parked car.
- `whereIs(viewer, person, instant)` returns a point only while a share from that person to that viewer is live. It is the only reader of shared positions.
- `people(provider)` attaches the owner of residents' positions and returns a remover. The provider returns the outdoor point, or the building key, for a person at an instant. The first call replaces the built-in nearby provider. A second one throws until the first is removed, and removing it brings the built-in one back.
- `subscribe(fn)` reports `shareStarted`, `shareEnded` and `placeOpened`, without positions. Listeners run after the change is saved. An error in one is logged and does not stop the others.

`open` with an unknown page and `track` with an unknown icon return `invalid`. They never do nothing in silence.

| Owner | What the app uses | State today and fallback |
| --- | --- | --- |
| `phone-shell` | `registerApp`, the Map slot, preview mount, `can`, `admit`, `complete`, `release` | Design only. `registerApp` arrives with that item's third milestone, so the app cannot run in the phone before it. The old Map tile stays |
| `city-map-data` | `manifest()` and `page(key, detail, signal)`, as `full-map-screen` defines them | No spec. Read `WorldStreaming.vectors(key,'map',signal)` through the full map's adapter, `source.ts`. If the full map has no code yet, write that adapter here with the same two calls and move it when the full map arrives |
| `map-search-and-layers` | `search`, `layers` | Design only. Search the names in this app's `places.json` with a plain prefix match on each word, list its food places under Food, and hide Filters. The running game never loads `campus.json` whole |
| `maps-app-backend` | `place(key, instant, signal)` with name, kind, address, hours, rating, number, notices and photos, and `seconds(route, 'drive', instant)` | No spec. Build the card from the rows below and leave out photos and driving time |
| `business-hours-and-staffing` | `publicView(place, instant)`, the next change and next opening from `status(service, instant)`, and `subscribe(filter, listener)` | Design only. "Hours not known". Never guess hours |
| `reviews-and-ratings` | `rating`, `page`, `canReview`, `draft`, `post` | Design only. "No ratings yet" and no review button |
| `phone-network-and-numbers` | `businesses()`, `business(key)`, `admit` | Installed. It gives the number |
| `phone-calls` | `place(target, {origin: 'maps'})` | Design only. Show the number and a disabled Call with "Calls are not available yet" |
| `waypoints-and-gps-route` | `preview`, `set`, `clear`, `read`, `resolver` | Design only. Hide Directions |
| `navigation`, transit provider | Reached only through the waypoint owner | No Transit way without a provider |
| `messaging-backend` | `send`, `serial`, `revision`, `history`, `draftText`, `subscribe`, `connect`, and the new `places(fn)` below | Installed, except `places` |
| `relationships` | `read(person, 'player').stage`, `subscribe` | Installed |
| Residents' positions | `people(provider)` | No owner knows where every resident is. `offscreen-city-simulation` moves vehicles and crews, not residents. Milestone 5 ships one small provider, for bodies near the player only. A distant friend gives the private answer |

**Where a resident is.** Milestone 5 makes these two additions.

- The nearby provider looks for the resident among `ctx.people.selected`, the bodies the crowd keeps near the player, by comparing `resident.resolve('city', body.id)` with the person's ID. `position()` in `src/things/messaging-backend/thing.ts` does the same today. It returns the body's point, or the building key when the player and that body are in the same active room. It returns nothing for anyone else. When a daily routine owner exists, that owner calls `people` and replaces it.
- `messaging-backend` gains `places(fn)`, which accepts one function, throws for a second one and returns a remover. Its `access.place` calls that function. This app's function returns the building's name, or the nearest named place within 30 m, a chosen limit of about one shopfront row, or "a street nearby" when there is none. It returns nothing for a rival or a person with no point. Record which answers were given, so that the app never has to read the words of a message to know that a share may start.

`places.mjs` in the tools folder builds `public/assets/things/phone-maps-app/places.json` from `campus.json` and the network's directory. It joins each shop or food point to its business key, point and building, and gives it a kind. The number is read live from `business(key)`. A shop record holds only an ID, a name and an outline, so the kind comes from a table written by hand in the tool. Without it, Waterloo Walk-in Clinic and Pharmasave would stand under Food. The tool stops with an error for a shop that is not in the table. `reviews-and-ratings` plans a `places.json` of its own that holds the same business key, so join the two by that key.

**Location grants.** `messaging-backend` accepts one `location` adapter for each person and checks the attachment for the sender and for each recipient. `waypoints-and-gps-route` holds the player's adapter. This app must not attach a second one, which throws "Already attached". It registers `resolver('message', fn)`, and the player's adapter must ask that function in its `grant`. For each resident who is sent a place, the app attaches a small adapter that has only `grant`. Messaging calls it first with no attachment, to check the account, and then with one, so it answers yes to the first and yes to the second only for grants given to that resident. If the player's adapter is missing, a send returns `invalid`. If Sam's is missing, it returns `unavailable`. Messaging asks again before it delivers and each time a thread is read, so attach Sam's adapter before the send, keep it while Sam holds a grant, and attach it again in `setup` from the saved grants. The thread screen shows no attachment today. The waypoint item's Milestone 4 adds its "Set waypoint" button there.

**Existing code that changes.** `src/connections.ts` opens the pause map from the Map tile. That action, `this.map(false)`, becomes the Full map button. It closes the phone and pauses the world, as the tile does today, and closing the pause map does not reopen the phone. `src/main.ts` gains a `mapsAppQA` getter beside `phoneQA`. `src/things/messaging-backend/index.ts` and `thing.ts` gain `places`. Every label goes in `src/things/localized-text-system/messages.ts` in English and French. Update and run again:

- `tests/play.mjs` and `tests/conditions.mjs`
- `tests/map-icon-set.test.mjs` and `tests/ui-framework.test.mjs`
- `src/things/messaging-backend/messaging.test.mjs`
- `panel-check.mjs` and `map-check.mjs` in `tools/things/ui-framework/`
- `phone-check.mjs`, `map-check.mjs` and `fixture.mjs` in `tools/things/map-icon-set/`
- `city.mjs` in `tools/things/localized-text-system/`
- `check.mjs` in `tools/things/phone-network-and-numbers/` and in `tools/things/messaging-backend/`, and the phone shell's own check once that item has one

**For later items.** `phone-ride-hailing-app` uses `pick` and `track`. `phone-food-delivery-app` uses `track` for the courier. `player-vehicle-persistence` uses `track` for the parked car. `phone-messages-app` opens a shared place with `open('place', key)`.

## Coverage

The app must work everywhere in both cities, on every place the data owner publishes.

- **Now:** `public/assets/campus.json` holds 126 shops and 45 food points, 171 businesses in all. The phone directory lists 217 businesses. Every one of the 171 must open a card, and each one with a directory row must show its number.
- **Streets now:** 64 sheets of 512 m from `world-streaming`, sheet keys −4 to 3 on both axes.
- **Both cities:** every sheet, address and place from `city-map-data` in Waterloo and Kitchener. `map-search-and-layers` counted 98,481 addresses without unit numbers, 31,836 in Waterloo and 66,645 in Kitchener.
- **Two places for each view.** Arts Quad and University Shops Plaza are the fixed poses in Waterloo. Milestone 6 adds a pose in downtown Kitchener once it is built.
- **People:** every resident contact. With no provider the count of live markers is zero, and that is correct.
- **Languages:** every line goes through `localized-text-system`. Names of places are never translated.

`tools/things/phone-maps-app/coverage.mjs` lists each business with no card, each directory number with no place, and each card whose name needs more than two lines at 256 px. It must report zero for the first and give a written reason for every row of the other two.

## Art direction

The map copies the style of the full map: the same road, park, water and building colours, the same names and the same icons from `map-icon-set`. The only differences are size and how many names fit. The page around it uses the phone's own colours from `phone-shell`: background `#edf1ed` with ink `#172824` by day, and `#222d39` with `#f8f9fa` in the evening. Text is Inter, 14 px on 19 for details, 16 on 22 for body and 700 weight 20 on 25 for the name.

- The route is violet `#c58bff` with a `#1c2928` casing, 4 px inside 6 px, as `waypoints-and-gps-route` states. The player's marker is the one on the full map.
- "Open" is a word first. A filled dot marks open and an empty ring marks closed, so colour is never the only sign.
- A shared person is a 28 px round badge with initials, a 2 px ring and a name below it. A badge out of date is grey with a dashed ring. The badge must not look like a police, job or enemy mark.
- Cards slide with the framework's normal timing and appear at once with reduced motion. The map's marks do not bounce or pulse.
- No real brand's logo, colours or pin shape appears. The app is called Maps and carries no company's name.

Compare each picture beside the full map at the same place and scale, and beside the phone shell's approved Home page. No model, texture or world material is added.

**Budgets.** The app draws nothing in the world: 0 triangles, 0 world draw calls and 0 shadow casters. In the hand it uses the phone shell's one existing screen texture. The map uses two canvases, streets and marks. Each is at most 1,440 × 1,888 device pixels, which is 720 × 944 px at a pixel ratio of 2. That is 1,440 × 1,888 × 4 = 10,874,880 bytes each and 21,749,760 bytes for both. This is the worst case, because only one phone page is mounted at a time. Free both within one frame of the app being suspended. Hold at most 16 decoded map sheets at one time, a chosen limit. Draw each into the street canvas and drop it when a new one needs its place, because a wide span crosses more than 16: all of today's 64 sheets show at 4,096 m. Above that span use the `far` detail of `city-map-data` once it exists.

No frame time has been measured for this app or for the views it is compared with. Before Milestone 1 is judged, measure the closed phone and the pause map in the view of check 20 and report both. The chosen limits on Ralph are 1.0 ms at the 95th percentile on the main thread while dragging, 0.2 ms while still, 500 ms to the first drawn street and 100 ms from a press to its first visible answer.

## Milestones

```json
[
  {
    "title": "Open a live map from the phone's Map tile",
    "goal": "Register the app in the Map slot, draw the streets around the player with marker, credit, drag, pinch, zoom and Locate in Panel and Full, keep the Full map button, and free the canvases when the app is suspended."
  },
  {
    "title": "Find a place and read its card",
    "goal": "Search by name and category with the shared filters, and show each business with posted hours, rating, number, address and reviews at the game clock, with honest text wherever a fact is missing."
  },
  {
    "title": "Get directions on foot, by transit and by car",
    "goal": "Compare the three ways for a place as their answers arrive, start and stop the shared waypoint, list the steps, and recover from late, failed and missing routes."
  },
  {
    "title": "Call a business or text a place to a friend",
    "goal": "Start exactly one call from a card and return to it, and send a place or dropped pin as one message whose location the recipient is allowed to open."
  },
  {
    "title": "See friends who share their location",
    "goal": "Give messaging a source for residents' places and add the nearby position provider, then ask for, show, follow and end live shares by relationship and time, let the player share back and stop, and remove every trace of a position when its share ends."
  },
  {
    "title": "Cover both cities and serve the other phone apps",
    "goal": "Read every place and street in Waterloo and Kitchener, add pick and track for rides, deliveries and parked cars, and finish languages, large text, budgets and the coverage report."
  }
]
```

## Acceptance checks

**Test setup.** Run on Ralph in Chrome with `?qa` on localhost. Two tools share the work.

- **Pictures** use the capture harness that exists today, with the case fields `device: "desktop"`, `viewport: [960, 900]`, `when: "2026-10-06T13:00:00-04:00"`, `sky: "Clear"`, `seed: 421` and `wait` with `game`, `fonts`, `terrain`, `pose` and this app's own named waits. That day is a Tuesday. It advances at 1/60 s and always uses a pixel ratio of 1. Another time of day is another case.
- **Presses, reloads, clock skips, a pixel ratio of 2 and all timing** use `tools/things/phone-maps-app/check.mjs`, a browser script that Milestone 1 delivers. The harness cannot reload a page and it replaces `performance.now`. The script starts a clean profile and sets `Date` and `Math.random` to the same values before the page loads, as `tools/things/messaging-backend/check.mjs` does for its date, so the game clock starts from that date.

**The clock.** With `?qa` the game clock is pinned, so by itself no resident reads or answers a message and no share ends. To run it, call `walk.clockQA.live()`, which returns the clock service, then `walk.clockQA.unpin()`. To move it, call `skip({owner, id, untilMs, reason})` on that service with a new `id` each time, and repeat until it reaches the target, because another feature may interrupt a skip. It only goes forwards. `walk.clockQA.pin` changes the time that is shown but not `now()`, so do not use it for hours or shares.

Pose Q is `walk.go(57.8,58.1,1.438,0.084)` at Arts Quad. Pose P is `walk.go(268.4,-239.2,0.534,0.069)` at University Shops Plaza. Wait for events, never for a fixed delay.

None of the following exists today. Milestone 1 delivers `walk.mapsAppQA` with `open`, `read`, `projected`, `settle`, `counters`, `capture`, `failSheet` and `failUpdate`, which throws once from the app's `update`, and registers its controls with the harness through `registerCapture`. Milestone 2 adds `fixture.place`, which gives a place test hours, a rating and reviews and marks them as test data. Milestone 3 adds `delay` and `fail` for each request. Milestone 4 adds `fixture.contact`, which makes a resident a contact, and `fixture.send`. Milestone 5 adds `fixture.person` with a path, a building, a stage and whether the person is free. Sam is resident `p0003`, whose real name in the game is Nora, because messaging refuses an ID that is not a resident. The fixture changes only the label. Fixtures vanish on a reload, so the script applies them again before it reads anything. `read` never returns a position whose share has ended.

1. Milestone 1, normal view. At Q open Map in the Panel. The map must be 256 × 346 px with the player at (128, 173). The scale is 256 ÷ 600 = 0.4267 px per m. Graduate House at (94.22, 32.61) must be at 128 + 36.42 × 0.4267 = 143.5 and 173 − 25.49 × 0.4267 = 162.1, within 1 px. The credit and all four buttons must be visible, and each button at least 44 px. Capture the normal camera. Capture the full map in a second case at the same centre and span, and compare road colours, names and icons. If `full-map-screen` is not built yet, compare with today's pause map and report the differences as a list.
2. Milestone 1, wide view. At P open Full at 768 × 1024 px with touch. The column must be at most 720 px wide and clear of the safe area. Press plus three times and require spans of 300, 150 and 120 m. Press Full map and require the pause map.
3. Milestone 1, edge case. Move a touch exactly 6 px and release: one press, no pan. Move 7 px: a pan and no press. Repeat with a second finger, Escape, lost capture and a lock, and require no pin. Reject two map sheets with `failSheet` and require hatching, "Part of the map could not load" and a working Retry. Call `walk.things.stop()` and `walk.things.restart()` and require one set of canvases and listeners. Last, call `failUpdate`. Require the game to run on, one logged error and a Map tile that opens the pause map.
4. Milestone 2, normal view. At P press Food. Lazeez Shawarma, centred at (259.445, −264.82), lies √(8.955² + 25.62²) = 27.1 m away, so its row must say "30 m". Open it and require the number 519-079-1254. With fixture data of 42 tenths and 18 reviews require "4.2 (18)". Without the fixture require "No ratings yet" and "Hours not known". Capture the normal camera and the Panel by day, and again in a second case with `when: "2026-10-06T19:00:00-04:00"`.
5. Milestone 2, wide view. At Q in Full search "Tandoori". The straight distance is √(361.515² + 294.842²) = 466.5 m, so the row must say "470 m". The map must reach the place in 450 ms, or at once with reduced motion. In the Panel turn Food on and require at most 5 marks with no card and at most 3 with a one-line card. No mark may cover a street name.
6. Milestone 2, edge case, run by the script. Give Village 1 - Mudie’s the hours from the business hours spec through `fixture.place`. Start the page on Tuesday 22 December 2026 at 19:00 −05:00, when the hours are 07:30 to 20:00, and skip forwards to each instant in turn. 19:30 is 2026-12-23T00:30:00Z. Require "Open until 20:00" one millisecond before 19:30, "Closes in 30 min" at 19:30, "Closes in 1 min" one millisecond before 20:00 and "Opens January 4 at 16:00" at 20:00. Then type two searches 100 ms apart and answer the first one last. Only the second may show. With address data installed, search 115 Park Street and require the question about the two cities.
7. Milestone 3, normal view. At Q open Tandoori Zaika and press Directions. Walk must say "570 m, at least 8 min" when the route has `unknownWait` and "570 m, 8 min" when it has not, since the route is 570.477 m and 428.9 s, and 428.9 ÷ 60 = 7.1 rounds up. Drive must show a distance and no time. Press Start. Require one `set` and the same violet route on this map, the full map and the ground. Capture the normal camera.
8. Milestone 3, wide view. Use the transit fixture that the waypoint item's Milestone 5 delivers, from (57.8, 58.1) to (839.990, 336.230). Transit must say 20 min, from 1,174.06 s, and Walk 16 min, from 915.48 s, with "Walking is quicker". In Full the whole route must lie at least 32 px inside the free map.
9. Milestone 3, edge case. Answer Drive first, Walk second and Transit after more than 5,000 ms. Require each to appear by itself, no button to move, and "No answer" for Transit. Leave the page before an answer and require no change. From a test owner, close the edges of the shown walking route near Phillip Street with `navigation.change(owner, revision, patch)`. Require either a new walking figure or "No way to walk there", as the owner answers, and never the old figure. Remove the transit provider and require two ways, not three.
10. Milestone 3, feel. Count presses and time from the phone's Home page to a drawn route for ten tries each with mouse, touch and keyboard. Require at most 6 presses, record the runs and time them frame by frame. Ralph has no copy of GTA V. For the comparison, count the presses and frames of one Quick GPS errand in dated public footage, with its link, timestamp and frame rate. If no footage shows the presses, report the GTA V figure as "not measured". The check passes on this app's own count.
11. Milestone 4, normal view, with `phone-calls` Milestone 2 installed. At P open Lazeez Shawarma, press Call twice within 100 ms and require one call serial and one attempt. End the call and require the same card, scroll and focus. Close the business by fixture and require that Call still works and plays the after-hours message. Capture the normal camera during the call.
12. Milestone 4, wide view. At Q in Full share Tandoori Zaika with fixture contact Sam. Require one message with an attachment of exactly `kind`, `key` and `grant`. Call the grant functions directly and require yes for the player and for Sam, and no for another resident. Open the thread, press the waypoint item's "Set waypoint" button and require a waypoint at (419.315, −236.742). The thread shows no attachment today, so without that button read the key through `history` and `resolver` and list the button as not run. Capture both pages.
13. Milestone 4, edge case. Run by the script. Commit another resident's line between the stamp and the send, and require one `stale`, a new stamp and one message in Sam's thread. Send one saved command again unchanged and require `duplicate` and still one message. With service a line is sent within the same call, so turn airplane mode on and use `fixture.send`, which skips the disabled button. Require `queued`, then reload. Require "Not sent", turn airplane mode off, press Try again and require one delivered line with a new event ID beside the failed one. In airplane mode require Call and Share disabled with a reason while search and walking directions still work. With `fixture.place` acting as an online owner, require exactly one 1,024 byte debit for a card opened twice in one session, and a second debit after a reload. Without the fixture require none.
14. Milestone 5, normal view. At Q, with the clock running, make Sam a free friend standing 20 m away and press "Ask where Sam is". Require "I’m at" and a place 1,034 + 734 = 1,768 ms of game time after the question is delivered, within one update. Let A be the `created` instant of that answer. Require a live marker. Skip to A + 3,599,999 ms and require it, then to A + 3,600,000 ms and require it gone, with no position left in the page text, the save or `read`. Repeat in clean profiles as an acquaintance, who must say "I’m at" with no marker, and as a rival, who must give the private answer with no marker. Capture the normal camera.
15. Milestone 5, wide view. Start Sam 100 m from the player, walking straight away at 1.33 m/s, with Directions on, so that arrival cannot clear the waypoint. After 12 s Sam is 15.96 m from the waypoint, over 15 m, so in 60 s require 60 ÷ 12 = 5 more `set` calls. Then stop Sam and place the player 7.9 m from the waypoint. Require "You have reached Sam", no waypoint and no further `set` when Sam walks on. In Full show four people, one of them inside Dana Porter Library, and require the building's name and no floor. Capture the Full page.
16. Milestone 5, edge case. Stop a share while its position read is pending, while the player follows it and while the phone is locked. No later point may appear. Skip the running clock 9 hours, from 13:00 to 22:00, over a 1 hour and an 8 hour share and require both to end before the first drawn frame. Share back for 15 minutes, press Stop at once and require `whereIs('p0003', 'player', now)` to return nothing.
17. Milestone 6, normal view. Attach a fixture ride with `track` and move it at 50 km/h. Require steps of 13.89 × 2 = 27.8 m. Use `pick` to choose a pickup at P, cancel once and choose once, and require one result. Capture the normal camera at P and in downtown Kitchener if that area is built.
18. Milestone 6, wide view. Run `coverage.mjs` and require 126 + 45 = 171 cards and zero businesses without one. Zoom Full out to 22,000 m and require both city names and no blank sheet without hatching. Compare full and reduced street detail on both sides of each change of detail, and require the same main roads and no jump of more than 1 px.
19. Milestone 6, edge case. At 480 × 320 px with touch, at 320 × 480 px and at text scale 2, open the place with the 50 character name in French and in a right-to-left test language. Every button must be reachable, at least 44 px and not cut off, and the map must not be mirrored. Reach every action with the keyboard alone. Check 4.5:1 for text and 3:1 for symbols by day and in the evening.
20. Milestone 6, performance, run by the script and never in the harness, which replaces `performance.now` and fixes the pixel ratio at 1. On Ralph in Full at 768 × 1024 px and a pixel ratio of 2, first record 30 s with the phone closed as the baseline. Then drag for 30 s with 32 shares and 4 tracked markers and compare. Require at most 1.0 ms more at the 95th percentile, 0.2 ms when still, 500 ms to the first street, 100 ms from press to answer, at most 21,749,760 bytes of canvas and 0 new world draw calls or triangles. Open and close the app 100 times and require the count of canvases, listeners and workers to return to its first value.

For every milestone, run the listed existing tests, the browser script `check.mjs` and `node --test tools/things/phone-maps-app/rules.test.mjs`, which covers the hours, rounding, order and share rules without a browser.

## Out of scope

- `phone-shell`: the phone's frame, Home, lock, focus and data rules.
- `city-map-data` and `full-map-screen`: map data, map style and the pause map.
- `map-search-and-layers`: search order, address questions and what each filter holds. `room-and-building-finder`: rooms.
- `waypoints-and-gps-route`, `navigation` and `grt-network-and-timetables`: finding routes, drawing them outside this app, and timetables. `phone-transit-app` owns live vehicles and the trip planner.
- `maps-app-backend`: place facts, photos, closures and traffic. Cycling directions wait for it, because the wish for this app names walking, transit and driving.
- `business-hours-and-staffing` and `reviews-and-ratings`: opening hours, ratings and the rules for who may review.
- `phone-calls` and `phone-messages-app`: the call screen, voices and message threads.
- `phone-ride-hailing-app`, `phone-food-delivery-app` and `player-vehicle-persistence`: fares, orders and parked cars. They only place a marker here.
- Residents' daily movement. This app reads a position from its owner and never makes one up.
