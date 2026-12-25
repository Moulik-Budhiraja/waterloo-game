# Rental and housing listings site

## Summary

The game's browser has a housing site called Keyhook, where every home currently offered for rent in Waterloo and Kitchener can be found, read about, saved, applied for and leased. It covers rooms in student houses, apartments near campus, condo towers in downtown Kitchener, flats in older Kitchener houses and whole family homes in both cities. Each listing refers to one real building and one generated unit, so its address, price, room count, photos and landlord agree with the place the player finds on foot. The photos are pictures of that unit's own generated interior, taken by the game. Signing a lease takes first and last month's rent, records the contract in the housing registry and makes the unit the player's home on the lease's start date. The site only shows and submits. The rental market sets the offers, the registry decides who lives where and the economy moves the money.

## References

The research was done on 24 December 2026. The OpenStreetMap key page and the Waterloo census report were not reopened. "Search summary" means that only the search engine's summary was read, so the figure is weaker evidence.

- [CMHC 2026 rental market report](https://www.cmhc-schl.gc.ca/professionals/housing-markets-data-and-research/market-reports/rental-market-reports-major-centres). For Kitchener, Cambridge and Waterloo it gives purpose-built vacancy of 4.6%, an average two-bedroom rent of $1,862, a turnover two-bedroom rent of $2,079, condo apartment vacancy of 0.4% and a condo two-bedroom rent of $2,163. Take the turnover rent as the asking price, because a listed unit is by definition turning over.
- [Student housing guide for Waterloo](https://thestudentsublet.com/blog/student-housing-waterloo-guide), 2026. It gives Northdale rooms at $950 to $1,250, studios at $1,600 to $1,900 and one-bedrooms at $1,850 to $2,200, Uptown rooms from $1,100, and rooms in Beechwood, Lakeshore and Westmount at $750 to $1,050 with one-bedrooms at $1,600 to $1,800. Heat and water are usually included and electricity is often extra.
- [Kitchener-Waterloo market report](https://ddpropertymanagement.ca/kw-rental-market-report), using 2025 CMHC data. It gives a two-bedroom at $1,832 and a condo at $2,197. Use it only as a cross-check on the 2026 figures.
- Search summaries of listing pages for downtown Kitchener and for houses, December 2026. One-bedroom condos were quoted from $1,850 to $1,895, a one-bedroom apartment at $1,650, a two-bedroom at $2,050, a Kitchener three-bedroom average of $2,491, a median of $2,750 for leased homes with three or more bedrooms and a four-bedroom average of $3,000.
- [Charlie West](https://condos.ca/kitchener/charlie-west-condos-60-charles-st-w) and [DTK Condos](https://urbantoronto.ca/database/projects/dtk-condos-kitchener.48650), search summaries. They describe 31 storeys and 246 suites at 60 Charles Street West, completed in 2021, and 39 storeys and 494 suites at 60 Frederick Street, completed in 2022. Use these as the two test towers. Do not use either building's branding on the site.
- [Kitchener Addresses](https://open-kitchenergis.opendata.arcgis.com/datasets/KitchenerGIS::addresses/about), search summary. The city describes it as points for all valid addresses, with 132,329 records, updated daily. Take the civic number and street name.
- [OpenStreetMap address keys](https://wiki.openstreetmap.org/wiki/Key:addr). Use `addr:housenumber` and `addr:street` for Waterloo buildings where the city supplies no street name, and credit © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
- [Ontario standard lease, form 2229E](https://forms.mgcs.gov.on.ca/dataset/edff7620-980b-455f-9666-643196d8312f/resource/05677ea2-3173-4c0e-9a14-7a06cbcb41b9/download/2229e_standard-lease_static.pdf), search summary. A rent deposit is applied to the last rental period. Damage, pet and cleaning deposits are not allowed. Take the order of facts on the review page and the absence of any damage deposit.
- [University of Waterloo off-campus housing help](https://uwaterloo.ca/off-campus-housing/help-waterloo), undated, and [its advice on housing scams](https://uwaterloo.ca/engineering-wellness-program/news/be-prepared-tips-resources-spotting-and-dealing-housing), search summary. Warning signs are a price below the market, stolen photos, urgency, payment before a viewing and a missing street address. Honest listings must therefore always show a full address and photos that match the unit.
- [Waterloo 2021 census report](https://www.waterloo.ca/media/qbgdm5ul/2021-census-report.pdf). It is the wishlist source for the mix of dwellings and tenure. The registry spec already applies it.
- [Dynasty 8 in GTA V](https://www.grandtheftwiki.com/Dynasty_8), a wiki stub. It describes an in-game site where homes are identified by address and unit and bought directly. Take that directness. Copy no name, colour, layout, logo or text.

No video was timed for this spec. The item's basis is place rather than feel, and it has no body movement. Its few interface timings are marked "chosen".

## Player experience

The player opens the browser on the phone or a laptop and goes to Keyhook by its bookmark or address. The page is a warm cream with brick-red buttons and a small coat-hook mark. A line at the top reads "Your home: 308 Lester Street, Unit 204", or "No home on file". The game gives the player no home today, so a new game shows the second line. Below are five large choices in plain words: Student rooms, Apartments near campus, Downtown Kitchener condos, Flats in older houses and Family homes. Choosing one shows cards with a photo, the monthly rent, the number of bedrooms and the street address.

A card opens the listing. The player flips through up to four photos and sees the actual unit: the same window, the same kitchen and the same worn floor that will be there on arrival. The page states what the rent includes, when the lease starts and ends, and who the landlord is. The player can save it, show it on the map, message or call the landlord, ask for a viewing, or apply. When the application is accepted a notice arrives. The review page shows the whole bargain on one screen, including the exact amount to be paid today and the balance afterwards. One press on Sign lease settles it, the balance drops and the line at the top changes.

In a good version, walking to the address confirms the page. The building is there, the door number matches, the landlord knows about the message and the bedroom is the one in the photo. Prices make sense next to each other. A home taken by a resident disappears for the player too.

In a bad version, photos repeat between homes, prices are arbitrary, addresses lead to a blank wall, a rented home stays listed, costs appear only after the press, and signing shows success while the player's key still opens the old door.

GTA V needs only one purchase press. This site adds an application because rental-market-and-leases makes homes "viewed, applied for and signed". It adds no typed signature, password, captcha or credit form. A viewing is always optional.

## Behaviour and numbers

### Name, address and pages

The site name is Keyhook and its in-game address is `keyhook.walk`. Both are chosen: the name is original and short, and `.walk` cannot be mistaken for a real web address. It has five routes.

| Route | Content |
| --- | --- |
| `/` | Home line, five family choices, count of open listings, link to My homes |
| `/homes` | Filters and results. Family, city, bedrooms, highest rent, sort and page are route parameters, so back and forward restore them |
| `/home/OFFER` | One listing |
| `/lease/APPLICATION` | Lease review and signing |
| `/mine` | Saved listings, applications, signed leases |

### Which family a home belongs to

Classify each offered unit once per registry revision, testing these rules in order and stopping at the first match.

1. Student room: the offer is for a sleeping place or bedroom within a shared dwelling, not the whole dwelling.
2. Downtown Kitchener condo: the unit is a registered condominium dwelling in the registry's downtown Kitchener area, in a building of at least 5 storeys completed in 2016 or later. This is the registry's own definition.
3. Flat in an older house: the unit is one of at least 2 independent flats in a Kitchener house built before 1961. This is also the registry's definition.
4. Family home: the offer is for a whole detached, semi-detached or row dwelling with at least 3 bedrooms.
5. Apartment: any other independent dwelling. Set `nearCampus` when the entrance is at most 1,500 m in a straight line from the nearest University of Waterloo or Wilfrid Laurier University main-campus building. The distance is chosen because 1,500 m at 1.4 m/s is 1,500 / 84 = 17.9 minutes on foot. Exactly 1,500 m counts and 1,500.01 m does not.

The front-page choice "Apartments near campus" filters to `nearCampus`. Other apartments appear under the filter "All apartments", so no offered home is hidden.

### Prices

The rent shown is always the asking rent in the rental market's offer. The site never adjusts it. Until rental-market-and-leases supplies offers, the fallback market in this item uses the following base monthly rents in dollars. The key is the unit's family, area and bedrooms.

| Family and area | Studio | 1 bed | 2 bed | 3 bed | 4 bed | 5 or more |
| --- | --- | --- | --- | --- | --- | --- |
| Student room, Northdale | – | 1,100 | – | – | – | – |
| Student room, Uptown Waterloo | – | 1,100 | – | – | – | – |
| Student room, rest of Waterloo | – | 900 | – | – | – | – |
| Student room, Kitchener | – | 850 | – | – | – | – |
| Apartment near campus | 1,750 | 2,025 | 2,475 | 2,850 | – | – |
| Other apartment | 1,500 | 1,700 | 2,079 | 2,490 | – | – |
| Downtown Kitchener condo | 1,650 | 1,875 | 2,163 | 2,600 | – | – |
| Flat in an older Kitchener house | 1,400 | 1,650 | 2,050 | 2,490 | – | – |
| Family home, either city | – | – | – | 2,750 | 3,000 | 3,250 |

Northdale's 1,100 is the midpoint of $950 to $1,250. The rest-of-Waterloo room price of 900 is the midpoint of $750 to $1,050. Near campus, 1,750 and 2,025 are the midpoints of the quoted ranges, and 2,475 is the regional 2,079 scaled by 2,025 / 1,700 and rounded to $25. The other-apartment one-bedroom at 1,700 is the midpoint of $1,600 to $1,800. The condo prices of 1,875 and 2,163 and the prices 2,079, 1,650, 2,050, 2,750 and 3,000 come from the references, with 1,875 rounded from the 1,872.50 midpoint. The three-bedroom flat and apartment price of 2,490 rounds the reported Kitchener average. The values 850, 1,500, 1,400, the condo studio at 1,650, 2,600, 2,850 and 3,250 are chosen to keep each row rising with bedrooms. An apartment, condo or flat with 4 or more bedrooms uses its 3-bedroom price plus $300 for each further bedroom, which is chosen because it is close to the step from 2 to 3 bedrooms.

The fallback asking rent is `roundTo5(base × (0.92 + 0.16u))`, where `u` is in [0, 1) and comes from a hash of the permanent unit key and the listing serial. Round to the nearest $5 with ties upward. The spread of 8% either way is chosen so that Northdale rooms stay inside the sourced range. At `u = 0` a Northdale room is 1,100 × 0.92 = 1,012, shown as $1,010. As `u` approaches 1 it is 1,188, shown as $1,190. Both are within $950 to $1,250. The lowest price in the table is a Kitchener room at 782, shown as $780. The highest table price is a home with 5 or more bedrooms at just under 3,510, shown as $3,510. The result is fixed for the life of the offer. It is a fallback, and signed terms or a rental-market price always win.

### Which homes are listed

Show every offer the rental market reports as open. The site has no quota of its own. The fallback market opens the following shares of rented units, chosen by lowest hash of unit key and Toronto year-month: 4.6% of purpose-built apartments, 0.4% of condos, and 2% of rooms, older-house flats and family homes. The first two are CMHC vacancy rates. The third is chosen between them, because no source covers these homes. Round each family's count to the nearest whole number, but list at least 1 for each front-page family with an eligible, vacant unit. Never list an occupied unit unless its lease has a recorded end date, and then show the later start date.

Refuse to publish an offer if any of the following is missing: a civic number and street name, a unit or room label when the building has more than one, a positive rent, a start minute, a landlord party, and a valid licence where the registry requires one. Report each refusal in `audit()` with its reason. Never fill in a street name from the nearest road.

### Results

Show 20 results per page, chosen because it fills five rows of four on a laptop. Sort by newest first, then by offer key in ASCII order. The other sorts are lowest rent, highest rent and earliest start. Filters combine with "and":

- City: Both, Waterloo, Kitchener.
- Family: the five front-page choices, All apartments, Everything.
- Bedrooms: Any, Studio, 1, 2, 3, 4 or more. A student room counts as 1.
- Highest rent: no limit, or $800 to $4,000 in $100 steps. A rent equal to the limit is included.

Each card shows the photo, rent as "$1,100 a month", bedrooms or "Room in a shared house", the address with unit and city, and the start date. A saved listing has a filled hook mark. When nothing matches, say "No homes match" and offer one button, Clear filters. Changing a filter returns to page 1. If the list changes while the player is reading, keep the current cards still and show "New listings" at the top. Pressing it refreshes the list. A card that becomes unavailable stays in place with "Rented" across the bottom of its photo until refresh.

### Listing page

From top to bottom show photos, rent, address, room facts, included services, lease dates, landlord and actions. Room facts are bedrooms, bathrooms, floor area in square metres, floor level, and "Furnished" or "Unfurnished", all read from the registered unit and never stored in the site. Show heat and water as included and electricity as extra when the offer does not say otherwise, following the student guide. For a shared house also show how many people share the kitchen and bathroom. Do not show their names.

The actions are:

- **Save** toggles immediately. The limit is 50 saved listings, chosen to bound the save. At 50, refuse the next one and say "You can save 50 homes. Remove one first."
- **Show on map** passes the unit's public entrance to the phone's map owner. It does not move the player.
- **Message landlord** offers three questions: "Is it still available?", "What does the rent include?" and "Could I see it?". The chosen question is sent as an ordinary note that begins with the address, because a message can carry only a photo or a location today.
- **Call landlord** starts a call through the phone owner. Show digits only when the phone directory permits them. Nothing in the game supplies a landlord's lines for a call today, so keep the button off with "Calls are not available" until a call owner does.
- **Ask for a viewing** submits the viewing request to the rental market. The page then shows the agreed time and entrance, or the reason for refusal. The fallback market offers the first whole hour at least 120 game minutes ahead that starts from 09:00 to 17:00, for 30 minutes. These values are chosen. A request at 14:00 gives 16:00 and one at 15:59 gives 09:00 the next day. While no interior runtime can open the real door, refuse with "This home cannot be viewed yet."
- **Apply** submits one application immediately. Applying costs nothing.

### Landlord contacts

The landlord is the party in the registry entitled to lease the unit: an individual owner, a property manager or a student-housing operator. Show the public display name, the role and a portrait only if that person has one. Use generated names. Never import the names of real property owners from a municipal dataset. A landlord with several listings has one contact and one conversation. The message command's `event` text holds `rental-listings-site/OFFER/N`, which ties each question to its offer. Asking a question never signs, reserves or alters a price.

A landlord can be messaged only if they are a resident in `resident-model` and a contact of the player in the phone network. Contacts come today only from accepted exchanges in play and from registered businesses, so a generated landlord is neither. Milestone 3 adds the missing contact and answer hooks, described under Interfaces. Until both are present for a landlord, turn Message off with "This landlord cannot be messaged yet."

### Applying

The market owner decides the application. In the fallback, the decision arrives 120 game minutes after the application, or at the next 09:00 when that moment is at or after 18:00 or before 09:00. The delay is chosen to feel like a prompt reply. An application at 15:59 is answered at 17:59, and one at 16:00 is answered at 09:00 the next day. Accept it if the offer is still open, the unit is vacant at the start minute, and the offered place has capacity for one more person. Otherwise refuse it with that specific reason. There is no random refusal.

Acceptance reserves the unit for 1,440 game minutes. At 1,439 minutes signing works. At 1,440 the reservation has expired. The player may have 5 open applications, chosen to prevent holding every home. Give one notice for each decision. Today that is `Connections.notify`, which shows one line for 4 seconds and cannot carry a link, so My homes also lists the decision. When phone-shell exists, use its `offerNotice` with a link to `/lease/APPLICATION` instead.

### Lease review and signing

The review fits one scrolling page and shows the exact unit and address, landlord, start and end dates, monthly rent and the day it is due, included and extra services, first month's rent, last month's rent, total due now, the paying account, and its balance before and after. State "No damage deposit". If the player already has a home, say "Your lease at ADDRESS continues until DATE. You will owe rent on both." The new contract never cancels an old one silently.

The amount due is `2 × monthly rent` in integer cents. A $1,100 room needs 220,000 cents, the cheapest table rent of $780 needs 156,000 and the highest of $3,510 needs 702,000. Rent has no sales tax. A lease term comes from the offer. The fallback is 12 months, ending at midnight on the same calendar day one year later.

Signing has one timeline:

1. **Press.** On the press's release over Sign lease, freeze the offer revision, terms, account and application serial. Disable the button and show "Signing" in the same frame. Moving off the button before release cancels. Holding does nothing extra. A second press, key repeat or press buffered from the previous page is ignored. The button accepts input only after a fresh press that began while the review was visible.
2. **Check.** The market checks the revision, reservation, licence and capacity, the registry previews the lease, and the account is checked for the full two months. A failure here takes no money.
3. **Payment.** The economy commits two transfers of one month's rent each, the first month and then the last month, under consecutive serials. They must be separate. `Economy.schedule` credits a prepaid last month only from a transfer whose amount is exactly one month's rent, so a single payment of both months could never be credited. If the second transfer fails, refund the first.
4. **Contract.** The registry commits the lease with both receipts. This is the final moment. Other items can observe the lease from this commit and not before.
5. **Rent schedule.** Call `Economy.schedule` with `prepaidLast` set to the second receipt's sequence. Set the first due date one month after the lease starts, because the first month is already paid. A 12-month lease therefore bills 11 periods, and the economy marks the last of these as paid. A failure here does not undo the lease. Keep the instruction in the save and repeat it with the same serial.
6. **Result.** The page shows "Lease signed", the start date and both receipts. The home line changes when the registry reports the player's home at the current minute. For an immediate start this is the next rendered frame. For a future start show "From 1 January 2027: ADDRESS" below the current home.

If step 3 succeeds but step 4 is rejected, call `refund` once for each transfer and show "The home was no longer available. Your $2,200 was returned." Each refund is a new request with its own serial. It names the original receipt's sequence and debits the landlord, so the landlord must be its `actor`. Refund before step 5, because the economy refuses to refund a receipt that a schedule has credited. Never show success before step 4. The economy answers in the same call today, but a registry or market may not. If no result arrives within 10 real seconds, show "Still confirming" with no second signing button and continue watching the same serial. Ten seconds is chosen as long enough that normal work never reaches it.

Leaving the page after the press does not cancel. Before the press nothing is committed. Signing does not teleport the player or move their belongings or vehicle.

### Photos

Every listing has 1 to 4 photos of its actual generated interior. For a whole home, take the main living room, kitchen, largest bedroom and first bathroom, in that order, skipping absent rooms. For a studio use the main room, kitchen area and bathroom. For a student room use the offered bedroom, kitchen, shared living room and bathroom. Never photograph another tenant's bedroom.

Take each photo as follows:

- Place candidate cameras 0.35 m in from each pair of walls meeting at a corner, 1.45 m above the floor. Aim at the centre of the room's floor polygon, 1.15 m above the floor. Use a 62° vertical field and a 0.05 m near plane. These are chosen to resemble a phone held at chest height in a corner.
- Reject a candidate outside the room, within 0.25 m of furniture, or with a blocked ray to its aim point. Walls, closed doors and furniture block the ray. Glass does not, but the camera may not be on the other side of it.
- Score each by the fraction of an 8 × 8 floor grid it can see. Take the highest, breaking a tie by corner order clockwise from north. If the narrowest dimension is under 0.9 m or every candidate fails, use the doorway, 0.10 m inside the open door, at the same height. At exactly 0.9 m the two insets leave 0.9 − 0.7 = 0.2 m, so corners remain usable.
- Light the room for 11:00 on the offer's publication date under a clear sky, with ceiling lights on and blinds open. This chosen lighting makes homes comparable. It never changes the live clock, weather or room. Interior materials share uniforms with the live world, so follow the save, set and restore rule under Existing code.
- Hide people, pets and residents' personal possessions. Keep registered furniture that comes with the unit. An unfurnished unit is empty apart from fixtures. Keep wear and damage.

Render at 1280 × 800 pixels. Encode as JPEG at quality 0.90, falling to 0.80 if the file exceeds 300,000 bytes. Make the 512 × 320 thumbnail by area-averaging the uncompressed full image, then encode at quality 0.90 with a 45,000-byte target. Never render a separate simplified thumbnail. Four photos are therefore at most 1,200,000 bytes.

The photo key contains the unit, room, interior revision, furnishing revision, publication date and renderer version. A changed revision replaces the photo before the next opening. While a photo is being made, show a cream panel the same size with the coat-hook mark. A finished image fades in over 120 ms, chosen to avoid a flash. With reduced motion it appears at once.

### Data use on the phone

On a phone the page and photos are data requests. Ask `can`, then `admit` with the encoded byte count, then `complete` or `release`. The whole count is charged at `admit`, and `release` returns none of it, so make and measure a photo before admitting it. A finished event ID cannot be admitted again, so give each load and each Retry a new ID. A cancelled load still costs its bytes. Data needs at least 2 signal bars. A laptop or public computer uses no phone data. Charge full photos at their encoded size. Charge the text of a results page as 30,000 bytes, which is chosen, plus the actual thumbnail bytes. The most a results page can cost is 30,000 + 20 × 45,000 = 930,000 bytes. A page already loaded costs nothing to revisit.

## States and edge cases

| State | Display and transition |
| --- | --- |
| Loading | Fixed-size placeholders. After 10 real seconds becomes failed, with Retry |
| Open | All actions available |
| Applied | Shows the decision time. Withdraw is available |
| Accepted | Shows the reservation expiry and Review lease |
| Refused | Shows the reason. Apply returns only if the offer revision changes |
| Signing | One operation is pending. Browsing remains usable |
| Signed | Shows dates, receipts, landlord and Show on map |
| Rented or withdrawn | Page remains readable from history but every commitment action is off |

- **Another tenant wins.** The registry's commit order decides. If the market commits a resident first, the player's signing fails without a charge. If the player's reservation is active, the resident is refused.
- **Terms change.** A changed rent or date makes the open review stale. Show old and new values and require a new press. Never accept new terms with an old press.
- **Too little money.** Disable Sign lease and show "You need $1,200 more" with the exact shortfall. Recheck when the balance changes. If the balance falls after the press, the economy refuses it and the reservation remains.
- **Licence lapses.** The registry refuses the lease. Withdraw the offer and say "This rental's licence is not valid."
- **Reservation expires while reading.** Disable signing at that game minute. If a press and expiry share the same minute, expiry wins.
- **Reload.** Restore the filters, saved keys and operation serials. After a reload during signing, look up both payment serials with the economy. With neither paid, cancel. With only the first paid, send the second under its saved serial, and refund the first if that fails. With both paid and no contract, retry the contract with the same two receipts and refund both if refused. With a contract and no rent schedule, repeat the schedule with its saved serial. Then show Signed. Never charge twice.
- **Stop and restart.** Stopping the item aborts photo jobs, releases interior leases, removes site registration and listeners, and revokes image URLs. It does not cancel a committed lease or an accepted application. Restarting registers once. Give each start a generation number and discard any late result from an older one.
- **Photo failure.** If one room fails, show the others. If all fail, show the unit's floor plan drawn from its room polygons and the words "Photos unavailable", with Retry. Never substitute another home's picture. Applying remains possible.
- **Partial site load.** A built feature cannot be missing alone: if one throws in `setup`, or a required one is absent, the host stops every feature. The site therefore handles only owners that are not attached yet and data files that fail to load. With no registry attached, show "Listings are unavailable" and Retry. With no map or call owner attached, disable only that action and name the missing service. A failed address or listing file must be caught, never thrown from `setup`.
- **Public computer.** When the session logs out, clear routes, filters and signed-lease details from the screen. Saved listings belong to the player's account and return at the next login.
- **Offline phone.** Show the already loaded page with "No connection". A press that cannot be admitted commits nothing and is not queued.
- **Late application decision.** If the player has withdrawn, release any reservation and send no notice.
- **Walls and distance.** The site has no distance limit. A physical viewing must use the real entrance, stairs and doors. Pressing Show on map through a wall reveals only the public entrance.
- **Clock changes.** Leases use absolute game minutes and Toronto dates. The daylight-saving change does not add or remove a day. Decisions, reservations and viewings run from one `GameClock.participate` participant, not a timer. When time skips past a decision, process decisions in due-minute then serial order and send one notice for each.
- **Weather and season.** They do not affect the pages or photo lighting. The rental market owns the rush before each term.

Save through the feature host's `save` hook, version 1, scope `world`, with an `accepts` function that rejects malformed data. Save the saved keys, last filters, application IDs and, for each signing, its serials, receipt sequences and last finished step. While the fallback market is in use, also save its offers, applications, decisions and reservations with their due minutes, because nothing else holds them. Do not save registry addresses, photos or the current home. Those belong to other services or can be rebuilt. An unknown saved offer is removed with one line in My homes: "This listing is no longer available."

The item touches no collisions and moves no bodies.

## Interfaces

### What this item provides

Put code in `src/things/rental-listings-site/`, its data importer in `tools/things/rental-listings-site/` and exports in `public/assets/things/rental-listings-site/`. Export service `rental-listings-site`:

- `open(route)` returns opened, unavailable or invalid.
- `read(offerKey)` returns the public listing, or nothing. `index()` pages through public titles, addresses and routes for search-engine.
- `photos(offerKey, signal)` returns a shared lease with ready, images and release. Quest and real-estate items can use it.
- `registerOffers(owner, revision, offers)` accepts extra presented listings and returns a remover. A quest can present a fraudulent claim this way. Its actions go to that owner. It can never reach the registry's lease commit or replace another owner's key.
- `on(event, listener)` reports `listing-opened`, `saved`, `applied`, `sign-requested`, `signed`, `failed` and `photos-ready`. Emit `signed` only after the registry commit, with the offer, contract, both receipts and start minute.
- `audit(city)` gives counts by family, exclusions and mismatches. `stats()` gives jobs, bytes, leases and listeners.
- `attach(role, provider)` joins an owner that is not built yet and returns a remover. Roles are `browser`, `market`, `registry`, `interiors`, `phone-shell`, `map` and `calls`. An unknown role or a second provider for one role throws.

Listeners given to `on` run after the change, each inside its own `try`, and must not do slow work.

Call `registerCapture('rental-listings-site', {prepare, ready, target, observe, dispose})` from `src/things/capture-harness`. Its `ready` gate is `rental-listings-site/ready`. In milestone 1 also expose `walk.listingsQA` on localhost with `?qa`. `src/main.ts` lists the `walk` members by hand, so add a getter there. It provides `fixture(name, seed)`, `open(route, device)`, `press(control)`, `clock(minute)`, `offer(change)`, `hold(stage)`, `failNext(stage)`, `resume()`, `adapter(role, on)`, `state()`, `photo(room)`, `reference(room)` and `reset()`.

The fixture owns an isolated registry, market, set of offers, clock from `createClock`, and economy from `connect(ctx, {city: false, seed, instant, authorize})`. It opens the player's chequing account with the balance a check needs, because ordinary play starts chequing at 0. `clock` moves only the fixture clock, never the world. The fixture cannot alter the ordinary save. Keep its state in `sessionStorage` under its own key so that it survives a reload, and clear it on `reset()`.

### Dependencies and fallbacks

**What exists.** These are built and go in `requires`: economy, messaging-backend, phone-network-and-numbers, ui-framework, localized-text-system, game-clock, save-state, building-classification, resident-model, time-of-day-lighting and exposure-and-tonemapping. `ctx.get` works only for names in `requires`, and a name absent from the catalogue stops every feature. Never list an unbuilt item there. These have a spec but no code: housing-registry, enterable-interior-runtime, interior-layout-generator, room-furnishing-generator, phone-shell and maps-app-backend. These have neither: rental-market-and-leases, web-browser-and-sites, in-game-web, laptop-desktop-shell, phone-maps-app and player-home. When one is installed, that change adds it to this item's `requires` and calls `attach` in `setup`.

**Entry today.** Add one row, "Keyhook homes", to `Connections.listings()`. Show it only when a registry is attached or in the QA fixture, so players never see fixture homes. Do not add a phone home tile, because tests and tools pin the six tiles.

**Browser (web-browser-and-sites, no spec yet).** Need one site registration taking an owner, title, address, icon and route renderer, plus `navigate`, history restoration, bookmark, session identity and removal. Until those hooks exist, mount the same route renderer with its own address line and Back button in two places. On the phone, call `Connections.show` and append to the panel's `.ui-pages`, as `readouts.wallet` in `src/things/hud-core-readouts/thing.ts` does, and hide the empty text paragraph. For the laptop layout, use a `Ui` panel. Built menus are at most 390 px wide, so add this panel's own width rule of `min(1232px, 100vw - 72px)`, 16 px side padding and vertical scrolling. It opens only from QA until a laptop or public computer exists. Remove both mounts when a browser attaches, so there is never a second entry. When phone-shell attaches without a browser, move the phone mount to its `registerApp`.

**Rental market (rental-market-and-leases, no spec yet).** Need `offers(filter)`, `offer(key)`, `requestViewing`, `apply`, `withdraw`, `application`, `sign`, `result(serial)` and `subscribe`. Until it exists, a small local adapter follows the fallback rules above. Its records are labelled `fallback` in audits. When the real service registers, stop creating fallback offers, let accepted applications finish or expire, and keep signed contracts, which already live in the registry.

**Housing registry (spec only).** Its spec promises the names used here: `available`, `view`, `home`, `unit`, `building`, `door`, `terms`, `licence`, `preview`, `commit` and `subscribe`. The registry decides tenancy, rights and the home change. Request the lease and home change in one commit. Need the player's registered person ID from the player or save owner. If it is missing, browsing works and Apply says that no resident record is available. Do not create a second home record. Until it is built, only the fixture registry can sign a lease.

**Economy (built).** Use `transfer`, `refund`, `schedule`, `balance`, `receipt`, `open` and `watch`, in integer cents. Do not use `pay`, which only settles an issued invoice. Every request carries a producer, the next serial for that producer, an actor, a reason, a place, an instant and the current revision of each account it touches. Read the revisions immediately before each call, because the first transfer changes those the second needs. On `stale` nothing was committed, so read again and repeat with the same serial. After a reload, look up the serial with `receipt` first: repeating a committed serial with any changed field, including revisions, returns `conflict`. Player chequing debits also need the account credential. Open a landlord's account with actor `world`. The `actor` of `schedule` and `refund` is the landlord. In production the market's `sign` calls the economy, so the site never pays separately. In the fallback, the local market adapter makes the calls. The reason includes the application serial and the rent period paid.

**Interiors (spec only).** Use `InteriorRuntime.describe` and `prepare(address, 'listing-photo', signal)`, with `LayoutService` rooms and `Furnishings` objects behind it. Need an isolated prepared scene that is not published into the player's world. The interior runtime owns that hook. None of this can be called today, so milestone 2 draws the detached fixture room and shows the floor plan or "Photos unavailable" for other units. Once the generators exist without the runtime hook, build the detached scene from their staged tickets. Always release tickets. Never load an entire tower for one unit.

**Messaging and phone (built, with two hooks to add in milestone 3).** Use Messaging `plan`, `draft`, `send`, `attach` and `subscribe`, and PhoneNetwork `contact`, `can`, `admit`, `complete` and `release`. Residents do not answer a player's ordinary note today. Add:

- `registerResponder(owner, answer)` in messaging-backend, returning a remover. After a note whose `event` begins with `owner/` is delivered, it calls `answer` once and sends the returned text from the landlord after the normal reading and typing delay. A second responder for one owner throws. An answer that throws sends nothing and is logged.
- A contact source in phone-network-and-numbers, modelled on `registerBranches({source, revision, rows})`, which adds a landlord as a player contact when the player first opens that landlord's listing.

**Phone shell and map (spec only).** Use phone shell `offerNotice` when attached. For Show on map, maps-app-backend's spec promises `place(actor, id, at, signal)`. No spec defines a call that displays a labelled place, so phone-maps-app must supply `showPlace(entrance, label)` through the `map` role. Until then keep the button off with "The map cannot show homes yet." Never set a new global route.

**Consumers.** None of these is built, and none lists this item as a dependency yet. Player-home reads the registry commit or this item's `signed` event for bed, key, mail and storage. If both arrive, the registry revision decides and the event is only a prompt to reread. Search-engine uses `index`. Quest-sublet-hunt and quest-rental-scam-victim use `registerOffers` and `open`. Real-estate-site may reuse the photo service.

### Existing code

Keep `Connections.listings` in `src/connections.ts` and its callers in `src/device-services.ts`. They show local goods and jobs, not homes. This item deletes nothing and needs no migration. Its shared edits are the row in `src/connections.ts`, the QA getter in `src/main.ts`, the size argument in `src/lens.ts`, the two milestone 3 hooks and the localized messages. Keep `tests/map-icon-set.test.mjs` and `tools/things/ui-framework/panel-check.mjs` passing.

A second `Lens` alone does not match the game's colour: it uses the older path, and the live exposure binding refuses any scene except the world. Follow `detached()` in `src/things/exposure-and-tonemapping/qa.ts`:

1. Create `new Lens(renderer, true, {value: 1})` for the two-sample setting. Add one optional size argument to `resize` in `src/lens.ts`, which otherwise reads the window's drawing buffer. Existing callers stay unchanged.
2. Call `bind({...hosts.get(ctx.city), lens: copy, scene: photoScene, flight: () => false}, lighting)` from `src/things/exposure-and-tonemapping/binding.ts`, then `resume()`.
3. Draw with the presentation `{id: 'listing-photo', seconds, primary: false}`.
4. Call `stop()` and dispose of both lens targets, materials and geometry.

If there is no host entry, or the graphics card lacks float targets, the live game also uses the older path, so use the plain second lens.

Before writing the photo draw, list every uniform that interior materials share with the world, starting with `gfx.inside`, `gfx.time`, `gfx.air`, the atmosphere and night lights. Save them, set the 11:00 clear values from `resolveLighting` in `src/things/time-of-day-lighting/index.ts`, draw, and restore them in a `finally` block within the same call. `Lens.draw` resets `renderer.info`, so save and restore those counters too. Restore renderer target, viewport, scissor, clear state, shadow settings and lens state after every photo, including after an exception.

## Coverage

The site covers all rented homes in both cities known to the registry: 40,224 in Kitchener and 18,204 in Waterloo, or 58,428. Only open offers appear. At the largest fallback rate that is at most 58,428 × 0.046 = 2,687.7, so size the index for 2,688 fallback offers and test it at 5,000.

Today the building classification in this source has 2,392 campus-area records. Of these, 1,427 have at least one dwelling, totalling 5,411 units. Of the 1,427, 735 have a civic number and cover 2,674 units. The remaining 1,427 − 735 = 692 cannot be listed until they have an address. The address values contain only a number, such as "308", so the importer must add the street. All but one of the 1,427 are in Waterloo: 1,426 records with 5,284 units. The one Kitchener record, `kitchener-2166381`, is a 10-storey apartment building with 127 units and no civic number. Milestones before the last therefore use named fixtures for Kitchener, labelled as test data. The last milestone needs housing-registry, rental-market-and-leases and finished classification of both cities.

The record for 308 Lester Street has 2 storeys and 29 units, both inferred, but `lesterFront` in `src/city-facades.ts` draws five rows of balconies above a podium. Report this in `audit()` and correct the classification before milestone 4. Until then its listings use floors 1 and 2 only.

Build one address table offline. Join by building identity first, then by an address point inside the building outline, then by one inside the same parcel. Use Kitchener Addresses for Kitchener. For Waterloo use a dated municipal address source if one is published, otherwise the building's own OSM address tags. A row records city, building key, civic number, street, unit if known, source, date and method. Reject a tie between different streets and an address in the wrong city. A generated unit label may be used inside a correctly addressed building, and is recorded as generated.

All five front-page families must have at least one open listing when an eligible vacant unit exists. Kitchener and Waterloo must each have a family-home listing under the same condition. Report absent evidence by family and city. Do not relabel a building to fill a gap.

## Art direction

Keyhook looks like a small local service, tidy and slightly homemade. Its mark is an original single coat hook with a round key tag, drawn as one SVG path on a 24 × 24 grid. Use page cream `#fbf6ee`, ink `#192123`, secondary text `#55605f`, brick red `#8c3b2a` for actions and white action text. White on brick red is about 7.5:1 and secondary text on cream is about 6:1, both above the 4.5:1 minimum. Use a 1 px `#d9cfc0` line, 6 px corners and no shadows on cards. Use the game's Inter type. Avoid the yellow, green or blue schemes of known property sites.

On the compact phone, content is 304 − 48 = 256 px wide. A photo is 256 × 160 px. The text area below is 8 + 25 + 4 + 19 + 4 + 38 + 12 = 110 px, which holds the price, one fact line and two address lines. A card is therefore 270 px high, with 12 px between cards. In a 540 px high window the shell is min(494, 0.88 × 540) = 475.2 px high. After 16 px of border, 32 px of padding, about 75 px for the panel's existing header and title, and a 44 px row holding the address, Back and Filters, 308.2 px remain. One card and 308.2 − 270 − 12 = 26.2 px of the next are visible, which shows that the page scrolls. Filters open from their button, so they do not push the first card down.

On a wider screen each card is 272 px wide with a 272 × 170 px photo. The column count is `max(1, floor((width + 16) / 288))`, up to 4. At 1,200 px, 1,216 / 288 gives 4 columns taking 4 × 272 + 3 × 16 = 1,136 px. At 640 px it gives 2 columns taking 560 px. At 256 px the formula gives 0, so the minimum of 1 applies and the card fills the width. The listing photo is at most 720 × 450 px. All controls are at least 44 × 44 px. At text scale 2, text wraps and cards grow. Never cut off a price, address or signing amount. English and Canadian French both fit by wrapping. Every photo has alternative text naming the room and address.

The site itself adds zero scene triangles, scene draw calls and scene textures. At most one photo renders at once. A photo may use up to 400 draw calls and 700,000 triangles. Both limits are chosen, and a builder must measure the fixture room first. They fit beside the busiest measured view, the plaza at 1,031 calls and about 3.67 million triangles: 1,431 calls and 4.37 million triangles are under the laptop ceilings of 1,500 and 5 million. Split shadow, main and readback work across frames.

The temporary targets are 1280 × 800, where one RGBA8 or 32-bit depth image is 4.096 MB. The bound photo lens uses half-float colour at 8.192 MB an image. It holds two samples of colour (16.384) and depth (8.192), one resolved colour (8.192), one resolved depth (4.096), a full-size blur (8.192), a 520 × 325 single-channel occlusion image (0.169) and the output (4.096). The total is 49.321 MB, so the limit is 49.33 MB. This is calculated, not measured. Release them 2 seconds after the last job. They are render targets, so they cannot use a compressed texture format. Persistent GPU texture memory is 0 MB. Interior materials remain charged to their owners in their existing compressed formats.

Keep at most 48 full JPEG photos and 240 thumbnails, evicting the least recently used that are not displayed. Encoded memory is at most 48 × 0.300 + 240 × 0.045 = 14.4 + 10.8 = 25.2 MB. The worst visible page decodes 20 thumbnails at 512 × 320 × 4 bytes, or 20 × 0.65536 = 13.11 MB. The photo viewer decodes the current image and two neighbours, or 3 × 4.096 = 12.29 MB. The two pages are not displayed together, but allow both during navigation, for 25.40 MB.

Place the site beside the built game-world prompt and settings panels from `ui-framework` as the approved interface reference. Place each photo beside the live prepared room from the same camera as its visual reference.

## Milestones

Milestones 1 to 3 run on fixtures through `walk.listingsQA`, and the "Keyhook homes" row stays hidden in ordinary play. Milestone 4 cannot start until housing-registry, rental-market-and-leases and the interior items are built and attached. It is the first milestone players can reach.

```json
[
  {"title": "Browse, filter and read listings from fixed fixtures", "goal": "Keyhook opens on phone and laptop layouts with six fixture listings, all five families, working filters, history, saved homes and clear failure states."},
  {"title": "Photograph the generated interior of each listed unit", "goal": "Each listing shows up to four true photos of its own rooms, with matching thumbnails, bounded memory, cancellation and a floor-plan fallback."},
  {"title": "Contact, apply, sign and change the player's home", "goal": "The player can contact a landlord, ask for a viewing, apply and sign once, with first and last rent, the registry home change, refund and reload recovery all correct."},
  {"title": "List real homes across Waterloo and Kitchener", "goal": "Live offers from both cities use joined street addresses, real unit facts, local prices and landlords, and pass the coverage and performance audits."}
]
```

## Acceptance checks

**Shared setup L.** Use a 960 × 540 CSS px window at scale 1 with empty storage, `?qa` and clear weather. Give the capture harness case `when: '2026-09-17T17:03:00-04:00'` and `seed: 12345`. Do not write the time in UTC, because the harness reads the minute from the text. Call `walk.go(461.62,-688.55,-0.32,0.17)`, set `walk.chase.distance = 2.7`, then call `walk.chase.place(-0.32,0.17)`, `walk.update(0,true)` and `walk.render()`. Hold the world minute at 17:03, because Nora (p0003), who stands 1.32 m away, changes her pose from 17:07. The player is outside 308 Lester Street at 461.62 m east and −688.55 m south, facing yaw −0.32 rad with pitch 0.17 rad. The registry spec measured this place at elevation 11.42875 m. Wait for `rental-listings-site/ready`. The independent wide camera is at (459, 15.22875, −685), looks at (462.8, 12.42875, −689.15) and has a 72° vertical field. Harness cameras are fixed at 56°, so set this camera by hand after `walk.update` and before `walk.render`. It must not move with the player's aim. The harness replaces `Date`, `performance.now`, timers and random numbers, so move time with `__take.advance` and measure real speed in a separate run without the harness.

**Fixture six.** `fixture('six',12345)` forces these offers and `u` values. F1 and F2 use real street addresses. F1 replaces the ordinary occupancy of its building, Ivo and Maya's home, only inside the fixture. F2 is Unit 204 on floor 2. F4, F5 and F6 use addresses beginning "Test". The newest-first order is F1 to F6.

| Offer | Home | u | Rent arithmetic |
| --- | --- | --- | --- |
| F1 | Northdale room, 318 Lester Street | 0.50 | 1,100 × 1.00 = $1,100 |
| F2 | Two-bedroom, near campus, 308 Lester Street | 0.25 | 2,475 × 0.96 = 2,376, shown $2,375 |
| F3 | One-bedroom condo, 60 Charles Street West, Kitchener | 0.75 | 1,875 × 1.04 = $1,950 |
| F4 | One-bedroom flat in an older Kitchener house | 0 | 1,650 × 0.92 = 1,518, shown $1,520 |
| F5 | Three-bedroom Waterloo family home | 0.50 | 2,750 × 1.00 = $2,750 |
| F6 | Four-bedroom Kitchener family home | 0.75 | 3,000 × 1.04 = $3,120 |

**Fixture room.** `fixture('room',12345)` supplies F1 with four rooms. Its bedroom is 3.60 m east to west, 4.00 m north to south and 2.40 m high, with a door, a window, a bed and a desk. The room generators are not built, so milestone 2 delivers these rooms as fixed geometry using the game's existing interior materials.

1. **Milestone 1, player view.** In L load `six` and call `open('/homes','phone')`. After `results-ready`, wait 0.5 s and record 3 s from the following camera. Expect the phone page to show F1 first with $1,100, "318 Lester Street" and a Save control. The card is 256 px wide. The top of F2 is visible. The world continues behind the phone.
2. **Milestone 1, wide view.** In L open `/`, then go to `/homes`. From the wide camera press Save on F1 at 1.0 s and Back at 2.0 s, recording to 3.0 s. Expect the student to stand outside 308 Lester with no teleport, extra object or world change. State reports one saved key and route `/`. Repeat on the laptop layout in a separate 1,360 × 800 window, because L is too narrow. The panel is 1,232 px wide with 1,200 px of content. Expect 4 cards in the first row and 2 in the second.
3. **Milestone 1, filter edges.** In `six`, choose Kitchener. Expect F3, F4 and F6. Set the highest rent to $2,000. Expect F3 and F4, because 1,950 and 1,520 are at most 2,000 and 3,120 is not. Choose Both. Expect F1, F3 and F4. Add an offer at $2,000 and refresh, and expect it to be included. Add one at $2,005 and expect it to be absent. Press the site's Back twice and expect the two earlier filter states in reverse order.
4. **Milestone 1, failures and prices.** For a Northdale room force `u` to 0 and to 0.999999. Expect $1,010 and $1,190. Try offers missing a street, rent, landlord and required licence. Expect four refusals with four distinct reasons. Save 50 fixture keys and expect the 51st to be refused with the count still 50. Use `failNext('registry')`, press Retry and expect one listener and one mount afterwards. Repeat at text scale 2 in both languages with no overlapped or cut-off text.
5. **Milestone 2, player view.** In L load `room`, open F1 on the phone and wait for `photos-ready`. Press Next at 1.0, 2.0 and 3.0 s. Expect the bedroom, kitchen, living room and bathroom of that unit, in that order, with no people or personal possessions. The current photo is visible on the player's screen.
6. **Milestone 2, wide room comparison.** Use a separate harness case at `2026-09-17T11:00:00-04:00`, the fixture's publication date, with clear weather and lights on. `reference('bedroom')` places F1's bedroom in the world scene and draws it from the reported photo camera at 1280 × 800 with the same photo lens settings, so samples and exposure match. The player is not involved. Candidate cameras lie at ±(1.80 − 0.35) = ±1.45 m and ±(2.00 − 0.35) = ±1.65 m from the centre, 1.45 m high. Require the chosen point to be one of these unless `state` lists a blocking reason. Compare with the decoded photo. The mean absolute difference per colour channel must be at most 4 of 255, and at least 99% of pixels must differ by at most 16 in every channel.
7. **Milestone 2, thumbnail comparison.** Area-average the full photo to 512 × 320 and compare it with the decoded thumbnail. Require a mean absolute difference of at most 2 of 255 and at least 99.5% of pixels within 10 of 255 per channel. Display both at 256 × 160 in the L phone panel and confirm no visible change in furniture, window or framing. Record the panel and the wide world view separately.
8. **Milestone 2, cancellation.** Hold interior preparation, open F1, leave, return and resume the old job last. Expect one displayed set from the new generation, one discarded late result, zero remaining interior leases after leaving, and no change to the player's live room. Fail one room and expect three photos. Fail all four and expect a floor plan and "Photos unavailable". Test room widths of 0.89 m and 0.90 m and expect the doorway and corner methods respectively.
9. **Milestone 2, photo cost.** In L record 120 frames before opening F1 and all frames during its four photo jobs. Require at most one active job, 400 photo draw calls, 700,000 photo triangles and 49.33 MB of photo targets. Two seconds after the last job, require the photo target count to be 0. In a run on Ralph without the harness, require a frame-time 95th percentile of at most 20 ms and no frame over 50 ms, following performance-budget. Report the before and during values separately.
10. **Milestone 3, signing in player view.** In L load F1 with an immediate start, an accepted application and a fixture chequing balance of 300,000 cents. Open its review and press Sign lease at 1.0 s. Expect two transfers of 110,000 cents with consecutive serials, 220,000 in total, leaving 80,000 cents. Expect one contract naming both receipts, one rent schedule of 11 periods whose last the second receipt will pay, and one `signed` event after the registry commit. The page says "Lease signed" and its home line changes to 318 Lester Street.
11. **Milestone 3, wide view.** Repeat check 10 from L's wide camera, recording from 1 s before the press until 3 s after `signed`. The player, vehicle and possessions stay in place. Query the registry one minute before and at the start minute in a second fixture with a future start. Expect the old home, then F1. The signed contract exists in both queries. An existing lease still has its original end date.
12. **Milestone 3, money and repeat presses.** With 100,000 cents, expect Sign lease disabled and "You need $1,200 more", because 220,000 − 100,000 = 120,000. Add 119,999 cents and expect it to remain disabled, then add 1 cent and expect it to be enabled. Press three times within 0.2 s. Expect two transfers of 110,000 cents, one contract and a zero balance. Press down, move off the button and release in a fresh fixture, and expect no operation.
13. **Milestone 3, failure and reload.** Repeat check 10 and use `hold` to stop before payment, after the first transfer, after the second transfer, after the contract and after the schedule, reloading each time. Expect cancellation with 300,000 cents in the first case. Expect completion with 80,000 cents, two transfers, one contract and one schedule in the other four. Fail the second transfer and expect one refund and 300,000 cents. Force a registry refusal after both transfers and expect two refunds of 110,000, a balance of 300,000, no contract, no schedule and no `signed` event. Change F1 to $1,105 during review. Expect the old press to be refused and a new total of 2 × 110,500 = 221,000 cents.
14. **Milestone 3, applications and contact.** Apply at 15:59 and expect a decision at 17:59. Apply at 16:00 and expect 09:00 the next day. Check an accepted reservation at 1,439 and 1,440 minutes, expecting valid then expired. Make 5 applications and expect the sixth to be refused. With the interiors role attached by the fixture, ask for a viewing at 14:00 and at 15:59, and expect 16:00 and 09:00 the next day. Switch that role off and expect "This home cannot be viewed yet." This milestone's contact and responder hooks make F1's fixture landlord, a named resident, answerable. Send each question and expect one conversation, three notes whose `event` contains F1's key, one answer to each, and no lease, payment or price change. Use a landlord without a contact and expect only Message to be off. Expect Call to stay off.
15. **Milestone 4, player view at a real address.** In L use live data and open the highest-ranked listing at 308 Lester Street. If none is open, force one existing eligible unit there to be offered through the market fixture and record its key. Compare city, street, unit, rooms, floor, price, landlord and door with the registry. The floor must be one the building record has, which today means 1 or 2. With a `map` provider attached, press Show on map and expect that building's public entrance. Capture the page from the player camera and the entrance from L.
16. **Milestone 4, wide city audit.** Run `audit('Waterloo')` and `audit('Kitchener')`, then capture the building of the first listing in each family from an audit camera 25 m outside its public entrance, 8 m high, aimed 3 m above the door, with a 60° vertical field at 12:00 in clear weather. The audit prints each camera's metres east and south, yaw and pitch. Require zero listings without a street, zero wrong-city joins, zero duplicate unit keys and zero price or occupancy mismatches. Require every family with an eligible vacant unit to have a listing. Print eligible, open, excluded and missing-evidence totals by city.
17. **Milestone 4, live competition.** Copy one live offer into a fixture registry and act on it as two parties, a resident and the player. Two browser windows share no state, so do not use them. Let the resident sign first and the player second. Expect the resident to keep the home and the player to pay nothing. Reverse the order with a player reservation and expect the resident to be refused. Switch the browser, market and registry roles off one at a time with `adapter(role, false)`. Never remove a feature from the catalogue, which stops the game. Expect the named fallback or unavailable page, no uncaught error and one mount.
18. **Milestone 4, performance.** At L's place, without the harness and in a 1,360 × 800 window, use 5,000 indexed offers with all thumbnails ready. Record 120 intervals before opening the site and 120 intervals on a 20-card laptop page. Expect zero added scene calls, triangles or textures. Require at most 20 ms at the 95th percentile and at most 50 ms maximum on Ralph. Filter from Everything to Student rooms and require results within 100 ms, a chosen limit for an immediate response. After browsing 20 pages, require at most 48 full photos, 240 thumbnails and 25.2 MB of encoded images.

## Out of scope

- Browser controls, history, bookmarks and general site registration belong to web-browser-and-sites. The devices belong to laptop-desktop-shell and phone-shell.
- Supply through the year, vacancy, viewings, approval, roommates, sublet terms and the lease itself belong to rental-market-and-leases.
- Tenancy records, licences, occupants and the authoritative home belong to housing-registry. Money belongs to economy.
- The player's bed, storage, keys, mail, starting home and use of several homes belong to player-home.
- Homes for sale, mortgages and sales agents belong to real-estate-site. Signs, lockboxes, staging and moving residents belong to real-estate-and-rental-states.
- Late rent, notices, tribunal cases and eviction belong to landlord-tenant-disputes.
- Private sublet posts and used goods belong to classifieds-and-marketplace and marketplace-service.
- Generation of rooms and furniture belongs to interior-layout-generator, room-furnishing-generator and enterable-interior-runtime.
- The stories about rental scams and finding a sublet belong to quest-rental-scam-victim and quest-sublet-hunt.
