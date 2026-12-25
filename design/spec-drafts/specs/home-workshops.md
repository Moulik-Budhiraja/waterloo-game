# Tools in residents' homes

## Summary

This item decides which households in Waterloo and Kitchener own which workshop tools, and gives each tool a real place in a garage, basement, shed or closet. Basic woodworking is common, a few homes have a welder or a metal lathe, and almost every home with metalworking has woodworking too. Residents use their tools mostly on weekends. The player can borrow a tool, rent it or an hour at the bench, buy it, or steal it, and each choice acts on the same physical object. Crafting, theft, classifieds and resident routines all read this one record.

## References

Pages were read on 24 December 2026 unless the entry says otherwise. "Search extract" means that only the search result text was read.

- [Workbench magazine survey, quoted on Sawmill Creek](https://sawmillcreek.org/threads/some-interesting-woodworking-facts.16598/), 2005. Of American adults, 29.0% owned a cordless drill, 21.1% a circular saw, 18.8% a power sander, 13.9% a jigsaw, 9.9% a router, 5.9% a drill press and 4.7% a band saw. Shops were 38% in attached garages, 24% in basements, 19% in detached garages, 17% in a separate building and 2% elsewhere. Take the order of tools and the split of places. It is old, second-hand and counts people, so it sets no exact share.
- [YouGov tool ownership in Great Britain, April 2015, 1,906 people, reported by Projects and I'm As](https://projectsandimas.com/statistics/tool-ownership-statistics/). Power drills were owned by 31% at ages 18 to 24, 52% at 25 to 39, 75% at 40 to 59 and 77% at 60 and over. Wood saws were owned by 24%, 40%, 65% and 72%, with 56% overall. Take the effect of age.
- [Hobby-Machinist home shop poll, February 2013, 658 votes](https://www.hobby-machinist.com/threads/what-machines-do-you-have-in-your-home-shop.12642/page-5). Among people with a metal shop, 69.1% also had a woodworking table saw, 62.6% a router, 81.5% welding equipment, 89.8% a drill press and 88.4% a bench grinder. Take the overlap between metal and wood. The voters are enthusiasts, so do not use their 92.9% metal lathe share.
- [Natural Resources Canada, Survey of Household Energy Use](https://oee.nrcan.gc.ca/publications/statistics/sheu/2019/index.cfm), search extract. Tables 4.2 and 4.4 were read from a text copy of the 2011 report whose columns are partly out of line. For Ontario they give (2,167,014 + 499,584) / 3,560,502 = 74.9% of households with a garage and 3,229,133 / 3,513,603 = 91.9% with a basement. Take that most local houses have somewhere to put a bench.
- [KW Library of Things membership](https://www.kwlot.ca/membership). A base member borrows for 4 days. There is no daily late fee, and an item not returned after 14 days counts as lost. Take both times.
- [Kwartzlab in The Community Edition](https://www.communityedition.ca/kwartzlab-provides-members-access-to-invaluable-tools/), search extract. Kitchener's makerspace has wood and metal shops and lends only a small set of tools. Take the rule that large machines are used where they stand.
- Local machines: [Princess Auto 130 A welder](https://www.princessauto.com/en/product/PA0008785107), regular $379.99, 120 V, 20 A, 23.6 lb. [King Canada table saw](https://www.princessauto.com/en/product/PA0009217670), $499.99, 15 A, 70 lb, 57¾ × 29½ × 41¾ in open. [King Canada KC-0712ML metal lathe](https://www.elitetools.ca/en/product/7-x-12-variable-speed-mini-metal-lathe-king-canada-kc-0712ml/), search extract, 5.5 A, 85 lb, 32 × 11½ × 13 in, $1,199.99 at Princess Auto. [ForestWest 8 in drill press](https://www.forestwest.ca/collections/drill-press), search extract, regular $199.
- [Home Depot rental prices, PriceListo](https://www.pricelisto.com/prices/home-depot-rental), search extract of American prices. A table saw or a welder is US$51 a day. Take a shop rate of about one tenth of the price of a $500 saw.
- [Thief Simulator tenant schedules, a Steam guide](https://steamcommunity.com/sharedfiles/filedetails/?id=1562763701). Take the value of watching a routine. Do not copy its colour-coded safe areas.
- Project sources: [tools and yard equipment](tools-and-yard-equipment.md), [housing registry](housing-registry.md), [crafting system](crafting-system.md), [container contents](container-contents.md), [classifieds](classifieds-and-marketplace.md), [property access](property-access-and-keys.md), [daily routine planner](daily-routine-planner.md).

## Player experience

**Seeing it.** On a warm Saturday afternoon one garage door on the street is up. A man is sanding at his bench, and the sander's hook is empty. Three doors down the garage holds only a hammer. In the bad version every garage has the same wall of tools.

**Borrowing.** I know Jules a little. I press E to talk and ask to borrow the circular saw. He takes it off the hook and hands it to me for four days. When I bring it back he thinks better of me. In the bad version a menu gives me a copy and his saw is still on the wall.

**Renting and buying.** A neighbour who hardly knows me wants a few dollars a day and a deposit. Some let me pay for an hour at the table saw. A few sell a tool they no longer use. In the bad version every resident is a shop.

**Using a home bench.** I lay a borrowed drill on the bench and the bench can now drill. I take it away and it cannot. In the bad version the bench knows about tools that are not there.

**Stealing.** The garage is open and nobody is looking. I take the grinder and walk off. Nothing announces a crime. The owner notices the empty hook when he next works there or on Saturday morning, asks his family, and may report it. In the bad version every owner knows at once, or nobody ever does.

## Behaviour and numbers

### Who owns what

This item owns household lists for hand tools, handheld power tools and workshop machines. The tools item keeps its draw for yard tools, yard machines and ladders. Once both exist, its `kit(household)` returns those rows plus the rows from here, and its fallback draws for `handset`, `drill`, `saw-circular`, `saw-recip` and `grinder-angle` stop being used.

Each draw D(key) computes FNV-1a 32-bit of `householdId|home-workshops|key`, takes it modulo 2,147,483,647, seeds `random` in `src/geo.ts` and uses the first value. This is the method the tools item uses. A test passes when D is below the probability.

A home is a **house** when it has its own garage, basement or shed. The housing registry decides this for a known home. For an unmapped home use the tools item's draw, `householdId|tools|yard` below 0.70, so both items agree. All other homes are **flats**.

The factors below multiply together. A is the age of the oldest adult.

| Factor | Values | Basis |
|---|---|---|
| Age a | under 25: 0.43, 25 to 39: 0.71, 40 to 59: 1.16, 60 and over: 1.29 | YouGov wood saw shares divided by 56% |
| Tenure t | owner 1.15, tenant 0.55 | chosen, because tenants move more and rarely control the garage |
| Household h | shared by non-family 0.70, alone 0.85, all others 1.00 | chosen, because shared homes store less in common and one person has fewer needs |
| Income i | band 0 or 1: 0.60, 2 or 3: 1.00, 4 or 5: 1.30 | chosen, because machines cost hundreds of dollars |

Draw in this order.

1. **Metalworking**, key `metal`. In a house the probability is 0.05 × t. In a flat it is 0. The 0.05 is chosen to make metalworking rare. A future trade job may multiply it by 4 through `registerTrade`. No current resident has a trade duty.
2. **Woodworking**, key `wood`. With metalworking the probability is 0.95, chosen for "almost always". Without it, use 0.48 × a × t × h in a house, limited to 0.05 to 0.85, and 0.12 × a × t × h in a flat, limited to 0.01 to 0.85. The 0.48 and 0.12 are chosen so that about a third of all homes have a basic set.
3. **Wood machines**, key `shop`, only in a house with woodworking. The probability is 0.69 with metalworking, from the poll's 69.1%, and otherwise 0.30 × i, chosen to keep table saws near one home in ten.
4. **Metal kind**, key `metal-kind`. Below 0.75 the home has a welder, from 0.75 to below 0.82 a lathe, and from 0.82 both. These are chosen, because a welder costs a third of the price of a lathe and needs less room.
5. **Place**, key `place`, described below.

In a house the woodworking probability runs from 0.079 to 0.712 and in a flat from 0.020 to 0.178, so the limits act only if a later factor is added.

| Tool, key | With metalworking | Woodworking | Neither |
|---|---|---|---|
| `handset` | 1.00 | 1.00 | 0.88 |
| `chisel` | with woodworking | 1.00 | 0 |
| `drill` | 0.95 | 0.95 | 0.31, 0.52, 0.75 or 0.77 by age |
| `saw-circular` | as for woodworking | 0.80 | 0.10 |
| `jigsaw` | as for woodworking | 0.55 | 0.04 |
| `sander-orbit` | as for woodworking | 0.70 | 0.06 |
| `router-trim` | as for woodworking | 0.35 | 0 |
| `saw-recip` | as for woodworking | 0.25 | 0.10 |
| `grinder-angle` | 1.00 | 0.15 | 0.03 |
| `bench-grinder` | 0.88 | 0 | 0 |

"As for woodworking" means the woodworking value if the home has it and the last column if not. With wood machines every home has a `table-saw`, and draws `mitre-saw` 0.50, `band-saw` 0.30 and `wood-lathe` 0.12. A `drill-press` has probability 0.90 with metalworking and 0.40 with wood machines only. The drill shares by age are YouGov's, and 0.88 and 0.90 come from the poll. The others are chosen to keep the order of the 2005 survey, in which circular saws lead, then sanders, jigsaws, routers, drill presses and band saws.

`handset` is the tools item's basic set of hammer, screwdriver, pliers, adjustable wrench, hand saw, tape and level. A home with one or two battery tools has one pack and one charger, and a home with three or more has two packs and one charger, chosen to match how kits are sold. Battery tools here are `drill`, `saw-circular`, `jigsaw`, `sander-orbit`, `router-trim`, `saw-recip` and `grinder-angle`.

I ran this draw in a separate script on the 1,000 households in the current population file, with h0001 treated as a house and h0002 as a flat. It gave these results.

- 702 houses.
- 349 homes with woodworking, of which 313 are houses. That is 261 of 613 owners and 88 of 387 tenants. By age it is 15 of 86, 52 of 242, 161 of 407 and 121 of 265.
- 97 homes with wood machines.
- 38 homes with metalworking, of which 37 also have woodworking. 27 have only a welder, 4 only a lathe and 7 both.

The tool counts are handset 933, drill 726, circular saw 363, sander 274, jigsaw 217, reciprocating saw 161, router 116, angle grinder 114, table saw 97, drill press 66, mitre saw 53, welder 34, bench grinder 34, band saw 22, metal lathe 11 and wood lathe 11. These sum to 3,232. The 349 chisels are extra. Woodworking is 9.2 times as common as metalworking. The one metalworking home without woodworking is h0429, which has a welder.

The running game starts with only ten households, h0001, h0002, h0003, h0005, h0006, h0008, h0009, h0019, h0066 and h0106 (`castFor` in `tools/things/world-streaming/cast.mjs`). Others arrive when code awaits `Residents.loadIdentity(personId)`. So draw a household the first time this item reads it, and save the result then. The 1,000-home counts are a node check against `public/assets/population.json`, never a startup loop.

Freeze that draw under version 1. Arrival order cannot change it, and a birthday, new job or lease does not redraw it. After that only a purchase, sale, gift, theft or loss changes the list.

### Machines that no catalogue defines yet

The tools item has no welder, lathe, press, bench machine or chisel. Until their owners publish definitions, this item supplies data records without models. Woodworking-station owns the wood machines, metalworking-station owns the metal machines, and tools-and-yard-equipment should add the chisel. When an owner registers the same key, its record replaces this one and existing object IDs stay.

| Key | Price | Mass | Size, mm | Current | Crafting level |
|---|---|---|---|---|---|
| `chisel` | $25 | 200 g | 260×35×35 | none | carving 1 |
| `table-saw` | $500 | 31,800 g | 1,467×749×1,060 | 15 A | saw 2 |
| `mitre-saw` | $250 | 15,000 g | 800×550×450 | 15 A | saw 2, crosscuts only |
| `band-saw` | $300 | 25,000 g | 450×400×750 | 5 A | saw 2 |
| `drill-press` | $199 | 15,000 g | 300×450×600 | 5 A | drill 2 |
| `wood-lathe` | $400 | 35,000 g | 850×300×400 | 5 A | wood turning 2 |
| `bench-grinder` | $110 | 9,000 g | 380×220×260 | 3 A | metal grinding 2 |
| `welder` | $380 | 10,700 g | 450×220×320 | 20 A | welding 2 |
| `metal-lathe` | $1,200 | 38,600 g | 813×292×330 | 5.5 A | metal turning 2 |

The table saw and metal lathe values, the welder's price, mass and current, and the drill press price come from the listed products, rounded. Every other value is chosen as typical. Do not define a machine as `fixed`, because Inventory could then never move it. Mass and size already limit what a person can lift. Handheld tools stay at level 1, as the tools item requires, and never stand in for level 2.

### Where the tools are

Draw the workshop place from the 2005 survey: garage 0.38, basement 0.26, detached garage 0.19 and shed 0.17. The basement takes the 2% listed as "other". Remove places the home does not have and scale the rest to sum to 1. A welder never goes in a basement, chosen for fume and fire safety, so a home with a welder uses 0.38, 0.19 and 0.17 divided by 0.74. If its real home has only a basement, a welder-only home becomes a lathe home and a home with both keeps the lathe. Record this as a substitution. A flat keeps its tools in one closet bin with no bench.

The script gave these places: garage 270, basement 190, detached garage 139, shed 103 and closet 298. Of the woodworking homes, 120 use the garage, 86 the basement, 66 a detached garage, 41 a shed and 36 a closet.

Place the tools with these rules.

1. Use only stores, benches, pegs, shelves and floor areas supplied by the interior's owner, and the storage poses and fit function of the tools item.
2. Place machines first by floor area, largest first, then handheld tools on pegs, then shelves, then bins. Ties follow the key in alphabetical order.
3. Leave a 0.9 m aisle, the tools item's value, and 0.6 m in front of each machine, chosen so that a person can stand there.
4. A house with woodworking or metalworking gets a bench. One with neither keeps its hand set and any other tools in a drawer, shelf or bin.
5. If a tool does not fit, try the home's other stores in the order garage, detached garage, basement, shed. If none fits, keep it owned and report it as `unplaced` with its size. Never shrink it or drop it from the list.

A home circuit carries 20 A, chosen because the welder needs all of it. A machine starts only when the sum of running machines on that circuit stays at or below 20 A. A shed has power only if its owner says so, and otherwise only battery and hand tools work there.

### Making the objects

Issue Inventory units for a home only when its store first loads, or when a request, sale or theft first needs one of its tools. Load a store when the player is within 40 m of its door and release its drawing beyond 60 m. Both are chosen, and the 20 m gap stops repeated loading at the edge. Units stay registered after release.

Each unit's ID is `itemId('home-workshops', key(householdId, toolKey), 1)`. Both functions are exported by `src/things/inventory-and-ownership/index.ts`, and the third value is an issue number. Add `|2` to the tool key for a second pack. A hand set issues its seven tools as `handset|hammer-claw` and so on. The owner is the household key, such as `h0017`. A bought replacement takes the next issue number, so no ID is reused.

Create units with `issue` changes through `commit`, not with `register`, which needs a revision that cannot be read back after a reload and sends no event. Take `serial(producer)`, which is already the next serial, call `preview`, copy its `expected` revisions into the request and commit at once. Put one home's whole list in one request. Every definition needs a whole number of grams and a `size` in millimetres.

Inventory keeps every commit in one journal and replays it at load. Each commit also rebuilds the whole unit graph and calls listeners before it returns. None of this has been timed with workshop units, so check 4 must measure it before milestone 4 adds session moves.

### Home benches and crafting

For each loaded bench register one crafting station with ID `home-workshops|householdId|bench` and family `wood-bench`. Use that same ID as the `owner` argument. A new revision replaces every station of its owner and cancels their jobs, so a shared owner would let one garage stop work in another. Revisions start at 1 on each load. Publishing inside a crafting event throws `busy`, so queue it for the next update.

The bench itself is a fixed Inventory unit owned by the household, with bins `stock` and `done`, because crafting requires `input` and `output` to name a real unit and slot. Issue it with the tools as `bench`, outside the tool counts. Give the station `place`, `base` on the floor in front, `point` on the bench top, `slots` 1 and the tool rows. A row is one capability: `{id, capability, level, powered, maxLength}`. IDs are unique in a station, so a tool with two capabilities gets two rows with a suffix. The hand saw is saw 1 with `maxLength` of at least 400 mm for the spoon's rail route.

Each metal machine is a separate station of the family that metalworking-station defines. Until that family exists, the machine stands in the room and cannot be crafted at.

The bench's tool list holds each working tool that is in this store, or lies on the bench within crafting's 1.50 m stock range, and is not in anyone's hands. Crafting needs both hands free, so the player presses E to lay a borrowed or owned tool on the bench, and it then joins the list. Each physical unit appears in one station at a time, keyed by its Inventory ID.

A change to the list publishes the next `registerStations` revision. During a job, hold it until the job ends, unless a needed tool has gone. Then publish at once and let crafting cancel with reason `station`. Reserve the tools of an active job so residents do not pick them up. A player can still snatch one.

Use `sample(actor, stroke)` for the live answers. `open` is whether the actor can stand there now. `power` is one yes or no for the whole station and reports whether the circuit has supply. The 20 A rule lives in this item's own `start(machine)` and `stop(machine)`. No current recipe uses a powered machine. `permitted` is true for household members, for a borrower or renter within the agreed time, and for a guest while a consenting adult member is in the room.
The current wooden spoon needs carving 1, and its rail route also needs saw 1. A woodworking home can make both routes. With only a hand set, crafting refuses with `tools` and lists `carving` as missing. Stock must belong to the player or carry a `convert` grant, so a household's own wood is refused with `authority`. At skill 0 the spoon has a 10% chance of failing.

### Residents at work

Only homes with woodworking or metalworking have sessions, 350 in the current file. On each Saturday and Sunday draw D(`session|YYYY-MM-DD`). The probability is 0.35 with machines or metalworking and 0.15 otherwise. On a weekday it is 0.03. These are chosen so that weekend work is often visible while most owners are not working on any one day. A weekend day expects 108 × 0.35 + 242 × 0.15 = 74.1 homes. The script gave 80 for 18 July 2026 and 66 for 19 July.

The start is minute 600 + floor(D(`start|date`) × 241), from 10:00 to 14:00. The length is 60 + floor(D(`length|date`) × 91), from 60 to 150 minutes, so the latest end is 840 + 150 = 990, or 16:30. This is inside the tools item's noise hours.

Choose the worker from adults aged 18 and over by D(`maker`), in member ID order, once for the household. Offer each session to the daily planner below work, school, meals and care. The planner may refuse or shorten it. Drop a session shorter than 20 minutes, a chosen limit.

During a session the worker takes one tool from its place, works for 3 to 8 minutes, puts it back and takes the next. The range is chosen so that a passer-by sees a change. Prefer sanding and hand work for 60% of the time and saws or grinders for at most 20%, chosen to limit noise. A garage door, if the store supplies one, is open when environment-state's `precipitation` is `none` and `celsius` is at least 12, a chosen limit, and closed otherwise. Before leaving, the worker returns every tool and closes the door unless a household member stays there.

Until the planner exists, one small local schedule runs these sessions for the nearest two loaded homes only. It retires when the planner calls `registerPlanner`. Until then its `busy(person, minute)` is true during the shift in the person's population record, on weekends too, as in `working()` in `src/household.ts`. Yard-and-driveway-work owns mowing and washing cars.

**Bodies.** Of all household members, only p0001 to p0004, p0054, p0026, p0018 and p0021 can appear today. So milestone 4 creates one for the worker, and milestone 5 one for an adult at home with an open door. Await `loadIdentity(personId)`, make a `Person` with the resident's model, call `owner('town', personId)`, set `npc` to true and add its group to the scene. `src/things/resident-model/sources.ts` then binds it. That code hides one of two bodies claiming the same resident, so make none when `current(personId)` is present elsewhere. Allow two bodies per loaded home, a chosen number, and remove them when the store is released.

**Saved moves.** At about 5.5 minutes a tool, a 150-minute session uses about 27 tools and would add about 54 permanent Inventory commits. So commit a session's moves only while its store is loaded. A store that loads during a session puts the current tool in the worker's hand with one commit.

### Asking to borrow

The player presses E on a household adult within 1.5 m to talk. Conversation-interface will own that menu and the wording. The present one in `src/connections.ts` accepts only people in `crowd.selected`, who have numeric city IDs, so it cannot offer these adults. Until then this item registers its own interaction-arbitration provider. It offers `interact` only on bodies this item created, with a clear line to the person. A provider that throws in `query` is removed, so return no offer when data is missing. `begin` opens `city.show(heading, lines, choices)` with up to four plain lines: borrow, rent, use the bench, buy. Lines that make no sense are absent, and Back or walking 3 m away calls `city.close()`. Taking a tool never opens this menu.

The person answers for the household. Relationship values are the lender's view of the player.

| Wanted | Needed for a free loan |
|---|---|
| Hand tool | has met the player, trust at least 0, liking at least 0 |
| Handheld power tool | familiarity at least 1, liking at least 2, trust at least 1 |
| Welder | familiarity at least 2, liking at least 3, trust at least 2, the same test as `loyal` in relationships |
| Any other machine | never leaves, but the player may be invited to the bench at the power tool level |

The thresholds are chosen so that a friendly neighbour lends a drill but not a welder. Refuse also when the tool is in use, already lent, needed in a session within the loan time, or when the player has an overdue tool from this household. One household lends at most two tools at once, chosen to limit its risk.

On a yes, time runs in seconds from the press that confirms it.

- 0.00: reserve the tool and start the reach. If the tool is elsewhere in the store, the lender first walks to it. After 20 s without reaching it, a chosen limit, the offer ends and nothing changes.
- 0.60: the tool leaves the hook. Commit a `move` into the lender's right hand. The producer is this item, which may move its own units.
- 0.90: contact with the player. Commit the Inventory `loan`, then the relationship `loan` with the same loan ID. This is the only moment at which the loan begins.
- 1.30: both hands have recovered and the player can act.

A tap confirms, and holding E adds nothing. Moving more than 1.5 m away or pressing Back before 0.90 s cancels, and the lender puts the tool back. After 0.90 s cancel does nothing. If the player's hands or load cannot take the tool at 0.90 s, the lender says so and hangs it up. The three times are chosen to give a readable hand-over.

The loan's `end` is the committed minute plus 5,760, the Library of Things' 4 days. Only the unit's owner can lend, so the request actor is the household key and this item's record keeps the spokesperson. The `loan` change needs `uses` of `carry` and `use`, an `end` later than now, and a `place` whose actor is the player.

`Grips.pair` cannot make this hand-over. It accepts only `move`, `hold`, `take`, `recover` and `claim`, with the receiver as actor. So this item plays both reaches with `playLayer` and `fitContact`, as `src/things/held-props-and-grips/loose.ts` does. Any other commit ends the unit's grip as `stale`, so in the same update as contact call the grips service's `begin` in mode `held` for the player at the new revision. Hold the player's hands through player-activity-state from 0.00 to 1.30 s. Each tool kind needs a profile in `grips.register`, from the tools item or, until then, the QA fixture. A tool with no profile is not offered.

### Giving it back

The player can hang or lay the tool in any place its pose fits in the owner's store, or press E on a household member with the tool in hand. The hand-over uses the same times. At contact commit `revoke` and `move` in one request with the household as actor, because `revoke` alone leaves the tool in the player's hand. Then record relationship `repay` with the loan ID and the same producer that recorded the loan. After the end the grant is already over, so the request holds only the `move`. If it was left in the store, close the loan when a member next enters or at once if one is there. A tool dropped on the driveway is not returned until a member picks it up, which one does on next passing within 5 m.

| Time from the end | What happens |
|---|---|
| Before 0 | Nothing. The commitments journal shows it if that item exists. |
| 0 | The Inventory grant ends. Inventory sends no event for this, so compare the clock with each open loan. The tool stays in the player's hand and is now overdue. |
| 1 day | The lender asks when a member with a body is next within 4 m of the player. |
| 7 days | They ask once more, in the same way. |
| 14 days | Record relationship `default` once, treat the tool as a loss and let the owner decide about a report. |

The 14 days are the library's. The others are chosen as a polite schedule. Returning late still records `repay`. After a default it leaves liking at −2 + 1 = −1 and trust at −3 + 2 = −1 from where they stood, so the harm is reduced and not erased. Values also drift one step toward 0 for each full 10,080 minutes. The outcome `loan` changes the player's view of the lender, and raises familiarity by 1 both ways. There is no text reminder, because the built messaging-backend has no intent for an overdue loan.

Loan extension is one more request under the same rules, before the end, for another 4 days, and is allowed once.

A returned tool with new damage is judged by the tools item's condition. If it no longer works, the lender asks for its replacement value times its condition at lending divided by 100, as an Economy invoice. The deposit from a rental counts first.

### Renting

Draw D(`rents`) below 0.25 once for each home with sessions. The script gave 95 of 350. The 0.25 is chosen so that most neighbours are not in business. A renting home accepts anyone with trust at least 0, including a stranger.

- The daily fee is 5% of the replacement price rounded to the nearest dollar, with a $5 minimum. It is chosen as half the shop rate, because the tool is used.
- The deposit is 25% of the price rounded to the nearest $5, with a $10 minimum. It is chosen so that a hammer rental fits the player's opening $45 in cash.
- The rental lasts 1 to 7 whole days, chosen by the player and paid at the start.
- An hour at the bench is $10, chosen, with no deposit. It needs an adult member in the room, and only the tools in that store are included.

For one day, fee plus deposit, a $35 hammer needs $5 + $10 = $15, a $180 drill $9 + $45 = $54, a $220 circular saw $11 + $55 = $66 and a $380 welder $19 + $95 = $114. Half values round up. Machines heavier than 20,000 g are not rented out, because Inventory refuses the load. They are available by the hour.

Economy has names for escrow positions but no service that holds a deposit, so the household holds it. Before the reach starts, compare deposit plus fee with the player's purse and refuse if it is short. Otherwise the drill's $45 deposit would use up the opening $45 and only the fee would fail. At contact commit the deposit as one two-leg `transfer` with the player as actor, then the fee as a second, then the Inventory loan. If a later step fails, `refund` the earlier ones in reverse order before showing the result. At return `refund` the deposit's receipt, less any damage. A `refund` needs the household as actor, the original receipt's sequence and fresh `expected` revisions, and it may be partial. It must fit the household's position.

The household's Economy position is owned by the household key and opened by the actor `world` at 0 cents on first use. `src/household.ts` keeps a separate petty cash figure for each household, which Economy does not know. This item neither reads nor changes it.

A late rental takes one more daily fee from the deposit for each started day, until it is used up. The 14-day rule then applies as for a loan.

### Buying

A household sells a tool in two ways. Its public ad belongs to classifieds, which reads available tools from here. In person, draw D(`sells`) below 0.10 for each home with sessions, 32 of 350 in the script, chosen so that such a find is uncommon. That home sells one tool, the one with the lowest D(`sell|key`), and nothing it needs for a session that day.

The price uses the classifieds formula with a resale factor k of 0.45 for tools, chosen to match its electronics. F = R × k × (0.15 + 0.85 × C / 100), and the asking price is 1.15 × F, rounded to the nearest $5 at $20 or more. A tool with no recorded condition has C = 60. A drill gives 180 × 0.45 × 0.66 = $53.46, times 1.15 = $61.48, so the price is $60. At C = 0 it is $14 and at C = 100 it is $95. Haggling uses the classifieds rules.

At 0.90 s commit one Economy `transfer` with two legs whose `delivery` is the Inventory `sell`. That moves money and title together. The delivery's minute must be floor(`instant` / 60,000) and its serial must equal Inventory's `serial(producer)` at that moment. The seller leg is the household's Economy position described above, because the code requires the seller to match the unit's owner. The price is private and has no tax. After a sale the home's list loses the tool for good, and any station is revised.

### Taking without asking

Pressing E on a tool always reaches for that tool, whether or not anyone allows it. No prompt calls it stealing. Pick-up-and-hold will own the motion, but it is not built. The built loose-prop pickup handles only the player's own phone, pack and dropped food. Until then this item registers a second provider for its own units and plays a reach with contact at 0.58 s, as in `loose.ts`. Inventory's limits apply. A 10,700 g welder needs two hands. A 31,800 g table saw is above the 20,000 g limit and is refused with `carried`, until carry-heavy-objects changes that.

If a member can see the tool or the hand and is within 4 m, they object at contact. The player has 3 s to put the tool back or let go, and then nothing more happens beyond a warning. Both values are chosen to leave room for an honest mistake. Lifting the tool commits a plain `move` into the player's hand. Commit an Inventory `take` once the tool leaves the store or after those 3 s, with the player as actor and holder. It needs a `place`, a `location` and a case ID, which is `home-workshops|unitId|minute`.

Ask perception with `track` for a member's body and `probe` with points on the tool and the player's hand. Its view is 55° to each side and 45° up and down. In a room that is not active the light is 0, so nobody sees anything. For an empty hook, use a point 0.05 m in front of it, because the board can hide a point on its own face. A member without a body sees nothing.

Property-access-and-keys decides about doors and trespass, home-security-alarms about alarms, and the crime catalogue about the offence.

A player who enters through an open door or with a taken key can use hand and battery tools there. The bench answers `permitted: false`, so no crafting job starts, and the tools item's sound rules decide who hears a tool.

A loss is noticed at the first of these: a member who can see the empty place enters for a session, or the weekly tidy at 10:00 on Saturday, which needs no body. Then follow the order that container-contents set. The owner asks each present member once, checks this item's loans and closes the matter if someone has it. Otherwise make one Residents `commit`, with serial `serial(producer)` + 1. It holds an observation with a null `actor` and empty `objects`, because `objects` accepts only `books` or the resident model's own items. Beside it goes a `fact` from this provider with the unit ID, case ID, minute last seen and whether it is reportable. Do not pass `player` as initiator, since that would name the thief. Gossip carries no workshop events, so the loss stays in the household. Mark it reportable when the unexplained total is at least 5,000 cents or entry was forced. Witness-reporting and the owner decide what follows. Never name the player from the theft record.

A tool returned before it is noticed is no loss, though a witness still knows. A stolen tool found later goes back with `recover`, which places it with the owner, and a `move` to the store in the same request. Homes do not replace a stolen tool for 30 days, chosen so the empty hook remains visible. After that a purchase needs a real shopping result.

## States and edge cases

A tool is in exactly one of these states: `unissued`, `stored`, `in use`, `lent`, `rented`, `overdue`, `missing`, `sold` or `unplaced`. `overdue` becomes `missing` 14 days after the end. `missing` returns to `stored` on recovery.

- **Interruption.** If either person falls, is hit or enters a vehicle before contact, cancel and free the reservation. After contact the loan stands and the tool drops with whoever holds it.
- **Lender leaves.** If the lender goes out, moves or dies, the loan stays with the household. Any adult member can receive the tool. If the household moves to another known home, that is the return address.
- **Partner disagrees.** One adult's consent is enough for a loan or an hour at the bench. The household's record shows who agreed, and the other adult does not treat it as theft.
- **Player already has it.** Asking twice for a lent tool returns the first loan. A repeated request ID never makes a second loan or payment.
- **Money.** With too little money the offer stays open and nothing moves. If a deposit refund is pending, the tool's return still counts and the refund retries with the same serial.
- **Passed to someone else.** If the player lends, sells or loses a borrowed tool, the player remains responsible. The owner first asks a resident who has it, and only `recover` changes title back.
- **Session clash.** If a wanted tool has been taken, the worker looks at the empty place, uses another and starts the noticing rule above.
- **Several people.** The first committed reservation wins. Two residents never share one tool or machine.
- **Weather and night.** Rain closes the garage door and does not stop indoor work. No session starts outside its hours. The player may work at night, with the tools item's sound and bylaw results.
- **Power cut.** Machines stop at once, and hand and battery tools continue. A crafting job fails its next stroke check.
- **Time skip.** Process sessions, loan ends, reminders and weekly looks in time order, one result for each. Do this only after the clock has committed the skip, which can roll back before then. A skip across the 14-day limit records one default, not one for each day.
- **Reload.** Save the draw version, issued units, loans, rentals, reservations at contact, losses, last weekly look, sales and producer serials. A request that had not reached contact is dropped. Rebuild stations, bodies, grips and offers from Inventory and this save, because no other service saves them. A session under way resumes from its drawn times.
- **Late or failed load.** A store that loads after release is discarded by its generation number. If a model is missing, the tool keeps its record and reports `model`. No box stands in for it in play.
- **Missing services.** The host in `src/things/feature-modules/index.ts` stops every feature and the map when a required service is missing or any setup throws. So a built service needs no fallback, and `setup` must catch and report bad saved rows itself. Unbuilt items simply never register here. With no housing registry, unmapped homes stay as data. With no store registered, no tool is placed.
- **Missing or changed population.** If a household ID disappears, keep its issued units under the old key and make no new ones. A new household is drawn when it first appears.

**Who decides conflicts.** Inventory decides where a tool is and who owns it, this item what a home started with and what loans say, the housing registry who lives there, crafting whether work succeeds, and the planner where a resident is.

## Interfaces

Place code in `src/things/home-workshops/` with `thing.ts`, `index.ts`, `draw.ts`, `place.ts`, `stations.ts`, `sessions.ts`, `lending.ts`, `loss.ts` and `qa.ts`. Place the driver and audit in `tools/things/home-workshops/`. The only asset is the audit report in `public/assets/things/home-workshops/`. The feature-modules build plugin finds `thing.ts` by itself. Require only the built items listed below. The host has no optional requirement, and `ctx.get(id)` throws for an ID not in `requires`. Never list an unbuilt item. Unbuilt items require this one and register into it.

### Provided service `HomeWorkshops`

- `household(id)` returns the frozen list, the place, the flags `wood`, `shop`, `metal` and `kind`, and the draw version.
- `tools(id)` returns each tool's state and unit ID if issued. `find(filter)` searches by tool, capability, city and distance and returns only what the observer could know.
- `kit(id)` returns the rows that replace the five retired draws of the tools item.
- `stations(place, level)` and `availability(actor, station)` answer crafting's request for location, borrowing, rental and access. Crafting's own `stations()` takes no arguments today.
- `ask(request)`, `cancel(id)`, `extend(id)` and `giveBack(request)` run loans, rentals, bench hours and sales. `loans(actor)` lists them for that actor.
- `registerTrade(provider)` lets a future job supply the metalworking factor before a household is first drawn.
- `registerStore(owner, revision, rows)` accepts stores with household, kind, bounds, supports, bench, door and power. Garage-and-workshop-interiors, detached-garages, garden-sheds-and-outbuildings and the room generator call it.
- `registerDefinitions(owner, revision, rows)` accepts tool definitions, storage poses and grip profiles, and `registerPlanner(planner)` takes over the local schedule.
- `subscribe(filter, listener)` sends `issued`, `moved`, `lent`, `due`, `returned`, `defaulted`, `sold`, `noticed` and `recovered` after commit. Queue events for the next update, at most 16 an update, a chosen number, and catch each listener's error, so that no listener can slow or stop a commit. Private events go only to the people involved.

Every call throws on an unknown tool key, store kind, event name or filter field, and names the bad value.

### Used from other items

| Item | Use and fallback |
|---|---|
| housing-registry | `home`, `unit`, `occupants`, `rights` and garage and basement anchors. It is not built. Use the two mapped homes in the population file. |
| tools-and-yard-equipment | Definitions, prices, storage poses, fit, `state` and use. It is not built. The draw and audit work with keys alone. |
| garage-and-workshop-interiors | Rooms, benches and pegs. It has no spec. Use the test stage described under Acceptance checks. |
| daily-routine-planner | It calls `registerPlanner` here. It is not built. Use the local schedule for two homes. |
| conversation-interface | Menu and wording. It has no spec. Use the four plain lines. |
| classifieds-and-marketplace | Price formula, haggling and ads. It is not built. Use the stated formula at the asking price with no haggling. |
| property-access-and-keys | Entry. It is not built. Only stores with an open door can be entered. |

These are built, and all are required:

- **inventory-and-ownership:** `serial`, `preview`, `commit`, and the exported `itemId` and `key`. The request producer must be this item's provider name.
- **relationships:** `apply` with `loan`, `repay` and `default`, the lender as actor and the player as subject. It shares this producer's Residents serial.
- **resident-model:** `loadIdentity`, `current`, `serial` and `commit`.
- **economy:** `open`, `transfer` and `refund`. **crafting-system:** `registerStations`, whose rows carry `sample`.
- **player-activity-state:** `register`, `begin`, `commit`, `finish` and `cancel`. **held-props-and-grips:** `register` and `begin`.
- **perception:** `track` and `probe`. **interaction-arbitration:** `register`. **environment-state:** `current` and `at`. **game-clock:** `now` and `subscribe`. **save-state.**

Hooks for others: woodworking-station and metalworking-station replace the machine records. Household-home-routines can offer evening repairs. Ambient-resident-crime and stolen-goods-and-pawn read `find` and the Inventory theft record. Commitments-journal reads `loans`. Campus-maker-spaces uses the same station contract.

This item adds no change to the crafting, Inventory or Economy code. It needs two lines in `src/main.ts`, an import and a `homeWorkshopsQA` getter, beside those for `gripQA`. Its `thing.ts` also calls `registerCapture('home-workshops', …)` from `src/things/capture-harness/thing.ts`, so harness cases can set its fixtures. When both exist, the tools item's `kit` must call ours for the five retired keys, and its tests for the 913, 624, 325, 136 and 80 counts then apply only to the fallback.

## Coverage

Cover every household in both cities. The current file has 1,000. The housing registry's baseline is 99,812 occupied homes in Kitchener and 47,040 in Waterloo, and each is drawn when its household is first read.

The current map has 47 `garage`, 1 `garages` and 71 `shed` blocks, or 119 possible stores, and none has an interior. The centres of 71 of them lie within 20 m of a building marked `house`. Only h0001 and h0002 are tied to a real building, so none of the 119 can be given to a known household yet.

`src/city-homes.ts` already draws a garage door, with no room behind it, on 288 buildings. 133 of them are marked `house`, including 219956329, where h0001 lives. A garage interior should use that door, and exterior-door-family already has garage door operators. Later items will add the garages and sheds in OpenStreetMap, which the wishlist counts as 1,823 and 2,364 in Waterloo and 1,432 and 1,676 in Kitchener.

The audit walks every household and every registered store. For each household, owned must equal unissued + stored + in use + lent + rented + overdue + missing + unplaced. It reports by city, home type, tenure and place, and lists substitutions, tools with no model and stores with no household. Until interiors exist it must say "0 stores supplied, 0 tools placed" and still pass on the data. Report any street where more than 25% of adjacent pairs match on a list of four or more tools, a chosen sign of a broken seed.

## Art direction

This item adds no models, textures, sounds or interface art. Its bodies use the existing resident model, and their draw cost must be measured in milestone 4. The look of tools, benches and garages belongs to their owners. A workshop should show which tools are used most, through the owners' wear states, and an empty hook must stay empty.

## Milestones

```json
[
  {"title":"Draw every household's tools","goal":"Household lists, workshop places and the frozen version 1 draw work for all 1,000 households in the node audit and for each household the game loads, and `kit` supplies the rows that will replace the tools item's five draws."},
  {"title":"Put real tools in real places","goal":"A supplied store or the test stage receives the household's issued tools on benches, pegs, shelves and floor areas, with fit, power, reload and unplaced reports, and the cost of issuing, moving and reloading units is measured."},
  {"title":"Make home benches work for crafting","goal":"Benches register crafting stations whose tools follow what is physically there, including a borrowed tool laid on the bench, with access and circuit limits."},
  {"title":"Residents work on weekends","goal":"Household adults get bodies near loaded homes, hold deterministic weekend sessions, take and return real tools, open the garage in fair weather and yield to higher routines."},
  {"title":"Borrow a tool and return it","goal":"The player can ask a household adult for a loan, receive the actual tool, extend it, return it or default, with relationship results that survive a reload."},
  {"title":"Rent, pay for bench time and buy","goal":"Rentals with deposits, bench hours and direct sales move the right cents and the same tool once, and undo cleanly on any failed step."},
  {"title":"Theft, noticing and city-wide coverage","goal":"The player can lift a tool without asking, taken tools are noticed at the right time without revealing the player, and every household and supplied store in both cities passes the complete audit and performance check."}
]
```

## Acceptance checks

Milestone 1 supplies `node tools/things/home-workshops/check.mjs --through N --out DIR` for Ralph, and `walk.homeWorkshopsQA`, only on localhost with `?qa` in the address. None of these checks has been run, and none can be set up before its milestone. Today only the services listed as built under Interfaces exist.

**Fixtures.** Set the date with the harness case's `when`, for example `2026-07-18T14:00:00-04:00`, and `seed`. Replacing `Date.now` does not move the game clock. Set 19 °C through the `environment-state` fixture `{global:{celsius:19},local:[],points:[]}`. The `home-workshops` capture fixture supplies the rest, and each milestone adds what its own checks need:

- **Milestone 2:** the bound household, loaded first with `loadIdentity` (p0046 for h0017, p0534 for h0208), the store, definitions, plain shapes marked TEST for tools and doors, and `approach(metres)`, which sets the distance to the store door that the feature reads.
- **Milestone 3:** `stock`, which issues crafting stock owned by the player, and extra test machines.
- **Milestone 4:** `dayOff(person)`, which makes `busy` false for that person, and a test planner.
- **Milestone 5:** grip profiles, a body placed at a given point, and relationship values, set by a Residents `relationship` commit under the fixture's own producer, as in `src/things/reputation-and-gossip/fixture.ts`, and read with the existing relationships probe.
- **Milestone 6:** `rents`, `sells` and C values, an Economy or Inventory wrapper that fails a chosen step, and `cash(cents)`, which pays from a test clearing account owned by `world`.

Save the fixture in session storage and apply it again before the first store loads, or the checks that reload cannot pass.

**Stage W.** Until real interiors exist, the fixture draws a test bench at the position of the tools item's bench B. In the map data the points below lie outside every building and no tree is within 4 m. House 219955609 is 3.62 m from the bench. The slope of the ground was not checked. Its bench is 1.8 × 0.8 × 0.9 m, centred at east 632.72 and south −535.30. The station base is (632.72, −534.50). Call `walk.go(633.00, -534.13, 0.2355, 0.20)`, where the last two values are yaw and pitch in radians. The player is 0.464 m from the base, inside crafting's 1.20 m. The wide camera is at (635.50, −533.00), 2.5 m above ground, aimed at the bench centre. Supply a test pegboard and floor areas beside the bench. Set 2026-07-18T14:00:00−04:00, a Saturday, Clear, 19 °C and seed 37. Capture at 960 × 540, 56° and pixel ratio 1. Bind the named household to this stage as a test fixture only. The nearest mapped garage or shed is block −90029515, centred at (621.76, −518.75), 19.85 m from the bench. It replaces the stage when it gains an interior.

1. **Milestone 1, data.** In node, read `public/assets/population.json` and draw all 1,000 households twice, in opposite orders. Both results must be identical and match every count under Who owns what, including 349 woodworking, 38 metalworking, 37 with both and a total of 3,232 tools before chisels.
2. **Milestone 1, named homes.** Run this in node too, because the game starts without h0017 and h0429. h0001 has a basement shop with handset, chisel, drill, circular saw, sander, reciprocating saw, table saw, mitre saw and drill press. h0002 is a flat with only a handset. h0017 has a garage with handset, chisel, drill, circular saw, sander, trim router and angle grinder. h0429 has a welder and no woodworking. Save h0017's draw, age one of its adults by 20 years in the input, load the saved draw and confirm that nothing changes. In the game, await `loadIdentity('p0046')` and expect `household('h0017')` to give the same list as node.
3. **Milestone 2, normal, wide and edge views.** At stage W bind h0017. Wait for `issued`, then capture the player's view and the wide view. Expect 7 hand tools, 1 chisel, 5 battery tools, 2 packs and 1 charger, which is 16 objects with 16 different unit IDs. For the edge view, supply a store with no free peg or shelf. The tools that do not fit report `unplaced`, and the sum still equals 16.
4. **Milestone 2, distance and reload.** Call `approach(61)`, `approach(39)` and `approach(61)`, twice. The player does not move. Expect one issue for each unit, no duplicate and no drawn tool after each 61. Commit a `move` of the drill into the player's hand through the fixture, reload and expect the hook to be empty and the same unit ID in the hand. Also report the times for one 16-unit issue, one move and one reload with 0, 100 and 1,000 units already issued. No limit is set until they are measured.
5. **Milestone 3, normal and wide views.** Bind h0017 and make the wooden spoon by the rail route with `stock`, which belongs to the player. Force crafting's quality draw to a success through its QA `runtimes`. Expect the hand saw and chisel to satisfy it, 4 strokes and one spoon at 2.30 s. Capture both views at the second stroke. Take the chisel away and expect carving to be missing.
6. **Milestone 3, edge.** Bind h0002, whose bench is a test fixture. The spoon is refused with `tools`, and `carving` is listed as missing. Give the player a test chisel that the player owns, lay it on the bench with E and expect the next station revision and, with the draw forced as in check 5, success. h0002 owns no machines and no recipe uses one, so add test machines and call `start` directly. A table saw then a drill press makes 15 + 5 = 20 A and both run. A table saw then a metal lathe makes 20.5 A, and the lathe is refused.
7. **Milestone 4, normal and wide views.** Bind h0019, a home with one adult, Jas (p0054), and set `when` to `2026-07-18T13:13:00-04:00`. Jas has a kitchen shift from 14:00 to 22:00, which would win over the session, so call `dayOff('p0054')`. That changes only this item's `busy`, so Aunty's Kitchen, which can draw its own Jas, must not be loaded. The home's draw is 0.340, below 0.35, so its session starts at minute 794, 13:14, for 100 minutes and ends at 14:54. Wait for the session's start event. Record both views from 14:00 for 10 minutes. The worker returns the first tool before taking the second, and feet, hands and tool contacts stay together.
8. **Milestone 4, edge.** Bind h0017 on the same day. Its draw is 0.989, above 0.15, so nobody works. With h0019 at 14:00 and check 7's day off, change the environment fixture to rain. The test door closes and work continues. Set 11 °C and dry on a new run, and the door stays closed. Register the test planner, have it claim Jas and expect the tool to be put away first. On another run, release the store during the session and expect no Inventory commit until it loads again.
9. **Milestone 5, normal and wide views.** h0017's Jules is p0046, who works from 09:00 to 17:00 and is not the separate Jules of the care household. Call `dayOff('p0046')`, place his body beside the hook and 1.2 m from the player, and set his view of the player to met, familiarity 1, liking 2 and trust 1. Press E, see the four-line panel and ask for the circular saw. Contact and one loan occur at 0.90 s in simulation time, within one 1/60 s step. The hook is empty, the end is the commit minute + 5,760, and the same unit is in the player's hand. Capture both views at contact.
10. **Milestone 5, edges.** Repeat with trust 0 and expect a refusal. Cancel at 0.85 s and expect no loan. Cancel at 0.95 s and expect the loan to stand. Use the game clock's `skip` to the end minute + 1, return the saw to Jules and expect one `repay`, with his liking up 1 and trust up 2. On a separate run skip to the end + 14 days and expect one `default`, with liking down 2 and trust down 3. Read the values just before and just after each outcome in the same game minute, because they also drift toward 0 each week. Reload before and after each and expect one outcome and the same values.
11. **Milestone 6, rent.** With Jules present as in check 9 and trust 0, give h0017 `rents` through the fixture. The player has only the opening $45 in cash. Rent the hammer for one day. The player pays 1,000 + 500 = 1,500 cents and has 3,000 left. After an on-time return the player has 4,000. The drill costs 4,500 + 900 = 5,400 cents and is refused before the reach, with no receipt at all, although the $45 deposit alone would have gone through. Capture the hand-over in the player's view and the wide view.
12. **Milestone 6, failure and sale.** With the wrappers, make the fee fail after the deposit, then on another run the loan fail after both. Each run ends at 4,500 cents with the hammer on its hook. Expect one refund receipt in the first and two in the second. Call `cash(5500)`, so that the player has 4,500 + 5,500 = 10,000 cents. With Jules present, set `sells` for the drill at C = 60, and buy it for 6,000 cents. Expect one receipt, one new owner, 4,000 cents left and no drill in the household after reload.
13. **Milestone 7, normal and wide views.** Bind h0017 with nobody in sight, and take the grinder at 14:00. No message appears. Its session draws from 19 to 24 July are 0.468, 0.115, 0.466, 0.377, 0.304 and 0.216, all above their limits, so the loss is noticed at 10:00 on Saturday 25 July, 9,840 minutes later. Jas (p0047), who has no shift, finds it. Use the game clock's `skip` to 10:01 that day. The grinder's value of $170 is above $50, so the saved fact says it is reportable. The observation has a null `actor` and empty `objects`, the fact holds the unit ID, and neither names the player. Capture the empty place in both views.
14. **Milestone 7, edges.** Return the grinder on 24 July and expect no loss. Repeat the theft in daylight with p0046 on a day off, his body 3 m from the grinder with a clear line and facing the bench. Confirm with `probe` that he sees the hand, then expect him to object at contact. Put it back after 2.9 s and expect no `take`. Hold it for 3.1 s and expect one. Turn him 180° and expect no objection. Try to lift a test table saw of 31,800 g and expect the refusal `carried`.
15. **Milestone 7, coverage.** Run the audit in node on both cities, without the test stage. Every household's states sum to its owned tools. With current data it reports 0 stores supplied and 0 tools placed. With interiors, every supplied store is visited and no tool has two places.
16. **Milestone 7, performance on Ralph.** Load four test stores at stage W with h0001, h0017, h0019 and h0208, after awaiting `loadIdentity` for p0046 and p0534. "Off" means that the fixture skips this item's update, because stopping one feature is not possible. After 60 warm-up frames take the median of 31 frames with this item on and off. Its update adds at most 0.2 ms. Drawing the ten starting households takes at most 1 ms in all, and all 1,000 in node at most 50 ms. These limits are chosen and not timed, so measure first. Also report the time of one session move, with its commit and save, at the unit counts of check 4. Nothing polls all households each frame.
17. **Milestone 7, removal.** With a loan open, call `walk.things.stop()` and `walk.things.restart()` ten times. These act on every feature. Expect one listener for each subscription, one station for each bench, one body for each adult, one arbitration provider of each kind, the same loan and no change in Inventory.

## Out of scope

- Tool models, sounds and handling: tools-and-yard-equipment. Machines: woodworking-station and metalworking-station.
- Garages, sheds, benches and pegboards: garage-and-workshop-interiors, detached-garages and garden-sheds-and-outbuildings.
- Recipes, skill and quality: crafting-system. Community workshops: campus-maker-spaces.
- Yard tools and chores, ladders, kitchens, sewing and electronics benches, and other home life.
- Public ads and haggling: classifieds-and-marketplace. Shop rental counters and tool libraries.
- Offences, police, alarms, lock picking and resale of stolen goods.
