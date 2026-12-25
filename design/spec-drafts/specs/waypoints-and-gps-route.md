# Waypoints and GPS routes for walking, transit and driving

## Summary

The player presses a point on the map and a waypoint stands there until they arrive or clear it. A violet route leads to it on the minimap, on the full map and as marks lying on the ground ahead. On foot the route uses footpaths, steps and crossings. In a car it uses lanes and permitted turns, and by ION or GRT it shows a walk, a ride with stop names, and a second walk. Leaving the route produces a new one without a press. An address, business, contact, commitment or text message with a place can set the same waypoint with one tap.

## References

Web pages were read on 24 December 2026. No footage was timed for this spec, so every feel value below is marked chosen.

- [GPS](https://gta.wiki/w/GPS), GTA Wiki, last edited 15 September 2026. In GTA V the route recalculates by itself when the player leaves it, and there is no voice. Take both. Its timing figures for GTA IV are background only.
- [GPS routes and waypoints](https://fivem-minimaps.com/guides/fivem-gps-routes-waypoints), updated 19 September 2026. Take one owner for the shown route and removal when an owner stops.
- [Navigation deviation](https://docs.here.com/here-sdk/docs/android-navigation-deviation), HERE SDK, updated 11 December 2026. The example uses a 50 m distance and at least three deviation events before a new route. Take the pairing of a distance with a confirmation.
- [Saints Row: The Third GPS discussion](https://www.playstationtrophies.org/forum/topic/130128-gps-issues/), undated, known only from a search summary. Players dislike large flashing arrows that cannot be switched off. Take the lesson that a guide in the world must lie on the ground, stay quiet and be optional.
- [Grand River Transit](https://www.grt.ca/en/index.aspx), live page. It lists winter service from Monday 4 January and holiday service from 21 December to 3 January. Take the need for dated journeys. Copy none of its artwork.
- [Highway Traffic Act](https://www.ontario.ca/laws/statute/90h08), Ontario, known from a search summary of sections 141 and 143. A right turn begins and ends close to the right side, a left turn keeps its lane position, and U-turns are restricted. Take the default turn rules.
- [OpenStreetMap turn restrictions](https://wiki.openstreetmap.org/wiki/Relation:restriction), live page, named as the build source for signed restrictions. The query server was at capacity when this was written, so no count is claimed here.
- `public/assets/campus.json`, dated 13 December 2026, repository commit f70c840. Take the walking network, lanes, shops and named buildings. All counts and lengths here were computed from it offline with the repository's own `partition`, `lanes` and `search` functions, not in the running game.
- [Navigation](navigation.md), [full map](full-map-screen.md), [minimap](minimap-radar.md), [map icon set](map-icon-set.md), [GRT network and timetables](grt-network-and-timetables.md), [driving controls](driving-controls-and-camera.md), [interface sounds](interface-sound-set.md) and [performance budget](performance-budget.md). Take the interfaces named below.

Before the feel values are accepted, someone who can play video must count frames in GTA V footage for two intervals. The first runs from the map press to the first frame with a complete route. The second runs from the car passing a missed turn to the first frame of the replacement route. They record the link, timestamp and frame rate. If either differs from the matching value here by more than 0.3 s, the measured value wins.

## Player experience

The player opens the map on Arts Quad and presses the plaza at University and Phillip. A pin appears under the pointer at once. A moment later a violet line runs from the gold arrow, along Path 1 East, over the crossings and down the steps to the plaza. The card reads "570 m, at least 8 min on foot". The Travel button is still there for a player who prefers to jump.

They close the map. The same line crosses the minimap, and the pennant sits on the minimap's rim, pointing the way. On the path ahead, short violet dashes lie flat on the paving and fade out before they reach the distance. They go behind a tree trunk or a passing student as paint would.

They wander off to look at something. For a second and a half nothing happens. Then the line redraws from where they stand, with no voice and no flashing.

They get into a car. The line changes to the road and wide chevrons lie in the correct lane, bending through the right turn at Phillip Street. If they miss it, the line finds another legal way round.

For a trip to Waterloo Park they press Transit. The line goes to the ION platform on foot, and the hint names the station and train. Aboard, it says where to get off and how many stops remain. When they step down, the dashes begin again.

A friend texts an address. One tap on it sets the waypoint, and nothing else about the plan changes.

A good version is calm, correct at each junction and quick to forgive a wrong turn. A bad version draws through buildings, flickers between routes, floats arrows in the air, loses the waypoint when the map closes, or sends a car across a median.

## Behaviour and numbers

### The waypoint

There is one player waypoint. It holds a point in metres east and south, an optional height and support, a label, a source and a chosen travel way. A new waypoint replaces the old one.

Timeline for a press on the full map:

| Moment | What happens |
|---|---|
| Press | Nothing is final. Today `src/main.ts` acts on a plain click and the map cannot be dragged. Once `full-map-screen` is installed it decides between a press and a drag at 6 px |
| Hold | No change. There is no long-press action |
| Release without a drag | The waypoint becomes final at the exact pressed point. The `set` event fires in the same task, and this item asks for a map redraw at once |
| Same release | The existing travel pin and card appear as today. The landing search may move the travel pin to safe ground, but never moves the waypoint. While its card is open the gold travel pin covers the pennant if both stand on the same spot |
| Route ready | The line, distance and time appear. The `route` event fires |
| Release after a drag, or pointer cancel | No waypoint and no event |
| Second press during a search | It replaces the waypoint. The first result is discarded |

This needs one press, as in GTA V. A press within 14 CSS px of the pennant's tip clears the waypoint instead. The 14 px radius is chosen to be larger than the 6 px drag limit and still let a player place a new point nearby. `#clearPin` clears both the travel pin and the waypoint. Closing the map clears only the travel pin, as today. `Hud.clearPin` also hides `#pinTravel`, the card that contains `#clearPin`. When the map opens with a waypoint and no travel pin, show that card with the waypoint's label, distance and `#clearPin`, and hide its Travel button.

The game loop is paused while the full map is open. No feature `update` runs, and `Hud.map` draws only on opening, on resize and on a weather change, and skips its work when its cached frame is unchanged. Promise and worker results still arrive. Every set, route, clear and travel choice made on the open map must therefore ask for a redraw itself, through the `Hud.routeChanged()` hook under Existing code or `changed()` on the full map's layer. Fades do not run on the open map. The new state replaces the old one in one redraw.

A press outside the built area still sets a waypoint, because the player may want a direction. The card then says "No route yet. Showing the direction." Today's chart is a 2,949 m square centred on (95.76, 30.51), so no press can fall outside it. After `full-map-screen` is installed, a press outside its 22,000 m square sets nothing.

One CSS pixel of today's chart is several metres. The chart's side is the smaller of 86 percent of the window height and 65 percent of its width, 619.2 px at 1280 × 720, so a pixel is 2,949 ÷ 619.2 = 4.76 m. "Exact" means the point under the event's own client coordinates.

A waypoint clears by itself on arrival:

- On foot, or on a bicycle, when the player is within 8 m of the point, measured horizontally, and within 3 m in height if the waypoint has a height. Both are chosen so the goal is plainly in view.
- In a vehicle, when it is within 25 m of the point. This is chosen as about five car lengths, a normal curb distance.
- For a building or business, also when the player enters its footprint or stands within 3 m of its outline on foot. The margin is chosen to include a doorstep.
- If a car reaches the end of its road route and the point is still more than 25 m away, the waypoint stays. The hint reads "Continue on foot", and leaving the car gives a walking route.

Arrival fires `arrived` once, then `cleared` with the reason `arrived`. The line fades over 300 ms, chosen as a soft finish. Walls do not block arrival at a map press, because the point has no known room. A waypoint with a height on another floor does not clear from below.

### Which way of travel

Read `player-activity-state`, and test its vehicle support before `body`, because a seated train passenger reports `body: 'seated'` and not `riding`. With support role `driver`, use the driving route. With role `rider`, the player is on a bicycle. Use the walking route for it, because navigation has no cycling profile. The `bicycle-riding` item may supply a provider later. With no vehicle support, whether on foot, swimming, climbing, airborne or seated on furniture, use the walking route. Role `passenger` means a car, bus or train that somebody else drives. Today the game produces it for trains, buses and the fleet vehicles, but not for an ordinary car, so the car-passenger rule is tested with a forced state. On a planned bus or train keep the ride leg. As a car passenger keep the driving line, but show no ground marks, since somebody else is steering.

The card has two buttons, "Walk" or "Drive" according to the current body, and "Transit". Transit is off for every new waypoint. GTA V has no such choice, but the game cannot guess from the player's body that they want a train. Pressing it never boards, pays or reserves anything. If a player with a Transit route drives a car, show the driving route and return to Transit when they leave the car.

A change of body must last 0.5 s before a new route is requested. The delay is chosen to avoid double searches.

### Walking route

Call `Navigation.quote` with actor `player`, the live elapsed time as departure and a walk profile at navigation's 1.33 m/s. Never use `plan`. A plan invalidates when its actor is more than 0.001 m from the itinerary, and the player walks where they like.

Quote accepts a start or goal only inside an edge's width, less a 0.3 m body radius. The player and the pressed point are often outside every edge, so this item attaches them first:

1. If a point lies inside a room that navigation knows and that room is loaded, use its own support, `room:<block>:<level>`. Navigation holds room edges only while the room is active. Otherwise attach on the ground outside.
2. Otherwise consider ground edges of kinds `foot`, `approach`, `steps` and `bike` that belong to the main connected part of the network. Take the nearest point on any of them within 150 m. Break ties by the smaller edge ID.
3. If the player's nearest edge belongs to a smaller part, and the goal has an edge of the same part within 150 m, use that part for both.
4. If either point has no edge within 150 m, there is no walking route. Show the direct line described under States.

The current walking network has 1,886 separate parts and 191,536 m of edges. The main part holds 159,466 m. Attaching without checking the part fails: the nearest edge to the University Shops Plaza travel point, at 30.58 m, cannot be reached, while the nearest main edge, at 31.76 m, can. From the centres of all 126 shops and all 407 named buildings to the main part, the median distance is 17.7 m, the 95th percentile 58.4 m and the maximum 134.8 m. The 150 m limit is chosen to include all 533.

The running game cannot work out the parts by itself, because it holds only the 256 m pages around the player. The packer therefore writes `walk-parts.json` from Milestone 1. For each navigation page it lists the edge IDs that are not in the main part, with a part number. An unlisted packed edge belongs to the main part. Edges that other items register at runtime, such as rooms, are never attachment targets on the ground. The file carries the hash of the walking edges it was built from, and the build fails if the hash is stale.

For a goal on a page that is not loaded, read that page and its neighbours within 150 m through `world-streaming`'s `previewPage`, as `src/things/navigation/reader.ts` does, and wait 20 ms and ask again when it throws `Busy`. When the start or goal page is not loaded, `quote` also reads pages one after another and does not run its physical clearance check. That search time has never been measured. Show the result, and ask for a fresh route once when both ends are on loaded pages.

The short stretch between a point and its edge is a connector. It has not been checked for walls or drops, so draw it differently and never put ground marks on it. Add its length to the shown distance and its length divided by 1.33 m/s to the time.

If quote returns `more: true`, draw the finished part solid and a direct dashed line from its end to the goal. Request the next part when the player is within 150 m of the end of the finished part. That gives 113 s at 1.33 m/s, chosen to be far longer than any allowed search. The `metres` and `seconds` of such a quote already cover the whole route, and only its `sections` stop early, after about eight page crossings. Show both figures. A quote with `unknownWait: true` leaves out signal waits it cannot predict, so the card then says "at least" before the time.

### Driving route

`Navigation` holds 255 lanes with 112.9 km of length, but only 16 turns between them, because ambient traffic needs no more. A quote from University Avenue eastbound to Phillip Street returns nothing. A player needs all legal turns, so this item builds its own lane links in `drive.json`. Residents never read this file, and it is never passed to `registerNetwork`, so traffic behaviour stays the same.

Build it with `tools/things/waypoints-and-gps-route/pack.mjs`, called from `tools/build.mjs` beside navigation's own packer, from the lanes returned by `tools/things/navigation/lanes.mjs`:

1. **Turns.** Extend both ends of every lane by 20 m in a straight line. Where two lanes of differently named roads cross, the link leaves lane A 12 m before the crossing and joins lane B 12 m after it. Clamp the leaving point to the end of A and the joining point to the start of B. Drop the link if the leaving point is before the start of A or the joining point is beyond the end of B. Both distances are chosen to span a four-lane junction. Keep links whose heading changes by 30° to 150°.
2. **Lane choice.** A right turn leaves the rightmost lane and joins the rightmost lane. A left turn leaves the leftmost lane and joins the leftmost lane. Lanes are neighbours when they have the same road name, their headings agree within a cosine of 0.7, and they are 1.5 to 8 m apart.
3. **Lane changes.** Every 50 m, link to a neighbour no more than 5 m to the side, 30 m further along. This is chosen as about 2 s at 50 km/h.
4. **Joins.** Link the end of a lane to a lane start ahead of it within 25 m when the headings differ by less than 45°. A closed lane also joins its own start.
5. **Turning round.** Only at the end of a lane, link to the nearest lane of the same name within 16 m that runs the other way, with a heading cosine below −0.3. Never offer a U-turn in the middle of a road.
6. **Signed restrictions.** Remove any turn forbidden by an OpenStreetMap restriction relation dated on or after the campus data. If a relation cannot be matched to one link, list it in the build report. When the download is unavailable, keep the last committed copy. With no copy, use the default rules and label every turn `inferred` in the file.

Steps 1 to 5 give 266 right turns, 249 left turns, 888 lane changes, 58 joins and 235 turning places on the current data, 1,696 links in all. From University Avenue, 184 of the 255 lanes, with 99.4 of 112.9 km, can be reached and returned from. The rest are mainly crescents at the edge of the extract.

Search in one worker owned by this item. The cost is the length in metres plus 40 m for a left turn, 15 m for a lane change and 100 m for turning round. These are chosen to prefer a plain route without a long detour. Break ties by lower lane number. A turn's length is 1.11 times the straight distance between its ends, as for a quarter circle. Draw it as a quadratic curve whose control point is the crossing.

The start is the nearest lane within 20 m whose heading is within 60° of the car. With none, use the nearest reachable lane at any distance up to 250 m with a connector. The goal is the nearest lane within 250 m that is reachable from the start. The Waterloo Park travel point is 192.60 m from its lane, so 250 m is chosen to include it.

Each stretch of a lane in `drive.json` keeps the IDs of the navigation edges it came from. A patch that closes one of those edges removes the stretch and causes a new search. Turns that only this item knows close with either of their lanes. Traffic offences are judged by the police and traffic items, never here.

### Transit route

Call `journeys(request, signal)` from `grt-network-and-timetables` with the real start, goal and departure. Use its first itinerary. Draw each walking leg through this item's own walking route from the player or platform. Draw each ride along the vehicle's shape, with a dot and the published name at the boarding stop, the leaving stop and each stop between them.

The hint has one line for each stage:

| Stage | Text pattern |
|---|---|
| Walking to a stop | "Walk to University of Waterloo. ION to Fairway at 10:10" |
| Waiting within 25 m of the stop | "ION to Fairway in 3 min" |
| Aboard | "Get off at Laurier – Waterloo Park. 1 stop" |
| Next stop is the one to leave at | "Next stop: Laurier – Waterloo Park. Get off here" |
| After leaving | "Walk to Waterloo Park. 590 m" |

Stop names come from the timetable and are not translated. The rest is. Round waiting minutes up, and show "due" below 30 s, chosen.

The stage changes from the owner's boarding and arrival events, never from distance alone. If the player boards another vehicle, stays on past the stop, gets off early or sees the vehicle leave without them, request a new journey from the actual place and time. While the vehicle is moving, plan from its next stop.

If there is no provider, the Transit button is absent. If the provider finds nothing within its horizon, the card says "No service before 02:00" with the horizon's actual time and the walking route stays. If walking is quicker, say so in the card with both times, but keep the player's choice.

### Leaving the route

Measure the horizontal distance from the player to the nearest point on the whole current route, including the part already passed and its connectors. On steps and bridges compare only parts within 3 m in height.

| Travel | Distance | Time beyond it | Reason, all chosen |
|---|---:|---:|---|
| Foot or bicycle | 15 m | 1.5 s | Wider than a path and its verge. HERE's 50 m is too loose for close paths |
| Car | 20 m | 1.0 s | Wider than a four-lane road, so changing lanes never counts |
| Car heading more than 120° away from its route at over 3 m/s | Any | 3.0 s | Finds a player driving the wrong way on the same road |

At exactly 15 or 20 m the player is still on course. Coming back inside resets the time. If the player has never been within the distance of the route since it was drawn, for example after a teleport, search at once.

After a confirmed departure send one request. Keep the old line until the new one is ready, for at most 3 s. After that, fade it over 200 ms and show the direct line. At most one automatic search may start in any 2 s. If the player leaves the course during a search, let it finish, compare its route with the present position, and search again if needed. These limits are chosen to prevent constant searching.

A new route replaces the old one in a single 200 ms cross-fade. Do not play a sound or show a message.

A search result must appear within 1.5 s at the 95th percentile for walking routes up to 1 km, and 0.5 s for driving routes. Both targets are chosen. Offline on a shared Windows computer the bare walking searches took 0.2 to 1.1 s with every edge already in memory. Page reads, worker transfer and clearance checks were not included, so Milestone 1 must measure loaded and unloaded goals separately on Ralph. The target applies to loaded pages. For unloaded ones, only report the time. Until the line arrives, show the pennant and direct line.

### Lines on the maps

| Element | Value, all chosen |
|---|---|
| Colour | Violet `#c58bff`, the route colour that `minimap-radar` specifies, with ink `#1c2928` casing. Contrast is 0.426 ÷ 0.070, about 6.1 to 1 |
| Minimap line | 11.5 px on the 384 px canvas, which is 3.96 CSS px at the 132 px display size, with a 1 CSS px casing on each side, 17.3 px in all. This matches `minimap-radar` |
| Full map line | 4 CSS px at every zoom, casing 6 CSS px |
| Ride line | The same width as an unfilled line: ink centre and 1.25 CSS px violet edges |
| Connector and direct line | 2 CSS px dashes of 6 px with 6 px gaps, no casing |
| Stop dot | 7 CSS px white disc with a 2 px ink edge |
| Finished part | Removed behind the player as progress grows. Progress never moves backward by less than 5 m, so the end does not tremble |

When `minimap-radar` is installed, give it the route and the waypoint through its `route` and `blips` calls. It then draws the line, trims it, dots walking legs and pins the pennant to its rim by its own rules, and this item stops drawing on the minimap. The minimap rules here apply only until then.

Draw order is map, route, other icons, pennant, player arrow. If the waypoint is outside the minimap circle, draw the pennant on the rim at 88 percent of the radius, along the straight bearing to the point. Return it to its true place when the point is inside 84 percent. The gap prevents flicker. This item draws the pennant in both cases, because `map-icon-set` drops marks that would cross the rim.

Simplify the drawn line with a tolerance of 0.5 device px. Never simplify the route itself.

The card and the HUD route slot show distance and, on foot, time. Below 1,000 m round to 10 m. From 1,000 m use one decimal in kilometres. Round minutes up, with a minimum of 1. In a car show distance only, because traffic makes an estimate misleading. The framework hides HUD displays while the map is open, so there the card carries this text. The HUD hint shows for 4 s when the map closes with a waypoint set, after a waypoint is set by any other source, and on every transit stage change. It does not stay on screen on foot or in a car.

### Marks on the ground

| Value, all chosen | Foot | Car |
|---|---|---|
| Shape | Flat dash with rounded ends | Flat chevron pointing along the lane |
| Size | 0.35 m wide, 0.90 m long | 1.60 m wide, 1.80 m long, arms 0.35 m wide |
| Spacing, start to start | 1.80 m | 6.00 m |
| Fade in | From 2 to 4 m ahead of the player | From 6 to 12 m ahead of the front bumper |
| Fade out | From 28 to 40 m ahead | From 80 to 120 m ahead |
| Full opacity | 0.70 | 0.60 |

Distances are along the route. Marks are fixed to the world and do not slide. As the player advances, new ones fade in far away and near ones fade out. A mark never blinks, scrolls or pulses.

Lay each mark on the visible surface with a vertex at least every 0.30 m along its length, 0.015 m above the physical ground. Use the edge's own heights from navigation on steps and bridges, and `ctx.plan.floor(x, z)` elsewhere. Do not use `ctx.physics.height` ahead of the player, because its answer depends on the room, passage and level the player is in now. On steps, place one 0.35 m by 0.20 m dash on every second tread. Skip a mark if the surface under any of its vertices differs from the route height by more than 0.25 m, or if a permanent solid covers it. Marks are drawn with depth testing, so walls, people, cars and poles hide them. They have no collision, cast no shadow, and residents do not react to them.

In a car, a turn has at least three chevrons on its curve regardless of the normal spacing. At walking crossings, marks continue across the road but never say that it is safe.

At the end of a walking route draw a flat ring with a 1.20 m outer and 0.90 m inner diameter. If there is a connector, the ring marks where the known path ends.

Options: "Route on the ground" with On and Off, On by default. Off leaves both maps unchanged. The setting belongs to `control-and-comfort-options`. Until it is built, save it here.

## States and edge cases

| State | What the player sees | Next |
|---|---|---|
| None | Nothing | A set request |
| Searching | Pennant and direct line | Ready, no route or cleared |
| Ready | Route, distance and ground marks | Off course, arrived or cleared |
| Off course | Old line for at most 3 s | Ready or no route |
| No route | Pennant, dashed direct line, "No route yet. Showing the direction." | Retry as below |
| Indoors | No ground marks and no line on the room plan. Hint: "Route continues outside" for 4 s | Ready on leaving |
| Suspended | Hidden during custody, a hospital stay or fast travel | Search at once afterwards |

- **No route.** Try again when the player has moved 50 m, chosen, when navigation publishes a new revision, or when the way of travel changes. Do not retry on a timer.
- **Unready map area.** `quote` throws `Navigation pending` whenever `navigation.ready` is false, which happens at startup and again while pages change. Catch it, wait for `ready` and send one request. An unavailable area gives the no-route state and leaves the rest of the map working.
- **Late results.** Each request has a generation number and an AbortController. Setting, clearing, changing travel way, stopping the feature or fast travel raises the generation. A result with an old generation is dropped before it touches any state.
- **Worker failure.** Report it once, start one new worker and repeat the request once. If that fails, use the no-route state until the next set request.
- **Startup failure.** The feature host has no partial start. A missing required item, or an error thrown from `setup`, stops every feature and the game. Catch this item's own failures inside `setup`: a missing or invalid `walk-parts.json` or `drive.json`, or a worker that cannot start. Report each once and carry on with the pennant and direct line. An error thrown from `update` makes the host release this item and everything that requires it, so catch search and drawing errors there too.
- **Reload.** Save the waypoint, travel choice and ground option through the host: `version: 1`, `accepts(data)` to validate, `save()` to return the record, and `ctx.checkpoint()` after each set, clear or option change. Do not save the route. After loading, show the pennant and search again. A saved point with an invalid number is discarded and the game starts normally.
- **Restart of the feature.** The host stops and starts all features together, never one alone. Remove the canvas layers, mesh, listeners, message consumer and worker in cleanup, then install one set. The waypoint returns from the save.
- **Fast travel.** Keep the waypoint. If the player lands within the arrival radius, clear it as an arrival.
- **Death, hospital or custody.** Keep the waypoint. Search again when the player is free to move.
- **Moving targets.** A contact's waypoint is the address, not the person. A shared live location belongs to `phone-maps-app`, which may call `set` again. Replace the route only when the point has moved more than 15 m.
- **Private places.** A waypoint on a house gives no permission to enter. The route ends at the public path and never reveals a private edge.
- **Damage and closures.** Navigation decides whether a path is closed. Its `invalidated` event is sent only for an actor with a live `plan`, so it never arrives for a quoted route. Add the `watch` hook described under Interfaces and search again when a used edge or gate is in the changed set. A parked car or a crowd on the path does not count.
- **Tunnels, bridges and stacked paths.** Compare heights as stated above. A road below never paints the bridge above.
- **Rain, puddles and snow.** Lying snow comes from `surface-weather-layer`. Call its `sample` at the mark, add `snowDepthM` to the floor height, and treat a null answer as no snow. Marks keep the same colour. They do not melt or get wet.
- **Night.** The on-screen colour stays the same as by day, but a mark lights nothing around it.
- **Season.** Paths closed in winter come from navigation. No season rule exists here.
- **Two routes wanted.** Only the newest active request is shown. The older one returns when it ends.
- **Split second presses.** Two sets within one frame leave the later one. The earlier fires `set` and then `cleared` with the reason `replaced`.

Exact event orders are: set and found, `set`, `route`. Left the course and recovered, `offcourse`, `route`. Arrival, `arrived`, `cleared`. No path, `set`, `unreachable`. Clearing during a search, `set`, `cleared`, with no later `route`.

## Interfaces

Put runtime code in `src/things/waypoints-and-gps-route/`, the packer and tests in `tools/things/waypoints-and-gps-route/`, and `walk-parts.json`, `drive.json` and the worker in `public/assets/things/waypoints-and-gps-route/`. Export a Thing that requires `navigation`, `world-streaming`, `ui-framework`, `map-icon-set` and `player-activity-state`, and from Milestone 2 `surface-weather-layer` and from Milestone 4 `messaging-backend`. Those are installed today. Release everything through `ctx.onCleanup`.

`ctx.get` throws for an ID missing from `requires`, and a required item that is not installed stops the host and the game. The wishlist also names `city-map-data`, `minimap-radar` and `full-map-screen` as dependencies, and none of them has code today. If one is installed when this item is built, add its ID to `requires` and use it. If not, use the fallback below and leave the ID out. Do not probe for unbuilt items.

### Provided

- `set(goal)` with `goal = {x, z, y?, support?, label, source, ref?, outline?, travel?}`. The source is `map`, `address`, `business`, `building`, `contact`, `commitment`, `message` or an owner's ID. It returns the waypoint or a reason, `outside` or `invalid`.
- `clear(reason)`, `read()` and `subscribe(fn)`. `read` returns a frozen snapshot with the waypoint, state, travel way, stage, remaining metres, optional seconds, generation and revision.
- `route()` returns the drawable legs: way of travel, points with heights, names, stops, connector flags and gates.
- `preview(goal, travel, signal)` finds a route without setting or drawing anything.
- `guide(owner, goal)` shows a route for a job and returns a release function. It uses the rule for two routes. Releasing it never clears the player's own waypoint.
- `provider(travel, fn)` registers a transit or cycling provider and returns a remover. A second owner for the same way is rejected.
- `resolver(source, fn)` turns a reference into a point and label after its owner has checked permission.
- Events are `set`, `route`, `offcourse`, `stage`, `arrived`, `cleared` and `unreachable`. A listener that throws is reported and removed without affecting others.
- An unknown source or travel way is never ignored. `set` and `preview` return `invalid`, and `provider` and `resolver` throw.

### Used, with fallbacks

| Item | Used for | Until it exists |
|---|---|---|
| `navigation` | `quote`, `ready`, `elapsed`, and one new method, `watch(fn)`. It calls `fn(ids, patches)` from the existing private `affected` step after any network, gate or closure change, and returns a remover | Present in `src/things/navigation`. Milestone 1 adds `watch`. It must not alter handles, counts or event order. This item's `fn` only marks the route for checking on its next update, so it never slows a navigation change |
| `world-streaming` | `sample(key, 'navigation', 'navigation')` for edges on loaded pages, which returns `{unavailable: true}` for the rest, and `previewPage(key)` for those | Present |
| `full-map-screen` | `layer` with order `route`, `changed()`, `project`, `built`, pin card | Specified only. Draw in `Hud.map` through `Hud.routeLayer` and place points with `Hud.mapProjection` |
| `city-map-data` | Address points, business and building points, stable IDs, lanes and restrictions for both cities. No spec exists | `ctx.hud.data`, which holds shops, rooms, foods and the named buildings with `ref` codes. The game does not load `campus.json` whole, so only the packer may read that file. There are no street addresses |
| `minimap-radar` | `route(owner, read)` with `{revision, legs}` and `blips(owner, read)` with role `waypoint`. One owner may hold `route`, and this item is that owner | Specified only. Add `Hud.routeLayer(draw)`, called in `drawRadar` after the outline and before the building codes and the player arrow |
| `surface-weather-layer` | `sample({x, z})`, field `snowDepthM` | Present |
| `map-icon-set` | `render('waypoint', size, style, false)` for the pennant, at 20 px on the minimap and 32 px on the full map | Present. This item places the returned drawing itself, inside the circle and on the rim. Do not `attach` a surface, because each has one owner, and do not publish a second waypoint record. The travel pin is also one of its exclusion boxes and would push the mark away |
| `messaging-backend` | `connect('location', 'player', {grant, waypoint})` and `waypoint(actor, messageId)` | The calls are present, but nothing uses them. See "Location messages" below |
| `grt-network-and-timetables` | `journeys` and ride events | Specified only. Use the labelled fixture provider in tests, and show no Transit button in the ordinary game |
| `commitments-journal` | An entry's place | A fixture calls `set` with source `commitment` |
| `phone-network-and-numbers` | Contact identity | A resolver supplied by the contact's owner. An unknown address offers no action |
| `interface-sound-set` | `play('waypoint')` and `play('back')` | Silent |

Do not use `Hud.bindMapDraw` for the route. It accepts one observer and `map-icon-set` holds it.

On a map press the map's own `pin` event plays the waypoint sound once `interface-sound-set` is installed. Play it from here only for an address, contact, business, building, commitment or message, so it is never heard twice. The same applies to `back`. The `#clearPin` control already has it, so play it from here only when the waypoint is cleared by a press on the pennant.

**Location messages.** An attachment is `{kind: 'location', key, grant}`. Messaging accepts it only when both the sender and the recipient have a `location` consumer that permits it, and checks again on delivery. `grant(actor, ref?)` is called once without `ref` to check the account and later with it, so the player's consumer must answer true to the first and check its own grant for the second. `connect` throws `Already attached` for a second consumer of the same actor and returns the remover that cleanup must call. Today no resident sends a location attachment. The answers to "Where are you?" and the book collection are plain text. The thread screen in `src/things/messaging-backend/thing.ts` also shows no button for an attachment. Milestone 4 adds one button there, "Set waypoint", for each line whose `attachment` is a location, and it calls `waypoint(actor, line.id)`. Until an item that writes residents' messages sends a place, only the fixture shows the button.

### Existing code

- `Hud.dropPin(clientX, clientY)` keeps its behaviour. Add one optional callback that receives the exact point. Call it after the function's early returns and its position calculation, and before the landing search. The map's keyboard cursor also calls `dropPin`, so it sets a waypoint too.
- `Hud.clearPin()` is also called on resume, by a new pin and by travel. Only the `#clearPin` button's handler clears the waypoint.
- `Hud.mapProjection`, `mapPose` and the cached map frame stay owned by `src/hud.ts` and `full-map-screen`. Add `Hud.routeLayer(draw)`, which takes one owner and returns a remover, and `Hud.routeChanged()`, which clears `mapFrame` and calls `map` with the last pose if the map is open.
- `#routeHint` belongs to `src/connections.ts`, which shows notices for 4 s and otherwise the current destination. It is not one of the framework's slots and could overlap the `route` slot at the top centre. Register one passive `hud` definition in the `route` slot, and dismiss it whenever `#routeHint` is visible. The framework has no priority value for this.
- `src/main.ts` builds `window.walk`. Add a `waypointQA` getter there, like the existing `navigation` one.
- `tools/build.mjs` calls the new packer. `src/things/messaging-backend/thing.ts` gains the button described above.
- `src/traffic.ts`, `src/motors.ts` and `src/crowd.ts` are not changed.
- Rerun `tests/play.mjs`, `tests/pin-clearance-browser.mjs`, `tests/map-icon-set.test.mjs`, `tests/ui-framework.test.mjs`, `tests/short-map-browser.mjs`, `tools/things/navigation/navigation.test.mjs`, `tools/things/navigation/drive.test.mjs`, `tools/things/navigation/rooms.test.mjs`, `tools/things/hud-core-readouts/check.mjs` and `src/things/messaging-backend/messaging.test.mjs`. `tests/play.mjs` and the hud-core-readouts check read `#routeHint`. No file is deleted.

### Items that depend on this one

| Item | Hook |
|---|---|
| `commitments-journal` | `set` from an entry with one tap, and `arrived` with the entry's reference |
| `phone-maps-app` | `preview` for the three ways, then `set`. It owns the shared-location view |
| `phone-transit-app` | `set` with `travel: 'transit'`, `provider` and `stage` |
| `room-and-building-finder` | `set` with a height and support for the right entrance, source `building`. This item plays the sound. Its Undo calls `set` again with the old waypoint. It owns the indoor line, stairs and lifts |
| `job-taxi-rideshare-driver` | `guide` for pickup and drop-off |
| `hobby-geocaching` | `set` with exact coordinates. It can choose a 25 m label without moving the point |
| `collections-log` | `set` for a chosen place. It decides whether the location is known |

## Coverage

Routes work wherever navigation has edges. Today that is 16,795 walking edges in 141 areas and the 255 lanes above. All 126 shops and 407 named buildings can be goals.

When `city-map-data` and new areas arrive, the same rules cover both cities, all 19 ION stations and every GRT stop. No place may be written into this item's code. Rebuild both data files in the change that adds lanes or paths. The build report lists the lanes and goals that cannot be reached, by name and with a reason. An unexplained new entry fails the build.

One waypoint, one shown route, one pennant and one ground mesh exist at a time.

## Art direction

The guide looks like fresh, slightly translucent road marking. It has crisp edges, a flat violet colour, `#c58bff`, and no glow, outline, texture or animation. It must not resemble real Ontario markings, so do not use white, yellow or green, and do not copy GTA V's colours or shapes. The pennant is the existing `waypoint` mark from the [map icon set](map-icon-set.md), which is the approved asset to render beside it.

No Blender source is needed. All geometry is generated from the route.

| Budget | Worst case |
|---|---|
| Foot marks | 40 m ÷ 1.80 m gives at most 23 dashes. Each has 3 quads and two 4-triangle ends, 14 triangles, or 322 |
| Car marks | 120 m ÷ 6 m gives at most 21 chevrons, plus 9 for three close turns. Each has 2 arms of 6 quads, 24 triangles, or 720 |
| End ring | 48 segments, 96 triangles |
| Total | Foot and car never show together, so at most 720 + 96 = 816. Allocate 1,200 triangles |
| Draw calls | 1 |
| Texture memory | 0 MB. There is no texture, so no compressed format applies |
| Buffers and route data | At most 2 MB for the page, chosen |
| `drive.json` and `walk-parts.json` | Together at most 400 KB compressed with Brotli, chosen. Neither has been built, so the packer prints the real sizes |

Use one unlit transparent material with depth test on, depth write off, polygon offset −1 and −1 and render order 2. The existing road marks in `src/motors.ts` use the same offset and render order 1, so 2 is chosen to lie above them. Fade with vertex alpha. Set `toneMapped: false`. The lens in `src/lens.ts` still processes the whole frame afterwards, so Milestone 2 must measure the on-screen colour by day and night, and correct the material's brightness for the current exposure if check 7 fails.

Ground marks have no reduced-detail form. The simplified map line is the only reduced drawing, and check 19 compares it with the full line.

## Milestones

```json
[
  {
    "title": "Set a waypoint and see the walking route on both maps",
    "goal": "One press sets a lasting waypoint beside the travel pin. Pack the list of connected walking parts, add the navigation watch and the map hooks, attach the player and goal to reachable paths, draw the walking route on the minimap and full map, and handle clearing, arrival, no route, late results and reload."
  },
  {
    "title": "Guide the player on the ground and recover off course",
    "goal": "Lay the fading dashes on paths, steps and crossings, hide them behind solid things and indoors, and replace the route after the player leaves it without flicker or repeated searches."
  },
  {
    "title": "Follow lanes and legal turns in a car",
    "goal": "Build the lane links with their report, search them in a worker, switch with the player's body, draw lane chevrons through turns, and find a legal way round after a missed turn."
  },
  {
    "title": "Set a waypoint from addresses, people and plans",
    "goal": "Add the resolver, message consumer, Set waypoint button in message threads and guide lease so an address, business, contact, commitment or text sets the waypoint with one tap, with permission checks and one sound."
  },
  {
    "title": "Show walk, ride and walk journeys with stop names",
    "goal": "Accept a transit provider, draw its legs and stops, follow boarding and arrival events, and find a new journey after a missed vehicle or a wrong stop, tested with a labelled fixture."
  },
  {
    "title": "Cover every built area and meet the limits",
    "goal": "Check every lane, shop and named building with a report, rebuild when either city gains an area, compare simplified lines with full ones, and pass the frame, memory and restart checks."
  }
]
```

## Acceptance checks

Run on Ralph in Chrome through the capture harness, with case fields `device: "desktop"`, `viewport: [1280, 720]`, `when: "2026-10-06T13:00:00-04:00"`, `sky: "Clear"` and `seed: 421`. The harness replaces the clock and `Math.random` and advances at 1/60 s. `wait` lists `game`, `fonts`, `terrain`, `pose` and this item's own named waits. Await `navigation.ready`. Navigation copies its elapsed time from the game on every update, so pass its live value as the departure and never reset it. Fixture times below are seconds after that moment.

The harness cannot reload a page, and it does not advance while the map is open. Milestone 1 therefore also delivers `tools/things/waypoints-and-gps-route/check.mjs`, a browser script with the same clock, seed and size, for reloads, real presses, the open map and frame times.

The harness exists today, but these controls do not. Milestone 1 delivers `walk.waypointQA` on localhost with `?qa`, and registers the same controls with the harness through `registerCapture`. It has `setCase({player, body, lane, at, goal})`, `hold` and `release` for search results, `failWorker`, `trace` and `stats`. A goal given to `setCase` passes through `set` with source `map`. A forced `body` replaces only what this item reads from the activity state. `setCase` clears residents and vehicles from within 60 m of the route and holds ambient choices.

Milestone 3 adds the lane pose. No existing function puts a car on a lane. The pose takes a parked car from the map, removes it from its parking space, places it on the lane at the given distance, stands the player within 2.41 m of the driver's door and calls `Driving.enter`. Milestone 4 adds the message fixture and Milestone 5 the transit fixture. Every wait is on a named event.

Poses give east and south in metres, then yaw and pitch in radians. Fixed cameras give east, elevation, south, yaw and pitch, and do not follow the player.

- **Quad** is player (58.859, 57.220), yaw 3.835, pitch 0.22, with fixed camera (52, 15, 49, 3.835, 0.62). The first route section runs from there to (64.490, 64.000). Its direction is (0.639, 0.769), and yaw 0.693 + π = 3.835 faces it.
- **Lane** is a car on lane 9, University Avenue westbound, at 850 m, which is (495.887, −250.139), yaw 2.030, with fixed camera (508, 22, −265, 2.08, 0.45) from the navigation spec.

Offline, every standing point is clear of building outlines and water in `campus.json`. Trees, props and blocked views were not tested, so confirm each camera's view first.

Lengths were computed offline from the current data. Accept 1 percent for lengths. The game also drops an edge that something solid blocks and searches again, so a longer route passes if the trace names the dropped edge. Search times and signal waits are reported, not compared.

1. Milestone 1, normal player view. At Quad open the map with M and press the chart at fractions 0.609717 and 0.409375. That is 95.76 + 0.109717 × 2949 = 419.315 east and 30.51 − 0.090625 × 2949 = −236.742 south, the centre of Tandoori Zaika. The nearest whole pixel is up to 3.4 m away, half the 6.74 m diagonal of a 4.76 m pixel. Require `set` within 0.1 m of the point computed from the event's own client coordinates and within 3.5 m of the centre, then `route`, drawn without closing the map. Then set the exact centre through `setCase`. That route must be 560.036 m and end at (423.267, −228.584). With connectors of 1.377 m from the Arts Quad travel point (57.8, 58.1) and 9.064 m at the goal, the total is 570.477 m. Place the player at that travel point for this check. Require the card to read "570 m, at least 8 min on foot", since 570.477 ÷ 1.33 = 429 s. Close the map and require the pennant on the rim and the line on the minimap.
2. Milestone 1, wide view. With the same route open the full map at its opening span of 2949 m. Require one unbroken violet line from the arrow to the plaza over Path 1 East, crossings 4276 and 2930, and the steps near (428.43, −224.32). No solid part may cross a building footprint. Only the two connectors, 1.377 m and 9.064 m, may be dashed.
3. Milestone 1. From (43.160, 38.320) set the goal (268.400, −239.200) through `setCase`, because a press there would hit the numbered place button and travel. The same applies to the Davis Centre and Waterloo Park goals below. Require attachment at (248.223, −214.670), 31.76 m away, and a route of 554.982 m. Attachment at (298.770, −235.600), which is nearer at 30.58 m but in another part, is a failure.
4. Milestone 1, edge case. Hold the first search, set a second goal at (21.410, −319.976), release the second and then the first. Require only the second route, 667.689 m, and events `set`, `cleared: replaced`, `set`, `route`. Repeat and clear during the search. Require no later `route`. Fail the worker twice and require the direct line, one report and a working map.
5. Milestone 1, run by `check.mjs`. Close and open the map and require the card with `#clearPin` and no Travel button. Reload the page and open the map. The travel pin must be gone and the waypoint must stay within 0.01 m. Press the pennant's tip and require `cleared`. Press 15 px away from a new pennant and require a replacement instead. Use `#clearPin` and require both to go, with the open map redrawn each time. Set a new goal and close the map, because arrival is not checked while it is open. Move the player to 8.1 m from a map goal and require no arrival, then to 7.9 m and require `arrived` and `cleared` once each.
6. Milestone 2, normal player view. At Quad with the goal (21.410, −319.976) capture the chase view and the fixed camera after `route`. Require flat dashes with starts 1.80 m apart, none within 2 m, none beyond 40 m, and all within 0.02 m of the surface plus 0.015 m. Put one resident on the third dash and require that the body hides it.
7. Milestone 2, wide view. From a fixed camera 40 m above (75, 60), looking straight down, require the marks to follow (64.49, 64.00), (87.35, 63.78) and (92.05, 61.05) within 0.10 m and to fade without a visible end. Repeat with `when: "2026-10-06T01:00:00-04:00"`, and again at 13:00 with `sky: "Snow"`. The mean colour of fully opaque test marks must stay within 25 of 255 in each channel of the 13:00 value.
8. Milestone 2. From Quad with the same goal walk along Two Row Path to (43.160, 38.320). The distance from the route becomes hypot(15.699, 18.900) = 24.57 m, which is more than 15 m. Require exactly one `offcourse` 1.5 s after crossing 15 m, within one update, followed by one `route`. At the final point the remaining length must be 685.708 m along paths plus a 2.180 m connector, 687.888 m in all. No frame may lack both an old and a new line.
9. Milestone 2, edge case. Hold the player at 14.99 m for 5 s and require no `offcourse`. Test exactly 15 m in a unit test of the distance rule, where rounding cannot decide it. Alternate every 1 s between 14 and 16 m for 10 s and require none. Then hold a search result for 4 s at 16 m. The old line must fade at 3 s and the direct line replace it. Enter Dana Porter Library by the ramp path that navigation's LIB entrance starts at (27.340, 63.110), wait until navigation's room is active, and require no ground marks and no line on the room plan. Leave and require both again.
10. Milestone 3, normal player view. Put the car on lane 9 at 700 m with the goal (451.300, −256.690). Require one right turn from University Avenue lane 9 to Phillip Street lane 16 and a length of 208.5 m, which is 163.481 m on lane 9, 25.028 m on the turn and 19.967 m on Phillip. Move to Lane, where 58.5 m remains, and capture the chase view and the fixed camera. Require chevrons inside lane 9, at least three on the curve and none over a curb.
11. Milestone 3, wide view. Put the car on lane 10 at 1000 m, at (92.221, 533.925), with the same goal. `Navigation.quote` alone returns nothing. Require 1,729.9 m by way of University Avenue, Sunview Street, University Avenue and Phillip Street. On the full map every turn must be a link in `drive.json`, and no part may run against a lane.
12. Milestone 3. Drive past the turn from Lane at 13.89 m/s. At lane distance 900 m the car is 15.91 m from the route and at 905 m it is 20.56 m. Require one `offcourse` 1.0 s after crossing 20 m. Pin the car at 915 m and require a route of 2,759.1 m, whose first turn is onto Seagram Drive and which has no U-turn in the middle of a road.
13. Milestone 3, edge case. From the car leave through the ordinary control and require a walking route after 0.5 s and no chevrons. Use `setCase` to force the body from foot to driver and back within 0.4 s, since the real entry has its own motion, and require no search. Force a car passenger's state, which the game does not produce today, and require the line without ground marks. Close the used Phillip Street edges with `navigation.change` from a test owner and require a new route that avoids it or the direct line.
14. Milestone 3. Run the packer twice and require identical bytes. Before restrictions are applied require 255 lanes, 266 right turns, 249 left turns, 888 lane changes, 58 joins and 235 turning places, totalling 1,696. Require 184 lanes in the two-way reachable part. Print removed restrictions and unmatched relations as lists. Run navigation's drive test and require unchanged traffic results.
15. Milestone 4, normal player view. Place the player at (57.8, 58.1). The fixture makes one resident a phone contact, connects a `location` consumer for that resident as well as the player's, and sends a `note` with a location attachment that resolves to (419.315, −236.742). Open the thread and press "Set waypoint" once. It must fire one `set` with source `message`, and the route must match check 1. Repeat for a business by name, a contact with a known address and a fixture commitment. Require one waypoint sound for each when the sound item is installed. Capture the wide full map after the last one.
16. Milestone 4, edge case. Revoke the message's grant with the thread open and press the button. Require no waypoint and no revealed coordinate. Open the thread again and require the text without the button. Offer a contact with no known address and require no action. Start `guide` for a fixture job over a player waypoint. Require the job's route, then the player's own route after release. Throw in one subscriber and require the others to receive every event.
17. Milestone 5, normal player view and wide view. At (57.8, 58.1) set (839.990, 336.230) and choose Transit. The fixture has an ION train from University of Waterloo at 600 s, reaching Laurier – Waterloo Park at 720 s. The first walk is 680.104 m and 511.357 s, plus connectors of 1.377 and 17.250 m at 1.33 m/s, giving 525.36 s, so the train is caught. The last walk is 592.166 m and 445.238 s plus an 11.208 m connector, giving 453.67 s. Its path ends 0.521 m from the goal, another 0.39 s. The total is 720 + 454.06 = 1,174.06 s, shown as 20 min. Walking takes 914.055 + 1.04 + 0.39 = 915.48 s, shown as 16 min, and the card must say that walking is quicker. Require both station names on the full map and each hint in order as fixture events fire.
18. Milestone 5, edge case. Let the train leave without the player and require one new journey with the next fixture train at 1,200 s. Board, stay on past the stop and require a new journey from the next stop. Remove the provider and require the walking route, no Transit button and no error.
19. Milestone 6, wide view and detail comparison. At the routes in checks 2, 11 and 17 capture the full map at 2949 m and 300 m spans with the simplified line and with every point drawn. The mean absolute difference must be at most 1 of 255, and at most 0.1 percent of pixels may differ by more than 8 in any channel. Capture the same pairs on the minimap.
20. Milestone 6. Run the coverage tool over all current shops and named buildings from (58.859, 57.220). Require 126 + 407 = 533 attachments within 150 m, a median of 17.7 m and a maximum of 134.8 m, each within 0.1 m. List every goal with no route and its reason. In a disposable fixture add one area with two lanes and a path, rebuild, and require routes into it with no code change.
21. Milestone 6, normal player view and performance. Record three 60 s runs of walking check 6 and three of driving check 10, each with the route set and with no waypoint, because one feature cannot be switched off alone. The route may add at most 1 draw call, 1,200 triangles and 0.5 ms of main-thread time at the 95th percentile, with no single update above 4 ms. Walking routes must arrive within 1.5 s and driving routes within 0.5 s at the 95th percentile of 50 seeded requests each, all with goals on loaded pages. Print the same figure for 50 walking goals on unloaded pages. All of these limits are chosen and none has been measured. Register the item's share with `registerCost`. The performance budget's laptop limits, 20 ms at the 95th percentile and 50 ms at worst, must still pass on Ralph if they passed with no waypoint. Otherwise report both runs.
22. Milestone 6, edge case. Stop and start all features 20 times during a search with `walk.things.stop()` and `walk.things.restart()`, because one feature cannot be restarted alone. This item's listener, worker, layer and mesh counts must return to their first values, and the waypoint must return. Then run every test listed under Existing code and require all to pass.

## Out of scope

- Map data, address points and new playable areas belong to `city-map-data` and the world items.
- The map camera, travel pin and travel flight belong to `full-map-screen`, `fast-travel-sky-switch` and `fast-travel-landing-rules`. The minimap's zoom, rotation and other marks belong to `minimap-radar`.
- Timetables, vehicles, boarding, fares and live delays belong to `grt-network-and-timetables`, `ion-line-operations` and `transit-passenger-information`. All routes and vehicles on one map belong to `transit-map-overlay`.
- Search belongs to `map-search-and-layers`. The route to a room, and lines inside buildings, belong to `room-and-building-finder` and `indoor-floor-maps`.
- Traffic law, police response and how residents choose routes stay with their own items.
- Spoken directions, trips with several stops, traffic estimates, a cycling network and alternative routes are not included.
