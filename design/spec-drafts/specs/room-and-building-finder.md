# Room and building finder

## Summary

The player opens the full map, types a place such as "MC 4020", "DC 1350", "E7 4053", a business or an address, and picks a result. The map centres on it, the waypoint is set, and a card names the right entrance, the staircase or lift, the floor and the door. Once the player is inside, the same instructions continue one step at a time until they reach the door. People in the world use the same directions, so a student who knows the room gives the answer the map gives. A person who does not know says so, and nobody sends the player to the wrong place. This item owns the search field, the matching, the result card, the indoor instructions and the spoken answer. It does not own the building or room lists, route search, the waypoint, the map drawing or the floor plans.

## References

All links were consulted on 24 December 2026. Values taken from the project's own data name the file they came from.

- [Plant Operations, University of Waterloo](https://uwaterloo.ca/plant-operations/). Undated page. It asks people reporting a problem for "the building and room number". Take building code, then room number.
- [Plant Operations floor plans](https://uwaterloo.ca/plant-operations/floor-plans). Undated page. Plans are listed by building code and then by floor, behind a login, with residences restricted. Take the order building, floor, room. Do not copy the plans or show residence rooms.
- [Building accessibility: Mathematics and Computer](https://uwaterloo.ca/accessibility/catalogs/building-accessibility/mc-mathematics-and-computer). Undated page. It describes an automatic main door facing Biology 1, lifts at both ends serving floors 1 to 6, and third-floor links to QNC and SLC. Take describing a door by what it faces, and a separate step-free answer.
- [Building accessibility: Davis Centre](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/wg-davis-computer-research-centre-dc). Undated page. It lists automatic doors facing Ring Road, MC and C2, lifts serving floors 1 to 3, and links on several floors.
- [E7 space booking plan](https://uwaterloo.ca/engineering-event-spaces/sites/default/files/uploads/documents/e7-space-booking-master.pdf). PDF created 22 April 2024. Its layer "FLOOR 4 – room 4053" puts the room on floor 4. Take the floor.
- [ECE 252 course page](https://ece.uwaterloo.ca/~smzahedi/crs/ece252/). Spring 2024. Lectures and tutorials are listed in "E7 4053". Take the everyday form of a room name.
- [University of Waterloo Faculty of Engineering](https://en.wikipedia.org/wiki/University_of_Waterloo_Faculty_of_Engineering). It reports the November 2025 renaming of Engineering 7, read through a search summary. The shipped registry already has PSE as current and E7 as former.
- [Editable combobox with list autocomplete, W3C](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-list/). Updated 12 August 2025. Take its keys: focus stays in the field while Down and Up move the highlight, Enter accepts, and Escape closes the list first.
- [Use indoor maps, Google Maps Help](https://support.google.com/maps/answer/2803784). Undated page. Indoor places are found with the ordinary search. Take one search for both.
- [How to set a waypoint in GTA V](https://howtovideogame.com/gta-5-set-waypoint/). Undated page, read through a search summary. Marking one place on the map shows the route at once. Take that single action. No timing was measured from footage, so every timing below is chosen.
- [Region of Waterloo address points](https://rowopendata-rmw.opendata.arcgis.com/datasets/addresses-1). Updated 3 March 2025 according to its search summary. It is a source for `city-map-data`, not an import made here.

## Player experience

This is the finished experience, with the full map screen and waypoint services installed. The player is outside the Student Life Centre and wants MC 4020. They press M. The map opens with a search field in its header. They press `/` or click the field, and type "mc 4020". After "mc" the first row is Mathematics and Computer. After the last digit the first row is "MC 4020, floor 4, Mathematics & Computer". They press Enter. The map glides to the building, the room is pinned, the pink route is drawn to one real door, and the card reads:

> **MC 4020**
> Floor 4, Mathematics & Computer
> 1. Enter by the door facing the Student Life Centre, on floor 2.
> 2. Take the Northwest staircase up 2 floors.
> 3. The room is about 20 m away on floor 4.

They close the map and walk. Once they are inside the door, step 2 appears above the minimap. On floor 4, step 3 replaces it. At the room's plate the guidance ends quietly.

Good play feels like this:

- The words on the card match what is on the wall: the same code, number, staircase name and floor.
- The player types the way students write. "mc4020", "MC-4020" and "MC 4020" all work.
- "E7 4053" finds the room now signed PSE 4053, and the row says "formerly E7".
- A mistake gets a useful reply, such as "No record of MC 4030. Try MC 4021, MC 4020 or MC 4040."
- A student with a class in the room answers "Go in by the Student Life Centre side, take the northwest stairs up two floors, and it's just down the hall." A visitor says "Sorry, I don't know this building."

Bad play feels like this:

- The route ends at the middle of the building's roof, or at a wall behind the room.
- "MC 4030" silently opens MC 4020.
- A lecture hall the player can walk into, such as MC 4021 or STC 0050, is missing from the search.
- The map says one staircase and a student says another.
- An arrow floats in the hallway, or a stranger recites metres and an entrance ID.
- Typing the M in "MC" closes the map.

## Behaviour and numbers

### What exists today

This was traced in code on 24 December 2026. Nothing was run.

| Part | Today | Consequence |
| --- | --- | --- |
| Full map | A fixed 2949 m chart in `src/hud.ts`, with no zoom, pan or selection. `full-map-screen` is a spec, and its `focus`, `select` and `subscribe` arrive in its milestone 5 | Milestone 1 can search, show the card and place a pin on the fixed chart. Centring, spans and the flight need that milestone |
| Waypoint | No waypoint service. `hud.dropPin` takes screen pixels, `hud.mark` only finds a landing, and closing the map clears the pin | Milestone 2 cannot start until `waypoints-and-gps-route` is installed. There is no marker to fall back to |
| Open map | `toggle()` in `src/main.ts` pauses the game. Things get no `update` and rooms do not load. Promises and workers still finish. It also closes any conversation | An answer made with the map open uses recorded data. Live checks and steps resume when it closes |
| Rooms | The registry release is empty. `public/assets/assembly.json` lists 94 teaching spaces | The finder compiles its own index |
| Indoor ways | `src/things/navigation/rooms.ts` joins only main-floor doors in `Layout.doors`, and never `Layout.outlets` | Navigation cannot enter MC by any of its three floor 2 doors. Milestone 2 adds them |
| Classes | `src/things/uw-course-timetable/release.ts` has `ready: false` | No resident has a class. The player's elective in `src/learning.ts` is the only class |

### The search field

There is one search field in the full map, and this item puts it there. `map-search-and-layers` later adds streets, contacts and filters to this same field. There must never be two.

- The field sits in the map header, is 320 CSS px wide on a desktop and full width less 16 px margins on a phone. Both are chosen: 320 px holds "Mathematics & Computer 4020" at 16 px text, and 16 px is the map's largest spacing step.
- `/` moves focus to the field when the map is open. It is chosen because it is a common search key and the map does not use it. A click or tap does the same. The map does not focus the field by itself, because the arrow and zoom keys must work at once.
- Placeholder text: "Building, room or place".
- With an empty focused field, show up to 5 recent choices, then the player's next class within 24 hours. Today that is the elective in `src/learning.ts`: "Paths and numbers", from 10:00 to 11:20 in MC 2054, with a room change to MC 2065 announced once its `first` time has passed. When `uw-course-timetable` has a release for the player, use that. Five is chosen to fit above a phone keyboard.
- Results show at most 8 rows on a desktop and 5 on a phone, each at least 44 CSS px high to match the framework's touch target. Both counts are chosen so that the list never covers the pin.
- Each row has a title, one line of detail and a distance. Detail is the floor and building for a room, the street and city for an address, and the building or street for a business. Distance is a straight line from the player, rounded to 10 m below 1,000 m and 0.1 km above it, the same rounding as the waypoint.

| Input in the field | Result |
| --- | --- |
| Letters, digits, `-`, `+`, Home, End | Edit the text. They never zoom, pan or close the map |
| M | Types an M |
| Down, Up | Move the highlight and wrap at either end |
| Enter | Choose the highlighted row. The first match is highlighted by default. Suggestions offered because nothing matched are not highlighted, so Enter does nothing until the player picks one |
| Escape | Close the list. A second press clears the text. A third leaves the field. A fourth closes the map |
| Tab | Leave the field and move to the next control, choosing nothing |

An empty stage is skipped: with no list and no text, the first Escape leaves the field. This table needs the key hook described under Interfaces.

### Reading what was typed

Normalise text exactly as the building registry does: Unicode NFC, trimmed, single spaces, straight apostrophes, lower case. Also keep a second key with accents removed, used only for suggestions, so "pho anh vu" finds "Phở Anh Vũ".

Read a query in this order:

1. **Code and room with a separator.** Split at the first space or hyphen when the left part is a current or former building code. "MC 4020" and "MC-4020" give MC and 4020.
2. **Code and room joined.** Try every known code that begins the text. Keep each split whose remainder is a room in that building. "E74053" gives E7 and 4053. "EV33406" gives EV3 and 3406 and cannot give EV1. If two splits both exist, show both rows.
3. **Room alone.** Text that starts with a digit offers rooms with that number, the player's current building first.
4. **Name, business or address.** Everything else is matched against names, aliases and addresses.

Rules that must not bend:

- Keep leading zeros and suffix letters. STC 0050 is not STC 50. DC 1350 is not DC 1350A or DC 1351.
- Read the floor from the room record. Never work it out from the first digit. STC 0050 is on level −1, and RCH 101 spans levels 1 and 2.
- Never correct a code or a number. Spelling correction applies only to names of 5 or more letters and allows one wrong, missing, extra or swapped letter. The limit is chosen because one letter changes a short code into another building.

### Order of results

Rank by the first rule that fits:

1. Exact code and room.
2. Exact building code, current or former.
3. Exact full name or alias.
4. Room number that starts with the typed digits, in the typed building.
5. Name that starts with the text.
6. Name with a later word that starts with the text.
7. Name one letter away.

Break ties by the player's current building, then the shorter distance, then the record ID. For "Subway" from the Arts Quad pose (57.8, 58.1), the shop at (329.1, −255.4) is √(271.3² + 313.5²) = 414.6 m away and the one at (367.7, 863.1) is √(309.9² + 805.0²) = 862.6 m away, so the first is listed first.

### Choosing a result

This is the timeline from Enter, a click or a tap:

| Time | What happens |
| --- | --- |
| 0 ms | The chosen row is fixed. Later results cannot replace it |
| Next frame | The list closes, the pin moves and the card opens with the title and floor |
| 0 to 450 ms | The map flies to the place. With reduced motion it jumps at once. On today's fixed chart nothing moves and only the pin appears |
| Within 500 ms | From Milestone 2, the route line and numbered steps appear, or "Finding a route" is shown |
| Within 5 s | A route, or a plain statement that there is none |

The 450 ms flight belongs to `full-map-screen`. The 500 ms and 5 s limits are chosen and not measured: the first is just after the flight ends, and the second is a fair wait. Time real answers in Milestone 2 before keeping them. No floor can load meanwhile, because the open map pauses the game, so the card's steps come from recorded data unless the floors were already live.

- Centre on the room's own box centre for a room, the entrance for a business, the footprint centre for a building, and the point for an address.
- Use a span of 300 m for rooms and buildings, which is where `indoor-floor-maps` begins to offer a floor plan. Use 600 m for businesses and addresses, chosen to show the nearest cross streets.
- From Milestone 2, set the waypoint with one call. The waypoint owner replaces the old one, reports `cleared` with reason `replaced`, and plays its sound. The card offers **Undo** for 8 s of real time, because game time is stopped. Undo calls `set` again with the goal that `read` returned before the change, or clears the waypoint if there was none. Eight seconds is chosen to outlast reading the card.
- In Milestone 1, draw one pin as a `span` placed through `hud.mapProjection`. Do not use the chart's own pin, which starts a landing search and is cleared when the map closes.
- The card has **Step-free**, **Clear** and, when floor plans exist, **Floor plan**.

Finding a place never gives permission to enter it. The card shows "Closed now" or "Card access" only when `building-access-hours` or a posted sign supports it, using its `view` for the player.

### Choosing the entrance, stairs and floor

The finder makes one record, called a destination answer. The card, the indoor steps, the route and every spoken answer read this record. None of them works out directions again.

1. Take every verified door of the room from the room registry. In the fallback, take the doors of the teaching space.
2. If the start and every floor on the way are loaded, ask `Navigation.quote` for one journey to the least-cost door, passing all doors as `alternatives`. Do not route to the room's centre. Otherwise use the recorded file below, and quote only the outdoor part.
3. Read the result. The last crossing from outdoors is the entrance. Each change of floor is a staircase or lift. The final point is the door.
4. Name them. An entrance section carries a gate ID, `door:<block>:<index>`, which the finder's index maps to one building registry entrance ID. A lift section has a `name`. A stair section has none, so look up its landing with `Room.at(x,z)`, which returns the staircase's zone label, such as "Northwest staircase".
5. Set the waypoint at that entrance's outside point, with its height, `support: 'ground'`, the room ID as `ref` and the room's name as its label.

Navigation must change first. `buildRooms` in `src/things/navigation/rooms.ts` attaches outside doors only from `Layout.doors`, on the level given by `entranceLevel`. In MC that is two doors on floor 1. The other three are floor 2 `Layout.outlets`, made by `exteriorOpening` in `src/west-openings.ts`, and one of them is the Student Life Centre side door. Milestone 2 attaches each outlet at its own level and height, with the gate `outlet:<block>:<index>`. The index is the position in `Layout.outlets`. Keep the existing `door:` IDs, because `doorId` is exported for other owners.

If the player is already in the building, or can reach the room through linked buildings without going outside, set no outdoor waypoint and begin at the indoor steps.

**When a floor is not loaded.** Live navigation contains only rooms near the player, so MC floor 4 cannot be searched from the Arts Quad, and a quote that touches an unloaded page skips all rooms. Some buildings, including PSE and E5, keep only one floor live, so a live quote cannot cross floors there even from inside. Milestone 2 therefore delivers a build tool that runs on Ralph, loads each supported floor in turn and writes a circulation file. No such file exists today. For each building it holds entrances and outlets, stair and lift landings by level with their names, and the walking distance between each entrance, landing and door on the same level. Keep one record for each lift boarding point, not one for each name. The finder then adds up:

`total = walk to entrance + entrance to landing + climb + landing to door`

Walking uses 1.33 m/s, the waypoint's speed. A staircase costs its real flight length from the file. A lift costs its ride time plus a wait of 20 s, chosen as a middle value because navigation reports the real wait as unknown. Navigation treats a lift as free, so compare ways with this formula and not the raw quote. The card shows no indoor time, so this estimate can only affect which way is chosen. Keep a chosen entrance and staircase until the player leaves the route or a door on it is locked, even if another way becomes slightly shorter.

Floors load only while the map is closed and the player is near. When the needed floors are live, ask navigation again. For a building that keeps one floor live, check only the part on that floor. If its answer names the same entrance and staircase, only the line changes. If the recorded way is blocked, change the steps and show "Route changed" for 4 s, matching the waypoint's indoor hint time.

**Measured example.** These values come from `src/math-plan.ts`, `src/math-floors.ts` and `public/assets/assembly.json`, computed with a script. MC 4020 is centred on (−169.28, −247.70). Its nearest door to the Northwest staircase is (−176.98, −243.76). The Student Life Centre side door is (−190.78, −254.70) on floor 2.

| From the Student Life Centre side | Value |
| --- | --- |
| Door to Northwest staircase (−189.44, −250.84) | 4.09 m in a straight line |
| Climb from floor 2 to floor 4 | 11.788 − 3.973 = 7.815 m |
| Northwest staircase to the room's door | √(12.46² + 7.08²) = 14.33 m in a straight line |
| Least possible level walking | 4.09 + 14.33 = 18.42 m |
| Side door to the next staircase inside (−146.16, −272.51) | √(44.62² + 17.81²) = 48.04 m, already longer |

So the Northwest staircase is the expected answer from that side, once the outlet is attached. From the Arts Quad the straight distances to the five doors are 324.5 m and 326.0 m for the floor 1 doors at (−149.82, −191.24) and (−118.58, −216.01), then 328.3, 390.4 and 399.5 m for the floor 2 doors. A south door will probably win, and the staircase then differs. The answer depends on where the player stands, and that is correct.

### Step-free directions

**Step-free** is remembered for the save. It asks navigation for its `stepFree` profile, which removes `steps` and `curb` sections and all flights inside. That is not enough outside: navigation joins a door to the street with an `approach` section even when the door has steps, except at the Porter Library. So the finder must also reject any entrance whose `Layout` record has a step count above zero.

The registry cannot confirm a way yet: `stepFree` is `null`, not recorded, in every readable entrance row. An entrance with no modelled steps may be used, and the card then adds "Step-free access has not been checked". Only a row with `stepFree: true` removes that line. All five modelled outside doors of MC have between 8 and 12 steps, although the real building has a ramped automatic door. Until that ramp is modelled, a way into MC without steps can only come through a linked building. If none is found, the card must say "No step-free route is recorded for this building". It must not show the stair route under a step-free heading.

Two lifts can share a name. Both PSE lifts are called "Engineering 7", at (200.33, −321.97) and (207.21, −325.69), which is √(6.88² + 3.72²) = 7.82 m apart. Navigation gives both the gate `lift:<block>:Engineering 7`, so tell them apart by the boarding point and not by the gate. When names repeat in one building, add the side of the building: "the east lift". Never print "Engineering 7 lift" beside a card that says PSE.

### Writing the steps

Each answer has at most five steps, chosen so the card fits a phone. Join level walking to the step after it.

- **Entrance:** a reviewed phrase such as "the door facing the Student Life Centre". Without one, use its compass side: "the west door".
- **Floors:** count labelled floors, not metres. From floor 2 to 4 is "up 2 floors".
- **Same floor:** omit the staircase step.
- **Room distance:** round to 10 m, and say "just beside the stairs" under 10 m.
- **Building code:** use the registry's `display`, so the card, plate and signs agree. For E7 4053 the title is "PSE 4053" and the detail includes "formerly E7". The text in `full-map-screen` that says PSE is shown as E7 conflicts with the shipped registry and with the campus labels, which already say PSE. Follow the registry.

### Guidance inside

The waypoint does not draw a line indoors, so this item owns guidance from the entrance to the room.

- One line of text appears directly above the minimap, for example "Northwest staircase, up 2 floors". It stays until its step is done. Text is Inter 15 px, chosen to match the interface's body size.
- The waypoint reports `arrived` within 8 m of the entrance on foot, or 25 m in a vehicle, and then clears itself with reason `arrived`. This does not finish the entrance step. Keep it on screen.
- The entrance step finishes when the player's support becomes `room:<block>:<level>` for that building. A floor step finishes when that support is on the target floor. The last step finishes within 2 m of the room's door on the right floor. The step then changes at the next `update`, so nothing advances while the map is open. Two metres is chosen as the distance at which the plate is readable and the door can be used.
- At the door, the line fades over 300 ms without a sound. The waypoint has only a `waypoint` and a `back` sound, and `interface-sound-set` is not installed. The room is not opened, and nothing asks for a button press.
- If the player goes to the wrong floor, wait 3 s and then give the step from there, such as "Down 1 floor". The delay is chosen so that passing a landing does not change the text.
- If the player is more than 15 m off the indoor way for 3 s, ask for a new route. Search again no more than once every 5 s. Both are chosen to avoid changing directions while the player looks into a room.
- After leaving the building, call the waypoint's `set` again for the same destination, because the first waypoint cleared itself on arrival. Do this once the player is more than 8 m from the entrance, or it would arrive again at once.
- No arrows, floor marks or glowing doors are drawn in the world.
- When `indoor-floor-maps` exists, give it the same path to draw on its floor page.

### Asking a person

The conversation already has an "Ask directions" choice in `src/connections.ts`. It always answers about the plaza, or the current job. Replace the plaza reply and keep the job answer when a job is active. Only a person in `crowd.selected`, within 3 m and less than 1 m higher or lower, can be spoken to. That list uses numeric city IDs. Turn the number into a resident ID with `Residents.resolve('city', id)` before asking for facts.

"Ask directions" offers up to three places: the current destination, the next class, and "Somewhere else". The last opens the search component in a page of the conversation. It is the same component with the same rules, mounted in one place at a time. Do not open the map for it, because opening the map closes the conversation. Choosing a row there asks the person instead of moving the map. Back returns to the conversation. In this page, Escape closes the list, then clears the text, then goes back.

What a person knows depends on facts the game already has:

| Knowledge | Who | Answer |
| --- | --- | --- |
| Exact | Has a class in the room this term, works in the building, or is security or maintenance staff on campus | Entrance, stairs or lift, floor and room |
| Building | Any other university student or employee, for a campus building | Where the building is and which door to use, then "I'm not sure where the room is" |
| Local | Lives or works within 500 m of a business | The direction and the street or nearest building |
| None | Everyone else | Says they do not know |

Today these facts are thin. No resident has a class. Many workplaces are private keys and not buildings, and no campus security or maintenance duty was found. Use only recorded facts: `duty: 'student'` counts as a university student, and a workplace counts only when it names a building. Most people will therefore say they do not know until those owners release more. Do not invent a class, and do not use gossip, which carries only the station shove story.

The 500 m limit is chosen as about six minutes of walking. Knowledge does not use chance, so asking the same person twice gives the same answer. Nobody gives false directions by mistake. A person whose trust is below zero does not get the choice, as today.

For an exact answer, build the destination answer from where the two people stand and write it from the same record. Today the reply is only text, because `talk` passes no speech for a follow-up line. Milestone 4 passes the new sentence to `voice.turn`, but a sentence without a recorded take stays as text. Recording takes for every room is not part of this item. The entrance, staircase, number of floors and final floor must equal the card's. The answer leaves out exact metres and list numbers, uses at most 30 words, and turns the speaker's upper body towards the first leg for 1.5 s. Both are chosen: 30 words is about 12 s of speech at 150 words a minute, and 1.5 s is long enough to read as pointing the way.

The answer adds the place to recent choices. It does not set a waypoint, because the player asked a person and not the map. If the player opens the map, it is the first recent row.

## States and edge cases

| Situation | Result |
| --- | --- |
| Building exists but the room has no record | "No record of MC 4030", up to 3 nearest real numbers on the same leading floor digit, and the building itself. The digit is used only to suggest, never as the floor |
| Building has no room survey | The building result, with "Rooms here are not listed yet" |
| Former code | Result under the current code, with "formerly" |
| Retired or demolished building | "This building is gone", with no route |
| Two records share a name | Both rows, with street or building to tell them apart |
| Address exists in Waterloo and Kitchener | Both rows with their city. Never choose one silently |
| Address points not installed | "Street addresses are not available yet". Do not show a building number as an address |
| No match | "No place found", and the map stays where it is |
| No walking route | Pin and card remain with "No walking route found", and no steps |
| Room recorded without a verified door, such as MC 4021 | Route to the building entrance, then "Floor 4. The door is not recorded" |
| Number appears only as an unreviewed plan area, such as MC 4039 | Not listed until the room registry releases it. Treat as no record |
| Entrance locked now | Try the other entrances. If all are locked, show the usual way and "Closed now". Without `building-access-hours`, only a gate that navigation reports as closed counts as locked |
| Player is in a vehicle | Route by the waypoint's travel mode to the entrance. Indoor steps wait until the player is on foot |
| Player is already within 2 m of the door on that floor | Centre the map, show "You are here", and set no waypoint |
| Private home or residence room | Never listed. The building may be |
| Lift is out of service | Navigation excludes it. Choose the stairs, or state that there is no step-free way |

**Late results.** Each query and each choice has its own number and `AbortController`. A result from an older number is dropped. Closing the map cancels suggestions but not a chosen route. Choosing another place cancels the first route before the second starts.

**Slow or failed data.** Show matches from the built-in index at once. Show "Searching" only after 200 ms, chosen to avoid a flash. If the room registry's `status` is `unavailable`, keep the built-in matches and do not call it, because its methods then throw. If the index file fails to load, search building codes from the registry only and show "Room search is unavailable" with **Try again**. An error in one source never hides another source's results.

**Startup.** One feature that throws or rejects in `setup` stops every feature and the map. So the finder starts its index request without waiting for it, catches every failure inside its own service, and returns from `setup` with an empty index. An error in `update` releases the finder and everything that requires it, so catch and report route errors there as well.

**Saving.** Save up to 5 recent IDs, the step-free setting, and the active destination ID with its stage. The waypoint owner saves the waypoint. On load, resolve the ID again and ask for a new route from the player's position. Never save a line, a door position or wording. Drop an ID that no longer exists. Rows added by a test fixture are never saved. If the waypoint reports `cleared`, read the reason. Clear the indoor stage only when the player cleared it. Reason `arrived` keeps the stage, and `replaced` clears it only when the new waypoint is not the finder's. If the player loads an older save, that save's destination returns.

**Custody, sleep and travel.** Hide the indoor line and keep the destination. After a change of place, ask for a new route. Death and respawn do the same.

**Conversation ends early.** If the player walks away, stop the speech with the existing `speaking` check. No later answer may appear.

**Walls and doors.** An indoor step is complete only from the player's real support and floor, never from horizontal distance through a wall or ceiling. Standing on floor 3 below MC 4020 must not finish the route. Routes use real doorways and obey closed doors through navigation.

**Two actions at once.** A job guides the player with the waypoint service's `guide`, which is separate from the player's own waypoint. `set` does not refuse because of a job. It returns only `outside` or `invalid`. The waypoint owner decides how the two routes share the map. If `set` returns a reason, keep the old waypoint and the card, and show "This place cannot be routed to".

## Interfaces

Put code in `src/things/room-and-building-finder/`, with `thing.ts`, `index.ts` for the service, `query.ts` for reading and ranking, `answer.ts` for the destination answer and `wording.ts` for text. Put build tools and tests in `tools/things/room-and-building-finder/`. Put compiled files in `public/assets/things/room-and-building-finder/`. All text uses `message` with English and French.

### What this item provides

```ts
interface Finder {
  search(text: string, near: Point, signal: AbortSignal): Promise<Match[]>
  choose(id: string): Promise<Answer>
  answer(id: string, from: Place, options: { stepFree: boolean }, signal: AbortSignal): Promise<Answer>
  knows(resident: string, id: string): 'exact' | 'building' | 'local' | 'none'
  say(answer: Answer, knowledge: string): Message
  source(id: string, provider: Provider): () => void
  read(): Guidance | undefined
  subscribe(listener: (event: FinderEvent) => void): () => void
}
```

- `Match` has `id`, `kind` (`room`, `building`, `business` or `address`), title, detail, point, rank and distance.
- `Answer` has the destination ID, display name, floor, door, entrance ID, a list of steps, the itinerary, a `basis` of `live` or `recorded`, and `status` of `ready`, `building-only`, `no-route` or `not-step-free`. Each step has a kind, a record ID, from and to floors, and metres.
- Events are `results`, `chosen`, `answered`, `step`, `arrived`, `cleared` and `failed`. Each carries the query or choice number.
- `source` lets `map-search-and-layers`, contacts and other owners add rows to the one field. A provider returns matches with its own ID prefix, and its failure is contained. It throws at once for an empty or used prefix. A row with an unknown `kind` is dropped and reported through `failed`.
- `subscribe` calls each listener after the state has changed and contains its error. A listener must return at once and start slow work itself.

### What it uses

- **[Full map screen](full-map-screen.md).** Not installed, and its services arrive in its milestone 5. Then call `focus({east,south,span},owner)` and `select(point,label,owner)`, and wait for `arrived` or `settled`. It must leave letters, digits, zoom keys and Home alone when a text or search input has focus. Until then use `hud.mapProjection` to place the pin on the 2949 m chart. Opening must still produce exactly 20 matches for `nav button,#chart button`, which `tools/things/ui-framework/map-check.mjs` also reads. So the closed field uses an `input` and adds no button until it has text.
- **UI framework keys.** Two places change, in Milestone 1. In `src/things/ui-framework/map.ts`, `keyboard` handles Escape and KeyM before it checks for an input, and stops the event. In `src/things/ui-framework/thing.ts`, the filter used outside the map stops every key except Escape and Tab when an input has focus, and Escape closes the conversation. Add one owner hook to both, called first when the target is an input of type `text` or `search`. It returns true when the finder has handled Escape, Down, Up or Enter, and leaves KeyM to the input. M must still close the map from a slider. A second window listener cannot work, because the event is stopped.
- **[Waypoints and GPS route](waypoints-and-gps-route.md).** Not installed, and Milestone 2 waits for it. Call `set` with `x`, `z`, `y`, `support`, `label`, `source` and `ref`. Omit `outline`, because arrival must be measured from the entrance. Listen for `arrived`, `cleared` and `unreachable`.
- **[Campus building registry](campus-building-registry.md).** Use `resolve`, `lookup`, `byFootprint` and `display`. It matches whole keys only and rejects empty input, so prefixes, accents and typing errors are handled here. `entrances` and `levels` answer only for places already loaded. The build tool therefore copies the entrance IDs, levels, thresholds and outside points into the finder's index. Several records can share one threshold: the Student Life Centre side door is `entry-43250630-1` on floor 2, and `link-43250630-22-3` gives the same point for a floor 3 passage. Join by ID and level.
- **[Campus room registry](campus-room-registry.md).** Use `locate(code,number,signal)`, and read `doors` from the returned room. `search(buildings,filter,signal)` is a filter and not a text search. Always pass code and number separately, because text without a space is rejected. Its release is currently `unavailable`.
- **Fallback room index.** Compile it from `public/assets/assembly.json`, which holds 94 teaching spaces in 15 blocks, 90 of them with doors. The four without are EV2 2002, PAS 1241, ML 354 and E5 2004. Add 16 reviewed rows for rooms that the game draws but that file omits: MC 1085, 2017, 2034, 2035, 2038, 4021 and 4061 in `src/math-teaching.ts`; DC 1350 and 1351 in `src/davis-halls.ts`; STC 0010, 0020, 0040, 0050, 0060 and 1012 in `src/stc-halls.ts`; and RCH 101 in `src/coutts-halls.ts`. That makes 94 + 16 = 110 rooms. DC 1350's door frames are already recorded in `src/things/room-plates/inventory.ts`, so 91 rooms have doors and 19 do not. Reviewing the other 15 doors raises that count. The same file has 1,255 unreviewed plan areas on 38 floors. Do not list them.
- **[Room plates](room-plates.md).** Use the same room ID and `display`. The registry has no change event, so a corrected number arrives when the index is rebuilt and the game reloaded.
- **City map data.** This wishlist item has no spec. It should supply address points with a street and city. Until then use the 126 shops and 407 named buildings in `campus.json`. Its 878 numbered footprints have no street, so they are not addresses.
- **Navigation, `src/things/navigation/`.** Call `quote` with `actor: 'player'`, `trip`, `start`, `goal`, `alternatives` for the doors, `departure` and `profile`, whose `stepFree` is the saved setting. Milestone 2 adds the outlet connection to `buildRooms`. A result with `more: true` is unfinished, so continue the search and do not show its steps.
- **[Building access hours](building-access-hours.md).** Not installed. Use `view` for the player when it is. Until then show no opening state.
- **Campus indoor route network and indoor floor maps.** Neither has a spec. The first later replaces the circulation file. The second draws the path. `Answer` keeps its shape.
- **Residents.** Use `Residents.resolve('city', id)`, `get(id)` for `duty` and `workplace`, and `facts(id, 'university-enrolment-and-grades')` with `createTimetable` in `src/things/uw-course-timetable/index.ts` once it has a release. Missing facts mean `none`. `knows` takes the resident's string ID and throws for an unknown one. The finder writes no resident fact or memory of its own. A follow-up line is kept by the existing `state.residents.line`.
- **Test facts.** With `?qa`, the finder accepts a labelled fact reader that answers for one resident in place of the calls above. It is never saved and disappears on reload.
- **Voice.** Call the existing `voice.turn(actor, line, valid)` with the `speaking` check. It ignores a message whose channel is not `speech` and plays recorded takes only.
- **Learning.** Read the player's class and its current room from `src/learning.ts` through one new read-only function. Its save stays with that owner.

`ctx.get` throws for an ID that is not in `requires`. Require only installed items. Add another when it is installed, in the change that adopts it.

### Existing callers and tests

Milestone 4 replaces the reply at the "Ask directions" choice in `src/connections.ts`. The message `connections.reply.plaza-directions` in `src/things/localized-text-system/messages.ts` is then unused. Remove it there and from `src/things/localized-text-system/fr-CA-pending.json`, where its French is still waiting. The label "Ask directions" stays, because `tools/world/findings/contributor-activity-1/replay.mjs` presses it by name. That replay then meets the new list of places, so update its next step. The existing save has no finder data, and a missing block means empty recents and step-free off.

## Coverage

| Kind | Now | Full coverage |
| --- | --- | --- |
| Buildings by code | 75 blocks with a code in `campus.json` | Every current and former code in the building registry |
| Named buildings | 407 | Every named building in both cities |
| Businesses | 126 | Every business in the city data |
| Rooms | 94 teaching spaces and 16 reviewed rows, 110 in all | Every public room in the room registry release |
| Room steps | 90 fallback spaces with doors and DC 1350, 91 in all | Every room with a verified door |
| Addresses | None | Every address point tagged Waterloo or Kitchener |
| People | Every resident the player can talk to, none of whom has a class yet | The same, with real classes and workplaces |

The 19 rooms without a reviewed door get directions to the building and floor. The build report lists every building, room and business that is missing an entrance, a door or a route, with its ID and reason. A total alone is not enough. Residence rooms, private homes and rooms marked restricted in the registry are excluded and counted.

## Art direction

The field and card belong to the existing map and use the framework's tokens: Inter text, panel `#172222f5`, gold `#ffcf36` for the highlighted row, and off-white `#f6f4eb` text. Room titles use the heading face, so a code reads like the code on a plate. The numbered steps use small plain icons for a door, stairs and a lift, drawn at 20 CSS px in the interface's line weight. Colour never carries meaning alone: the highlighted row also has a 3 px bar at its left edge.

The result list has a solid background, so map labels do not show through. On a phone the card is a sheet at the bottom, at most 45% of the screen height, chosen so that the pin remains visible above it. The map centres the place in the area left uncovered.

The indoor line is a short text on the minimap's own backing. It is not a banner and does not pulse. In the world, a person giving directions looks towards the route, lifts one hand slightly and returns to a normal stance. There is no quest icon and no camera cut.

Nothing in the world is drawn at reduced detail by this item. No model or texture is needed from the art machine.

## Milestones

```json
[
  {"title": "Find buildings and rooms by code on the map", "goal": "The player types or picks MC 4020, DC 1350 or E7 4053 in the one map search field, and the map marks the correct room with its floor and current building code. It works on today's fixed chart."},
  {"title": "Go to the right entrance, stairs or lift, floor and door", "goal": "Choosing a room sets one waypoint to a real entrance and gives matching steps outside and inside until the player reaches the correct door, with an honest step-free option. Needs the waypoint service, and delivers the upper outside doors in navigation and the circulation file."},
  {"title": "Find businesses and addresses in both cities", "goal": "Businesses, named buildings and city-tagged addresses use the same field, with duplicates and missing address data shown clearly."},
  {"title": "Ask a person and get the matching directions", "goal": "Residents answer from the same destination record as the map, limited to what that person would know, in ordinary conversation."},
  {"title": "Every supported place, phone, French, failures and speed", "goal": "All supported rooms and places have audited results, and the finder stays correct and fast on a phone, in French, after loading and when data fails."}
]
```

After Milestone 1 the card shows only title, floor and building, so nothing on it is unusable. Milestones 3 and 4 need Milestone 2.

## Acceptance checks

**Common setup.** Run on Ralph with `?qa`. The capture harness case uses `when: "2026-12-19T12:00:00-05:00"`, `sky: "Clear"`, `seed: 41` and `wait` with `game`, `fonts`, `terrain` and `pose`, on a fresh save. Changing `Date.now` alone does not set the game clock. A case has a fixed key list without `/`, `c` or `-`, so the typing checks run from a Playwright script, `tools/things/room-and-building-finder/check.mjs`, which Milestone 1 delivers. It answers the `**/conditions` request with the same time and runs the same priming script as `tools/things/capture-harness/run.mjs`, waits for the `ready` class on `body`, and then uses `page.keyboard`. Milestone 1 also registers the adapter `room-and-building-finder` with `registerCapture`. Its `prepare` loads the labelled fixtures named below, its `ready` waits for a finder event, and its `observe` returns the answer, events and steps for harness cases. Place the player with `window.walk`. A pose on an upper floor needs that floor too: the case field `level` loads and enters it. The desktop is 1280×900 at pixel ratio 1. The phone is 390×844 at pixel ratio 2 with touch. Positions are metres east and south. The Arts Quad pose is `go(57.8, 58.1, 1.438, 0.084)`, where the last two values are camera yaw and pitch in radians. Every check starts from this setup unless it states a change. Key presses are 100 ms apart. Use the Milestone 1 fallback index unless a check says otherwise. "With focus" marks a step that needs `full-map-screen` milestone 5. Without it, skip only that step and report it as skipped. Checks 6 to 14, 16 to 18, 20 and 22 need the waypoint service and Milestone 2. Expected numbers were calculated from code and data. No check has been run.

1. **Milestone 1, normal view.** From the Arts Quad pose press M and wait until the map is active. Press `/`, then type `mc 4020`. The map must stay open after the M. Wait for `results` for the seventh character. The first row must be MC 4020 on floor 4. Press Enter and wait for `chosen`. The pin must be within 1 m of (−169.28, −247.70) when its screen position is turned back into metres with `hud.mapProjection`. With focus: wait for the map's `arrived`, and the view centre must be within 1 m of the same point with a span of 300 m.
2. **Milestone 1, wide view.** Repeat check 1 at a span of 2949 m, which is today's fixed chart. With focus, zoom out to it. The pin and the label "MC 4020" must stay on Mathematics & Computer. The search field, card and existing map controls must not overlap. Close and reopen the map. The opening must have exactly 20 matches for `nav button,#chart button`.
3. **Milestone 1, forms of a room name.** From the same pose search for `MC4020`, `mc-4020`, ` mc  4020 `, `E7 4053`, `E74053`, `PSE 4053` and `DC 1350`. The first three must return the same room ID. The next three must share one ID, titled PSE 4053 with "formerly E7", on floor 4 and with the `Match` point within 1 m of (194.77, −340.01). DC 1350 must be on floor 1, and neither `DC 1351` nor `DC 1350A` may return its ID. Then search for `MC 4021`, `STC 0050` and `RCH 101`. Each must return its own reviewed row, with STC 0050 on level −1.
4. **Milestone 1, edge case.** Search for `MC 4030`. No row may claim to be MC 4030. The suggestions must be MC 4021, MC 4020 and MC 4040, whose differences are 9, 10 and 10, with the lower number first in the tie. MC 4039 is also 9 away but must not be offered, because it is only an unreviewed plan area. No suggestion may be highlighted. Press Enter. The pin, and the waypoint when that service is installed, must not change.
5. **Milestone 1, keys.** Focus the field and type `m-+0`. The field must read `m-+0`, the map must stay open, and the view must not change. Replace the text with `mc` and wait for `results`. Press Escape four times, 300 ms apart. After each press the state must be: list closed, text cleared, field left, map closed. Reopen the map, show the weather controls, focus the slider `#timeOfDay` and press M. The map must close.
6. **Milestone 2, normal view.** Take the building registry entrance `campus-building-registry/entrances/entry-43250630-1`, whose threshold is (−190.78, −254.70). Do not look it up by position, because a floor 3 passage record has the same threshold. Place the player at its `outside` point, (−191.36, −254.41), with yaw −2.286 and pitch 0, which faces the room. This yaw comes from the direction (15.86, 13.78) to the door (−175.50, −240.63) and the game's forward vector (−sin yaw, −cos yaw). Choose MC 4020. Today navigation cannot use this door. With Milestone 2's outlet connection, the answer must name that entrance on floor 2, the Northwest staircase, "up 2 floors" and floor 4. The height gained must be 11.788 − 3.973 = 7.815 m within 0.05 m, and level walking inside must be at least 18.42 m.
7. **Milestone 2, walking it.** Continue from check 6. Close the map and follow the navigation itinerary with normal walking input at 1.33 m/s. Wait for each `step`. The player starts inside the waypoint's 8 m arrival radius, so the waypoint may arrive and clear at once. The step must stay until the player's support is `room:43250630:2`. The steps must occur in the order entrance, staircase, room. The finder's `arrived` must fire once, within 2 m of a listed MC 4020 door and with the player on `room:` support for level 4. Take normal screenshots at the entrance, the staircase and the room's plate. The staircase and plate text must match the line above the minimap.
8. **Milestone 2, wide view.** From the Arts Quad pose choose MC 4020 and wait for `answered`. The whole answer, outdoors and indoors, must be at least √(232.68² + 297.50²) = 377.7 m of level walking. That is the straight distance to the closest of the room's doors, (−174.88, −239.40). MC is not loaded from there, so the answer's `basis` must be `recorded`, and its indoor part must come from the circulation file. At the 2949 m span the pink line must be unbroken and end at the entrance named in step 1, not at the room's centre. Record which entrance is chosen, and require the card, the waypoint point and the outdoor itinerary's goal to agree on it. The waypoint's `support` must be `ground`.
9. **Milestone 2, wrong floor and walls.** Choose MC 4020, then place the player on MC floor 3 directly below its door at (−176.98, −243.76), at height 7.873 m, facing yaw 0 and pitch 0. The horizontal distance is 0 m, but the height differs by 11.788 − 7.873 = 3.915 m, so `arrived` must not fire in 10 s with the map closed. If that point is inside a wall or fitting on floor 3, use the nearest free point within 1.5 m and report it. After 3 s the step must say to go up 1 floor.
10. **Milestone 2, step-free.** Turn on Step-free and choose MC 4020 from check 6's pose. All five MC outside doors have steps. The status must therefore be `not-step-free`, or the answer must enter through a linked building with no `steps` or `curb` section and no outside door with a step count above zero. No staircase may be shown in either case. If a linked way is given, the card must also say "Step-free access has not been checked", because every registry row has `stepFree: null`. Then place the player inside PSE on level 1, in front of the lift at (200.33, −321.97) and outside its shaft, yaw 0 and pitch 0, and choose E7 4053. Only one PSE floor is live, so the `basis` must be `recorded`. The answer must use a lift to floor 4, with a rise of 4.48 + 2 × 4.43 = 13.34 m within 0.05 m, and must tell the two lifts apart by side.
11. **Milestone 2, no floor change.** Place the player at the outside point of the DC Ring Road entrance `entry-43250595-1`, (2.81, −314.04), facing the nearer DC 1350 frame at (−1.71, −327.69). The yaw is 0.320 and pitch 0. Choose DC 1350. The answer must contain no stair or lift step. The straight distance to the frame is √(4.52² + 13.65²) = 14.38 m, so the walk must be at least 12.38 m after the 2 m arrival distance. The other frame, at (−7.57, −339.41), is 27.41 m away. Record which frame is chosen.
12. **Milestone 2, late results.** Delay the MC answer by 2 s of real time with the finder's `delay` fixture. First set an ordinary waypoint on the Arts Quad. Choose MC 4020, and 200 ms later choose DC 1350. Wait for `answered` for the second choice, then 3 s more. The title, waypoint and steps must all be for DC 1350. Press Undo within 8 s of the second choice. The waypoint must become the ordinary one, because the cancelled MC choice never set one.
13. **Milestone 3, normal view.** From the Arts Quad pose search for `subway`. The first two rows must be shop 39606027 at about 410 m and shop 1672912638 at about 860 m, from the distances 414.6 m and 862.6 m. Choose the second. The waypoint must be at that shop's entrance, or at its footprint edge nearest a street if no entrance is recorded, and the report must say which. With focus: the view must have a span of 600 m.
14. **Milestone 3, wide view.** After check 13, use the 2949 m span. The chart is centred on (95.76, 30.51), so the second shop is 271.9 m east and 832.6 m south of the centre, inside the 1474.5 m half width. The route must run from the player to the second shop without crossing a solid footprint. Both shops must keep separate labels when they fit.
15. **Milestone 3, names and addresses.** Search for `pho anh vu`. The row "Phở Anh Vũ" must appear with its accents. Search for `200 University Ave W` without address data. It must show "Street addresses are not available yet", with no invented row. Then load the finder's `addresses` fixture through `source`, with the same King Street number in Waterloo and Kitchener. Two rows with their cities must appear, and Enter must choose only the highlighted one.
16. **Milestone 4, normal view.** No resident has a class today, so use the finder's labelled `knows` fixture. Take the living pedestrian in `crowd.selected` with the lowest city ID, resolve it with `resolve('city', id)`, and give that resident a class in MC 4020 through the fact reader. Place the player at check 6's outside point and the person 1 m away on clear ground at the same height, each facing the other, pitch 0. Set MC 4020 as the destination, start a conversation, and choose "Ask directions" and then MC 4020. The answer's entrance ID, staircase ID, floor count and floor must equal those in the map's answer. The text must have at most 30 words. Remove the fixture and ask again. The answer must fall to what the person's real facts allow. The save must contain nothing from the fixture. When the timetable has a release, repeat with a resident whose real class is in MC 4020, or report that none exists.
17. **Milestone 4, wide view.** Repeat check 16 with a harness camera 8 m behind the player, 2.5 m above the ground and aimed at the speaker's chest. If a wall blocks that view, move the camera round the speaker in steps of 30° and report the position. The speaker must turn towards the first leg and return to a normal stance. No marker, arrow or prompt may appear in the world, and passers-by must continue normally.
18. **Milestone 4, limits of knowledge.** Use the same person as check 16 and set the fixture to no campus facts. Ask about MC 4020, twice. Both answers must be "I don't know" in meaning and contain no direction. Set the fixture to `duty: 'student'` with no class or work in MC. They must give the building and its door, and must not name the room's staircase. Then walk until the person is more than 3 m away during an answer. `speaking` must become false, any recorded take must stop, and no later text may appear. Without a take, check only the text.
19. **Milestone 5, every place.** Run the finder's audit tool on the fallback index. It must report 94 + 16 = 110 rooms, 90 + 1 = 91 rooms with doors and 110 − 91 = 19 without, listed by ID. If more doors have been reviewed by then, the two last counts must still add up to 110. It must also report 407 named buildings and 126 businesses. For every room with a door, search its exact display name and require its own ID first. Require an entrance, a landing if the floor differs, and a door, or list the exact failure.
20. **Milestone 5, map and speech agree.** For all 91 rooms with doors, build an answer from the Arts Quad pose and produce both the card and the exact answer from `say` as text. No resident or voice take is needed. Compare entrance, staircase or lift, floor change and floor. There must be 0 differences in 91 pairs, in English and in French.
21. **Milestone 5, phone view.** On the phone, tap the field, type `e7 4053` and tap the row. Every row must be at least 44 CSS px high. The card must be at most 0.45 × 844 = 379.8 CSS px high. With focus: the pin must be visible above it. Repeat in French at the largest supported text size, with no cut words.
22. **Milestone 5, failure and loading.** Make the index request fail with a Playwright route before the page loads. The game and every other feature must start. `MC` must still find the building from the registry, and `MC 4020` must show "Room search is unavailable". Restore the request and press Try again. The room must appear. Choose it, close the map, reach the staircase step, call `walk.things.flush()` and reload. The same destination must return with one waypoint or indoor step, not two.
23. **Milestone 5, performance.** From the Arts Quad pose open the map and wait until it is active and drawing has settled. First measure the baseline, because no frame time, search time or index size has been measured for this item. Record 300 frames with the finder's field and pin hidden and then shown with an empty field, in the same view. Then type `mathematics` at 10 characters a second for 20 repeats. The median frame time with the field empty must be no more than 0.2 ms above its own baseline. The 95th percentile of finder work for one character must be at most 4 ms, a quarter of a 16.7 ms frame. Repeat with a fixture of 20,000 rooms. The compressed index must be at most 400 KB, and closing the map must leave no listener or suggestion request. All limits are chosen. If a measurement shows that one cannot hold, report it and change the limit openly.

## Out of scope

- Building, room, plate and entrance identity, and surveying new rooms. Their registries own them.
- The outdoor route line, travel modes, the single waypoint and its sounds. `waypoints-and-gps-route` owns them.
- Drawing floor plans and the floor selector. `indoor-floor-maps` owns them.
- Streets, contacts, filters, layers and the legend. `map-search-and-layers` adds them to this field.
- Importing address points. `city-map-data` owns them.
- The in-game phone's maps app. `maps-app-backend` may call this service.
- Signs that point the way. `campus-wayfinding-signs` owns them.
- A lost visitor who asks the player for help. `quest-lost-in-building` owns that situation.
- Locks, cards and opening hours. The finder reports them and never changes them.
- New ramps or automatic doors for MC. The finder uses them when its building owner adds them.
