# Recovering a stolen bike

## Summary

When a thief takes a student's locked bike, the game opens a case that follows that one bike until it is returned, replaced or forgotten. The owner stands at the empty rack with a cut lock and explains only if the player asks. The bike is a real object throughout: behind the thief's house, in the phone's used-bike listings, under the thief or someone who bought it, or dumped in the bushes. The player can find it through listings, by following a known thief, by spotting it on the street or through the police. They can buy it, ride off on a test ride, talk or knock the rider off it, or take it from the yard. Every outcome leaves different memories and survives a reload.

## References

No dependency spec existed on 2026-12-22, so the `want` lines are the contract. Interfaces lists the assumptions.

**Real place**

- [University article on bike registration](https://uwaterloo.ca/sustainable-transportation/news/hands-my-ride-how-project-529-strengthening-bike-security), 30 October 2026. Over 5,400 bikes were reported stolen in the Region from 2019 to 2024 and 432 recovered, which is 8.0%. Use for unaided recovery.
- [Campus Special Constable Service bicycle page](https://uwaterloo.ca/special-constable-service/campus-safety/theft-prevention-general-electronic-and-bicycle/bicycles), read 22 December 2026. Cables cut quickly, and owners should keep the serial number and a photo. Use for what the owner knows.
- [Regional police "chop shop" release](https://wrps.ca/node/6464), 16 July 2025. A stolen bike inside one Kitchener home led to over $25,000 of bikes and parts at another. Bikes go back against a serial number or photo. Use for the stash and evidence.
- [CP24 on a Toronto theft](https://www.cp24.com/local/toronto/2025/12/01/toronto-cyclist-retrieves-stolen-bike-after-spotting-it-for-sale-heres-why-experts-say-you-shouldnt-take-matters-into-your-own-hands/), 1 December 2025. A bike stolen on 21 November was listed within days for about $110, though its saddle alone cost about $200. The owner met the seller, asked for a test ride and rode away. Use for price, timing and test ride.
- [Bike Index advice](https://bikeindex.org/news/what-to-do-when-you-find-your-stolen-bike-for-sale-on-facebook-marketp), 10 January 2023. Thieves relist adverts and often sell several stolen bikes.
- [Police buy-and-sell exchange zones](https://wrps.ca/node/52), read 22 December 2026. The Waterloo zone is at 45 Columbia Street East. Elsewhere, police advise daylight and busy, well-lit places.
- [University rack inventory](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0), edited to November 2026: 227 records, 2,190 slots. Use its geometry, because the `Latitude` attribute is wrong on at least one record.
- [City bicycle parking](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/BicycleParking/FeatureServer/0), edited January 2018: 235 records, 2,137 spaces.

**Feel**

- [GTA V, Bike Thief City 1](https://www.youtube.com/watch?v=6yqkYEPCF58), uploaded 11 April 2021, stepped at 29.97 frames per second, counts within one frame. A shout is the only introduction (0:32). Lifting and mounting a fallen bike: bend starts 0:39.22, hands on at 3 frames, upright at 21, seated at 34 (1.13 s). Dismount: starts 0:46.25, both feet down at 18 frames (0.60 s), clear at 24 (0.80 s). Owner taking an upright bike: hand on bar 0:49.65, seated at 18 frames (0.60 s). The owner's thanks begin before the player dismounts, with no cutscene. Take the timing and the lack of ceremony.

## Player experience

A good version reads as something that happened, not a mission. Outside the Physics building someone at the rack looks at a cut U-lock, then up and down the path. Nothing marks them. If you walk on, they phone someone and leave. If you press E and ask what they are up to, they tell you: orange commuter bike, locked at ten, gone at one, frog sticker on the seat tube. A guy in a grey hoodie hangs around that rack around five. They send a photo.

Two listings look right. One has a pale patch where a frog might have been, and its seller dodges the serial number and will not meet at the police station. At the plaza you can crouch and read the serial, count out cash, or ask for a spin and not come back. Or you wait at the rack, watch the grey hoodie touch locks, and stay well behind him to a brick house near Lester Street. Or a stranger rides past on it. She paid $120 and can prove it.

A bad version does any of these:

- An icon over the owner, an "Accept quest" or "Return bike" button, a reward pop-up or an outline on the bike.
- The stolen bike as the only orange bike or by far the cheapest listing.
- A bike that vanishes or appears while the player is looking.
- A thief who detects the player at a fixed radius, or a rider who cannot be cut off.
- Every rider being a criminal, or every rider handing the bike over when asked.

This item adds no music.

## Behaviour and numbers

"h" is game-clock hours and "s" is seconds of play. V is the bike's used price in `vehicle-catalogue`. Trust, liking and mood changes are fractions of the full range of their scale. All values are chosen for play unless a source is named.

### Opening a case

A case opens on a theft from `bike-locks-and-theft` when the owner is an adult student resident, V is $80 to $6,000 and fewer than 3 cases are open. After 48 h without an open case, this item asks that system to resolve one theft of a really parked bike between 22:00 and 05:00, at a rack the player cannot see. The request goes out with a chance of 1.0 from April to October, 0.6 in March and November and 0.3 from December to February, redrawn every 24 h.

The bike keeps its inventory identity, an 8-character serial (no I, O, 0 or 1), family, colour, condition and two identity marks. 35% have a registry tag. Its legal owner never changes in this item.

### Where the bike goes

Draw one fate at the theft.

| Fate | Chance | What happens |
| --- | --- | --- |
| Listed | 45% | At the stash, listed 6 to 72 h after the theft for 24 to 72 h, then a buyer rides it |
| Sold | 20% | At the stash until 12 to 48 h, then a buyer rides it |
| Kept | 15% | The thief rides it from 2 h and stashes it overnight |
| Stripped | 12% | At the stash. Wheels and saddle are gone at 72 h |
| Dumped | 8% | Lying 400 to 1,500 m from the rack from 3 h, found and returned at 24 to 96 h |

Ranges are uniform. The dumped share equals the real 8% recovery. The thief reaches the stash 0.2 to 0.6 h after the theft. Every fate finishes by 144 h, and the case expires at 168 h.

### Price

The ask is a falling share of V, because expensive bikes are sold fast:

`share = 0.45 - 0.33 * clamp(ln(V/200)/ln(25), 0, 1)`; `ask = V * share * u`, rounded to $5, with u uniform from 0.8 to 1.2.

| V | Share | Ask at u = 0.8, 1 and 1.2 |
| --- | --- | --- |
| $80 | 0.45 | $30, $35, $45 |
| $200 | 0.45 | $70, $90, $110 |
| $600 | 0.337 | $160, $200, $245 |
| $5,000 | 0.12 | $480, $600, $720 |
| $6,000 | 0.12 | $575, $720, $865 |

The ask rises with V throughout and stays at or below 54% of V before rounding. Honest used bikes ask 0.55 to 0.95 of V.

The seller's secret floor is 0.65 to 0.85 of the ask. Offers at or above it are accepted. From half the ask to the floor, the counter is halfway between the offer and the last price asked, and after 3 counters the last price stands. Below half the ask is a refusal, and the second refusal ends the chat.

### Listings

The page shows 8 to 14 used bikes from March to October and 5 to 9 otherwise. At least 2 others share the stolen bike's family and main colour. A row has a photo, title, price, area and age. Opening it shows 2 photos, a description of 12 to 45 words and "Message". Photos show the actual object. Thieves always remove the registry tag, scrape off one mark on 50% of bikes and swap the bar tape or saddle on 25%. They never remove both marks.

| Tell, drawn once per seller | Thief | Honest seller |
| --- | --- | --- |
| Gives the serial when asked | 20%, false | 85%, true |
| Agrees to a police exchange zone | 10% | 95% |
| Has another bike listed | 60% | 10% |

Replies take 20 to 90 s. Accusing a thief by message ends the chat and removes the listing after 240 s. It returns once, 6 to 24 h later, under another name at 0.9 of the ask. A second accusation changes the fate to Dumped.

### Meeting

The seller offers a time 1 to 6 h ahead, between 09:00 and 20:00, at a public place within 1,200 m of their home. They arrive 3 minutes early to 8 minutes late, wait 10 more, and fail to come on 12% of meetings, or 27% in rain or snow. They hold the bike upright at their left.

- **Reading the serial.** Hold E (or the touch context button) facing the bike within 1.2 m. The player crouches for 0.4 s, looks until 1.8 s and is standing at 2.2 s. The serial is legible during the look. Releasing cancels, and standing takes 0.4 s.
- **Test ride.** 80% of sellers agree. The rest hold the asking price until it returns.
- **Alarm.** The seller shouts at 40 m. At 60 m, or after 12 s out of sight, they run at 5.0 m/s for 8 s, stop, and send an angry message 30 s later. Returning inside 40 m before then resets it.

### The known thief

There are 8 known bike thieves, 5 in Waterloo and 3 in Kitchener, with at least 2 living within 1,300 m of campus. Each has 2 regular racks, a 75-minute window starting between 16:00 and 21:00 on 4 fixed weekdays, a garment worn on 90% of those days and a stash behind their home. They walk the rack at 0.9 m/s, stop at 3 to 6 bikes for 4 to 9 s each, touch half the locks, wait nearby for 5 to 12 minutes, then walk home at 1.4 m/s. That walk is at most 900 m (643 s). Rain, snow or a temperature below -10 °C cancels the day.

The owner mentions the thief in 40% of cases. Two residents who use the rack also know. They give the garment, rack and rough hour, never a name.

Suspicion runs from 0 to 1. It grows only with line of sight, or within 6 m by sound:

| Distance | Change per s | Time from 0 to 1 |
| --- | --- | --- |
| Under 8 m | +0.10 | 10 s |
| 8 to 20 m | +0.03 | 33 s |
| 20 to 45 m | +0.0008 | 1,250 s |
| Farther, or unseen | -0.02 | none |

Running or riding within 20 m doubles growth. At 0.4 the thief looks back for 1.0 s. At 0.7 they stop and watch for 3 s. At 1.0 they leave by another street, avoid the stash and skip the next 24 h. A tail at 30 m reaches 0.51 over the longest walk, so patience works. The trail is lost after 30 s beyond 90 m without line of sight.

The stash is a 1.9 by 0.7 m spot outside the thief's home, hidden from the nearest street, with the case bike and 0 to 3 others. The bike is unlocked on 60% of nights and otherwise has a cable lock. Residents who are home and awake look out for 3 s every 90 to 240 s.

### Talking to the rider

Evidence is `e = min(1, 0.2 * marks + 0.5 * serial + 0.25 * report)`. Marks is 0 to 2 that the player has seen on this bike. Serial and report are 0 or 1, and 70% of owners file a report.

A good-faith buyer gives the bike up with chance `e * (0.65 + 0.20 * honest - 0.25 * stubborn)`: 0 without evidence, 0.40 to 0.85 at e = 1. If not, 60% ask for what they paid and accept half of it, and the rest ride on. Following one closer than 15 m for 60 s makes them call the police.

A thief drops the bike with chance `0.25 * e + 0.20 * timid + 0.10 * min(1, bystanders / 4)`, fights with chance `0.15 * (1 - timid) + 0.10 * hothead` and otherwise flees. Dropping ranges from 0 to 0.55, fighting from 0 to 0.25 and fleeing from 0.35 to 0.85. Traits are 0 or 1. Bystanders count within 15 m.

A rider stops on 70% of calls made from ahead within 12 m, and can be called once per 60 s. Threats go to `fight-or-flight-response` instead.

### Chase and knock-down

The thief flees at 8.0 m/s for 20 s, then 6.2 m/s, within the limits of `bicycle-riding`, and takes turns under 6 m radius at 4.0 m/s. The player runs at 5.8 m/s today (`src/physics.ts`), so chasing from behind on foot fails while cutting corners, riding or driving works. At each junction the thief avoids exits within 25 m of the player if another exists. They escape after 20 s beyond 120 m without line of sight. Then 35% dump the bike within 300 m and the rest stash it.

A tackle or shove from `shove-and-tackle` within 1.1 m, or a vehicle hit above 2 m/s, triggers the `bicycle-riding` crash. The rider is up in 1.5 to 3.0 s. 75% run off and 25% go back for the bike unless the player holds it.

### Police

Telling an officer or the non-emergency line where the bike is, with e above 0, brings a visit 12 to 48 h later. If the bike is still there it is recovered with chance 0.75e, and the thief skips 72 h. Officers who check a registered serial recognise it, even in the player's hands.

### Afterwards

| Outcome | Owner's change |
| --- | --- |
| Returned undamaged | Trust +0.30, liking +0.20, happy +0.40 |
| Returned damaged or stripped | Trust +0.20, liking +0.10, happy +0.15 |
| Police recovery from the player's tip | Trust +0.15, liking +0.10 |
| Player promised and did nothing | Trust -0.05 |
| Owner sees the player keeping it | Trust -0.60, liking -0.40, police report |
| Player stole it, then returned it | Trust +0.05, or none on the 50% who suspect |

If the player paid P, the owner repays `min(P, 0.5V, 0.25 * balance)` when told. Separately, 40% offer `min(0.08V, 0.10 * balance)`. Both round down to $5, and $0 is not offered.

Unhelped owners at 168 h buy another used bike (45%), take transit (35%) or walk (20%), and their daily plan changes to match.

## States and edge cases

A case has a `status` (`open`, `recovered`, `expired`), a `place` (`thief`, `stash`, `rider`, `dumped`, `player`, `police`, `owner`), a `listed` flag and a player `role` (`none`, `helping`, `declined`). A thief riding it is place `rider`. The bike has exactly one holder. Each change goes through `move(case, place, reason)`, which updates the holder, saves, then sends one event.

**Moves.** A bike is relocated only when neither spot is within 150 m and in view. Otherwise someone physically carries or rides it, or the move retries every 5 s.

**Riding off.** After the seller agrees, their hand leaves the bar at 0.3 s. E pressed within 1.2 m at time P seats the player at P + 0.60 s. Moving before P + 0.25 s cancels. Later forward input is buffered. `bike-taken` with cause `test-ride` is sent once, when the 60 m or 12 s limit is crossed, and the holder changes then.

**Paying.** Both people step to 0.9 m. The hand starts at 0, contact is at 0.50 s and the seller lets go at 0.80 s. Money and holder change together at contact. Closing the talk, moving 1.5 m away, being hit or lacking the cash before contact changes nothing. After contact the sale stands.

**Knocking a rider down.** Press, contact window and miss belong to `shove-and-tackle`. On contact the events are assault, then crash. A miss sends nothing and the thief flees.

**Taking a fallen bike.** E within 1.2 m puts hands on it at 0.10 s, upright at 0.70 s and seated at 1.13 s. The holder changes and `bike-taken` is sent at 0.70 s. A hit before that drops it.

**Giving it back.** Stop within 6 m of the owner. They speak within 0.5 s. The player's feet are down 0.60 s after E and clear at 0.80 s. The case is `recovered` when the owner's hand touches the bar. Half mount 0.60 s later and half stand talking. Leaving the bike within 3 m of the owner's home or rack and telling them also works.

**Is it a crime?** Once the owner has asked for or accepted help, taking the case bike back is not an offence. Assault, threats, trespass, cutting a lock and taking another bike remain offences. Without the owner's agreement it is theft. This is a game rule.

**The player is the thief.** The case opens at place `player` with no thief, listing or tip. The owner is unaware.

**Declining or walking away.** The owner asks once and keeps their place in the story. They accept help later if the player brings news.

**Wrong bike.** Marks and serial do not match, so e is 0 and the accusation costs liking 0.05. A second within 24 h makes that person call the police.

**People go missing.** If the owner dies, moves away or is in custody, the case expires. If the thief is arrested or dies, police empty the stash after 48 h. If a rider is hurt, the bike lies there for 12 h, then goes to `police`. A destroyed or sunken bike goes to `police` after 24 h and counts as damaged.

**Time skips.** Fates advance in time order. Sleeping through a meeting is a no-show by the player, and 50% of sellers offer one more time.

**Reload.** Cases, the last 20 messages each, meetings, evidence, suspicion, thief schedules and summaries are saved. An unfinished chase counts as an escape, an unfinished handover did not happen and an unfinished test ride leaves the bike with the player as `bike-taken`.

**Loading and late results.** Photos render one per frame into a cache of 28 images of 256 by 192. Each request carries the listing's revision, and a result for an old revision is discarded. A failed render shows a grey "No photo" card and retries after 10 s, at most 3 times. If the meeting area is still streaming, the seller's arrival shifts by 2 minutes, at most 5 times, then counts as a no-show. Teardown cancels renders, frees the cache, returns residents to their planners and leaves the bike in place. Setup from the same save restores the same state with one set of listeners.

**Places.** Stairs, tracks and ice follow `bicycle-riding`. A fleeing thief never enters a building.

## Interfaces

**Provided** from `src/things/quest-stolen-bike/`:

- `cases()`, `caseFor(bikeId)`, `report(caseId, place, evidence)` and `sell(caseId, buyer)`. A case has id, status, place, listed, role, bike id, owner, thief, holder, theft time, evidence and amount paid. Selling moves it to `rider`.
- Events `bike-case:opened`, `:moved`, `:returned`, `:expired` and `bike-taken`, each with case id, cause and game time.
- Saved state `quest-stolen-bike`, version 1, at most 32 KB: 3 open cases and 40 closed summaries, oldest dropped first.
- `walk.stolenBike`, present only when the `?qa` object `window.walk` is: `force(options)`, `state()`, `draws(overrides)`, `pose(name, east, south, yaw)`, `time(hours)` and `wait(event)`. Draws use `random` from `src/geo.ts` with a separate stream per named draw.

**Used, with assumptions**

- `quest-system`: accepts a problem kind with its own trigger, clock, facts and outcomes, and voices it through "What are you up to?".
- `bike-locks-and-theft`: sends a theft event with bike, place, tool and thief, resolves a theft off screen on request, and leaves a cut lock. Without a visible cut lock, use this item's prop. Without a thief, pick the least honest adult resident within 900 m of the rack.
- `bicycle-family`: bikes with family, colour, condition and attachment points on seat, down and top tubes and bar. Without points, keep fixed offsets per family here.
- `bicycle-riding`: ride, mount, dismount and crash for anyone. `bike-and-scooter-mounting` is not a dependency, so use this item's timings with whatever mount exists.
- Through those four: `resident-model`, `inventory-and-ownership`, `save-state`, `perception`, `conversation-interface`, `daily-routine-planner`, `relationships`, `economy`, `phone-shell`, `shove-and-tackle`, `fight-or-flight-response`, `resident-combat-behaviour` and `police-response`.

**Not dependencies, with a fallback now**

- `classifieds-and-marketplace` and `marketplace-service` own the market. Until one exists, register one phone page, "Used bikes", behind a `listingSource` with `list()`, `message()` and `arrange()` that they can replace without a save change.
- `phone-messages-app`: chats and the owner's photo live on that page.
- `phone-camera-photos`: evidence comes from seeing a mark within 6 m for 1.5 s or reading the serial.
- `voice-pipeline`: subtitles only.

**Existing code**

- Keep `CycleParking` (`src/cycle-parking.ts`), which draws today's racks and 137 parked bikes. No game code calls its `set` or `take`; `tests/racks.test.mjs` covers the class. `set` refuses to remove a locked bike unless passed `locked: false`. `bike-locks-and-theft` owns that call.
- Today's "Local listings" is `Connections.listings()` in `src/connections.ts`, with phones and laptops from `src/device-services.ts` and `src/device-market.ts`. Leave those pages, `city.data.devices` and their tests alone. If `phone-shell` has not replaced the panel, add "Used bikes" as a choice there.
- `quest-system` replaces `Connections.ask()`, so add nothing to it. `src/cycles.ts` and `src/trail-host.ts` are unrelated. Delete nothing.

## Coverage

Thefts happen wherever bikes are really parked, from the two inventories in References and the Kitchener racks in `placement-data`. A requested theft picks an area by weight and then a bike at random: campuses 55%, student rental streets and apartments 20%, Uptown Waterloo and ION stops 15%, Kitchener 10%. Areas without a parked bike worth $80 are dropped and the weights rescaled.

The whole map has at most 3 open cases, 8 known thieves with 16 regular racks and 8 stashes, 5 to 14 listings and about 30 meeting places. A meeting place is outdoors and public, with 2.5 m of clear level ground and light at night, at a plaza, ION stop, gas station, community centre or police zone. The zone at 45 Columbia Street East is near (1540, -1367), outside today's map, so use it once that area exists. Verified on today's map: University Shops Plaza (285, -255), Arts Quad (46.3, 43), Physics forecourt (30, -30) and the lawn by UW Station (36, -420).

Riders use the bike on their own commute.

Text: 24 owner lines in 4 moods, 30 seller, 24 buyer, 18 thief and 16 regular's lines, 40 listing titles and 40 descriptions, with slots for colour, mark, place and time. No line repeats within 3 cases.

## Art direction

Bikes and people belong to other items. This one adds a kit scripted in `tools/things/quest-stolen-bike/` and exported to `public/assets/things/quest-stolen-bike/kit.glb`:

- **Marks.** 12 original stickers, 35 to 60 mm, on one 512 by 512 colour and roughness atlas: frog, moon, maple key, pixel heart, lightning, mushroom, toast, striped cat, paper plane, dice, wave and chequered strip. They follow the tube, 0.3 mm thick, with a curled corner on 1 in 3. Also 4 bar tapes (cream, teal, red, black) and a 38 mm brass bell.
- **Scraped mark.** A 40 mm patch 8% lighter than the frame with grey residue at its edge.
- **Registry tag.** An 18 by 28 mm silver shield with a 6-character code, under our own name "LoopTag".
- **Cut lock.** A U-lock in two pieces, 13 mm shackle, black vinyl, bright steel at both cut faces, lying within 0.4 m of the hoop.

Use painted metal, bare steel, vinyl and rubber from the material library. The page uses the phone's type and colours with 4:3 photos.

Photos use a camera 2.6 m from the bike, 1.1 m high, 35 degrees off side-on with a 40 degree vertical field of view, against one of 6 settings: garage door, brick wall, fence, lawn, porch or apartment hall. Honest photos are level. Half of thieves' photos are rolled 4 to 9 degrees and crop a wheel.

Marks show in full to 12 m, as a flat patch to 30 m and not beyond. The cut lock shows to 40 m. Budgets are 300 triangles of marks per bike, 700 for the lock, 6 extra draw calls, 1 MB on disk and 6 MB of video memory for photos.

Render the kit in the standard rig on the `bicycle-family` commuter hybrid beside the bike and lock in `public/assets/racks.glb`, today's level of finish (9,920 and 352 triangles).

## Milestones

```json
[
  {"title":"Case record, fates and the empty rack","goal":"A theft opens a saved case for one real bike, draws its fate, moves it only out of sight and leaves a cut lock and the owner at the rack. Includes the debug hook."},
  {"title":"Identity marks, tags and scraped patches","goal":"Twelve stickers on one atlas, four bar tapes, a bell, a registry tag, a scraped patch and a cut lock are scripted in Blender, fitted to bicycles and saved with them."},
  {"title":"The owner tells the story","goal":"Asking the owner what they are up to gives the facts, a photo and sometimes a tip. Accepting, declining and walking away are remembered, with 24 owner lines."},
  {"title":"Used-bike listings with real photos","goal":"A phone page lists used bikes with photos of the actual objects, honest and stolen prices, look-alikes and a source the marketplace can replace."},
  {"title":"Messaging, haggling and arranging to meet","goal":"The player questions a seller, haggles and agrees a meeting. The seller brings the bike, comes late or stays away, and relists after an accusation."},
  {"title":"At the meeting: serial, cash and test ride","goal":"The player reads the serial, pays hand to hand, or takes a test ride and returns or rides away, with the seller's shout, run and message."},
  {"title":"The known thief and following them","goal":"Known thieves walk their racks on schedule, regulars describe them, and suspicion lets a patient player follow one home."},
  {"title":"The stash and the police route","goal":"The bike stands behind the thief's home and can be taken while residents look out. Reporting the address with evidence brings a police visit."},
  {"title":"Meeting whoever rides it","goal":"Thieves and good-faith buyers ride the bike on their own routes, stop when called, and give it up, ask for money, refuse or flee."},
  {"title":"Chase, knock-down and taking the bike","goal":"A fleeing thief picks exits, can be cut off, falls when tackled or hit and may go back for the bike. The player picks it up and rides."},
  {"title":"Giving it back, keeping it and running out of time","goal":"The owner takes the bike by hand, repays and thanks, recognises a kept bike, or moves on after 168 hours with a changed commute."},
  {"title":"Cases across the whole map","goal":"Thefts, thieves, stashes and meeting places cover everywhere bikes are parked, with season weights, the case cap, full text variety and the performance budget."}
]
```

## Acceptance checks

Poses are (east, south, yaw, pitch) in metres and radians for `walk.go`. Yaw 0 faces north and positive yaw turns left. Open the game with `?qa`, freeze it with `walk.freeze()` and advance it with `walk.step(1/60)`. Unless stated, use Clear at 13:00, 1280 by 720 and seed 41. A wide view sets `walk.chase.camera` to (east, height, south), aims it with `lookAt` and calls `walk.render()` after the last update. These places and cameras were tried in the game on 22 December 2026.

**Fixture F:** `force({seed: 41, stage: 'rack', fate: 'Listed', V: 600})` puts the case bike, an orange hybrid with a frog on the seat tube and a wave on the down tube, on the hoop at (39.85, -45.53), where an orange bike stands today, then steals it. The owner stands at (38.6, -44.2). Wait for `bike-case:opened` and the bike, kit and people assets before stepping. In milestone 1 use plain bikes. Later checks start from F at the named stage.

1. Milestone 1. From (38, -42, 0.45, 0.35) the orange bike is in the row right of the tree before F. After F the hoop is empty, a cut lock (a plain stand-in until milestone 2) lies within 0.4 m, the owner looks at it, and the only prompt is "Talk". `state()` shows one open case at `thief`.
2. Milestone 1, wide. Camera (41.5, 6, -37) aimed at (39.5, 4, -45) shows the owner, the empty hoop and the other parked bikes unchanged.
3. Milestone 1, edge. From check 1, force the next place to `dumped` at (30, -33). It does not appear for 10 s. Go to (285, -255, 0, 0.2) and step 6 s: `state()` shows `dumped`. Reload: the id, serial, fate and place are the same and one bike has that id.
4. Milestone 2. Put the marked bike back on its hoop and an orange hybrid with moon and dice marks on the next. From (38, -42, 0.45, 0.35) the frames look alike. From 1.5 m the marks are readable and follow the tubes with no gap over 1 mm. In the wide view of check 2 they are steady over 60 steps. Edge: scrape both marks by override, and one remains.
5. Milestone 3. Place the player at (37.5, -43.5) facing the owner. Press E at 0 s and ask what they are up to at 2 s. Within 25 s they give the colour, both marks, the rack and the time. Accept: the photo arrives and role is `helping`. No reward is named. Wide: in the camera of check 2 they face each other.
6. Milestone 3, edge. Repeat, walking south for 3 s after the first line. The talk ends, role stays `none`, and asking again continues with the facts not yet given.
7. Milestone 4. Stage `listing`, 10 October, u = 1, frog scraped. At (285, -251, 0, 0.2) press P and open "Used bikes". There are 8 to 14 rows, the stolen bike asks $200, at least 2 others are orange hybrids, and its photos show the wave and a pale patch. Every photo appears within 30 rendered frames. Wide: camera (272, 12, -242) aimed at (285, 7.5, -255) shows the player holding the phone.
8. Milestone 4, edge. At 430 by 820 with touch the page fits without sideways scrolling. Force all renders to fail: grey cards, 3 tries each, and the page still scrolls. Raise a listing's revision while its photo is pending: the old image never shows.
9. Milestone 5. From check 7, force floor $150, replies at 20 s, University Shops Plaza in 1 h, arrival offset 0 and no no-show. Offer $120: the counter is $160. Offer $150: accepted. Advance to the meeting: the seller stands within 1 m of (285, -255) with the bike upright. Wide: camera of check 7.
10. Milestone 5, edge. Force a no-show: no seller by 10 minutes after the time. On a new run accuse the seller first: the listing goes at 240 s and returns once, 6 to 24 h later, at $180.
11. Milestone 6. Stand at (285, -253.8) facing the bike and hold E for 2.2 s. The serial is readable from 0.4 to 1.8 s and matches the owner's. Agree $150 and pay with $200 in cash. On step 30 (0.50 s) cash becomes $50 and the holder becomes the player. Wide: camera of check 7.
12. Milestone 6, edge. Move 1.5 m away at 0.40 s into the payment: nothing changes. Then mount for a test ride and use `pose` to put bike and player 41 m and then 61 m from the seller: a shout, then a run and one `bike-taken`. On a new run return from 45 m: no event.
13. Milestone 7. Force a thief to walk (41, -40), (46.8, -28.1), (42.8, -18.7), (32.4, -13.1), (20.2, -10.3), (18.6, -1), (19.8, 5.6), a clear 64 m path. From (49.7, -25.9, 0.9, 0.18) they pass on the paving in the named garment. Wide: camera (52, 8, -34) aimed at (36, 3.5, -16).
14. Milestone 7, edge. Force 30 m with line of sight for 60 s from 0: suspicion is 0.048 within 0.002. Reset and force 15 m: glance at 13.3 s, stop at 23.3 s, abort at 33.3 s, within 0.2 s. At 0.6, hide for 10 s: 0.4. Set Snow: no rack walk that day.
15. Milestone 8. Stage `stash`, bike unlocked at (456, -738.4) by the brick wall. It is visible from (460, -734, 0.8, 0.2). Walk to it and press E: seated at 0.60 s, no theft offence, and trespass only if a resident saw. Wide: camera (468, 17, -724) aimed at (456, 11.3, -738).
16. Milestone 8, edge. Report the address with e = 1, recovery draw 0.5 and delay 12 h, wait at (285, -255) and call `time(13)`: place is `police`. On a new run move the bike first: the visit finds nothing and the case stays open.
17. Milestone 9. A buyer rides the Laurel Trail from (169.6, -213.3) toward (307.9, -101.1) at 5.5 m/s. Stand at (214, -175.4, 0.85, 0.2), facing them, and call at 12 m with the stop forced. They stop 1 to 6 m away with a foot down. With e = 1 and traits 0, draw 0.60 gives up the bike. Draws 0.70 and then 0.30 ask for the price paid. Wide: camera (222, 10, -160) aimed at (207, 6, -181).
18. Milestone 9, edge. Repeat on a different orange bike: e is 0, the rider keeps it, and a second accusation starts a police call.
19. Milestone 10. Repeat check 17 with a thief who flees, and force a tackle as they pass within 1.1 m. Events are assault, then crash. Press E on the fallen bike: `bike-taken` at 0.70 s and seated at 1.13 s, within 2 steps. Nothing sinks into the ground. Wide: camera of check 17.
20. Milestone 10, edge. Start the thief at (155, -227) and run 5 m behind for 25 s: the gap grows throughout. Hold the player beyond 120 m without line of sight for 20 s: place becomes `stash` or `dumped`.
21. Milestone 11. Ride from (49.7, -25.9) through (43.2, -26.2) and (37.7, -24.9) to the owner at (30, -30), recorded from 5 m behind. The owner speaks within 0.5 s of the stop, feet are down 0.60 s after E, and the case is `recovered` as their hand meets the bar. With $150 paid and an owner balance of $400, $100 is repaid. Wide: camera (40, 8, -20) aimed at (31, 4, -30).
22. Milestone 11, edge. Keep the bike with role `helping`, call `time(169)`, reload and ride within 15 m of the owner. After 2 s in view trust falls by 0.60 once and one report is made. On a new unhelped run force transit: the owner's plan at 169 h uses it.
23. Milestone 12. Run 60 days from 1 August with seed 41 and only requested thefts. At most 3 cases are open at once, at least 5 have opened, every bike came from a real parking spot, and every stash and meeting place is clear. View one theft from (-110.16, -204.5, 0.1, 0.3) by the Mathematics and Computer building. Wide: camera (-104, 5, -202) aimed at (-110.2, 1.8, -208.2).
24. Milestone 12, edge. With request draw 0.5, a theft is requested on 10 October and not on 10 January. With every rack empty no case opens and nothing is logged as an error. Setup, teardown and setup leave one set of listeners and one bike per id.
25. Milestone 12, performance. At (38, -42, 0.45, 0.35), live for 10 s with 3 open cases, compare with the item off: at most 6 more draw calls, 12,000 more triangles and 0.5 ms more median frame time. The update averages at most 0.3 ms and a photo render takes at most 4 ms. Today this view measures 306 draw calls, 2,862,867 triangles and 17 ms on an 8 GB Mac.

## Out of scope

- Locks and the act of theft: `bike-locks-and-theft`.
- Bicycles, riding and lifting: `bicycle-family`, `bicycle-riding`, `bike-and-scooter-mounting`.
- The market and pawn shops: `classifieds-and-marketplace`, `marketplace-service`, `stolen-goods-and-pawn`.
- Racks and lockers: `bike-racks`, `campus-bike-facilities`, `bike-lockers-and-shelters`.
- Arrest and investigation: `police-response`, `arrest-and-custody`, `criminal-investigations`.
- Other crimes and patrols: `ambient-resident-crime`, `campus-special-constables`.
- Lost property: `quest-lost-belongings`.
