# Vacant units, for-lease signs and business turnover

## Summary

This feature gives every confirmed empty shop in Waterloo and Kitchener the look of an empty shop: brown paper or bare glass, a lease sign, and a cleared room behind. It then moves units through a dated chain of closing, standing empty, being fitted out and reopening under a new tenant. The tenancy record stays the only authority on who occupies a unit. This feature decides when a gameplay change happens, submits it to that record, and dresses the glass to match.

A unit is never called vacant because its record is missing, its sign is off or its windows are dark. Only a sourced vacancy or a change committed in this save counts.

## References

- The [OpenStreetMap page for `shop=vacant`](https://wiki.openstreetmap.org/wiki/Tag:shop%3Dvacant), edited 17 September 2024, describes an unused shop in good condition that is meant to be a shop again. It says `disused:shop=*` is the more used alternative and keeps the previous trade. The importer must read both. The wishlist counts are 46 in Waterloo and 20 in Kitchener, 66 together. A live query of the City of Waterloo boundary on 24 December 2026, with map data to 16:43 UTC, returned only 21 `shop=vacant` records: 20 points and 1 outline. Of these, 15 were last edited in 2026, 8 have a house number and 13 have no street. The query did not ask for `disused:shop`, which may explain part of the gap from 46. The matching Kitchener query failed because the server was full, so its 20 is unconfirmed.
- [Kitchener's sign by-law, Chapter 680](https://www.kitchener.ca/en/resourcesGeneral/Chapter-680---Signs.pdf), September 2024 text, defines a real estate sign as temporary and not illuminated (680.2.57). It allows window signs that do not flash and do not cover more than 50 percent of the window. A sign for a business that has gone counts as abandoned after 30 days (680.2.2), and abandoned signs are prohibited. For non-residential buildings a freestanding real estate sign may be 4 m high and 6 m² (680.18.6).
- [Waterloo's sign by-law page](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/sign-bylaw/) names by-law 2016-050. It limits a real estate sign to 0.6 m² per side and 1.2 m² in total, and requires removal within two weeks after the unit stops being available. A logo or decal on glass may be at most 0.5 m². Window signs belong on the first floor only.
- The [City of Waterloo council summary of 27 April 2026](https://www.waterloo.ca/news/posts/city-of-waterloo-council-summary-april-27-2026) gives the uptown core a 5.4 percent vacancy rate, the lowest in the region. It reports 25 new businesses helped to open in 2025.
- [Cap & Comp's regional page](https://capandcomp.ca/markets/waterloo-region/) for the third quarter of 2026 says that no public survey tracks retail vacancy in Waterloo Region. A search summary of a [CBC article on downtown Kitchener](https://www.cbc.ca/news/canada/kitchener-waterloo/commercial-vacancy-downtown-kitchener-1.6705980) gave 9 to 14 percent for retail. The page refused to open, so treat that range as unconfirmed.
- The federal [new firm survival report](https://ised-isde.canada.ca/site/sme-research-statistics/en/research-reports/canadian-new-firms-birth-and-survival-rates-over-period-2002-2014-may-2018/canadian-new-firms-birth-and-survival-rates-over-period-2002-2014-may-2018), covering 2002 to 2014, gives retail survival of 99, 63 and 38 percent after 1, 5 and 10 years. Accommodation and food gives 98, 55 and 31 percent.
- [Buildup Contracting's restaurant timeline](https://www.buildupcontracting.ca/blog/restaurant-build-out-timeline-lease-to-opening), from a Toronto-area contractor, gives 10 to 14 weeks from lease to opening for quick service in an existing food space, and 14 to 18 weeks for full service.
- The project's own surveys, recorded in `design/specs/strip-plaza-buildings.md`, found 3 vacant units among 163 businesses in 27 plazas. Food was 68 of 163, or 41.7 percent. Hair, beauty and massage was 25 of 163, or 15.3 percent.

I read pages only. I timed no footage and used no video as a motion reference.

## Player experience

You walk along a plaza you know. One bay has brown paper taped inside the glass, the lamps are off and a lease sign with a phone number sits at eye height. The next empty bay has no paper. You can see a bare floor, scuffed walls, capped wiring and a drift of flyers inside the door.

Weeks later the paper covers everything and a small sheet names the shop that is coming. On a weekday a line of work light shows at the paper's edge. Then one morning the paper is gone and the shop is open. Another place you used to visit has a plain notice on the door thanking its customers.

Nothing announces any of this. There is no pop-up, map marker or prompt. The words are printed on real paper that you must walk up to and read. The clock runs at one second per second, so within one sitting the player mostly sees a mix of units at different stages. Change shows after a time skip that crosses 04:00, or after long play. On load the clock resumes from its saved instant, so days spent away from the game change nothing by themselves. Choosing Live moves the clock forward to real time when real time is ahead, and choosing a manual hour skips to its next occurrence. Either can cross 04:00.

In today's map none of this appears by itself. All 126 shops in the campus data are exempt and none is recorded as empty. Milestones 1 to 3 are therefore proved with check fixtures. Ordinary play first shows a vacancy when a sourced empty unit has both a drawn building and a kit front.

## Behaviour and numbers

### Stages

Each eligible unit has exactly one stage. All stage changes fall at 04:00 Toronto time, chosen because almost every shop is closed and staff are gone. Lengths are whole days. A triangular draw uses the three values shown as shortest, most likely and longest.

| Stage | Tenancy record | Length in days | What the front shows |
| --- | --- | --- | --- |
| Trading | trading | Until a closure is drawn | The shop as its owners draw it |
| Closing | winding down | 14, 21, 28, mean 21 | One closing notice on the door light. The shop still trades |
| Clearing | vacant | 5 fixed | Full paper, no lease sign, no old sign copy |
| Listed | vacant | 60, 150, 420, mean 210 | Lease sign, with one of three window treatments |
| Leased | reserved | 14 fixed | Lease sign with a LEASED strip, same window treatment |
| Fitting out | fitting out | Shop or service 42, 56, 70, mean 56. Food 70, 98, 126, mean 98 | Full paper and one opening-soon sheet |
| New trading | trading | 365 with no closure draw | New shop, paper gone |

The food fit-out range is 10 to 18 weeks, from the contractor's two ranges above. The shorter shop range is chosen because no kitchen or ventilation is needed. The 14-day leased stage equals Waterloo's two-week removal limit. Closing notice, clearing and listed lengths are chosen. No local figure for how long units stay empty was found, so the listed range is set to give the shares below.

For the triangular draw with shortest a, most likely c, longest b and a uniform u in [0,1), use F = (c − a)/(b − a). When u is below F, the length is a + √(u(b − a)(c − a)). Otherwise it is b − √((1 − u)(b − a)(b − c)). Round to the nearest day. For Listed, F = 90/360 = 0.25. At u = 0 the length is 60. At u = 0.25 it is 150. As u approaches 1 it approaches 420, and rounding can give exactly 420.

### Closures

At 04:00 on the first day of each month, make one closure draw for every eligible trading unit. The yearly chances are 10 percent for shops, 11 percent for food and 8 percent for services. The report's year 5 to year 10 survival gives 1 − (38/63)^(1/5) = 9.6 percent for retail and 1 − (31/55)^(1/5) = 10.8 percent for food, rounded here. The service figure is chosen, slightly lower because clinics and salons keep regular clients. Firm survival is not the same as unit turnover, so this is an inference.

The monthly chance is 1 − (1 − h)^(1/12). That gives 0.00874 for shops, 0.00966 for food and 0.00692 for services. A closure happens when u is strictly below the chance. At h = 0 the chance is 0 and nothing ever closes. At h = 1 it is 1 and every eligible unit closes. New tenants skip twelve months of draws because first-year survival is 98 to 99 percent.

For 1,000 shops, expect 1,000 × 0.00874 = 8.7 closures a month, or about 105 in the first year if every closure were replaced at once.

The time from clearing to reopening averages 5 + 210 + 14 + 56 = 285 days for shops and 5 + 210 + 14 + 98 = 327 days for food. The long-run empty share is x/(1 + x), where x is the yearly chance times that time in years.

| Trade | x | Long-run share not trading |
| --- | --- | --- |
| Shop | 0.10 × 285/365.25 = 0.0780 | 7.2 percent |
| Food | 0.11 × 327/365.25 = 0.0985 | 9.0 percent |
| Service | 0.08 × 285/365.25 = 0.0624 | 5.9 percent |

These lie between uptown Waterloo's 5.4 percent and the unconfirmed 9 to 14 percent for downtown Kitchener. The first-year grace lowers them slightly.

### Limits on closures

Two limits keep streets alive, both chosen.

- In one plaza or one block face, units from Closing through Fitting out may number at most max(1, floor(n/4)), where n counts its commercial units. For n = 1, 3, 4, 7 and 8 the limit is 1, 1, 1, 1 and 2. Surveyed vacancies above the limit stay, and block further closures there.
- In each city, those units may number at most max(opening vacancies, floor(0.12 × N)), where N is that city's eligible units. For N = 0 it is the opening count. For N = 1,000 it is 120.

Process drawn closures in order of their draw value, smallest first, with the unit key breaking ties. A closure refused by a limit is dropped, not queued. The next month draws afresh.

### Which units may change

A unit is exempt from closure while any of these is true.

- The player works there, owns the business, holds its lease or has an unfinished order, repair or job with it.
- Another feature has pinned the unit for a story, duty or event.
- It is a landmark, civic, health, bank, fuel, hotel, supermarket or big-box unit. Their closures need their own building work.
- Its interior is authored by name in the current game. All 126 shops in `public/assets/campus.json` are in this group until shop-layout-generator can replace their rooms.
- Its trade, or its record as trading, is unknown.

Exemption is tested at the monthly draw and again when Closing ends. If the unit became exempt meanwhile, cancel the closure, remove the notice and keep the tenant. A closing shop takes no new player job.

### Random values

Compute every draw from a hash of save seed, unit key, tenancy sequence, purpose and month number. Never use a shared random stream. The order of units, the camera and the frame rate then cannot change a result. Save each committed stage, its start and its end, so later changes to these tables never alter a stage already running.

### Opening state

Each surveyed vacancy starts at the first valid instant of a new save. If its source shows a lease listing, it starts in Listed. Otherwise place it at a uniform point along the mean chain from Clearing to Fitting out. For a shop, the expected shares are 5/285 = 1.8 percent clearing, 210/285 = 73.7 percent listed, 14/285 = 4.9 percent leased and 56/285 = 19.6 percent fitting out. With all 66 on the shop chain that is about 49 listed and 13 fitting out. Mark the position as a gameplay estimate and keep the vacancy itself as evidence.

If the survey gives no previous trade, treat the unit as shop. When `disused:shop` gives a trade, use it.

### New tenants

When Listed ends, choose the next trade. A unit whose record shows a kitchen exhaust stays food with a 70 percent chance, chosen because that equipment is costly to replace. Every other choice follows the city's present mix of eligible trades, so it cannot drift towards one trade by design. If the mix is empty, use shop.

Names come from an authored catalogue of at least 240 original names, 80 for each of the three groups. A name is unavailable while any unit in either city uses it, and for five years afterwards. Check the whole catalogue against the current business directories before release and remove any real match. If a group runs out, the unit stays Listed for 30 more days and tries again.

Names of real shops may appear in the opening state. A drawn closure is fiction. Closing notices therefore give no cause, debt, dispute or forwarding address. They say only that the shop has closed or will close on a date, and thank customers. No website, log or article may present a drawn closure as real news.

### Window treatments

Choose one treatment per vacancy: 50 percent bare glass, 30 percent partial paper and 20 percent full paper. These shares are chosen, with bare glass most common so interiors stay visible. A dated photo of the actual unit overrides the draw.

- Paper hangs in vertical strips 0.914 m wide, the common 36-inch roll, with 0.050 m chosen overlap. For pane width w the strip count is 1 up to 0.914 m, then ceil((w − 0.050)/0.864). Work in whole millimetres, because 1.778 m is exactly two strips and rounding error could add a third. A 0.804 m pane takes 1 strip, a 1.366 m pane takes 2 and a 1.779 m pane takes 3. Trim the last strip to the pane.
- Partial paper runs from the sill to 1.80 m above the floor, chosen to block a standing look in. Full paper reaches the pane's upper edge. A pane whose lower edge is above 1.80 m stays bare under partial paper.
- Door lights are papered only with full paper. Leave a 0.060 m strip at the latch side clear, so an opening leaf shows a sliver of the room.
- Paper lies 0.004 m behind the inner face of the glass and never crosses a frame member. Strips differ in height by up to 0.015 m, and up to one corner in eight curls by 0.015 m. All three are chosen for a hand-hung look.
- In daylight the paper passes 0.08 of the light behind it, chosen so lamps inside glow without showing shapes. Any pane narrower than 0.15 m or shorter than 0.20 m stays bare.

### Printed pieces

| Piece | Size in metres | Area | Place |
| --- | --- | --- | --- |
| Standard lease sign | 0.46 × 0.61 | 0.281 m² | Centred at 1.55 m on the clear light nearest the door |
| Large lease sign | 0.61 × 0.91 | 0.555 m² | Same rule, for fronts of 9.00 m or wider |
| LEASED strip | 0.46 × 0.12 | 0.055 m² | Diagonally across the lease sign, inside its outline |
| Closing notice | 0.216 × 0.279 | 0.060 m² | Door light, centred at 1.50 m |
| Opening-soon sheet | 0.61 × 0.46 | 0.281 m² | On paper, centred at 1.55 m |

Sizes are chosen from common print formats, including 18 × 24 inch and letter. Both lease signs fit Waterloo's 0.6 m² limit. At a 1.366 × 2.10 m light the standard sign covers 0.281/2.868 = 9.8 percent, well below Kitchener's 50 percent. If a sign would cover more than 50 percent of its light, try the next light, then the standard size, then omit it and report the unit.

Keep 0.040 m from frames and hardware, as the storefront kit requires. A front below 9.00 m uses the standard sign and one of exactly 9.00 m uses the large sign. A unit has one lease sign per street-facing side, up to two. Upper-floor vacancies get none, because window signs belong on the first floor.

Signs use three invented agencies: Millrace Commercial, Larch and King Realty, and a plain owner's sign. Check these names against current directories with the tenant names. Each sign shows FOR LEASE, the unit number, the area rounded to 10 m² and square feet beside it, and a number from 519-555-0100 to 519-555-0199. Lease signs are never lit.

## States and edge cases

### The empty room

A vacant unit has no staff, stock, hours, open sign or lit shop lamp. Its fixed shell, washroom, exits and required exit lighting remain. Up to 12 flyers lie within 1.0 m of the main door, one more for each full 14 days since Clearing began. Day 0 gives 0, day 14 gives 1, and day 168 and later give 12. They are flat and walkable, and move neither body nor door. Remove them when Fitting out begins.

Doors lock when the vacancy begins, through `building-access-and-locks`, which has no code yet. Breaking in is allowed, and the inside always lets people out. During Fitting out, two workers are assigned on weekdays from 08:00 to 16:00, excluding the public holidays in the game clock's calendar. No feature supplies such workers today, so show work light only until one does.

### When the change can be seen

Date the tenancy change at 04:00 exactly. Hold the visible change while that front may be seen. No service today reports whether a front contributes a pixel, so this feature makes a cautious test each frame for held fronts only. A front counts as seen when its bounding box, grown by 0.50 m, meets the main camera's view volume. Ignore walls in between, which can only delay a change. It also counts as seen while a live mirror surface is in view within 100 m of it. The game has such surfaces in an engineering court, the eye clinic and the park water. The margins are chosen. Apply the change after 5 continuous simulated seconds unseen, chosen to survive a quick turn back. A pause stops that count. The old visible stage stays complete meanwhile, so half a change never shows. If more stages pass while it waits, skip to the latest.

The room swap has one more condition: no person, animal or held object is inside. If the player is inside at 04:00, the shop closes in the record but the room, exits and lamps stay usable. The player may leave at any time. Do not teleport or eject them. The swap waits, across saves if needed. Items the player left inside must first be taken by `lost-and-found`. That feature is not built, and the present inventory code has no lost-property rule, so until it exists a room holding such an item stays held.

The present room code can unload and rebuild a room, but only from its authored layout. It also unloads rooms by distance. `ShopLayouts` must supply the replacement, and the swap must read occupants from the room and resident owners at the moment of the change. A room that is not loaded has no visible swap and takes the latest stage when it next loads, under the same item rule.

### Contact and damage

Paper is on the inside, so an outside punch, ball or car meets the glass first. Intact glass blocks reach, and neither paper nor sign moves. The body stops or rebounds as the glass owner decides.

`damage-model` already registers street panes and saves their condition. Ordinary glass has 100 points and takes five times the dose, so one fist dose of 20 breaks a sound pane and one shove dose of 10 leaves it at 50. I found no code that sends a player's punch to a shop pane today. Moving objects do reach the model as impacts. Today one registered pane also spans a whole glass strip, across all its bars. Attach paper to the kit's separate lights, not to those spans.

When a pane breaks, `damage-model` publishes `partChanged` with `broken` true. The kit then removes the pane, and its strips and printed pieces lose their support in the same update. They fall as light debris owned by this feature, with no collision against people or vehicles, and are gone after 10 s, a chosen time.

From inside, a hit within reach tears one strip and opens a hole 0.30 m across, chosen as slightly larger than a fist. The paper gives no pushback, so the hand continues to the glass, and the same hit damages it. If the glass survives, the hand stops there. If it breaks, the broken-pane rule replaces the hole. A second hit within 0.30 m detaches the strip. A held object follows the same rule. A closed door between the hand and the paper blocks it. A papered door light moves with its leaf, and the paper never blocks the door or adds width. Floors do not change these rules, but reach is tested on the unit's own level only.

Paper never repairs or hides damage. A missing pane gets none. A boarded pane belongs to the damage owner. Damage to frames, glass and grilles survives every tenancy change. During Fitting out the repair owner may be asked to replace broken glass, and until it reports the work done the unit cannot reopen.

### Time, saves and failure

- A pause stops everything. A display time pinned by the check tools changes no stage. A manual hour chosen by the player is different: it skips the real game clock, then holds it still.
- On a time skip, process boundaries in time order. At the same instant, end old stages first, then make draws, then start new stages. Draw only for whole crossed months. An interrupted skip stops at the reached instant and keeps what was committed.
- Leap days and daylight saving need no special rule, because stage ends are stored as local dates at 04:00, which exists once on every Toronto day.
- Each decision carries a receipt of unit key, tenancy sequence and stage. Repeating it changes nothing.
- An error or refusal inside a clock function fails the whole skip for every feature. The clock also cannot undo a committed tenancy change. So `reduce` only decides, and `commit` stores the decisions in an ordered outbox in this feature's save. After the clock has committed, send the outbox to `Occupancy` in time order, then call `ctx.checkpoint()`. After a crash or reload, send what remains. The receipt makes a repeat return duplicate, which counts as success.
- If the tenancy record refuses a change, or its sequence moved, discard that decision and the unit's later decisions from the same skip. Return the unit to its last accepted stage and read the record again. Retry at the next 04:00. After 3 refusals, freeze that unit in its present stage and list it in the audit.
- If an asset load fails, keep the old look, retry after 2 seconds, and stop after a second failure. A late result for an older revision is thrown away.
- If the room for a new tenant cannot be prepared, the unit does not leave Listed. It tries again in 30 days. A shop never opens with an empty room.
- Loading a save restores stages and pending visible changes once. It publishes no old events. An unknown unit key is kept in the save and ignored until its survey returns.
- Updated map evidence may change a unit still in its untouched opening state. It never removes a tenant or vacancy decided in this save.

Rain, snow, frost and dirt stay on the outside glass and belong to their owners. Indoor paper does not get wet unless its pane is gone. Then the exposed strips drop at the first rain that reaches them.

## Interfaces

Create the feature in `src/things/vacant-units-and-turnover/`, with the survey importer, name check and tests in `tools/things/vacant-units-and-turnover/` and built assets in `public/assets/things/vacant-units-and-turnover/`. Run it on the feature host with city scope.

### What it reads and sends

`game-clock`, `save-state`, `damage-model`, `level-of-detail`, `material-library`, `performance-budget` and `night-light-rendering` have code today. `commercial-unit-tenancy`, `storefront-kit`, `building-occupancy-registry`, `shop-layout-generator`, `business-signage-family` and `building-access-and-locks` are specs without code. A missing ID in `requires` stops the whole game from starting, so list an owner only once it is in the feature catalogue. Milestone 1 requires the storefront kit through its own milestone 2. Milestone 2 also requires the tenancy record and the occupancy registry.

`ctx.get` refuses any ID that is not in `requires`, so an optional owner cannot be read that way. Export `turnoverProviders(city)`, a registry kept per city like the clock's own bridge, with `attach(kind, provider)` for the kinds `rooms`, `signs`, `access` and `workers`. It throws on an unknown kind or a second provider and returns a release function. The optional owners attach themselves. Catch provider errors per unit.

- `CommercialTenancy.unit`, `history`, `find`, `subscribe` and `audit` supply units, trades, evidence and sequence.
- `Occupancy.preview` and `commit` make every tenancy change. The request carries the explicit disposition of old staff, access rights, lease and assets. In one batch the old side ends before the new side starts, and a row changed earlier in the batch must be named by its new revision.
- Clearing uses `vacate`, Leased uses `reserve` and Fitting out uses `lease`. A reservation's expiry minute is exclusive, so set it one minute after the planned lease, or the lease would find it expired. The registry spec has no operation that sets winding down, fitting out or trading on an existing lease. Its owner must add one, called `set phase` here, before milestone 2 can finish. Do not write those states directly into the tenancy record, which is read-only to gameplay.
- `GameClock.participate` takes this feature's `due`, `snapshot`, `nextBoundary`, `advance`, `reduce`, `validate`, `commit` and `restore`. Give `due`, so an idle tick copies nothing. On a skip the clock copies the snapshot twice and calls `nextBoundary` and `advance` at every midnight, so keep the next due instant indexed and the snapshot small. Never change the clock from inside these functions or from its listeners.
- `StorefrontKit.frontage`, `parts`, `mounts` and `apply` supply panes, clear lights and door leaves, and accept covering changes. Paper is a covering on the kit's pane. It never replaces a pane.
- `ShopLayouts.prepare`, `publish` and `release` supply the vacant room and the next tenant's room. Without that owner, use full paper on every vacancy and never start Leased.
- `BusinessSigns` removes the old name and draws the new one from the committed tenancy. Without it, no new tenant opens, because the old name would remain.
- `building-access-and-locks` locks the doors. Without it, leave doors as they are and report the gap. Never take the `DoorWorld.access` slot. It holds one rule for the whole game, and a second caller replaces the first.
- `night-light-rendering` receives one work light per unit being fitted out, on from 08:00 to 16:00 on work days. Call `register` once with this feature's ID, then `patch` the handle. Use the `owner` gate, because an `automatic` light follows twilight and is dark by day.

One feature failing during setup stops every feature and the map, so there is no state in which only the kit or the tenancy record failed to start. Setup here must catch its own bad data, report it and carry on with the remaining units. An error thrown from `update` releases this feature and everything that depends on it until restart, so catch errors per unit there too. While running, a `storefrontFailed` or `storefrontRemoved` event for one front stops its dressing, keeps its stages, and dresses it again on the next `storefrontReady`. A missing tenancy row makes that unit unknown and idle.

### What it offers

Offer `UnitTurnover` with these calls.

- `state(unit, instant)` returns stage, start, end, treatment, previous and next trade, evidence class, revision and any held visible change. It returns undefined for a unit with an unknown record.
- `pin(unit, owner, reason)` exempts a unit and returns a release function. Calling release twice is safe.
- `setDecider(provider)` hands closure decisions to `business-lifecycle` when that exists. While attached, this feature makes no monthly draws. Stages, limits, exemptions, notices and dressing stay here. A second provider is refused. On removal, draws resume the next month without catching up.
- `requestClosure(unit, cause, receipt)` serves that provider. It returns accepted, exempt, limited, stale, duplicate or unknown. The cause is never printed.
- `subscribe(listener)` delivers `closingAnnounced`, `vacated`, `listed`, `leased`, `fitOutStarted`, `opened` and `closureCancelled` once each, after the registry has accepted the change. A skip delivers them in time order. Deliver from this feature's `update`, not inside the clock or registry commit, and catch each listener's errors, so a slow or broken reader cannot hold up a commit. Phone listings, websites, grand-opening banners and job features read these.
- `audit(city)` returns counts by stage, treatment, exemption and evidence, with every exception.

### Keep, replace and delete

Keep `currentTenant` and `retailEntries` in `src/shops-plan.ts`, the fronts in `src/shops-front.ts`, the interiors chosen by block name, and `public/assets/campus.json`. Never rename a block to change a tenant. My search of that file found no vacant shop, so nothing needs replacing. Delete nothing. Run the shops, shops-photos, shops-seats, shops-nuri, shops-turn, shops-east, shops-art, city-retail, plaza-fascia, exterior-signs, rooms, shifts and game-clock tests before and after, unchanged, and require no new failure. The storefront kit spec reports that shops-nuri already failed at line 67 on 19 December 2026. Saves without this feature's record load as a new opening state from the save's current instant.

## Coverage

Join every commercial unit in both cities by its tenancy key, including cold cells, upper floors, arcades and mixed-use bases. Each lands in exactly one row: surveyed vacancy, eligible, exempt with a reason, or unknown. The rows must sum to the registry's total for each city.

Import `shop=vacant` and every `disused:shop` record. Match each to a unit by stable ID, then address, then a point inside the footprint. Explain every difference from 46 in Waterloo and 20 in Kitchener by date, duplicate, tag or changed use. Start with the 25 records missing from Waterloo's live result, 46 − 21. Pin one dated extract for both cities and build from it. Never invent vacancies to reach 66. A match that is ambiguous goes in the report and draws nothing.

Unknown units keep their ordinary closed look with no paper and no lease sign. Laurelwood Shopping Centre's Unit 8 is empty, with brown paper and a lease sign, so its record overrides the drawn treatment. Its walls never move. The plaza lies about 1,978 m from the map's centre, beyond the 1,300 m world radius, so its unit can be counted now but not drawn until `world-streaming` covers it. The same holds for downtown Kitchener. Suburban office suites and upper-floor units take stages but no window sign. Vacant big-box stores keep their own letter ghosts and take only the lease sign from here. Freestanding lease signs come from real-estate-and-boulevard-signs, and tenant panels on plaza signs from pylon-and-monument-signs.

Kitchener's 20 is probably an undercount, since a smaller count than Waterloo's does not fit a larger city. Report this as a mapping gap and let sourced local evidence add units.

## Art direction

Brown kraft paper is matt, warm and slightly uneven, with long vertical creases and pale tape at the top corners. The material library has ten families and no paper, so add a kraft finish there with `registerFinish`, starting from `fabric`. Never use a pure flat brown, printed wood grain or a glossy surface. Fibre and crease detail must fade with distance without shimmer.

Lease signs are thin corrugated plastic with a visible edge, held by four suction cups. Closing notices are plain paper with taped corners and a printed sans serif face. All wording and agency marks are original. Text must be real shapes in the surface texture and stay readable from 1.5 m. Cut the paper around each sign so two flat surfaces never lie on top of each other and flicker.

The empty room shows a bare slab or old tile, patched paint where shelves stood, capped cable and a few flyers. It should look recently used, not ruined. Avoid broken furniture, graffiti and horror lighting.

Use full detail to 12 m, middle detail to 40 m and low detail beyond, switching only where the limits in check 10 hold. The budget per unit is 400, 120 and 40 triangles. Low detail keeps one flat piece per pane, plus the sign. Each unit adds at most 2 draw calls, one for paper and one for print. All printed pieces share one 2048 × 2048 compressed atlas, at most 6 MB with its smaller copies. All budgets are chosen, none is measured, and they sit below the kit's 8,000, 2,000 and 500 triangles per bay. Build the assets as geometry and textures from scripts. No Blender model is needed.

### Between milestones

Milestone 1 draws only what a check fixture or a sourced vacancy supplies. Milestone 2 has no closure draws and no name catalogue, so in ordinary play a surveyed unit that reaches the end of Listed stays Listed until milestone 3. Its checks supply a closure, trade and name. Milestone 2 cannot run its full chain until `ShopLayouts`, `BusinessSigns` and the registry's phase operation exist, or until its own check fixtures stand in for them.

## Milestones

```json
[
  {
    "title": "Dress one confirmed vacant unit",
    "goal": "Draw paper, lease signs, notices and flyers on a supplied vacant front, with all three window treatments, damage, detail levels and clean removal."
  },
  {
    "title": "Run a unit through the full turnover",
    "goal": "Commit dated stages through the tenancy record, hold visible changes until unseen, swap signs and rooms, and survive saves, time skips, refusals and people inside."
  },
  {
    "title": "Draw closures and new tenants fairly",
    "goal": "Add monthly draws, limits, exemptions, trade choice, original names, the closure provider hook and events, with repeatable results at city scale."
  },
  {
    "title": "Cover every vacant unit in both cities",
    "goal": "Import and match all recorded vacancies, account for every commercial unit in Waterloo and Kitchener, and prove city coverage and frame cost."
  }
]
```

## Acceptance checks

### Common setup

Use the local build with `?qa`, 960 × 540 pixels, scale 1, seed 12345, Clear weather and an empty save. D is 17 September 2026 at 21:03 UTC, which is 17:03 in Toronto. N is 18 September at 03:00 UTC, which is 23:00 on the 17th. Use capture harness cases with `seed` 12345, `sky` Clear, `when` 2026-09-17T17:03:00-04:00 for D and 2026-09-17T23:00:00-04:00 for N. The harness replaces the browser's clocks, so replacing `Date.now` by hand is neither needed nor enough. It also stores a manual hour, which holds the game clock still, so cross 04:00 with `GameClock.skip` and never by waiting. Count unseen seconds in harness ticks, 60 to a second.

Milestone 1 delivers `tools/things/vacant-units-and-turnover/check.mjs` and a capture fixture named `vacant-units-and-turnover`, registered with `registerCapture`. It marks a unit vacant, lifts its exemption, applies a stage, treatment and age, and supplies a pane hit through `damage-model`. Milestone 2 adds commands to start a closure, supply a trade and name, skip, refuse, fail an asset and fail a room, with stand-in rooms, signs and registry phases. Milestone 3 adds synthetic unit groups. None of this exists today, and no check here can run before the kit does. Every case must apply the fixture again after a reload, because fixtures are not saved.

Freeze people, traffic, animation, exposure and particles after arrival. Wait for `things.ready`, zero loading opacity and the fixture's ready gate, which opens after the kit's `storefrontReady` event for that front. Never wait for a fixed delay.

- **S** is Now Tea, block 2100280106. Call `walk.go(505.5,-601.5,-1.074,-0.08)`, then set chase distance to 2.7 m. The foot elevation is 13.85 m. This is the normal player view.
- **W** is the wide view, from (498,19,−594) towards (510,15.65,−601) with a 72° vertical field.
- **P** is Nuri Village, block 39606026. Call `walk.go(345.5755,-250.51835,0.462,-0.08)`.
- **F** is the storefront kit's isolated 6.00 × 4.00 m street bay with its 4 m deep room, seen from 5 m outside at 1.60 m height and from 12 m for the wide view. It comes with the kit's second milestone.

The storefront kit spec records S, W and P as working in the game on 19 December 2026. I have not run them. F has never been seen, because it is not built. Now Tea is a trading shop, so a fixture used only in checks marks it vacant and lifts its exemption. Remove the fixture afterwards and require the original image back exactly.

### Checks

1. Milestone 1, normal view at S and D and N, then W. Apply Listed with full paper. The left strip has four lights, each (5.736685 − 0.029)/4 − 0.061 = 1.366 m wide. Expect ceil((1.366 − 0.050)/0.864) = 2 strips in each lower light, 8 in those four. The brick pier leaves about 1.006 m of the first light clear, which still needs 2. Above the crossbar the glass is 2.5135 − 2.3025 = 0.211 m high, over the 0.20 m limit, so each of the four upper lights also takes 2. The 0.233 m right light takes 1 below and 1 above, and the door light takes 1. That makes 19 strips. The 0.156 m light over the door stays bare. If the kit's final lights differ, recompute from its `parts` list. The right light is too narrow for the 0.46 + 2 × 0.040 = 0.54 m sign space, so the standard sign sits in the left light nearest the door. Expect one sign, no OPEN sign and no lit shop lamp. In W, 14.29 m from its target, the sign is at most 270/tan 36°/14.29 × 0.61 = 15.9 pixels high. Neighbouring fronts must match the control image.

2. Milestone 1, all treatments at F, from 5 m and 12 m. Bare glass shows the floor and back wall. Partial paper stops at 1.80 m within 0.015 m. Full paper reaches each pane's top. In a Node test of the strip function, use pane widths 0.149, 0.150, 0.914, 0.915, 1.778 and 1.779 m, and expect 0, 1, 1, 2, 2 and 3 strips. The kit cannot build the last two as panes, because its widest clear light is 1.4372 m. In the same test use front widths 8.99 and 9.00 m, and expect the standard and then the large sign. Test vacancy ages 0, 13, 14, 167, 168 and 400 days, and expect 0, 0, 1, 11, 12 and 12 flyers.

3. Milestone 1, edge case at F, from the normal and wide views. The fixture sends each hit to `damage-model`, since no player punch reaches shop glass today. At 0 s give a sound pane a shove dose of 10 from outside. Expect 100 − 5 × 10 = 50 points left and no movement of paper or sign. At 2 s give the same pane a fist dose of 20, a loss of up to 100. Expect `partChanged` with `broken` true, every strip and print on that pane to fall, and neighbours to stay. At 4 s, from inside, give another sound pane a shove dose of 10 through its paper. Expect one 0.30 m hole, 50 points left and the hand stopped by the glass. At 6 s give a third pane a fist dose from inside, and expect it to break and drop its paper with no separate hole. Apply a new covering and expect the missing panes to stay bare. Save, reload and require the same state.

4. Milestone 2, full chain at S from normal view and W. Use the fixture's stand-in rooms, signs and registry phases, a supplied shop trade and name, and u = 0.5 for each length. Start Closing at 04:00 on 1 October 2026 with the fixture's closure command. Skip to each date. Expect Clearing on 22 October, Listed on 27 October, Leased after 200 days on 15 May 2027, Fitting out on 29 May and New trading on 24 July. Each starts at 08:00 UTC. The Listed length is 420 − √(0.5 × 360 × 270) = 199.55, rounded to 200. Capture each stage at 17:03 on its first day, after turning away for 5.1 s. The new name, room and lamps must appear together, with no paper left. Repeat without the stand-in rooms and expect the unit to stay Listed, with full paper.

5. Milestone 2, visibility and occupancy at S, then W. Look at the front and skip from 03:59 to 04:00 on 22 October 2026, when check 4's unit enters Clearing. Expect the record to change at 04:00 and the front to stay whole in its old look. Turn away until its grown bounding box leaves the view, wait 4.9 s, or 294 ticks, look back, and expect the old look. Turn away for 5.1 s, or 306 ticks, and expect the new one. Repeat with the player inside. Leave one dropped item in the room on a further run and expect the room to stay held. Expect the door to let the player out and the room to change only after the player leaves and 5 s pass unseen. Save and reload during the hold and expect the same result.

6. Milestone 2, failures at F from both views. Use check 4's dates. Skip from noon on 30 September 2026 to noon on 24 July 2027 in one step and in 10 steps, and expect identical records and six events in the same order. Interrupt on 1 May and expect Listed. Repeat a receipt and expect no change. Refuse the tenancy commit 3 times, at three successive 04:00 instants, and expect a frozen stage, one audit entry and every skip still completed for the other features. Reload after the clock commit but before the outbox is sent, and expect each change once. Fail the paper asset twice and expect the old look and one retry. Make the next room fail and expect the unit to stay Listed for 30 more days.

7. Milestone 3, draws on 1,000 supplied shop units in ten plazas of 100, with chase and wide captures at S before and after. Set the chance to 0 and expect 0 closures. Set it to 1 with the city limit off, and expect each plaza to stop at 100/4 = 25, or 250 in all. Turn the city limit on in a fresh run and expect exactly floor(0.12 × 1,000) = 120 in all, with no plaza above 25. With the normal rate, 200 seeds, no other limits and one draw each, expect 200,000 × 0.0087416 = 1,748 closures. The standard deviation is √(200,000 × 0.0087416 × 0.9912584) = 41.6, so accept 1,582 to 1,914. Shuffle the unit order and require identical results.

8. Milestone 3, limits and exemptions at P from normal and wide views. Use fixture groups of 1, 3, 4, 7 and 8 units and expect limits 1, 1, 1, 1 and 2. Call `pin` on a Closing shop, as a job owner would for a job held before the notice. When Closing ends, expect the tenant kept, the notice removed and one `closureCancelled`. Attach a closure provider, cross two months and expect no draws. Detach it and expect draws on the next month only. Use up one name group and expect Listed to extend by 30 days. Read each notice and require no cause and no real business as a new tenant.

9. Milestone 4, coverage in both cities, with normal and wide captures at P, at Laurelwood Unit 8 and at one matched downtown Kitchener vacancy. The record counts can be checked from data alone. The last two captures cannot be set up today, because both places are outside the 1,300 m world and the harness refuses poses there. They wait for `world-streaming` and for a building and kit front at each place. Until then report them as blocked, not passed. Record those two poses from the matched front, 5 m out for normal and 14 m for wide. Require every unit in exactly one row. Require matched, ambiguous and rejected records to sum to all imported records, and each difference from 46 and 20 to have a reason. As an edge case, delete one unit's record and expect unknown, with no paper or sign. Laurelwood must show paper and a lease sign without any wall moving.

10. Milestone 4, detail and cost at S, W and F. At 12 m and 40 m compare reduced with full detail in the same frozen frame. Require at most 2 of 255 difference per colour channel at every pixel, after two identical full-detail captures. Then draw 40 dressed fronts within view range and alternate them with none for 600 frames each. Require at most 80 added draw calls, 16,000 added triangles at full detail, 1 ms added median frame time and 2 ms at the 95th percentile. An idle tick must do no unit work. A one-year skip over 2,000 units must take at most 50 ms in this feature's own clock functions. Report the clock's snapshot copying separately. Take all timings in an ordinary `?qa` run, because the harness replaces `performance.now`. Nothing has been timed yet. The time limits are chosen to leave most of the storefront kit's allowance free, so a builder must first record the undressed frame time and an empty one-year skip on the same machine.

## Out of scope

- Profit, debt and the reasons a business fails. `business-lifecycle` may decide closures later through the provider hook.
- Homes for sale or rent, freestanding lease signs, plaza pylon panels and property prices.
- Window displays, tenant signs, grand-opening banners and shop interiors, which their owners draw.
- Player leasing or fitting out a shop. The property and business features can use the same tenancy record.
- Building work that changes walls, joins units or replaces a big-box store, and hoarding on the street.
- Squatting, arson and organised break-ins. Ordinary damage and forced entry follow the existing owners.
- Visible workers hanging paper or changing signs. Fronts change only while unseen.
