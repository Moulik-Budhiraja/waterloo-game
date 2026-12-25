# Online classifieds and second-hand sales

## Summary

Residents of Waterloo and Kitchener post real things they own on a local listings site, and other residents and the player buy them. Every ad points at one actual object, room, animal or task with one actual person behind it. The player reads ads on the phone, makes an offer, gets a counteroffer in words, agrees a time and a parking lot, inspects the object and pays in cash. The player can also post their own things. Other ads cover rooms, pets and odd jobs. Stolen goods are sold there without any label, and the real owner can recognise their own bike and act on it.

## References

The basis is feel. **No footage was timed for this spec**. The `messaging-backend` spec measured the message timings, and every other timing is chosen. Web pages were checked on 23 December 2026. "Search summary" means that the page itself was not read.

| Source and date | What it shows | What to take |
|---|---|---|
| `design/specs/messaging-backend.md`, finished spec, measured from an *Emily is Away Too* trailer | From delivery to an available reader, an ordinary answer starts typing at 1,034 ms and is sent at 1,768 ms. A yes or no to an invitation is read at 918 ms and sent at 1,518 ms. A counterproposal is sent at 918 + 3,604 = 4,522 ms. | Reply timing, unchanged. |
| *Schedule I* (early access, 2025). [Counteroffer page](https://schedule1.app/customers/counteroffer), undated, and [customer guide](https://steamcommunity.com/sharedfiles/filedetails/?id=3475519606), search summary | A customer texts an offer. The player accepts, counters or declines, then meets at a named place inside a time window. The relationship affects the answer. | The order message, counter, place, window, handover. No visible chance of success. |
| [Sequential Bargaining in the Field](https://www.nber.org/papers/w24306), NBER 2018, search summary | More than 25 million online bargaining threads. People often split the difference. | The counter halfway between the asking and lowest prices. |
| [WRPS Buy and Sell Exchange Zone](https://wrps.ca/services/use-wrps-buy-and-sell-exchange-zone), undated | A police zone at 45 Columbia Street East, Waterloo. Advice: meet by day, inspect before paying, or choose a well-lit, public place. | How sensible residents choose a place. |
| [CambridgeToday report](https://www.cambridgetoday.ca/police-beat/police-investigate-robbery-during-online-sale-meetup-in-waterloo-10969811), search summary | A robbery at an online sale meeting in Waterloo. | A meeting event that crime items can use. |
| [CBC on Project 529](https://www.cbc.ca/news/canada/kitchener-waterloo/waterloo-regional-police-project-529-project-bike-theft-1.7604505), August 2025, search summary | More than 5,400 bikes reported stolen in the Region from 2019 to 2024 and 432 recovered. | 432 / 5,400 = 8.0%, the target share of stolen bikes that owners get back. |
| Kijiji Kitchener / Waterloo [furniture](https://www.kijiji.ca/b-furniture/kitchener-waterloo/furniture/k0c235l1700212), [bikes](https://www.kijiji.ca/b-bikes/kitchener-waterloo/bike/k0c644l1700212) and [textbooks](https://www.kijiji.ca/b-textbooks/kitchener-waterloo/c14970001l1700212), December 2026, search summaries | 3,887 furniture ads and 574 bike ads. Desks at $30 to $85, bikes from $100 to $600 and textbooks from $15 to $100. | Ad density and the price check below. |
| [Lost pet survey](https://pmc.ncbi.nlm.nih.gov/articles/PMC4494319/), Weiss and others, 2012 | In five years 14% of dogs and 15% of cats were lost. 93% of dogs and 75% of cats were recovered. | Rates and outcomes for lost pet posts. |

## Player experience

The player opens Local listings on the phone and sees the newest ads. One says "Desk, good condition, $30, moving Sunday, must go". Another is a road bike at half the usual price, photographed close up against a wall. The player opens the textbook ad, reads "small tear on the cover, $55" and offers $45. The seller types and writes "Could do $49. I'm free at 6." The player agrees, and the seller names a parking lot and says what they are wearing.

At six the seller walks into the lot and waits near a lamp. There is no marker, so the player looks for the clothes. The cover is torn as described. The player pays, the seller hands the book over, and both walk away.

When the player sells, a price that is too high brings silence. A fair price brings two or three residents within days.

Some goods are stolen. Honest ads can show the same signs, so only the serial number or a known mark proves anything. The player who buys a stolen bike may later hear "Where did you get that? That's mine."

**A good version** feels like texting strangers in a university town. **A bad version** is a shop with a haggle button, generic stock, a stolen label, or sellers who appear from nowhere.

## Behaviour and numbers

### What exists now and what happens to it

- Keep `src/device-market.ts` and `src/device-services.ts`. They sell four devices: an EliteBook laptop at $50 and phones at $18, $44 and $44. Milestone 1 shows these four as ordinary ads, and `device-market` still settles them. Their prices are fixed, and an offer below the price gets the reply "Price is firm".
- Extend `Connections.listings()` in `src/connections.ts`. It keeps its café, car and courier lines, its Jobs, Back, Used laptops, Used phones and Search by location choices, and gains Browse ads, My ads and Messages. Keep `#phone`, `#phonePanel` and `#act`. `Connections.show` draws only text and buttons, so photos are appended after it runs. Number keys reach nine choices, so show at most six ads a page.
- Keep its inspect, offer, pay and rival sequence for every meeting. Payment takes 1.5 s with the player at most 1.12 m from the seller, as today.
- Delete nothing. `tests/device-market.test.mjs`, `tests/device-rival.test.mjs`, `tests/city-life.test.mjs` and `tests/custody.test.mjs` must pass unchanged in every milestone.

### What an ad contains

An ad has an ID, category, poster, subject, title, description, stated condition, asking price, posted instant, optional deadline, neighbourhood, photo and state. The subject is an Inventory item, rental vacancy, pet or task ID. An ad without a resolvable subject is never shown. The neighbourhood replaces the address, and the meeting place is sent only after an agreement.

| Category | Subject and owner | Active ads per 1,000 residents | Posted per 1,000 residents per day |
|---|---|---|---|
| Furniture | Inventory item | 6.6 | 0.757 |
| Household goods | Inventory item | 3.0 | 0.344 |
| Bikes | Inventory item | 1.0 | 0.115 |
| Textbooks | Inventory item | 1.5 | 0.172 |
| Phones and electronics | Inventory item | 1.5 | 0.172 |
| Wanted | A resident's real need | 0.5 | 0.057 |
| Odd jobs | A resident's real task | 0.5 | 0.057 |
| Sublets and roommates | Vacancy from `rental-market-and-leases` | Whatever that item offers | No draw here |
| Lost and found pets | Pet from the animal items | Derived from pets below | No draw here |

The furniture and bike densities are 3,887 / 587.165 = 6.6 and 574 / 587.165 = 1.0 per 1,000 residents of the Region, using the 2021 census. The others are chosen. The posting rate is the density divided by 8.713 days, the mean life of an ad under the sale rules below.

Multiply the posting rate by the calendar factor. All factors are chosen.

| Dates, inclusive | Furniture and household | Textbooks | Bikes |
|---|---|---|---|
| 20 April to 5 May | 4.0 | 3.0 | 1.5 |
| 6 May to 19 August | 1.0 | 1.0 | 1.5 |
| 20 August to 5 September | 4.0 | 3.0 | 1.5 |
| 6 to 20 September | 1.0 | 3.0 | 1.0 |
| 10 to 23 December | 1.5 | 3.0 | 0.3 |
| 2 to 20 January | 1.0 | 3.0 | 0.3 |
| 1 January, 21 January to 31 March, 24 to 31 December | 1.0 | 1.0 | 0.3 |
| All other dates | 1.0 | 1.0 | 1.0 |

Ads are posted from 08:00 to 22:00, spread evenly over the 14 hours. For each category and hour, draw a Poisson count whose mean is the daily rate divided by 14. Seed the draw with the world seed, category and hour index. Played, slept and skipped hours therefore produce the same ads.

Choose the poster from living residents aged 16 or over, with chosen weights. In a move-out period a resident whose tenancy ends within 14 days has weight 6 for furniture. Only students post textbooks. All other weights are 1.

### Real objects

If the poster already owns a suitable Inventory item that is not in use, advertise it. Never list an active phone, a worn bag, held food or the household `books` item, because other features rewrite those. Otherwise this item describes a possession deterministically from the ad's seed. Such an ad is a light row until the player opens it, a resident buys it near the player, a theft uses it, or the player enters the poster's home. The service then commits one `issue` change with provider `classifieds-and-marketplace`, a stable source ID, the poster as owner and the poster's home as anchor. The object is never issued twice, and closing the ad never deletes it. An Inventory `Definition` has no numeric condition, fault list, serial number or mark, so this item saves those by item ID.

A category can post goods only when a mesh exists for them. Milestone 1 has electronics from `public/assets/device-models.glb` (`Mobile`, `Notebook`) and textbooks from `public/assets/Books.glb`. That file is one merged bundle, so each textbook ad describes a course bundle. Milestone 3 adds its visible torn cover and the three furniture meshes under Art direction. Milestone 6 adds the commuter bicycle from the `bike` node of `racks.glb`, plus a separate bell. When full furniture, electronics and bicycle families ship, new ads use them and issued units keep their meshes.

### Prices

Fair value in cents is F = R × k × (0.15 + 0.85 × C / 100). R is the replacement price and C is the condition from 0 to 100. k is this item's own resale factor, because the furniture contract forbids inferring a sale price from base value. The factors are chosen to land near the local prices above.

| Category | k | Example at C = 60 | Local range |
|---|---|---|---|
| Furniture | 0.35 | Desk, R $150: F = $34.65 | $30 to $85 |
| Household | 0.25 | Lamp, R $40: F = $6.60 | No source |
| Bikes | 0.55 | Hybrid, R $800: F = $290.40 | $100 to $600 |
| Textbooks | 0.50 | R $140: F = $46.20 | $15 to $100 |
| Electronics | 0.45 | Laptop, R $500: F = $148.50 | Existing device ads stay fixed |

The asking price before rounding is 1.15 × F × A × D.

- D is the deadline factor. With no deadline or more than 14 days left it is 1.00. At 14 days or less it is 0.85, at 7 days or less 0.65, and at 2 days or less 0.40. Furniture and household goods become free, D = 0, at 24 hours or less.
- A is the ageing factor, max(q, 1 − 0.10 × whole weeks since posting).
- q is the seller's firmness, drawn once from 0.70 to 0.95 evenly.

The lowest price the seller will take is 1.15 × F × q × D. Round the asking price to the nearest $5 when it is at least $20 and to the nearest $1 below that, with halves rounded up. Round the lowest price S up to the next whole dollar and then limit it to the asking price P. Because A is never below q, P is never below S. All percentages here are chosen.

Firmness is visible in the ad's words. At q ≥ 0.90 the ad says "price is firm". Below 0.80 it says "or best offer". Between them it says nothing.

An unsold ad closes after 30 days, chosen. A free item left after its deadline stays with its owner until `event-move-out` ships and takes it as a curb item.

### Sales between residents

Each open ad draws resident buyers at 0.10 × (1.15 × F / P)² per day, limited to 0.03 to 3.0. A free ad uses 3.0. All three values are chosen, so a giveaway lasts about eight hours. The buyer is a real resident aged 16 or over with a suitable need, and is never the seller. The sale commits through the same ownership and money path as a player's purchase once the object is issued. Before that, only the deterministic closing instant is kept.

A numerical integration over q gives a mean life of 8.713 days and 97.8% sold within 30 days, with no deadline.

### Haggling when the player buys

The offer page opens at the asking price with −$5, −$1, +$1, +$5 and Send. The amount stays between $0 and $9,999 in whole dollars. Send commits the offer, and Back discards it.

Let P be the current asking price, S the lowest price and O the offer. Relationship trust, limited to −3 to 3, changes S for this buyer to S × (1 − 0.03 × trust), rounded up and limited to P. H is (P + S) / 2 rounded to the nearest dollar.

1. **First offer.** O at or above H is accepted. From S up to H the seller counters at H. From 0.5 × P up to S the seller counters at P − 0.5 × c × (P − S), where c = (O − 0.5P) / (S − 0.5P). Below 0.5 × P is a lowball.
2. **Second offer.** O at or above S is accepted. From 0.5 × P up to S the seller counters at L − c × (L − S), where L is the seller's last price, and says it is the lowest they will go.
3. **Third offer.** O at or above S is accepted. Anything lower is declined, and the seller will not bargain with this buyer again for 24 hours.

Round each counter to the nearest dollar and keep it between S and L. Before rounding, S / P is at least 0.70 × 0.91 = 0.637. Rounding can lower it: a raw $22.50 gives P = $25, S = $16 and, at trust 3, $15, or 0.60. S therefore stays above 0.5 × P and c between 0 and 1. When P is 0, skip these rules and accept at once. As the first offer rises from 0.5 × P to S, the counter falls from P to H, and it stays at H up to H.

An offer not above the buyer's previous offer is refused without a new counter and uses a round. The first lowball gets "No thanks" and uses a round. A second lowball in the same thread closes it for 24 hours. Accepting a counter needs one press and always succeeds if the item is still unsold. Three rounds is chosen.

Worked example T: a textbook with R = $140, C = 60 and q = 0.80, no deadline. 1.15 × 46.20 = 53.13, so P = $55. 53.13 × 0.80 = 42.504, so S = $43. H = (55 + 43) / 2 = $49. A first offer of $30 gives c = 2.5 / 15.5 = 0.161 and a counter of 55 − 0.5 × 0.161 × 12 = $54. A second offer of $40 gives c = 0.806 and 54 − 0.806 × 11 = $45.

A seller pressed by a deadline mentions the date. No percentage or meter is shown.

### Haggling when the player sells

The player chooses My ads, then one of their own items that is in hand, in a bag or at a place they control. They set the price, choose a stated condition, tick any listed faults and take a photo. No suggested price is shown.

Residents arrive at the rate above. F uses the stated condition. Each interested buyer has a ceiling B = F × w, with w drawn evenly from 0.80 to 1.20, multiplied by 0.85 when the ad has no photo and rounded down to a whole dollar.

- If P ≤ 0.9 × B, the buyer accepts the price at once.
- If P is above 0.9 × B and at most 1.4 × B, the buyer opens at 0.75 × min(P, B).
- If P is above 1.4 × B, the buyer writes nothing. The ad's visit count still rises, so silence with visits tells the player that the price is too high.

When the player counters at C, a buyer whose last offer is V accepts if C ≤ B and either C ≤ (V + B) / 2 or this is the third counter. Otherwise the buyer offers the midpoint of V and min(C, B). At the third counter a price above B ends the thread. Rounding is to the nearest dollar with halves up.

Worked example: T listed at $60 with w = 1.00, so B = $46. The buyer opens at 0.75 × 46 = 34.5, or $35. A counter of $55 gives (35 + 46) / 2 = 40.5, or $41. A counter of $45 is above (41 + 46) / 2 = 43.5, so the buyer offers (41 + 45) / 2 = $43. A third counter of $44 is accepted.

### Reply timing

Residents write between 07:00 and 23:00, when free, awake and connected, as `messaging-backend` states. Counted from delivery to an available resident, an acceptance is sent at 1,518 ms, a refusal at 1,768 ms and a counter or a meeting proposal at 4,522 ms. For a busy resident, delivery counts from the next quarter hour in which they are free. The ad's thread shows sent, read and typing. If another buyer agrees first, the seller sends "Sorry, just sold it" and the thread closes.

### Agreeing a time and place

After a price is agreed the seller proposes up to three times. The first is the first quarter hour at least 30 minutes ahead and at least both travel times plus 10 minutes ahead. The others are one and two hours later. Every time lies between 09:00 and 21:00 and is free for the seller. If none fits today, propose the next day from 09:00. The player accepts one or closes the thread. These values are chosen to leave time to walk or take a bus.

The place is a real parking lot. A lot is eligible when it has at least 20 marked bays. After civil dusk it also needs a street lamp inside it or within 15 m of its edge. Choose the eligible lot that minimises the longer of the two parties' walking distances, and break a tie by the numerically lower signed lot ID. The standing point is in an aisle, at least 4.2 m from every bay centre, at most 12 m from the lamp when one exists, on dry ground with a clear circle of 0.9 m radius.

The player can propose another eligible lot instead. The seller accepts if it adds no more than 1,000 m to their walk, chosen. They refuse an unlit lot after dusk unless trust is at least 2.

Inventory limits a person's whole load to 20,000 g, bags included, and a hand-held object to 1,200 mm. Before proposing a lot, use `preview` for both parties. If either cannot carry the object, it is collected at the seller's front door. Bikes are issued with `socket:'wheeled'` and a mass of 12,000 g, chosen, so they are wheeled to a lot and never held. A sublet or room is viewed at its own address under the rental item's rules. The police exchange zone becomes eligible when its lot is on the map. OpenStreetMap, read 23 December 2026, puts it at about (1540, −1362), outside the present map edge.

### The meeting

The seller travels as an ordinary resident and arrives up to 5 minutes early. A meeting counts as made when both people are within 3 m horizontally and 1 m vertically with a clear path. A wall, window, closed door or another floor prevents it. The seller's message names a real piece of their clothing and the nearest object, such as "by the lamp, grey hoodie". `src/crowd.ts` picks a visible body from the numeric city ID, not from the `appearance.outfit` text in `population.json`, and has no clothing names. Milestone 3 adds a table of names for each body role and palette. Without an entry, the message names only the object.

If the player is absent, the seller writes "Are you coming?" at 5 minutes past and leaves at 15 minutes past, matching the messaging grace. The same limits apply to a resident who is late for the player. A resident fails to appear with probability 0.08, chosen, and half of these apologise 10 minutes before. Missing a meeting costs the absent person one point of trust, once. After two missed meetings with the same seller, that seller stops answering.

One timeline covers an exchange. Times are from each press.

| Step | Start | Final moment | Cancel or failure |
|---|---|---|---|
| Talk | E press while facing the other person within 2.4 m | At once | Moving away closes the panel. |
| Inspect | "Take a look" within 1.12 m | 2.0 s, chosen: the seller holds the item out and turns it over once | Leave or step beyond 1.12 m. Nothing is learned. |
| Change the offer | One chance after inspection | On Send | Back returns to the agreed price. |
| Pay | "Pay $X" within 1.12 m, both standing | 1.5 s: money and ownership change in one commit, then the hand-off is visible | Before 1.5 s, leaving, falling, being hit or closing the panel cancels with nothing changed. |
| Finish | After the commit | The seller says one line and walks away on their own route | Interruption cannot undo a committed sale. |

Holding E, pressing again during a step or pressing before the panel opens does nothing. Movement is never locked, the exchange never pushes either body, and the camera stays with the player.

A two-handed object goes into both hands if they are free. Otherwise the seller sets it on the ground 0.6 m to the side and the player owns it there. The player pays cash from the wallet, and a short balance gives "You're $X short" with no change to the agreement.

### Inspection and honesty

The ad states a condition word: New from 95, Like new from 80, Good from 55, Fair from 30 and Poor below 30. An honest seller states the true word and every fault. With probability 0.12, chosen, a seller states one word better and leaves out the worst fault. Inspection always reveals visible damage on the real object and the true word. A fault that needs a test, such as a dead battery, is revealed only by asking to try the item, which adds 2.0 s.

If the true condition is lower than the stated one, S is multiplied by (0.15 + 0.85 × true C / 100) / (0.15 + 0.85 × stated C / 100). The player may then send one new offer, and the seller accepts it if it is at or above the new S. Use the unrounded S. For T stated as 60 but truly 40, the factor is 0.49 / 0.66 = 0.742, so S falls from 42.504 to 31.56, or $32.

A resident buyer inspects the player's item in the same way. If it is worse than stated, B is recalculated from the true condition. They offer the new B if it is at least half of the agreed price and leave otherwise. An undisclosed visible fault costs one point of trust.

### Other kinds of ad

- **Sublets.** This item shows the open sublets of `rental-market-and-leases` as ads and passes Message to it.
- **Roommates wanted.** A household posts one when the rental item reports a vacant room in a shared home. The ad names the rent, move-in date, number of people and two real habits of the household. Answering starts a viewing with the rental item.
- **Lost pets.** A pet that its owner cannot find produces a post after 4 hours for a dog and 12 hours for a cat, chosen because owners search first. Yearly loss rates are 14% / 5 = 2.8% of dogs and 15% / 5 = 3.0% of cats. The animal's item decides where it is. If nobody returns it, 93% of dogs and 75% of cats come back. The post shows its real coat, collar, last known place and a reward of $0, $50 or $100 with weights 50, 30 and 20, chosen. Anyone who sees the animal can report the place and time. Someone who finds an unknown pet posts it as found.
- **Odd jobs.** A real need creates a real task: moving a sold item the buyer cannot carry, shovelling after at least 5 cm of snow, mowing from 1 May to 30 September, walking a dog, or assembling delivered furniture. Pay is $20 to $35 an hour in steps of $5 with a minimum of $15, chosen. This item owns the ad and payment, and `gig-work` owns the actions. Until it ships, only carrying jobs are posted. Such a job is complete, and paid at once, when the named Inventory item rests at its destination.
- **Wanted.** A resident who needs an item and finds no matching ad for 3 days, chosen, posts a wanted ad. Answering it with an owned item opens the selling thread, with P taken from the player's first price.
- **Cars.** Vehicle ads belong to `buying-and-selling-vehicles`. This item displays them.

The site refuses firearms, ammunition, drugs, alcohol, tobacco, medicine, identity documents, bank cards, keys sold alone and animals for sale. The reply is "You can't list that here" and nothing changes. The site never refuses an object for being stolen.

### Stolen goods

When Inventory records a theft in a sellable category, a resident thief lists the item here with probability 0.35. The rest goes to `stolen-goods-and-pawn` or stays with the thief. The ad appears after 1 to 5 days, drawn evenly. The unrounded asking price is 0.50 × F, with F taken from the true condition, and its lowest price is that times q. For the hybrid bike above it is $145, and at q = 0.80 the lowest price is $117. A stolen ad ages like any other, using 0.50 in place of 1.15 × D. All of these are chosen.

| Sign in the ad or conversation (rates chosen) | Stolen goods | Honest ads |
|---|---|---|
| Asking price at or below 0.60 × F | 100% | Moving sales with 2 days or less left |
| Close-cropped photo outdoors | 70% | 15% |
| Charger, box or lock key missing | 80% | 25% |
| Avoids the serial number question | 75% | 10% |
| Refuses to meet at home | 100% | 60% |

The serial number and any distinguishing mark belong to the real object, whatever the seller says. The player reads them at inspection and can compare them with a lost post, their own sale record or an owner's description. Inventory's `view` gives a nearby person a `stolen` field, so no page may show or log it.

The owner of a stolen item looks through the ads once a day at 19:00, or at their next free time, for 30 days. The chance of recognising it at each look is 0.15, plus 0.20 for a bike and 0.35 when a distinguishing mark is visible in the photo. An owner never sees a listing through any private theft record. The daily look comes before that day's draw for a resident buyer.

An owner who recognises the item chooses one response.

| Response | Share | Away from the player, the item returns with probability |
|---|---|---|
| Report to police with the ad as evidence | 0.45 | 0.40 |
| Pose as a buyer and bring a friend | 0.25 | 0.60 |
| Confront the seller at the meeting | 0.15 | 0.50 |
| Do nothing | 0.15 | 0 |

The combined return is 0.18 + 0.15 + 0.075 = 0.405. For a bike without a visible mark, the resident sale rate is 0.10 × (1.15 / 0.50)² = 0.529 a day, so the ad survives a day with probability 0.589. Recognition before sale is 0.35 / (1 − 0.65 × 0.589) = 0.567. The overall return is 0.35 × 0.567 × 0.405 = 8.0%, which matches the regional figure. At the lowest chance of 0.15 it is 4.3%, and at the highest of 0.70 it is 12.1%.

**The player sells a stolen item.** The owner searches in the same way and can answer the player's own ad. At the meeting the owner inspects it, states the mark or serial number and says that it is theirs. The player can hand it over, refuse, walk away, run or fight. Handing it over commits a recovery and no payment. Refusing leaves an accusation that names the player, which the owner remembers and can report.

**The player buys a stolen item.** The sale moves custody only. The legal owner and the theft record remain, as Inventory requires. If the owner sees it with the player within 8 m, with a clear line for 2 s and a distinguishing mark visible, they approach and ask about it. Use perception's `probe` with `appearance` detail. Its range is 20 m × light quality, so 8 m needs 0.4, and its view reaches 55° sideways and 45° up or down. It is an instant test, so this item counts the 2 s. Sample a point 0.05 m outside the mark, because the bike's own solids can hide its surface. Perception receives no street lamps today, so after dusk outdoor quality is 0 even in a lit lot, and owners recognise nothing until lamps are added there. The same choices follow. A player who hands it back loses the money but gains two points of trust.

**The player's own bike is stolen.** The game gives the player no bike today, so this needs one bought here or a fixture. It can appear here under the same rules, with no notification. "That's mine" appears only if the item is theirs or matches an unanswered lost post they have read. The seller hands it back with probability 0.40, leaves with it with probability 0.45 and denies it with probability 0.15, chosen. Taking back one's own property never creates a new theft.

## States and edge cases

An ad moves through these states: `open`, `reserved` when a price and meeting are agreed, `sold`, `withdrawn`, `expired` and `removed`. Reserved returns to open when the meeting fails or either person cancels. The other four are final, and relisting creates a new ad for the same object. A thread moves through `open`, `agreed`, `met` and `closed`.

The normal event sequence is `listing.posted`, `offer.sent`, `offer.countered` or `offer.accepted`, `meeting.set`, `meeting.arrived` for each person, `item.inspected`, `sale.committed` and `listing.closed`. The others are `offer.declined`, `meeting.missed`, `listing.reopened`, `item.recognised` and `item.recovered`.

- **Two buyers.** The first accepted agreement wins. A later acceptance receives `sold`, moves no money and never overwrites the first.
- **The object changes.** If it is destroyed, given away, stolen or used up, the ad closes with "Sorry, it's gone". If its condition changes, its photo and word are remade.
- **The seller changes.** Death, arrest, hospital or moving away cancels meetings and withdraws ads. Fleeing, fighting or falling during a meeting cancels it without a missed meeting.
- **The player is in custody or injured.** Browsing and posting are refused in custody, as today. Existing agreements are cancelled with one message.
- **No signal.** Cached ads remain readable. A message shows Sending and is sent once, under the same request ID, when data returns.
- **No phone.** A laptop or library computer gives the same pages.
- **Interrupted payment.** Economy and Inventory commit together through Economy's `transfer`. If either refuses, neither changes. On restart, look up the recorded serial with both services before retrying. A pending save shows "Checking payment" and never pays twice.
- **Late answers.** Every pending reply carries the thread revision. A reply for an older revision or a closed ad is discarded.
- **A stop and restart.** Teardown cancels guidance, removes the listed object's mesh and closes the panel. Setup rebuilds from saved agreements and rejoins a meeting in progress.
- **Time skips.** After sleep or travel, run the skipped hours' posts, sales, ageing and owner searches in time order, in slices. The player misses any meeting that passed.
- **Reload.** Save touched ads, threads, rounds, agreements, meetings, issued item IDs, stolen listing plans, closed ad IDs and producer serials. Untouched ads are regenerated from the seed. A reload never changes a drawn firmness, a counter or an outcome.
- **Weather.** In rain, snow or lightning the seller waits under the nearest cover inside 30 m if there is one, and the message says so. In a storm warning or below −20 °C the seller moves the meeting to the next day, chosen.
- **Time and season.** After civil dusk only lit lots are proposed, and messages wait from 23:00 to 07:00. The calendar table and actual snow change volume and jobs.

When rules conflict, Inventory decides ownership and theft, Economy decides whether money moved, each provider decides its own facts, and this item decides only the ad, price talk and agreement. `device-market` decides everything about its four devices.

## Interfaces

Place code in `src/things/classifieds-and-marketplace/` with `thing.ts`, `index.ts`, `supply.ts`, `price.ts`, `haggle.ts`, `meeting.ts`, `stolen.ts`, `page.ts` and `qa.ts`. Place the driver and the lot tool in `tools/things/classifieds-and-marketplace/`, and exports in `public/assets/things/classifieds-and-marketplace/`. Register version 1 in world scope, requiring save-state, game-clock, inventory-and-ownership, economy, phone-network-and-numbers, resident-model, relationships, navigation, perception and localized-text-system. A missing ID or an error in setup stops the whole game session, so setup must never throw on bad saved data. `ctx.get` works only for required IDs, so unbuilt items call `provide` instead.

### Provided service `Classifieds`

- `list(filter)` and `get(id, observer)` return public ads. They never include the lowest price, address, theft state or a legal owner who differs from the poster.
- `post(request)`, `edit(request)` and `withdraw(request)` act for a resident or the player.
- `offer(request)`, `accept(request)`, `decline(request)`, `propose(request)` and `thread(id, actor)` run a conversation. Only its two parties can read it.
- `meeting(id)`, `inspect(request)` and `pay(request)` run the exchange.
- `provide(source, provider)` adds ads from another owner. The provider supplies rows and handles its own messages. `provide` and `post` reject an unknown category with `unsupported`.
- `demand(owner, item)` returns that ad's visits and messages.
- `subscribe(filter, listener)` queues the events above and sends them in this item's next update, so a slow listener never delays a commit. Private events go only to their parties.

Each request carries actor, request ID, expected revision and instant. A repeated ID returns the first result.

### Used from dependencies

- **Inventory.** Use `get`, `owned`, `at`, `view`, `preview`, `serial`, `commit`, `history`, `subscribe` and `itemId`. A sale is a `sell` change whose request actor is the seller. The request's producer must equal the item's provider, so for another provider's item use that name and its next `serial`. Mark a sale of a stolen item `illicit`, which moves custody only. Return an item with `recover`, the theft's case ID and a place held by its owner. `sell` cannot issue, so `issue` runs in an earlier commit. Inventory draws nothing, so this item attaches the mesh to whoever holds it.
- **Economy.** Use `transfer` with exactly two legs and `delivery` holding the Inventory request, so both commit together. Each leg is `{id, cents, revision}`. The buyer is the transfer actor and the seller is the delivery actor, `delivery.receipt` is `economy` and `delivery.minute` is the whole minute of the instant. Economy has no next-serial call, so save this item's own and check it with `receipt`. Private sales have no tax. A free item uses an Inventory `give` and no money. A resident's wallet does not exist until opened, and posting to it returns `missing`. Before the sale, open the seller's cash account at zero with the existing `open`, using actor `world` and this item as producer. No new Economy hook is needed. Residents have no income yet, so a resident buyer's leg uses their own `clearing/external` account, opened the same way, until Economy reports regular income for them.
- **Phone network.** Use `can`, `admit` and `complete` on the `data` channel for each page load, photo, post and message, at the legacy 1,024 bytes. After a meeting is set, open `callback` both ways with a key made from the ad, buyer and thread. It grants only the network route: `messaging-backend` still needs a contact, and no calling feature exists until `phone-calls` ships. Close it when the ad closes, or 24 hours after the sale. Callbacks live only in memory, so save them, reopen live ones after a reload and never reuse a closed key.
- **Messaging.** Threads stay in this item because `messaging-backend` requires a contact grant and strangers have none. Its writing hours and timings are private literals in its `index.ts`. Milestone 2 exports them there as named constants and imports them. Show threads under Listings, Messages.
- **Residents, relationships and navigation.** Use `resolve`, `get`, `known`, `fact`, `serial` and `commit` for people and memory. Trust is a `relationship` change with a `trust` delta. An observation's `objects` accepts no Inventory ID, and one makes the whole commit `invalid`. Leave it empty and put the item ID in `outcome`.
- **Crowd and travel.** The player can talk only to a body in `crowd.selected`, which needs a numeric city ID. If the seller has none, `alias` an unused number to them. Then `nav.plan` from a hidden point at least 60 m from the player, or the nearest building door, and `nav.guide` them at 1.33 m/s. This writes `crowd.guidance`, which keeps them selected within 107 m, or 78 m on mobile. Navigation deletes that entry on arrival and the body vanishes at the next refresh, so milestone 3 then writes its own standing entry and deletes it when they leave. `guide` cancels if the resident flees or joins an encounter. At most 43 bodies exist, or 26 on mobile, so test a crowded lot. `src/things/messaging-backend/travel.ts` is private and cannot start an unseen person. `daily-routine-planner` will later supply the journey.

### Hooks for other items

None of these items is built except `reputation-and-gossip`.

| Item | Hook |
|---|---|
| `marketplace-service` | The whole service. It owns the finished app, its name, photo layout and native price entry. |
| `gig-work` | Odd-job ads, the agreed pay, `complete(task, evidence)` and heavy-item moving tasks. |
| `stolen-goods-and-pawn` | `subscribe` to theft listing plans it is allowed to see, `post` for a sketchy buyer's wanted ad and the 65% of thefts not listed here. |
| `bike-locks-and-theft`, `ambient-resident-crime` | The Inventory theft record is enough. No extra call is needed. |
| `quest-stolen-bike`, `quest-lost-pet`, `quest-rental-scam-victim`, `quest-sell-for-me` | `provide` and thread events. A scam ad belongs to the item that provides it. |
| `job-textbook-reseller`, `event-garage-sales`, `event-move-out` | `list` with category and price filters, bulk `withdraw`, and curb hand-over of unsold free items. |
| `rental-market-and-leases`, `social-roommates` | `provide` for vacancies and viewings. |
| `buying-and-selling-vehicles` | `provide` with its own inspection and title transfer. |
| `crime-street-robbery` | `meeting.set` and `meeting.arrived` to an involved resident only. This item schedules no robbery. |
| `police-response`, `reputation-and-gossip` | `item.recognised`, accusations and committed sale records as evidence held by people who know them. Gossip carries only the station shove story today, so it spreads none of these yet. |
| `card-fraud-and-identity-theft`, `banking-and-cards` | A tender hook for e-transfer, and `provide` for scam ads. Until e-transfer ships, all meetings use cash. |

If a listener throws, log it once and continue with the others.

## Coverage

The service covers both cities. The present game has 2,493 residents. At 14.6 ads per 1,000 residents, the ordinary active count is 36.4: 16.5 furniture, 7.5 household, 2.5 bikes, 3.7 textbooks, 3.7 electronics, 1.2 wanted and 1.2 odd jobs. New ads average 14.6 / 8.713 × 2.493 = 4.18 a day. Until a category has a mesh, its ads are not generated and its share is not given to another category.

For the 440,500 term-time residents the population specs use, the active count is 6,431 and new ads average 738 a day. Moving seasons raise furniture to at most 4 × 2,907 = 11,629 active ads.

A read of `public/assets/campus.json`, dated 13 December 2026, gives 255 lots with 13,789 bays, counting both sides of a paired bank. 131 lots have at least 20 bays, and 37 of these have a mapped lamp inside or within 15 m. The surveyed University Shops Plaza lot, area 194640137, is drawn separately by `src/stalls.ts` and is added by name, giving 132 candidates and 38 lit ones. Its lamp at (259.14, −231.66) is 11.9 m from the standing point used in the checks. `tools/things/classifieds-and-marketplace/lots.mjs` will produce the standing points and list every excluded lot with its reason. Run it again whenever the map grows.

Descriptions use at least 12 sentence patterns, chosen, for each category with facts from the object, such as a moving date, course, size or colour. All text goes through the localized text system.

## Art direction

The phone page uses the present panel. No real marketplace name or logo appears.

Photos are rendered from the real object with its real damage, never drawn separately. Render each once at 256 × 256 when first needed, on a floor or outdoor wall made from `material-library` surfaces. Cache 40 photos in an RGBA8 atlas. 40 × 256 × 256 × 4 is 10.0 MB, chosen. An 8 × 5 grid is 2,048 × 1,280 pixels. Render at most one photo per frame.

Milestone 3 adds three plain furniture pieces from `tools/things/classifieds-and-marketplace/furniture.py`, chosen because each can be carried by one person:

| Piece | Size in mm | Mass | Triangles |
|---|---|---|---|
| Folding chair, painted steel and vinyl | 460 × 480 × 800 | 4,500 g | 3,000 |
| Side table, birch veneer | 450 × 450 × 500 | 6,000 g | 1,500 |
| Desk lamp, painted steel | 180 × 180 × 450 | 1,400 g | 2,500 |

Each has edge wear, scratches and one named fault, such as a chipped corner. Together they share one 1,024 × 1,024 material set of three maps in KTX2 with ASTC 4×4. The set is 4.0 MB with mipmaps. Render each beside the approved `public/assets/lounge-seating.glb`.

One meeting shows one listed object, with at most 3 draw calls and 3,000 triangles for these pieces. At most two meetings can be near the player, so the worst case is 6 draw calls and 6,000 triangles. These limits are chosen.

## Milestones

```json
[
  {"title":"Browse real ads from real residents","goal":"Ship the service, deterministic posting, pricing, ageing, resident sales and the phone pages for textbooks and electronics, show the four existing device offers as ads, and supply the test driver, saved state and the opening of resident accounts."},
  {"title":"Haggle by message","goal":"Add offers, counters, lowballs, three rounds, reply timing, trust, rival buyers, agreed prices and proposed times, with recovery after lost signal and reload."},
  {"title":"Meet in a parking lot, inspect and pay","goal":"Add the lot tool, seller travel and standing guidance, clothing names, the torn cover, arrival and missed meetings, inspection with real faults, a changed offer, the cash hand-off and the three furniture pieces."},
  {"title":"Sell the player's own things","goal":"Let the player photograph, describe and price an owned item, receive resident offers, bargain, meet the buyer and face the result of an undisclosed fault or a missed meeting."},
  {"title":"Rooms, roommates, pets and odd jobs","goal":"Add the provider hook, sublet and roommate ads, lost and found posts, wanted ads and paid carrying jobs, each tied to a real or labelled fixture subject."},
  {"title":"Stolen goods and owners who recognise them","goal":"Add listings by thieves, visible signs, serial numbers and marks, daily owner searches, recognition and all outcomes for a player who sells, buys or loses a stolen bike."},
  {"title":"Moving seasons across both cities","goal":"Run the full calendar, deadlines and giveaways for every resident, prove counts, skips, storage and speed at 440,500 residents, and cover every eligible lot on the map."}
]
```

## Acceptance checks

No check below has been run. Only today's code was traced.

**Shared setup.** Use a fresh muted Chrome with Metal on Ralph, 960 × 540 at scale 1, on localhost with `?qa`. Register fixtures with the capture harness's `registerCapture`, and use the case fields `when: 2026-09-17T17:03:00-04:00`, a Thursday, `seed: 12345` and `sky: Clear`. Replacing `Date.now` alone does not set the game clock. Wait for `body.ready`, `things.ready` and zero loading opacity. Freeze unrelated residents, traffic, weather and routes. Generated ads are off, so only the ads a check creates exist, except in checks 4, 21 and 23 to 26, which model them. Positions are metres east, height and south, and angles are radians. Tolerances are 0.001 m and one tick of 1/60 s. Replies are timed from delivery.

Milestone 1 delivers a loopback control, `walk.classifiedsQA`, added to the `walk` object in `src/main.ts`, and the command `node tools/things/classifieds-and-marketplace/check.mjs N`, which runs the checks of milestones 1 to N. The control has `reset`, `clock`, `person`, `item`, `ad`, `draw`, `press`, `advance`, `camera`, `trace`, `snapshot`, `reload`, `fault` and `stop`. `person` aliases an unused city number to a resident, holds their body with `crowd.guidance` and sets their availability and trust. Fixtures are saved, so `reload` restores them. `item` issues a labelled fixture. `ad` creates a fixture ad with a chosen q, condition and deadline. `draw` forces one named random draw. `stop` suspends this item for the "disabled" half of paired runs, because the game has no switch for one feature. The control cannot set an outcome, a price or a sale.

**Poses**

- **L**, outside 308 Lester: `walk.go(461.62, −688.55, −0.32, 0.17)`, feet at 11.42875. The wide camera is at (459, 15.22875, −685) looking at (462.8, 12.42875, −689.15) with a 72° vertical field of view.
- **M**, University Shops Plaza lot: feet at (268.4, 6.966, −239.2), yaw 0.534, pitch 0.069. `src/stalls.ts` skips bays whose centre is within 3.2 m of this point. The nearest bay centre in its angled rows is 6.20 m away. The other person stands 1.05 m ahead at (267.866, −240.104) on the ground, 6.78 m from any such centre. The wide camera is at (274.4, 12.0, −231.2) looking at (268.1, 8.0, −239.7) with a 60° vertical field of view. If anything blocks this view, orbit the target in steps of 0.2 rad at the same distance and record the first clear position.

**Fixture T** is the worked textbook: R $140, C 60, q 0.80, owned by Noah, p0006, with trust 0. P = $55, S = $43 and H = $49. The player has $45 unless a check says otherwise. Lila, p0010, is the buyer and the bike owner, and Jordan, p0014, sells the bike. All three are off shift from 17:03 to 18:00. Do not use p0001 to p0004, because their bodies have no city number and cannot be selected.

1. **Milestone 1, normal camera.** At L press P and choose Local listings, then Browse ads. The page shows five ads with photo, price, neighbourhood and age: T at $55 and the devices at $50, $18, $44 and $44. Open T. It names Noah, "Good" and its fault, and contains no lowest price, address or chance of success. The old Used phones path behaves as before.
2. **Milestone 1, wide view.** Repeat check 1 with the L wide camera. The player can still walk, and no object or marker belonging to an ad appears in the scene. Once photos are cached, draw calls differ by 0 from a paired run with this item disabled and the same phone panel open.
3. **Milestone 1, edge case: price limits.** In the model, set T at ages 0, 7, 14 and 21 days. Unrounded prices are 53.13, 47.82, 42.504 and 42.504, so P is $55, $50, $45 and $45, and S stays at $43. Set deadlines of 15, 14, 7 and 2 days on a new T. D is 1, 0.85, 0.65 and 0.40, giving 53.13, 45.16, 34.53 and 21.25, so P is $55, $45, $35 and $20. The last S is 17.0016, which rounds up to $18. A furniture item at exactly 24 hours is free, and at 24 hours and 1 minute it is not.
4. **Milestone 1, edge case: repeatable supply.** Model 1 to 30 October 2026 with 2,493 residents. Hour by hour, one skip and a reload on day 15 all give the same ad IDs. With all mesh gates opened in the model only, the expected number of posts is 14.6 / 8.713 × 2.493 × 30 = 125.3. Accept 92 to 158, which is three standard deviations of √125.3 = 11.2 either way.
5. **Milestone 2, normal camera.** At L with Noah free, open T, press −$5 twice so the offer is $45, and press Send. 45 is between 43 and 49, so he counters at $49. The counter is sent at 4,522 ms with typing visible before it. Send $47. The second offer is at or above $43, so it is accepted at 1,518 ms. Expect `offer.sent`, `offer.countered`, `offer.sent`, `offer.accepted` once each, and unchanged cash of $45.
6. **Milestone 2, wide view.** At the L wide camera place Noah at (462.8, 11.44325, −689.15) in the scene and repeat the first offer of check 5. He holds a phone while writing, or stands naturally if no phone animation is available. The player moves 2 m by normal walking input during the wait, and the thread continues.
7. **Milestone 2, edge case: every boundary.** On fresh copies of T send first offers of $27, $28, $30, $43, $48, $49 and $55. Expect a lowball refusal, then counters of 55, 54, 49 and 49, then two acceptances. For $28 the unrounded counter is 54.8. Offers of $30, $40 and $42 give 54, 45 and a final decline that closes the thread for 24 hours. With trust 3, S is 43 × 0.91 = 39.13, or $40. With trust −3 it is 46.87, or $47.
8. **Milestone 2, edge case: interruptions.** Send $45 with zero bars. The line shows Sending. Restore signal and expect exactly one offer and one admission. Reload before the answer and expect the same $49 once. In a new run force a resident buyer to agree first. The player gets "Sorry, just sold it" and pays nothing. An offer sent at 23:00 is answered no earlier than 07:00.
9. **Milestone 3, normal camera.** At M with $60 cash and an agreed $47 for T at 17:45, start the clock at 17:44 with Noah 1.05 m ahead at the stated point holding T. Press E, choose Take a look, and expect `item.inspected` at 2.0 s with the torn cover visible. Choose Pay $47. At 1.5 s expect one `sale.committed`. Player cash is 60 − 47 = $13, Noah's cash account, opened at zero, holds $47, and T is owned and held by the player. He then walks away.
10. **Milestone 3, wide view.** Start at 17:30 with Noah at least 60 m away and out of view and repeat to the end of check 9 with the M wide camera. He walks in without passing through anything, stops within 0.5 m of the standing point by 17:45, faces the player and is still in `crowd.selected` 5 s later. His message names clothing that his body wears. No arrow or icon marks him.
11. **Milestone 3, edge case: cancel, lateness and honesty.** At M start payment and step 1.3 m away at 1.4 s. Nothing changes. Pay again and it succeeds once. With only $40, expect "You're $7 short". In a new run the player stays 20 m away: "Are you coming?" arrives at 17:50, he leaves at 18:00, trust falls by 1 once and the ad reopens. In a third run T is truly C 40. Inspection shows Fair, S becomes 42.504 × 0.49 / 0.66 = 31.56, or $32. A new offer of $31 is refused and in a fresh run $32 is accepted.
12. **Milestone 3, edge case: place rules.** Run the lot tool. On the data dated 13 December 2026 expect 132 candidates, 38 with a lamp, and a reason for each lot that fails the ground or clearance test. At 21:00 only lit lots are proposed. An arrival at 3.000 m and 1.000 m vertical counts, and 3.001 m or 1.001 m does not. A closed fixture door between the two people at 1 m prevents arrival, and opening it allows it. A 20,001 g item proposes the seller's front door, and a 12,000 g wheeled bike 1,700 mm long proposes a lot.
13. **Milestone 4, normal camera.** At M the player owns T. Post it at $60 with a photo and its fault. Force one visitor, Lila, with w = 1.00. She opens at $35. Counter $55, $45 and $44. She answers $41, $43 and accepts $44. Meet at M and complete the sale. Player cash rises from $45 to $89, and Lila owns T.
14. **Milestone 4, wide view.** Repeat the hand-over of check 13 with the M wide camera. Lila inspects for 2.0 s, the book leaves the player's hand and reaches hers without a gap or a second copy, and she carries it away.
15. **Milestone 4, edge case: price and dishonesty.** With B = $46, asking prices of $41, $42, $64 and $65 give instant acceptance, an opening of 0.75 × 42 = 31.5, or $32, an opening of $35, and one visit with no message. The boundaries are $41.40 and $64.40. In a further run list a C 40 book as Good, stated 60, and agree on $44. She sees it is Fair. The new B is 140 × 0.5 × 0.49 = 34.30, or $34. This is at least 22, so she offers $34, and trust falls by 1. Trying to post a fixture pistol gives "You can't list that here" and no ad.
16. **Milestone 5, normal camera.** At L supply labelled fixtures for one sublet at $490, one roommate wanted, one lost cat and one carrying job. Each ad opens with its provider's exact facts. Messaging the sublet calls the rental fixture once and creates no thread here. Accept the job, which pays $20 for carrying a 6,000 g side table from the player's feet to a point 10 m away.
17. **Milestone 5, wide view.** At M carry that side table to a clear destination in the lot chosen by the driver, 10 m from the start, and set it down. Record with the wide camera. The task completes when Inventory places the table at its destination, and cash goes from $45 to $65 once. Setting it down 5 m short completes nothing.
18. **Milestone 5, edge case.** Remove the sublet at its provider, and its ad closes at the next update. Report the cat as found twice, and one update exists. A dog lost at 12:00 is posted at 16:00 and not at 15:59. With no provider in the live world, as today, those categories say that there are no ads.
19. **Milestone 6, normal camera.** At M a stolen fixture bike, R $800 and C 60, with a red bell and serial QA-529, is listed at $145 with q 0.80. The owner is Lila and the seller is Jordan. The page shows no stolen label. Give the player $150, agree on $145 and complete the meeting at 17:45, in daylight. Cash becomes $5. The player has the bike in the `wheeled` slot, Lila is still the owner and the theft record remains. After Jordan leaves, place Lila at (267.866, −240.104) with a clear line to the bell. After 2 s she says the bike is hers. Hand it back. Expect `item.recovered`, an empty theft list, unchanged cash and trust up by 2. Repeat at 21:00: she never recognises it, because outdoor light quality is 0.
20. **Milestone 6, wide view.** With the M wide camera the player offers that stolen bike for sale and Lila comes as the buyer. Force recognition and the posing response. She inspects the red bell, names it and claims the bike. Refuse and walk away. No payment occurs, the bike stays with the player, and Lila's `fact` from this provider holds an accusation that names the player. No other resident has it, and gossip gains no new story.
21. **Milestone 6, edge case: recovery rate.** Run 10,000 model bike thefts with no visible mark and resident thieves. Expect 8.0% returned. Accept 7.2% to 8.9%, three standard deviations of 0.27 percentage points either way. Force draws at 0.349 and 0.350 against the 0.35 chance, giving recognition and none. Reload between every step of one case and expect the same result.
22. **Milestone 6, edge case: the player's own bike.** The player's fixture bike is stolen and listed by Jordan. No message or icon announces it. At M inspect it and choose "That's mine". Force each reaction in turn: he returns it, leaves with it or denies it. Offer the same line for a bike the player does not own and has read nothing about, and expect the choice to be absent.
23. **Milestone 7, normal camera.** At L on 25 August 2026 at 17:03, open Browse ads after modelling the previous 30 days. The first page shows moving dates. A furniture fixture due in 23 hours appears as free under the Furniture and Free filters.
24. **Milestone 7, wide view and coverage.** Visit six lots at their standing points: M, the lit lots −2089802 and −1946461, the unlit lots −5697038 and 28294530, and the southernmost lot. Capture each from 12 m back and 5 m up with one seller present, standing on ground clear of bays and vehicles. The coverage report accounts for all 132 candidates once, as eligible or excluded with a reason. The police zone is listed as outside the map.
25. **Milestone 7, edge case: volume and storage.** Model 20 August to 5 September, 17 days, with 2,493 residents. Furniture posts average 0.757 × 2.493 × 4 × 17 = 128.3. Accept 94 to 163, three standard deviations of 11.3 either way. Repeat the model at 440,500 residents for 30 days with 2,000 touched ads. This item's own save grows by at most 800,000 bytes, which is 2,000 × 400, chosen. The Economy delivery receipts and Inventory journal never compact, so record their growth separately. Older closed touched ads are removed after 30 days, but their issued objects remain.
26. **Milestone 7, performance.** At M run three alternating pairs, with the item disabled and enabled, one meeting present and 11,629 furniture ads modelled. Outside the replaced test clock, take 120 frame timings after 60 warm-up frames in each run. The median paired increase at the 95th percentile is at most 0.5 ms. A page query takes at most 2 ms at the 95th percentile over 200 calls. `clock.skip` is one synchronous call, so this item only records the skipped range during it. A 30-day range is then processed in slices of at most 4 ms a frame and 250 ms in total. With no meeting nearby the item adds 0 draw calls. All limits are chosen and none has been measured, so record the disabled baseline first.

## Out of scope

- Everything the hook table assigns to another item, including the finished app, leases, vehicle sales, pawn shops, robbery, job actions and e-transfer.
- The act of stealing a bike, police investigation and arrest.
- Pet behaviour and searching.
- Full furniture families, bicycle riding and carrying large furniture.
