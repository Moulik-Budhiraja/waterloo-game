# Convenience store interiors

## Summary

This item equips every convenience store in Waterloo and Kitchener so that it reads and works like an Ontario corner store. It chooses how many drink doors and aisles a store of a given size gets, and hands that request to the shared layout, shelving, cooler and checkout systems. It builds the equipment those systems do not have: a covered tobacco wall, a lottery station, a slush machine with real contents, a roller grill, a coffee brewer, a magazine rack and a bell on the door. It also sets the late-night routine and gives the robbery system a clerk position, clear sight lines, camera mounts and a height strip. Sales, stock, refrigeration, tickets, age rules and the robbery itself stay with their own items. The existing surveyed rooms keep their walls, counters and shelves.

## References

I read these sources on 24 December 2026 unless a line says otherwise. I could not play video on this computer, so this spec cites no footage timings. Each timing below comes from existing game code, from arithmetic, or is marked chosen.

- [Ontario's Smoke-Free Ontario Act guide for retailers](https://eohu.ca/files/resources/sfoa-2017-guide-for-retailers-en-2024-08-19.pdf), copy dated 19 August 2024. Tobacco must be hidden until the sale. It allows overhead containers that only the clerk can see into, drawers under the counter, and top-hinged covers that fall shut by gravity, at most 30.5 cm high and 61 cm long, opened one at a time. It rejects garage-door covers, large cupboard doors, flip-down covers, sliding doors and curtains. Outside tags are black on white, at most 5 × 2.5 cm and 14 point, with no logo, colour or price. Age signs are 18 cm high by 35 cm wide and identification signs 9 × 18 cm. Nobody under 19 may buy, and staff ask for identification from anyone who looks under 25. Take the flap shape, tags and signs exactly.
- [OLG's Retailer Policy Manual](https://about.olg.ca/wp-content/uploads/2022/06/Retailer-Policy-Manual-June-21-2022.pdf), effective 8 June 2022. The lottery set has a printer, ticket checker, customer display, jackpot sign and barcode reader, with playstands and ticket displays as fixtures. Buyers must be 18. The customer display must stay readily visible and nothing may cover the equipment. It gives no dimensions, so the sizes below are chosen.
- [AGCO's convenience store guide](https://www.agco.ca/en/alcohol/guides/convenience-store-licence-obligation-guide/section-2-regulatory-requirements). Alcohol sells from 07:00 to 23:00. Outside those hours the store must stop customers getting it, for example by locking the refrigerators. Take the locked alcohol doors at night.
- [Halton Police's commercial robbery advice](https://www.haltonpolice.ca/community-resources/safety-tips/commercial-robbery/). Keep the register visible from outside, move displays that block sight lines, light the store well, use a drop safe, put height markers by the exit, and point cameras at the cash area and doors. Take the open view of the counter and the height strip.
- [BUNN's ULTRA-2](https://commercial.bunn.com/34000.0700) slush machine is 810 mm high, 406 mm wide and 622 mm deep, with two lit 11.4 L hoppers and a pull handle. Use its hopper volume and depth.
- [Star's roller grill sheet](https://files.middleby.com/specsheets/Star_NonDrawer_Series_RollerGrill_SpecSheet_1.pdf) gives a 30-hot-dog unit 603 mm wide, 318 mm high and 524 mm deep, with rollers that turn through 360 degrees. Use that envelope.
- [A tiered magazine rack](https://www.siretail.com/eshop/tiered-magazine-rack.html) comes 600, 914 or 1200 mm wide with 100 mm of depth per level and one to five tiers. Use 914 mm and four tiers.
- [Bevin's shopkeeper's bell](https://bevinbells.com/products/shopkeeper-s-bell) hangs on a curved spring-steel bracket above the door. The maker describes steel as louder and sharper and brass as softer. Use brass.
- [Circle K at 366 Victoria Street North, Kitchener](https://www.circlek.com/store-locator/CA/kitchener/366-victoria-street-north/0801729) lists lottery, alcohol, coffee and a roller grill. This is local evidence for the full equipment set at a chain and fuel store.
- [A listing for In and Out Convenience, 239 Albert Street, Waterloo](https://in-and-out-convenience-vape-store-waterloo.wheree.com/), undated, shows closing times of 24:00 most days and 01:00 on Friday and Saturday nights, and mentions tobacco, vapes, coffee and doughnuts. Treat it as weak evidence that better sources can replace.
- [Armed robbery in GTA V](https://www.grandtheftwiki.com/Armed_Robbery_in_GTA_V) describes a clerk who bags the cash from the registers and may run or draw a shotgun on a repeat visit. Provide a room where all of those outcomes are readable. The crime item decides them.
- [OpenStreetMap through Overpass](https://overpass-api.de/api/interpreter), read 24 December 2026 at 10:27 to 10:29 UTC, returned 35 convenience stores inside Waterloo and 107 inside Kitchener, 142 in total. Of these, 13 are tagged open all day and night. It does not contain In and Out or Lester Convenience, so it cannot be the only list.
- In the project I read [the shop rooms](../../src/shops-back.ts), [In and Out](../../src/city-albert-rooms.ts), [Shell Select and Petro-Canada](../../src/city-retail-rooms.ts), [the plaza fronts](../../src/shops-front.ts) and the exterior door code. I measured the positions below by building the room data in Node. I did not see them rendered.

## Player experience

I pull the door and a brass bell jumps on its spring. The clerk looks up. Bright white light, a wall of drinks humming at the back, chips down the first aisle, candy where I will stand to pay. Behind the clerk is a blank wall of small grey flaps with plain black tags. I know what is behind them and I cannot see any of it.

I hold a cup under the blue slush, press E and watch it fill. I can stop halfway. The level in the hopper drops a little. A hot dog that has been turning for three hours looks darker and more wrinkled than the one beside it. I take it to the till with my chips and pay for the lot. A man scratches a ticket at the little stand by the window. At 02:00 the same shop has one clerk, fewer hot dogs, locked beer doors and nobody in the aisles, and I can see the counter clearly from the dark sidewalk.

If I ease the door open slowly the bell stays quiet. If I go behind the counter I can lift a flap myself, and the clerk will have something to say about it. If I shoot the slush machine, it empties onto the floor.

It fails if the store feels like shelves around an empty box, if a flap stands open by itself, if a machine gives something from nothing, if the bell rings with no door moving, or if a poster or prop hides the clerk from the entrance.

## Behaviour and numbers

Lengths are millimetres unless written otherwise. Room positions are (u, v) in metres in the room's own frame, where +v points to the front door. Times are real seconds unless they say game minutes. "Chosen" marks a design decision with its reason.

### Store programme

S is the sales floor in square metres after back rooms are removed.

| Class | S | Drink doors | Double gondolas | Till |
|---|---|---|---|---|
| Kiosk | under 40 | 2 | 0, wall shelves only | compact 1200 × 950 × 600 |
| Small | 40 to under 75 | formula | formula | straight 1800 × 950 × 750 |
| Medium | 75 to under 140 | formula | formula | straight 1800 × 950 × 750 |
| Large | 140 and up | formula | formula | pair, 3600 total |

The class limits are chosen to separate today's sales floors. Measured in Node from the room outline in front of each back partition, they are 55.5, 78.0, 83.0, 92.5, 149.5 and 198.3 m². The rooms themselves are larger, 57 to 287 m², because five of the six keep a closed strip behind that partition.

- Drink doors = clamp(floor(S / 12), 3, 12), then at most floor((wall length in m − 0.20) / 0.686). One door per 12 m² is chosen because it makes the cooler fill most of the back wall of a typical store. At 40 m² it gives 3, at 78 m² 6, and at 144 m² and above 12. A wall too short for two doors gets one, and a wall under 0.886 m gets none and reports the shortage.
- Double gondolas = min(16, floor(S / 16)), and only as many as ShopLayouts can place. One per 16 m² is chosen because it leaves room for 1.20 m aisles. At 40 m² it gives 2, at 78 m² 4 and at 256 m² and above 16. The shared double gondola is 1800 × 1700 × 900, so keep it out of the sight area in rule 3 below or ask RetailDisplays for a 1500 variant.
- One glazed ice cream chest goes in when S is at least 75 and its 3.90 × 3.20 m working area fits. Below that, ice cream uses one upright freezer door beside the drinks when S is at least 40. Both limits are chosen to keep small floors clear.
- Ask Checkouts for one impulse rack per till. A row holds at most four gondolas, 7.20 m, before a 1.20 m cross aisle. Four is chosen so a shopper always has a nearby way out.

Place things in this order, which is chosen to match the want line and the police advice:

1. The till goes toward the exit. The clerk must see the door, and a line from 1.55 m high just inside the door to the counter front at 1.10 m must be clear.
2. Drink doors go on the back wall, so shoppers cross the store.
3. Gondolas point their aisles at the counter. No unit taller than 1500 stands between the clerk and the middle of an aisle entrance.
4. Chips take the first aisle from the door. Candy and gum take the counter's impulse rack and the nearest gondola end. Groceries and household goods take the far aisle.
5. Magazines go by the front window, at most 1500 high.
6. Food and drink machines go on one counter where the clerk can see the customer's hands.

Do not add a convex mirror. The renderer cannot show people in it at this cost, and a mirror that omits a thief would mislead the player.

### Covered tobacco

| Form | Size, w × h × d | Covers | Use |
|---|---|---|---|
| Back-bar | 1829 × 2032 × 457 | 3 columns × 5 rows = 15, over a locked base 507 high | Any clerk side with at least 0.90 m clear behind the till |
| Overhead | 1829 × 640 × 457, underside at 2.00 m | 3 columns × 2 rows = 6, opening on the clerk side | Over a counter when a back-bar would block an aisle |

These outer sizes are chosen from common shop racks. Each cover is 600 wide × 300 high in a 609.6 × 305 opening, inside the legal limit of 610 × 305. The back-bar's rows start at 507, 812, 1117, 1422 and 1727 mm. The two overhead rows start at 2000 and 2305 mm and end at 2610, which leaves 30 mm for the top panel.

- A cover hinges at its top edge. The clerk reaches for 0.20 s, opens it to 80 degrees in 0.25 s, takes one pack in 0.30 s and lets go. It falls shut in 0.30 s. All but the last are chosen for a quick practised move. A free 0.305 m plate has a period of 2π√(2 × 0.305 / (3 × 9.81)) = 0.905 s, so a fall from 80 degrees takes about 0.905 / 4 × 1.14 = 0.258 s. Rounding up to 0.30 s allows for hinge friction.
- Only one cover per store can be open. A second request waits until the first is shut. A cover cannot be propped open. If a hand or body blocks it, it rests on the obstacle and closes when that leaves.
- Packs are visible only through the open cover. The closed covers, sides, back and top are opaque in every view. The back-bar has a finished back because some stand free.
- Tags are 50 × 25, black on white, 14 point, with a generic original line name. No price or logo appears outside.
- Put one 350 × 180 age sign and one 180 × 90 identification sign where the customer faces the counter. Their wording belongs to the localized text system.
- Vapes use the same covers and signs in the lowest back-bar row, or the left overhead column.
- The clerk opens a cover only after `alcohol-cannabis-and-age-rules` clears the buyer. That item is not built, so there is no tobacco or vape sale today.
- A clerk must stand within reach of the cover. University's clerk stands at (0.406, 4.205), 1.127 m from the left column's top handle but 1.201 m from its pack, just past the 1.20 m reach. The clerk therefore steps to face the column first. Nothing in the game moves a counter clerk by task today. Milestone 1 delivers `staff.go(id, stance)`, built on `Crowd.guidance`, which navigation already uses. A guided clerk is drawn as a walker, so the hook must keep the same resident ID and return the clerk to `counter` on arrival.
- Anyone who can physically reach a cover can lift it with E. Inside a staffed store this is reported as `cover-opened` with the actor. Taking a pack is an ordinary unpaid removal through ShopStock. Until ShopStock exists the cover opens and the packs offer no action.

### Lottery station

All sizes are chosen to suit an 1800 counter, because the operator publishes none.

- Terminal 350 × 400 × 450 on the clerk's side. Customer display 250 × 180, facing the buyer, with its centre 1250 above the floor. Ticket checker 120 × 180 × 90 at the counter's customer edge.
- A clear ticket panel 720 × 300 × 60 has 12 bins, six across and two deep. It sits flush in a new counter and rests on top of an existing one.
- A playstand 610 × 460 × 1100 stands by the window with two pencils and a slot for used tickets.
- Reserve a clear box from the customer display to a buyer 0.80 m away. No impulse item, guard or raised cover may enter it. If something blocks it, move the other item first and refuse the station if nothing can move.
- Use original game names. Change University Convenience's window words from "LOTTO", "6/49" and "MAX" to "LOTTERY", "DRAWS" and "TICKETS", and replace the "649" display at Flock Stop with "DRAWS". The direction page forbids recognisable brand content.
- `lottery-and-gambling` issues, checks and pays tickets. Until it exists the display shows "ASK AT COUNTER", bins look stocked, and no ticket action appears.

### Slush machine

The existing In and Out machine has three hoppers and a cup animation that costs nothing and gives nothing. Keep its shape, paddles and paddle speeds. Replace its action.

- Each hopper holds 11.4 L. A cup holds 473 mL, a common 16 oz size, so a full hopper fills floor(11,400 / 473) = 24 cups.
- Flow is 320 mL/s. The current stream shows for 1.594 − 0.120 = 1.474 s, and 473 / 1.474 = 321.
- Today one E action serves the whole machine and pours from the middle, blue nozzle only. The new action has one target per nozzle at u 4.742 − 0.413, 4.742 and 4.742 + 0.413.
- Press E while aiming at a nozzle. The hand and cup take 0.20 s to arrive (chosen, to match Checkouts' 0.19 s reach). The pour then runs until the cup is full after 473 / 320 = 1.478 s, so 1.678 s after the press. Press E again to stop early. Moving more than 0.35 m, being hit or dropping the cup stops it at once.
- The cup lifts free 0.25 s after the flow stops (chosen, so the last drop lands). It contains exactly what was poured. Volume leaves the hopper as it enters the cup.
- Below 20 mL nothing is sold and the cup returns to the stack. This is chosen to forgive a mistaken press.
- A full or part cup costs 300 cents (chosen, a little above today's $2 drink).
- The food system counts whole portions, not millilitres. Register the slush as a new recipe of form `straw` with three portions for a full cup. A part cup has max(1, round(3 × mL / 473)) portions. The measured mL stays in this item's receipt.
- A hopper under one cup turns its lamp from white to amber and refuses new cups. The clerk refills it when it is below 1,419 mL, three cups, and nobody is waiting. The refill takes 20 s of clerk time. Both are chosen to make refills occasional and visible.
- With power off, paddles and lamp stop and no slush pours.

### Roller grill and coffee

- The grill holds 30 hot dogs and is 603 × 318 × 524. It sits on a 1050 × 750 counter 0.97 m high with a bun drawer, tongs and a sneeze guard. Rollers turn once in 6 s (chosen, slow enough to follow one hot dog).
- Raw hot dogs become ready after 30 game minutes and leave after 240 game minutes ready. Both are chosen to make age visible in one evening. Colour moves linearly from fresh to dark and wrinkles deepen over those 240 minutes.
- From 06:00 to 23:00 the clerk keeps 12 on the grill, and 6 at other hours (chosen to look busy by day and sparse at night). Refill starts at half the target.
- Press E at a ready hot dog. The hand takes tongs, places it in a bun and holds it 1.20 s after the press (chosen, long enough to see the exchange). It costs 400 cents (chosen, near today's $3 snack and $4 pizza). It needs a new recipe, because the present `snack` product is a cookie. The food system refuses a form it does not know, and its `roll` is a 190 mm wrap, so milestone 3 also adds a hot dog form.
- One actor uses the tongs at a time. A raw hot dog gives no action.
- Coffee uses the existing 1093 × 494 twin brewer and its present product, price and fill action. This item adds only the fixture record, so a second coffee product never appears.

### Magazine rack

The rack is 914 wide × 1500 high × 400 deep, four tiers of four faces with five copies each, so 4 × 4 × 5 = 80 copies. Each tier is 100 deep and shows at least the top 180 of a 275-high cover (chosen so the title is readable). Covers and titles are original. `books-media-and-paper` supplies contents and reading. ShopStock owns copies. Until both exist, copies have no action and fall as paper when the rack breaks.

### Bell

- A store with a hinged public door and no chain brand gets a brass spring bell on the inside head. A sliding door, open doorway or chain gets an electronic chime with a beam 900 above the floor (chosen, waist height).
- No shop door is bound to `ExteriorDoors` today. Only its QA fixture binds doors. The shop leaves you see are `Architecture` panels in `src/buildings.ts`, which swing open by themselves when the player comes within 3.65 m, even on the sidewalk, and never for residents. They must not drive the bell. Until a store's door is bound, ring at strength 0.35 when `Interiors.active` changes to or from that room.
- For a bound door, read it each physics step. The leaf angle is the absolute product of `arc` and `q` from `ExteriorDoors.read`. The bell rings when the angle passes 0.10 rad at 0.50 rad/s or faster. Both are chosen so a normal push rings it and a careful one does not.
- Opening strength is clamp(speed / 2.0, 0.25, 1). It is 0.25 at 0.50 rad/s and full at 2.0. Closing uses half of that, so it is always softer.
- The bell cannot ring again for 0.60 s (chosen, so a shaking door does not buzz). The spring swings for 0.90 s and stops.
- The chime plays 880 then 660 Hz, 0.18 s each, at strength 0.35, when a body crosses inward or outward. It has the same 0.60 s limit. Today only the player's crossing is known.
- Register the sound with `r` 2 and `R` 12 (chosen to cover the largest measured room from its door to its middle). The audio system's fixed law is r / max(r, d) × clamp(4 × (1 − d / R), 0, 1). It gives full gain to 2 m, 2 / 4 = 0.50 at 4 m, 0.222 at 9 m and silence at 12 m. The audio system reduces it further through walls, glass and closed doors.
- A clerk within 12 m who is awake and not serving looks at the door 0.40 s after the ring (chosen, a natural reaction). A clerk who is serving glances after the current step ends. Today a counter clerk turns the head only toward a player within 4.35 m, up to 0.65 rad, and `src/crowd.ts` has no other look target. Milestone 1 delivers `staff.look(id, point, seconds)`, which has priority over that turn while it runs and is limited to the same 0.65 rad. If the door is further round, the body turns first.
- A breached or removed door does not ring by itself. A detached bell never rings.

### Late night

Late night is 23:00 to 07:00, taken from the alcohol hours. BusinessHours decides whether the store is open. Lights stay at full strength while it is open. Alcohol doors lock at 23:00:00 and unlock at 07:00:00, using ColdCases. A door already open at 23:00 locks when it shuts, and the till refuses alcohol from 23:00 even if the bottle is in hand. One clerk works at least until 07:00. During quiet periods the clerk refills, faces shelves and wipes the food counter, and returns to the till within 5 s of a bell (chosen, so nobody waits at an empty till). Navigation's default pace is 1.33 m/s, so after the 0.40 s reaction the clerk covers 4.6 × 1.33 = 6.1 m. Quiet tasks therefore stay within 6 m of route from the till.

BusinessHours and ColdCases do not exist today. Clerks stand at the till at every hour, coolers have no locks and shops have no closing time. Until those owners exist, the 23:00 and 07:00 changes apply only to this item's own grill target. Use the game clock's `registerSchedule` for them, never `Date.now`.

### Robbery support

This item publishes facts and never decides a robbery.

- Clerk stance, customer stance, each drawer, the back room's safe, every exit, and the clear sight area.
- One alarm-button socket under the counter on the clerk's side, 750 above the floor (chosen, reachable without looking down).
- Camera mounts for the till, each public door and one more per 60 m² of S, rounded down, at 2.60 m or 0.20 m below a lower ceiling. At 55.5 m² with one door that is 1 + 1 + 0 = 2. At 149.5 m² it is 1 + 1 + 2 = 4.
- A height strip on the exit side of the door frame from 1.50 to 2.00 m in five 0.10 m bands (chosen to bracket most adults).
- At least 60 percent of the glass nearest the till stays clear between 1.30 and 2.00 m, so a person outside can see the clerk's head and hands. The value is chosen. Existing surveyed posters stay.

## States and edge cases

- **Existing room.** Authored counters, shelves, coolers and routes stay. New equipment goes only where a footprint was tested. If it does not fit, omit it and record why. Shell Select has no playstand. Its left-front corner at (−5.30, 2.05) is occupied, and the free 1.12 m between the magazine rack and the door is kept clear for people entering (chosen).
- **Service missing.** An owner that is not built hides only the action that needs it. Fixtures still appear and still block movement. No fallback grants a ticket, tobacco, alcohol or free food.
- **Startup failure.** If any feature's `setup` throws, or lists an ID that is not in the catalogue in `requires`, the host stops every feature and the map. So `setup` here must not throw for bad store data, a missing model or an unbuilt owner. Catch the fault, log it once, skip that store's fixtures and leave the authored room as it is. An error in `update` releases this feature and any feature that requires it.
- **Not enough money.** Without ShopStock, slush and hot dogs charge on pickup like today's shop points. Check funds, custody and an empty food hand before the pour or tongs begin. The player can hold one food item at a time. A refusal takes no stock and shows the existing message. With ShopStock, both are unpaid goods to settle at the till.
- **Leaving with unpaid food.** ShopStock reports it. This item adds no second theft rule.
- **Eating before paying.** The debt stays. ShopStock keeps the unpaid line after the food is gone.
- **Two people at one machine.** Each hopper nozzle takes one actor. Neighbouring nozzles work together when bodies do not overlap. The grill has one tongs reservation. The earliest accepted request wins, then the lower actor ID.
- **Overlapping actions.** The arbiter compares rank first: a continuing action, then a direct aim, then a near one. Priority only breaks a tie in rank. Checkouts plans priority 150 and actions here have 140, so the till wins when both are aimed at or both are merely near. Aiming straight at a nozzle still beats a nearby till.
- **Walls, glass and floors.** Every reach needs a clear line from shoulder to grip, at most 1.20 m, on the same floor. Nothing works through the ticket panel, sneeze guard, hopper, counter guard or window.
- **Interrupted action.** Cancel before contact changes nothing. After contact, the cup keeps its poured volume, a taken hot dog stays in hand or drops, and a cover falls shut.
- **Store closes with a customer inside.** Finish a pour or tongs move already past contact. Refuse new ones. The closing item handles the person.
- **Power cut.** Slush, grill, displays, chime and lamps stop. The spring bell, covers and doors still work. Hot dogs stop cooking but keep ageing.
- **Break-in.** Covers, machines and drawers work without a clerk. The chime rings only with power.
- **Damage.** DamageModel gives every part 100 CP and lets its material profile set how fast it is lost, so this item sets no CP totals of its own. Use profile `tempered` for the hopper, sneeze guard and display, `plastic` for the terminal, and `metal` for covers, rack and bell. Tempered loses five points per point of damage, plastic one and metal half a point, which ranks glass and electronics below steel. Check that each profile name exists, because an unknown one silently becomes masonry. Losing a cover reveals its packs, which is damage and not a display. A broken 11.4 L hopper releases its remaining volume. A full one at 4 mm deep covers 11.4 / 4 = 2.85 m², a circle of radius √(2.85 / π) = 0.952 m, clipped by walls and counters. An empty one leaves no puddle.
- **Repair.** Broken equipment stays broken for 24 game hours after the scene is released (chosen, so the player sees the result next visit). It returns empty and gets stock normally. DamageModel never repairs by itself. At the due time this item, bound with `bindOwner`, calls `beginRepair`, `advanceRepair` and then `finishRepair` with a replacement part.
- **Unload and reload.** Save hopper volumes, hot dog ages and repair times. DamageModel already saves part condition, so read it back instead of keeping a second copy. Finish or cancel live actions before unload. On return, advance ages by elapsed game time, discard expired hot dogs and refill only if a clerk was working.
- **Late load.** A `Room` has no revision number and is built anew at each load, so the `Room` object is the revision. A model that finishes loading after that object left `Interiors.live` is dropped. Stop is safe to call twice.
- **Vacant or changed store.** When tenancy changes, remove this item's fixtures with that tenancy. Never leave tobacco covers in a new café.
- **Shared premises.** Petro-Canada with Tim Hortons keeps two services and two tills. Only the Petro-Canada side gets this programme.

## Interfaces

Put code in `src/things/convenience-store-interiors/`, Blender recipes and checks in `tools/things/convenience-store-interiors/`, and models in `public/assets/things/convenience-store-interiors/`. Follow [feature modules](feature-modules.md) with `setup(ctx)`, `ctx.get`, `ctx.signal` and `ctx.onCleanup`.

List only built features in `requires`: `save-state`, `game-clock`, `interaction-arbitration`, `audio-system`, `perception`, `damage-model`, `economy`, `food-and-drink-items`, `inventory-and-ownership`, `exterior-door-family` and `navigation`. `ctx.get` throws for any ID left out of that list. Each owner in the table below marked "planned" joins later through `connect(id, provider)`, which returns a disposer and rejects an unknown ID with an error.

Install fixtures through `Interiors.rendered`, a set of callbacks run after each room is drawn. By then the room's own mesh batches are spent, so put new meshes in `room.group`, collision in `room.block`, camera blockers in `room.sight` and removal in `room.cleanup`. Also install into rooms already in `Interiors.live` at setup. The food system reads a room's product points once, so offer slush and hot dogs through the arbiter and not through `room.activity`.

Export `ConvenienceStores`:

- `programme(facts)` returns class, counts, fixture requests, evidence and omissions. The same facts always return the same result.
- `bind(room, plan, signal)` installs fixtures and resolves to an idempotent disposer. `ready(key)`, `read(key)` and `points(key, actor)` return frozen copies. A missing key returns undefined or an empty list.
- `begin(request)`, `contact(token, evidence)` and `cancel(token)` run covers, slush and the grill. Repeating a completed request returns its first receipt and changes nothing.
- `staff.go(id, stance)` and `staff.look(id, point, seconds)` move and turn a counter clerk. Both are new, need changes in `src/crowd.ts` and return false for a resident who is not drawn.
- `security(key)` returns stances, drawers, safe, alarm socket, camera mounts, exits and sight area.
- `impact(episode)`, `supply(key, powered, revision)`, `audit(city)` and `subscribe(filter, listener)`. Events are `ready`, `bell`, `cover-opened`, `cover-closed`, `poured`, `food-taken`, `food-expired`, `empty`, `refilled`, `broken`, `repaired` and `removed`. A listener that throws does not stop others.

In this table every owner is planned and none is in the code today, except `food-and-drink-items`.

| Need | Owner | If it is missing |
|---|---|---|
| Room plan and routes | [ShopLayouts](shop-layout-generator.md) | Use the tested authored positions. Generated stores wait |
| Packs and price tags | [Merchandise](shop-merchandise-generator.md) | Show fixed original packs without actions |
| Gondolas, end caps, peg walls | [RetailDisplays](retail-shelving-and-displays.md) | Keep today's shelves |
| Drink doors, freezers, alcohol locks | [ColdCases](drink-coolers-and-freezers.md) | Keep today's coolers and sell no alcohol |
| Till, drawer, reader, receipt | [Checkouts](checkout-counters-and-tills.md) | Keep today's counters and purchase points |
| Stock, prices, unpaid goods | [ShopStock](shop-stock-and-assortment.md) | Charge $3 slush and $4 hot dog on pickup through the new food order described below |
| Hours and staff | [BusinessHours](business-hours-and-staffing.md) | Use the present visitable state and one standing clerk |
| Store identity | [Tenancy](commercial-unit-tenancy.md) | Use the shop records in `campus.json` |
| Back rooms and safe | [Back-of-house rooms](back-of-house-rooms.md) | Publish no safe |
| Food in the hand, health | `food-and-drink-items`, built | It is always present. Milestone 3 adds the two recipes |
| Tobacco and vape products | `smoking-and-vaping` | No sale |
| Age, identification, alcohol hours | `alcohol-cannabis-and-age-rules` | No restricted sale |
| Tickets | `lottery-and-gambling` | No ticket action |
| Reading and magazine contents | `books-media-and-paper` | Covers only |
| Robbery, police and clerk choices | `crime-store-robbery` | Publish `security` facts with no actor |
| Cameras and alarm devices | `security-cameras`, `alarm-and-security-hardware` | Leave plain mounting plates |
| Lifted goods and reactions | `shoplifting-and-loss-prevention` | Publish `cover-opened` only |
| Fuel, prepay and washroom key | `gas-stations` | No forecourt action |

`CityState.purchase` cannot sell a slush or a hot dog. It charges the fixed price of its product type, and the food journal turns every `drink` into a $2 pop bottle and every `snack` into a $3 cookie. `supply.issue` handles only rice boxes. Milestone 3 therefore adds one method to `food-and-drink-items`, `orderRecipe(key, portions, cents, reason)`:

- It refuses in custody, with food already in hand, or with less cash than `cents`.
- It issues the registered recipe into the player's right hand through the journal's `issue` command, and posts the charge with `CityState.record(reason, -cents / 100, 'food-counter')` as the commit of that same write. If either half fails, neither remains.
- The present `commit` for food placed in the hand gives a prepared item without charging, so calling `issue` alone would be free food.
- Register both recipes in one `service.register('convenience-store-interiors', 1, rows)` call. A key already owned by another source throws.

Use the existing [door handling](door-handling.md) and [exterior door](exterior-door-family.md) services for the bell. `ExteriorDoors.read(key)` returns `q`, `arc`, `level` and `portal`. Match the door by its level and nearest public portal. When `read` returns undefined, as it does for every store today, use the change of `Interiors.active` in `src/interiors.ts` as the crossing and play the bell at strength 0.35. When both signals arrive within 0.60 s, the moving leaf wins and only one ring plays.

Use `AudioService.register`, `surface` and `observe` for sound, the interaction arbiter's interact slot for E, DamageModel for condition, and Perception for hearing. Perception accepts a new sound kind only when the event carries its own range, so send `R` 12 with the bell. Without it the event is marked invalid. Its hearing cost adds 16 m for a wall and 8 m for a door to the distance, so a clerk in a back room does not hear the bell. Hearing it gives the clerk no line to say. Gossip carries only the station shove story, so no resident retells anything that happens here.

### Code this replaces

- `slush()` in `src/city-albert-rooms.ts` keeps its body, paddles and three glass fronts. Its free `r.activity.interact` action, cup and stream retire together once the new nozzles are ready. The text key `city-albert-rooms.action.fill-a-slush-cup` stays for the new action.
- The three window words in `src/shops-front.ts` line 140 change in place, with the same boxes and colours.
- `convenience()`, `inOut()`, `convenienceRoom()`, the two `market()` rooms, `shellSelect()` and `petroCanada()` keep their seeded draws, counters, product points and names. Add fixtures after the room is built, so earlier batches do not move.
- Callers and tests to keep passing are `tests/city-retail.test.mjs`, `tests/shops*.test.mjs`, `tests/activity.mjs`, `tools/city-retail.mjs` and `tools/shop-art.mjs`. Shell Select must still have three product points and Petro-Canada with Tim Hortons four, each with at least ten reachable positions. Count new food points separately.
- Room lightmaps are not rebuilt by this item. New fixtures use their own baked contact shading. Run `npm run signs` after changing the window words, because the sign atlas (`public/assets/signs.json` and `signs.webp`) holds the old ones.
- Add the new feature to `src/things/feature-modules/catalog.ts`. The map already classes Campus and Lester Convenience as `convenience` and Shell as `gas` in `src/things/map-icon-set/campus.ts`. Leave those records alone.

Save version 1 under this module's ID through the host's `save()`, with an `accepts` that checks the fields. Each store record has its shop number, three hopper volumes in whole mL, hot dog ready times and repair instants. Reject negative volumes, more than 30 hot dogs or a volume over 11,400 mL. Never save money, tickets, stock counts or hours here.

## Coverage

The wishlist says 103 stores, the tenancy entry suggests a different total, and OpenStreetMap returned 142. These lists overlap and each has gaps. None is a quota. The milestone 6 audit builds one list and accounts for every row.

Repeat the map query with this text, then again with Kitchener:

```text
[out:json][timeout:90];area["name"="Waterloo"]["boundary"="administrative"]["admin_level"="8"]->.a;nwr["shop"="convenience"](area.a)(43.3,-80.7,43.55,-80.3);out tags center;
```

Join in this order: tenancy records, game shops, OpenStreetMap, then city directories. Two rows are one store when the normalised name matches within 60 m, or the civic address and unit match. The 60 m is chosen to absorb a point placed on a plaza instead of its unit. Unclear pairs go to a review list and are not merged. A closed store stays in the report as closed.

For each fact, use the newest dated photograph or owner page, then authored geometry, then this programme's rule. Mark the last kind inferred. A silent source does not prove that equipment is absent.

| Store | Shop | S | Equipment to add | Evidence |
|---|---|---|---|---|
| University Convenience | 39606049 | 78.0 m² | Overhead tobacco (1.208, 5.038), playstand (−2.74, 6.75), magazines (2.83, 6.55), lottery on counter, bell | Lottery from its present window words. The rest is inferred |
| In and Out | 2100239001 | 149.5 m² | Back-bar (4.90, −0.88), playstand (1.90, 4.55), magazines (6.20, 4.58), grill counter (6.53, −3.82), real slush, bell | Tobacco from the listing, slush from the game. The rest is inferred |
| Shell Select | 133938883 | 55.5 m² | Back-bar (5.42, 0.42) turned to face the clerk, magazines (−2.60, 2.28), brewer record, chime | Coffee from the game. The rest is inferred |
| Lester Convenience | 2100280113 | 92.5 m² | Programme by tested fit, bell | Inferred |
| Campus Convenience | 553610434 | 83.0 m² | Programme by tested fit, bell | Inferred |
| Shell | 144575025 | 198.3 m² | Programme by tested fit, chime | Inferred |

I tested the floor-standing and overhead footprints above for University, In and Out and Shell Select against the room barriers in Node. None hit a room barrier or left the room, and with them in place each present product point still has at least 52 reachable positions. Some fixtures against an outside wall share its collision band by a few centimetres. That is harmless to walkers, but check the meshes for overlap. In and Out's plant at (7.227, 4.085) has no collision, so the barrier test cannot see it. The magazine rack stands at u 6.20 to leave 0.57 m from its end to the plant's centre. Clerks already stand at (0.406, 4.205) in University, (4.812, −0.229) in In and Out and (4.607, 0.778) in Shell Select. None is blocked by the new fixtures.

In and Out's back-bar's front is at −0.88 + 0.2285 = −0.6515 and the counter's rear at 0.649 − 0.3935 = 0.2555, leaving 0.907 m for the clerk. The grill counter spans u 6.005 to 7.055, between barriers at 5.972 and 7.087. On University's counter put the terminal at (2.35, 4.90) and the ticket panel at (1.35, 5.20). On In and Out's put them at (6.15, 0.55) and (5.55, 0.78). These counter positions are chosen to clear the present registers and still need the fit test in milestone 2.

Temi's Market, Farah, Flock Stop and Petro-Canada also have convenience goods. Give them only equipment supported by evidence, because their main trade is different. 7 Star, building 255578645, has no shop record, so it joins when tenancy gives it one.

Generated stores follow the programme. All get covered tobacco and a bell or chime. Lottery and magazines need S of at least 40 and a slush machine at least 75. A roller grill needs S of at least 75 and opening past 23:00, or a fuel site or chain. These rules are chosen so small independents stay simple and late or fuel stores get hot food. Owner evidence overrides each one in either direction.

## Art direction

Build every fixture from a reproducible Blender script in metres, with separate moving parts, solids, sockets and damage pieces. Render beside the approved bench in [the art reference set](art-reference-set.md), then beside the linked maker photographs. If no approved reference is available, report that gap.

- **Tobacco.** Powder-coated steel in light grey #C9CCCB with 1.5 mm edges, a small finger lip on each cover and a 4 mm gap between covers. Slight dark wear only at the lips. It should look plain on purpose.
- **Lottery.** Dark plastic terminal, a bright blue and yellow original identity, worn pencil marks and silver scratch dust on the playstand.
- **Slush.** Keep the red, blue and orange hoppers. The contents need a grainy top surface that sits at the real level and moves with the paddle. Frost gathers on the lowest 80 mm. The stream lands inside the cup.
- **Grill.** Brushed steel rollers, a warm lamp, fat shine and slightly different hot dogs. Fresh colour #B5583C goes to old #6E3324.
- **Magazines.** Real paper thickness, curled corners and staggered copies. Text belongs to the cover image and never floats above it.
- **Bell.** Brass cup, visible clapper and a coil of blued spring steel. The arm bends, so the bell trails the door.
- **Light.** Cool white 4000 K ceiling panels, a warmer food counter and lit cooler fronts. At night the store is the brightest front on its block, without blooming over the clerk.
- **Wear.** Dull the floor along the door, cooler and till routes. Keep dirt out of fresh food areas.

Use generic original brands across the store. Read all print at 1 m. Bake contact shading. Displays and lamps emit light through the night-light system and add no new shadow-casting lights.

| Fixture, triangles at full detail | Limit |
|---|---|
| Tobacco | 8,000 |
| Slush contents and working parts | 8,000 |
| Lottery station and playstand | 6,000 |
| Roller grill and counter | 6,000 |
| Coffee brewer | 4,000 |
| Magazine rack | 3,000 |
| Bell, strip, signs and mounts | 1,000 |
| **One store** | **36,000** |

One store has at most 14 colour calls at full detail, 9,000 triangles and 7 calls at the middle level, and 2,000 and 3 at the far level. The peak allowance is one near, four middle and eight far stores: 36,000 + 36,000 + 16,000 = 88,000 triangles and 14 + 28 + 24 = 66 calls before batching. Use one 1024 × 1024 print atlas for the family and no extra shadow calls. None of these limits has been measured. All are chosen to stay small beside the shared shelving, merchandise and cooler budgets. Moving parts, puddles and open covers must keep their shape and position at every level.

## Milestones

```json
[
  {
    "title": "Ring the door bell and cover the tobacco",
    "goal": "Install the bell or chime and the legal flap wall at University Convenience, In and Out and Shell Select, with one cover open at a time and a clerk who looks up."
  },
  {
    "title": "Add the lottery station and magazine rack",
    "goal": "Fit the terminal, visible customer display, ticket panel, playstand and magazines without blocking the till, replace branded lottery words and offer no false sales."
  },
  {
    "title": "Serve real slush, hot dogs and coffee",
    "goal": "Pour a measured slush cup, take an ageing hot dog with tongs and keep the coffee product, with correct payment, contents, refills and refusals."
  },
  {
    "title": "Plan stores with drink walls and chip and candy aisles",
    "goal": "Turn sales area into cooler, gondola, freezer and till requests, place them through the shared systems and keep routes and the view of the clerk open."
  },
  {
    "title": "Run the late-night store and support robberies",
    "goal": "Change food, alcohol access and staffing at night, publish the security facts, and make damage, power loss, repair and saving work."
  },
  {
    "title": "Finish convenience stores across both cities",
    "goal": "Account for every convenience store in Waterloo and Kitchener, equip or explain each one, and prove detail levels, routes and the peak budget."
  }
]
```

## Acceptance checks

None of these checks can run today. Each depends on what its milestone delivers. Milestone 1 supplies `node tools/things/convenience-store-interiors/check.mjs --case N --out DIR`, which builds cases for the existing [capture harness](capture-harness.md) and passes them to its `run.mjs`. It runs a fresh Chrome Metal session on an Apple silicon Mac mini. Each case uses device `desktop`, viewport [960, 540], `when` "2026-10-06T13:00:00-04:00", `sky` "Clear", `seed` 421 and `wait` `game`, `fonts`, `terrain`, `pose` and `convenience-store-interiors/room`. Setting `Date.now` alone does not set the game's clock. The night cases use `when` "2026-10-06T22:59:00-04:00" and "2026-10-06T23:30:00-04:00".

Milestone 1 also registers `registerCapture('convenience-store-interiors', …)`. Its `prepare` reads the case's `fixtures` entry and sets cash, hopper volumes, hot dog ages, the test clerk and test providers. Its `ready` answers the gate once the room's fixtures and lightmap are loaded. Its `observe` returns the event list. It must hold other residents and traffic still. Times below are seconds from tick 0 at 60 ticks per second. Each case starts from a fresh page and saves unscaled images, events and traces.

World positions are (east, up, south) in metres. Record each view as a `fixed` camera with `at` set to the eye and `angles` set to yaw and downward pitch in radians, computed from the target. The harness lens is 56°. E goes down at 1.00 s and up at 1.10 s unless stated. Allow one 1/60 s step on event times. In Node, every eye except I outside is inside its room, all feet are clear, and no room barrier crosses a view before its subject. Nobody has yet confirmed these views in the running game.

| Pose | Feet | Eye | Target |
|---|---|---|---|
| U normal | (325.014, 8.409, −297.231) | (324.699, 10.159, −295.923) | (324.729, 9.859, −299.749) |
| U wide | same | (322.825, 11.109, −295.078) | (324.817, 9.509, −299.797) |
| U magazines | same | (325.591, 10.109, −296.690) | (327.212, 9.309, −298.422) |
| U playstand | same | (323.605, 10.109, −297.206) | (322.340, 9.359, −295.554) |
| I normal | (782.151, 11.933, −474.831) | (784.061, 13.683, −475.196) | (779.916, 13.283, −473.602) |
| I wide | same | (786.063, 14.933, −473.215) | (779.255, 12.933, −473.353) |
| I food | slush (778.199, 11.933, −472.065), grill (777.203, 11.933, −473.971) | (779.710, 13.683, −472.006) | (776.959, 13.133, −472.548) |
| I outside | on the sidewalk at (788.526, −476.622), so the player is outdoors | (788.526, 13.633, −476.622) | (785.634, 14.033, −475.032) |
| S normal | (177.219, 8.317, −807.872) | (178.371, 10.067, −806.662) | (175.951, 9.617, −810.368) |
| S wide | same | (180.527, 10.967, −805.290) | (175.852, 9.317, −808.972) |

U is University Convenience, I is In and Out and S is Shell Select.

1. **Milestone 1, bell.** No store door is bound today, so test the two parts apart. For the leaf rule, have the check feed the bell a test source with the same fields as `ExteriorDoors.read`. Open it from closed at 1.0 rad/s from 1.00 s, hold it at 1.0 rad, then close it at 1.0 rad/s from 4.00 s. Expect the opening ring at 1.00 + 0.10 / 1.0 = 1.10 s with strength 1.0 / 2.0 = 0.50. The closing ring comes at 4.00 + 0.90 = 4.90 s with strength 0.25. With the listener 4 m away on a clear path, `walk.audioQA` must show an opening gain of 0.50 × 0.50 = 0.25, within 0.005. The clerk's look starts at 1.50 s. On a reset at 0.40 rad/s expect no ring. Sweep the leaf between 0.05 and 0.15 rad five times at 1.0 rad/s, 5 × 0.10 = 0.50 s in all, and expect one ring. For the store, walk through U's real doorway with W and expect one ring at strength 0.35 when `Interiors.active` becomes U and one more on leaving. Walk past outside within 3.65 m, so that the leaf swings by itself, and expect none. Capture U normal and U wide at 0, 1.10 and 1.50 s.
2. **Milestone 1, tobacco.** At U, send the clerk with `staff.go` from (0.406, 4.205) to (1.20, 4.25), facing the middle column. A test provider from the case fixtures approves the sale, because no age owner exists. Once the clerk has arrived, reset the check's clock to 0 and request a top-row pack at 1.00 s, then a second cover at 1.10 s. Expect contact at 1.20 s, 80 degrees at 1.45, release at 1.75 and shut at 2.05. The second cover must not move before 2.05. The top handle is hypot(4.8095 − 4.25, 2.305 − 1.374) = 1.086 m from the shoulder and the pack hypot(0.62, 0.981) = 1.160 m, both within 1.20. From U normal and U wide with all covers shut, an object-ID render must contain zero pack pixels. At I, count 15 covers, none over 610 × 305. Put a 40 mm cube under an open cover and expect it to rest, then shut within 0.30 s of removal. Without the test provider, a customer request must change no stock or money and open nothing. Capture I normal, I wide, S normal and S wide.
3. **Milestone 2.** At U, require the terminal, display, checker, 12 bins, playstand and 16 magazine faces with 80 copies. Cast a 5 × 5 grid from a 1.55 m eye, 0.80 m in front of the display, to its face. All 25 rays must arrive. Put a 200 mm box in that space and expect the station to refuse that arrangement. Try E at the terminal, bins and rack with the owners absent, and expect no offer, ticket, item or charge. Search the window signs and expect "LOTTERY", "DRAWS" and "TICKETS" once each and none of the old words. Route a 0.35 m radius body from the door to the till, cooler, rack and playstand. At S require a recorded omission for the playstand. Capture U normal, U wide, U magazines, U playstand and S wide.
4. **Milestone 3, slush.** This needs `orderRecipe` and the slush recipe from this milestone. At I with $45, empty hands, no ShopStock and 11,400 mL in each hopper, aim at the middle nozzle from the slush feet and press E at the middle nozzle. Expect flow from 1.200 to 2.678 s, a cup in hand at 2.928 s with 473 mL and three portions, 10,927 mL left and $45 − $3 = $42. The held item must be the slush recipe and not `bottle-1`, with one ledger entry of 300 cents. On a reset press again at 1.70 s and expect 0.50 × 320 = 160 mL, within one step's 5.4 mL, round(3 × 160 / 473) = 1 portion, 11,240 mL left and the same $3 charge. Press again at 1.24 s and expect about 13 mL, no charge and no item. With $2 expect refusal before the cup moves. With 472 mL expect an amber lamp and refusal. Two actors on one nozzle give one cup. Repeat with a ShopStock test provider passed to `connect` and expect an unpaid cup and unchanged cash. Capture I food and I wide at 0, 1.90 and 2.95 s.
5. **Milestone 3, grill and coffee.** At I from the grill feet with 12 ready hot dogs and empty hands, aim at one, press E and expect one in hand at 2.20 s, 11 left and $45 − $4 = $41. Cancel at 1.10 s on a reset and expect 12 and $45. A hot dog aged 29 game minutes offers nothing, and at 30 it does. One ready for 240 minutes is removed and never sold. At noon, dropping from 7 to 6 starts a refill to 12. A reach through the sneeze guard fails. At S require exactly one coffee product at its present $3 price. All existing product points must keep at least ten reachable positions. Capture I food and S wide.
6. **Milestone 4.** Plan four empty rectangles with a front door in one short wall and no back rooms. At 5 × 6 m, S = 30 gives 2 drink doors and 0 gondolas. At 6 × 9, S = 54 gives floor(54 / 12) = 4 and floor(54 / 16) = 3. At 10 × 12, S = 120 gives 10 and 7. At 14 × 16, S = 224 gives min(12, 18) = 12 and 14. Require 1.20 m main routes, 0.90 m staff routes, 2.00 m headroom, the clear door-to-counter line, chips in the first aisle and candy at the till. Run each plan twice and compare identical results. Place a 1700-high gondola on the sight line and expect refusal. Use a 2.00 m back wall and expect floor(1.80 / 0.686) = 2 doors with a recorded shortage. Capture the 6 × 9 room from 1.75 m high, 1 m inside the door looking at the till, then from 2.7 m high in the front corner opposite the till.
7. **Milestone 5, night.** BusinessHours, ColdCases and the till do not exist today, so the check connects test providers for them: a schedule open until 01:00, one alcohol door and one alcohol sale. At I start at 22:59:00 and run the game clock past 23:00:10. Expect the grill target to change from 12 to 6 with no hot dogs thrown out early. The test alcohol door, when shut, locks at 23:00:00, and one held open locks when it seats. The till refuses alcohol at 23:00:00 and accepts it at 07:00:00. From I outside at 23:30, a ray from the eye must reach the clerk's head and both hands. In Node, with today's room and no posters, lines from that eye to the clerk's head at 1.60 m and to two hand points at 1.05 m are clear. Send the clerk along 6 m of route to face a shelf, ring the bell and expect a return to the till in 0.40 + 6 / 1.33 = 4.91 s, under 5 s. Capture I outside, I normal and I wide at 23:30.
8. **Milestone 5, security and damage.** Require `security` to return one clerk stance, every drawer and exit, one alarm socket at 0.75 m, five height bands and camera counts of 2 at S and 1 + 1 + floor(149.5 / 60) = 4 at I. "Every drawer" is the one authored register in each store until Checkouts exists, and the safe is absent until back rooms exist. Power comes from a test call to `supply`, because no power owner exists. Break a full hopper at I on open floor and expect 11.4 L released and a 0.952 m radius within 0.02 before clipping. Break a 160 mL hopper and expect 0.160 / 4 = 0.04 m². Cut power during a pour at 1.70 s and expect the 160 mL cup to remain, with paddles, grill and display stopped. At S expect the chime to stay silent. Save, reload and expect equal volumes, hot dog ages and broken parts. Move the player far enough for the room to unload, which releases the scene. Advance 23 h 59 min and expect the hopper still broken, then one minute more and expect it repaired and empty. Stop the module twice, finish an old load late and expect no fixture, listener or sound left. Capture I food and I wide.
9. **Milestone 6, coverage.** Run `audit` for Waterloo and Kitchener. Every row from tenancy, `campus.json` and the saved map query appears once as equipped, omitted with a reason, merged with a named row, closed or under review. The sum equals the number of input rows. Require all six stores in the Coverage table, a separate Petro-Canada service, and no equipment for 7 Star until it has a tenancy. For every equipped store, retest footprints, doors, till sight line, routes and all previous product points. Run checks 1, 2 and 6 in one generated Kitchener store. Capture its normal view from the customer stance, its wide view from the front corner and its smallest class as the edge case.
10. **Milestone 6, detail levels.** At every pose above, compare full detail with the level the game would choose, using the same frozen light and state. Include shut and open covers, a half-full hopper, the turning grill and a puddle. Every pixel must differ by at most one 8-bit code in each colour channel. Move outward from I outside in 1 m steps to 60 m and require no visible change larger than that at a switch. If a level fails, keep the finer one.
11. **Milestone 6, performance.** The capture harness replaces the browser's clock, so it cannot time frames. Use an ordinary `?qa` session on the same Mac mini. Nothing here has been timed. First record today's 95th percentile frame time at each pose with this item absent, and put it in the spec. Then measure I normal, I wide and I outside with this item off and on in the same build. Take 600 frames after 120 warm-up frames, in the order off, on, on, off. The 95th percentile frame time may rise by at most 2.0 ms (chosen, to be revisited against that baseline). Read `walk.info()` directly after `walk.render()`. One store may add at most 36,000 triangles and 14 colour calls. Then submit one near, four middle and eight far stores without culling and require at most 88,000 triangles, 66 calls, no added shadow calls and one print atlas. Repeat with the hopper broken and two people using machines.

For the earlier milestones, run checks 10 and 11 on the fixtures delivered so far before accepting each one. Milestones 1 and 2 use U normal in place of I food.

## Out of scope

- Robbery choices, cash amounts, wanted level, police and clerk weapons.
- Ticket rules, prizes, age checks, nicotine effects, alcohol licences and identification.
- Gondola, cooler, till, back room and storefront construction, and the packs on ordinary shelves.
- Fuel pumps, prepay, parcel counters, bank machines and washrooms.
- Staff wages, shift assignment and dialogue lines.
- Supermarkets, pharmacies, vape-only shops and student union stores, except for the shared fixtures they request.
- Real brands, logos, ticket designs and magazine covers.
