# Hair salons and barbershops

## Summary

Every hairdresser in Waterloo and Kitchener gets a complete room of one of three tiers: a fade barbershop, a neighbourhood salon or an upscale salon. Each room has chairs at mirror stations, a wash basin, product shelves, waiting benches, a place to pay and a readable price list. The player sits in a free chair, looks through styles on their own head, picks one with a click and watches the barber cut it. The new hair stays on the player through travel and reloads, and it is paid for exactly once. City Style on Phillip Street and Andrew Nuri at Linden Square keep their present rooms and gain the missing pieces. An audit lists all 115 mapped hairdressers and says which are built, which wait for their building and which are doubtful.

## References

All web pages were read on 24 December 2026. No video was watched, so no timing in this spec comes from footage.

**Places and prices**

- [OpenStreetMap through Overpass](https://overpass-api.de/), database time 2026-12-24T10:29:02Z. The query took `shop=hairdresser` inside the two city boundaries. It returned 38 rows in Waterloo and 77 in Kitchener. Take the rows, positions and opening hours.
- [Othman's Barbershop, Waterloo](https://othmansbarbershop.ca/waterloo), undated, 288 Albert Street. Prices include HST: haircut $35, skin fade $40, haircut with beard trim $53, line-up $12, student haircut $25.99. The page says the shop has no front desk by design. Take the fade tier's prices and its small pay ledge.
- [Headline Barber Shop](https://booksy.com/en-ca/6698_headline-barber-shop_barbershop_970668_waterloo), undated, 91 King Street North. Haircut $37, beard $27, razor and hot towel shave $34. Take the beard and shave prices.
- [Fresha's Waterloo listing](https://www.fresha.com/lp/en/bt/hair-salons/in/ca-kitchener---cambridge---waterloo/waterloo), undated. Next Cut Barbershop on Larch Street charges $10 for a hair wash. A search extract gives regional cuts of $46 to $51.50 for men and $59.50 to $74 for women, and a blow-dry at $57.52. Take the neighbourhood tier's prices.
- [Voila Salon, haircut and blowdry](https://www.voilasalon.com/hair-salon/haircut-and-blowdry/), undated, read as a search extract. A cut costs $50 to $55 with a salon stylist, $60 to $65 with a senior and $70 to $80 with a director. Take the upscale prices.
- [City Style Salon & Barber Shop](https://www.citystylebarbershop.ca/), undated, Unit 108, 330 Phillip Street. It offers barber and salon services.

**Furniture and rules**

- [Comfortel Arch retail shelves](https://comfortelfurniture.com/shop/salon-furniture-equipment/waiting-area-retail-storage/arch-retail-shelves/), undated. The unit is 700 mm wide, 1,900 mm high and 325 mm deep, with four open shelves above a cabinet, in gloss white. Take the shelf size.
- [Waiting bench listing](https://www.amazon.com/OmySalon-Reception-Seating%EF%BC%8CFaux-Conference-Barbershop/dp/B0BJPKMVCX), undated, read as a search extract. Benches come in lengths up to 1,800 mm. Similar listings give a seat height of 410 mm and a seat depth of 470 mm. Take the bench size.
- [Ontario Regulation 136/18](https://www.ontario.ca/laws/regulation/180136), Personal Service Settings, known here only through the summary cited in [salon and spa fixtures](salon-and-spa-fixtures.md). Settings need a hand sink with soap and towels and cleanable surfaces. Take the hand sink and the smooth floor.

**Game reference**

- [GTA V barber guide](https://gtaguide.net/gta5/misc/barber-shops/), undated. There are seven shops. Six share the ordinary kind of room, and one, Bob Mulét, has its own interior, range and higher prices. Take the idea of ordinary and expensive tiers with different ranges.
- [GTA wiki, Barbers](https://gta.fandom.com/wiki/Barbers), undated. The page did not open. Search extracts say the player goes to the chair, browses styles there and may buy several in one sitting. Take the order of steps. Do not copy names, art or text.

**Game sources read**

- [Salon and spa fixtures](salon-and-spa-fixtures.md), [shop layout generator](shop-layout-generator.md), [commercial unit tenancy](commercial-unit-tenancy.md), [hair and facial hair](hair-and-facial-hair.md), [service shop interiors](service-shop-interiors.md) and [the direction](../direction.md).
- `src/city-icon-service.ts`, `src/city-linden.ts`, `src/shoproom.ts`, `src/people.ts`, `tools/models.py` and `public/assets/campus.json`.

## Player experience

The player opens the door of a student barbershop. Clippers buzz along the left wall, where four heavy chairs face bright mirrors. The price board says a skin fade is $40. Someone waits on the bench opposite. A barber looks up.

The player walks to an empty chair and presses E. The body sits, and the camera swings round to show the face. A short list of styles appears beside the head. Turning the mouse wheel changes the hair at once, and moving the mouse looks round it. A left click picks the style. The barber shakes out a cape, runs the clippers and brushes the neck. Hair lies on the floor. The new cut is on the player's head, the price has left the player's money, and the list is ready again in case the player wants another. E or any walking key gets up at any moment.

An upscale salon has a wide floor, warm light, two runs of tall mirrors, a reception desk, two basins at the back and a small framed menu with higher prices. It can lengthen hair with extensions, which the fade shop cannot.

**A good version** has chairs people can walk between, prices that match what is charged, a barber who really stands at the chair, and a result that is still there next week. **A bad version** has a menu at the door, a fade to black, a barber cutting the air, unreadable prices, or hair that resets.

The steps are GTA's: go to the chair, browse, buy, leave. The price is taken in the chair, with no walk to a till.

## Behaviour and numbers

Lengths are in millimetres and coordinates in metres unless stated. Money is in cents and includes 13% HST. "Chosen" marks a value without a source.

### Pieces this item adds

The chairs, stations, basins, tools, stools and trolleys come from `SalonFixtures`. This item places them and adds the following.

|Piece|Width×depth×height|Detail|
|---|---|---|
|`salon-bench`|1,800×470×800|Three places of 600, seat at 410, from the bench listings. The back height is chosen to stay below a window sill|
|`product-shelf`|700×325×1,900|Four boards at 700, 1,000, 1,300 and 1,600 above a 650 high cabinet. Outer size from Comfortel, board heights chosen for 260 mm bottles|
|`pay-ledge`|900×450×1,100|A small counter with a card terminal and a cash drawer, chosen because Othman's has no desk|
|`reception-desk`|1,800×750×1,100|The reservation in the shop layout generator|
|`price-board`|900×20×1,200|Wall panel, centre at 1,650, for the fade and neighbourhood tiers|
|`price-frame`|600×20×840|Framed menu, centre at 1,650, for the upscale tier|
|`cape`|1,400 diameter|Cloth fixed at the neck, hanging to the knees, chosen|
|`hand-sink`|from plumbing fixtures|One in the rear room with soap and towels|

Bottles are 55 in diameter and 120 to 220 high. They stand 65 apart in two rows, 10 to a row, so a row takes 650 of the 660 mm between the side panels. One shelf holds 4×10×2 = 80 bottles.

### The three tiers

|Tier|Chairs|Place to pay|Seats|Shelves|Light|
|---|---|---|---|---:|---|
|`fade`|barber chairs|pay ledge|1.5 per station|1|4,000 K, 500 lux at the head|
|`neighbourhood`|from the fixtures' shares|reception desk|0.75 per station|2|4,000 K, 500 lux|
|`upscale`|styling chairs|reception desk|0.75 per station|3|3,000 K, 500 lux|

All of these are chosen. A fade shop lives on walk-ins, so it has twice the seats. The light level follows service shop interiors.

- Benches = `clamp(ceil(stations × seats per station ÷ 3), 1, 6)`. One station gives 1 bench in every tier. Twelve stations give 6 benches in a fade shop and 3 in the others.
- Stations and basins come from `SalonFixtures.plan`: `clamp(floor(S÷15), 1, 12)` stations for a customer floor of S square metres, one basin in a barbershop and `ceil(stations÷4)` in a salon.
- When a piece does not fit, remove in this order until the plan passes: the third shelf, the second shelf, benches down to one, then one station at a time down to one. Never remove the last basin or the price list. If one station, one basin, one bench and one ledge do not fit, report the unit as `too small` and leave it unfurnished.

### Placement rules

- Neighbouring chair centres stand 1,700 apart (chosen, above the fixtures' minimum of 1,600).
- The chair centre is 780 from the front of a slim station, which is 400 deep. So it is 1,180 from the wall.
- The worker's zone reaches 600 behind the chair's sweep of 759. So it ends 1,180 + 759 + 600 = 2,539 from the wall.
- A basin stands with its bowl toward a wall and 600 of clear floor between bowl and wall for the worker (chosen, equal to the fixtures' worker zone). It therefore reaches 600 + 1,349 = 1,949 from the wall.
- The main route is 1,200 wide, the staff route 900, a bench has 900 in front, and the door has an arrival square of 1,500, as in the shop layout generator.
- The price list hangs where a person in the arrival square can see it without passing a chair. Its lower edge is above 1,000.
- No piece stands closer than 100 to the shop window, and none higher than 1,100 stands within 1,000 of it (chosen), so the room can be seen from the street.

### Three reference rooms

These rooms fix the recipes and serve as test rooms. The origin is the centre of the customer floor. u runs east and v runs south. The window and the door are in the south wall. Behind the north wall is a rear room 2,500 deep across the full width with the hand sink, a washroom and storage. The ceiling is at 3,000.

|Item|Fade, 6.0×10.0 m|Neighbourhood, 7.0×10.0 m|Upscale, 9.0×14.0 m|
|---|---|---|---|
|Customer floor|60 m²|70 m²|126 m²|
|Stations|floor(60÷15) = 4|floor(4.67) = 4|floor(8.4) = 8|
|Chair centres|u −1.82, v −3.9, −2.2, −0.5, 1.2|u −2.32, same v|u ±3.32, v −4.6, −2.9, −1.2, 0.5|
|Basins (centre)|(1.7255, −3.9)|(2.2255, −3.9)|(±0.8, −5.7255)|
|Shelves (centre)|(2.8375, −2.3)|(3.3375, −2.0) and (3.3375, −1.0)|(4.3375, 2.35), (4.3375, 3.10), (3.2, −6.8375) facing south|
|Benches (centre)|(2.765, −0.6) and (2.765, 1.5)|(3.265, 1.1)|(−4.265, 3.2) and (−4.265, 5.3)|
|Pay point (centre)|ledge (2.775, 3.65)|desk (2.225, 3.6)|desk (3.225, 4.6)|
|Price list|west wall, v 3.55|west wall, v 3.55|west wall, v 1.9|
|Door centre and width|u 0, 920|u −0.6, 920|u 0, 920|
|Rear room door, north wall|u 0, 920|u 0, 920|u −3.2, 920|

The sums that matter are these.

- Fade: the worker's zone ends at −3 + 2.539 = −0.461. The basin's foot end is at 3 − 1.949 = 1.051. The route between them is 1.512 m, above 1.2 m. Benches are 0.47 deep and need 0.9 in front, so they reach to 3 − 1.37 = 1.63, which leaves 2.09 m.
- Neighbourhood: the zone ends at −0.961 and the basin at 1.551, so the route is 2.512 m. The desk's back is at 2.225 + 0.375 = 2.6, which leaves 0.9 m for staff. Its front is at 1.85, and its clear floor of 1.2 m ends at 0.65.
- Upscale: the zones end at −1.961 and 1.961, so the middle is 3.922 m wide. The two basins are 1.6 m apart and leave 1.6 − 0.678 = 0.922 m between them. Their foot ends are at v −7 + 1.949 = −5.051. The third shelf covers u 2.85 to 3.55 on the north wall. It is clear of the basins, which end at 0.8 + 0.339 = 1.139, and of the nearest chair zone, which ends at v −4.6 − 0.759 − 0.6 = −5.959.
- Window: the fade and neighbourhood boards end at v 3.55 + 0.45 = 4.0, exactly 1.0 m from the window at v 5.

### Sitting and browsing

The seat is a normal `SalonFixtures` seat. This item adds the visit when a worker is ready and the shop is open. All times start at the press of E.

|Time|What happens|
|---:|---|
|0 ms|The offer **Sit** is checked and the chair reserved. If no worker is ready, it stays an ordinary seat with no list|
|550 ms|Seat contact|
|750 ms|Body settled. The style list appears, and the camera starts to turn|
|1,150 ms|The camera has reached the face view. The move takes 400 ms (chosen)|

An approach from further away shifts these times by the fixtures' approach rule.

- **Face view.** The camera orbits the head at 1.35 m and starts 35° to one side of the face, at eye height. The part toward the mirror is 1.35×cos 35° = 1.106 m, which stays in front of a slim mirror 1.18 m away. The mouse orbits freely and the normal camera collision applies. These values are chosen. They must stay above 1.285 m, because `Person.visibility` hides the whole body below 1.196 m and shows it again only above 1.285 m. When collision shortens the arm below that, this view keeps the body visible and hides only what the lens touches. `Life.pose` calls `visibility` every frame, so the view needs its own flag there. Today's `Chase` keeps 2.7 to 7.2 m, and `CloseView` hides the body, so milestone 2 adds a new mode to `src/camera.ts`.
- **First row.** The list opens on the row of the committed style, or on its first row when that style is not listed. Rows keep the order of the table below.
- **Wheel.** The browser sends `deltaY` amounts and not notches. Change them to pixels by `deltaMode` and add them up. Each 100 px moves one row, one event moves at most one row, and the sum returns to 0 after 200 ms without input (chosen, so a trackpad does not race through the list). The list does not wrap. While it is open the wheel does not zoom. On touch, the player taps a row.
- **Preview.** The highlighted style shows on the head within 100 ms when it is loaded. Until it is loaded, the last complete style stays and the row shows a small progress mark. Only the player's view shows a preview. Witnesses, police and saves use the committed hair.
- **Left click** picks the highlighted row. While the list is open the chair does not offer **Lean back**. The list is a `primary` offer with rank `self`, the item in the player's hand (or `fists`) as its `item`, no `space` and priority 200. Arbitration compares rank before priority, so 200 beats the chair's 160 only when the chair's offer is also `self`. The offer keeps one `revision` until the highlighted row changes. A click that only locks a free cursor again picks nothing.
- **Activity rules.** A seated player may only do `use`, `stand`, `shiftSeat`, `exit`, `jump` or move, so the pick uses the intent `use` from an owner registered with `activity.register`. `interact` would be refused. The list never takes focus, because `activity.focus` cancels offers and clicks. The cut holds no `anchored` action, because that would refuse the keys for leaving.
- **E, W, A, S, D or Space** leaves at any time. The hair returns to the committed style at once, the list closes, and the player stands 350 ms after the press. The camera returns in 400 ms and does not delay movement.
- The arrow keys keep turning the camera, as they do today.

Each row shows the style's name and price. A row that cannot be bought stays in the list in grey with its reason: `Not enough money`, `Needs extensions` or `You already have this`.

### Worker

One worker serves the player. When the body settles, the worker walks to the chair's `worker` point at 1.28 m/s. The largest reference room has a diagonal of √(9² + 14²) = 16.6 m, which takes 13.0 s. If the worker has not arrived 15 s after the player's pick, the visit ends with `unavailable`, the list closes and nothing is charged. If the worker arrives while the player browses, the worker waits there.

Between players the worker stands at the chair of a seated patron and works with comb and clippers in cycles of 8 s of motion and 4 s of rest (chosen). With no patron, the worker stands at the pay point.

### The cut

Time 0 is the moment when a style is picked and the worker is at the chair. `SalonFixtures.work(chair, 'cut', 6000, worker)` starts then. The 6 s and the steps below are chosen, since no footage could be timed.

|Time|What happens|
|---:|---|
|0 ms|The committed hair returns to the head. The cape opens|
|600 ms|The cape is closed at the neck|
|600 to 5,400 ms|Clippers for lengths of 12 mm and less, scissors above. Clippings fall from 1,000 ms|
|5,400 to 6,000 ms|The brush passes over the head and neck with the palm within 60 mm of the hair|
|6,000 ms|`workEnded` with fraction 1. The payment and the new hair become final in this step|
|6,500 ms|The cape is off and the list is ready again|

- The new hair replaces the old one at 6,000 ms, when the hand is over it.
- A click during the cut is ignored and not kept. A second pick needs a new click after 6,500 ms.
- Leaving before 6,000 ms ends the work with cause `left`. The hair stays as it was, nothing is charged, and the cape drops in 300 ms. Leaving from 6,000 ms on keeps the hair and the payment.
- The player may buy any number of cuts in one sitting and pays for each, as the GTA extracts say.

**Payment and commit.** At 6,000 ms do these in order.

1. Save a pending record: visit number, style, till, price, and the Economy producer with its next `serial`. Economy has no text key. It identifies a post by producer and serial, and each serial must follow the last one by exactly 1. A refused post does not use up its serial.
2. Call `economy.settle` once with `actor: 'player'`, the current `quote`, `contact: true` and the present revisions of both accounts in `expected`. The quote comes from `economy.quote` and rows registered with `registerPrices`. The student price and the extensions are separate products there, since overlapping rows throw.
3. On `committed` or `duplicate`, commit the hair with the receipt, then clear the pending record.

Pay from the purse with the exact rounded price, so the till needs no change. If the purse is too small, pay electronically from chequing with a non-empty `credential`. The till is an account of the branch, opened once by actor `world`, with a plain word as its instrument. `settle` returns refusals such as `insufficient` or `stale` and does not throw. On `stale`, quote again and retry once. After any other refusal the old hair stays and the worker says that the payment failed. If the hair commit fails, first add the refund's own serial to the pending record. Then call `refund` with the branch as actor, the receipt's sequence as `original`, both present revisions and the amount that really moved.

### Styles and prices

|Style|Top / sides / nape in mm|Fade|Neighbourhood|Upscale|
|---|---|---:|---:|---:|
|`buzz-3`|3 / 3 / 3|2,600|4,600|6,500|
|`skin-fade`|40 / 0 rising to 12 / 0|4,000|not offered|not offered|
|`crop`|30 / 12 / 9|3,500|4,600|6,500|
|`side-part`|45 / 25 / 20|3,500|4,600|6,500|
|`bob`|180 / 200 / 120|not offered|5,950|8,000|
|`long-layers`|300 / 320 / 300|not offered|5,950|8,000|

The lengths are chosen. A fade shop within 1,700 m of the map centre also gives a student price of 2,599 for `crop` and `side-part`. The player is a student, so that price is used there.

**Longer hair.** Cutting cannot lengthen hair. When a style is more than 2 mm longer than the current hair at the top, sides or nape, it needs extensions. They cost 18,000 more in a neighbourhood salon and 45,000 more upscale (both chosen, far above a cut so that shaving the head matters). A fade shop shows `Needs extensions` instead. The player starts with 45 / 30 / 25 (chosen from the present model), so all four short styles can be cut from the first day. The two long styles need extensions.

**Other lines on the price list.** Line-up 1,200, beard trim 2,700, hot towel shave 3,400 in fade shops, wash 1,000 in fade shops, wash and blow-dry 4,500 in neighbourhood salons (chosen below the regional price) and 5,750 upscale. Beard trim, shave and line-up can be picked only after the hair item is bound, because the present player model has no facial hair.

Tax inside a price is `round(price × 13 ÷ 113)`. For 2,599 it is 299, for 4,000 it is 460 and for 53,000 (8,000 + 45,000) it is 6,097. Cash rounds to five cents, so 2,599 becomes 2,600. A new player holds 4,500 and can afford every cut in the fade tier.

### Washing

The player sits at a free basin with E and is settled 850 ms after the approach. One row, **Wash**, or **Wash and blow-dry** in a salon, is offered with a click. `work(basin, 'wash', 5000, worker)` runs 5 s (chosen). The spray runs from 500 to 4,000 ms, which is 3.5×8.35÷60 = 0.49 L. The price is taken at 5,000 ms by the same order as a cut. The style does not change. With the hair item bound, the hair is wet at the end of a wash and dry after a blow-dry. Without it, only the water and sound show. Leaving early costs nothing.

### Clippings

Each cut leaves 24 tufts within 450 mm of the chair, 5 to 25 mm long, in the hair's colour. Long styles after extensions leave none. A chair keeps at most 72 tufts, and the oldest go first. The worker sweeps a chair 60 s after the player leaves it, in 4 s. Closing clears all of them. These numbers are chosen.

### Furniture in use

- Each bench place is a normal seat with the offer **Sit**, contact at 550 ms and standing up in 350 ms.
- The player and residents collide with every piece. A bench, desk or shelf does not move. A person who runs into it stops and slides along it. A shelf hit hard enough to lose its last condition drops up to 12 loose bottles as physical bodies, and the rest vanish from its boards.
- A blow, thrown object or shot wears the part it hits through the damage model: bench pads as `upholstery`, frames as `steel`, shelves and desks as `wood`, the price frame's pane as `glass`. A broken price list falls and stays on the floor. The prices do not change.
- Glass blocks reach and sound as usual. A player outside the window cannot sit, pick or be served.

## States and edge cases

### Shop and chair

|State|What the player can do|
|---|---|
|Open, worker ready|The full visit|
|Open, no worker|Sit, pump, spin and lean, with no list|
|Closed|The door follows its own owner. Anyone inside can sit, and there is no list|
|Unknown hours|Staff present Tuesday to Saturday, 10:00 to 18:00, labelled `inferred`. No sign shows these hours|

City Style's hours are Monday to Thursday 10:00 to 20:00, Friday and Saturday 10:00 to 21:30 and Sunday 11:00 to 18:00, from its map row. A cut that has started before closing is finished. A new pick at or after closing time is refused.

### Interruptions

- **The player is hit, falls or is pulled from the chair.** The visit ends as if the player had left.
- **The worker is hit, flees or dies.** The work ends with cause `worker`, nothing is charged, and the list closes. No other worker takes over the same cut. The branch has no worker until the staff owner supplies one, and the fallback worker returns on the next opening day.
- **The chair is pumped or spun by the player during a cut.** The fixtures refuse this while work runs.
- **The chair, mirror or basin breaks.** `ready` refuses new work and names the part. Running work at that fixture ends without charge.
- **Power fails.** Clippers and dryers stop, and scissor cuts still work. Picks of 12 mm and less show `No power`. Running clipper work ends without charge. **Water fails:** Wash shows `No water`, and cuts go on. No power or water service exists today, so until one does only the test tool's `supply` can cause these states.
- **A hat covers the hair.** A cap, toque or helmet is shown in the player's hand or bag during browsing only if Clothing agrees to take it off. Otherwise the list shows one line, `Take your hat off first`. A hijab is never removed, and the list then offers nothing.
- **The game is paused or the tab hidden.** The timeline stops and continues from the same point.
- **Two people press at the same chair in the same step.** The fixtures' reservation decides. The loser gets no list.
- **The player is wanted.** The worker follows the normal reaction to danger. This item adds no refusal.

### Loading, failure and late results

- A style that fails to load keeps the last complete hair, and its row shows `Unavailable`. Try again on the next sitting. Other styles still work.
- Each sitting has a number. A preview, settle or commit result with an older number is dropped. A dropped preview is released.
- A piece whose model fails to load is left out with its collision and offers, and one message is logged. The room stays usable. City Style and Linden keep everything they have today.
- On `walk.things.stop()`, end the work without charge, restore the committed hair, release all handles and remove the added pieces. On `restart()`, place them again once, with no duplicates.

### Reload

Save version 1 with scope `world`: the pending record, the fallback look, the clippings by chair and the broken pieces that have no other owner. `accepts` checks the outer shape only. A bad row falls back to its default, and unknown fields are kept. A sitting, a preview and a running cut are not saved. The player reloads standing beside the chair with the committed hair.

If a pending record exists at load, read `economy.receipt(producer, serial)`, which returns the receipt, `missing` or `retired`. Player receipts are never retired.

- No payment receipt: drop the record.
- Payment receipt and a refund receipt: keep the old hair and drop the record.
- Payment receipt, a refund serial and no refund receipt: finish the refund, then drop the record.
- Payment receipt and no refund serial: commit the hair if it does not carry the receipt, then drop the record.

This item and Economy save separate records, so read a `durable` status for the pending record before calling `settle`, and for the receipt before clearing it. `ctx.checkpoint()` writes to the browser store at once and logs an error without throwing it, so all of this fits in one step. If the pending record cannot be saved, take no money. So a crash at any point leaves either the old hair and no net charge or the new hair and one charge.

### Time, weather and season

Rain, snow and season change nothing inside. A person who comes in wet stays wet by the hair owner's rules. At night the room uses its own lights through `night-light-rendering`. After closing, one light in four stays on (chosen).

## Interfaces

Code goes in `src/things/hair-salon-and-barber-interiors/`, Blender sources and tools in `tools/things/hair-salon-and-barber-interiors/` and exports in `public/assets/things/hair-salon-and-barber-interiors/`. The service is named `HairShops`.

### What it uses

An unknown name in `requires`, or any error thrown in `setup`, stops every feature and the start of the map. So list only features that are built, and in `setup` only register: catch each room, piece and download by itself, log it once and carry on. These are `material-library`, `damage-model`, `physics-and-ragdoll`, `audio-system`, `interaction-arbitration`, `player-activity-state`, `character-animation`, `resident-model`, `navigation`, `inventory-and-ownership`, `economy`, `save-state`, `game-clock`, `localized-text-system`, `ui-framework` and `night-light-rendering`. Import functions from asset-pipeline, performance-budget and capture-harness, which offer no service. `salon-and-spa-fixtures` must be merged through its milestone 3 before milestone 1 and is then added to `requires`.

|Used item|What is used|Until it exists|
|---|---|---|
|Salon and spa fixtures|`plan`, `catalogue`, `read`, `setPose`, `work`, `end`, `ready`, `clientFrame`, `subscribe`|required|
|Shop layout generator|The recipe goes in the request's `programme`. Read `current`, `station` and `validate`|The three reference rooms and the two authored rooms only|
|Commercial unit tenancy|`branch`, `atAnchor`, `find`, `hours`, `staff`, `publicView`, `audit`, `subscribe`|The dated row file of this item, read only|
|Hair and facial hair|`hairFor`, `previewHair`, `prepareEdit`, `cancelEdit`, `commitEdit`, `watchHair`|The fallback hair set below|
|Clothing layer system|Hat custody during browsing|The only headwear today is the cycle helmet (`cycles.helmet`), which comes off when the player leaves the cycle. Trial frames may stay on|
|Business hours and staffing|`BusinessHours.status` and `roster`|The hours above|
|Employers, personal service workers|A real worker through `attachWorker`|One fallback worker per open room|
|Checkout counters and tills|The terminal and drawer on the ledge and desk|Plain models, with the money going to a till account opened by actor `world`|
|Shop merchandise generator, shop stock|Bottles on registered shelves|Fixed bottles that can be broken and not bought|
|Retail shelving and displays|An alternative shelf model|This item's `product-shelf`|
|Plumbing fixtures|The hand sink and water|A sink model without water|
|Perception|Who saw the player's new look|Nothing is asked|

If the layout owner refuses the 900 mm ledge because its reception reservation is 1,800×750, use the `reception-desk` there. In the fade room it fits at v 3.65 with its front at 3 − 0.9 − 0.75 = 1.35.

**Fallback worker.** `resident-model` makes identities and no bodies. Give each branch one numeric city ID, 8,000,000,000,000 plus its row number (chosen, above every room patron's ID). Create the person with `role('hair', branch + ':staff:0', name, 'hairdresser', id)` and join them with `alias(id, person)`. Then set an entry for that ID in `crowd.guidance`. The crowd draws it, puts it in `crowd.selected` when it is among the nearest 43 (26 on mobile), and so gives it Talk, contact and blows. A bare `new Person` would have none of these. Keep the entry only while the room is in `rooms.live`, because guided people are also drawn from the street.

In a room, plan the walk with `navigation.plan` and a `profile.pace` of 1.28, with poses on `room:` + building + `:` + level, and move the ID with `navigation.guide`. That driver deletes the guidance entry when it releases the walk, so set it again in this item's next `update`. Stage S has no `Room` and so no room routes. There this item moves the entry along a straight clear line. Apply the working pose in `update`, which runs after `crowd.tick` has posed the body. Stop the work when the ID is in `encounters.active` or `flee`.

At City Style and Linden, the person behind the counter today stays where they are, and the fallback worker is an additional person. Remove the fallback in the same step in which `attachWorker` accepts a real one, and never during a cut.

**Fallback hair.** The student model keeps its hair in one skinned mesh with the body. Its recipe in `tools/models.py` marks the cap, 52 crown ovals and 42 strokes as part 4. The brows use the same colour but are part 0. A tool lists the exact triangles of that hair by range, with the model's digest, and leaves out brows and everything else. In the player's own copy of the mesh, hide those ranges and attach one of six fitted hair meshes to the `Head` bone. Never change the shared model file. Two other bodies stand in for the player: the figure in vehicles (`src/cabins.ts`) and the dish-return figure (`guest` in `src/main.ts`), which uses a street model. Give the first the committed hair too, since it uses the student model for the player. The second keeps its present head until the hair item arrives, and the audit names this gap. If the digest does not match, previews are disabled and the shop sells no cuts. Save the style and receipt here. When the hair item arrives, submit the saved style once through `prepareEdit` and `commitEdit` with its receipt, then delete the fallback record and stop hiding triangles.

### What it provides

- `recipe(tier, floor)` returns stations, basins, benches, shelves, pay point, price list and removal order. It is a pure function.
- `atUnit(unit)` returns the branch, tier, evidence, placed pieces and unmet pieces.
- `menu(branch, person)` returns rows with style, price, reason and current state.
- `request(branch, person, style, chair)` starts a visit for a resident without the camera or list. `cancel(visit, cause)` ends it.
- `attachWorker(branch, provider)` replaces the fallback worker and returns a removal.
- `registerService(owner, rows)` adds services such as dye. The owner supplies the check and the commit for its rows.
- `waiting(branch)` returns the bench places in order of arrival.
- `audit(city)` returns one record for each mapped row.
- `subscribe(filter, listener)` sends `ready`, `seated`, `previewed`, `picked`, `cutStarted`, `cutEnded`, `paid`, `lookCommitted`, `refunded`, `left`, `swept`, `broken` and `removed`. Each is sent once, after the change is final.

A finished cut sends `seated`, `picked`, `cutStarted`, `cutEnded`, `paid`, `lookCommitted` in that order. A cut that is left early sends `seated`, `picked`, `cutStarted`, `cutEnded` with cause `left`, then `left`. A refused payment sends `cutEnded` and no `paid`. A failed commit sends `paid`, then `refunded`.

### Who decides

The fixtures item decides who holds a chair and when work ends. Economy decides whether the price was paid. The hair item owns the hair and its history once it exists. This item decides the range, the price, the time of the commit and where the furniture stands.

The fixtures spec lets `haircuts-tattoos-and-beards` react to `workEnded` with fraction 1. For work started by `HairShops`, this item alone commits the hair. That later item must ignore those tokens and listen to `lookCommitted`, so no cut is applied twice.

### Hooks for later items

- **job-hairdresser** gets the client, style, chair and tools from `request` and supplies its own result in place of the timed cut. It commits an imperfect cut itself.
- **personal-service-workers** uses `attachWorker`, `request` and `waiting` for appointments, regulars and quiet stretches.
- **haircuts-tattoos-and-beards** uses `registerService` and `lookCommitted` for dye, growth, and what witnesses and police describe.
- **reviews-and-ratings** and shop service items can use `cutEnded`, `paid` and `left`.

### Existing code

|Code today|Decision|
|---|---|
|`salon` in `src/city-icon-service.ts`|Kept. The counter, lights, three waiting chairs, pole and patrons stay. This item adds pieces through the `rooms.rendered` callback|
|`studio` in `src/city-linden.ts`|Kept in the same way, with its four waiting chairs, counter, register, plant and pole|
|`stylingStation`, `barberChair`|Owned by the fixtures item, which replaces their look|
|`barberPole`, `chairs`, `wall`, `service`|Unchanged|
|`salon` in `src/shops-west.ts`|A nail shop. Beauty, nail and spa interiors owns it|
|`src/things/map-icon-set/campus.ts`|Unchanged. Building 2100330008 keeps its barber icon|
|`src/things/localized-text-system/messages.ts`|Gains prompts, reasons and price list text in English and French|
|`src/main.ts`|Gains the `walk.hairQA` getter|
|`src/input.ts`|The wheel listener passes `deltaY` to `cam.zoom`. It gains a hook that this item sets while a list is open|
|`src/camera.ts`, `src/life.ts`|Gain the face view and its flag|

Nothing is deleted or moved. `tests/city-retail.test.mjs`, `tools/city-units.mjs`, `tools/city-marks.mjs` and `src/things/phone-network-and-numbers/v1.ts` must pass unchanged. The old damage keys are numbered in the order of creation, so the added pieces use their own keys starting with `hair:` and never call `Room.seat`, `Room.patron` or `Room.block` during the room's own build.

`rooms.rendered` runs once for each floor, after the room's own meshes are built. So the added pieces need their own meshes in `r.group` and their own barriers. Geometry shared between rooms must set `mesh.userData.shared`, or unloading one room disposes it for all. Remove the pieces through `r.cleanup`. After a restart, also go through `rooms.live` and each room's `layers`, because rooms that are already loaded are not rendered again. `damage-model` is in `requires`, so its own callback runs first and does not take these barriers for old furniture.

## Coverage

The wishlist speaks of 61 hairdressers, and the tenancy spec estimates 138. The map data of 24 December 2026 has 115: 38 in Waterloo and 77 in Kitchener. Those 115 rows are the target. When the tenancy record adds or closes a branch, the audit follows it.

|Group|Waterloo|Kitchener|Total|
|---|---:|---:|---:|
|Barber by tag or name|16|24|40|
|Barber chain|1|4|5|
|Other salon|18|41|59|
|Other chain|3|8|11|
|All|38|77|115|

A row counts as a barber when it has `hairdresser=barber`, serves men only by its tags, or has a barber's name. Its words are listed in the item's data file, and each such row is labelled `inferred`.

**Tiers.**

- `fade`: the 40 barbers that are not chains.
- `upscale`: ten rows. Voila (n2356449483, n12548507495) and Romeo (n2436285754, n8784361312) have evidence of a higher tier in the sources above. Cowboys & Angels (n10985363571), Salon Ninety5 (n12885316282), Ashby Grove (n6647114050), Element Hair (n7905492190), Coco Salon (w799269031) and Teknik Salon and Spa (n7065493164) are chosen to spread the tier over both cities and are labelled `inferred`.
- `neighbourhood`: the other 49 salons and all 16 chains, 65 in total. 40 + 10 + 65 = 115.

**Student price.** Nine fade shops lie within 1,700 m of the map centre at (−21.24, 30.51): both City Style rows, Next Cut, Headline, Tri City Styles, Super Dave's, Kingbom, Waterloo Barbershop and G&T.

**Doubtful rows.** Marlowe General (n676414537), Trade Secrets (n1136693026), Nandani Beauty Salon (n1566637211) and Dolce Bella Beauty Boutique (n1327026088) may be shops or beauty rooms. They keep their place in the count, and the audit marks them `check trade`. City Style has a second row, n11950598308, about 630 m from Phillip Street. It is marked `check branch`.

**Inside today's map.** Seven rows lie within its 1,300 m radius.

|Row|Position east, south|Building in the game|State|
|---|---|---|---|
|City Style, n12203248801|244.3, −697.0|2100330008, level 1|authored, completed by milestone 4|
|Andrew Nuri, n5366654331|653.7, −275.0|2100203001, level 2|authored, completed by milestone 4|
|Fashion Salon, n7165698681|465.1, −704.3|565144326|waits for a unit|
|City Style, n11950598308|852.4, −535.5|563363874|waits for a unit|
|Hair Plus, n11993065158|587.0, −909.5|741767829|waits for a unit|
|Next Cut, n14453770669|906.8, −790.4|438272567|waits for a unit|
|Ace Cut, n14453770670|908.8, −786.2|438272567|waits for a unit|

The last five buildings are apartment blocks without an enterable shop in the current data. They and the 108 rows outside the radius wait for tenancy units and the layout generator. The authored rows and the waiting rows are 2 + 113 = 115.

**Additions at City Style**, in room metres. The room runs from −4.37 to 4.37 across and has its rear partition at z −6.324 and its door at (−1.797, 6.958).

- A product shelf at (4.15, 5.60) facing west, between the counter's front at 5.15 and the window at 6.96. It covers z 5.25 to 5.95, so it stays 1.01 m from the window.
- A price board on the west wall at (−4.30, 4.632), centre 1,650 high, above the waiting chairs.
- One basin at (0, −4.925) with its bowl toward the rear partition. The partition's face is at −6.247 and the worker's floor ends at −5.647, and the unit runs from −5.60 to −4.25, which leaves 47 mm to spare behind it. The chairs' worker zones end at ±(2.629 − 0.759 − 0.6) = ±1.270, which leaves 1.270 − 0.339 = 0.931 m on each side. No source shows this basin, so it is labelled `assumed`.
- The range is the fade list together with the two long styles at neighbourhood prices, because the shop is both salon and barbershop.

**Additions at the Linden studio.** It runs from x −1.729 to 7.627 and from z −16.776 to its open front at −7.710.

- A product shelf at (−1.51, −13.35) facing east.
- A price board on the east wall at (7.55, −11.0). The board covers z −11.45 to −10.55 and the basin's near edge is at −12.20 + 0.339 = −11.861, so the two are 0.41 m apart.
- One basin at (6.294, −12.20) with its bowl toward the east wall, labelled `assumed`. The bowl's end is 7.568 − 0.6 = 6.968 and the foot end 5.619. The nearest chair zone ends at −15.197 + 0.759 + 0.6 = −13.838, and the basin starts at −12.539.
- The range and prices are those of the neighbourhood tier.

These two basins come on top of the fixtures item's own 34 replacements. They belong to this item's audit.

The two rooms keep their waiting chairs instead of benches. All other rooms take the recipe of their tier. The names on signs belong to the signage items, and no real logo is copied.

## Art direction

**Silhouette.** The fade shop reads as a row of heavy round chair bases against one wall. The neighbourhood salon reads as a mix of chairs, shelf and desk. The upscale salon is symmetrical, with an empty centre and two basins at its end.

|Tier|Floor|Walls|Wood and trim|Bench|
|---|---|---|---|---|
|`fade`|grey vinyl plank #6E6A66|white #ECEAE5 with one charcoal wall #2E3033|black steel|black vinyl #1C1C1E|
|`neighbourhood`|pale tile #CFC9BF|warm white #F1ECE2|light oak #C6A577|tan vinyl #A67C52|
|`upscale`|honed stone tile #B9B2A8|soft grey green #A9B0A6|walnut #5B4030 and brass #B08D57|cream vinyl #E6E2DA|

Colours are chosen. Use the families `plastics`, `metals`, `wood`, `glass` and `fabric` from the material library, and register finishes with `registerFinish`.

**Wear.** Bench fronts are creased, the floor is dull in front of chairs, and the ledge has scratches at the card terminal. Use the library's groups of 20% clean, 65% used and 15% worn for the first two tiers. Upscale uses 60%, 38% and 2% (chosen).

**Text.** Price lists are real text through the localized text system, in English with French where the player chose it. A board has a heading with 50 mm capitals and up to eight rows with 28 mm capitals, 90 mm apart. Heading and rows take 150 + 8×90 = 870 of 1,200 mm. The frame uses 18 mm capitals 60 mm apart, 100 + 8×60 = 580 of 840 mm. Bottles carry invented names and plain labels with 6 mm capitals or larger. No real brand, logo or shop slogan appears.

**Sound.** Use original recordings of clippers, scissors, cape, brush, bench and broom. The fixtures item owns the dryer and water. At most four loops play in one shop. Clippers are heard to 8 m.

**Budgets**

|Piece|Full|Middle|Far|
|---|---:|---:|---:|
|`salon-bench`|900|300|80|
|`product-shelf` with 80 bottles|5,200|1,300|120|
|`pay-ledge` or `reception-desk`|1,200|400|80|
|price list|40|40|40|
|`cape`|800|300|80|
|fallback hair, one style|4,000|1,200|400|

A bottle has 60 triangles, so a shelf has 400 + 80×60 = 5,200. The worst room is upscale: three shelves, two benches, one desk, one frame and one cape make 15,600 + 1,800 + 1,200 + 40 + 800 = 19,440 triangles. The limit is 20,000 without hair and people. Draw calls are at most 6: furniture, bottles, text, cape, clippings and glass. Clippings are 72 tufts per chair with 4 triangles. Eight full chairs add 8×72×4 = 2,304 triangles, with a separate limit of 2,500.

Textures are one 1,024² BC7 colour atlas for bottles and furniture with mipmaps (1.40 MB), one 512² BC7 normal map (0.35 MB) and one 900×1,200 single-channel text image with mipmaps (1.44 MB). The sum is 3.19 MB, with a limit of 4 MB. The atlas has an 8×8 grid of 128 px cells. 48 cells hold labels and 16 hold furniture. On a phone build use ASTC 4×4, which has the same size. The item may use 0.3 ms of update time per frame on a laptop and 0.6 ms on a phone. The limits for calls, triangles, memory and time are chosen, and nothing here has been measured. Before milestone 1 the builder records today's draw calls, triangles and frame time in both existing shops and on the empty stage.

**Distance.** Change the level only when the largest shape error is below 0.5 px at the current resolution. Rooms seen through the window from the street keep the same pieces, colours and price list position. Clippings may be left out when a tuft is smaller than 0.5 px.

Render each model beside the approved chair from the fixtures item, and use the approved adult from the art reference set beside the hair.

## Milestones

```json
[
  {"title":"Furnish a student barbershop","goal":"Deliver the bench, shelf, pay ledge, price board and tier recipe, and build the complete fade reference room on the test stage with four working chairs and one basin."},
  {"title":"Try styles on in the chair","goal":"Deliver the seated visit with the style list, face view, live preview of six fitted hair styles on the student model, prices with reasons, and leaving at any moment with the old hair."},
  {"title":"Get the cut and keep it","goal":"Deliver the worker, the timed cut and wash, clippings, one payment with one hair commit, refunds, and a look that survives a crash or reload."},
  {"title":"Complete City Style and the Linden studio","goal":"Add shelf, price board, basin, worker and visits to both existing shops without moving any present seat, patron, counter or pole."},
  {"title":"Build the neighbourhood and upscale salons","goal":"Deliver the other two tiers with desk, framed menu, extensions, finishes, light and ranges, and show that recipes shrink correctly in small units."},
  {"title":"Break, fail and recover","goal":"Give every added piece damage, handle lost power, water, worker, models and restarts, and leave no charge or duplicate behind."},
  {"title":"Cover every hairdresser in both cities","goal":"Publish recipes, tiers and hooks for all 115 mapped rows, report each row with its evidence and state, and meet the distance, laptop and phone budgets."}
]
```

## Acceptance checks

None of these checks has been run. Room poses were calculated from the room code and block data, and results from the rules above. The first builder confirms each setup.

**Tools.** Milestone 1 delivers `node tools/things/hair-salon-and-barber-interiors/check.mjs N OUT` for milestone N and output folder OUT. It also delivers `walk.hairQA`, only on localhost with `?qa`. Its calls are `room(tier, options)`, `actor(pose)`, `press(key, ms)`, `release(key, ms)`, `wheel(notches, ms)`, `advanceTo(ms)`, `money(cash, bank)`, `hair(style)`, `worker(pose or null)`, `supply(kind, value)`, `damage(piece, points)`, `failAsset(name)`, `failCommit(value)`, `crashAfter(step)`, `detail(level)`, `recipe(tier, floor)`, `audit(city)`, `events()`, `snapshot()` and `dispose()`. Calls for features of a later milestone return `not built`. The one exception is `worker(pose)`: before milestone 3 it places a standing test worker that counts as ready but does no work, so that milestone 2 can offer its list. `options` forces every drawn choice, and the default is the `used` wear group and the first variant.

- `money(cash, bank)`: accounts cannot be opened twice or overwritten. It opens a test clearing account by actor `world` and posts balanced transfers until the purse and chequing hold these amounts.
- `wheel(notches, ms)` sends one wheel event of 100 px for each notch.
- `crashAfter(step)` drops all later work and blocks every later save, including the one on `pagehide`. Without this a reload would save normally and test no crash.
- `room` builds pieces on Stage S that vanish on reload and stop. After a reload, build the room again before looking at it. Committed hair and Economy records remain.

**Common setup.** Use headless Chrome with Metal on Ralph at 960×540 pixels, scale 1, empty storage and muted output. Wait for `window.walk`, `body.ready`, zero opacity on `#loading` and `walk.things.ready`. Call `walk.clockQA.pin(Date.parse('2026-06-16T16:00:00Z'), 'Clear')`, which is Tuesday noon in Waterloo. Call `walk.freeze()` and `await walk.go(17.65, 66.70, 2.45, 0.38)`, and stop if it returns false. Advance with `walk.step(0.01)`. Wait for the `ready` event of the room before the first input. Repeat the setup after a reload or `walk.things.stop()`.

**Stage.** `room(tier)` calls the fixtures item's `stage('salon')` and builds one reference room with its origin at the stage's centre, 17.65 m east and 66.70 m south, floor at 65.6905 m. Positions are (u, v). Yaw 0 faces north. "Player view" is the normal chase camera with pitch 0.30. "Wide view" is a separate 55° camera that `hairQA` draws. The views of the capture harness always use 56°, so do not compare the two. The stage is outdoors with no `Room`: indoor camera, light, sound and navigation rules do not apply there, and `room` supplies its own lights.

|Room|Wide camera (u, height, v)|Target|
|---|---|---|
|fade|(2.6, 2.6, 4.7)|(−1.2, 0.9, −2.0)|
|neighbourhood|(3.0, 2.6, 4.7)|(−1.2, 0.9, −2.0)|
|upscale|(0, 2.6, 6.7)|(0, 0.9, −4.0)|

**Existing rooms.** `walk.go` cannot choose a level. Go to the position first, then call `walk.rooms.enter(walk.rooms.load(layout, level))` with the layout found in `walk.plan.layouts` by building ID, and place the player with `actor`. Positions are east, height and south in metres.

|Name|Player|Yaw|Wide camera|Target|
|---|---|---:|---|---|
|City Style entrance, 2100330008 level 1|(228.904, 8.230, −698.851)|−1.0711|(228.928, 10.630, −698.181)|(237.003, 9.130, −702.588)|
|City Style chair|(232.019, 8.230, −701.235)|0.499|same|same|
|City Style shelf|(230.757, 8.230, −695.874)|−2.6425|same|same|
|City Style basin|(236.652, 8.230, −702.397)|−1.0715|same|same|
|Linden studio, 2100203001 level 2|(655.597, 12.303, −266.778)|−2.4686|(655.123, 14.703, −273.177)|(656.953, 13.203, −266.068)|
|Linden price board|(653.661, 12.303, −267.792)|2.0085|same|same|

**Tolerances.** Times are within 10 ms, positions within 5 mm, angles within 0.01 rad. Money, counts and event orders are exact.

1. Milestone 1, player view. Build the fade room and stand at (0, 4.2) with yaw 0. Expect four barber chairs on the left, two benches on the right and the basin at the back. The board and the ledge are about 80° to the side and outside this view. Turn to yaw 1.57 and expect the price board on the west wall, then to yaw −1.57 and expect the ledge. The board must be readable in a detail capture from 2.0 m, with a skin fade at $40.00.
2. Milestone 1, wide view. Capture the fade room from its wide camera. Expect 4 stations, 4 chairs, 1 basin, 2 benches, 1 shelf with 80 bottles, 1 ledge and 1 board at the listed centres. `snapshot()` must report a narrowest main route of −0.461 to 1.051 = 1.512 m.
3. Milestone 1, edge case, bench and walls. Stand at (1.9, −0.6) facing east and press E at 0 ms. Expect seat contact at the approach time plus 250 ms and the body on the pad within 5 mm. Press W at 2,000 ms and expect a standing player 350 ms later. Then run into the bench at 3.5 m/s and expect no movement of the bench and no overlap above 5 mm.
4. Milestone 1, recipe numbers. Call `recipe` for a fade shop with 14, 60 and 180 m². Expect 1, 4 and 12 stations and 1, 2 and 6 benches, because ceil(1.5÷3) = 1, ceil(6÷3) = 2 and ceil(18÷3) = 6. Expect one basin each time.
5. Milestone 2, player view, browsing. In the fade room set `hair('original')`, `money(4500, 0)` and the worker at the chair at (−1.82, 1.2). Stand at the chair and press E at 0 ms. Expect contact at 550 ms, the list at 750 ms and the face view at 1,150 ms, 1.35 m from the head with the whole body visible. The first row, `buzz-3`, is highlighted. Turn the wheel one notch at 2,000, 2,200 and 2,400 ms. `skin-fade`, `crop` and `side-part` must each show within 100 ms. The list must hold `buzz-3` 2,600, `skin-fade` 4,000, `crop` 2,599 and `side-part` 2,599 with the student price on.
6. Milestone 2, wide view. Show all six styles and the original on the seated player, one capture each from 1.35 m in front, beside and behind. No skin may show through hair above the hairline, no old hair may remain, and brows must be unchanged.
7. Milestone 2, edge cases, leaving. Sit as in check 5 and leave `buzz-3` highlighted. Press W at 3,000 ms. Expect the original hair in the next frame, a standing player at 3,350 ms, unchanged money and the events `seated`, `previewed`, `left`. Repeat with E and with Space. Call `failAsset('crop')` and expect the row `Unavailable`, the last complete hair and three working rows. Set `money(0, 0)` and expect `Not enough money` on every row.
8. Milestone 2, edge case, reasons. Set `hair('buzz-3')`. Expect `You already have this` for `buzz-3` and `Needs extensions` for the other three, because each is more than 2 mm longer at the top.
9. Milestone 3, player view, the cut. Sit as in check 5 with `money(4500, 0)`, turn the wheel one notch at 2,000 ms to reach `skin-fade` and click at 3,000 ms. The worker is at the chair, so expect a closed cape at 3,600 ms, falling hair from 4,000 ms and the new hair at 9,000 ms. Expect cash of 4,500 − 4,000 = 500, tax of 460 and one receipt. The list must be ready at 9,500 ms. Expect the events `picked`, `cutStarted`, `cutEnded`, `paid`, `lookCommitted` once each in that order.
10. Milestone 3, wide view. Record check 9 from the fade room's wide camera. The worker's hands must stay within 60 mm of the head from 5,400 to 6,000 ms of the cut, no hand may pass through the head, and 24 tufts must lie within 450 mm of the chair centre afterwards.
11. Milestone 3, edge cases, leaving a cut. Pick `skin-fade` as in check 9 and press W at 8,990 ms. Expect the original hair, cash of 4,500 and the cause `left`. Repeat on a fresh setup with W at 9,010 ms and expect the fade and cash of 500. Click at 4,000 ms during a cut and expect no second cut.
12. Milestone 3, edge cases, crash and refund. Do the cut of check 9 from empty storage for each step. Use `crashAfter` with `pending`, `settle` and `commit`, reload each time and repeat the common setup. Expect the old hair with 4,500, then the new hair with 500, then the new hair with 500, and one payment receipt at most. Set `failCommit(true)` and expect `paid`, `refunded`, the old hair and 4,500. Repeat that with `crashAfter('refund')`, before the pending record is cleared, and reload. Expect the old hair, 4,500 and one refund receipt.
13. Milestone 3, persistence. Finish a cut, await `walk.things.flush()`, and reload. Repeat the common setup, but pin `Date.parse('2026-07-07T16:00:00Z')`, which is 21 days later. A pin does not survive a reload. Expect the same style on the player on the court, inside City Style after `rooms.enter`, and on the driver after the player gets into a car. Salon mirrors show no reflection today, so none is checked.
14. Milestone 3, player view, washing. Set `money(4500, 0)`, sit at the fade room's basin with the worker present and click Wash at 2,000 ms. Expect water from 2,500 to 6,000 ms, 3.5×8.35÷60 = 0.49 L, and 1,000 cents less at 7,000 ms. The style must not change.
15. Milestone 3, edge case, worker distance. In the fade room use the chair at (−1.82, −3.9). Put the worker 6.4 m south of its worker point on the straight clear line along the room, sit, and pick as soon as the list shows. Expect the cut to start 6.4÷1.28 = 5.0 s after the worker sets off. Set `worker(null)` after the pick and expect `unavailable` 15 s later with no charge.
16. Milestone 4, player view. Enter City Style at the entrance pose. Expect the two runs of chairs, eight in all. Turn left to yaw 0.171 and expect the board over the waiting chairs. Go to the shelf pose and expect the shelf with 80 bottles 1.09 m ahead. Go to the basin pose and expect the basin ahead with 0.931 m of floor on each side.
17. Milestone 4, wide view. Capture both rooms from their wide cameras before and after this milestone. Use capture harness cases with `seed` 421, `when` `2026-06-16T12:00:00-04:00` and `sky` `Clear`, and the wide poses as `cameras`, which the harness draws at 56° both times. The case field `level` is `"1"` for City Style and `"2"` for Linden. All present seats, patrons, counters, waiting chairs, plants and both poles must keep their places within 1 mm. City Style must keep 7 free chairs and Linden 3. The only additions are a shelf, a board, a basin and a worker in each room.
18. Milestone 4, player view, a real visit. At the City Style chair pose with `hair('original')` and `money(4500, 0)`, sit and pick `crop`. Expect a price of 2,599, cash of 4,500 − 2,600 = 1,900 and the crop. Walk out to the street and expect the crop there.
19. Milestone 4, edge cases. Pin 2026-06-17T00:00:00Z, which is Tuesday 20:00, and sit at City Style. Expect no list, because the shop closes at 20:00. Pin one minute earlier and expect the list. Run `tests/city-retail.test.mjs` and expect it to pass unchanged. Start the barber pole and expect it to turn.
20. Milestone 5, player view. Build the upscale room and stand at (0, 6.2) with yaw 0. Expect an open middle, four stations on each side, and two basins at the end. Turn to yaw −1.1 and expect the desk on the right. Set `money(0, 60000)` and `hair('original')`, sit and pick `long-layers`. Expect 8,000 + 45,000 = 53,000 from the bank, tax of 6,097 and long hair.
21. Milestone 5, wide view. Capture the neighbourhood and upscale rooms. Expect 4 stations, 1 basin, 1 bench and 2 shelves, then 8 stations, 2 basins, 2 benches and 3 shelves. The clear middle of the upscale room must measure 3.922 m between worker zones.
22. Milestone 5, edge cases. Build an upscale recipe in a room of 3.6×5.0 m. Its floor is 18 m², so it starts with one station. The station and its worker zone take 2.539 m of the 3.6 m width, which leaves 1.061 m, less than the 1.2 m route. Expect the state `too small` with no pieces. Set `hair('buzz-3')` and pick `bob` in the neighbourhood room. Expect 5,950 + 18,000 = 23,950.
23. Milestone 6, player view, damage. In the fade room stand 0.8 m in front of the shelf and set its condition to one point. Punch it once. Expect at most 12 loose bottles, empty boards and no bottle inside a wall or person. Punch the board until it falls and expect the same prices in the list.
24. Milestone 6, wide view, failures. Start a clipper cut and set the power to false at 2,000 ms. Expect the work to end, the old hair and no charge. Pick `side-part` and expect a finished cut. Set the water to false and expect `No water` at the basin.
25. Milestone 6, edge cases, restart. Call `failAsset('product-shelf')`, build the fade room and expect every other piece, one message and `walk.things.ready` still true. Clear the failure. Start a cut, call `walk.things.stop()` at 3,000 ms and expect the old hair and no charge. Then `await walk.things.restart()`, build again and expect one of each piece and one worker.
26. Milestone 7, audit. Call `audit` for both cities. Expect 38 + 77 = 115 rows and 40 fade, 65 neighbourhood and 10 upscale. Expect two authored rows, and every other row either placed or waiting with the building or unit it needs. Four rows must say `check trade` and one `check branch`. If tenancy has newer rows, compare against its revision and list the difference.
27. Milestone 7, player view, distance. From (0, 8.0), outside the window of the upscale room, capture the room at full detail and at the level chosen by the game, from the same pose. Repeat from (0, 11.5). At least 99.5% of pixels must differ by at most 8 of 255 in each channel, and no changed area may be wider than 2 px (chosen, because simpler edges change single edge pixels fully). Hold the player, light and people still.
28. Milestone 7, wide view, budget. In the upscale room with eight seated residents and full clippings, warm up for 5 s and record 600 frames. Take draw calls and triangles from `renderer.info` with this item's pieces shown and hidden. Expect a difference of at most 6 calls and 20,000 + 2,500 triangles. The item's own update timer, measured with `performance.now()` over 100 updates at a time, must average at most 0.3 ms, and its textures must take at most 4 MB. Report the phone build's figures under the browser's phone emulation as an estimate.
29. Milestone 7, edge case, hooks. Attach a test worker during a cut and expect the fallback to finish the cut and leave once. Register a test service row and expect it in the list. Send a `request` for a resident and expect the same event order as in check 9, without the list or camera. Send `lookCommitted` for the same visit twice through the commit and expect one change of hair.

## Out of scope

- Chairs, stations, basins, tools and their motion: salon-and-spa-fixtures.
- The complete range of hair, textures, beards and wetness: hair-and-facial-hair.
- Dye, beard and hair growth, tattoos, piercings and what witnesses describe: haircuts-tattoos-and-beards.
- Cutting hair as the player's job, and bad cuts: job-hairdresser.
- Appointments, regulars, talk and working days of barbers: personal-service-workers.
- Nail, spa and tattoo rooms: beauty-nail-and-spa-interiors.
- Hairdressers in homes: home-business-occupations.
- Buying or stealing bottles: shop-stock-and-assortment and shop-merchandise-generator.
- Tills, card terminals and robbing them: checkout-counters-and-tills and crime-store-robbery.
- Shop fronts, outside signs and the outside barber pole: storefront-kit and business-signage-family.
- Unit outlines and the choice of tenants: shop-layout-generator and commercial-unit-tenancy.
- True mirror images: later reflection work.
