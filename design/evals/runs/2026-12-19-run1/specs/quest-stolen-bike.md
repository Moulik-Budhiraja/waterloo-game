# Recovering a stolen bike

## Summary

A student's bike stolen from a rack becomes a case that runs whether or not the player gets involved. The owner finds the empty spot later, may put up a poster and talks about it if asked what they are up to. The bike then goes one of four ways. It is listed online, kept and ridden by the thief, passed on to someone who rides it, or stripped for parts at the thief's home. The player can recover it through the listings and a meet-up, by watching the thief, by confronting whoever rides it, by buying it back or by giving the police evidence. Every choice changes the owner's memory and relationship with the player. A case nobody solves ends on its own clock: the owner gives up, buys another used bike or gets the bike back through the police at the real regional recovery rate.

## References

- [WRPS partners with 529 Garage](https://wrps.ca/node/9463), 7 August 2025: about 5,400 bikes reported stolen in the Region from 2019 to 2024 and 432 recovered (8.0%), and police match bikes to owners by registered serial. Take the case rate, the 8% baseline and the serial rule.
- [UW Special Constable Service, bicycle theft prevention](https://uwaterloo.ca/special-constable-service/campus-safety/theft-prevention-general-electronic-and-bicycle/bicycles), accessed 19 December 2026: record serial, make, model and unique markings. Take the owner's description.
- [UW Sustainable Transportation, "Hands off my ride"](https://uwaterloo.ca/sustainable-transportation/news/hands-my-ride-how-project-529-strengthening-bike-security), fall 2025: campus registration at the WUSA Bike Centre. Take the minority registration share. The game calls it the "bike registry" and never uses the brand.
- [WRPS, owners sought after a bicycle "chop shop" investigation](https://wrps.ca/node/6464), 16 July 2025, with [CTV Kitchener](https://www.ctvnews.ca/kitchener/article/police-looking-for-owners-of-stolen-bikes-found-in-kitchener-home/): more than $25,000 of bikes and parts at Kitchener homes. Take the home stash and stripping.
- [CTV Toronto, cyclist retrieves stolen bike after spotting it for sale](https://www.ctvnews.ca/toronto/article/toronto-cyclist-retrieves-stolen-bike-after-spotting-it-for-sale-heres-why-experts-say-you-shouldnt-take-matters-into-your-own-hands/), 1 December 2025: an owner met the seller and took the bike back, and police advise reporting instead. Take the meet-up and its risk.
- [Bike Index on stolen bikes on Facebook Marketplace](https://bikeindex.org/news/what-to-do-when-you-find-your-stolen-bike-for-sale-on-facebook-marketp), accessed 19 December 2026: thieves relist often, and one seller with several bikes is the best tell. Take relisting and that tell.
- [Edmonton Police recovery advice](https://edmontonpolice.ca/News/SuccessStories/BoldRecovery), accessed 19 December 2026, and [CBC, Winnipeg owner turned away without a serial](https://www.cbc.ca/lite/story/1.4169510), 2017: screenshot the ad, and without a serial police cannot prove ownership.
- [Red Dead Redemption 2 activities](https://reddeadredemption2.wiki.fextralife.com/Activities), accessed 19 December 2026: stranger encounters grow from a person's situation and can be ignored or failed. Structure only; every timing here is chosen, none from a game.
- In-game survey, 19 December 2026, `?qa` build of this branch. The SLC PAC patio rack (inventory 148, at -302.42, -194.03) holds parked bike `-302.42,-194.03:2b` at (-302.62, -193.82). The East Campus Hall lot (OSM 309783310, 57 stalls) is centred at (320.6, -367.1) with the UWAG doors to the north. The house with orange garage doors (block 220675428) faces out at (-625.5, 704.96). 159 parked bikes were loaded.

## Player experience

At 10:00 on a weekday the player passes the SLC patio. A student stands at the blue U-rack where a red commuter bike was this morning, holding a cut cable lock, looking left, right, left, then at their phone. Nothing floats over them. If the player asks what they are up to, they say: "Someone cut my lock. Red hybrid, milk crate on the back, blue tape on the top tube." The player can offer to keep an eye out, ask who did it, or walk away; nothing later depends on which line was picked.

Next day a letter-size "STOLEN BIKE" sheet is taped to the rack with a photo, three lines of description and a row of phone-number tabs, two torn off. In rain it wrinkles.

In the phone listings, one red hybrid is $140 where similar ones are $300; the photos are flash-lit in a garage and the same seller lists two other bikes. Blue tape shows in the second photo. The player offers $110, gets a counter of $125, and meets at the East Campus Hall lot at 18:00. The seller rolls up on the bike four minutes late. The player can crouch to read the serial, pay, haggle, say it is stolen, call the police or grab the bars and ride off, and the seller may bolt, deny and walk, swing at them or drop the bike and run.

Another time a witness says "Tall guy, grey hoodie, went towards Columbia." The player spots him walking rack to rack at lunch, follows from twenty metres, ducks behind a pillar when he looks back, and ends at a house whose open garage holds three bikes. Or the player sees the red bike on Ring Road, steps into its path and calls out; the rider is a first-year who bought it online for $150 and wants proof.

Handing the bike back, the owner grabs the bars, checks the tape and crate, and offers $30, repays what the player spent, or promises a favour. A week later they wave.

A good version has no markers or outlines, no outcome bound to a menu line, real clues in prices and photos, people reacting only to what they perceived, and cases that finish without the player. A bad version spawns the thief beside the player, shows "Recover the bike" buttons, has sellers who wait forever or highlights the stolen bike.

## Behaviour and numbers

**Opening a case.** A case opens on bike-locks-and-theft's theft event (see Interfaces) when the owner is a resident studying at UW, Laurier or Conestoga, the bike was taken from a rack, pole, fence or sign post (not from inside a building), it is not a shared or rental bike, and fewer than 12 cases are open map-wide. Chosen cap: the summer rate below averages about 6 open cases, so 12 rarely binds and keeps offscreen work small. Other thefts stay with bike-locks-and-theft's offscreen recovery.

**Discovery.** The owner finds out the next time their daily-routine-planner plan brings them back to the bike. The scene lasts 90 s (chosen, long enough to be seen in passing): walk to 0.6 m from the empty spot, pick up the cut lock if one was left, three head turns of 1.2 s each, then 20 s on the phone, with a call to a friend at probability 0.4 (all chosen). The plan then delays its next block by 15 minutes.

**Owner's description.** It always gives colour and type from bicycle-family, plus up to three marks drawn from the bike's accessories and wear: rack, crate, basket, fenders, lights, tape, stickers, mismatched wheel, scuffs. The owner knows the serial with probability 0.35 (chosen: police advice exists because most owners never record it). The bike is in the bike registry with probability 0.2 (chosen: the campus program is new and opt-in), and a registered bike always has a known serial.

**Poster.** With probability 0.5, 4 to 24 h after discovery (uniform), the owner places 1 to 3 posters (equal odds): the first on the theft rack, the others on poles within 60 m along their routine path. Posters stay 14 days or until the case closes, and the owner removes them on their next pass. Each has 10 tear-off tabs, 0 to 4 already torn (equal odds). Pressing E tears one and adds the owner's number to the phone. After 6 h of cumulative rain the poster wrinkles. After 7 days it fades by 30%. All values chosen.

**Value.** V is the bike's used value from bicycle-family (assumed $120 to $1,500 for student bikes). Money below is a fraction of V, rounded to $5, so it stays right if bicycle-family reprices.

**Fate.** Drawn once at theft from the case seed. Shares chosen: Bike Index treats online resale as the main channel, and the WRPS case shows stripping.

| Fate | Share | What happens |
|---|---|---|
| listed | 0.50 | The thief lists it online, and it may sell to a resident buyer |
| kept | 0.20 | The thief rides it in his own routine |
| flipped | 0.10 | Sold within 12 h to an acquaintance resident, who rides it |
| stripped | 0.20 | Kept at the stash. After 24 h it loses its wheels and saddle, which are listed as parts |

**Stash.** The thief takes the bike home within 30 min. A house keeps it in the garage (0.5), under a tarp in the backyard (0.3) or in the side yard (0.2). An apartment keeps it on the balcony (0.6) or in the unit (0.4). In daylight a house garage door is open 30% of hours, in blocks of 20 to 90 minutes. All values chosen.

**Listings.** All values chosen. The first listing goes up 6 to 36 h after the theft. With probability 0.25 one mark is removed before the photos. The asking price is V × uniform(0.35, 0.60), and legitimate bike listings generated alongside use V × uniform(0.60, 0.90). A listing lives 72 h, then reappears 6 h later with new photos at 10% less, up to three reposts, after which the case becomes `kept`. While live, it sells to a resident buyer with probability 0.25 per 24 h, and that buyer rides it as an innocent holder. In half the cases one legitimate lookalike of the same model and colour is listed within 2 km.

**Tells.** A stolen listing shows at least two of these: price under 0.6 V; photos at night with flash or in a garage; a seller account under 30 days old with no ratings; other bikes or parts from the same seller; no serial and "no low ballers" in the text. A legitimate listing shows at most one.

**Showing a listing to the owner.** With the phone out, "Is this your bike?" gets confirmation with probability 0.95 when a mark is visible in the photos and 0.6 when none is. A lookalike is wrongly confirmed with probability 0.1. All chosen.

**Messaging and haggling.** Replies come 2 to 20 game minutes after a message. Offers of at least 85% of the asking price are accepted. Offers from 65% to 85% get a counter at the midpoint. Offers under 65% get "no lowballers", and a second lowball ends the thread. All chosen. The same rule applies in person.

**Meet-up.** The seller picks a lot of 20 or more stalls from `tools/streets-parking.json` or a plaza front within 2.5 km of the stash. The time is 1 to 3 h after agreement, on the half hour, between 10:00 and 21:30. They arrive 0 to 10 min late riding the bike (walking it in snow), wait 15 game minutes, then leave and message "you flaked". They never show with probability 0.1, and bring a friend who waits 6 m back with probability 0.1. A thief seller who perceives the owner within 25 m leaves at once. All chosen.

**Serial check.** Hold E for 3.0 s crouched within 1.0 m of the bottom bracket (chosen). The serial appears on the frame in the close camera and goes into the player's notes. It is a match when it equals a serial the player learned from the owner, the poster or the registry.

**Reactions when accused.** Shares chosen. The holder's bravery b (0 to 1, from resident-model) moves 0.2 × (b − 0.5) from "Rides off" to "Aggressive", limited to what the giving share holds so no share falls below 0.

| Holder | Rides off | Denies, leaves | Aggressive | Drops bike, runs | Hands over |
|---|---|---|---|---|---|
| Thief at a meet | 0.45 | 0.30 | 0.15 | 0.10 | 0 |
| Thief on the street | 0.55 | 0.20 | 0.15 | 0.10 | 0 |
| Innocent holder, no proof | 0.10 | 0.60 | 0.05 | 0 | 0.25 |
| Innocent holder, with proof | 0.05 | 0.15 | 0 | 0 | 0.80 |

Proof means the owner or a police officer is present, or the player has shown a matching serial. An innocent holder who hands over the bike asks for their money back with probability 0.6. If paid, their liking toward the player rises by 0.2. If not, they report the original seller to the police, not the player.

**Stopping a rider.** Within 12 m the player can call "Hey, that's my friend's bike!". A non-thief stops with probability 0.4, and a thief speeds up. A shove-and-tackle tackle unseats a rider at 20 km/h or less through bicycle-riding's crash. Above that the player bounces off and falls. All chosen.

**Direct buy-back.** A thief who has not been accused sells for cash of at least 0.5 V at a meet or on the street, leaves the bike and walks off. His next theft attempt comes 30% sooner. All chosen.

**Tips.** A witness from the theft event's witness list, asked "Did you see anything?", gives what witness-reporting says they perceived: clothing, build and direction. With fewer than two traits they say they did not really see. The WUSA Bike Centre volunteer, asked about stolen bikes, describes a "regular" and his racks if the thief has three or more recorded thefts. The owner names nobody.

**Thief routine.** The thief prowls from 11:30 to 14:00 at campus racks within 300 m of busy buildings and from 20:00 to 23:30 at residence racks (V1, MKV, Ron Eydt, the Laurier residences). He walks rack to rack and stops 20 to 40 s at each. Times chosen to match lunch and evening rack occupancy. Theft attempts belong to bike-locks-and-theft.

**Tailing.** Every 8 to 15 s the thief looks back for 1.2 s. If the player is in his line of sight within 15 m during a look-back, his suspicion rises by 0.35 in daylight, or 0.2 below perception's dark threshold. Within 3 m it rises by 0.5 per second. Otherwise it decays by 0.05 per second. At 1.0 he has made the tail: he walks to the nearest busy public place, waits 5 min and goes home by another route, skipping the stash for that window. The second time in one case he confronts the player ("You following me?") or runs, at 0.5 each. All chosen.

**Police route.** The owner reports the theft at discovery with probability 0.45 (chosen), and otherwise on day 3. The player can give a listing or a stash location to the non-emergency line or an officer. If the serial is known or registered, police act 24 to 72 h later and recover the bike with probability 0.7, charging the holder (chosen). Without a serial they only log it, as in the CBC and Edmonton sources. A case with no player involvement is recovered by police with probability 0.08 by day 10, from the WRPS figure.

**Case end.** Cases are open for 10 game days (chosen). On day 10 the owner gives up and buys a used bike with probability 0.6, or else walks and takes transit. The case closes as `gaveUp`.

**Reward.** All values chosen. With probability 0.7 the owner offers cash of 0.1 V clamped to $20 to $100, and otherwise one owed favour. If the player paid for the bike, the owner repays min(paid, 0.6 V) with probability 0.5, or 0.75 if asked. A return raises liking by 0.3 and trust by 0.4, or by 0.2 and 0.3 for a stripped bike. If the player keeps the bike and the owner sees them riding it within 20 m for 2 s, trust drops by 0.6 and the owner reports the theft.

**Crimes.** From crime-catalogue. Punching or tackling is assault. Taking the bike from an innocent holder by force or by riding off is theft under $5,000, unless the owner is present and claims it. Entering a stash yard is trespass, and opening a closed garage is break and enter. Keeping a known stolen bike for more than 48 h is possession of property obtained by crime.

### Timelines

**Serial check.** Pressing E starts the crouch, and the close camera reaches the frame at 0.4 s. Holding to 3.0 s completes the check, fires `serialChecked` and makes the result final. Releasing earlier, the holder moving the bike more than 0.5 m, or a reaction starting cancels it: the player stands in 0.3 s and learns nothing.

**Handover.** Within 2.0 m of the owner with the bike, "Here's your bike" starts give-and-take-items' paired handoff. The owner grips the bars at 0.6 s. The player lets go at 1.2 s, when ownership becomes final and `bikeReturned` fires. The owner checks the marks until 3.2 s, then the reward lines play. Moving more than 1.0 m away before 1.2 s cancels the handoff, and the player keeps the bike.

**Accusation.** The accusation line fires `holderAccused` at once. The reaction is drawn then from the seed and personality and starts after a 0.8 s stare (chosen). Paying during the stare cancels the accusation and lowers the holder's trust in the player by 0.2. After the stare the reaction is final and perceivable by other items.

## States and edge cases

**Case states.** `stolen`, then `discovered` (any time), then `listed`/`relisted`, `kept`, `flipped` or `stripped`, optionally `sold` to an innocent buyer, and finally `recovered` (the player holds it), `returned` (the owner does), `gaveUp`, `policeRecovered` or `destroyed`. Each state stores the case-clock minute it began.

**Player knowledge**, saved per case: owner met, description heard, serial known, listing seen, listing shown, tips heard, stash seen, meet agreed. Knowledge decides which lines the conversation offers. It never reveals where the bike is.

**Interruptions.** Leaving or reloading during a meet keeps it agreed. If the time passes while the player is away, the seller flakes. Reloading mid-chase puts the holder and bike at their home with suspicion 0. A player arrest does not pause the case. If the thief is arrested by anyone, his stash bikes become `policeRecovered` within 24 h. A bike written off by fire or a crash (bicycle-family's threshold) closes the case as `destroyed`.

**The player as thief.** If the player stole the bike, the case opens normally with the player as the thief, and witnesses carry the player's description. If a tip matches the player, the owner says "Someone said it was a person who looked like you." Returning it still counts, with liking +0.1 only.

**Owner gone.** If the owner moves away or dies, the case closes as `gaveUp`, and their posters are gone within 24 h.

**Time, weather and season.** No meet is set between 21:30 and 10:00. In rain sellers average 5 minutes later. In snow they walk the bike, and the thief's night window shrinks to 20:00 to 22:00. New cases arise at 0.3 times the base rate from December to February, 0.8 in March, April and November, and 1.3 from May to October (chosen, following cycling seasonality). Winter photos of outdoor stashes show snow.

**Failures.** If a listing photo render throws, retry on the next frame up to 3 times, then use a flat silhouette of the bike type in the bike's colour and keep the listing. A render that finishes after its listing is deleted or its case has closed is discarded by the case version stamped on the request. A missing poster asset logs one warning, and the case runs without posters. Unloaded residents keep their cases running offscreen.

**Persistence.** Each case saves seed, version, ids (owner, bike, thief, holder), fate, state minutes, listings (id, price, minute, reposts, photo seeds, never image data), posters (anchor, minute, torn tabs), meet (lot, minute, price), knowledge, money paid and the outcome. Photos rebuild from seeds on load. A one-time `rewarded` flag prevents a second reward. Closed cases are kept 30 game days for the owner's memory lines, then pruned.

**Other items.** Police and the wanted level react to crimes through crime-catalogue, and relationships spread news of a return or a betrayal. Without witness-reporting, tips give clothing colour only.

## Interfaces

None of the four dependency specs exists yet. This item takes their wishlist lines as contracts and assumes the names below. If a dependency's spec uses other names, use those and keep the behaviour. All four dependencies must be built first, and bicycle-riding in particular cannot be faked: the current `src/cycles.ts` follows fixed routes and cannot carry a free bike.

**From quest-system:** `registerQuest(type, {lines, onEvent, expiresAfterDays})`. Problem lines are offered on "What are you up to?" and on visible problems, and outcome hooks write memory, mood and relationships.

**From bike-locks-and-theft:** the event `bikeStolen {bikeId, ownerId, thiefId, anchor:{x, z, kind}, minute, method, witnesses[]}`, its cut-lock leftovers, and `markRecovered(bikeId, holderId)`.

**From bicycle-family:** `bikeIdentity(bikeId) → {model, type, colour, accessories[], wear[], serial, usedValue}` and part visibility for the stripped state.

**From bicycle-riding:** riding, the rider AI for holders, `crash(rider)` and the unseat test at 20 km/h.

**Not dependencies:** classifieds-and-marketplace, inventory-and-ownership (`owner`, `obtainedByCrime`), give-and-take-items, shove-and-tackle, witness-reporting, police-response, crime-catalogue, relationships and save-state.

**Fallbacks for what is not built yet.**
- **Conversation.** `src/connections.ts` builds its choices in `talk()` and `ask()`. Add a hook array, `extraTalk: ((r, choices) => void)[]`, called before "Leave" and before "Back". This item pushes its lines there.
- **Listings.** Add "Used bikes" to the phone listings screen in `connections.ts`, served by this item's own listing store, and copy the flow of `arrange`/`settle` from `src/device-market.ts`. Leave the phone and laptop offers unchanged.
- **Theft.** `force()` below hides the parked bike with `site.parking.set(id, {locked:false, present:false})` and takes the owner and thief from `crowd.selected`.
- **Identity.** Use the parked bike's colour and `wheel` flag, a value of $300 and marks drawn from a fixed list of six.
- **Crimes, money, relationships and saving.** Use `CityState.incident()`, `CityState.record()`, `CityState.remember(id).trust` and a `stolenBike` field in `CityState.data` saved by `city.save()`. The loader keeps unknown fields.

**Existing code.** The only edits outside `src/things/quest-stolen-bike/` are the hook and menu entry in `connections.ts` and adding `stolenBike` to the QA `walk` object in `src/main.ts`. Nothing is deleted. `CycleParking`, `Cycles` and `device-market` keep their behaviour and tests, including `tests/cycle-ride.mjs`. The conversation-interface and marketplace-service items take over the hook and the menu entry when they ship.

**Provides:**
- `src/things/quest-stolen-bike/index.ts` exports `cases()` and `caseFor(bikeId)`, which return read-only records.
- Events, each with `caseId`: `caseOpened`, `theftDiscovered`, `posterPlaced`, `listingPosted`, `listingRemoved`, `meetAgreed`, `sellerArrived`, `serialChecked`, `holderAccused`, `reaction`, `bikeRecovered`, `bikeReturned`, `caseClosed`.
- The saved `stolenBike` record.
- In QA builds, `walk.stolenBike`:
  - `reset()`
  - `force({anchor, seed, fate, ownerId?, thiefId?, holder?, posters?, garageOpen?, meet?:{lot, minute}, reaction?, riderKmh?, photoFaults?}) → caseId`
  - `advance(caseId, hours)`, which moves only that case's clock
  - `state(caseId)`
  - `until(event, caseId, timeoutSeconds)`
  - `simulate({seeds, days, month, serialKnown?, scenario?:'none'|'tip'|'madeTwice'}) → outcome counts`, headless with no rendering
  - `camera(x, y, z, lookX, lookY, lookZ)`, a render camera independent of the player's aim

## Coverage

**Origins.** Every rack with parked bikes can produce a case: the 32 surveyed campus sites in `src/rack-sites.ts`, the generic campus hoops (159 bikes loaded on 19 December 2026) and the city's 235 racks once bike-racks ships. Busier racks carry more cases, so the SLC, DC, MC and residence racks lead.

**Rate.** WRPS's 5,400 thefts in six years is about 900 a year. Waterloo and Kitchener hold 64% of the Region's people (2021 census: 121,436 and 256,885 of 587,165), which gives 576 a year on the map, or 1.58 a day. Student-owned rack thefts are a 0.4 share (chosen). That makes about 0.63 cases a game day before the seasonal factor; the cap of 12 open cases rarely binds.

**Places.** Meet-ups use lots of 20 or more stalls among the 253 in `tools/streets-parking.json`, plus plaza fronts. Stashes are the homes of thief residents, placed by population synthesis across both cities.

**Variants.** The fates as tabled. A thief holds the bike in 0.70 of cases and an innocent rider in 0.30. Each case has 0 to 3 posters and a lookalike listing half the time. One seller in ten never shows, and one in ten brings a friend.

## Art direction

**Poster.** A US Letter sheet, 216 × 279 mm and 0.1 mm thick. It is taped at the corners with clear 40 × 18 mm strips, or zip-tied in a clear sleeve 30% of the time (chosen). It sits 2 mm off a pole, or wraps a rack tube at a 40 mm radius. Printed in black on white:
- "STOLEN BIKE" in 30 mm bold condensed caps
- a 150 × 100 mm photo of the actual bike variant against a plain wall
- three lines of 6 mm description
- "REWARD" on 40% of posters
- ten 20 × 45 mm tear-off tabs

All text is baked into the sheet's texture, never a decal. Wear is one soft vertical crease and a 1 mm edge curl. The wrinkle normal map appears after rain and fading after 7 days. Use the paper material from `campus-notices.glb`. The source is `tools/things/quest-stolen-bike/poster.py`, exported to `public/assets/things/quest-stolen-bike/poster.glb` with sheet, tape, sleeve and tab strip as separate objects. A torn tab hides its own faces.

**Budget.** At most 60 triangles per poster, with one 512 × 664 runtime canvas texture each and a shared 256 × 256 wrinkle normal atlas. One draw call per poster. An owner never places a poster within 60 m of three others, so at most three are drawn near the camera. Tabs merge into the sheet beyond 25 m, and the poster is culled beyond 60 m.

**Listing photos.** Each listing has 2 to 4 offscreen renders at 640 × 480 of the bicycle-family model against the stash backdrop (garage wall, fence, balcony or carpet). The camera is 1.1 to 1.5 m high, tilted 0 to 6°, with flash at night. Each is encoded at 0.7 quality to at most 60 KB and takes at most 8 ms to render.

**Stripped bike.** Uses bicycle-family's part visibility, or under the fallback hides `bikeFront` as `src/cycle-parking.ts` does.

**Reference.** Render the poster beside the approved `campus-notices.glb` for scale and paper finish.

## Milestones

```json
[
 {"title":"Case record, QA hooks and save","goal":"A forced theft at the SLC patio rack opens a seeded case, hides the bike, survives reload, and walk.stolenBike works."},
 {"title":"Owner discovers the theft and talks about it","goal":"The 90 s discovery scene and the owner's description through the talk hook, with serial known at 0.35."},
 {"title":"Stolen-bike poster","goal":"Blender poster with printed runtime texture, placement on rack and poles, tab tearing, rain wrinkle and fade, within budget."},
 {"title":"Offscreen fate simulation and case end","goal":"Listed, kept, flipped and stripped fates, the stash, buyer sales, the 8% police baseline, the day-3 report and day-10 give-up, deterministic by seed."},
 {"title":"Listings with photos, tells and lookalikes","goal":"Stolen and legitimate bike listings with offscreen photos, prices, tells, 72 h relisting and lookalikes, and showing a listing to the owner."},
 {"title":"Messaging, haggling and the meet-up","goal":"Reply delays, the haggle rule, a meet at a qualifying lot, the seller arriving, waiting, flaking or not showing, and buying the bike back."},
 {"title":"Serial check, accusation and reactions","goal":"The 3 s serial check, the 0.8 s accusation stare and every reaction for thieves and innocent holders, with refunds."},
 {"title":"Spotting and stopping a rider on the street","goal":"Holders ride the bike in their routines; calling out, the 20 km/h tackle rule, the owner spotting the bike and crime records."},
 {"title":"Tips, thief prowling, tailing and the stash","goal":"Witness and bike-centre tips, prowl windows, look-backs and suspicion, being made twice, and stash bikes behind an open garage door."},
 {"title":"Return, rewards, police route and keeping the bike","goal":"The paired handover, rewards and repayment, relationship changes, the serial rule for police tips and recognising a kept bike."},
 {"title":"Map-wide coverage, seasons and performance","goal":"Cases from every rack with bikes across both cities at the computed rate, seasonal factors, the cap of 12, all qualifying lots and the frame budget."}
]
```

## Acceptance checks

**Setup for every check.** Run `npm run build`, serve `dist` and open `/?qa`. Wait for `window.walk`, then call `walk.freeze()`, `walk.stolenBike.reset()` and `walk.waterloo.set({minute:M, sky:S})` with the values each check gives. Step the game with `walk.update(0.05)` between awaited events. "Seed 7, F" means `force({anchor:'-302.42,-194.03:2b', seed:7, fate:F})` plus any options the check names.

**Poses.**
- **Pose A.** `await walk.go(-304,-198,3.14)`, `walk.chase.distance=4`, `walk.chase.place(3.14,.18)`. The SLC patio U-rack and bike `-302.42,-194.03:2b` are 4.2 m ahead, beside the stone pillar.
- **Wide A.** `walk.stolenBike.camera(-304,y+40,-173,-304,y,-198)`, where y is `walk.p.y`.
- **Pose B.** `await walk.go(320.6,-367.1,0)`, `walk.chase.place(0,.18)`. The East Campus Hall lot, with the UWAG doors ahead.
- **Wide B.** The camera 40 m above and 25 m south of Pose B, looking at it.
- **Pose C.** `await walk.go(-627.2,712.8,-0.21)`, `walk.chase.place(-0.21,.18)`. The house with orange garage doors.
- **Wide C.** The same as Wide B, but over Pose C.

1. Milestone 1, player camera. Pose A, M 600, Clear. Seed 7, `listed`. After `caseOpened` the bike is gone from the render, and `state()` reports `stolen` and `listed`.
2. Milestone 1, wide view. Wide A after check 1. Every other bike is unchanged, and `site.parking.bikes` has exactly one fewer present bike.
3. Milestone 1, edge case. After check 1, reload and wait for `window.walk`. `state(caseId)` matches field for field, and forcing the same anchor again returns the same caseId.
4. Milestone 2, player camera. Pose A, M 600, Clear. Seed 7, `listed`, then `advance(caseId,2)` and await `theftDiscovered`. The owner stays within 0.8 m of the empty spot for 90 ± 1 game seconds and turns their head three times. Talk from 1.5 m and choose "What are you up to?". The reply gives colour, type and at least one mark.
5. Milestone 2, wide view. Wide A during the scene. The owner is at the rack, and no marker, outline or icon is drawn.
6. Milestone 2, edge case. As in check 4, but walk away within 0.5 s of choosing the line. The panel closes, the description-heard flag stays false and the line is offered again.
7. Milestone 3, player camera. Pose A, M 600, Clear. Seed 7, `listed`, `posters:1`, then `advance(caseId,24)` and await `posterPlaced`. The poster is on the rack, "STOLEN BIKE" is readable and the photo bike is the case colour.
8. Milestone 3, wide view. Wide A. Draw calls rise by at most 1 and triangles by at most 60 against a capture taken before placement.
9. Milestone 3, edge case. As in check 7 with sky Rain and `advance(caseId,6)`. The poster is wrinkled. E at 0.8 m tears exactly one tab.
10. Milestone 4, player camera. Pose C, M 720, Clear. Seed 7, `stripped`, with `thiefId` set to the resident of block 220675428 and `garageOpen:true`, then `advance(caseId,30)`. The bike shows in the garage without its front wheel or saddle.
11. Milestone 4, wide view. Wide C. Only that garage holds the case bike, and `state()` reports `stripped`.
12. Milestone 4, edge case. `simulate({seeds:200, days:10, month:7})` with no player. Every case ends as `gaveUp`, `policeRecovered` or `destroyed`, and `policeRecovered` is between 3% and 14%, the 95% band around 8%.
13. Milestone 5, player camera. Pose A, M 600. Seed 7, `listed`, `advance(caseId,40)`, await `listingPosted`. Press P, then Listings, then Used bikes. The stolen listing has 2 to 4 photos of the case bike, a price from 0.35 to 0.60 V and at least two tells.
14. Milestone 5, wide view. A screenshot of the full listing grid shows at least 5 bike listings. If seed 7 drew a lookalike, it is the same colour and priced at 0.6 V or more.
15. Milestone 5, edge case. Seed 7 with `photoFaults:3`: the listing shows the tinted silhouette. Removing a listing while its render is pending discards the late result with no error.
16. Milestone 6, player camera. Pose B, M 1020, Clear. Seed 7, `listed`, `meet:{lot:309783310, minute:1080}`, with a listing posted. Offer 75% of the asking price and `advance(caseId,0.34)`: the counter is the midpoint rounded to $5. Accept, set M 1080 and await `sellerArrived`. The seller rides the case bike into view within 10 game minutes.
17. Milestone 6, wide view. Wide B. The seller waits in the lot. With the player 200 m away, 15 game minutes after 18:00 the seller leaves and "you flaked" arrives.
18. Milestone 6, edge case. As in check 16: paying lowers cash by exactly the agreed price, the player holds the bike and `bikeRecovered` fires once. A reload before paying keeps the meet agreed.
19. Milestone 7, player camera. Check 16 with the seller present. Holding E at the bottom bracket for 3.0 s fires `serialChecked`, and the serial is readable on the frame. Releasing at 2.0 s fires nothing.
20. Milestone 7, wide view. Wide B, `reaction:'ridesOff'`. After the accusation the seller is still for 0.8 s, then rides out of the lot at 15 km/h or more.
21. Milestone 7, edge case. `holder:'innocent'` with the owner placed 3 m away. After the accusation the holder hands over the bike and asks for money. Paying adds 0.2 to their liking. Refusing logs a report naming the original seller, not the player.
22. Milestone 8, player camera. Pose A, M 780, Clear. Seed 7, `kept`, `riderKmh:18`, with the thief routed to ride past 5 m in front of Pose A. Calling out at 10 m makes him speed up. A sprint tackle makes him fall, and the bike lands within 3 m.
23. Milestone 8, wide view. Wide A during check 22. Exactly one assault record is added, listing the residents with line of sight.
24. Milestone 8, edge case. As in check 22 with `riderKmh:24`. The player falls and the rider rides on.
25. Milestone 9, player camera. Pose A, M 720, Clear. Seed 7, `kept`, during the thief's prowl window. Following at 10 m through a look-back adds 0.35 suspicion within 1.2 s.
26. Milestone 9, wide view. Wide A at M 1290. The same follow adds 0.2. At 1.0 the thief heads to the nearest busy public place, not to his home.
27. Milestone 9, edge case. `simulate({seeds:100, days:1, month:7, scenario:'madeTwice'})` gives 40 to 60 confrontations, and the rest run.
28. Milestone 10, player camera. Pose A, M 660, after check 18's purchase. Ride to 2.0 m from the owner and choose "Here's your bike". `bikeReturned` fires at 1.2 ± 0.05 s, and the owner checks the marks until 3.2 s.
29. Milestone 10, wide view. Wide A after check 28. The bike is at the owner's side, liking rose by 0.3, and either a cash reward from $20 to $100 or one favour is recorded. A reload pays nothing more.
30. Milestone 10, edge case. Seed 7 with no serial known. A police tip with the listing is logged, and after `advance(caseId,72)` the case is still open. `simulate({seeds:100, days:3, month:7, serialKnown:true, scenario:'tip'})` recovers 60 to 80 cases.
31. Milestone 11, player camera. Pose B, M 600, Clear. `simulate({seeds:20, days:30, month:7})` never has more than 12 open cases, and every meet uses a lot of 20 or more stalls.
32. Milestone 11, wide view. The same run draws cases from at least 10 rack sites, and from at least one Kitchener rack once Kitchener racks are loaded.
33. Milestone 11, edge case. The same run with month 1 opens 0.23 ± 0.05 times as many cases as month 7 (0.3 / 1.3).
34. Milestone 11, performance. Pose A with 3 active cases and 3 posters, averaged over 300 frames, against the same pose with none. `walk.info().ms` rises by at most 0.5, draw calls by at most 3 and triangles by at most 180. A listing photo render takes at most 8 ms, and saved data holds no image bytes.

## Out of scope

- The theft act itself, cutting locks, lock types and the theft rate are owned by bike-locks-and-theft.
- Bike models, accessories and condition are owned by bicycle-family. Riding, crashes and rider physics are owned by bicycle-riding. Lifting the bike off a rack is owned by bike-and-scooter-mounting.
- The listings app, its accounts and general haggling UI are owned by classifieds-and-marketplace and marketplace-service.
- Police dispatch, arrests and the wanted level are owned by police-response and wanted-level. Witness calls are owned by witness-reporting. Offence severity and charges are owned by crime-catalogue.
- Pawn shops and fences that buy stolen bikes are owned by stolen-goods-and-pawn and strand-fence.
- The generic quest framework, memory and mood are owned by quest-system. Relationships are owned by relationships.
- Shared and rental bike thefts: shared-e-scooters-and-e-bikes. The player's own bike: bike-locks-and-theft and player-vehicle-persistence.
