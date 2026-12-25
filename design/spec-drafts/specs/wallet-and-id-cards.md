# Wallet, ID and cards

## Summary

The player and every resident carry a wallet that holds real cards and cash. Each card is a physical thing with a name, a photo, a birth date and an expiry date printed on it. A cashier, a door worker or a police officer looks at the card in the world: a quick glance catches a missing, expired or under-age card, and only a closer look has a good chance of catching a borrowed or false one. A wallet can be stolen, lost, found, emptied or returned. The item supplies the card records, the checking service and the wallet models, and other items decide what a sale, an arrest or a bank payment means. It covers the player, all 2,493 population residents and the generated people in the streets of both cities.

## References

Pages were opened or searched on 24 December 2026. "Search summary" means only the search engine's extract was read, so the builder should open the page. No footage was timed. Every timing below is chosen.

**How people treat wallets and ID**

- [Civic honesty around the globe](https://davetannenbaum.github.io/documents/Cohn2019.pdf), Cohn and others, Science 365, 5 July 2019, read in full. Over 17,000 wallets were handed in at desks in 40 countries. In three countries a wallet with US$94.15 was reported 72% of the time, against 61% with US$13.45. Canada is about 46% with no money and 64% with the smaller sum, read by eye from its Figure 1. Take the surprise that more money brings more wallets back.
- [Tips for checking ID](https://www.agco.ca/en/alcohol/tips-checking-id), Alcohol and Gaming Commission of Ontario, undated, read. Staff should hold the card, feel its edges and compare the photo, birth date and expiry. Take the gestures for the close look.
- [Legal drinking age and photo ID](https://www.agco.ca/en/alcohol/information-sheet-legal-drinking-age-and-photo-id), the same commission, undated, read. The age is 19. Staff may ask for a second card or for the birth date aloud. Take the list of accepted cards.
- [Rare false IDs and professional screeners](https://cognitiveresearchjournal.springeropen.com/articles/10.1186/s41235-021-00288-z), Weatherford and others, 2021, search summary. When false IDs are rare, about 45% are missed. Take that as the miss rate for a close look at a similar face.
- [Methods-of-Payment Survey 2024](https://www.bankofcanada.ca/2025/08/staff-discussion-paper-2025-12/), Bank of Canada, August 2025, search summary. 79% of people held cash, and the average was $156. Take the share with no cash and the long tail.

**The Ontario documents**

- [Ontario Photo Card](https://www.ontario.ca/page/ontario-photo-card), Ontario government, and a [member's service page](https://stephaniesmythmpp.ca/provincial-services/ontario-photo-cards), search summary. It is for people aged 16 or over who have no driver's licence, and it lasts five years. Nobody may hold both.
- [Highway Traffic Act](https://www.ontario.ca/laws/statute/90h08), section 33, search summary. A driver must surrender the licence to an officer on demand, or give a correct name and address.
- [Street checks under O. Reg. 58/16](https://www.ohrc.on.ca/en/book/export/html/33486), Ontario Human Rights Commission, search summary. An officer who stops someone on foot to collect identity must say that answering is voluntary. The rule does not cover traffic stops.
- [Liquor Licence and Control Act, 2019](https://www.ontario.ca/laws/statute/19l15b), section 35, search summary. Only a document lawfully issued to the person counts as proof of age.
- [Your privacy and your health card](https://www.ipc.on.ca/en/media-centre/blog/your-privacy-and-your-health-card), Information and Privacy Commissioner of Ontario, and [registration for health coverage](https://www.ontario.ca/document/resources-for-physicians/registration-ontario-health-insurance-coverage), search summary. A health card is not general ID, and it carries a photo from age 15 years 6 months.
- [Replacement WatCard](https://uwaterloo.ca/watcard/get-my-watcard/replacement-watcard), University of Waterloo, read. A lost card is replaced at Needles Hall for $30 with government photo ID.

**How other games do it**

- [Inspection in Papers, Please](https://papersplease.fandom.com/wiki/Inspection_mode), fan wiki, search summary. Take the idea that every refusal points at one named fact.
- [Random events in GTA V](https://gta.wiki/w/Random_Events_in_GTA_V), GTA Wiki, edited 3 December 2026. A stolen wallet can be returned or kept. Take that choice and the owner's reaction. GTA V is the benchmark in [direction](../direction.md).

**The game's own files**

- [Inventory and ownership](inventory-and-ownership.md), [resident model](resident-model.md), [interface framework](ui-framework.md), [pickpocket and snatch](pickpocket-and-snatch.md), [banking and cards](banking-and-cards.md), [liquor, beer and cannabis stores](liquor-beer-and-cannabis-stores.md), and the code in `src/things/inventory-and-ownership/` and `src/things/economy/`.

**Intervals to count from footage before tuning.** Hand leaving the pocket until the card is held out, card held out until the checker looks up, and card taken until it is given back in a careful check. The chosen values are 0.6, 1.2 and 3.0 s.

## Player experience

The wallet is in the player's front pocket from the first minute. The player chooses "Take out wallet" on the phone's Wallet page, or in Belongings once `belongings-screen` is built. Left click opens it: the fold turns towards the camera and the cards fan out. The front card is large enough to read, with the player's own face, name and birth date. Moving through the fan changes the front card, which is the one shown when somebody asks.

At a bar door the worker holds up an open hand and says "ID, please." The player presses E once. The arm brings out the card, and the worker looks at it, then at the player's face, and nods, all in about two seconds. On another night the worker takes the card, tilts it, runs a thumb along the edge and lifts it beside the player's face. With a friend's card, the worker may say "This isn't you."

A found wallet has a name, an address, a student card and perhaps forty dollars. The player can take the cash, show the licence as their own, leave it, or press E beside the owner to give it back. The owner checks it, reacts to what is missing and remembers.

Losing one's own wallet takes its cash and cards away until it is found or each card is replaced. There is no meter.

## Behaviour and numbers

### Terms

- A **card** is one inventory unit with the built-in `card` profile, 86 × 54 × 1 mm and 5 g.
- A **record** is the printed data of one card. Inventory units have no field for it, so this item keeps it, keyed by unit ID.
- A **checker** is a person who asks to see a card. The **presenter** is the person who shows it.
- **Local date** is the date in Toronto at the game clock's present instant.
- All money is in Canadian cents.

### Repeatable draws

Every draw that describes a person or a check is `random(seed(text))()`, using `random` from `src/geo.ts` and the FNV-1a `seed` in the resident model. The text names the purpose first, for example `birth/p0001`. Never use the raw hash as a fraction: in a trial it gave neighbouring residents almost the same number. Below, `u(text)` means this draw. It is at least 0 and below 1.

### Who carries what

|Card|Who has it|Residents today|
|---|---|---|
|Driver's licence|Aged 16 or over and named in the `permitted` list of any `fleet` vehicle in `population.json`|1,760|
|Ontario Photo Card|Aged 16 or over with no such permission|261|
|Health card|Everyone|2,493|
|WatCard|Everyone whose duty is `student`|168|
|Debit card|Aged 13 or over|2,189|
|Credit card|Aged 18 or over|1,959|

These counts come from a script run on `public/assets/population.json`. They total 8,830 cards. 304 people carry one card, 168 two, 62 three, 1,791 four and 168 five. Of the licences, 97 belong to people under 20 and read class G2, and the other 1,663 read G. The split at 20 is chosen. `drivers-licensing` replaces the class when it is built. Bank-card ages follow banking-and-cards.

The player starts with five cards: a licence, a health card, a WatCard, a debit card and a credit card. With the built-in profiles the wallet weighs 120 + 5 × 5 = 145 g. The insert holds 12 cards, confirmed in a Node trial. A person who already has 12 keeps the new card in a pocket or leaves it at the counter.

The player has no wallet today: `bindCity` registers only the pack and phone, whatever the character-creator spec says. This item issues exactly one, with the key `player/wallet`, in `pocket1`, from its own producer. `profiles.wallet` has no `use`, so a left click on it does nothing today. Issue it with `{...profiles.wallet, use: 'wallet-and-id-cards'}` and register that use with `bindUse`. A resident's wallet has no `use` either and belongs to the `resident-model` producer, so opening one that the player holds is an arbitration action in the `primary` slot.

Residents already have one wallet each, with the ID returned by `walletId(person)`. Do not create a second. `pocket1` holds two items. In a Node trial one found wallet fitted beside the player's own, and a second was refused `capacity`.

**Generated people.** Most bodies in the streets are not among the 2,493. `role()` in the resident model makes them, with IDs such as `["traffic",n]`, an age, and a first name with an initial. It also gives each a wallet item, and inventory adopts it when the body is selected, so everything below applies to them. No vehicle lists them in `permitted`, so a `traffic` driver gets a licence and every other generated person aged 16 or over a photo card. The table and the census count population residents only.

### What is printed

|Field|Rule|
|---|---|
|First name|The resident's name without any initial, or the player's name from character-creator. Until that is built the player is "Alex", a chosen name|
|Surname|`population-synthesis` when it is built. Until then, the list below. For a generated person use only the names that start with their initial, and the whole list if none does|
|Birth date|1 September of (2026 − age), minus `floor(365 × u('birth/ID'))` days|
|Address|`home(person, minute)` from housing-registry when it is built. Until then, or without a mapped home, "Waterloo ON" or "Kitchener ON"|
|Number|Nine digits, `floor(10⁹ × u('number/TYPE/ID/VERSION'))`, padded with zeros|
|Issued|The latest birthday on or before the save's first date, minus `floor(5 × u('issued/TYPE/ID'))` years|
|Expires|Five years after issue, on the birthday. The last valid day is the expiry date itself|
|Photo|The person's own head|

The reference date of 1 September 2026 is chosen. The day offset is 0 to 364, so the age reached on that date always equals the age in the population file. A person born on 29 February has a birthday on 1 March in ordinary years.

The save's first date is the local date on which this item first runs in that save, and it is stored. An issue offset of 0 to 4 years means no card has expired when the game starts, but some expire during a long game. A resident's card renews itself on its expiry date with version + 1, unless it is stolen or lost. The player's does not, and `service-ontario-and-canada` owns renewal. If a derived issue date falls before the person reached the minimum age for that card, use the birthday on which they reached it. All other cards use the same five years, which is chosen.

The fallback surname is `floor(40 × u('surname/KEY'))` into this list of common names in the region: Albrecht, Bauman, Bechtel, Brubacher, Campbell, Chen, Clarke, Cressman, Das, Dietrich, Eby, Fernandes, Ferreira, Gingrich, Hallman, Ibrahim, Jantzi, Khan, Kim, Kowalski, Lam, Leis, Li, Martin, Metzger, Moyer, Nguyen, Okafor, Patel, Petrovic, Reist, Rahman, Roth, Sandhu, Schmidt, Shantz, Singh, Snider, Tran, Weber. `KEY` is the household for the roles partner, parent, child and grandparent, and the person for everyone else. No code may infer a relationship from a shared surname. The player's fallback surname is Khan, by this rule.

Four worked examples, used in the checks:

|Person|Born|Age on 19 December 2026|Card|Number|Cash|
|---|---|---|---|---|---|
|Ivo Chen, `p0001`|12 October 1990|36|Licence, G|429444567|7,000|
|Maya Chen, `p0002`|28 November 1988|38|Licence, G|518750995|0|
|Nora Fernandes, `p0003`|25 May 1998|28|Photo card|007035598|2,000|
|Bea Albrecht, `p0004`|10 March 2000|26|Photo card|578902743|34,000|

The player uses the age set in character-creator. Without it the age is 20, chosen so that a default student may enter a bar, and the birth date is 16 May 2006.

The number is shorter than a real Ontario one, so it can belong to nobody real. A photo card's number uses the same `licence` type text.

### Cash in a resident's wallet

A resident's cash account is opened once, the first time something needs it. The amount is the first row whose limit is above `u('cash/ID')`.

|Aged 16 or over: limit|0.21|0.29|0.43|0.56|0.69|0.80|0.90|0.96|1.00|
|---|---|---|---|---|---|---|---|---|---|
|Cents|0|1,000|2,000|4,000|7,000|12,000|20,000|34,000|60,000|

|Under 16: limit|0.50|0.80|1.00|
|---|---|---|---|
|Cents|0|500|1,000|

The 21% with nothing matches the survey's 79% who hold cash. The expected amount is 9,550 cents, chosen below the survey's $156 so that theft pays less. On today's population the draws give 469 of 2,021 people with nothing, 23.2%, and a mean of 9,077 cents.

If the account already exists, its balance stands. Test this with `economy.balance(id) === 'missing'`: `economy.wallet(who)` invents a row of 0 cents for an account that was never opened. The account names the wallet unit as its instrument, and economy accepts `open` only from the actor `world`. `tabletop-minigames`, which is not built, wants its own opening amount and must read this one instead.

### Opening a wallet

`open(person)` makes the cards and the cash real. It issues every card that is missing into the insert, and opens the cash account. It runs only when contents can physically change hands: before a theft commits, and before the player opens somebody's wallet. A resident who merely shows a card uses the derived record and a display object, and opens nothing. A card's unit ID is fixed by its person, type and version, so a record can be read before the unit is issued.

Opening is not cheap. In a Node trial on a shared Windows computer, one opening took 42 ms at the median and 84 ms at the 95th percentile over 43 wallets. Each added about 1,170 bytes to the inventory journal, which is replayed on every load: about 1.2 s with 43 wallets open. All 2,493 would add about 2.9 MB to `localStorage`, which every feature shares. So open at most one wallet per simulation step, and never in bulk.

Population residents are loaded on demand. Call `await residents.loadIdentity(id)` first. Until it settles, `open` returns `loading`, and `cards` and `read` return nothing.

The order matters. In the trial, cards already inside when the wallet was taken were marked stolen with it, and cards issued afterwards were not. The theft adapter in pickpocket-and-snatch, which is not built, must call `open` first. If a wallet is found stolen without being open, this item issues the cards and then, only for those, commits a `take` with the same case and the place `{parent: wallet, slot: 'insert'}`. The trial confirmed that this repairs the marks.

**Producers.** Inventory accepts `issue`, `take`, `recover`, `give`, `update` and `retire` only from the unit's own producer: `resident-model` for a resident's wallet, `wallet-and-id-cards` for this item's cards. Use `provider(inventory, producer, minute).commit(changes, actor)` from `providers.ts`. Inventory refuses a commit or preview made inside one of its own listeners as `busy`, so queue the work for the next step.

### Bank cards

Until banking-and-cards is built, this item issues plain debit and credit cards with no credential, which cannot pay. When banking attaches it calls `releaseBankCards(person)`, which retires the interim cards with the cause `reissued by bank`. Banking then issues its own into the same slots. These are two commits by two producers. If the second is refused, banking tries again. Banking supplies the four printed digits through `describe`.

### Showing a card: one timeline

A checker calls `request`. The checker speaks and holds out an open hand. E then reads "Show ID" at priority 160, the figure in the liquor-store spec, above Talk at 100. Arbitration ranks by the aim before it compares priority, so the offer must use Talk's own target, `space(r, 2.0, .79, 1.34)` from `live.ts`. Talk reaches 2.95 m, so between 2.0 and 2.95 m only Talk shows.

One press starts it. Holding or releasing the key changes nothing, and a second press is ignored, not buffered. Time zero is the simulation step that reads the press.

|Stage|Glance|Close look|Police|
|---|---|---|---|
|Card held out|0.6 s|0.6 s|0.6 s|
|First look ends|1.8 s, result|1.8 s|1.8 s|
|Card in the checker's hand|none|2.1 s|2.1 s|
|Examination ends|none|4.5 s, result|6.1 s|
|Records answer|none|none|14.1 s, result|
|Card returned|none|4.8 s|14.4 s|
|Finished|2.1 s|5.1 s|14.7 s|

When the player presents, the hand-over is a real inventory move of the card to the checker's hand, committed by this item's producer at 2.1 s, and the return is another. A resident who presents moves only a display object.

The glance is the liquor item's 0.6 + 1.2 + 0.3 s. The close look adds a hand-over of 0.3 s, 2.4 s of examining and 0.3 s back. The police examination lasts 4.0 s and the radio answer 8.0 s, both chosen.

Events are sent in this order, each once: `asked`, `shown`, `looked`, `taken`, `judged`, `returned`, `done`. A glance skips `taken` and `returned`. When a refusal is found at 1.8 s, `judged` is sent then and no close look follows.

The card shown is the government card at the front of the wallet. By default that is the presenter's own licence or photo card. If the wallet holds none, the hand comes out empty at 0.6 s and the result is `no-card`. The player may also put a WatCard or health card at the front. It is refused at 1.8 s as `not-accepted`.

**Leaving.** The check is cancelled if the presenter moves more than 2.0 m from where they stood at the press, starts a run, or is knocked down before `judged`. Before 2.1 s the card goes back into the wallet. After it, the checker calls "Your card!" and keeps the card until the presenter comes back and presses E on "Take card back". After 10 game minutes the checker puts it with lost property when `lost-and-found` exists, and until then in their own pocket, where the same offer still returns it.

**Declining.** Walking away without pressing sends `declined` 8.0 s after `asked`, or as soon as the presenter is 4.0 m away. The consumer decides what follows.

### What a look can find

A glance always finds these facts, in this order, and reports the first:

1. No card, `no-card`.
2. A kind of card the checker does not accept, `not-accepted`.
3. The local date is after the expiry date, `expired`.
4. The printed birth date gives an age below the limit on the local date, `under-age`.
5. A face that is clearly somebody else's, `photo`, by chance.
6. A crude false card, `forged`, by chance.

Only the printed date counts. On their 19th birthday a person passes from 00:00 in Toronto, and the day before they fail.

**Is this the same face?** The mismatch `m` between presenter and photo adds the weight of each appearance field that differs, and part of the age gap:

`m = 0.15 face + 0.05 brows + 0.10 nose + 0.15 build + 0.20 hair + 0.15 palette + 0.20 × min(1, |age gap| ÷ 20)`

The weights are chosen. Generated people have no appearance fields except a seed or number. For them, take the body model from `crowd.outfit(r)` as `face` and `hair`, and `palette` and `build` from the palette and width in `crowd.appearance(role, id)`. A field that only one of the two people has counts as different, and one that neither has counts as the same. Compare the person behind the photo, not pixels. The card's own person always has `m` = 0, even after a haircut. Among 258,264 sampled pairs of population residents aged 19 or over, `m` runs from 0.020 to 1.000, with 5% below 0.570 and a middle value of 0.840. 
|`m`|Glance, `clamp((m − 0.2) × 0.75, 0, 0.6)`|Close, `clamp(0.35 + 0.8m, 0.35, 0.95)`|
|---|---|---|
|0.02|0|0.366|
|0.25|0.0375|0.550|
|0.51|0.2325|0.758|
|0.77|0.4275|0.950|
|1.00|0.600|0.950|

These are the chances of being caught. At `m` = 0.25, a similar face, the close look misses 45%, as in the study. When `m` is 0 both chances are 0, so an honest person is never refused for the photo.

**Is the card real?** A false card has a quality `q` from 0 to 1, set by whoever made it. The glance catches it with chance `max(0, (0.5 − q) × 0.8)` and the close look with `clamp(0.95 − 0.6q, 0.35, 0.95)`. At `q` = 0 these are 0.40 and 0.95, and at 0.7 they are 0 and 0.53. A real card is never called false.

When a false card also has the wrong face, with separate chances `a` and `b`, the chance is `1 − (1 − a)(1 − b)`. If both fail, report `forged`.

**Who looks closely?** The chance of a close look is:

`clamp(base + 0.25 if the presenter looks under 19 − 0.10 if 6 or more people wait, 0, 1)`

The base is 0.15 in a shop and 0.35 at a bar door, and police always look closely. It runs from 0.05 to 0.60. All are chosen. A person's apparent age is `looksAge(person)`: a resident's age plus `floor(9 × u('looks/ID')) − 4`, and exactly their age for the player. The liquor spec's under-25 rule uses the same range of error, so it should call this function when it is built. A second attempt with a different card at the same checker on the same date is always a close look.

For example, a false card of quality 0.7 shown at a quiet door by someone who looks 18 is caught with chance 0.60 × 0.53 = 0.318. For Maya showing Bea's photo card in a quiet shop, `m` = 0.51 and the chance is 1 − (1 − 0.2325) × (1 − 0.15 × 0.758) = 0.320.

**Police** make no draw at the first look. They compare the face twice, once in the hand and once with the records on the radio, so a borrowed genuine card is caught with chance `1 − (1 − close)²`. At `m` = 0.25 this is 1 − 0.45² = 0.7975. The number on a false card is not in the records, so a false card is always caught at 14.1 s if not before.

**Reported cards.** `report(unit)` marks a card lost or stolen. Police see it in the records, and banking refuses it. A shop or door cannot tell.

**Draws do not reroll.** The text for a draw is the stage, checker, card unit, local date and attempt number. Loading a save gives the same answer. A checker who has refused a card refuses it again at once on that date, at 1.8 s. A checker who has accepted a person does not ask again that date.

### What the player can see

|What is happening|What the checker does|
|---|---|
|Glance|Eyes go to the card, then to the face, then a nod|
|Close look starts|Takes the card by its edge and tilts it to the nearest light|
|Checking the material|Thumb runs along the edge|
|Checking the face|Card is raised beside the presenter's head for 0.8 s|
|Accepted|Card back, nod, one short line|
|`expired`, `under-age`|A finger taps the date|
|`photo`|Card raised beside the face again, head shake|
|`forged`|Card bent slightly between the fingers, head shake|

The examining gestures happen in every close look, so they give nothing away. By default a refused card is handed back. `seizeCard(checker, unit)` lets `private-security-and-bouncers` or `crime-fake-ids` keep a false one instead.

### Police stops

- **Driver.** The officer says "Licence, please." The driver must hand over a licence, or press Talk to give their true name and address, and the records answer comes 8.0 s after they finish. A photo card is refused as `not-accepted` for driving.
- **On foot.** The officer must say "You don't have to answer. Could I see some ID?" Walking away costs nothing: no search, no police response, no memory held against the player.
- **Under arrest.** The officer takes the card from the wallet with no press, and the police column's times apply.

`traffic-enforcement`, `drivers-licensing` and `police-response` choose tickets and charges. None is built, so until one asks, no officer requests ID.

### Finding, using and returning a wallet

A wallet the player holds opens in the same view as their own. The licence at the front shows the owner's name and address. Offers are "Take cash", "Take card" and "Close".

**Take cash.** The transfer commits 0.50 s after the press, and the action ends at 0.80 s. An interruption before 0.50 s moves nothing, and one after it moves the whole amount. An empty fold has no offer.

**Give it back.** When the player carries a wallet that belongs to a resident who is standing or sitting awake within reach, E on that resident reads "Return wallet". It has priority 115, above the reach into a pocket at 110 (a figure from the pickpocket spec) and Talk at 100, and uses the same `space` as "Show ID". One press starts it. Contact is at 0.6 s, when the wallet changes hands in the commits below. The owner opens it until 2.1 s, then speaks. Moving more than 2.0 m away before contact cancels it, and nothing moves.

|State of the wallet|The owner says something like|Trust|
|---|---|---|
|All cards, all cash|"You didn't have to do that. Thank you."|+2|
|All cards, cash short|"The cards are all here. The money isn't."|0|
|Any card missing|"My licence is gone."|0|
|The owner knows the player took it|"You took this." and closes the wallet|0|

The trust of +2 is chosen, and granted once per owner per 30 game days. "Short" compares with the cash when the wallet left the owner.

The offer exists only when the owner's body is in `crowd.selected`. Find the person with `residents.resolve('city', body.id)`. Write trust with `residents.commit`, using this item's own producer, a serial one above its last mark and the owner's current row revision. The change is `{kind: 'relationship', id: owner, to: 'player', delta: {trust: 2}}`. The built `relationships` feature applies it, and trust fades by 1 per 10,080 game minutes. In the same commit write an observation of the return, whose `objects` name the resident item `key('wallet', person)`, not the inventory ID. Whether the owner knows who took it comes from a fact that the theft item will write. Nothing writes one today, and gossip carries only the station shove story.

In the trial, recovering a wallet did not clear the theft marks on the cards in it. So the return is two commits:

1. The `resident-model` producer commits `recover` for the wallet to the owner's `pocket1`.
2. This item's producer, with the owner as actor, commits for each marked card a `recover` to `{actor: owner, slot: 'right'}` and a `stow` to `{parent: wallet, slot: 'insert'}`.

The trial confirmed that this leaves no marks. If the second is refused, try it again on later steps. Banking's cards need the same from banking's producer. Then call `settle(case, 'returned')` in pickpocket-and-snatch if that item is present. A card that comes back alone needs only the second commit.

`recover` is refused as `case` when there is no theft or loss case, so a wallet that was only dropped goes back with one `move` by `resident-model`. Picking it up is a `hold` by `resident-model` too: the player's own producer is refused `authority`.

**What a found card can do.** A licence or photo card can be shown, subject to `m`. The other cards do only what their own items allow.

**If somebody else finds it.** `returns(person, cents)` says whether a finder is honest: `u('finder/ID')` is below 0.46 with no cash, 0.64 with 1 to 12,499 cents, and 0.75 from 12,500 cents. The first two are Canada's rates in the study, and the third adds its 11 points for the larger sum. Ivo, at 0.610, returns a wallet with cash in it but not an empty one. `lost-and-found` owns who finds a wallet and the desk where it waits.

### When the player's own wallet is gone

The player's cash is one account today, `["player","cash","purse"]`, which opens with 4,500 cents. It stays the account that every shop, the phone and the on-screen cash readout use, so they show $0 while the money is away. Only satchels can be put down today, so the view of the player's own wallet offers "Put away" and "Put down".

- When the player's wallet stops being carried by the player, in a pocket, hand or worn bag, the whole purse moves to the account `["player","cash",WALLET]` at the next simulation step. The wallet carries it away.
- Money earned afterwards stays in the purse as loose cash.
- When the wallet comes back, what is left in it moves into the purse.

The world opens the wallet account once, at 0 cents, when the wallet is issued. Inventory, economy and this item are saved separately, so a crash can keep one change and lose another. After loading, compare all three. If the wallet is carried and its account holds money, move it in. If the wallet is away and no departure is recorded for that inventory revision, move the purse out. Economy has no function that returns the next serial, so save the last one used and step past any for which `receipt(producer, n)` is not `missing`. Read account revisions immediately before each transfer.

**Replacing cards.** `replace(person, type)` retires the old unit, raises the version by one, and issues a new card with a new number and dates. If the old card is in somebody else's hands it is not retired. It stays an object, is marked reported, and no longer matches the records. `quest-replacing-id`, `service-ontario-and-canada`, `watcard` and `clinics-pharmacies-and-health-cards` own the counters, fees and waits. Until they exist, a lost card can only be recovered.

### Difficulty and accessibility

All presses are single. The check waits up to 8.0 s for one. A future accessibility setting may multiply that wait, but none exists today. Every spoken line has a caption. Card text is also real interface text, for screen readers and larger type. Gestures carry the result without colour or sound.

## States and edge cases

|Case|What happens|
|---|---|
|The pocket is full when the wallet is first issued|Try `pocket1`, then the other pockets, then a worn bag. If all refuse, try again when the player's inventory changes, and log one warning|
|An old save with no wallet|The wallet and cards are issued on the first load. The purse keeps its balance|
|The player puts the wallet in a bag, then sets the bag down|The wallet is no longer carried, so the purse leaves with it|
|Two checkers ask at once|The first request is active. The second gets `busy` and may ask again after `done`|
|The checker is knocked down, leaves or is unloaded mid-check|The check ends as `cancelled`. A card in their hand drops at their feet, or returns to the presenter if the floor there is not loaded|
|The card is taken by a thief while held out|The check ends as `cancelled`, and the theft is the thief's own action|
|The card expires at midnight during a check|The local date at the press counts for the whole check|
|The game clock is moved back|Dates are compared as they are. Nothing is reissued, and a card issued in the future counts as valid|
|The player changes appearance in character-creator|The photo on existing cards keeps the look saved at issue. `m` stays 0|
|The player's age or name is changed|All of the player's own cards are reissued with the same numbers|
|A resident dies or leaves the population|Their cards remain objects with their records. The wallet cannot be returned and goes to lost property|
|The owner is asleep, in a fight, fleeing or behind a counter|No "Return wallet" offer. A counter worker takes it when no customer is waiting|
|The wallet's owner is a child|The same offer applies. No resident under 16 is ever asked for ID by a checker|
|A commit is refused|Nothing is shown as moved, and the offer appears again after 1.0 s|
|A result arrives after the check was cancelled|It is ignored, because each check has its own number|
|Save during a check|A check is not saved. On load, a card in the checker's hand is still there by inventory, with "Take card back"|
|Save during a cash transfer|The transfer is one commit, so it has either happened or not|
|The portrait has not been drawn yet|The card shows a grey head silhouette until the photo is ready. Rules never wait for it|
|The player holds something in both hands|The item in the right hand is stowed first. If it cannot be, E reads "Free a hand"|
|Riding or driving|A card can be shown from a seat only to an officer at the window. Everywhere else the offer is absent|
|The 13th card|Refused by the bin|
|A second found wallet|`pocket1` refuses it as `capacity`. It stays in the hand or goes into a bag|
|A model, a card issue or this item's save fails at startup|Catch it here, show plain cards or no wallet, and log one warning. An error thrown from `setup` stops every feature and the map|
|The owner's data is not loaded yet|The wallet stays closed until `loadIdentity` settles. If it fails, "Close" is the only offer|
|Browser storage is full|The save feature reports `unavailable`. Open no more wallets until a save succeeds|

**Walls, glass, doors and floors.** A check and a return both need a clear line from chest to chest, at most 2.0 m, on the same floor to within 0.5 m. A closed door, a wall or a window blocks both. A counter up to 1.2 m high does not. A ticket window with an opening counts as open.

**Restart and unload.** Moving more than 60 m away cancels any request and removes every card face. Wallets and cards then exist only in inventory.

**Fire, water and damage.** Cards do not wear or burn in this item.

## Interfaces

### Module

Code goes in `src/things/wallet-and-id-cards/`: `rules.ts` for draws, dates, mismatch and chances, `records.ts` for card data, `open.ts` for issue and repair, `check.ts` for the timeline, `cash.ts`, `return.ts`, `face.ts` for the drawn cards, `view.ts` and `thing.ts`. Tools go in `tools/things/wallet-and-id-cards/`, and models in `public/assets/things/wallet-and-id-cards/`. The feature requires `inventory-and-ownership`, `resident-model`, `economy`, `game-clock`, `save-state`, `interaction-arbitration`, `ui-framework`, `relationships` and `held-props-and-grips`, all of which are built. Never list an unbuilt item in `requires`: a missing one stops the start. It provides the service `wallet-and-id-cards`, version 1.

```ts
type Type = 'licence' | 'photo-card' | 'health' | 'watcard' | 'debit' | 'credit'
interface CardRecord {
  unit: string; type: Type; version: number
  person: string        // whose name is printed
  photo: string         // whose face is printed
  first: string; last: string; born: string; address: string; number: string
  issued: string; expires: string; licenceClass?: 'G' | 'G1' | 'G2'
  genuine: boolean; quality: number; reported: boolean
}
type Reason = 'accepted' | 'no-card' | 'not-accepted' | 'expired' | 'under-age'
  | 'photo' | 'forged' | 'reported' | 'declined' | 'cancelled' | 'busy'
interface CheckRequest {
  checker: string; presenter: string
  place: 'shop' | 'door' | 'driver' | 'foot' | 'arrest'
  accepts: Type[]; minimumAge: number | null; waiting: number
}
interface CheckResult {
  id: number; reason: Reason; unit: string | null
  printedAge: number | null; close: boolean; instant: number
}
interface Wallets {
  open(person: string): 'ready' | 'loading' | 'refused'
  cards(person: string): CardRecord[]          // derived, opens nothing
  read(unit: string): CardRecord | null
  front(person: string, unit?: string): string | null
  request(check: CheckRequest): Promise<CheckResult>
  cancel(id: number): void
  mismatch(a: string, b: string): number
  looksAge(person: string): number
  cash(wallet: string): number
  takeCash(actor: string, wallet: string): 'taken' | 'empty' | 'refused'
  giveBack(actor: string, wallet: string): 'returned' | 'refused'
  returns(person: string, cents: number): boolean
  report(unit: string): void
  replace(person: string, type: Type): string | null
  issueFalse(data: Omit<CardRecord, 'unit' | 'genuine' | 'reported'>, holder: string): string | null
  seizeCard(checker: string, unit: string): boolean
  releaseBankCards(person: string): void
  describe(type: Type, supply: (unit: string) => Partial<CardRecord> | null): void
  subscribe(listener: (event: { name: string; id: number; at: number }) => void): () => void
}
```

A resident who presents to a checker uses the same `request`, with no key press: the hand starts out 0.4 s after `asked`.

`describe` and `request` throw on an unknown `type` or `place`. `read` returns `null` for a unit it has no record of, because the kind `card` is shared with car-share keys, an ION pass and a residence token. `subscribe` queues events and calls each listener after the step, inside its own `try`, so one that fails or is slow cannot delay an inventory commit.

### What it uses, and the fallback now

|Item|What this item needs|Today|
|---|---|---|
|`inventory-and-ownership`|`profiles.wallet`, `profiles.card`, `walletId`, `provider`, `bindUse`|Built|
|`resident-model`|People, appearance, `loadIdentity`, `resolve('city', n)`, `commit`|Built|
|`economy`|Transfers, `wallet(owner)`|Built. Needs the rule below|
|`ui-framework`|A `display` for the wallet view. Do not register a `prompt` for offers: it takes E itself and bypasses arbitration|Built|
|`interaction-arbitration`|`action` and `space` in `live.ts`, for every offer|Built|
|`relationships`|`read` for trust. It applies the `relationship` change|Built|
|`held-props-and-grips`|Holding the wallet and a card|Built, but with no such profile. Register `wallet` and `card` with `grips.register('wallet-and-id-cards', 1, profiles)`|
|`pick-up-and-hold`|Lifting a found wallet|Not built. This item offers "Pick up wallet" itself|
|`housing-registry`, `character-creator`|Home, and the player's name, age and appearance|Not built. City only, and Alex, 20, with the current body|
|`pickpocket-and-snatch`|Calls `open`. Offers `settle`|Not built. Wallets are taken only through test controls|
|`banking-and-cards`|Issues bank cards|Not built. Interim cards that cannot pay|

### Changes to shipped code

1. **Cash held by a carrier.** In `src/things/economy/thing.ts`, a debit is authorised only when the actor is the account's owner. Add one exception in that callback: for account kind `cash` only, never `till`, the actor may also hold the unit named as the instrument, when that unit is a resident's or the player's own wallet and the envelope's producer is `wallet-and-id-cards`. A producer name proves nothing about the caller, so the existing test in `connect`, that the unit is held and within reach, is the real guard. Keep it. Credits need no authorisation, so money can move into a wallet that has already left. container-contents, which is not built, plans a separate rule for cash envelopes there. Neither rule may cover the other's objects.
2. **Purse.** `src/things/economy/ledger.ts` keeps `["player","cash","purse"]`. No shop changes.
3. **Phone page.** The Wallet page, `wallet()` in `src/connections.ts`, keeps its layout, balance and label key. It gains one choice, "Take out wallet", which closes the phone and commits a `hold`. It is absent while the wallet is away.
4. **Belongings.** When `belongings-screen` is built, the wallet appears as an ordinary row.
5. **Liquor stores.** When built, its `check(person, worker, unit)` calls `request` with place `shop`.

Tests to run again: `src/things/economy/{city,commerce,ledger}.test.mjs`, `tools/things/inventory-and-ownership/property.test.mjs`, `src/things/held-props-and-grips/{grips,orders}.test.mjs` and `src/things/food-and-drink-items/journal.test.mjs`. Callers of `economy.wallet` to check: `src/things/food-and-drink-items/branch.ts` and `src/things/hud-core-readouts/sources.ts`. Saves need no conversion, because units and accounts are only added.

### Who decides

This item says what the card says and whether the checker believed it. `alcohol-cannabis-and-age-rules` decides a sale, the venue entry, the police items charges, and banking payment. No consumer may read `genuine`, `photo` or `quality` to decide something the checker could not have seen.

### Hooks for other items

|Item|Hook|
|---|---|
|`drivers-licensing`|`describe('licence')` for class, conditions and suspension, `replace`|
|`crime-fake-ids`|`issueFalse`, `seizeCard`. It owns price, maker and quality|
|`private-security-and-bouncers`, `job-door-security`, `job-bartender`|`request` with place `door` or `shop`. When the player is the checker, `read` and the same card view, and the player judges|
|`lost-and-found`, `quest-lost-belongings`|`returns`, `giveBack`, `read` for name and address|
|`watcard`, `clinics-pharmacies-and-health-cards`, `service-ontario-and-canada`, `quest-replacing-id`|`report`, `replace`, `describe`|
|`stolen-goods-and-pawn`|`read` for reported cards|
|`tickets-and-venue-entry`|A paper ticket, 70 × 51 × 2 mm, fits the insert beside the cards|

### What is saved

`{version: 1, first, serial, opened: [person], changed: [CardRecord], away: {wallet, revision} | null, front, kept: [{checker, unit, minute}], refusals: [{checker, unit, date, reason}], accepted: [{checker, person, date}], thanks: [{person, day}]}`. `serial` is the last economy serial used, and `kept` holds cards left in a checker's hand, for the 10-minute limit. A record is saved only when it differs from its derived form: the player's cards, replaced cards, false cards and reported cards. Refusals and acceptances older than the local date are dropped on save. `thanks` entries are dropped after 30 days.

A record takes about 300 bytes of JSON and an opened person about 10, both estimated. With all 2,493 residents opened and 100 changed records, this item's save is about 25 + 30 = 55 KB. The card units are in inventory's own save, at the size measured above: 50 KB for 43 wallets.

### Test controls

Milestone 1 delivers `walk.walletQA` on loopback pages with `?qa`. Later milestones add the controls that need their code.

- `stage(role, id, {x, z, y, yaw})` stands a resident as `checker`, `presenter` or `owner`. It loads the identity and makes its own body. `p0001` to `p0004` are already bound to the four bodies at Lester Street, and `bind` refuses a second body. So it hides that body, never calls `bind`, and gives the staged body to this item's offers directly. A staged body is not in `crowd.selected`, so Talk cannot use it, and it vanishes on reload. `unstage()` removes the staged bodies and shows the hidden ones.
- `glass()` puts a closed glass panel with a collision shape between the player and the staged person. `glass(false)` removes it.
- `ask({place, accepts, minimumAge, waiting})` sends a request from the staged checker to the player, or to the staged presenter.
- `press()` presses E on the next simulation step. `walk(metres)` moves the player straight back at 1.4 m/s.
- `force({close, look, exam, looksAge, as})` fixes any draw to a number from 0 to 1. `as` makes the player count as a named resident for `m`. A missing key uses the live value.
- `card(fields)` issues a card with the given printed fields into the player's wallet and brings it to the front.
- `takeOut()` runs the phone choice "Take out wallet". `leave()` drops the wallet at the player's feet, `pick()` picks it up. `give(wallet, {known})` opens a resident's wallet and puts it in the player's hand with a theft case. `known` writes the fact that the owner knows. `handTo(wallet, person)` moves a dropped wallet to a staged person's hand.
- `advance(seconds)` steps the simulation at 60 steps per second. In the capture harness it calls `__take.advance`.
- `read()` returns the current check, its events with times, `m`, the chances and the draws. `cost()` returns this item's own time per frame. `census()` returns the counts of cards by type. `detail(level)` forces a card's detail level.

## Coverage

The item places nothing on the map. It covers every person in `population.json`, every generated person whose body is in the streets of Waterloo and Kitchener, and the player, indoors and outdoors. Today only the four Lester Street residents, `p0001` to `p0004`, are population people with a body of their own.

|Where|Who asks|When|
|---|---|---|
|Any place, by test controls|A staged resident|Milestone 3|
|Liquor, beer, cannabis and vape shops|The worker|When liquor-beer-and-cannabis-stores is built|
|Bars and clubs|Door staff|When private-security-and-bouncers is built|
|Roads and streets|An officer|When traffic-enforcement or police-response is built|

Today no one asks for ID, and nothing steals or drops a resident's wallet. Until the liquor and theft items are built, showing ID and returning a wallet are reachable only through test controls. The player's own wallet and purse are reachable in normal play.

Milestone 6 adds `tools/things/wallet-and-id-cards/census.mjs`. It fails if any resident lacks a health card, if anyone holds both a licence and a photo card, if anyone under 16 holds either, if an age differs from the population file on 1 September 2026, or if two people share a government-card number.

## Art direction

**Cards.** All designs are original and use no real crest, logo, trillium or bank name. Each measures 85.60 × 53.98 × 0.76 mm with corners of 3.18 mm radius, the common ID-1 size. The inventory profile of 86 × 54 × 1 mm rounds this up.

|Card|Design|
|---|---|
|Licence|Pale blue-green ground (#CFE3DD) with fine wave lines, dark slate text, photo at the left, a small second photo at the lower right. The heading is "ONTARIO DRIVER'S LICENCE". Under-19 cards have a red band with the date the person turns 19|
|Photo card|The same layout on pale violet (#D9D3E6), headed "ONTARIO PHOTO CARD"|
|Health card|Pale green (#D3E5C8), headed "HEALTH", photo only from 15 years 6 months|
|WatCard|Black (#1B1B1B) with one gold stripe (#E3B23C), photo at the right, headed "WATCARD"|
|Debit|Deep teal (#1F5C63), chip and "DEBIT"|
|Credit|Warm grey (#5A5550), chip and "CREDIT"|

The photo area is 24 × 30 mm. The name is at least 2.8 mm high and the birth date 3.2 mm. A false card differs visibly by `q`: up to `(1 − q)` × 1.0 mm of sideways offset in the text, and `(1 − q)` × 12% paler ground, so a player who checks cards can see what a worker sees.

**Photo.** Draw the person's own head once with an offscreen camera at 1.2 m and a 20° field of view, flat front light and a pale grey (#D8DADA) backdrop, neutral face, no hat. Draw at most one portrait every 250 ms. Keep the last 32.

**Wallet.** A folded wallet of 110 × 85 × 20 mm in worn dark brown leather (#4A3222) with a paler edge and visible stitching. The open pose is 220 × 85 mm. Share the closed model with pickpocket-and-snatch: whichever is built first makes it. Compare it with `/assets/satchel.glb`, the approved leather asset.

|Part|Triangles at most|Draw calls|Most visible at once|
|---|---|---|---|
|Closed wallet|400|1|2|
|Open wallet|900|1|1|
|Card with rounded corners|44|1|4 with faces|
|Fan of blank card edges|96|1|1|

The worst case is 2 × 400 + 900 + 4 × 44 + 96 = 1,972 triangles and 2 + 1 + 4 + 1 = 8 draw calls.

**Textures.** The leather has one 512 × 512 colour map and one normal map, in KTX2 with BC7 or ASTC 4×4 at one byte per texel. Each is 0.33 MiB with mipmaps, together 0.67 MiB. Card faces are drawn at run time into one 1024 × 1024 RGBA8 canvas with eight cells of 512 × 256, and a card fills 406 × 256 of its cell. With mipmaps it is 5.33 MiB. The 32 portraits are 128 × 160 RGBA8 images, 2.5 MiB in main memory, and are not uploaded. The total on the graphics processor is 6.0 MiB.

**Detail levels.** Beyond 4 m from the camera a card uses a flat rectangle of 2 triangles in the average colour of its drawn face. The wallet has one level. At 4 m, with a 50° vertical field of view and 540 lines, a card is about 540 × 0.054 ÷ (2 × 4 × tan 25°) = 7.8 pixels high.

**Motion.** The card is offered at 1.15 m above the floor for a standing adult, face up, turned towards the checker. The gap between the holder's thumb and the card is at most 5 mm. At the hand-over both hands touch the card for 0.10 s, and neither hand goes more than 10 mm into the other. Use `playLayer(body, request)` with kind `held` and a token of its own. When it answers `accepted: false`, the check still runs on time without the gesture.

**Sound.** Leather rustle on taking out (heard to 2 m), a soft plastic tick when a card leaves the fold (1.5 m), paper for cash (2 m). They use the existing foley group.

**Words.** Write six variants each for asking, accepting and every refusal, and four for each row of the return table, in Canadian English, with French to follow. No line insults a person's looks, age or origin.

## Milestones

```json
[
  {"title": "The player's own wallet and readable cards", "goal": "Issue one wallet with five cards to the player, with records, drawn card faces, the photo, the held wallet, the open view with a front card, and the walk.walletQA controls."},
  {"title": "A wallet for every resident", "goal": "Derive cards for all residents, open real cards and cash only when needed, and open a wallet before it is stolen, with the late repair."},
  {"title": "Showing ID at a glance and up close", "goal": "Add the request, the single-press timeline, both looks with their gestures, the dated and under-age results, cancelling and declining."},
  {"title": "Borrowed cards, false cards and police stops", "goal": "Add face mismatch, card quality, repeatable draws, reported cards, the records check and the three kinds of police stop."},
  {"title": "Lost, found, emptied and returned", "goal": "Take cash or cards from a found wallet, give it back to its owner with a reaction and trust, and move the player's cash with the player's wallet."},
  {"title": "Everyone in both cities, connected and within budget", "goal": "Attach the theft, liquor and banking items where they exist, publish every hook, pass the census for all residents and meet the performance budget."}
]
```

## Acceptance checks

None of these checks has been run. None can be set up today, because `walk.walletQA` and the feature do not exist. The capture harness, `walk.go`, `walk.inventoryQA` and both places do. Each milestone delivers the controls that its own checks use.

**Common setup.** Use the capture harness with `?qa` in desktop Chrome on Metal, Ralph, 960 × 540, scale 1, empty storage. Set the case's `when` to `2026-12-19T12:00:00-05:00`, its `seed` to 12345 and its `sky` to Clear. Replacing `Date.now` alone does not set the game's date. Wait for `body.ready` and `walk.things.ready`, call `walk.freeze()`, await `walk.streaming.drain()`, then `walk.update(0, true)` and `walk.render()`. Move time only with `walk.walletQA.advance`. "A new save" means empty storage and the same setup. "Reload" keeps the storage, and staged people must be staged again. Without character-creator the player is Alex Khan, 20. Event times allow one step, 0.017 s. Chances allow 0.001. The harness's own cameras are fixed at 56°, so for a wide view set the camera after `walk.update` and before `walk.render`, as `walk.inventoryQA.renderPair(true)` does.

**Place LOT.** This is the open car park on the line z = −952. The player stands at `walk.go(-11.20, -952, -1.5708, 0.18)`, facing east. The checker or owner is staged at x −10.00, z −952, yaw 1.5708, facing the player from 1.20 m. The wide camera is at (−10.60, ground + 1.50, −948.00), looks at (−10.60, ground + 1.10, −952.00) and has a vertical field of view of 50°.

**Place PORTER.** Dana Porter level 2: `walk.go(-22.71, 39.35, 1.54, 0.14)`, floor 6.788 m, after `walk.rooms.active.ready`. The wide camera is at (−19.7, 9.2, 37.9), looks at (−24.45, 8.15, 38.69) and has a field of view of 76°.

1. **Milestone 1, player camera.** At PORTER, open the phone's Wallet page, choose "Take out wallet", left click, and advance 1.0 s. The front card is the licence. It reads Alex Khan, born 2006-05-16, number 040 880 063, class G. The photo is recognisably the player's body. The birth date is at least 14 pixels high, and no part of the card leaves the picture. Beside `/assets/satchel.glb` in the same light, the leather is not shinier or more saturated.
2. **Milestone 1, wide view.** With the wallet open at PORTER, use the wide camera. The open wallet rests in the left hand, the right hand holds the fan, no finger goes more than 10 mm into the leather, and nothing floats.
3. **Milestone 1, edge case, one wallet.** The player holds exactly one unit of kind `wallet`, in `pocket1`, weighing 120 + 5 × 5 = 145 g. Reload three times: there is still one wallet, five cards and 4,500 cents. Load a save made before this item: the same is true, and the saved purse balance is unchanged.
4. **Milestone 2, player camera.** At LOT, call `give` for Nora's wallet (`p0003`) and open it. It holds a photo card, a health card, a WatCard, a debit card and a credit card, 145 g. The front card reads Nora Fernandes, 1998-05-25, 007 035 598. Take cash shows 2,000 cents.
5. **Milestone 2, wide view.** Stage Ivo, Maya, Nora and Bea in a row 1.0 m apart at LOT, and make each present a card with no checker draws. Each of the four cards shows its own holder's face, and Bea and Nora hold violet cards while Ivo and Maya hold blue-green ones.
6. **Milestone 2, edge case, theft before opening.** Take Maya's wallet without calling `open`: `walk.inventoryQA.command` with producer `resident-model`, a theft case, and one `take` of `walletId('p0002')` to the player's right hand. Within two steps it holds four cards, each marked stolen with the same case. Its cash account exists and holds 0. Opening it again adds nothing. The same `take` with producer `wallet-and-id-cards` is refused `authority`.
7. **Milestone 3, player camera, glance.** At LOT, stage a checker, `ask({place: 'door', accepts: ['licence', 'photo-card'], minimumAge: 19, waiting: 0})`, `force({close: 0.99, look: 0.99})` and `press()`. The chance of a close look is 0.35, and 0.99 is above it. Events: `shown` 0.600, `looked` 1.800, `judged` 1.800 with `accepted` and age 20, `done` 2.100. There is no `taken`. A second press at 1.0 s changes nothing.
8. **Milestone 3, wide view, close look.** The same with `force({close: 0.00, exam: 0.99})`. Events: `shown` 0.600, `looked` 1.800, `taken` 2.100, `judged` 4.500, `returned` 4.800, `done` 5.100. In frames at 2.10, 3.00 and 4.00 s from the wide camera, both hands meet on the card, then it is tilted, then it is beside the player's face. Neither hand goes more than 10 mm into the other.
9. **Milestone 3, edge case, the birthday.** Issue a card born 2007-12-19. With `when` `2026-12-18T23:59:00-05:00` the result is `under-age` with age 18 at 1.800 s. In a new save with `when` `2026-12-19T00:01:00-05:00` it is `accepted` with age 19. A card that expires on 2026-12-19 is accepted at 12:00 that day, and in a new save with `when` `2026-12-20T00:01:00-05:00` it is `expired`. A WatCard at the front gives `not-accepted`.
10. **Milestone 3, edge case, leaving.** (a) Press, then walk back 2.1 m starting at 0.10 s. At 1.4 m/s the 2.0 m limit is passed at 0.10 + 1.43 = 1.53 s, the result is `cancelled` and the card is in the wallet. (b) Force a close look and start walking at 2.20 s. The result is `cancelled` at 3.63 s and inventory shows the card held by the checker. Return and press E on "Take card back": the card is in the wallet. (c) Do not press: `declined` arrives 8.000 s after `asked`. (d) LOT has no door, so call `glass()`: "Show ID" is not offered. After `glass(false)` it is.
11. **Milestone 4, player camera, a borrowed card.** At LOT, issue a copy of Bea's photo card with `card`, then `force({as: 'p0002', close: 0.99, look: 0.24})`. `m` = 0.15 + 0.10 + 0.15 + 0.20 × 11 ÷ 20 = 0.510, and the glance chance is 0.2325. 0.24 is above it, so the result is `accepted`. In a new save with `look` 0.23 the result is `photo` at 1.800 s and the checker raises the card and shakes their head.
12. **Milestone 4, wide view, a false card.** Issue a card with `quality` 0.7 and the player's own photo, and force `looksAge` to 18 at a door with nobody waiting. The close chance is 0.35 + 0.25 = 0.600 and the examination chance is 0.95 − 0.42 = 0.530. With `close` 0.59 and `exam` 0.52 the result is `forged` at 4.500 s, and the card is bent and handed back. In a new save with `exam` 0.54 it is `accepted`. The two runs look the same from the wide camera until 4.500 s.
13. **Milestone 4, edge case, no second roll.** After the `forged` result in check 12, await `walk.things.flush()`, reload, stage the same checker again, clear every `force` and present the same card: `forged` at 1.800 s. Present the player's true licence: the look is close, and it is accepted at 4.500 s.
14. **Milestone 4, police.** At LOT with place `foot`, the officer's line says that answering is not required, and walking away sends `declined`, with no incident and no trust change. With place `driver` and the true licence, `judged` is at 14.100 s and `done` at 14.700 s. The false card from check 12, with `exam` 0.99, is `forged` at 14.100 s. A true licence after `report` gives `reported` at 14.100 s.
15. **Milestone 5, player camera, giving it back.** At LOT, stage Ivo as owner and `give(walletId('p0001'), {known: false})`. E reads "Return wallet". Press: the wallet changes hands at 0.600 s, he speaks at 2.100 s, and `walk.relationshipProbe.pair('p0001', 'player').trust` rises by 2. The wallet is in his `pocket1` with four cards, 120 + 4 × 5 = 140 g, and neither it nor any card has a theft mark. The inventory shows two commits, by `resident-model` and then by `wallet-and-id-cards`. Await `walk.things.flush()`, load again with `when` one day later, stage him and repeat: trust does not rise.
16. **Milestone 5, wide view, taking the cash first.** Repeat in a new save, but take the cash first. The purse goes from 4,500 to 4,500 + 7,000 = 11,500 cents at 0.500 s after the press. An interruption at 0.40 s leaves 4,500, and one at 0.60 s leaves 11,500. After the return Ivo says the money is missing, trust does not change, and from the wide camera he looks into the open fold before he looks up.
17. **Milestone 5, edge case, the player's own wallet.** Call `leave()`. At the next step the purse is 0 and the wallet account 4,500. Call `walk.city.money.adjust(2000)`, which sets the empty purse to 2,000. Flush and reload: nothing changes. Call `pick()`: the purse is 6,500 and the wallet account 0. In a second run, before `pick()`, stage a resident, call `handTo` for the wallet, let them `takeCash`, and drop it again: after `pick()` the purse is 2,000. Economy refuses a debit of the wallet account as `unauthorized` from a person who does not hold the wallet, or from another producer.
18. **Milestone 6, everyone.** `census()` returns licence 1,760, photo card 261, health 2,493, WatCard 168, debit 2,189, credit 1,959, total 8,830, with the player and generated people listed apart. It derives the cards from `population.json` and opens no wallet. No person holds two government cards, and no number is used twice. If `population.json` has changed, the totals must match a fresh count by the same rules.
19. **Milestone 6, reduced against full detail.** At LOT, hold a licence flat to the camera at 3.95 m and at 4.05 m in noon light, from the same direction, once with each version forced by `detail('full')` and `detail('flat')`. At each distance the mean difference over the card's rectangle is at most 12 of 255 per colour channel, and no pixel more than 2 pixels outside the rectangle differs by more than 4 of 255. The change is not visible in motion at 1.4 m/s.
20. **Milestone 6, performance.** At LOT, stage 43 residents in rows 3 m apart. Keep four checks running at all times, two of them close, and hold the player's open wallet. Restart each check when it ends. Run outside the capture harness, which replaces the clock, and first measure the same scene with the feature idle. Warm up for 10 s and measure for 60 s. The feature's own time from `cost()` has a median of at most 0.20 ms and a 95th percentile of at most 0.60 ms, and one portrait takes at most 3 ms. Afterwards open 43 wallets, one per step: each takes at most 16 ms at the 95th percentile. The Node trial's 84 ms on another computer does not meet that. If Ralph does not either, make inventory's commit faster first. These limits are chosen, and none has been measured on Ralph. The feature adds at most 1,972 triangles, 8 draw calls and 6.0 MiB of texture memory.

## Out of scope

- Age laws, hours and sale decisions belong to `alcohol-cannabis-and-age-rules`, and the shop scene to the liquor item.
- Licence classes, tests and suspensions belong to `drivers-licensing`. Tickets, searches, arrests and charges belong to the police items.
- Bank balances, PINs, tap limits and blocking cards belong to `banking-and-cards`.
- Buying or making false cards, and its consequences, belong to `crime-fake-ids`.
- The reach into a pocket belongs to `pickpocket-and-snatch`.
- Lost-property desks, finders and searches belong to `lost-and-found`. Counters that replace cards belong to their own items.
- Passports, status cards, permanent resident cards and foreign licences are not modelled. No resident is refused for lacking one.
- Coins and notes as separate objects are not modelled. Cash is an amount inside the wallet.
