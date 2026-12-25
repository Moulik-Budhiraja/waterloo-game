# Office interiors: open plan, cubicles, meeting rooms

## Summary

Offices in Waterloo and Kitchener get real working floors. A tech company has rows of desks with monitors, glass meeting rooms, phone booths, an open kitchen with free snacks and sometimes a ping-pong table. An insurance company has a 1990s cubicle floor with managers' rooms, and a law firm has a reception, a boardroom and a corridor of private offices.

This item decides which rooms an office needs, what goes in them and how they work. It makes the parts nobody else owns: glass walls and doors, phone booths, the open kitchen, office lights, booking panels and small things on desks. The player can sit down, make coffee, take a snack, use a booth, play a rally and break the glass.

## References

| Source and date | What to take from it |
| --- | --- |
| [Vidyard's headquarters in Kitchener](https://brainstation.io/magazine/vidyard-kitchener-killer-spaces), August 2017 | The main model for the tech office: brick, beams, six-person desk groups, bookable call rooms, themed meeting rooms, games, and free granola bars, fruit and popcorn. |
| [Google opens in Kitchener, The Cord](https://thecord.ca/googles-new-building-in-kitchener-seen-as-an-investment/), 14 January 2016 | 185,000 sq ft, over 350 engineers, a games room and a ping pong table. |
| [55 King Street West, Kitchener, unit 400](https://whitneyre.com/wp-content/uploads/2022/06/55-King-Street-Flyer-VIEWING-2.pdf#page=2), June 2023 | A real local plan. Use its order from the entry inward: reception, then shared rooms, then work space. |
| [745 Bridge Street West, unit 7](https://cushwakewr.com/property/745-bridge-st-w-unit-7-12-waterloo-office-for-sublease/), undated, read 24 December 2026 | Model for the professional office: private rooms around a shared reception, one large boardroom and one small meeting room. |
| [375 Hagey Boulevard](https://www.loopnet.ca/Listing/375-Hagey-Blvd-Waterloo-ON/18995967/), undated | Search summary only: a kitchenette, one boardroom and about 15 to 20 workstations. |
| [Framery One technical data](https://framery.com/en-us/office-pods-and-booths/framery-one/tech-specs/), undated, read 24 December 2026 | Phone booth size, mass, glass, door, table, fan and light. Copy sizes, not the brand or its exact shape. |
| [Glass partition thickness](https://installixwnd.ca/blog/glass-partition-thickness/), Ontario installer, undated, read 24 December 2026 | 12 mm glass up to 48 in wide and 10 mm up to 36 in, at 2.5 kg/m² per millimetre. Panels over 300 mm wide need a visible strip 1,350 to 1,500 mm up. |
| [Markham Builder Tip 26](https://www.markham.ca/sites/default/files/2024-12/Builder%20Tip%20No.%2026%20-%20Glass%20Doors%20In%20Barrier-Free%20Buildings.pdf), 1 January 2025 | Search summary only: that strip is at least 50 mm high, continuous, opaque and contrasting. |
| [Single and double glazed partitions compared](https://office-partitionings.com/guides/single-vs-double-glazed-partitions/), October 2026 | Single glazing uses a slim channel at floor and head and cuts sound by 32 to 35 dB in a laboratory, less on site. |
| [Meeting room sizes](https://archieapp.co/blog/conference-room-size/), undated | Search summary only: 20 to 25 sq ft for each person, and one room for each 10 to 20 workers. |
| [Ping pong room sizes](https://refinedspace.net/media-room/ping-pong-table-room-size/), undated | Search summary only: 19 × 11 ft, or 5.79 × 3.35 m, is enough for casual play. |
| [Cubicle history](https://en.wikipedia.org/wiki/Cubicle), undated | Search summary only: beige and grey panels, and stations that shrank by 25 to 50% by the mid-1990s. |

The dependencies [shop layout generator](shop-layout-generator.md), [office furniture](office-furniture.md) and [home electronics](home-electronics.md) were read on 24 December 2026. All three are finished specs, and none is built yet.

## Player experience

**A tech office.** I push the glass door on a weekday morning and stand in a clear space on grey carpet. A person at a long pale desk is to my right. Straight ahead a wide aisle runs to the back. On the left are four rows of white desks, each with something different on it. On the right I look through clear walls at people around a table. A white band crosses the glass, so I never mistake it for a gap.

I shut myself in a phone booth. The room goes quiet, a small fan runs and a red light shows outside. In the back I take a granola bar, fill a cup at the coffee machine and drink it. The ping-pong table is free, so I press E and serve.

**An insurance office.** The ceiling is a grid of white panels with long lights. Beige cubicle walls stand above my shoulder. I can see over some walls but not the tallest. I find a tidy desk, then a messy one, then an empty one.

**A law firm.** Past reception is a quiet corridor with solid doors. Each room has a heavy desk and visitor chairs. Frosted film across the boardroom's glass hides who is sitting there.

**At night.** A few monitors glow where people work late. Lights come on over the part I walk through.

**A fight.** I punch a meeting room wall. The panel bursts, its opening is now a real way through, and everyone nearby hears it.

**Bad versions.** Every office is the same rectangle. Desks have no room for a chair. People walk through glass, or unseen glass stops the player. A meeting room has no door. Snacks never run out. A law firm has a games room. An unknown company gets a made-up name.

## Behaviour and numbers

Lengths are metres unless marked. "Chosen" values have their reason beside them.

### 1. Which kind of office

Use the tenant's recorded business from `commercial-unit-tenancy` and `employers-and-workplaces`. Never guess a company from the building.

| Profile | Businesses | Furniture place type | Clear area for each position |
| --- | --- | --- | ---: |
| `tech` | Software, hardware, games, incubators | `tech` | 10 m² |
| `insurance` | Insurance and finance companies with 10 or more office workers | `general` | 14 m² |
| `general` | Other companies, charities and public offices | `general` | 14 m² |
| `professional` | Law, accounting, insurance brokers, advisers, architects | `professional` | 20 m² |
| `small` | Any office with fewer than 5 workers | `small` | 10 m² |

The areas are chosen and leave room for the shared rooms below. A recorded headcount replaces the calculated one if its rooms fit.

The office's look is `steel`, `nineties` or `current`. Take it from `OfficeFurniture`, which has the shares for each place type. Use one look for a whole tenant.

### 2. How many rooms

Let `A` be clear floor area after washrooms and other service rooms, and `P = max(1, floor(A ÷ area per position))`.

| Part | Rule | Reason |
| --- | --- | --- |
| Private offices | `professional` ceil(P ÷ 2), `insurance` ceil(P ÷ 8), `general` floor(P ÷ 12), `tech` floor(P ÷ 40), `small` 0 | Chosen, so law is mostly rooms and tech is mostly open |
| Open positions | P minus private offices. Cubicle floors round down to an even number | Runs are built back to back |
| Meeting room for 4 | 0 below P = 5, then ceil(P ÷ 16) | Inside the referenced 10 to 20 workers a room |
| Meeting room for 8 | floor(P ÷ 30) | Chosen, one for about four teams |
| Boardroom for 12 | 1 when P ≥ 40, or in `professional` when A ≥ 120 m² | Chosen, clients meet there |
| Phone booths | `tech` in the current look only: floor((P + 4) ÷ 12) | Chosen, the first appears at 8 people |
| Open kitchen | `tech` with A ≥ 150: ceil(P ÷ 60) | Chosen, one for about 60 people |
| Ping-pong table | `tech`, current look, A ≥ 300, draw below 6,000 of 10,000. Never more than one | Chosen, common but not in every office |
| Reception | 1 when P ≥ 5, or in any `professional` office. Staff-only sites have none | Chosen, tiny offices greet people from a desk |

Worked results:

| Profile and A | P | Private | Open | For 4 | For 8 | For 12 | Booths | Kitchens |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `tech` 49 | 4 | 0 | 4 | 0 | 0 | 0 | 0 | 0 |
| `tech` 149 | 14 | 0 | 14 | 1 | 0 | 0 | 1 | 0 |
| `tech` 150 | 15 | 0 | 15 | 1 | 0 | 0 | 1 | 1 |
| `tech` 320 | 32 | 0 | 32 | 2 | 1 | 0 | 3 | 1 |
| `tech` 400 | 40 | 1 | 39 | 3 | 1 | 1 | 3 | 1 |
| `tech` 3,202 | 320 | 8 | 312 | 20 | 10 | 1 | 27 | 6 |
| `insurance` 320 | 22 | 3 | 19, or 18 in cubicles | 2 | 0 | 0 | 0 | 0 |
| `general` 1,000 | 71 | 5 | 66 | 5 | 2 | 1 | 0 | 0 |
| `professional` 119 | 5 | 3 | 2 | 1 | 0 | 0 | 0 | 0 |
| `professional` 120 | 6 | 3 | 3 | 1 | 0 | 1 | 0 | 0 |
| `professional` 320 | 16 | 8 | 8 | 1 | 0 | 1 | 0 | 0 |
| `small` 20 | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0 |

3,202 m² is one floor of 300 Hagey Boulevard, the largest single floor studied by [suburban office buildings](suburban-office-buildings.md).

**When it does not fit**, remove in this order and solve again after each step: ping-pong table, booths one at a time, meeting rooms for 4 down to one, the room for 8, the open kitchen, the boardroom changed to a room for 8 and then for 4, and last the open positions farthest from a window. Never remove reception, a required exit, the main route or private offices below one. Report every removal with its reason.

**Large floors.** A single-tenant floor over 1,000 m² is split into ceil(A ÷ 1,000) equal neighbourhoods. Back-to-back meeting rooms and storage walls form the line between two, with at most two gaps of 1.20. This is chosen to keep walks readable and limit what one view draws. At 3,202 m² it gives four neighbourhoods of 800 m².

### 3. Room sizes and places

Clear inside sizes. `ShopLayouts` solves positions, and these are the envelopes it receives.

| Room | Size | Contents and check |
| --- | --- | --- |
| Meeting for 4 | 3.00 × 3.60 | `meeting-round`, 1.067 across. (3.00 − 1.067) ÷ 2 = 0.967 behind each edge, over the required 0.880 |
| Meeting for 8 | 3.60 × 4.80 | `conference-boat`. 1.219 + 2 × 0.880 = 2.979 and 2.438 + 1.760 = 4.198 both fit |
| Boardroom for 12 | 4.20 × 6.00 | `conference-long` in the current look. 1.200 + 1.760 = 2.960 and 3.600 + 1.760 = 5.360 both fit. The other looks have no table for 12, so use `conference-racetrack`, which seats 10 |
| Private office | 3.00 × 3.60 | The desk `OfficeFurniture` offers for under 12 m², because 3.00 × 3.60 = 10.8. Two visitor chairs if clear, else one |
| Lead partner's office | 3.60 × 4.20 | One in a `professional` office with P ≥ 20. 15.12 m² takes `executive-desk` and `credenza` in the nineties look, with 0.920 behind the desk for `executive-chair` |
| Phone booth | 1.22 wide × 1.00 deep, 1.00 clear in front | One stool and a fixed table |
| Open kitchen | 6.00 × 3.00 | Section 6 |
| Ping-pong area | 6.00 × 3.60, clear height 2.50 | Player centre stands 2.092 from the table centre, leaving 3.00 − 2.092 = 0.908 to the edge. Side space is (3.60 − 1.525) ÷ 2 = 1.037 |
| Reception | Desk, 1.20 clear in front, 0.90 behind | Ask `offer` for role `reception`. Steel and nineties give `reception-ledge`, 2.40 × 0.76, or `reception-l`. Current gives `reception-slab`, 3.00 × 0.80, or `reception-l` |

**Desk rows.** Bench pairs join side by side at 1.524 for each pair. A row is 1.524 + 2 × 0.880 = 3.284 deep. Leave 0.90 between rows. Join at most six pairs, 9.144 long, before a gap of 0.90, chosen so no one walks more than half a row to get out. A row of `steel-desk` or `sit-stand` uses the depth that model needs plus 0.880.

**Cubicles.** Below 30 cubicle positions use 8 ft stations, 2.438 square. From 30 use 1.829 square, following the recorded shrinking. A run is two rows back to back and at most six columns. Leave 0.90 aisles, or 1.20 on the main route. Cubicles appear when the furniture draw chooses them. An `insurance` office in the nineties look always has them.

**Order of rooms.** Reception is at the entry. Boardroom and rooms for 8 come next, where visitors can reach them without crossing desks. Desks get the longest window wall in `tech` and `general`. Private offices get windows first in `professional`, and any private office without a window has a glass front. Booths stand within 25 m of every tech desk, chosen as a short walk. Kitchen and ping-pong go at the back, at least 8 m from a boardroom where the outline allows, because ball sounds are annoying. No route to an exit crosses a meeting room, kitchen work space or ping-pong area.

### 4. Three proven plans

These three fit the 16 × 20 test unit of the shop layout generator: ceiling 3.00, public door at (8, 0), staff door at (14, 20) and front windows from 1 to 5 and 11 to 15. Values are `x` across and `z` inward from the front. A script compared the rectangles on 24 December 2026 and found no overlap. The insurance reception keeps its 2.40 desk at x 9.00–11.40, z 1.80–4.66. The arrival space deliberately shares the main aisle. Shared washrooms are outside this unit.

**Tech**, 32 positions:

| Part | x | z |
| --- | --- | --- |
| Main aisle | 7.40–8.60 | 0–18.40 |
| Staff exit route | 7.40–14.60, then 13.40–14.60 | 18.40–19.60, then to 20 |
| Reception with clear space | 9.00–12.00 | 1.80–4.70, `reception-slab` at 3.00–3.80 |
| Waiting seats | 12.00–15.00 | 1.00–3.00 |
| Four desk rows of 4 pairs | 0.60–6.696 | 0.900–4.184, 5.084–8.368, 9.268–12.552, 13.452–16.736 |
| Side routes | 8.60–16.00 | 4.90–5.80 and 9.70–10.60 |
| Three booths, doors west | 10.10–11.10 | 5.90–7.12, 7.17–8.39, 8.44–9.66 |
| Meeting for 8, door in its z 5.90 wall | 11.20–16.00 | 5.90–9.50 |
| Two meetings for 4, doors in their z 10.70 walls | 9.70–12.70 and 12.90–15.90 | 10.70–14.30 |
| Ping-pong area | 9.90–15.90 | 14.40–18.00 |
| Open kitchen | 0.10–6.10 | 16.90–19.90 |

**Insurance**, 21 positions: three runs of 3 × 2 stations at x 0.0175–7.3825 and z 0.900–5.827, 6.727–11.654 and 12.554–17.481. Two meetings for 4 are at x 9.70–12.70 and 12.90–15.90, z 5.90–9.50. Private offices use the same two x ranges at z 10.50–14.10, and x 9.70–12.70 at z 15.10–18.70. The compact staff room is at x 12.90–15.30, z 15.10–17.50. Side routes are at z 4.90–5.80, 9.55–10.45 and 14.15–15.05. The main aisle runs to z 18.80, and the exit route is z 18.80–20.00.

**Professional**, 16 positions: six private offices at x 0.10–3.70, each 3.00 long, starting at z 0.10, 3.20, 6.30, 9.40, 12.50 and 15.60. Their corridor is x 3.80–4.70. Eight assistants' desks stand at x 4.80–6.442 in two groups of four, z 2.500–8.596 and 9.496–15.592, because one row of eight would be 12.192 long, over the 9.144 limit. The boardroom is at x 9.90–15.90, z 5.90–10.10. A private office is at x 9.70–12.70, z 11.10–14.70, a meeting for 4 at x 12.90–15.90 beside it, and the eighth office at x 9.70–12.70, z 15.10–18.70 with its door on the main aisle. The staff room and exit match the insurance plan. Reception may use the insurance or the tech rectangle, by desk. Side routes are z 4.90–5.80 and 10.15–11.05.

### 5. Glass rooms and booths

**Glass walls.** Meeting rooms and window-less private offices have glass on the side facing the route. The other walls are shell-kit drywall.

- Glass height is the smaller of 2.70 and ceiling minus 0.10. Drywall fills the rest. Below a 2.30 ceiling use drywall and a solid door, because a glass door and its head no longer fit.
- The door opening is 0.95 wide. The remaining length `r` is divided into ceil(r ÷ 1.20) equal panels. A 3.00 wall gives 2.05 ÷ 2 = 1.025 each. A 4.80 wall gives four of 0.9625. A 6.00 wall gives five of 1.010. A glass side shorter than 1.55 becomes drywall with a solid door.
- Panels are 12 mm tempered glass at 30 kg/m². A 1.025 × 2.70 panel weighs 83.0 kg. Joints are 3 mm clear seals, and the floor and head channels are 50 × 30 mm dark metal, chosen.
- The leaf is 0.90 × 2.10 of 10 mm tempered glass, 47.25 kg, with a 300 mm vertical pull. It opens 90° into the room, clears the table's chair space and closes itself. A 0.55 glass piece sits above it under a 2.70 head.
- A white strip 75 mm high is centred at 1.425, so it covers 1.3875 to 1.4625, inside the 1.350 to 1.500 rule. It crosses every panel and door.
- In `insurance` and `professional` offices, frosted film also covers 0.80 to 1.80. It hides seated heads at 1.15 and screens. Someone standing at 1.58 is hidden too, but feet and hair show. It is chosen for confidential meetings.

**Sight and sound.** Residents see and hear through `Barrier` records in `src/physics.ts`. Today `src/things/perception/scene.ts` turns every one into `wall`, `door`, `post` or `panel`, all opaque, and never makes a `clear` layer. It also ignores `breached`. Milestone 2 therefore adds an optional `layer` field to `Barrier`, and both barrier loops in `scene.ts` use it when present and skip breached barriers. `office-furniture` also plans the skip, so the first item built adds it once.

Each pane and shut glass leaf is a barrier with layer `clear`, transmission 0.8 and 4 m of loss. Film is a second barrier from 0.80 to 1.80 with a new layer `film: [0, 0]`, because `panel` would add 8 m and hide every voice. Speech carries 12 m, and words are understood up to half of that. So through one glass wall a voice is understood up to 2 m away and heard up to 8 m away. An open door has no layer in its opening. For the player's own ears, register the same shapes through `audio-system`'s `surface(owner, key, shape, {kind: 'glass'})`.

**Phone booth.** It is 1.22 wide, 1.00 deep and 2.255 high outside, and 1.02 × 0.93 × 2.04 inside. It weighs 357 kg and never moves from a shove. Its front is one door with a 0.85 clear opening of 4 + 4 mm laminated glass. It has a table of 0.765 × 0.460 at 1.00 high, a stool, one outlet and one USB port.

Add `acoustic: [.8, 8]` beside `film` in the material table of `src/things/perception/senses.ts`: the same view as clear glass with 8 m of sound loss. Set it on the shut door, and `panel`, which already has 8, on the walls. With the door shut no words are understood outside at any distance, because 8 is already over the 6 m limit. A voice is heard as a murmur up to 4 m away. New rows do not change any existing layer.

**Who moves the doors.** `door-handling` cannot take these leaves today. Its `bind` accepts one set of `Leaf` records for the whole world, already used, or exterior doors from `exterior-door-family`. The shell kit poses its own doors only by command, and only its test page opens a shell. Milestone 2 therefore delivers glass and booth leaves here: an offer through `interaction-arbitration`, a kinematic body that stops at people, and the `clear` or `acoustic` barrier while shut. Give them to `door-handling` when it accepts more sources.

| Time after E on the booth door | Result |
| --- | --- |
| 0 ms | Reserve the booth for this person. Refuse if it is taken |
| 450 ms | The hand reaches the pull. The door opens 90° over the next 600 ms, chosen |
| Door open | Fan starts at 26 l/s and lights fade up to 4000 K over 300 ms, chosen as soft but quick |
| Body centre inside and door shut | Outside light turns red. Outside sound drops through the layers above |
| E on the stool | Seat contact at 550 ms, settled at 750 ms, the furniture owner's timing for a seat that does not slide. This item supplies the fixed stool, because `office-furniture` has only stools on casters and a 0.93 deep booth has no room to pull one out |
| Leaving, door shut again | Light green at once. Fan and inside light off after 60 s, chosen to clear the air |

Releasing or repeating E does nothing extra. Cancelling before contact releases the reservation. If the person reserves and does not enter within 10 s, release it, chosen as longer than a normal entry. The booth holds one person. A body in the doorway keeps the door open. Phone calls and calls for work use the phone owner's actions. The booth gives them a quiet place, never a bonus score.

### 6. Open kitchen, snacks and coffee

Along the back wall stand a 3.60 × 0.60 counter with cupboards, sink, dishwasher and microwave, a glass-front fridge 0.60 × 0.65 × 1.85, and a snack shelf 1.20 × 0.40 × 1.50. In front is 1.20 of clear floor, then a 1.80 × 0.90 island, 0.90 high, with a stool at each end. Lengths along the wall are 3.60 + 0.60 + 1.20 = 5.40 of 6.00.

`back-of-house-rooms` owns the compact staff room, supplies room and washroom in every other office. When this item places an open kitchen, it tells that owner the staff room is already supplied. A private office is likewise supplied as the manager's office. An ordinary office has no till, so it needs no drop safe. That spec's table now says "always" for offices, so its builder must accept these two flags.

**Stock** uses the built food definitions. Food's `consumer(owner, provider)` accepts only the 11 owners listed in `src/things/food-and-drink-items/coverage.ts` and throws for others. Milestone 3 adds this item to that list and changes the count from 11 to 12 in `tools/things/food-and-drink-items/coverage.mjs`.

| Place | Items | Full amount for each kitchen |
| --- | --- | ---: |
| Snack shelf | `bar-2` oat bar, `foil-2` popcorn, `foil-1` chips | 24 of each |
| Fruit bowl on the island | `produce-1` apple | 12 |
| Fridge | `bottle-2` water, `short-2` cola | 12 of each |
| Fridge | `carton-1` milk, `carton-2` oat drink | 2 of each |
| Cup stack by the coffee machine | Empty cups for `coffee-1` | 40 |

That is 72 snacks, 12 apples and 28 drinks, 112 food units in all. Amounts are chosen for about two items a day for 60 people. An office worker refills them at 08:00 on Monday, Wednesday and Friday. If nobody comes to work, nothing refills. Taken items leave a real gap.

The company owns the food, issued by Food with the company as actor. For staff and invited visitors, the company makes an inventory `give` change, so the eater becomes the owner. Anyone else makes a `take` change with a case and location. The company stays the owner and the case is added to the unit's `thefts`. Food opens and eats only units their holder owns, so today a stolen snack can be carried but not eaten. This item does not change that rule. Effects come from the food owner: snacks give a small health return and coffee gives stamina.

**Taking a snack.** E at 0 ms starts the reach. Contact is at 450 ms, when one unit changes hands in one inventory transaction. The hand is back at 700 ms. Before 450 ms, moving or being hit cancels and nothing changes. Holding E takes one item only. E pressed from 450 to 700 ms is ignored, not saved. If someone else took the last one first, the hand returns empty.

**Fridge.** Contact at 450 ms, door open to 90° over the next 600 ms. It closes after 5 s with nobody within 0.90 m, chosen so it never stays open all day. Its glass shows the true contents.

**Coffee.**

| Time after E | Result |
| --- | --- |
| 0 | Reserve the machine and one cup |
| 450 ms | Hand touches the cup stack. One cup is removed |
| 950 ms | Cup stands under the spout and the hand is free |
| 950 to 20,950 ms | Filling for 20 s, chosen as a normal single cup, with a grinding sound for the first 5 s |
| 20,950 ms | `coffee-1` with 3 portions is ready. A second E takes it with contact at 450 ms |

Walking away does not stop the machine. Cancelling before 450 ms puts nothing out. If power is lost, portions are floor(3 × seconds filled ÷ 20): 0 at 6.6 s, 1 at 6.7 s and 2 at 19.9 s. Food has no empty or part-filled new cup, so the stack is this item's own count and the filled cup is issued as `coffee-1` with `count` 1, 2 or 3 when filling ends. A cup with 0 portions is removed as waste. With no cups the prompt says the cups are gone. A ready cup left for 30 minutes follows the food owner's quality rule. Only the person who started it, and staff, may take it without it counting as another person's item.

**Ping-pong.** Place the existing table with `pingPong` in `src/eng-ping.ts`. Its top is 2.741 × 1.525 at 0.76 high, and the net reaches 0.92. E serves, and E again returns the ball in the shown window. The rally stops when the player is over 0.609 from the serving spot. Rules, score and the partner stay in that file and `src/rally.ts`. There is one partner figure for the whole game, so only one table can have a rally. The best score is lost when the table unloads until `personal-records` saves it. `game-table-tennis` may replace them later at the same table address.

### 7. Desks, screens and personal things

`OfficeFurniture.place(id)` gives the free top of each desk. Place devices from home electronics on it:

| Draw on `screens` | Devices |
| --- | --- |
| Below 4,500 | Two `monitor-24`, 2 × 0.538 = 1.076 wide on a 1.524 place |
| 4,500 to 8,499 | One `monitor-27` |
| 8,500 and above | Laptop only |

Each monitor needs a connected `laptop-14` or `desktop-tower`. `tech` uses laptops. Other profiles use towers in half the places, chosen from the same key. Add a keyboard and mouse where there is a monitor. Cables go to the desk's cable points. Cubicle, private office and assistant places use one `monitor-24`, because a corner surface has less depth. The nineties look is old furniture in a present-day office, so its computers are current.

Use `hash('office-interiors', choice, key) % 10000` from the material library for every draw, with the permanent place address as key. The choice names are `screens`, `pong` and `dressing`, the last for personal things. For `synthetic-0` to `synthetic-999`, `screens` gives 449, 399 and 152, and `pong` is under 6,000 for 601.

**Personal things.** An assigned desk gets 0, 1, 2, 3 or 4 items in shares of 10, 25, 35, 20 and 10%. With `dressing`, the same test keys give 86, 251, 354, 184 and 125. Choose without repeats from mug, notebook, small plant, headphones, picture frame, sticky notes, rubber duck and jacket on the chair. Keep a space 0.45 wide and 0.30 deep clear at the user's edge. A desk with nobody assigned has no personal items. Items belong to the assigned person and can be taken.

**Screens.** Use home electronics' own pages: document, spreadsheet, video call, wallpaper and lock. An unattended computer locks after 5 game minutes and sleeps after 15, both chosen as common office settings. Home electronics has the lock page and sleep state but no idle timer, so this item keeps the timer, and milestone 5 agrees a call with that owner. Its `operate` is only for hand actions. Text on other people's screens never gives real private information.

Meeting rooms for 4 and 8 have a `tv-55`, and a boardroom has a `tv-65`. Each has one board from `OfficeFurniture` on a solid wall, never on the glass side.

### 8. Rooms that can be booked

Each meeting room has a 0.18 × 0.12 panel beside its door, centred at 1.40 high. It shows the room's number, "Free" in green or "In use" in red, and the end time. Rooms use plain numbers and a theme name from the localized text list, such as local rivers. They never copy a real company's names.

**Time.** Bookings, computer locks, room lights and refills use `game-clock` instants, which also jump when the player waits. Hand actions, the booth fan and release, the fridge and coffee filling use active play seconds.

`reserve(room, start, end, actor)` accepts whole minutes from 15 to 120. Overlap returns `taken`. Equal end and start times are allowed. A booking with nobody inside after 10 minutes is released, chosen as a common rule. Walking in without a booking marks the room in use while someone is there. E at the panel within reach books the current 30 minutes, cut short at the next booking. It is refused if under 15 minutes remain. Contact and effect are at 450 ms, and cancelling before that changes nothing.

### 9. Light and sound

- `general`, `insurance` and `professional` have a 0.60 square ceiling grid, with 0.60 × 1.20 lights every 2.40 in both directions. The 16 × 20 unit takes 6 × 8 = 48. At 4,000 lm each and 65% reaching the work height, that is 48 × 4,000 × 0.65 ÷ 320 = 390 lx. The spacing, output and share are chosen for an evenly lit office.
- `tech` uses 1.20 long hanging bars at the same spacing and output, with an open dark ceiling where the building has one.
- Colour is 4000 K. In the nineties look, one light in 60 flickers at irregular gaps of 2 to 9 s. It dims to 70% at most, so it never becomes a strong flash.
- Each open zone and room is one switched group. A person entering turns it on within 0.2 s. It turns off 20 minutes after the last person leaves. A screen's light stays on its own.
- Send each group to `night-light-rendering` as a few `rectangle` fixtures with `gate: 'owner'`, through one `register` handle with rising revisions. Every `patch` sorts and uploads the whole static light field, a cost nobody has measured, so patch only when a group switches. Draw the flicker in the lamp's own material. Measure one patch before choosing fixtures for each group.
- Perception reads indoor light only from a room's baked map (`ctx.gfx.lights.maps`) and gets 0 without one. A generated office has none, so residents there would notice only motion within 4 m. Milestone 2 adds a light lookup to `scene.ts` that this item fills with its groups' state and daylight.
- Air handling is a quiet constant sound. Present workers add typing and chair sounds from their actual actions. An empty office has no crowd sound.

### 10. Breaking it

Register each pane, door leaf, booth part, fridge door and light once with `damage-model`'s `registerPart`, each with a solver body, because a player's punch is a sweep against bodies. Keep office panes out of `room.panes`, which `bindMaterials` registers by itself.

- Meeting glass is `tempered`. That model multiplies damage by 5, so one punch of 20 takes all 100 points. The bare hand is cut by the punch that breaks the glass, not by earlier ones. A shove of 10 takes 50, so the second one breaks it. Nothing sends a shove to a part today, so milestone 6 adds that call.
- Booth glass is `laminated`, at 2.5 times. One punch leaves 50 points and visible cracks. The second breaks it.
- A broken pane frees its opening, marks its barriers `breached` and makes the `glass` sound, heard to 32 m less any walls between. No code makes that sound for residents today, so this item sends it with perception's `emit`. Neighbouring panes stand, because both channels hold them.
- A person or chair thrown through a pane hits it first. Its remaining motion comes from physics.
- `breakage-and-debris` owns falling glass and what stays on the floor. Before it exists, make at most 12 loose pieces for a pane, remove them after 30 s and keep the opening broken.
- Repair is only a call in the damage model today. Nobody performs it, so a pane stays broken until a later repair owner does.

## States and edge cases

| Case | Result |
| --- | --- |
| No known tenant | Plan nothing inside the suite. Blinds and a suite number stay as the building owner draws them |
| Vacant | Keep walls, glass, ceiling, counters and reception. Remove desks, devices, food and personal items. Booths go with the tenant |
| Area too small for one position | One desk and chair if 1.80 × 1.80 fits beside a route, otherwise report `too-small` |
| A clear-floor limit is reached exactly | The larger case applies: 120 m² gives the boardroom and 150 gives the kitchen |
| Irregular outline or columns | Pass columns and walls as blocked areas. Remove parts in the stated order |
| One model or texture fails | Leave that part out with no body and no prompt. Retry after 10 s. Catch this inside the item: a throw in `setup` stops every feature and the map, and one in `update` removes this item |
| Plan arrives after its request was cancelled | Release it. Do not place anything |
| Player is in a room when the tenant changes | Keep the old room until the player leaves and it is out of sight. Move nothing under a person |
| Player stands where a door would close | The door waits or stops at the body |
| Two people want the same booth, cup, stool or snack | One transaction succeeds, and the other person sees the result |
| A resident is in the glass room when a pane breaks | Damage and reactions come from their owners once, with the same incident number |
| Power fails | Lights, screens, coffee and fridge light stop. Doors still open. The fridge keeps its contents |
| Fire alarm or evacuation | Bookings stop, people use the published exits, and no door here can lock a route shut |
| Office closed | Entry rights and alarms belong to `building-access-and-locks`. Someone inside can always leave |
| Outside view through a window | Use the same room, never a painted picture. If it is not ready, the building's blinds stay shut |
| Save and load | Save stock, cup count, a coffee in progress, booking list, switched groups and moved items. `damage-model` already saves broken parts by key, so do not save them twice. Rebuild the plan from its address and revision before reading either |
| Save during a reach | Restore the state before contact, or the finished state after it |

If a new plan has fewer desks than assigned people, keep their addresses and report the shortage. Two people never silently share one place.

## Interfaces

Code goes in `src/things/office-interiors-generator/`, tools and Blender sources in `tools/things/office-interiors-generator/` and exports in `public/assets/things/office-interiors-generator/`.

### Provided

The service is `OfficeInteriors`.

| Call or event | Use |
| --- | --- |
| `programme({profile, area, style, headcount, flags})` | Pure room counts, envelopes, links and removal order for `ShopLayouts` |
| `prepare(unit, signal)`, `publish(ticket)`, `release(ticket)` | Build, commit or cancel a complete office |
| `current(unit)` | Plan, positions, rooms, booths, kitchen, revision and omissions |
| `positions(unit, kind?)` | Work places with permanent address, room, chair and device IDs, and assigned person if known |
| `assign(position, resident, revision)` | Called by the employer owner. An old revision returns `stale` |
| `rooms(unit, kind?)`, `reserve(...)`, `cancel(booking)` | Meeting rooms and bookings |
| `booth(id)`, `enter(id, actor)`, `leave(id, actor)` | Booth reservation for residents, with the player's timing |
| `kitchen(unit)`, `take(id, actor)`, `brew(id, actor)`, `restock(unit, actor)` | The same actions and transactions for everyone |
| `fillLobby(building, zones)` | Furnish a shared lobby |
| `glassWall(request)` | The panel division and parts for other interiors |
| `on(event, listener)` | `ready`, `changed`, `booked`, `occupied`, `stock`, `broken`, `failed` and `removed`, once each, from a queue emptied after the commit so a slow listener cannot delay it |
| `audit(city?)` | Eligible, placed, omitted and missing-provider counts |

Position addresses use city, building, unit, room and place number. A change of furniture keeps the address. Unknown event names, room kinds and profiles throw.

### Used

- **Built:** `interior-shell-kit` for floors, drywall, ceilings and solid doors. It has no glass partition, and nothing outside its test page opens a shell or moves its doors, so this item does both. Also `interaction-arbitration`, `inventory-and-ownership`, `food-and-drink-items`, `material-library`, `damage-model`, `physics-and-ragdoll`, `perception`, `night-light-rendering`, `audio-system`, `level-of-detail`, `game-clock`, `save-state`, `localized-text-system`, `capture-harness` and `performance-budget`.
- **Declared dependencies, to be merged first:** `ShopLayouts` with this item's `programme`, `OfficeFurniture` with `offer`, `cubicles`, `counterRun` and `place`, and home electronics with `definitions`, `extend`, `connect`, `setInput` and `setSupply`. `office-furniture` itself waits for `furniture-asset-contract` and `furniture-interactions`, which are not built.
- **Residents:** `perception` and conversation take city residents from `crowd.selected`. A staged resident is outside it, so register it with perception's `track`. The player cannot talk to it. Gossip carries only the station shove, so no office event spreads by talk.
- List only these in `requires`. An unknown ID there stops the whole game at startup. Later owners connect through an exported `connect(owner, adapter)`.

| Missing provider | Until it exists |
| --- | --- |
| `enterable-interior-runtime` | Offices open only on the test stage |
| `commercial-unit-tenancy`, `employers-and-workplaces` | No office in the city gets a profile. The stage uses a test tenant and test staff |
| `suburban-office-buildings` and other building owners | No lobby or suite outline is available |
| `building-access-and-locks` | Stage doors are open |
| `back-of-house-rooms` | Its compact staff room is an empty outlined room with no actions |
| `kitchen-appliances`, `plumbing-fixtures` | The sink and dishwasher are fixed shapes with no prompt. The fridge and coffee machine here work |
| `building-elevators` | The lobby keeps an empty elevator place |
| `writing-and-notes` | Boards are blank |
| `office-workers-routines` | Only a directed test resident uses the rooms |

`pingPong(r, x, z, a)` expects a `Room`, but reads only eight of its members: `m`, `block`, `world`, `activity`, `group`, `y`, `yaw` and `cleanup`. Give it a small object with those eight and widen its parameter type to match. An `Activity` can only add points and animations, never remove them, so give each table its own `Activity`, tick it only while the table is loaded and offer its points through `interaction-arbitration`. Its ten calls in other rooms, in `city-mkv-room.ts`, `city-rev-dining.ts`, `city-wmrc-pavilion.ts`, `eng-study.ts`, `west-grebel-games.ts`, `west-jerome-commons.ts`, `west-jerome-residence.ts`, `west-renison-luxton.ts`, `west-v1-commons.ts` and `west-watson.ts`, stay as they are.

Other shared changes are the `film` and `acoustic` rows in `senses.ts`, `Barrier.layer` in `src/physics.ts`, both barrier loops and the light lookup in `scene.ts`, the shove call, and Food's owner list with its coverage tool. After them run `tests/rally.test.mjs`, `tests/damage-model.test.mjs`, `tests/eng-physics.test.mjs`, `tests/resident-model.test.mjs` and `tests/sun-moon-ephemeris.test.mjs`. Keep `src/davis-offices.ts` and the `deskPod` and `workstation` rooms of `src/furniture.ts` as authored.

### For later items

- **job-office-worker, job-call-centre, job-co-op-software-developer:** positions, bookings, booths and screens through `setInput`.
- **job-startup-founder and strand-startup:** `small` and `tech` programmes that grow from one desk to a full suite, with a new revision for each move.
- **heist-tech-prototype:** room links, sight and sound layers, light groups and real desk contents.
- **office-workers-routines and tech-workers-and-startups:** the player's action calls, positions, stand-up space and table address.
- **professional-office-suites and independent-professionals:** the `professional` and `small` programmes, private offices and boardroom.
- **factory-loft-conversions, the-tannery and innovation-arena:** programmes with their own columns as blocked areas and kept finishes.
- **suburban-office-buildings, mid-rise-office-buildings, research-technology-park and marsland-centre:** `fillLobby` and `prepare` for each suite. They own shells, elevators, security desks and signs.

## Coverage

| Part of the request | Where it is met |
| --- | --- |
| Reception desks | Sections 2 and 3, lobby below |
| Open-plan desks with monitors | Sections 3, 4 and 7 |
| 1990s cubicle farms | Sections 3 and 4 |
| Glass meeting rooms, phone booths | Section 5 |
| Kitchens with snacks, ping-pong tables | Section 6 |
| Private offices in law and insurance firms | Sections 2 to 4 |
| Tech workers' days | Positions, bookings and actions. Routines have their own items |

**On the map today.** The map file of 13 December 2026 has 2,391 blocks. `suburban-office-buildings` finds 26 office-style blocks, of which 18 are its own, 7 belong to landmarks and one is a five-storey building. None has a door that opens. `population.json` gives 338 people the duty `office`, all with work `offsite`, so none has an office address. The real count of offices placed by this item is therefore 0 until those owners exist, and `audit` must say so.

**Final coverage.** When the providers exist, cover every occupied office unit they publish in Waterloo and Kitchener, including mid-rise buildings, houses, plazas, lofts and areas added to the map later. Each unit is either `placed` or `omitted` with one reason: unknown tenant, vacant, landmark-owned, no outline, too small or authored room. There is no silent remainder.

**Shared lobbies.** `suburban-office-buildings` reserves one bay, 8.00 deep but at most a third of the building's depth. Fill it with a floor mat of 1.80 × 1.20 inside the door, two seats and a low table, one plant and the reserved directory place. Ask `offer` for a `reception` desk only where the building owner says the lobby is staffed. Keep 1.20 clear from door to stairs and elevator.

## Art direction

**Look.** Current tech: white desk tops, pale wood, dark metal frames and one accent colour for each tenant. Nineties: warm grey and beige fabric, oak-look tops, dark plastic edges and blue-grey carpet tiles. Professional: darker wood, cream walls and denser carpet. Older buildings keep their own brick, beams and floors.

**Shapes people notice.** Long level desk lines, thin dark lines around glass, a booth with rounded 60 mm corners, and a ceiling pattern that lines up with the walls. Turn each parked chair by up to 15°, chosen from its key, without entering a route.

**Materials.** Use the material library's glass, metals, wood, fabric and plastics. Glass has a green edge, a soft reflection and fingerprints near the pull from 0.95 to 1.25 high. Its transparency must leave people and screens readable from 10 m.

**Wear.** Aisle carpet, desk edges, the fridge handle and the space below the coffee spout show use. Use the library's stable bucket for each part: clean below 20, used below 85, otherwise worn.

**Text.** Room numbers, booking panels, coffee buttons and food labels are readable close up and come from localized text or their product owner. No real brand, booth logo or company room theme.

**Detail with distance.** Full and reduced parts must look the same at the same pose. Combine desk items into one mesh for each desk before removing any. Never remove the glass strip, frames, monitors or people first. `level-of-detail` changes a part only when the difference passes the pixel check.

**Budget for one worst view.** The largest neighbourhood is 1,000 m² of `tech`: 100 positions, 13 glazed rooms (7 for four, 3 for eight, 1 for twelve and 2 private), 8 booths, 2 kitchens, one table and 1,000 ÷ 5.76, rounded up, 174 lights.

| Part | Count | Laptop triangles each | Laptop total | Phone triangles each | Phone total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Glass panel with channels | 35 | 36 | 1,260 | 36 | 1,260 |
| Glass door | 13 | 180 | 2,340 | 180 | 2,340 |
| Phone booth | 8 | 2,400 | 19,200 | 900 | 7,200 |
| Kitchen | 2 | 6,700 | 13,400 | 3,350 | 6,700 |
| Ping-pong table | 1 | 1,200 | 1,200 | 1,200 | 1,200 |
| Office light | 174 | 60 | 10,440 | 60 | 10,440 |
| Desk items | 100 | 240 | 24,000 | 90 | 9,000 |
| Booking panel | 11 | 40 | 440 | 40 | 440 |
| Total before shadows | | | 72,280 | | 38,580 |

On the laptop, booths, kitchens and the table also cast shadows: 19,200 + 13,400 + 1,200 = 33,800, for 106,080 in all. The limits for this item are 120,000 triangles, 16 draw calls, 1.0 ms and 8 MiB of textures on the laptop, and 45,000 triangles, 10 calls, 1.5 ms and 2 MiB on the phone, where these parts cast no shadows. All these limits are chosen and nothing here has been timed, so milestone 1 records the empty stage first. Furniture, screens, food, people and shell parts use their owners' budgets.

Textures are KTX2 files that become BC7 or ASTC 4 × 4, at one byte for each texel. The laptop has one 2048 colour sheet at 5.33 MiB with smaller copies, plus 1024 normal and surface sheets at 1.33 each: 8.0 MiB. The phone uses 1024 and two 512 sheets: 1.33 + 0.33 + 0.33 = 2.0 MiB.

**Review.** Build the booth, coffee machine, fridge, snack shelf, island and lights in Blender from scripts. Render each beside `bay`, the approved window in `art-reference-set`. Compare the booth with the Framery pictures and the tech room with the Vidyard article. Looks stay pending until a person approves them.

## Milestones

```json
[
  {"title":"Walk through a complete tech office","goal":"Deliver room counts, the 16 by 20 metre tech plan, the raised test stage, reception and 32 desks that a person can reach and use without blocked routes."},
  {"title":"Meet behind glass and call from a booth","goal":"Add glass walls and doors with a visible strip, furnished meeting rooms and quiet phone booths with correct sight, sound, occupancy and refusal."},
  {"title":"Take a snack, make coffee and play ping-pong","goal":"Add the open kitchen with real food stock, a fridge, a timed coffee machine and a working ping-pong table with enough space."},
  {"title":"Build cubicle floors and private offices","goal":"Add insurance, general, professional and small offices, with cubicle aisles, private rooms, a boardroom and a fixed order for removing rooms that do not fit."},
  {"title":"Make each desk and room look used","goal":"Add monitors, personal items, room bookings and light groups that follow real people, and save them across a reload."},
  {"title":"Break office glass and keep it broken","goal":"Make panes, doors and booths take damage, open real gaps, change sight and sound and stay broken until a repair."},
  {"title":"Fill offices and lobbies in both cities","goal":"Connect every published office unit and shared lobby, account for each omission, and meet reduced detail and performance limits on laptop and phone."}
]
```

## Acceptance checks

Nothing below has been run. Results come from code, data and arithmetic. Milestone 1 delivers `node tools/things/office-interiors-generator/check.mjs N OUT` for milestone N and output folder OUT. It also delivers `walk.officeInteriorsQA`, on localhost with `?qa` only: `stage(name, options)`, `actor(pose)`, `resident(id, pose)`, `press(actor, ms)`, `advanceTo(ms)`, `probe(from, to, kind)`, `power(on)`, `light(value)`, `clock(instant)`, `damage(id, cause)`, `programme(request)`, `events()`, `snapshot()` and `dispose()`. `clock` pins the game clock again, because `walk.step` does not move a pinned clock: every wait of game minutes below is a new pin and one step. `resident` also registers the body with perception's `track`. `light` sets the stage's light for perception.

**Setup.** Run on Ralph in headless Chrome with Metal, 960 × 540, scale 1, empty storage and no audio output. Use the capture harness with `when` `2026-06-16T12:00:00-04:00`, `sky` `Clear` and `seed` 421, and pose (17.65 E, 66.70 S), yaw 2.45, pitch 0.38. The adapter's `prepare` only builds the stage, because the harness fails a case whose player is over 0.10 m from its pose. Each player view is its own case with that pose. For direct probes, load with `?qa`, wait for `walk.things.ready`, call `walk.clockQA.pin(instant, sky)`, `walk.freeze()` and `await walk.go(17.65, 66.70, 2.45, 0.38)`, and advance with `walk.step(0.01)`.

**Stage O.** Build a 24 × 24 m floor with its top at 65.6905 m, centred at 17.65 E, 66.70 S. It wraps `patioHeight` and restores it on `dispose`. The 16 × 20 unit has its front to the south. Unit point (x, z) is at 9.65 + x east and 76.70 − z south. Yaw 0 faces north, and positive yaw turns toward the west. All poses below are world positions, and heights are above the stage floor. Stage `tech` forces the current look, `bench-pair` rows and `reception-slab`. A stage vanishes on reload, so checks that reload stage the same name again, with the same IDs, before comparing.

**Views.** "Player view" is the normal chase camera at the named pose. "Wide view" is an independent camera at (17.65 E, 82.70 S), height 16.0, yaw 0, pitch 0.760, with the stage option `open` hiding ceiling and lights. It aims at a point 0.8 above the centre: atan(15.2 ÷ 16) = 0.760. Its 56° lens covers 28° each way. The near edge is 25.9° from its axis and the far edge 11.9°, so all of the unit fits. Harness fixed cameras use the same positions.

**Limits.** Times are within 10 ms, positions within 0.005 m, and counts and points exact.

1. Milestone 1, player view. Stage `tech`. Put the player at (17.65, 75.05), which is unit (8, 1.65), yaw −0.40, pitch 0.30. Expect the reception desk, the clear aisle and the first desk row in view. Then walk forward at yaw 0 for 10 s. Expect no contact with a desk or chair and at least 1.20 of clear width at each step.
2. Milestone 1, wide view. Expect 16 bench pairs in four rows, 32 chairs, one reception desk and every rectangle of the tech table within 0.005. The milestone may show later rooms as marked outlines on the floor. Expect a route from both doors to all 32 chairs.
3. Milestone 1, edge case. Call `programme` for each profile and area in the worked table and compare every number. Also ask for `tech` at 9.9 m² and expect P = 1. Cancel a `prepare` before its result arrives, and expect no object, body or event left behind except one `failed` or cancelled result.
4. Milestone 2, player view. Put the player at (20.8125, 66.55), which is unit (11.1625, 10.15), yaw 0, facing the first panel of the west meeting room. Expect the table through the glass and the strip from 1.3875 to 1.4625. Hold forward for 2 s and expect the body to stop at the glass with no overlap. Then walk through the door beside it.
5. Milestone 2, wide view. Expect three glass rooms and three booths. The two rooms for 4 have two panels of 1.025 each, and the room for 8 has four of 0.9625. Each has one 0.95 opening. Doors must swing without touching a tucked chair.
6. Milestone 2, sound. Stage `panel`, one glass wall 24 m long with no other object and no background sound. Put a talker 1.0 m behind it. A listener 1.9 m from the talker costs 1.9 + 4 = 5.9 and must understand words. At 2.1 the cost is 6.1, so there are no words. At 7.9 the cost is 11.9 and the voice is heard. At 8.1 it is 12.1 and not heard. Repeat through a shut booth door: at 1.0 the cost is 9.0, so a voice without words, at 3.9 the cost is 11.9 and it is heard, and at 4.1 it is not.
7. Milestone 2, edge case. Put the player at (18.85, 70.19), yaw −1.5708, before the first booth. Have the player and a directed resident ask for it in one step. Expect one reservation and one refusal. Let the winner enter, shut the door and leave. Expect red only while occupied and fan and light off 60 s after the door shuts. Reserve again without entering, and expect release at 10 s.
8. Milestone 3, player view. Put the player at (14.85, 58.00), unit (5.2, 18.7), yaw 0, before the snack shelf with 72 units. Press E at 0. Expect contact at 450 ms, 71 units on the shelf, one in the hand and the hand back at 700. Repeat, move away at 440 ms and expect 71 still there.
9. Milestone 3, coffee. Put the player at (11.25, 58.00), yaw 0. Press E at 0. Expect the cup under the spout at 950 ms and 3 portions at 20,950. Repeat with power cut after 6.6, 6.7 and 19.9 s of filling. Expect 0, 1 and 2 portions, because 3 × 6.6 ÷ 20 = 0.99, 3 × 6.7 ÷ 20 = 1.005 and 3 × 19.9 ÷ 20 = 2.985.
10. Milestone 3, wide view. Stage `tech` with ping-pong forced on. Expect the kitchen and table inside their areas and the 1.20 exit route clear. Put the player at (24.642, 60.50), yaw 1.5708, at the east end. Press E and expect the existing rally to start, with the player's body at least 0.55 inside the area's edge: 0.908 − 0.35 = 0.558.
11. Milestone 3, edge case. Leave one apple. Have two people press in the same step and expect one apple moved once. Ask for coffee with no cups and expect a refusal and an unused machine. Set an outsider as actor and expect the snack to move by `take`, stay company property and add one case to its `thefts`.
12. Milestone 4, wide view. Stage `insurance` in the nineties look with 1.651 panels. Expect three runs, each with 28 panels, 29 posts and six stations: 84 panels, 87 posts and 18 places in all. Expect three private offices, two rooms for 4 and every route at least 0.90.
13. Milestone 4, player view. Stage `professional`. Put the player at (13.90, 72.70), unit (4.25, 4.00), yaw 0, in the private corridor. Expect solid doors on the left, assistants' desks on the right and a clear corridor. Walk to each of the eight offices and sit at its desk.
14. Milestone 4, edge case. Reduce the tech unit to 14 × 20 with the same requested counts, the staff door moved to (12, 20) and the second window cut to 11–13, because both would fall outside. Expect removals only in the stated order, one reason for each, both exits reachable and no overlap. Test cubicle requests for 29 and 30 positions and expect 2.438 and then 1.829 stations.
15. Milestone 5, player view. Assign 32 test people to `tech`. Put the player at (17.05, 72.00), yaw 1.20, pitch 0.20. Expect different devices and personal items, powered computers for all lit monitors and a clear 0.45 × 0.30 space at every user edge. Leave one computer, pin the clock 5 and then 15 minutes later and expect lock, then sleep.
16. Milestone 5, wide view. Pin 22:00 with one person at the northwest desk. Expect only that desk's zone lit. Move the person out, pin 22:20 and expect it off. Run the keys `synthetic-0` to `synthetic-999` through `screens`, `pong` and `dressing` and expect the exact counts in section 7.
17. Milestone 5, edge case. Pin 09:50. Book one room 10:00 to 10:30 and 10:30 to 11:00, and expect both. Ask for 10:15 to 10:45 and expect `taken`. Ask for 14 and 121 minutes and expect refusal. Leave the first booking empty, pin 10:10 and expect release. Save, reload and compare bookings, stock, lights and positions.
18. Milestone 6, player view. Repeat the pose of check 4 and punch the panel once. Expect 20 × 5 = 100 points, a free opening, one emitted `glass` sound with range 32, a hand cut by this breaking punch and standing neighbours. Walk through the gap. Speech through it must have no pane loss.
19. Milestone 6, wide view. Break the first panel of all three rooms and expect three gaps and no fallen neighbour. Without `breakage-and-debris`, expect at most 36 loose pieces and none after 30 s, while the gaps remain.
20. Milestone 6, edge case. Punch a booth door twice. Expect 50 points, cracks and no cut, then an opening and a cut. Call `damage(id, 'shove')` twice on a meeting pane and expect 50, then 0. Save, reload, stage again and expect the same damage. Finish one repair through the damage model's own call and expect only that pane restored.
21. Milestone 7, player view. Give the item one test building record with a lobby 8.00 deep and one tenant suite. Enter from the street door. Expect a mat, seats, directory place and 1.20 route in the lobby. Expect no invented company name for a second suite with no tenant.
22. Milestone 7, map result. Run `audit` with today's data and expect 0 placed and each candidate listed with its missing provider. With the finished providers, expect placed plus omitted to equal the number of published office units, and view one office of each profile from its door and from above.
23. Milestone 7, edge case. Change a tenant while the player is inside. Expect the old office to stay until the player has left and cannot see it. Then expect one new plan, no doubled object and unchanged addresses for kept positions.
24. Milestone 7, reduced detail. From the wide view and from the player poses of checks 1, 4 and 8, capture full and reduced detail with the same seed. Expect no colour channel to differ by more than 1 of 255. Move the camera across every change of detail and expect no visible step.
25. Milestone 7, performance. Stage a 1,000 m² neighbourhood on a stage enlarged to 40 × 25 with the counts in the budget table. After 10 s, record 600 frames without this item as the baseline, then 600 with it. The limits are chosen. Expect the 95th percentile added time to be at most 1.0 ms at 1280 × 720 and 1.5 ms on the phone profile at 844 × 390. Expect at most 16 and 10 calls, 120,000 and 45,000 triangles, and 8 and 2 MiB. At rest, expect no awake body.

## Out of scope

- Desk, chair, cubicle, table, board and counter models: `office-furniture`.
- Monitor, computer, television and network behaviour: `home-electronics`. Printers and webcams: `home-offices-and-study-rooms`.
- Compact staff rooms, supplies rooms and staff washrooms: `back-of-house-rooms`.
- Building shells, elevators, signs and parking: the building items and `building-elevators`.
- Employment, hours and pay: `employers-and-workplaces`. Daily routines: `office-workers-routines` and `tech-workers-and-startups`.
- Storefront agents and travel offices: `professional-office-suites`. Banks and clinics: their own items.
- Security and break-ins: `building-access-and-locks` and the heist items.
- Ping-pong rules: `game-table-tennis`.
- Authored campus rooms, which stay as they are.
