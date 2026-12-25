# Loose change, coin flips and rock paper scissors

## Summary

People lose coins, and the player can find a few behind couch cushions, in vending machine return cups, under bus seats and on sidewalks. The player can keep a quarter in hand, flip it at any time, and use a flip or rock paper scissors to settle something with a resident. Small stakes change hands as real cash, and both sides have the same chance. A loser, resident or player, may pay, ask for best of three, or walk away.

Numbers marked "chosen" were picked for this spec.

## References

All sources were consulted on 23 December 2026. No footage was watched or timed, because the drafting computer cannot play video, so motion times are chosen. The end of the acceptance checks lists what to compare with footage. "Excerpt" means that only a search result was read.

- [Royal Canadian Mint, 25 cents](https://www.mint.ca/en/discover/canadian-circulation/25-cents). A quarter is 4.4 g, 23.88 mm wide and 1.58 mm thick, in nickel-plated steel. Take these measurements.
- Excerpts for the [5 cents](https://www.mint.ca/en/discover/canadian-circulation/5-cents), [10 cents](https://www.mint.ca/en/discover/canadian-circulation/10-cents), [2 dollars](https://www.mint.ca/en/discover/canadian-circulation/2-dollars) and [loonie](https://en.wikipedia.org/wiki/Loonie) pages give 21.2 × 1.76 mm, 18.03 × 1.22 mm, 28 × 1.75 mm and 26.5 × 1.95 mm. Confirm these on the opened pages before modelling.
- [Budget 2012 questions and answers](https://www.budget.canada.ca/2012/themes/theme2-fs-fi-2-eng.html), excerpt. The penny left circulation and cash totals round to five cents. Take five cents as the smallest coin.
- [Bartoš and others, 350,757 coin flips](https://arxiv.org/html/2310.04153v3). Caught coins landed on their starting side 50.8% of the time, and heads came up 50.0%. Take the caught flip. Leave the bias out, because a player who can see the coin could profit from it.
- [Diaconis, Holmes and Montgomery, 2007](https://www.stat.berkeley.edu/users/aldous/157/Papers/diaconis_coinbias.pdf), excerpt. Hand tosses rose about a foot, stayed up for 0.44 to 0.56 s and spun 36 to 40 times a second. Take the height and time. Slow the drawn spin so that it can be seen.
- [Wang, Xu and Zhou, 2014](https://www.nature.com/articles/srep05830), excerpt. In repeated play, 360 students chose rock about 36% of the time, paper 33% and scissors 32%. People have habits.
- [World Rock Paper Scissors Association, science](https://wrpsa.com/science), excerpt. Players repeat their last throw about 44% of the time. Residents show this one habit.
- [World Rock Paper Scissors Association, rules](https://wrpsa.com/how-to-play), excerpt. Both players throw on "Shoot", ties are replayed and best of three is normal. Take the spoken count and the replayed ties.
- [YouGov on picking up coins](https://today.yougov.com/society/articles/20076-one-two-americans-would-stop-pick-penny), excerpt. 89% of people would stop for some coin, so residents do not react to it.
- [The Sims 2: Pets couch thread](https://www.neoseeker.com/forums/35816/t864645-couch/), excerpt. Sitting players can "Search Couch" and now and then get 1 to 10 Simoleons. Take a seated search with small, occasional finds.
- [Nintendo Life on Alex Kidd in Miracle World DX](https://www.nintendolife.com/reviews/nintendo-switch/alex_kidd_in_miracle_world_dx), excerpt. Its rock paper scissors boss fights are criticised as luck that blocks progress. No story, job or place may require winning one of these games.
- Project references: the code files and specs named below.

No published rate was found for coins left in vending machine returns. That rate is chosen.

## Player experience

You flop onto a couch in a student lounge. A left click with empty hands slides a hand down behind the cushion. You hear fabric, then a clink, and your hand comes back with a dime and a loonie on the palm. Most of the time it comes back empty.

You are walking and something glints on the concrete. It is a real coin, not a marker. You press E and pick it up. You spot another under a bus seat. At a vending machine you push the little flap with a finger.

You take a quarter out. Left click flicks it up, you catch it, slap it onto the back of your other hand and lift your fingers. Heads. You do it again while waiting for the bus.

You and Priya both want the last seat at a table. "Flip you for it?" She says "Tails" while the coin is still on your thumb. You both lean in, and she lets you have it. Another day you lose a loonie at rock paper scissors, and you can pay, say "Best of three?", or leave. If you leave, he remembers. If you play him often, you notice that he tends to throw the same thing twice.

A good version is quick, physical and honest. A bad version covers the city in glowing coins, pays better than work, stops the player with a full-screen game, decides the result after hearing the call, or has residents pay every time.

## Behaviour and numbers

### Coins and the money they come from

Coins are 5, 10, 25, 100 and 200 cents, the denominations that `checkout-counters-and-tills.md` uses. Unless a table below says otherwise, a found coin is drawn with weights 0.35, 0.30, 0.20, 0.10 and 0.05. These are chosen to make small coins common. The mean is 1.75 + 3 + 5 + 10 + 10 = 29.75 cents.

Found money comes from one account, `account('loose-change','cash','city')`. It is opened once per save by actor `world` with 1,000,000 cents. That is chosen: by the estimate under "How much this pays", it lasts more than 1,000 game days. A find is one transfer from this account to `["player","cash","purse"]`, by actor `loose-change`, whatever the number of coins. The ledger never compacts rows that touch the player, so each find adds one permanent row and an empty search adds none. Coins the player drops go back into the account. If the account is empty, no new coins appear. Nothing here creates money after the opening.

The ledger accepts a transfer only when its serial is exactly one more than the producer's last serial, and it has no method that returns the last one. This item therefore saves its own last serial for each producer name it uses. After a load, it asks `receipt(producer, serial)` about the saved number and the next one before it writes. Each side of a transfer needs the account's current revision, which comes from the rows of `wallet(owner)`, because `balance(id)` returns cents only. The phone's transaction list is written only by `CityState.record`, so finds and stakes change the cash total but add no line there.

### Where coins are

Each place is a **spot** with a permanent ID. A couch or machine ID is the building, the level, the prop name and its position rounded to 0.1 m, so adding furniture elsewhere does not change it. A bus ID is the stop code and row index. A sidewalk ID is its cell.

The game has no saved world seed today. On its first start on a save, this item draws one 32-bit integer from `Math.random` and saves it as the **change seed**. The content of a spot is a pure function of the change seed, the spot ID and the period number. Game minute means `game-clock` `now().instant` ÷ 60,000, rounded down. Period number = floor((game minute + offset) ÷ period length), and the offset is a hash of the spot ID, so spots do not all refill at midnight. The hash is 32-bit FNV-1a over the UTF-8 text `seed|label|spot|period|n`, followed by one mulberry32 step, chosen because it is short. Each draw uses its own label.

| Place | Period | Chance of coins | Number and kind | Mean per check |
|---|---|---|---|---|
| Couch | 7 days | 0.30 | 1, 2 or 3 at 0.6, 0.3, 0.1, usual mix | 0.30 × 1.5 × 29.75 = 13.4 cents |
| Vending return cup | 3 days | 0.10 | One: 5, 10, 25, 100, 200 cents at 0.10, 0.20, 0.50, 0.15, 0.05 | 0.10 × 40 = 4 cents |
| Bus seat row | 1 day | 0.06 | One, usual mix | 1.8 cents |
| Sidewalk, 64 m cell | 3 days | 0.05 | One, usual mix | 1.5 cents |

All periods, chances and mixes are chosen. Couches pay the most because the search takes longest, up to three toonies, 600 cents.

Only searched or emptied spots are saved, as a spot and period pair, which is deleted when its period ends. Reloading therefore never gives a second draw. At a period change, a visible coin changes only while the player is more than 40 m away or its room is not loaded. Forty metres is chosen because the largest coin stops being drawn at 29 m.

**How much this pays.** Four buses hold 73 rows, about 4.4 coins or $1.30 a game day. The 195 machines average 195 × 4 ÷ 3 = $2.60 a day if every one is checked. Two hundred couches with a free seat, an assumed count, would average 200 × 13.4 ÷ 7 = $3.83. Fifteen kilometres of sidewalk averages about $1.16. The total is about $8.90 for a full day, so work pays more.

### Searching a couch

The seat must be a `sofa-COLOUR` or `seat-COLOUR` prop, for example `sofa-grey`. There is no prop called plain `sofa`. `seat-tub` is a tub chair with no loose cushion, so it is excluded. `Room.prop` in `src/room.ts` gives each of these props one seat point at its centre. In about a third of cases it places a seated patron there instead, and then the player has no seat and the couch is not a spot. An `ActionPoint` does not say which prop it belongs to, so Milestone 2 adds an optional `prop` field to it, holding the prop name and placed position, and sets it in `Room.prop`.

The search is offered only while `life.seat.point` has such a prop, with `fists` selected and a free right hand. This item registers its own provider with `interaction-arbitration`, using slot `primary`, item `fists`, intent `use` and the label "Feel between cushions". The existing `equipment` provider offers nothing while the player is seated, and `player-activity-state` already allows `use` there.

| Time after press | Event |
|---|---|
| 0 s | Accept. Cannot be bought again until 1.20 s. No press is buffered. |
| 0 to 0.30 s | Hand reaches the gap between seat and back cushion, at the player's right. In `lounge()` in `src/furniture.ts` the seat cushion's top is 0.504 m up and the gap is 0.106 m behind the prop's centre. |
| 0.30 s | Contact. Fabric sound starts. |
| 0.90 s | Final. Money transfer, saved pair and clink happen in this order. |
| 0.90 to 1.20 s | Hand returns, open, with the coins or empty. Coins go into the pocket at 1.60 s. |

The 0.30 s reach matches `reach-and-press.md`. The others are chosen to feel unhurried. During the search, `player-activity-state` refuses `stand`. This item therefore offers its own E action, "Stop searching", with intent `cancel`. The player stays seated, and the next E stands as usual. The search is registered as cancelled by movement. Pressing E, moving, being hit or losing the seat before 0.90 s takes nothing and leaves the spot unsearched. After 0.90 s the money is the player's, even if the hand animation is cut short. Searching the same couch again in the same period plays the same motion and ends empty, so the label never reveals the contents.

A two-cushion sofa is one spot with one seat point, so the player cannot share it with a patron. Nobody reacts to a search, and it is not a crime. `perception` accepts only the actions listed in its `actions.ts`, and this item adds none.

### Vending return cups

Shared machines have no return slot today, so this item adds one. On the shared model, a cup goes at x 0.412, y 0.62 m on the front face. That is chosen as under the dark plate at y 1.232 and clear of the window, which ends at x 0.297. On the two Physics machines it goes at u 0.434, y 0.70, under the bill plate at y 0.992.

E on the cup, by direct hit only and at priority 160, pushes the flap. The hand touches at 0.30 s, the flap turns 35° inward over 0.10 s, the result is final at 0.45 s, and recovery ends at 0.63 s, which is 0.18 s later as in `reach-and-press.md`. The 35° and 0.10 s are chosen to show the inside of the cup. The coin, if any, shows on two fingers. The machine's own sale prompt stays on the rest of the face.

### Under bus seats and on sidewalks

These coins lie in view. E picks one up at priority 80, by direct hit only, within the usual reach. The hand contacts at 0.30 s, the money moves then, and recovery ends at 0.55 s, chosen for a short stoop. Moving before contact cancels it.

On a bus, a coin lies at the centre of one seat's width and 0.15 m in front of the row's origin. The seat legs end 0.093 m in front of the origin, so a coin of radius 0.014 m, whose near edge is at 0.136 m, clears them in every row. The seat's collision block closes the direct ray to the coin. The aim point is therefore the front lip, 0.26 m forward and 0.03 m up. The reach may pass under that one row and no other object.

Sidewalk cells use `sidewalkRuns(bounds, level, revision)` from `sidewalks.md` when it exists. Each 64 m of run is a cell, and the coin lies at a hashed distance along it, 0.2 m or more from the curb. Until then, the city is divided into 64 m squares. Each square tries up to 16 hashed points and uses the first that passes every test below. A square with no such point has no coin.

- The point is inside the loaded world and outside every building outline.
- `floorType` from `src/sound.ts` returns `paving` there. It does so for everything that is not grass or asphalt, so other tests are needed.
- `phys.wet` is false.
- The point is at least 0.2 m outside every carriageway and railway.
- `phys.blocked` is false for a circle of radius 0.2 m.

A square is tested only when its ground has loaded. The mean along a run is 1000 ÷ 64 × 0.05 = 0.78 coins per km.

A coin lies flat, 1 mm above the surface, tilted to the slope. It has normal metal reflection and no glow, icon or sound. Snow deeper than 10 mm, chosen as several coin thicknesses, hides and disables it until the snow goes or the period ends. The depth is `snowDepthM` from `sample` in `surface-weather-layer`, which is in metres, so the test is `snowDepthM > 0.010`. Rain does not move it.

### The coin in the player's hand

The player has one permanent inventory unit, a quarter of kind `coin`. There is only one, because the inventory journal is permanent and a unit for each coin would grow it forever. It stands for 25 cents of the purse, and can be taken out only when the purse holds that much. When not in hand, its place is `{anchor:'loose-change/purse', offsite:true}`, because a pocket holds only two things. Its size is 24 × 24 × 2 mm and its mass is 5 g, because the inventory accepts only whole numbers. Taking the coin out and putting it away each add one permanent journal entry. A flip adds none, because the coin stays in the same hold.

Three connections are needed before the coin works as a held item:

1. The hands that `controls` reports come from one function, `city.propHands`, which `src/things/held-props-and-grips/loose.ts` sets. It returns food orders and its own objects only. Milestone 1 makes it also return this coin when the inventory says the player holds it, as `{id, kind: 'prop', hands: 1, owner}`.
2. The item registers its own `interaction-arbitration` provider with slot `primary` and the coin's unit ID as `item`. A `bindUse` provider alone gives no labelled flip.
3. The flip is an action registered with `player-activity-state`.

Until `held-item-use.md` ships, "Take out a quarter" and "Put it away" are rows on the phone's Wallet page. Choosing one also closes the phone, because an open phone blocks every other action. Afterwards the coin is in the quick list. If a purchase leaves less than 25 cents, the coin goes back into the purse when the current flip ends.

### Flipping

With the coin selected, left click flips it. One timeline covers every flip, alone or with a resident.

| Time after press | Event |
|---|---|
| 0 s | Thumb cocks. Moving the coin away or being hit before 0.12 s cancels. |
| 0.12 s | Release. The side is drawn, saved and logged. Ping sound. |
| 0.12 to 0.62 s | Flight. |
| 0.62 s | Catch. |
| 0.80 s | Slap onto the back of the left hand. |
| 1.10 s | Fingers lift. The side can first be seen. |
| 1.40 s | Ready. |

The flight lasts 0.50 s, the middle of the 0.44 to 0.56 s reported. It leaves at 9.81 × 0.25 = 2.45 m/s and rises 9.81 × 0.25² ÷ 2 = 0.307 m, about a foot. The other times are chosen so that two people can look. Holding or clicking early does nothing. If the left hand is occupied, the coin is shown on the open right palm at the same times.

The drawn coin makes 12 half turns to end on its starting side or 13 to end on the other. That is 12 or 13 turns a second. Real coins turn about 38 times a second, which would flicker at 60 frames a second.

Heads and tails each have probability one half. The draw is the hash of the change seed, the label `flip` and a saved counter that rises by one per flip. It does not read the player, the resident, the stake, the call or the starting side. The save happens before anything can be seen, so reloading never gives a second chance.

Up to 2.5 m/s, a brisk walk, the coin travels with the player and is always caught. The coin escapes if the player jumps, falls, is hit, enters a vehicle, or changes speed by more than 2.5 m/s during the flight. It then becomes a body from `registerBody` in `physics-and-ragdoll`, with its current velocity. Physics cannot be told which face to land on, so the body decides only where the coin goes. This item draws the turning itself and brings the coin to rest on the side already drawn, which counts. If it goes into water, down a drain or outside loaded ground, the flip has no result. A coin hits a ceiling only under 0.307 m above the hand. In that case it turns back at the ceiling and is caught at the time it arrives.

On a miss, drop or throw, 25 cents moves from the purse to the pool when the coin leaves the hand for good. For a missed catch that is at 0.62 s. Picking it up moves the money back. While it lies there, no quarter can be taken out. After 7 game days it is lost: the unit returns to its purse place and can be taken out again. If the transfer is refused, the coin returns to the hand.

### Agreeing to settle something

Talking to a resident offers "Flip you for it?" and "Rock paper scissors?" among the normal lines. `talk` in `src/connections.ts` works only with somebody in `crowd.selected`, which needs a numeric city ID. The person must be under 3 m away, less than 1 m higher or lower, visible and not in an active encounter. The player must not be seated, driving or in custody. A person that another activity creates outside that list cannot be asked.

Choosing a line offers the terms: just for fun, a quarter, a loonie or a toonie, which are 0, 25, 100 and 200 cents. Terms that either person cannot cover are not shown.

An open talk panel is a focus, and a focus blocks flips and throws. The contest therefore alternates between the panel and play:

1. The terms are agreed in the panel. The panel closes, which also clears `crowd.hold`.
2. In the same step, this item sets `crowd.hold` to the resident's numeric ID, so a walking resident stays. `crowd` copies the entries of `crowd.selected` again as it updates, so the item looks the resident up by ID each step and never keeps the object.
3. The flip or the count runs with no panel open.
4. The panel opens again for "Heads" or "Tails" and for the responses.
5. At the end, the item clears `crowd.hold` if it still holds this resident.

Three kinds of settlement exist:

- `bet`: the loser pays the stake.
- `pays`: "Loser buys." This appears when a counter with a posted price is within 4 m. The stake is that action point's product price, which `src/city-state.ts` holds in whole dollars, from $2 to $14. The loser hands that amount to the winner. A player who wins can then order normally. A resident who wins keeps the money, because residents do not order at counters today.
- `first`: who goes first or gets the thing. No money moves. The feature that asked receives the winner and acts on it.

A resident's stake limit and wallet follow the plan in `tabletop-minigames.md`, which is not built. Today a resident's wallet account reads as 0 cents until something opens it. If it is still unopened when terms are first offered, this item opens it once as actor `world`. The account belongs to a physical wallet in the inventory, so a resident without that wallet plays only for fun. The opening amount is 2,000 + 500 × floor(17u) cents, with u drawn from the hash of the change seed and the resident ID. The limit is 15% of their cash × (0.5 + r), where r = 0.5 + risk ÷ 100, or 0.5 until traits exist. At r = 0.5, $20 allows $3.00 and $100 allows $15.00, so every newly opened wallet can cover a toonie. A resident plays one staked game and three for fun with the player per game day, chosen to stop farming.

The chance that a resident agrees is clamp(0.55 + 0.25g + 0.1 × min(trust, 2) − 0.3 × busy, 0.1, 0.95). Here g is a sportsmanship value from 0 to 1, hashed from the resident ID. `personality-traits.md` plans no such value. Busy is 1 when their next appointment is within 10 minutes and 0 otherwise. No service gives a street resident's next appointment today, so busy is 0 outside tests until one does. The least is 0.55 − 0.3 = 0.25 and the most is 0.55 + 0.25 + 0.2 = 1.00, clamped to 0.95. The coefficients are chosen so that a typical stranger agrees about two times in three. The answer is drawn once per resident, terms and day. Trust is `data.people[id].trust` in the city state. A resident with trust below 0 always refuses.

### A coin flip with a resident

If the player has the quarter in hand, the resident calls heads or tails, each with chance one half, and the call is spoken and logged before the player can release. If the player does not flip within 20 s, chosen as a long social pause, the resident gives up without blame.

Otherwise the resident flips their own quarter on the same timeline. The side is drawn and logged at release. They cover the coin at 0.80 s and say "Call it." The player chooses "Heads" or "Tails", and the hand lifts 0.30 s later. After 20 s with no call, the resident puts the coin away and nothing is owed. The resident's coin is only a prop.

### Rock paper scissors

The two must stand within 1.4 m, chosen so that both fists fit in the view, and face each other, or the resident says "Step closer". The camera stays with the player. The count starts 0.4 s after agreement.

| Time after count starts | Event |
|---|---|
| 0 s | The resident's throw is drawn and logged. Both fists are up and closed. |
| 0.5, 1.0, 1.5 s | Fists drop on "Rock", "Paper", "Scissors". |
| 2.0 s | "Shoot". The player's buttons are read once. Both throws lock and the outcome is saved. |
| 2.0 to 2.1 s | Both hands open together. |
| 2.9 s | A tie starts the next count. Otherwise the loser responds. |

The half-second beat is chosen as an easy speaking pace. At the cue, no button held means rock, left means paper, and right means scissors. If both are held, the one pressed later counts. Presses at or after the cue are ignored. Both fists look the same until the cue. The first time, one HUD line explains the buttons. On touch, holding the primary button is paper. Scissors needs a second button, so Milestone 5 adds one that shows only during a count.

During the count, the primary action belongs to the game as a continuation at priority 240. A left click cannot swing a fist. `src/input.ts` reads only button 0 today, so Milestone 5 adds the right button for this session only. Movement still works. Moving more than 2.2 m apart ends the game: before "Shoot" it is void, and after it, it counts as walking away.

Residents throw rock, paper and scissors with equal chance in the first throw. In later throws of the same match, ties included, they repeat their last throw with chance 0.44 and use each other throw with chance 0.28. They never read the player's buttons, call or history.

Against a likely repeat, the best throw wins 0.44, ties 0.28 and loses 0.28, so it wins 0.44 ÷ 0.72 = 0.611 of decided throws. A single match starts with an even throw, so a perfect reader wins 1/3 + 1/3 × 0.611 = 0.537 of them. A reader who won the first round of a best of three wins it with chance 1 − 0.389² = 0.849, compared with 0.75 for even play.

### After the result

A resident who loses chooses one response, drawn when the result is saved. Let q = stake ÷ their limit, from 0 to 1.

- **Walk away:** clamp(0.04 + 0.16(1 − g) + 0.10q − 0.05 × min(trust, 2), 0.02, 0.30).
- **Ask for best of three:** 0.25 + 0.15q − 0.10g. Only after a first result.
- **Honour it:** the remainder.

The coefficients are chosen so that good sports usually honour a loss. The worst case, g = 0, q = 1, gives 0.30, 0.40 and 0.30. The best case, g = 1, q near 0, trust 2, gives 0.02, 0.15 and 0.83. With stake 0 there is nothing to walk away from, so that chance is added to honouring. For `first`, the winner is returned in either case.

Best of three counts the round already played, keeps the stake and cannot be asked for twice. If the player refuses, the resident draws again between honouring and walking, in the same proportion.

A player who loses can say "Here you go", ask "Best of three?", or leave. The resident agrees to the player's request with the chance a that they would have asked for one themselves. The offer is therefore even: the player wins 0.5(1 − a) + 0.5a × 0.75 + 0.5a × 0.25 = 0.5.

Payment happens when the hands touch, 0.30 s after the choice, as one transfer between the two wallets. No money is held beforehand. If the loser cannot pay by then, the resident says so, nothing moves and the game is recorded as unpaid.

A resident who walks away says a short line and turns away, and the item clears `crowd.hold`. One with a route continues along it, and one without stays, facing away. The player is not paid and can follow or talk later. Following somebody for 8 s still lowers their trust.

A player who moves 2.2 m away or closes the talk without paying has walked away too. This has three effects:

- **Memory and trust.** This item makes one `residents.commit` with three changes. The relationship change lowers trust toward the player by 1. The observation has kind `observation`, the resident's ID, channel `direct`, and the player as actor. The fact, under this item's name as provider, holds the unpaid stake. The existing city link copies the new trust to `data.people`. `wagering` decides whether the fact becomes a debt.
- **Refusal.** The resident refuses games for 7 game days. The end of that period is in this item's own save, because trust alone cannot hold it. Trust drifts back by one point in 7 days, and Apologize can reset it at once.
- **No gossip.** `reputation-and-gossip` carries only the station shove story, so nobody else hears of the unpaid stake. A later item can spread it through `onOutcome`.

## States and edge cases

A contest moves through `offered`, `agreed`, `ready`, `running`, `locked`, `response`, and ends as `paid`, `settled`, `unpaid`, `declined` or `void`. Only one contest can exist at a time.

| Situation | Result |
|---|---|
| Hit, arrest, fire alarm, resident flees, or either person falls, before the lock | `void`. Nothing is owed. |
| The same after the lock | The result stands. Payment waits up to 60 s, then `unpaid` with no loss of trust. |
| Player enters a vehicle, sits or travels | Same as walking away. |
| Map or hidden browser tab during a flip or count | The game's frame loop stops, so time stops. An RPS count starts again from 0 s with the same resident throw. |
| Phone or another panel opens during a flip or count | The game does not pause for these, and the panel cancels the action. Before release, a flip is cancelled. After release, the coin is caught and the drawn side counts. An RPS count waits, then starts again from 0 s with the same resident throw. |
| Resident leaves `crowd.selected`, for example at a scene change | Same as a reload at that point. |
| Reload before the lock | `void`. A drawn flip counter is not reused. |
| Reload after the lock | The response opens again if the resident is present, otherwise `unpaid` with no loss of trust. |
| Same press arrives twice | The contest ID and serial make the second a duplicate. One transfer. |
| Ledger refuses a payment | No hand contact, no money, `unpaid`. If the refusal is `stale`, the item reads the revisions again and tries once more first. |
| Resident commit is `stale` | The item reads the resident again and tries once more. The commit is never made inside a resident listener, where it would be refused. |
| An unknown kind reaches `settle` or `spots.register` | The call throws an error that names the kind. Nothing is stored. |
| Pool cannot cover a find | The spot is treated as empty. |
| Save fails after a find | Both the pair and the transfer are retried from the same receipt, as economy does. |
| Couch removed, room changed or prop moved more than 0.1 m | The old ID is dropped and the new one is drawn. |
| Coin on ground covered by a vehicle or closed door | The usual line of sight refuses it. |
| A wall, glass or counter between two people | The game is not offered. |
| Bus leaves the yard or the player is on shift | Its spots unload. Contents are the same when it returns. |
| Clock jumps by days | Period numbers change once. No catch-up finds are created. |
| Time set backwards | Periods already searched stay searched while saved. |
| Night | Coins get only the light that is there. No outline is added. |
| Wind | No effect on a flip. |
| Two residents near | The one in the conversation plays. Others may watch. |
| Another feature holds the hands | Coin and RPS choices are not shown. |

Residents who do not speak, are working at a till with a customer waiting, or are asleep do not offer these lines. A resident whose `age` in `resident-model` is under 19 plays only for fun, a chosen limit that keeps stakes between adults.

## Interfaces

The code goes in `src/things/loose-change-and-coin-flips/`: `index.ts` for pure rules, `live.ts` for the scene and `thing.ts` for registration. It requires `save-state`, `economy`, `inventory-and-ownership`, `player-activity-state`, `interaction-arbitration`, `game-clock`, `resident-model`, `relationships`, `held-props-and-grips`, `physics-and-ragdoll`, `surface-weather-layer`, `localized-text-system` and `audio-system`. All of these have code today, and `ctx.get` works only for names in this list. Items without code, such as `held-item-use`, must not be listed.

**Failure at startup.** If `setup` throws, the feature host stops every feature, not just this one. `setup` must therefore not throw for a problem that is only its own. A bad saved record, a refused pool opening or a missing sound is logged, and the part that needs it is switched off for that session. An error in `update` releases only this feature and those that require it.

**Provided**

- `spots.contents(id, minute)`, `spots.take(id, actor)` and `spots.register(kind, id, place)`. Litter and furniture items can register their own places. The kinds are `couch`, `cup`, `bus` and `sidewalk`.
- `settle({id, kind, stake, resident, game, source, signal})`. It returns a promise of `{state, winner, rounds, stake}`. The kinds are `bet`, `pays` and `first`. `resident` is the canonical ID that `residents.resolve('city', number)` returns. `source` names the caller, for example a tabletop lobby or a counter. `signal` is the caller's `AbortSignal`, and aborting it before the lock ends the contest as `void`.
- `onOutcome(listener)`, a subscription that returns its own removal function. The event has the minute, parties, stake, state and who walked away. Events are queued and delivered after the step that saved them. An error in one listener is logged and does not stop the others.
- `flip.last()` for features that show or remember a flip.

**Used**

| Need | Now | When the other item ships |
|---|---|---|
| Found money, stakes | `economy` transfers with current revisions | The same |
| Coin unit | This item's own arbitration provider and hand source | `held-item-use` selects it |
| Couch seat | `life.seat.point` and the new `prop` field on it | `sofas-and-armchairs` supplies the seat ID and gap |
| Return cup | This item's cup and offer | `vending-and-self-checkout-screens` owns the flap. This item still owns the drawn coins. |
| Ground coins | This item's cells | `street-litter` may place coins with litter through `spots.register` |
| Hand motion | Poses in `gestures.ts` style | `emotes-and-gestures` plays named clips `coin-flip`, `rps-count`, `offer-coin` |
| Debts and arguments | A resident memory and the `onOutcome` event | `wagering` subscribes and owns the debt |
| Sportsmanship | Hash | The same, until a trait supplies it |
| Risk | r = 0.5 | `modifiers(personId).risk` from `personality-traits` |

`street-litter`, `wagering`, `emotes-and-gestures` and `sofas-and-armchairs` have no specs yet, so these names are proposals.

**Who decides conflicts.** Economy decides whether money moved, this item decides who won, and interaction arbitration decides which press wins. The `returned` event planned in `vending-and-self-checkout-screens` fills a cup with coins a customer left for 60 s, and replaces the drawn content until taken. That money is in the machine's own account, so the vending item makes that transfer. `wagering` may forbid a stake but may not change a result. Physics owns a loose coin's motion.

**Changed files and their callers**

- `src/connections.ts`, `talk`: two choices beside the directions choice. Every resident conversation calls it. No connections test file exists, so add one that checks that custody, trust below 0 and an active encounter hide them. Run `tests/city-life.test.mjs`, `tests/encounters.test.mjs`, `tests/relationships.test.mjs` and `tests/resident-model.test.mjs`.
- `src/things/held-props-and-grips/loose.ts`: `city.propHands` also asks a list of added sources, and this item adds the coin to that list. Run `tests/player-activity-state.test.mjs`, `tests/interaction-arbitration.test.mjs` and `tests/inventory-and-ownership.test.mjs`.
- `src/room.ts`, `Room.prop`, and the `ActionPoint` type in `src/actions.ts`: the optional `prop` field. Every room with furniture calls it. Run `tests/rooms.test.mjs`.
- `src/crowd.ts`: a new optional `guests` list, which puts a person with a numeric city ID into `crowd.selected`. `personal-records.md` plans the same hook in its Milestone 4, so whichever ships first adds it.
- `src/main.ts`: the `changeQA` getter on `walk`.
- `src/furniture.ts`, `vendor`: the cup. It is the builder for `vend` and `drinks`. If a detailed model is supplied for either name, edit that model and its builder together.
- `src/eng-physics-study.ts`, `vending`: the cup on two machines. Run `tests/eng-physics.test.mjs`.
- `src/input.ts`: right button and second touch button, only during a session. `tabletop-minigames.md` also plans this, so whichever ships first exports it.
- `src/connections.ts`, `wallet`: the two rows for the coin.
- Text goes through the localized text system.

The rider coins in `src/duty.ts`, the coin experiment in `src/m3-lab.ts` and the league toss in `sports-rules.md` do not change.

**Saved record.** Change seed, flip counter, contest counter, last ledger serial and last resident serial, searched pairs, the dropped coin's position and minute, at most one open contest, counts per resident per day, and the minute each refusal ends. A pair is about 60 bytes. Above 2,000 pairs, or 120 KB, the oldest are dropped, a limit chosen to keep the save small.

**Test controls.** None of these exists today. `walk.changeQA` will exist only with `?qa`, and provides:

- `seed(number)`, which replaces the change seed, and `force(label, values)` for named draws.
- `fixture(name, x, z, yaw)`. A couch comes with its seat point and collision, a machine with its cup, and `counter` with a normal snack sale point and its posted price.
- `resident(number, x, z, yaw, {g, trust, cash, busy, to, fresh})`. It uses the `guests` hook with a numeric city ID, creates the resident record and wallet, and gives a straight route when `to` is set. `fresh` clears that resident's daily counts and refusal, so that a check can play more than one staked game.
- `stand(x, y, z, yaw, pitch)`, which calls the player's `teleport` after the area has loaded.
- `purse(cents)`, which uses `city.state.money.adjust`, and `pool(cents)`.
- `press(control, down, atSeconds)` and `advance(seconds)`. `advance` steps the game at 60 steps a second and applies the frame loop's own test for the map, because `walk.step` runs even when the map is open.
- `camera(x, y, z, tx, ty, tz, fov)`, `trace()`, `spots(kind)`, `count()` and `detail(full)`.

Fixtures and test residents vanish on reload. A check that reloads must place them again at the same position, which gives a couch the same spot ID.

## Coverage

These counts were obtained on 23 December 2026 on this copy.

Buses were counted in Node by importing `src/terminal-plan.ts` and adding up `busRows` for each entry in `layovers`. It printed `4 73 174`: four parked buses, 73 rows and 174 seats. By stop, the rows are 12, 12, 12 and 37. The bus at stop 1078 is absent while the player is on its shift, leaving 61 rows.

Vending machines are those listed in `reach-and-press.md`, not recounted here: 193 shared props and 2 Physics machines, 195 in all.

Couches could not be counted, because building the rooms needs the `three` package, which is not installed on this computer. Milestone 6 delivers `node tools/things/loose-change-and-coin-flips/coverage.mjs`. It must build every venue and level with `tests/world.mjs`, then print the number of `sofa-*`, `seat-*`, `vend` and `drinks` props by building, how many couches have a free seat point, and each one without a reachable spot. The number it prints replaces the assumed 200.

Sidewalk coverage is all walkable paving that the terrain covers. The same script prints the number of 64 m cells with a valid point. Every resident in `crowd.selected` who can converse can play.

## Art direction

**Coins.** Five coins are modelled at the Mint's sizes. Each has 32 sides, a raised rim and two relief faces. The faces are original drawings: a heron, a maple key, a streetcar, a mill and a bridge, with a fictional woman's profile on heads. No Mint design is copied. The value can be read in the hand. The loonie is brass with 11 flat edges, and the toonie has a brass centre in a steel ring. Use the shared steel and brass materials, with bright edges and dull recesses. Coins found outside are more worn.

**Budget.** One coin has 60 cap triangles and 64 edge triangles, 124 in total. All loose coins share one instanced mesh and one draw call. At most 24 are drawn: 24 × 124 = 2,976 triangles. Hand coins add at most two meshes, 248 triangles and 2 draw calls.

**Texture.** One 512 × 512 atlas holds ten faces of 128 × 128 px, which use 163,840 of 262,144 px, and edge strips. Colour, normal and packed roughness maps in KTX2 at 1 byte per pixel, with mipmaps, take 3 × 262,144 × 1.333 = 1.05 MB. They load once.

**Return cup.** A steel cup 90 mm wide, 55 mm high and 45 mm deep has a hinged clear flap. It adds at most 60 triangles to the machine's geometry and no draw call. The moving flap is a separate mesh only while used.

**Hands.** No code moves separate fingers today. This item therefore supplies three right-hand meshes: closed, open and two fingers. Each has at most 600 triangles and uses the person's skin material. The body's own hand is scaled down while one is shown, with a 12 mm overlap at the wrist. Two people show 1,200 triangles and 2 draw calls. The closed hand also flips the coin and the open one shows it. When the body gains fingers, these meshes are removed.

**Detail with distance.** At 540 px high and a 55° view, an object of size s metres at distance d is 540 ÷ (2 × tan 27.5°) × s ÷ d = 518.7 s ÷ d px. A 28 mm coin is 14.5 px at 1 m and 0.5 px at 29 m, below which coins are not drawn. Beyond 6 m, at 2.4 px or less, they use an 8-sided shape of 28 triangles.

**Sound.** The six sounds are thumb ping, catch, slap, coin on hard floor, fingers in fabric and cup flap. Outdoor pickup is as quiet as a real one 1 m from the ear, chosen to avoid a reward chime.

Compare the coin and cup with the approved Bench and Stop sign from `art-reference-set.md`, at the same exposure. The steel must not look brighter or cleaner than the sign's face.

## Milestones

```json
[
  {"title": "A quarter in hand that can be flipped fairly", "goal": "Deliver the coin art, the quarter as one inventory unit backed by the purse, the pool account that a lost coin goes to, the full flip timeline with misses and drops, the saved fair draw, sounds and the test controls."},
  {"title": "Change in couches and vending return cups", "goal": "Deliver payments for finds, spot contents and periods, the seated couch search, return cups on shared and Physics machines, and saving without a second draw."},
  {"title": "Coins under bus seats and on sidewalks", "goal": "Deliver visible loose coins on parked buses and paved ground, their pickup, snow handling, and distance detail with one draw call."},
  {"title": "Flip a coin with a resident for a small stake", "goal": "Deliver the talk choices, agreement and stake limits, calls made before the result is known, payment, best of three, walking away and resident memory."},
  {"title": "Rock paper scissors with any resident", "goal": "Deliver the count, three hand shapes, button reading at the cue, the resident throwing habit, ties, touch controls and the same responses to a loss."},
  {"title": "Who pays, who goes first, and full coverage", "goal": "Deliver the loser-buys and goes-first settlements for other features, the outcome event, the coverage script with every spot reachable, and the performance limits."}
]
```

Each milestone shows only what works. The talk panel offers the coin flip in Milestone 4, rock paper scissors in Milestone 5 and "Loser buys" in Milestone 6. Until then, `settle` accepts only `bet`.

## Acceptance checks

These checks come from code and arithmetic. None has been run, and none can be until its milestone delivers its controls.

**Common setup.** Use a fresh page with `?qa`, empty storage, 960 × 540 px at pixel ratio 1, and a capture harness case with `when: "2026-12-19T12:00:00-05:00"`, `seed: 17`, `sky: "Clear"` and `pose: [57.8, 59.6, 0, 0.18]`. The harness freezes the game, sets the clock, goes to the pose, waits for loading and draws the frame. Its `seed` sets `Math.random` only, so also call `changeQA.seed(17)`. Move game time with `walk.city.elapse(minutes, reason)`, never by replacing `Date.now`.

Milestone 1 delivers `walk.changeQA` with every control except these. Milestone 2 delivers `fixture` and `spots`. Milestone 3 delivers `stand` and `detail`. Milestone 4 delivers `resident`. Milestone 6 delivers `count` and the `counter` fixture.

S is that pose. Its ground height is G = `walk.plan.terrain.at(57.8, 58.1)`. In `public/assets/cover.bin`, the ground code at S and at every outdoor standing point below is 4, which is paved, except in check 22, which is grass. `campus.json` lists no lamp or tree within 5 m of S. Yaw 0 faces north, and a fixture with yaw 0 faces south, towards S. Captures from `changeQA.camera` do not follow the player. Its field of view is 55° unless stated. All coordinates are metres east, up and south.

1. **Milestone 1, normal view.** At S, call `purse(1000)`, take out the quarter, `force('flip', ['heads'])` with heads up, and press left at 0 s. Capture from the player's own camera at 0.37, 0.80 and 1.10 s. At 0.37 s the coin is 0.307 m, within 0.02 m, above its release point. At 0.80 s it is covered. At 1.10 s heads is visible. The trace has the draw at 0.12 s and the first visible side at 1.10 s. The purse stays at 1,000 cents.
2. **Milestone 1, wide view.** At S, capture the same flip at 0.37 s from `camera(60.8, G+1.6, 59.6, 57.8, G+1.2, 59.6)`. The camera is 3 m to the side. The quarter is about 518.7 × 0.02388 ÷ 3 = 4.1 px wide when facing the camera. The whole body and both hands are in view, and the coin is not inside the head or arm.
3. **Milestone 1, edge case.** With 1,000 cents, flip and force a jump at 0.20 s. The coin is not caught, and it settles on the drawn side. The purse is 975 and the pool is up by 25. While it lies there, the Wallet page does not offer the quarter. Pick it up: 1,000 again. Repeat, await `walk.things.flush()`, reload while it lies there, and confirm one coin, 975 cents and the same position. Call `walk.city.elapse(10080, 'test')`: the coin is gone, the quarter can be taken out and the purse is still 975. In each case the inventory journal grows by one entry for each take-out, loss of hold and pickup, and by none for a caught flip.
4. **Milestone 1, fair draw.** In a Node test, draw 100,000 flips for seed 17. Heads must be between 49,368 and 50,632, which is 50,000 plus or minus 4 × √(100,000 × 0.25) = 632. Repeat with the starting side reversed: the sides drawn are identical. Reload between release and reveal: the next flip uses the next counter, never the same one.
5. **Milestone 2, normal view.** At S, call `fixture('sofa-grey', 57.8, 58.1, 0)`, sit with E, and `force('couch', [[10, 100]])`. Press left at 0 s. At 1.10 s the palm shows a dime and a loonie from the player's own camera. The purse rises by 110 cents at 0.90 s in one ledger row. Press again: the hand returns empty and no row is added.
6. **Milestone 2, wide view.** Place `fixture('vend', 57.8, 58.1, 0)` and capture from `camera(57.8, G+1.5, 61.1, 57.8, G+0.95, 58.1)`. The whole 1.923 m machine is visible. First call `walk.go(60.3, 62.6, 0, 0.18)`, which puts the player behind the camera. The cup is centred 0.412 m to the right of the machine's centre line and 0.62 m up, does not touch the window and has the same steel as the plate above it. Then return to S. Aiming at the cup shows only its prompt. Aiming at the window never shows the cup's prompt.
7. **Milestone 2, edge case.** Start a couch search with a forced find and press E at 0.80 s. The search ends, the player is still seated, no money moves and the spot is still unsearched. Press E again: the player stands. Sit, search again to 0.95 s, await `walk.things.flush()`, reload, and place the same fixture again: the money is there once and the spot is empty. Set `pool(0)` and force a find in a second couch: the hand is empty. Call `walk.city.elapse(10080, 'test')`: the period number rises by exactly one, and the search follows the new hash. A `seat-tub` fixture offers no search.
8. **Milestone 2, frequency.** In Node, evaluate 100,000 couch spots for one period. Those with coins must number 30,000 ± 580, since 4 × √(100,000 × 0.3 × 0.7) = 580. The mean value per check must be 13.4 ± 0.6 cents. Cups with coins must number 10,000 ± 380.
9. **Milestone 3, normal view.** On the bus at stop 1262, force a quarter in row index 8, seat 0. By the code, its floor is 6.688 m and the coin is at 93.067 east, −446.684 south. Capture from `camera(92.65, 7.588, -447.47, 93.067, 6.69, -446.684)`. The camera is √(0.89² + 0.90²) = 1.27 m away, so the coin is about 518.7 × 0.02388 ÷ 1.27 = 9.8 px across. It lies on the floor and touches no leg. Then call `stand(92.786, 6.688, -447.214, yaw, pitch)`, with the two angles set to face the front lip at 93.015, −446.781. That point is in the aisle by the plan, 0.49 m from the lip. The pickup is offered, and E adds 25 cents. `stand` is needed because `walk.go` takes no height.
10. **Milestone 3, wide view.** Move the player with `walk.go(60.3, 62.6, 0, 0.18)`, beside the camera and out of its view. Force one toonie on the paving at 57.8, 59.6 and capture from `camera(57.8, G+1.65, 62.6, 57.8, G, 59.6)`. The camera is √(3² + 1.65²) = 3.42 m away, so the coin is about 518.7 × 0.028 ÷ 3.42 = 4.2 px wide. It has no glow or marker, and does not flicker over 60 frames of a slow camera turn. The bus coin check repeated for all 73 rows and 174 seats finds no coin inside a leg or outside the floor.
11. **Milestone 3, edge case.** Force a coin at 57.8, 58.1. Its surface name is what `ground(57.8, 58.1)` in `src/things/environment-state/local.ts` returns. After the item has sampled that point, use the existing `walk.surfaceWeatherQA.correct` to set its `snowDepthM` to 0.011: the coin and its prompt are gone. Set it to 0.009: both return. Set it to `null` to remove the correction. Then clear the forced draw, find a sidewalk spot with `spots('sidewalk')` whose content differs between this period and the next, and stand 5 m from it. Call `walk.city.elapse(4320, 'test')`: nothing changes in view. Move 41 m away and return: the new period's content is shown.
12. **Milestone 3, reduced and full detail.** With the player and camera of check 10, place 24 toonies 0.1 m apart in a row centred on 57.8, 56.728. The centre is √(5.872² + 1.65²) = 6.1 m from the camera, and the ground code along the row is 4. Capture with `detail(true)` and `detail(false)`. No pixel may differ by more than 8 of 255 in any channel. Then use `camera(41, H+1.65, 65, 69.8, H, 65)`, where H is the terrain height at 69.85, 65. It looks along a paved strip with no lamp or tree on it in the map data. Place one coin at 69.85, 65, which is 28.9 m away, and then at 70.05, 65, which is 29.1 m away. Compare each frame with one that has no coin: the same limit applies.
13. **Milestone 4, normal view.** At S, call `purse(1000)` and place `resident(990001, 57.8, 58.4, π, {g: 1, trust: 0, cash: 6000, busy: 0})`, 1.2 m away and facing the player. The number is chosen, and the control must refuse it if the city already uses it. Take out the quarter, talk to the resident, force agreement and choose a loonie. The panel closes and `crowd.hold` is 990001. Force call tails, result heads and response `honour`, then press left. The trace order is call, draw, result visible, response, one 100-cent transfer. The player is up 100 cents and the resident down 100. At the end `crowd.hold` is clear. The coin and both faces can be seen at 1.10 s.
14. **Milestone 4, wide view.** Capture check 13 at 1.10 s from `camera(61.8, G+1.6, 59, 57.8, G+1.1, 59)`. Both people are fully in view, stand 1.2 m apart and look at the coin. Their bodies do not overlap. Repeat with `to: [54.8, 58.4]`: after payment, the resident turns west and walks along that route without passing through the player. With no `to`, they stay in place.
15. **Milestone 4, edge case.** Lose a loonie and walk 2.3 m away. No money moves, and trust goes from 0 to −1 in both `resident-model` and `data.people`. The resident has one new observation and one new fact, and no gossip is created. Choose Apologize: trust is 0, but the game choices are still missing. They are missing after `walk.city.elapse(10079, 'test')` and return after one more minute. For each case below, place the resident with `fresh`. Repeat with a resident who loses and forces `walk`: the player is not paid and that resident's trust does not change. Force `three` with the player ahead 1 to 0, then two losses: the player pays once. Reload after the result and before payment, and place the resident again without `fresh`: the side is unchanged and the response opens again. Without the resident, the state is `unpaid` and trust does not change.
16. **Milestone 4, response rates.** In Node, 100,000 responses at g 0.5, q 0.5, trust 0 must be 17,000 ± 475 walking, 27,500 ± 565 asking and 55,500 ± 629 honouring, each four standard deviations. At g 0, q 1 the three chances are 0.30, 0.40 and 0.30. No combination gives a chance below 0 or a sum other than 1.
17. **Milestone 5, normal view.** With the resident of check 13, agree to play for fun and force their throw to scissors. Hold nothing. Capture at 1.5 s and 2.1 s after the count starts. At 1.5 s both fists are closed. At 2.1 s the player shows a fist and the resident two fingers, both inside the frame. The player wins.
18. **Milestone 5, wide view.** Capture at 2.1 s from the camera of check 14, where both people are fully in view. Then capture from `camera(59.6, G+1.4, 59, 57.8, G+1.2, 59)`, 1.8 m to the side, where a finger 18 mm wide is about 518.7 × 0.018 ÷ 1.81 = 5.2 px. In the second view all three hand shapes, captured in turn, can be told apart. Each wrist has no gap, and hands do not touch: the people are 1.2 m apart.
19. **Milestone 5, edge case.** Hold right from 1.0 to 1.9 s and left from 1.95 s: paper is thrown. Press left at 2.01 s instead: rock is thrown and no punch follows. Hold both, right pressed later: scissors. Open the map at 1.2 s and close it: the count restarts and the resident's logged throw is the same. Do the same with the phone, which does not pause the game: the result is the same. Force a tie: a second count starts at 2.9 s. Repeat paper and scissors with the two touch buttons.
20. **Milestone 5, habit.** In Node, 100,000 first throws have each kind at 33,333 ± 596. In 100,000 later throws, 44,000 ± 628 repeat the last one. A test player who always beats the last throw wins 61.1% ± 0.8% of the decided later throws. Changing the player's buttons does not change any resident throw.
21. **Milestone 6, normal view.** At S, call `purse(1000)`, place `fixture('counter', 56, 58.1, 0)` and the resident of check 13. The counter sells a snack at the game's own price of $3, or 300 cents, and is 2.3 m from the player. "Loser buys" is offered. Force a player loss and pay: 300 cents move to the resident once, and the `food-counter` account does not change. Place the resident again with `fresh` and force a player win: 300 cents come back, and an ordinary order at the counter costs the player 300 cents once. Move the counter fixture 5 m away: "Loser buys" is not offered. The capture shows the counter, both people and the posted price.
22. **Milestone 6, wide view.** Move the player out of view with `walk.go(60.8, 70.1, 0, 0.18)`. Place fixtures of `sofa-grey`, `vend`, and the Bench and Stop sign from `art-reference-set.md` at x 54.8, 56.8, 58.8 and 60.8 and z 58.1, and capture from `camera(57.8, G+2, 68.1, 57.8, G+1, 58.1)`. At 10 m, the horizontal view is about 2 × 10 × 0.5206 × 1.778 = 18.5 m and holds the row. The cup has the same dirt and brightness as the other metal parts.
23. **Milestone 6, edge case.** A test caller calls `settle` with `first` and aborts its `signal` before the lock. The contest becomes `void`, control returns to the player and no listener remains. Call twice with one ID: there is one contest and one outcome. Call with the kind `other`: it throws and nothing is saved. An `onOutcome` listener that throws is logged, the other listeners still get the event, and `walk.things.ready` stays true. Load a damaged saved record for this item: the game starts, and only this item's saved state is lost.
24. **Milestone 6, coverage.** Run `coverage.mjs`. It prints 195 machines, 4 buses, 73 rows, 174 seats, the real number of couches and the number with a free seat. Couches that hold a patron are listed but are not spots. Every spot can be reached from a place where a 0.31 m radius player can stand or sit. Any exception is listed by ID and none may remain.
25. **Milestone 6, performance.** At S with 24 coins, both people and an open hand each, compare with this item disabled. The item adds at most 5 draw calls and 2,976 + 248 + 1,200 = 4,424 triangles, and at most 1.05 MB of coin texture. The complete frame stays under the laptop limits chosen in `performance-budget.md`, 1,500 calls and 5,000,000 triangles. That spec measured 345 calls and 3,352,796 triangles at Arts Quad, before this item. Outside the capture harness, which replaces the clock, the median update over 600 frames is at most 0.10 ms, and loading a room with 100 spots takes at most 1 ms on the project's reference computer. Both limits are chosen and not timed. The builder first records the figures with this item disabled.

**Compare with footage when it can be played.** Time a caught thumb flip from press to reveal (1.10 s here), feeling behind a cushion (1.20 s), one beat of the count (0.5 s) and the hands opening (0.10 s).

## Out of scope

- Debts, grudges and larger bets: `wagering`.
- Gambling at tables, cabinets and machines: `tabletop-minigames` and `coin-operated-amusements`.
- Sales, change-making and jammed machines: `vending-and-self-checkout-screens` and `checkout-counters-and-tills`.
- Magnet fishing, metal detectors, rare coins and coin collecting.
- Trick flips, weighted coins and cheating.
- Residents collecting loose change or playing each other.
- Wallets, notes and other lost property.
